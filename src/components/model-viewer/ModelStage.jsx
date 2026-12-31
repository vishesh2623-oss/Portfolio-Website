/* eslint-disable react/no-unknown-property, react/prop-types */
import {
  Suspense,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  cancelGltfRelease,
  scheduleGltfRelease,
} from "./modelLifecycle";

const FOV = 34;
const FILL_RATIO = 0.68;
const ZOOM_FACTOR = 1.25;
const MIN_DISTANCE_FACTOR = 0.34;
const MAX_DISTANCE_FACTOR = 2.6;
const MAX_PAN_RADIUS = 1.05;

const HOME_DIRECTION = new THREE.Vector3(0.62, 0.4, 1).normalize();
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const FALLBACK_RIGHT_AXIS = new THREE.Vector3(0, 0, 1);

const CANVAS_GL = {
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
};

const CANVAS_CAMERA = {
  fov: FOV,
  near: 0.02,
  far: 80,
  position: [
    HOME_DIRECTION.x * 5,
    HOME_DIRECTION.y * 5,
    HOME_DIRECTION.z * 5,
  ],
};

const buildCameraBasis = (direction, right, up) => {
  right.crossVectors(WORLD_UP, direction);
  if (right.lengthSq() < 1e-8) right.crossVectors(FALLBACK_RIGHT_AXIS, direction);
  right.normalize();
  up.crossVectors(direction, right).normalize();
};

/**
 * Minimum camera distance along `direction` that keeps the model surface
 * inside FILL_RATIO of the viewport on both axes.
 */
const computeFitDistance = (fitPoints, aspect, direction, pivot) => {
  const safeAspect = Math.max(aspect, 0.05);
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  buildCameraBasis(direction, right, up);

  let required = 0;
  for (let index = 0; index < fitPoints.length; index += 3) {
    const px = fitPoints[index] - pivot.x;
    const py = fitPoints[index + 1] - pivot.y;
    const pz = fitPoints[index + 2] - pivot.z;
    const x = Math.abs(px * right.x + py * right.y + pz * right.z);
    const y = Math.abs(px * up.x + py * up.y + pz * up.z);
    const z = px * direction.x + py * direction.y + pz * direction.z;
    const distance =
      z +
      Math.max(
        x / (FILL_RATIO * tanHalfFov * safeAspect),
        y / (FILL_RATIO * tanHalfFov),
      );
    if (distance > required) required = distance;
  }

  return Math.max(required, 1.05);
};

/**
 * Centre the source asset and scale it to a unit bounding sphere so every
 * model (millimetre CAD exports, unit-scale FBX files, etc.) fits the same rig.
 * Framing uses the actual vertex cloud rather than bounding-box corners so
 * diagonal shapes (rotor blades, linkages) still fill the viewport without clipping.
 */
const computeModelMetrics = (scene) => {
  scene.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(scene);
  if (box.isEmpty()) {
    throw new Error("The 3D model does not contain any visible geometry.");
  }

  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const radius = size.length() / 2;
  if (!Number.isFinite(radius) || radius <= 0) {
    throw new Error("The 3D model has invalid bounds.");
  }

  const scale = 1 / radius;
  const meshes = [];
  let vertexCount = 0;
  scene.traverse((object) => {
    const position = object.isMesh && object.geometry?.attributes?.position;
    if (position && position.count > 0) {
      meshes.push({ object, position });
      vertexCount += position.count;
    }
  });

  // Keep every vertex in normalised model space so home framing and centring
  // are exact. The largest staged model has ~250k vertices (~3 MB as floats).
  const sample = new THREE.Vector3();
  const points = new Float32Array(vertexCount * 3);
  let offset = 0;
  for (const { object, position } of meshes) {
    for (let index = 0; index < position.count; index += 1) {
      sample
        .fromBufferAttribute(position, index)
        .applyMatrix4(object.matrixWorld)
        .sub(center)
        .multiplyScalar(scale);
      points[offset] = sample.x;
      points[offset + 1] = sample.y;
      points[offset + 2] = sample.z;
      offset += 3;
    }
  }

  // Fall back to the bounding box if the asset exposes no readable vertices.
  let fitPoints = points;
  if (fitPoints.length === 0) {
    const min = box.min.clone().sub(center).multiplyScalar(scale);
    const max = box.max.clone().sub(center).multiplyScalar(scale);
    const corners = [];
    for (let index = 0; index < 8; index += 1) {
      corners.push(
        index & 1 ? max.x : min.x,
        index & 2 ? max.y : min.y,
        index & 4 ? max.z : min.z,
      );
    }
    fitPoints = new Float32Array(corners);
  }

  return { center, scale, fitPoints };
};

