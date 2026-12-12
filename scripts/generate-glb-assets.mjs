/**
 * Aurelia Demonstration GLB Generator
 *
 * Builds genuine glTF 2.0 binary (.glb) jewellery assets from Three.js geometries
 * with named scene nodes (`Metal_*`, `Gem_Center`, `Gem_Halo`, `Gem_Accent`, `Gem_Pave`)
 * so the 3D viewer and configurator can apply real-time PBR materials and swap cuts/settings.
 *
 * Note: These are programmatically constructed demonstration 3D assets, not studio CAD scans.
 */

import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'models');

function ensureNonIndexedGeometry(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.computeVertexNormals();
  return g;
}

/**
 * Creates a faceted brilliant gemstone BufferGeometry (table + crown facets + girdle + pavilion).
 */
function createBrilliantGemGeometry({
  radiusX = 0.28,
  radiusZ = 0.28,
  crownHeight = 0.085,
  pavilionDepth = 0.22,
  girdleHeight = 0.025,
  segments = 16,
  pearPinch = false,
  stepSquare = false,
}) {
  const positions = [];

  const pushTri = (a, b, c) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const ringPoint = (angle, scaleR, y) => {
    if (stepSquare) {
      // Octagonal emerald-cut / square princess profile
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const maxC = Math.max(Math.abs(ca), Math.abs(sa), 0.001);
      // Chamfer corners slightly
      const x = (ca / maxC) * 0.88 * scaleR * radiusX;
      const z = (sa / maxC) * 0.88 * scaleR * radiusZ;
      return [x, y, z];
    }
    let rx = Math.cos(angle) * scaleR * radiusX;
    let rz = Math.sin(angle) * scaleR * radiusZ;
    if (pearPinch) {
      // Taper +Z side into a pear tip and widen -Z side
      const t = (Math.sin(angle) + 1) * 0.5; // 0 at -Z, 1 at +Z
      const pinch = 1.15 - 0.72 * Math.pow(t, 1.35);
      rx *= pinch;
      if (Math.sin(angle) > 0) {
        rz *= 1.24;
      }
    }
    return [rx, y, rz];
  };

  const yTable = crownHeight + girdleHeight * 0.5;
  const yGirdleTop = girdleHeight * 0.5;
  const yGirdleBot = -girdleHeight * 0.5;
  const yCulet = -(pavilionDepth + girdleHeight * 0.5);

  const tableScale = stepSquare ? 0.68 : 0.58;
  const tableCenter = [0, yTable, 0];
  const culetPoint = [0, yCulet, 0];

  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;

    const t0 = ringPoint(a0, tableScale, yTable);
    const t1 = ringPoint(a1, tableScale, yTable);
    const gt0 = ringPoint(a0, 1.0, yGirdleTop);
    const gt1 = ringPoint(a1, 1.0, yGirdleTop);
    const gb0 = ringPoint(a0, 1.0, yGirdleBot);
    const gb1 = ringPoint(a1, 1.0, yGirdleBot);

    // Table fan (outward normal +Y: CCW viewed from +Y)
    pushTri(tableCenter, t1, t0);

    // Crown bezel facets
    pushTri(t0, t1, gt1);
    pushTri(t0, gt1, gt0);

    // Girdle band
    pushTri(gt0, gt1, gb1);
    pushTri(gt0, gb1, gb0);

    // Pavilion facets to culet
    pushTri(gb0, gb1, culetPoint);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a rounded comfort-fit ring shank oriented in XY plane (band center at origin, crown at +Y).
 */
function createRingBandGeometry({
  innerRadius = 0.82,
  tubeRadius = 0.085,
  radialSegments = 20,
  tubularSegments = 64,
  cathedralPinch = true,
}) {
  const geo = new THREE.TorusGeometry(innerRadius, tubeRadius, radialSegments, tubularSegments);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    // Subtle comfort-fit widening at bottom and tapering near top gallery
    if (cathedralPinch && y > 0.2) {
      const factor = 1 - Math.min(0.32, (y - 0.2) * 0.35);
      z *= factor;
    }
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return ensureNonIndexedGeometry(geo);
}

/**
 * Merges multiple positioned BufferGeometries (all non-indexed) into one BufferGeometry.
 */
function mergeGeometries(geos) {
  let totalVerts = 0;
  const prepared = geos.map((g) => ensureNonIndexedGeometry(g));
  for (const g of prepared) {
    totalVerts += g.attributes.position.count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (const g of prepared) {
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    positions.set(p, offset);
    normals.set(n, offset);
    offset += p.length;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return out;
}

function transformedGeo(geo, { position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const g = geo.clone();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotation[0], rotation[1], rotation[2]));
  m.compose(
    new THREE.Vector3(position[0], position[1], position[2]),
    q,
    new THREE.Vector3(scale[0], scale[1], scale[2])
  );
  g.applyMatrix4(m);
  return g;
}

function createProng(x, y, z, height = 0.32, radius = 0.026, tiltX = 0, tiltZ = 0) {
  const cyl = new THREE.CylinderGeometry(radius * 0.72, radius, height, 10);
  const tip = new THREE.SphereGeometry(radius * 0.85, 10, 8);
  const tCyl = transformedGeo(cyl, { position: [0, height * 0.5, 0] });
  const tTip = transformedGeo(tip, { position: [0, height, 0] });
  const combined = mergeGeometries([tCyl, tTip]);
  return transformedGeo(combined, { position: [x, y, z], rotation: [tiltX, 0, tiltZ] });
}

/**
 * Serializes an array of mesh specs `{ name, geometry, material }` into a valid glTF 2.0 binary (.glb).
 */
function writeGLB(filePath, meshSpecs) {
  const accessors = [];
  const bufferViews = [];
  const meshes = [];
  const nodes = [];
  const materials = [];
  const materialIndexByKey = new Map();

  const chunks = [];
  let byteOffset = 0;

  const pad4 = (n) => (4 - (n % 4)) % 4;

  const appendTypedArray = (typedArray) => {
    const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const pad = pad4(raw.byteLength);
    chunks.push(raw);
    if (pad > 0) chunks.push(Buffer.alloc(pad));
    const currentOffset = byteOffset;
    byteOffset += raw.byteLength + pad;
    return { offset: currentOffset, length: raw.byteLength };
  };

  for (const spec of meshSpecs) {
    const geo = ensureNonIndexedGeometry(spec.geometry);
    const posArr = new Float32Array(geo.attributes.position.array);
    const normArr = new Float32Array(geo.attributes.normal.array);
    const vertCount = posArr.length / 3;

    let min = [Infinity, Infinity, Infinity];
    let max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < posArr.length; i += 3) {
      min[0] = Math.min(min[0], posArr[i]);
      min[1] = Math.min(min[1], posArr[i + 1]);
      min[2] = Math.min(min[2], posArr[i + 2]);
      max[0] = Math.max(max[0], posArr[i]);
      max[1] = Math.max(max[1], posArr[i + 1]);
      max[2] = Math.max(max[2], posArr[i + 2]);
    }

    const posView = appendTypedArray(posArr);
    const normView = appendTypedArray(normArr);

    const posViewIdx = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset: posView.offset,
      byteLength: posView.length,
      target: 34962,
    });

    const normViewIdx = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset: normView.offset,
      byteLength: normView.length,
      target: 34962,
    });

    const posAccIdx = accessors.length;
    accessors.push({
      bufferView: posViewIdx,
      componentType: 5126, // FLOAT
      count: vertCount,
      type: 'VEC3',
      min,
      max,
    });

    const normAccIdx = accessors.length;
    accessors.push({
      bufferView: normViewIdx,
      componentType: 5126,
      count: vertCount,
      type: 'VEC3',
    });

    const matKey = JSON.stringify(spec.material);
    let matIdx = materialIndexByKey.get(matKey);
    if (matIdx === undefined) {
      matIdx = materials.length;
      materialIndexByKey.set(matKey, matIdx);
      materials.push({
        name: spec.material.name || `Mat_${matIdx}`,
        pbrMetallicRoughness: {
          baseColorFactor: spec.material.baseColorFactor,
          metallicFactor: spec.material.metallicFactor,
          roughnessFactor: spec.material.roughnessFactor,
        },
      });
    }

    const meshIdx = meshes.length;
    meshes.push({
      name: spec.name,
      primitives: [
        {
          attributes: {
            POSITION: posAccIdx,
            NORMAL: normAccIdx,
          },
          material: matIdx,
        },
      ],
    });

    nodes.push({
      name: spec.name,
      mesh: meshIdx,
    });
  }

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'Aurelia Procedural Jewellery GLB Builder',
    },
    scene: 0,
    scenes: [{ name: 'AureliaJewelleryScene', nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: byteOffset }],
  };

  const jsonRaw = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jsonPad = pad4(jsonRaw.byteLength);
  const jsonChunk = Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]);
  const binChunk = Buffer.concat(chunks);

  const totalLength = 12 + 8 + jsonChunk.byteLength + 8 + binChunk.byteLength;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4); // version 2
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonChunk.byteLength, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binChunk.byteLength, 0);
  binHeader.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  const finalBuf = Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binChunk]);
  fs.writeFileSync(filePath, finalBuf);
  console.log(`Generated ${path.basename(filePath)} (${(finalBuf.byteLength / 1024).toFixed(1)} KB)`);
}

