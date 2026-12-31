import { useGLTF } from "@react-three/drei";

// A short grace period keeps StrictMode's mount/unmount/mount cycle and quick
// reopen clicks from disposing a cached model that is about to be reused.
const RELEASE_DELAY_MS = 220;
const pendingReleases = new Map();

const collectMaterialTextures = (material, textures) => {
  if (!material) return;

  for (const value of Object.values(material)) {
    if (value?.isTexture) textures.add(value);
  }

  if (material.uniforms) {
    for (const uniform of Object.values(material.uniforms)) {
      const value = uniform?.value;
      if (value?.isTexture) textures.add(value);
      else if (Array.isArray(value)) {
        for (const item of value) {
          if (item?.isTexture) textures.add(item);
        }
      }
    }
  }
};

export const disposeGltfScene = (scene) => {
  if (!scene) return;

  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const skeletons = new Set();

  scene.traverse((object) => {
    if (object.isSkinnedMesh && object.skeleton) skeletons.add(object.skeleton);
    if (!object.isMesh) return;

    if (object.geometry) geometries.add(object.geometry);

    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of objectMaterials) {
      if (!material) continue;
      materials.add(material);
      collectMaterialTextures(material, textures);
    }
  });

  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
  skeletons.forEach((skeleton) => skeleton.dispose());
};

/** Cancel a queued release because the model is being used again. */
export const cancelGltfRelease = (url) => {
  const pending = pendingReleases.get(url);
  if (!pending) return;
  clearTimeout(pending.timer);
  pendingReleases.delete(url);
};

/** Queue GPU/CPU cleanup once a closing viewer has finished its exit transition. */
export const scheduleGltfRelease = (url, scene = null) => {
  const existing = pendingReleases.get(url);
  if (existing) clearTimeout(existing.timer);

  const entry = existing || { scene: null, timer: null };
  if (scene) entry.scene = scene;

  entry.timer = setTimeout(() => {
    pendingReleases.delete(url);
    const sceneToDispose = entry.scene;
    entry.scene = null;
    useGLTF.clear(url);
    if (sceneToDispose) disposeGltfScene(sceneToDispose);
  }, RELEASE_DELAY_MS);

  pendingReleases.set(url, entry);
};

/** Drop a failed or rejected entry immediately so a retry starts clean. */
export const clearGltfCacheNow = (url) => {
  const pending = pendingReleases.get(url);
  if (pending) {
    clearTimeout(pending.timer);
    pendingReleases.delete(url);
    const sceneToDispose = pending.scene;
    pending.scene = null;
    useGLTF.clear(url);
    if (sceneToDispose) disposeGltfScene(sceneToDispose);
    return;
  }
  useGLTF.clear(url);
};