/**
 * Solve the home framing for a given aspect: shift the orbit pivot inside the
 * view plane until the perspective projection of the model is centred, then
 * pick the closest distance that keeps the silhouette inside FILL_RATIO.
 */
const solveHomeView = (fitPoints, aspect) => {
  const safeAspect = Math.max(aspect, 0.05);
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  buildCameraBasis(HOME_DIRECTION, right, up);

  const count = fitPoints.length / 3;
  const projRight = new Float32Array(count);
  const projUp = new Float32Array(count);
  const projDepth = new Float32Array(count);
  let minRight = Infinity;
  let maxRight = -Infinity;
  let minUp = Infinity;
  let maxUp = -Infinity;
  for (let index = 0, offset = 0; index < count; index += 1, offset += 3) {
    const px = fitPoints[offset];
    const py = fitPoints[offset + 1];
    const pz = fitPoints[offset + 2];
    const r = px * right.x + py * right.y + pz * right.z;
    const u = px * up.x + py * up.y + pz * up.z;
    const z =
      px * HOME_DIRECTION.x + py * HOME_DIRECTION.y + pz * HOME_DIRECTION.z;
    projRight[index] = r;
    projUp[index] = u;
    projDepth[index] = z;
    if (r < minRight) minRight = r;
    if (r > maxRight) maxRight = r;
    if (u < minUp) minUp = u;
    if (u > maxUp) maxUp = u;
  }

  let targetRight = (minRight + maxRight) / 2;
  let targetUp = (minUp + maxUp) / 2;
  let distance = 1.05;

  const measureFit = () => {
    let required = 0;
    for (let index = 0; index < count; index += 1) {
      const x = Math.abs(projRight[index] - targetRight);
      const y = Math.abs(projUp[index] - targetUp);
      const candidate =
        projDepth[index] +
        Math.max(
          x / (FILL_RATIO * tanHalfFov * safeAspect),
          y / (FILL_RATIO * tanHalfFov),
        );
      if (candidate > required) required = candidate;
    }
    return Math.max(required, 1.05);
  };

  for (let iteration = 0; iteration < 4; iteration += 1) {
    distance = measureFit();

    // Nearer geometry looks larger in perspective, so the midpoint of the
    // projected silhouette drifts from the orthographic centre. Recentre it.
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let depthAtMinX = 1;
    let depthAtMaxX = 1;
    let depthAtMinY = 1;
    let depthAtMaxY = 1;
    for (let index = 0; index < count; index += 1) {
      const depth = Math.max(distance - projDepth[index], 1e-3);
      const nx =
        (projRight[index] - targetRight) /
        (depth * tanHalfFov * safeAspect);
      const ny = (projUp[index] - targetUp) / (depth * tanHalfFov);
      if (nx < minX) {
        minX = nx;
        depthAtMinX = depth;
      }
      if (nx > maxX) {
        maxX = nx;
        depthAtMaxX = depth;
      }
      if (ny < minY) {
        minY = ny;
        depthAtMinY = depth;
      }
      if (ny > maxY) {
        maxY = ny;
        depthAtMaxY = depth;
      }
    }
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    if (Math.abs(midX) < 1e-4 && Math.abs(midY) < 1e-4) break;

    const harmonicX =
      (2 * depthAtMinX * depthAtMaxX) / (depthAtMinX + depthAtMaxX);
    const harmonicY =
      (2 * depthAtMinY * depthAtMaxY) / (depthAtMinY + depthAtMaxY);
    targetRight += midX * tanHalfFov * safeAspect * harmonicX;
    targetUp += midY * tanHalfFov * harmonicY;
  }

  return {
    target: new THREE.Vector3()
      .addScaledVector(right, targetRight)
      .addScaledVector(up, targetUp),
    distance: measureFit(),
  };
};

