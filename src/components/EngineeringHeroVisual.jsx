/* eslint-disable react/prop-types, react/no-unknown-property */
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";

function Gear({ position, radius, color, rotationSpeed = 0 }) {
  const gearRef = useRef(null);
  const teeth = Array.from({ length: 12 }, (_, index) => {
    const angle = (index / 12) * Math.PI * 2;
    return {
      key: index,
      position: [Math.cos(angle) * (radius + 0.035), Math.sin(angle) * (radius + 0.035), 0],
      rotation: [0, 0, angle],
    };
  });

  useFrame((_, delta) => {
    if (gearRef.current && rotationSpeed) {
      gearRef.current.rotation.z += delta * rotationSpeed;
    }
  });

  return (
    <group ref={gearRef} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius, radius, 0.14, 48]} />
        <meshStandardMaterial color={color} metalness={0.82} roughness={0.28} />
      </mesh>
      {teeth.map((tooth) => (
        <mesh key={tooth.key} position={tooth.position} rotation={tooth.rotation}>
          <boxGeometry args={[0.16, 0.13, 0.14]} />
          <meshStandardMaterial color={color} metalness={0.78} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[radius * 0.62, 0.025, 8, 48]} />
        <meshStandardMaterial
          color="#8ea3b8"
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.12, 24]} />
        <meshStandardMaterial color="#42d8d0" metalness={0.72} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Assembly({ pointer, reducedMotion }) {
  const assemblyRef = useRef(null);

  useFrame((_, delta) => {
    if (!assemblyRef.current || reducedMotion) return;
    const targetX = pointer.current.y * 0.16;
    const targetY = pointer.current.x * 0.22;
    assemblyRef.current.rotation.x = THREE.MathUtils.damp(
      assemblyRef.current.rotation.x,
      targetX,
      3,
      delta,
    );
    assemblyRef.current.rotation.y = THREE.MathUtils.damp(
      assemblyRef.current.rotation.y,
      targetY,
      3,
      delta,
    );
  });

  return (
    <group ref={assemblyRef}>
      <mesh position={[0, 0, -0.38]}>
        <torusGeometry args={[1.42, 0.012, 8, 120]} />
        <meshBasicMaterial color="#536d82" transparent opacity={0.55} />
      </mesh>
      <Gear
        position={[-0.52, 0, 0]}
        radius={0.47}
        color="#9aa9b8"
        rotationSpeed={reducedMotion ? 0 : 0.14}
      />
      <Gear
        position={[0.57, 0, 0]}
        radius={0.4}
        color="#687e91"
        rotationSpeed={reducedMotion ? 0 : -0.17}
      />
      <mesh position={[0, -0.88, -0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 1.3, 16]} />
        <meshStandardMaterial color="#42d8d0" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.88, -0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 1.3, 16]} />
        <meshStandardMaterial color="#42d8d0" metalness={0.75} roughness={0.25} />
      </mesh>
    </group>
  );
}

export default function EngineeringHeroVisual() {
  const pointer = useRef({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="engineering-hero-visual"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || reducedMotion) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        pointer.current = {
          x: (event.clientX - bounds.left) / bounds.width - 0.5,
          y: (event.clientY - bounds.top) / bounds.height - 0.5,
        };
      }}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 };
      }}
    >
      <Canvas
        aria-label="Interactive mechanical gear assembly"
        camera={{ position: [0, 0, 4.8], fov: 36 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <pointLight position={[-3, -2, 2]} color="#42d8d0" intensity={9} />
        <Assembly pointer={pointer} reducedMotion={reducedMotion} />
      </Canvas>
      <div className="engineering-hero-visual__readout" aria-hidden="true">
        <span>MECHANICAL SYSTEMS</span>
        <span>01 / KINEMATIC STUDY</span>
      </div>
    </div>
  );
}
