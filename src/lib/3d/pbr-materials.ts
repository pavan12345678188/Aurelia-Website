import * as THREE from 'three';
import {
  GEMSTONES,
  METALS,
  type GemstoneId,
  type MetalId,
} from '@/lib/3d/asset-manifest';

export function createMetalMaterial(metalId: MetalId): THREE.MeshPhysicalMaterial {
  const spec = METALS[metalId];
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.hex),
    metalness: spec.metalness,
    roughness: spec.roughness,
    envMapIntensity: spec.envMapIntensity,
    clearcoat: 0.25,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
  });
}

export function createGemstoneMaterial(
  gemstoneId: GemstoneId,
  isAccent = false
): THREE.MeshPhysicalMaterial {
  const spec = GEMSTONES[gemstoneId];
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.hex),
    attenuationColor: new THREE.Color(spec.attenuationHex),
    attenuationDistance: isAccent ? 0.5 : 0.85,
    ior: spec.ior,
    transmission: spec.transmission,
    thickness: isAccent ? spec.thickness * 0.5 : spec.thickness,
    roughness: spec.roughness,
    metalness: 0.0,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: gemstoneId === 'diamond' ? 2.4 : 1.9,
    iridescence: gemstoneId === 'diamond' ? 0.38 : 0.14,
    iridescenceIOR: 1.35,
    specularIntensity: 1.0,
    flatShading: true,
  });
}

/**
 * Traverses a loaded GLTF scene and applies PBR Metal & Gemstone materials
 * based on Aurelia's standard node naming contract:
 * - Metal nodes: names containing `Metal` (e.g. `Metal_Band`, `Metal_Prongs`, `Metal_Setting`)
 * - Center gem nodes: `Gem_Center`
 * - Accent gem nodes: `Gem_Accent` or `Gem_Pave` or `Gem_Halo`
 */
export function applyJewelleryMaterials(
  root: THREE.Object3D,
  metalId: MetalId,
  gemstoneId: GemstoneId
): () => void {
  const metalMat = createMetalMaterial(metalId);
  const centerGemMat = createGemstoneMaterial(gemstoneId, false);
  const accentGemMat = createGemstoneMaterial('diamond', true);

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const n = obj.name.toLowerCase();
    if (n.includes('gem_center')) {
      obj.material = centerGemMat;
    } else if (n.includes('gem_')) {
      // Accent diamonds stay crisp white unless center stone is colored on a single-stone piece
      obj.material = n.includes('accent') || n.includes('halo') || n.includes('pave')
        ? accentGemMat
        : centerGemMat;
    } else if (n.includes('metal')) {
      obj.material = metalMat;
    }
  });

  return () => {
    metalMat.dispose();
    centerGemMat.dispose();
    accentGemMat.dispose();
  };
}