const clampControlsTarget = (camera, controls, homeTarget) => {
  const target = controls.target;
  const offset = target.clone().sub(homeTarget);
  if (offset.lengthSq() <= MAX_PAN_RADIUS * MAX_PAN_RADIUS) return false;

  offset.setLength(MAX_PAN_RADIUS);
  const clamped = offset.add(homeTarget);
  camera.position.add(clamped.clone().sub(target));
  target.copy(clamped);
  return true;
};

const easeInOutCubic = (value) =>
  value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;

function StudioEnvironment() {
  return (
    <>
      {/* Self-contained studio reflections: no HDR download or external request. */}
      <Environment resolution={256} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={["#111a2b"]} />
        <Lightformer
          form="rect"
          intensity={5.5}
          color="#fff9f0"
          position={[5, 5, 4]}
          scale={[5, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#b8dbff"
          position={[-6, 1.5, 3]}
          scale={[5, 7, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={6}
          color="#e6f0ff"
          position={[0, 6, -5]}
          scale={[8, 1.6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffd7a6"
          position={[5, -0.5, 3]}
          scale={[4, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.6}
          color="#ffffff"
          position={[-3.5, 5, -2]}
          scale={3.2}
          target={[0, 0, 0]}
        />
      </Environment>
      <ambientLight intensity={0.16} />
      <directionalLight position={[4.5, 6, 5]} intensity={2.1} color="#fff6ea" />
      <directionalLight position={[-5, 2, 3]} intensity={0.7} color="#bcdcff" />
      <directionalLight position={[0, 4, -6]} intensity={1.25} color="#cfe2ff" />
    </>
  );
}

function CameraRig({
  metrics,
  actionsRef,
  reducedMotion,
  onReady,
  onViewChange,
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  const controlsRef = useRef(null);
  const homeTargetRef = useRef(new THREE.Vector3());
  const homeDistanceRef = useRef(0);
  const aspectRef = useRef(0);
  const atHomeRef = useRef(true);
  const animationRef = useRef(null);
  const readyRef = useRef(false);
  const readyTicksRef = useRef(0);
  const viewRef = useRef({ percent: 100, canZoomIn: true, canZoomOut: true });
  const onViewChangeRef = useRef(onViewChange);
  const onReadyRef = useRef(onReady);
  const scratchQuaternion = useRef(new THREE.Quaternion());
  const scratchDirection = useRef(new THREE.Vector3());

  onViewChangeRef.current = onViewChange;
  onReadyRef.current = onReady;

  const emitView = useCallback(
    (force = false) => {
      const controls = controlsRef.current;
      const homeDistance = homeDistanceRef.current;
      if (!controls || !homeDistance) return;

      const distance = camera.position.distanceTo(controls.target);
      const minDistance = homeDistance * MIN_DISTANCE_FACTOR;
      const maxDistance = homeDistance * MAX_DISTANCE_FACTOR;
      const next = {
        percent: Math.round((homeDistance / Math.max(distance, 1e-4)) * 100),
        canZoomIn: distance > minDistance * 1.02,
        canZoomOut: distance < maxDistance * 0.98,
      };

      const previous = viewRef.current;
      if (
        !force &&
        previous.percent === next.percent &&
        previous.canZoomIn === next.canZoomIn &&
        previous.canZoomOut === next.canZoomOut
      ) {
        return;
      }

      viewRef.current = next;
      onViewChangeRef.current?.(next);
    },
    [camera],
  );

  const animateTo = useCallback(
    ({ toHome, factor, duration }) => {
      const controls = controlsRef.current;
      const homeDistance = homeDistanceRef.current;
      if (!controls || !homeDistance) return;

      const startTarget = controls.target.clone();
      const startOffset = camera.position.clone().sub(startTarget);
      const startDistance = Math.max(startOffset.length(), 1e-4);
      const startDirection = startOffset.multiplyScalar(1 / startDistance);

      const endTarget = toHome
        ? homeTargetRef.current.clone()
        : startTarget.clone();
      const endDirection = toHome
        ? HOME_DIRECTION.clone()
        : startDirection.clone();
      const endDistance = toHome
        ? homeDistance
        : THREE.MathUtils.clamp(
            startDistance * factor,
            controls.minDistance,
            controls.maxDistance,
          );

      if (!toHome) atHomeRef.current = false;

      animationRef.current = {
        startTime: null,
        duration: Math.max(duration, 1),
        startTarget,
        endTarget,
        startDirection,
        endDirection,
        startDistance,
        endDistance,
        toHome,
        rotation: new THREE.Quaternion().setFromUnitVectors(
          startDirection,
          endDirection,
        ),
      };
      controls.enabled = false;
      invalidate();
    },
    [camera, invalidate],
  );

  const handleReset = useCallback(() => {
    animateTo({ toHome: true, duration: reducedMotion ? 1 : 520 });
  }, [animateTo, reducedMotion]);

  const handleZoom = useCallback(
    (factor) => {
      const controls = controlsRef.current;
      if (!controls) return;

      const distance = camera.position.distanceTo(controls.target);
      const targetDistance = THREE.MathUtils.clamp(
        distance * factor,
        controls.minDistance,
        controls.maxDistance,
      );
      if (Math.abs(targetDistance - distance) < 1e-3) {
        emitView(true);
        return;
      }
      animateTo({
        toHome: false,
        factor,
        duration: reducedMotion ? 1 : 300,
      });
    },
    [animateTo, camera, emitView, reducedMotion],
  );

  const zoomIn = useCallback(() => handleZoom(1 / ZOOM_FACTOR), [handleZoom]);
  const zoomOut = useCallback(() => handleZoom(ZOOM_FACTOR), [handleZoom]);

  useEffect(() => {
    const actions = actionsRef.current;
    actions.reset = handleReset;
    actions.zoomIn = zoomIn;
    actions.zoomOut = zoomOut;
    return () => {
      actions.reset = null;
      actions.zoomIn = null;
      actions.zoomOut = null;
    };
  }, [actionsRef, handleReset, zoomIn, zoomOut]);

  const width = size.width;
  const height = size.height;

  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (
      !controls ||
      width <= 0 ||
      height <= 0 ||
      !camera.isPerspectiveCamera
    ) {
      return;
    }

    const aspect = width / height;
    const homeView = solveHomeView(metrics.fitPoints, aspect);
    const homeTarget = homeView.target;
    const homeFit = homeView.distance;
    homeTargetRef.current.copy(homeTarget);
    const minDistance = homeFit * MIN_DISTANCE_FACTOR;
    const maxDistance = homeFit * MAX_DISTANCE_FACTOR;
    const isFirstFit = aspectRef.current === 0;
    const previousAspect = aspectRef.current || aspect;

    animationRef.current = null;
    controls.enabled = true;
    controls.minDistance = minDistance;
    controls.maxDistance = maxDistance;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    if (isFirstFit || atHomeRef.current) {
      controls.target.copy(homeTarget);
      camera.position.copy(homeTarget).addScaledVector(HOME_DIRECTION, homeFit);
      atHomeRef.current = true;
    } else {
      const offset = camera.position.clone().sub(controls.target);
      const currentDistance = Math.max(offset.length(), 1e-4);
      const direction = offset.multiplyScalar(1 / currentDistance);
      // Preserve the user's orbit angle and relative zoom when the modal resizes.
      const previousFit = computeFitDistance(
        metrics.fitPoints,
        previousAspect,
        direction,
        controls.target,
      );
      const nextFit = computeFitDistance(
        metrics.fitPoints,
        aspect,
        direction,
        controls.target,
      );
      const nextDistance = THREE.MathUtils.clamp(
        currentDistance * (nextFit / Math.max(previousFit, 1e-4)),
        minDistance,
        maxDistance,
      );
      camera.position
        .copy(controls.target)
        .addScaledVector(direction, nextDistance);
    }

    clampControlsTarget(camera, controls, homeTarget);
    homeDistanceRef.current = homeFit;
    aspectRef.current = aspect;
    camera.lookAt(controls.target);
    controls.update();
    invalidate();
    emitView(true);
  }, [width, height, metrics, camera, invalidate, emitView]);

  const handleControlStart = useCallback(() => {
    if (animationRef.current) return;
    atHomeRef.current = false;
  }, []);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Report readiness after the fitted model has been rendered for one frame.
    if (!readyRef.current) {
      if (readyTicksRef.current === 0) {
        readyTicksRef.current = 1;
        invalidate();
      } else {
        readyRef.current = true;
        onReadyRef.current?.();
      }
    }

    const animation = animationRef.current;
    if (animation) {
      const now = performance.now();
      if (animation.startTime === null) animation.startTime = now;
      const raw = Math.min(
        1,
        Math.max(0, (now - animation.startTime) / animation.duration),
      );
      const eased = easeInOutCubic(raw);

      controls.target.lerpVectors(animation.startTarget, animation.endTarget, eased);
      scratchQuaternion.current.identity().slerp(animation.rotation, eased);
      scratchDirection.current
        .copy(animation.startDirection)
        .applyQuaternion(scratchQuaternion.current);
      const distance = THREE.MathUtils.lerp(
        animation.startDistance,
        animation.endDistance,
        eased,
      );
      camera.position
        .copy(controls.target)
        .addScaledVector(scratchDirection.current, distance);
      camera.lookAt(controls.target);
      emitView();

      if (raw >= 1) {
        controls.target.copy(animation.endTarget);
        camera.position
          .copy(animation.endTarget)
          .addScaledVector(animation.endDirection, animation.endDistance);
        animationRef.current = null;
        atHomeRef.current = animation.toHome;
        camera.lookAt(controls.target);
        controls.enabled = true;
        controls.update();
        emitView(true);
      } else {
        invalidate();
      }
      return;
    }

    if (!controls.enabled) return;

    if (clampControlsTarget(camera, controls, homeTargetRef.current)) {
      camera.lookAt(controls.target);
    }

    const homeDistance = homeDistanceRef.current;
    const distance = camera.position.distanceTo(controls.target);
    if (
      Math.abs(distance - homeDistance) > 1e-3 ||
      controls.target.distanceTo(homeTargetRef.current) > 1e-6
    ) {
      atHomeRef.current = false;
    }
    emitView();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.82}
      zoomSpeed={0.85}
      panSpeed={0.75}
      enablePan
      screenSpacePanning
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI - 0.08}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={handleControlStart}
    />
  );
}

function ModelAsset({
  url,
  actionsRef,
  reducedMotion,
  onReady,
  onViewChange,
}) {
  // Cancel a queued release synchronously, before useGLTF reads the cache.
  cancelGltfRelease(url);
  const { scene } = useGLTF(url, false, true);
  const metrics = useMemo(() => computeModelMetrics(scene), [scene]);

  useEffect(() => {
    cancelGltfRelease(url);
    return () => scheduleGltfRelease(url, scene);
  }, [url, scene]);

  return (
    <>
      <group scale={metrics.scale}>
        <group
          position={[
            -metrics.center.x,
            -metrics.center.y,
            -metrics.center.z,
          ]}
        >
          <primitive object={scene} />
        </group>
      </group>
      <CameraRig
        metrics={metrics}
        actionsRef={actionsRef}
        reducedMotion={reducedMotion}
        onReady={onReady}
        onViewChange={onViewChange}
      />
    </>
  );
}

const ModelStage = forwardRef(function ModelStage(
  { url, reducedMotion = false, onReady, onViewChange },
  ref,
) {
  const actionsRef = useRef({ reset: null, zoomIn: null, zoomOut: null });

  useImperativeHandle(
    ref,
    () => ({
      reset: () => actionsRef.current.reset?.(),
      zoomIn: () => actionsRef.current.zoomIn?.(),
      zoomOut: () => actionsRef.current.zoomOut?.(),
    }),
    [],
  );

  const handleCreated = useCallback(({ gl }) => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.setClearColor(0x000000, 0);
  }, []);

  return (
    <Canvas
      className="mv-canvas"
      dpr={[1, 1.75]}
      frameloop="demand"
      gl={CANVAS_GL}
      camera={CANVAS_CAMERA}
      onCreated={handleCreated}
    >
      <StudioEnvironment />
      <Suspense fallback={null}>
        <ModelAsset
          url={url}
          actionsRef={actionsRef}
          reducedMotion={reducedMotion}
          onReady={onReady}
          onViewChange={onViewChange}
        />
      </Suspense>
    </Canvas>
  );
});

export default ModelStage;