const GOLD_MAT = {
  name: 'Aurelia_Gold_Base',
  baseColorFactor: [0.831, 0.686, 0.216, 1.0],
  metallicFactor: 1.0,
  roughnessFactor: 0.16,
};

const DIAMOND_MAT = {
  name: 'Aurelia_Gem_Base',
  baseColorFactor: [0.95, 0.97, 1.0, 1.0],
  metallicFactor: 0.0,
  roughnessFactor: 0.04,
};

function buildAllModels() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // 1. Center Gemstone Cut Variants (centered at [0, 1.05, 0] for ring seat compatibility)
  const gemHeightOffset = 1.05;
  const shapes = [
    {
      file: 'gem-round.glb',
      geo: createBrilliantGemGeometry({ radiusX: 0.28, radiusZ: 0.28, segments: 16 }),
    },
    {
      file: 'gem-princess.glb',
      geo: createBrilliantGemGeometry({ radiusX: 0.27, radiusZ: 0.27, segments: 8, stepSquare: true }),
    },
    {
      file: 'gem-oval.glb',
      geo: createBrilliantGemGeometry({ radiusX: 0.24, radiusZ: 0.34, segments: 18 }),
    },
    {
      file: 'gem-pear.glb',
      geo: createBrilliantGemGeometry({ radiusX: 0.24, radiusZ: 0.34, segments: 18, pearPinch: true }),
    },
    {
      file: 'gem-emerald.glb',
      geo: createBrilliantGemGeometry({
        radiusX: 0.23,
        radiusZ: 0.33,
        crownHeight: 0.075,
        pavilionDepth: 0.2,
        segments: 8,
        stepSquare: true,
      }),
    },
  ];

  for (const s of shapes) {
    writeGLB(path.join(OUTPUT_DIR, s.file), [
      {
        name: 'Gem_Center',
        geometry: transformedGeo(s.geo, { position: [0, gemHeightOffset, 0] }),
        material: DIAMOND_MAT,
      },
    ]);
  }

  // 2. Ring Setting Variants
  const baseBand = createRingBandGeometry({ innerRadius: 0.82, tubeRadius: 0.082 });
  const basketCollar = transformedGeo(new THREE.TorusGeometry(0.18, 0.025, 12, 28), {
    position: [0, 0.95, 0],
    rotation: [Math.PI / 2, 0, 0],
  });
  const fourProngs = [
    createProng(0.19, 0.86, 0.19, 0.28, 0.024, -0.14, 0.14),
    createProng(-0.19, 0.86, 0.19, 0.28, 0.024, -0.14, -0.14),
    createProng(0.19, 0.86, -0.19, 0.28, 0.024, 0.14, 0.14),
    createProng(-0.19, 0.86, -0.19, 0.28, 0.024, 0.14, -0.14),
  ];

  // Solitaire
  writeGLB(path.join(OUTPUT_DIR, 'ring-solitaire.glb'), [
    { name: 'Metal_Band', geometry: baseBand, material: GOLD_MAT },
    { name: 'Metal_Setting', geometry: mergeGeometries([basketCollar, ...fourProngs]), material: GOLD_MAT },
  ]);

  // Halo
  const haloRing = transformedGeo(new THREE.TorusGeometry(0.36, 0.042, 12, 36), {
    position: [0, 1.03, 0],
    rotation: [Math.PI / 2, 0, 0],
  });
  const haloGems = [];
  const haloStoneBase = createBrilliantGemGeometry({
    radiusX: 0.05,
    radiusZ: 0.05,
    crownHeight: 0.02,
    pavilionDepth: 0.04,
    girdleHeight: 0.008,
    segments: 10,
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    haloGems.push(
      transformedGeo(haloStoneBase, {
        position: [Math.cos(a) * 0.36, 1.06, Math.sin(a) * 0.36],
      })
    );
  }
  writeGLB(path.join(OUTPUT_DIR, 'ring-halo.glb'), [
    { name: 'Metal_Band', geometry: baseBand, material: GOLD_MAT },
    { name: 'Metal_Setting', geometry: mergeGeometries([basketCollar, haloRing, ...fourProngs]), material: GOLD_MAT },
    { name: 'Gem_Halo', geometry: mergeGeometries(haloGems), material: DIAMOND_MAT },
  ]);

  // Three-Stone
  const sideStone = createBrilliantGemGeometry({
    radiusX: 0.14,
    radiusZ: 0.14,
    crownHeight: 0.05,
    pavilionDepth: 0.11,
    segments: 12,
  });
  const leftSideGem = transformedGeo(sideStone, { position: [-0.43, 0.94, 0], rotation: [0, 0, 0.36] });
  const rightSideGem = transformedGeo(sideStone, { position: [0.43, 0.94, 0], rotation: [0, 0, -0.36] });
  const leftBasket = transformedGeo(new THREE.TorusGeometry(0.11, 0.02, 10, 20), {
    position: [-0.41, 0.88, 0],
    rotation: [Math.PI / 2, 0.36, 0],
  });
  const rightBasket = transformedGeo(new THREE.TorusGeometry(0.11, 0.02, 10, 20), {
    position: [0.41, 0.88, 0],
    rotation: [Math.PI / 2, -0.36, 0],
  });
  writeGLB(path.join(OUTPUT_DIR, 'ring-three-stone.glb'), [
    { name: 'Metal_Band', geometry: baseBand, material: GOLD_MAT },
    {
      name: 'Metal_Setting',
      geometry: mergeGeometries([basketCollar, leftBasket, rightBasket, ...fourProngs]),
      material: GOLD_MAT,
    },
    { name: 'Gem_Accent', geometry: mergeGeometries([leftSideGem, rightSideGem]), material: DIAMOND_MAT },
  ]);

  // Pavé
  const paveGems = [];
  const paveUnit = createBrilliantGemGeometry({
    radiusX: 0.044,
    radiusZ: 0.044,
    crownHeight: 0.018,
    pavilionDepth: 0.036,
    girdleHeight: 0.008,
    segments: 10,
  });
  for (let i = 0; i < 9; i++) {
    const angleLeft = Math.PI * 0.5 + 0.38 + i * 0.14;
    const angleRight = Math.PI * 0.5 - 0.38 - i * 0.14;
    const r = 0.9;
    paveGems.push(
      transformedGeo(paveUnit, {
        position: [Math.cos(angleLeft) * r, Math.sin(angleLeft) * r, 0],
        rotation: [0, 0, angleLeft - Math.PI / 2],
      }),
      transformedGeo(paveUnit, {
        position: [Math.cos(angleRight) * r, Math.sin(angleRight) * r, 0],
        rotation: [0, 0, angleRight - Math.PI / 2],
      })
    );
  }
  writeGLB(path.join(OUTPUT_DIR, 'ring-pave.glb'), [
    { name: 'Metal_Band', geometry: baseBand, material: GOLD_MAT },
    { name: 'Metal_Setting', geometry: mergeGeometries([basketCollar, ...fourProngs]), material: GOLD_MAT },
    { name: 'Gem_Pave', geometry: mergeGeometries(paveGems), material: DIAMOND_MAT },
  ]);

  // 3. Hero Diamond Necklace (aurelia-eternity-necklace.glb)
  const collarMetals = [];
  const collarGems = [];
  const totalCollets = 29;
  for (let i = 0; i < totalCollets; i++) {
    const t = i / (totalCollets - 1); // 0 .. 1
    const theta = -Math.PI * 0.85 + t * Math.PI * 1.7;
    const centerDist = 1 - Math.abs(t - 0.5) * 2; // 0 at back, 1 at center front
    const radiusX = 1.38;
    const radiusZ = 1.48;
    const x = Math.sin(theta) * radiusX;
    const z = Math.cos(theta) * radiusZ * 0.88;
    const y = -Math.pow(centerDist, 1.45) * 0.52 + 0.25;

    const stoneScale = 0.55 + centerDist * 0.72;
    const colletRing = transformedGeo(new THREE.TorusGeometry(0.088 * stoneScale, 0.022 * stoneScale, 10, 18), {
      position: [x, y, z],
      rotation: [0.35, -theta, 0],
    });
    const linkBar = transformedGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), {
      position: [x, y + 0.02, z],
      rotation: [0, -theta, Math.PI / 2],
    });
    collarMetals.push(colletRing, linkBar);

    const gem = createBrilliantGemGeometry({
      radiusX: 0.078 * stoneScale,
      radiusZ: 0.078 * stoneScale,
      crownHeight: 0.028 * stoneScale,
      pavilionDepth: 0.062 * stoneScale,
      girdleHeight: 0.01,
      segments: 12,
    });
    collarGems.push(
      transformedGeo(gem, {
        position: [x, y + 0.018, z + 0.01],
        rotation: [0.55, -theta, 0],
      })
    );
  }

  // Central suspended Pear Drop Pendant
  const bailGeo = transformedGeo(new THREE.TorusGeometry(0.065, 0.016, 10, 18), {
    position: [0, -0.34, 1.33],
  });
  const dropFrame = transformedGeo(new THREE.TorusGeometry(0.18, 0.02, 10, 24), {
    position: [0, -0.58, 1.35],
    scale: [0.85, 1.25, 1],
  });
  collarMetals.push(bailGeo, dropFrame);

  const dropGem = transformedGeo(
    createBrilliantGemGeometry({
      radiusX: 0.16,
      radiusZ: 0.23,
      crownHeight: 0.055,
      pavilionDepth: 0.14,
      segments: 16,
      pearPinch: true,
    }),
    {
      position: [0, -0.58, 1.37],
      rotation: [Math.PI / 2, 0, Math.PI],
    }
  );

  writeGLB(path.join(OUTPUT_DIR, 'aurelia-eternity-necklace.glb'), [
    { name: 'Metal_Collar', geometry: mergeGeometries(collarMetals), material: GOLD_MAT },
    { name: 'Gem_Accent', geometry: mergeGeometries(collarGems), material: DIAMOND_MAT },
    { name: 'Gem_Center', geometry: dropGem, material: DIAMOND_MAT },
  ]);

  // 4. Drop Earrings (earring-drop.glb)
  const buildSingleEarring = (offsetX) => {
    const studMetal = transformedGeo(new THREE.TorusGeometry(0.11, 0.022, 10, 22), {
      position: [offsetX, 0.55, 0],
    });
    const barMetal = transformedGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 10), {
      position: [offsetX, 0.28, 0],
    });
    const dropSetting = transformedGeo(new THREE.TorusGeometry(0.16, 0.022, 10, 24), {
      position: [offsetX, -0.1, 0],
      scale: [0.85, 1.25, 1],
    });
    const studGem = transformedGeo(
      createBrilliantGemGeometry({ radiusX: 0.095, radiusZ: 0.095, crownHeight: 0.03, pavilionDepth: 0.08, segments: 12 }),
      { position: [offsetX, 0.55, 0.02], rotation: [Math.PI / 2, 0, 0] }
    );
    const dropGemUnit = transformedGeo(
      createBrilliantGemGeometry({
        radiusX: 0.15,
        radiusZ: 0.22,
        crownHeight: 0.05,
        pavilionDepth: 0.12,
        segments: 14,
        pearPinch: true,
      }),
      { position: [offsetX, -0.12, 0.03], rotation: [Math.PI / 2, 0, Math.PI] }
    );
    return {
      metals: [studMetal, barMetal, dropSetting],
      center: dropGemUnit,
      accent: studGem,
    };
  };

  const leftEar = buildSingleEarring(-0.46);
  const rightEar = buildSingleEarring(0.46);
  writeGLB(path.join(OUTPUT_DIR, 'earring-drop.glb'), [
    { name: 'Metal_Setting', geometry: mergeGeometries([...leftEar.metals, ...rightEar.metals]), material: GOLD_MAT },
    { name: 'Gem_Center', geometry: mergeGeometries([leftEar.center, rightEar.center]), material: DIAMOND_MAT },
    { name: 'Gem_Accent', geometry: mergeGeometries([leftEar.accent, rightEar.accent]), material: DIAMOND_MAT },
  ]);

  // 5. Tennis Bracelet (bracelet-tennis.glb)
  const braceMetals = [];
  const braceGems = [];
  const linkCount = 26;
  const braceGemBase = createBrilliantGemGeometry({
    radiusX: 0.075,
    radiusZ: 0.075,
    crownHeight: 0.028,
    pavilionDepth: 0.055,
    segments: 12,
  });
  for (let i = 0; i < linkCount; i++) {
    const a = (i / linkCount) * Math.PI * 2;
    const r = 1.05;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.86;
    braceMetals.push(
      transformedGeo(new THREE.BoxGeometry(0.14, 0.11, 0.14), {
        position: [x, 0, z],
        rotation: [0, -a, 0],
      })
    );
    braceGems.push(
      transformedGeo(braceGemBase, {
        position: [x * 1.06, 0.02, z * 1.06],
        rotation: [0, -a, -Math.PI / 2],
      })
    );
  }
  writeGLB(path.join(OUTPUT_DIR, 'bracelet-tennis.glb'), [
    { name: 'Metal_Band', geometry: mergeGeometries(braceMetals), material: GOLD_MAT },
    { name: 'Gem_Center', geometry: mergeGeometries(braceGems), material: DIAMOND_MAT },
  ]);

  // 6. Sculpted Architectural Bangle (bangle-sculpted.glb)
  const bangleBody = transformedGeo(new THREE.TorusGeometry(1.08, 0.11, 16, 64), {
    rotation: [Math.PI / 2, 0, 0],
    scale: [1.08, 0.88, 1.35],
  });
  const bangleGems = [];
  const bangleGemUnit = createBrilliantGemGeometry({
    radiusX: 0.058,
    radiusZ: 0.058,
    crownHeight: 0.022,
    pavilionDepth: 0.04,
    segments: 10,
  });
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.22;
    const x = Math.sin(a) * 1.22;
    const z = Math.cos(a) * 0.99;
    bangleGems.push(
      transformedGeo(bangleGemUnit, {
        position: [x, 0, z],
        rotation: [Math.PI / 2, 0, -a],
      })
    );
  }
  writeGLB(path.join(OUTPUT_DIR, 'bangle-sculpted.glb'), [
    { name: 'Metal_Band', geometry: bangleBody, material: GOLD_MAT },
    { name: 'Gem_Center', geometry: mergeGeometries(bangleGems), material: DIAMOND_MAT },
  ]);
}

buildAllModels();
