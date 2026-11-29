import * as THREE from 'three';
import type { MinimapTrackData, TrackDefinition, TrackSample } from '../types/racing';

export interface BuiltTrack {
  group: THREE.Group;
  samples: TrackSample[];
  roadHalfWidth: number;
  barrierDist: number;
  minimapData: MinimapTrackData;
  dispose: () => void;
}

export const HORIZON_HUB_POS = { x: -45, z: -55 };

export function freeRoamHeightAt(x: number, z: number): number {
  const hubDx = x - HORIZON_HUB_POS.x;
  const hubDz = z - HORIZON_HUB_POS.z;
  const hubDist = Math.hypot(hubDx, hubDz);
  const hubFlat = THREE.MathUtils.smoothstep(hubDist, 82, 175);

  const rolling =
    Math.sin(x * 0.0085) * Math.cos(z * 0.0075) * 4.2 +
    Math.sin((x + z) * 0.0048) * 3.1 +
    Math.cos(x * 0.017 - z * 0.014) * 1.4;

  // Scottish Loch depression east of Horizon Festival
  const lochDist = Math.hypot(x - 245, z - -105);
  const lochDip = -3.4 * (1 - THREE.MathUtils.smoothstep(lochDist, 72, 138));

  // Distant Highland mountains rising outside main valley
  const radial = Math.hypot(x, z);
  const outerRise =
    radial > 630
      ? Math.pow((radial - 630) / 180, 1.45) *
        (14 + 6 * Math.sin(Math.atan2(z, x) * 5))
      : 0;

  // Horizon Danger Sign Jump Ramp at x=-78, z=-58 -> -92
  let rampH = 0;
  if (x > -88 && x < -68 && z >= -106 && z <= -58) {
    const sideBlend = 1 - THREE.MathUtils.smoothstep(Math.abs(x - -78), 6, 10);
    if (z > -92) {
      const u = THREE.MathUtils.clamp((-58 - z) / 34, 0, 1);
      rampH = 3.8 * u * u * (3 - 2 * u) * sideBlend;
    } else {
      const u = THREE.MathUtils.clamp((-92 - z) / 14, 0, 1);
      rampH = 3.8 * (1 - u * u) * sideBlend;
    }
  }

  return Math.max(-2.8, rolling * hubFlat + lochDip + outerRise + rampH);
}

function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#24262b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18000; i++) {
    const v = 22 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  ctx.fillStyle = 'rgba(240,242,245,0.82)';
  ctx.fillRect(10, 0, 9, 512);
  ctx.fillRect(493, 0, 9, 512);

  ctx.fillStyle = 'rgba(10,10,13,0.25)';
  ctx.fillRect(128, 0, 48, 512);
  ctx.fillRect(336, 0, 48, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHighwayAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1f2228';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18000; i++) {
    const v = 20 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v + 3})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Outer highway shoulder solid lines + amber inner median accent
  ctx.fillStyle = 'rgba(245, 245, 248, 0.85)';
  ctx.fillRect(14, 0, 7, 512);
  ctx.fillRect(491, 0, 7, 512);

  // 3-lane dashed white dividers
  ctx.fillStyle = 'rgba(245, 245, 248, 0.82)';
  for (let y = 24; y < 512; y += 128) {
    ctx.fillRect(172, y, 7, 64);
    ctx.fillRect(333, y, 7, 64);
  }

  // Subtle tire grooves per lane
  ctx.fillStyle = 'rgba(10, 12, 15, 0.22)';
  ctx.fillRect(68, 0, 54, 512);
  ctx.fillRect(228, 0, 54, 512);
  ctx.fillRect(388, 0, 54, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDriftAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#21242b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18000; i++) {
    const v = 22 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Sweeping black rubber drift skidmarks across the wide tarmac
  ctx.strokeStyle = 'rgba(8, 10, 13, 0.45)';
  ctx.lineWidth = 14;
  for (let lane = 0; lane < 4; lane++) {
    ctx.beginPath();
    const xBase = 85 + lane * 105;
    ctx.moveTo(xBase, 0);
    ctx.bezierCurveTo(xBase + 55, 160, xBase - 45, 340, xBase + 15, 512);
    ctx.stroke();
  }

  // Drift outer/inner edge rumble lines (yellow/white Matsuri stripes)
  ctx.fillStyle = 'rgba(245, 196, 0, 0.9)';
  ctx.fillRect(8, 0, 10, 512);
  ctx.fillStyle = 'rgba(244, 244, 245, 0.9)';
  ctx.fillRect(494, 0, 10, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHorizonRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2b2e35';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 16000; i++) {
    const v = 32 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Country B-road white edge lines
  ctx.fillStyle = 'rgba(244, 244, 246, 0.78)';
  ctx.fillRect(14, 0, 7, 512);
  ctx.fillRect(491, 0, 7, 512);

  // Dashed center divider
  ctx.fillStyle = 'rgba(248, 250, 252, 0.84)';
  for (let y = 20; y < 512; y += 96) {
    ctx.fillRect(252, y, 8, 48);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createAsphaltRoughnessTexture(isHighway: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = isHighway ? '#969696' : '#b8b8b8';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle glossy worn tire paths & damp patches
  if (isHighway) {
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(32, 0, 28, 256);
    ctx.fillRect(114, 0, 28, 256);
    ctx.fillRect(196, 0, 28, 256);
    for (let i = 0; i < 45; i++) {
      const r = 10 + Math.random() * 26;
      const g = ctx.createRadialGradient(
        Math.random() * 256,
        Math.random() * 256,
        1,
        Math.random() * 256,
        Math.random() * 256,
        r
      );
      g.addColorStop(0, 'rgba(60,60,60,0.45)');
      g.addColorStop(1, 'rgba(150,150,150,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
  } else {
    ctx.fillStyle = '#808080';
    ctx.fillRect(62, 0, 32, 256);
    ctx.fillRect(162, 0, 32, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createLightPoolTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 195, 110, 0.52)');
  grad.addColorStop(0.45, 'rgba(255, 165, 70, 0.2)');
  grad.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCurbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(0, 64, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2f4e25';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#26411d' : '#3a5d2e';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(90, 90);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createUrbanBayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#131822';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(40, 52, 72, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBuildingFacadeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#10141c';
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 8; y < 248; y += 12) {
    for (let x = 8; x < 120; x += 14) {
      const lit = Math.random();
      if (lit > 0.62) {
        ctx.fillStyle = lit > 0.86 ? '#fde68a' : '#93c5fd';
      } else {
        ctx.fillStyle = '#1b2230';
      }
      ctx.fillRect(x, y, 8, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGravelShoulderTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5a5244';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5500; i++) {
    const shade = 65 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${shade + 6},${shade},${shade - 10})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRallyGravelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8b6a44';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dusty edges
  const edgeGrad = ctx.createLinearGradient(0, 0, 512, 0);
  edgeGrad.addColorStop(0, 'rgba(110, 82, 48, 0.55)');
  edgeGrad.addColorStop(0.14, 'rgba(139, 106, 68, 0)');
  edgeGrad.addColorStop(0.86, 'rgba(139, 106, 68, 0)');
  edgeGrad.addColorStop(1, 'rgba(110, 82, 48, 0.55)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Two darker compacted wheel ruts
  ctx.fillStyle = 'rgba(72, 52, 32, 0.36)';
  ctx.fillRect(122, 0, 66, 512);
  ctx.fillRect(324, 0, 66, 512);

  // Coarse gravel stones & warm ochre sand speckles
  for (let i = 0; i < 22000; i++) {
    const r = Math.random();
    if (r < 0.35) {
      const shade = 75 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${shade + 18},${shade},${shade - 18})`;
    } else if (r < 0.72) {
      const shade = 128 + Math.floor(Math.random() * 44);
      ctx.fillStyle = `rgb(${shade + 22},${shade + 4},${shade - 26})`;
    } else {
      ctx.fillStyle = 'rgba(218, 185, 132, 0.55)';
    }
    const sz = Math.random() > 0.85 ? 3 : 2;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, sz, sz);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRallyJumpSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 116, 116);

  // Jump ramp icon + exclamation
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(20, 88);
  ctx.lineTo(68, 56);
  ctx.lineTo(68, 88);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(74, 54);
  ctx.lineTo(106, 86);
  ctx.lineTo(94, 88);
  ctx.lineTo(68, 62);
  ctx.closePath();
  ctx.fill();

  ctx.font = '700 20px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKOK!', 64, 34);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHighwaySignTexture(
  routeCode: string,
  title: string,
  subtitle: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 118);

  // Route shield badge
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(22, 24, 90, 80);
  ctx.fillStyle = '#111827';
  ctx.font = '700 42px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(routeCode, 67, 78);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 134, 62);
  ctx.fillStyle = '#d1fae5';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 134, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildRibbonMesh(
  samples: TrackSample[],
  offsetCenter: number,
  halfWidth: number,
  heightY: number,
  uvRepeat: number,
  material: THREE.Material,
  closed = true
): THREE.Mesh {
  const count = samples.length;
  const steps = closed ? count : count - 1;
  const positions = new Float32Array((steps + 1) * 2 * 3);
  const normals = new Float32Array((steps + 1) * 2 * 3);
  const uvs = new Float32Array((steps + 1) * 2 * 2);
  const indices: number[] = [];

  const left = new THREE.Vector3();
  const right = new THREE.Vector3();
  const center = new THREE.Vector3();

  for (let i = 0; i <= steps; i++) {
    const s = closed ? samples[i % count] : samples[Math.min(i, count - 1)];
    center.copy(s.pos).addScaledVector(s.normal, offsetCenter);
    left.copy(center).addScaledVector(s.normal, halfWidth);
    right.copy(center).addScaledVector(s.normal, -halfWidth);

    const vIdx = i * 2;
    positions[vIdx * 3] = left.x;
    positions[vIdx * 3 + 1] = s.pos.y + heightY;
    positions[vIdx * 3 + 2] = left.z;

    positions[(vIdx + 1) * 3] = right.x;
    positions[(vIdx + 1) * 3 + 1] = s.pos.y + heightY;
    positions[(vIdx + 1) * 3 + 2] = right.z;

    normals[vIdx * 3 + 1] = 1;
    normals[(vIdx + 1) * 3 + 1] = 1;

    const vCoord = (i / Math.max(1, steps)) * uvRepeat;
    uvs[vIdx * 2] = 0;
    uvs[vIdx * 2 + 1] = vCoord;
    uvs[(vIdx + 1) * 2] = 1;
    uvs[(vIdx + 1) * 2 + 1] = vCoord;

    if (i < steps) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function buildBermMesh(
  samples: TrackSample[],
  innerOffset: number,
  outerOffset: number,
  topHeight: number,
  bottomHeight: number,
  uvRepeat: number,
  material: THREE.Material,
  closed = true
): THREE.Mesh {
  const count = samples.length;
  const steps = closed ? count : count - 1;
  const positions = new Float32Array((steps + 1) * 2 * 3);
  const uvs = new Float32Array((steps + 1) * 2 * 2);
  const indices: number[] = [];

  const inner = new THREE.Vector3();
  const outer = new THREE.Vector3();

  for (let i = 0; i <= steps; i++) {
    const s = closed ? samples[i % count] : samples[Math.min(i, count - 1)];
    inner.copy(s.pos).addScaledVector(s.normal, innerOffset);
    outer.copy(s.pos).addScaledVector(s.normal, outerOffset);

    const vIdx = i * 2;
    const swapOrder = outerOffset < innerOffset;
    const pA = swapOrder ? outer : inner;
    const yA = swapOrder ? bottomHeight : s.pos.y + topHeight;
    const pB = swapOrder ? inner : outer;
    const yB = swapOrder ? s.pos.y + topHeight : bottomHeight;

    positions[vIdx * 3] = pA.x;
    positions[vIdx * 3 + 1] = yA;
    positions[vIdx * 3 + 2] = pA.z;

    positions[(vIdx + 1) * 3] = pB.x;
    positions[(vIdx + 1) * 3 + 1] = yB;
    positions[(vIdx + 1) * 3 + 2] = pB.z;

    const vCoord = (i / Math.max(1, steps)) * uvRepeat;
    uvs[vIdx * 2] = 0;
    uvs[vIdx * 2 + 1] = vCoord;
    uvs[(vIdx + 1) * 2] = 1;
    uvs[(vIdx + 1) * 2 + 1] = vCoord;

    if (i < steps) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function buildTrackScene(
  def: TrackDefinition,
  maxAnisotropy: number
): BuiltTrack {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isHighway = def.environment === 'highway';
  const isDrift = def.environment === 'drift';
  const isRally = def.environment === 'rally';
  const isHorizon = def.environment === 'horizon';
  const isPointToPoint = Boolean(def.isPointToPoint);
  const isForest = def.id === 'forest';
  const TRACK_SAMPLES = isForest ? 1200 : isHighway || isHorizon ? 720 : isRally ? 560 : 480;
  const controlVectors = def.controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(controlVectors, !isPointToPoint, 'catmullrom', 0.5);
  const up = new THREE.Vector3(0, 1, 0);

  const samples: TrackSample[] = [];
  for (let i = 0; i < TRACK_SAMPLES; i++) {
    const t = isPointToPoint ? i / (TRACK_SAMPLES - 1) : i / TRACK_SAMPLES;
    const pos = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const normal = new THREE.Vector3().crossVectors(up, tangent).normalize();
    samples.push({ t, pos, tangent, normal });
  }

  if (isHorizon) {
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      samples[i].pos.y = freeRoamHeightAt(samples[i].pos.x, samples[i].pos.z);
    }
    const flatTangent = new THREE.Vector3();
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      const prev = samples[(i - 1 + TRACK_SAMPLES) % TRACK_SAMPLES].pos;
      const next = samples[(i + 1) % TRACK_SAMPLES].pos;
      samples[i].tangent.subVectors(next, prev).normalize();
      flatTangent.set(samples[i].tangent.x, 0, samples[i].tangent.z).normalize();
      samples[i].normal.crossVectors(up, flatTangent).normalize();
    }
  }

  // Embed rally jump ramps + rolling gravel crests along Rally / Forest stages
  const rallyJumpPeaks = isForest
    ? [
        { center: 0.17, peak: 2.85, upSpan: 0.015, downSpan: 0.022 },
        { center: 0.39, peak: 3.35, upSpan: 0.016, downSpan: 0.023 },
        { center: 0.63, peak: 3.1, upSpan: 0.015, downSpan: 0.022 },
        { center: 0.84, peak: 3.45, upSpan: 0.016, downSpan: 0.024 },
      ]
    : [
        { center: 0.145, peak: 2.95, upSpan: 0.032, downSpan: 0.044 },
        { center: 0.465, peak: 3.45, upSpan: 0.034, downSpan: 0.048 },
        { center: 0.785, peak: 3.05, upSpan: 0.032, downSpan: 0.045 },
      ];

  if (isRally) {
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      const t = samples[i].t;
      const startBlend = THREE.MathUtils.smoothstep(
        isPointToPoint ? Math.min(t, 1 - t) : Math.min(t, 1 - t),
        0.015,
        0.05
      );
      let hillY = isForest
        ? (0.9 * (1 - Math.cos(t * Math.PI * 16)) +
            0.45 * (1 - Math.cos(t * Math.PI * 30))) *
          startBlend
        : (0.65 * (1 - Math.cos(t * Math.PI * 10)) +
            0.35 * (1 - Math.cos(t * Math.PI * 18))) *
          startBlend;

      for (const jmp of rallyJumpPeaks) {
        const dt = t - jmp.center;
        if (dt <= 0 && dt >= -jmp.upSpan) {
          const u = 1 + dt / jmp.upSpan;
          const ramp = u * u * (3 - 2 * u);
          hillY += jmp.peak * Math.pow(ramp, 0.85);
        } else if (dt > 0 && dt <= jmp.downSpan) {
          const u = 1 - dt / jmp.downSpan;
          const slope = 0.5 - 0.5 * Math.cos(u * Math.PI);
          hillY += jmp.peak * slope;
        }
      }
      samples[i].pos.y = hillY;
    }

    // Recompute 3D tangents & horizontal normals after vertical elevation sculpt
    const flatTangent = new THREE.Vector3();
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      const prevIdx = isPointToPoint ? Math.max(0, i - 1) : (i - 1 + TRACK_SAMPLES) % TRACK_SAMPLES;
      const nextIdx = isPointToPoint ? Math.min(TRACK_SAMPLES - 1, i + 1) : (i + 1) % TRACK_SAMPLES;
      const prev = samples[prevIdx].pos;
      const next = samples[nextIdx].pos;
      samples[i].tangent.subVectors(next, prev).normalize();
      flatTangent.set(samples[i].tangent.x, 0, samples[i].tangent.z).normalize();
      samples[i].normal.crossVectors(up, flatTangent).normalize();
    }
  }

  let minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  samples.forEach((s) => {
    if (s.pos.x < minX) minX = s.pos.x;
    if (s.pos.x > maxX) maxX = s.pos.x;
    if (s.pos.z < minZ) minZ = s.pos.z;
    if (s.pos.z > maxZ) maxZ = s.pos.z;
  });

  const groundSize = isForest ? 8400 : isHighway ? 3600 : isHorizon ? 2600 : 1800;
  const groundTex = isHighway
    ? createUrbanBayTexture(maxAnisotropy)
    : createGrassTexture(maxAnisotropy);
  if (isForest) {
    groundTex.repeat.set(280, 280);
  } else if (isHorizon) {
    groundTex.repeat.set(110, 110);
  }
  textures.push(groundTex);

  if (isHorizon) {
    // Displaced high-res Scottish Highlands & Moorland terrain with heather/autumn vertex coloring
    const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize, 150, 150);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);
    const cMeadow = new THREE.Color(0x4b6a37);
    const cHeather = new THREE.Color(0x744767);
    const cAutumn = new THREE.Color(0x886c34);
    const cShore = new THREE.Color(0x7b6d54);
    const cTemp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = freeRoamHeightAt(vx, vz);
      posAttr.setY(i, vy);

      const heatherMask = THREE.MathUtils.clamp(
        0.5 + 0.5 * Math.sin(vx * 0.015 + vz * 0.011),
        0,
        1
      );
      const autumnMask = THREE.MathUtils.clamp(
        0.5 + 0.5 * Math.cos(vx * 0.012 - vz * 0.018),
        0,
        1
      );
      cTemp.copy(cMeadow);
      if (vy < -0.35) {
        cTemp.lerp(cShore, THREE.MathUtils.clamp((-0.35 - vy) / 1.1, 0, 1));
      } else {
        cTemp.lerp(cAutumn, autumnMask * 0.42);
        if (vy > 1.8) {
          cTemp.lerp(cHeather, heatherMask * THREE.MathUtils.clamp((vy - 1.8) / 5.5, 0, 0.72));
        }
      }
      colors[i * 3] = cTemp.r;
      colors[i * 3 + 1] = cTemp.g;
      colors[i * 3 + 2] = cTemp.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.02,
    });
    geometries.push(groundGeo);
    materials.push(groundMat);
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    group.add(groundMesh);
  } else {
    const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      color: isForest ? 0x7b8f68 : 0xffffff,
      roughness: isHighway ? 0.88 : 0.96,
      metalness: isHighway ? 0.12 : 0.0,
    });
    geometries.push(groundGeo);
    materials.push(groundMat);
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.set((minX + maxX) * 0.5, -0.05, (minZ + maxZ) * 0.5);
    groundMesh.receiveShadow = true;
    group.add(groundMesh);
  }

  const dummy = new THREE.Object3D();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const mid = new THREE.Vector3();

  let secondaryPoints: { x: number; z: number }[] | undefined;

  if (isHorizon) {
    // Forza Horizon 4 Britain: Open-world 2-lane British tarmac loop, cross-country dirt trail, Festival Hub, Loch, Viaduct & Castle
    const horizonRoadTex = createHorizonRoadTexture(maxAnisotropy);
    const horizonRoughTex = createAsphaltRoughnessTexture(false, maxAnisotropy);
    textures.push(horizonRoadTex, horizonRoughTex);

    const horizonRoadMat = new THREE.MeshStandardMaterial({
      map: horizonRoadTex,
      roughnessMap: horizonRoughTex,
      roughness: 0.76,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materials.push(horizonRoadMat);
    const roadMesh = buildRibbonMesh(samples, 0, def.roadHalfWidth, 0.06, 175, horizonRoadMat, true);
    geometries.push(roadMesh.geometry);
    group.add(roadMesh);

    // Secondary Cross-Country Dirt/Gravel Moorland Road cutting across the valley
    const dirtCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-510, 0, -350),
        new THREE.Vector3(-280, 0, -210),
        new THREE.Vector3(-75, 0, -55),
        new THREE.Vector3(60, 0, 80),
        new THREE.Vector3(240, 0, 210),
        new THREE.Vector3(440, 0, 310),
      ],
      false,
      'catmullrom',
      0.5
    );
    const dirtSamples: TrackSample[] = [];
    const DIRT_COUNT = 160;
    for (let i = 0; i < DIRT_COUNT; i++) {
      const t = i / (DIRT_COUNT - 1);
      const pos = dirtCurve.getPointAt(t);
      pos.y = freeRoamHeightAt(pos.x, pos.z);
      dirtSamples.push({
        t,
        pos,
        tangent: new THREE.Vector3(0, 0, -1),
        normal: new THREE.Vector3(1, 0, 0),
      });
    }
    const flatD = new THREE.Vector3();
    for (let i = 0; i < DIRT_COUNT; i++) {
      const prev = dirtSamples[Math.max(0, i - 1)].pos;
      const next = dirtSamples[Math.min(DIRT_COUNT - 1, i + 1)].pos;
      dirtSamples[i].tangent.subVectors(next, prev).normalize();
      flatD.set(dirtSamples[i].tangent.x, 0, dirtSamples[i].tangent.z).normalize();
      dirtSamples[i].normal.crossVectors(up, flatD).normalize();
    }
    secondaryPoints = dirtSamples
      .filter((_, idx) => idx % 4 === 0 || idx === DIRT_COUNT - 1)
      .map((s) => ({ x: s.pos.x, z: s.pos.z }));

    const dirtRoadTex = createRallyGravelTexture(maxAnisotropy);
    textures.push(dirtRoadTex);
    const dirtRoadMat = new THREE.MeshStandardMaterial({
      map: dirtRoadTex,
      roughness: 0.94,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materials.push(dirtRoadMat);
    const dirtMesh = buildRibbonMesh(dirtSamples, 0, 4.4, 0.05, 58, dirtRoadMat, false);
    geometries.push(dirtMesh.geometry);
    group.add(dirtMesh);

    // Horizon Festival Britain Hub Plaza + Main Stage + Pink/Cyan Banners
    const plazaGeo = new THREE.CircleGeometry(66, 40);
    plazaGeo.rotateX(-Math.PI / 2);
    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0x262930,
      roughness: 0.82,
      metalness: 0.08,
    });
    geometries.push(plazaGeo);
    materials.push(plazaMat);
    const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    plazaMesh.position.set(HORIZON_HUB_POS.x, 0.03, HORIZON_HUB_POS.z);
    plazaMesh.receiveShadow = true;
    group.add(plazaMesh);

    // Festival Main Stage + Light Towers + Danger Sign Ramp Visual
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.5, roughness: 0.4 });
    const pinkNeonMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0xdb2777,
      emissiveIntensity: 2.1,
    });
    const cyanNeonMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.0,
    });
    const goldNeonMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 1.8,
    });
    materials.push(stageMat, pinkNeonMat, cyanNeonMat, goldNeonMat);

    const stageGrp = new THREE.Group();
    stageGrp.position.set(-45, 0, -96);
    const stageDeckGeo = new THREE.BoxGeometry(24, 1.4, 10);
    const stageRoofGeo = new THREE.BoxGeometry(26, 0.8, 11);
    const stagePillarGeo = new THREE.BoxGeometry(0.9, 10.5, 0.9);
    const neonBarGeo = new THREE.BoxGeometry(24, 0.45, 0.35);
    geometries.push(stageDeckGeo, stageRoofGeo, stagePillarGeo, neonBarGeo);

    const stageDeck = new THREE.Mesh(stageDeckGeo, stageMat);
    stageDeck.position.set(0, 0.7, 0);
    const stageRoof = new THREE.Mesh(stageRoofGeo, stageMat);
    stageRoof.position.set(0, 10.8, 0);
    const neonTop = new THREE.Mesh(neonBarGeo, pinkNeonMat);
    neonTop.position.set(0, 10.4, 5.55);
    const neonMid = new THREE.Mesh(neonBarGeo, cyanNeonMat);
    neonMid.position.set(0, 1.5, 5.15);
    stageGrp.add(stageDeck, stageRoof, neonTop, neonMid);
    [-11.8, 11.8].forEach((px) => {
      const pF = new THREE.Mesh(stagePillarGeo, stageMat);
      pF.position.set(px, 5.25, 4.8);
      const pB = new THREE.Mesh(stagePillarGeo, stageMat);
      pB.position.set(px, 5.25, -4.8);
      stageGrp.add(pF, pB);
    });
    group.add(stageGrp);

    // Horizon Danger Sign Ramp Decking & Chevrons at (-78, -58 -> -92)
    const rampGeo = new THREE.BoxGeometry(11.6, 0.3, 35);
    const rampStripeGeo = new THREE.BoxGeometry(11.8, 0.14, 1.4);
    geometries.push(rampGeo, rampStripeGeo);
    const rampDeck = new THREE.Mesh(rampGeo, stageMat);
    rampDeck.position.set(-78, 1.75, -75);
    rampDeck.rotation.x = 0.11;
    group.add(rampDeck);
    [-64, -73, -82, -90].forEach((rz, ri) => {
      const chev = new THREE.Mesh(rampStripeGeo, ri % 2 === 0 ? pinkNeonMat : goldNeonMat);
      chev.position.set(-78, freeRoamHeightAt(-78, rz) + 0.16, rz);
      chev.rotation.x = 0.11;
      group.add(chev);
    });

    // Reflective Scottish Loch at (245, -105)
    const lochGeo = new THREE.CircleGeometry(122, 48);
    lochGeo.rotateX(-Math.PI / 2);
    const lochMat = new THREE.MeshStandardMaterial({
      color: 0x164e63,
      roughness: 0.14,
      metalness: 0.65,
      envMapIntensity: 0.85,
    });
    geometries.push(lochGeo);
    materials.push(lochMat);
    const lochMesh = new THREE.Mesh(lochGeo, lochMat);
    lochMesh.position.set(245, -0.85, -105);
    group.add(lochMesh);

    // Glenfinnan-Style Stone Viaduct Landmark
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x7c746a,
      roughness: 0.92,
      flatShading: true,
    });
    materials.push(stoneMat);
    const viaductGrp = new THREE.Group();
    const vCenter = new THREE.Vector3(-250, freeRoamHeightAt(-250, -340), -340);
    viaductGrp.position.copy(vCenter);
    viaductGrp.rotation.y = 0.42;
    const vDeckGeo = new THREE.BoxGeometry(156, 2.6, 7.5);
    const vPierGeo = new THREE.BoxGeometry(5.2, 24, 7.0);
    geometries.push(vDeckGeo, vPierGeo);
    const vDeck = new THREE.Mesh(vDeckGeo, stoneMat);
    vDeck.position.y = 22;
    vDeck.castShadow = true;
    viaductGrp.add(vDeck);
    for (let p = -68; p <= 68; p += 17) {
      const pier = new THREE.Mesh(vPierGeo, stoneMat);
      pier.position.set(p, 10, 0);
      pier.castShadow = true;
      viaductGrp.add(pier);
    }
    group.add(viaductGrp);

    // Highland Stone Castle Keep overlooking the Loch
    const castleGrp = new THREE.Group();
    const castleY = freeRoamHeightAt(355, -25);
    castleGrp.position.set(355, castleY - 0.5, -25);
    const keepGeo = new THREE.BoxGeometry(18, 20, 18);
    const turretGeo = new THREE.CylinderGeometry(3.2, 3.6, 26, 8);
    geometries.push(keepGeo, turretGeo);
    const keep = new THREE.Mesh(keepGeo, stoneMat);
    keep.position.y = 10;
    keep.castShadow = true;
    castleGrp.add(keep);
    [
      [-9, -9],
      [9, -9],
      [-9, 9],
      [9, 9],
    ].forEach(([tx, tz]) => {
      const tur = new THREE.Mesh(turretGeo, stoneMat);
      tur.position.set(tx, 13, tz);
      tur.castShadow = true;
      castleGrp.add(tur);
    });
    group.add(castleGrp);

    // Scottish Wind Turbines along far western ridge
    const turbPoleGeo = new THREE.CylinderGeometry(0.45, 0.95, 34, 8);
    const turbBladeGeo = new THREE.BoxGeometry(1.1, 14, 0.25);
    const turbMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
    geometries.push(turbPoleGeo, turbBladeGeo);
    materials.push(turbMat);
    [
      [-680, -320],
      [-740, -140],
      [-710, 80],
      [-640, 290],
    ].forEach(([wx, wz]) => {
      const tg = new THREE.Group();
      tg.position.set(wx, freeRoamHeightAt(wx, wz), wz);
      const pole = new THREE.Mesh(turbPoleGeo, turbMat);
      pole.position.y = 17;
      tg.add(pole);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(turbBladeGeo, turbMat);
        const ang = (b / 3) * Math.PI * 2 + 0.4;
        blade.position.set(Math.sin(ang) * 7, 34 + Math.cos(ang) * 7, 1.1);
        blade.rotation.z = -ang;
        tg.add(blade);
      }
      group.add(tg);
    });

    // Autumn Birch, Golden Oak & Highland Pine trees scattered naturally across the terrain
    const hTrees: { x: number; y: number; z: number; scale: number; tint: THREE.Color }[] = [];
    for (let i = 0; i < 420; i++) {
      const rx = -760 + Math.random() * 1520;
      const rz = -620 + Math.random() * 1240;
      // Keep out of Horizon Hub Plaza & Loch water
      if (Math.hypot(rx - HORIZON_HUB_POS.x, rz - HORIZON_HUB_POS.z) < 76) continue;
      if (Math.hypot(rx - 245, rz - -105) < 126) continue;
      let tooCloseToRoad = false;
      for (let j = 0; j < TRACK_SAMPLES; j += 4) {
        if (Math.hypot(rx - samples[j].pos.x, rz - samples[j].pos.z) < def.roadHalfWidth + 6.5) {
          tooCloseToRoad = true;
          break;
        }
      }
      if (tooCloseToRoad) continue;
      for (let j = 0; j < dirtSamples.length; j += 4) {
        if (Math.hypot(rx - dirtSamples[j].pos.x, rz - dirtSamples[j].pos.z) < 9.5) {
          tooCloseToRoad = true;
          break;
        }
      }
      if (tooCloseToRoad) continue;

      const ry = freeRoamHeightAt(rx, rz);
      const rKind = Math.random();
      const tint =
        rKind < 0.34
          ? new THREE.Color(0.76, 0.38, 0.12) // Autumn copper orange
          : rKind < 0.62
            ? new THREE.Color(0.74, 0.62, 0.16) // Golden birch
            : new THREE.Color(0.16, 0.36, 0.17); // Highland Scots pine
      hTrees.push({
        x: rx,
        y: ry,
        z: rz,
        scale: 0.85 + Math.random() * 1.1,
        tint,
      });
    }

    if (hTrees.length > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 3.0, 6);
      const crownLowerGeo = new THREE.ConeGeometry(2.6, 5.2, 7);
      const crownUpperGeo = new THREE.ConeGeometry(1.9, 4.4, 7);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3a27, roughness: 0.94 });
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
      geometries.push(trunkGeo, crownLowerGeo, crownUpperGeo);
      materials.push(trunkMat, crownMat);

      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, hTrees.length);
      const cLower = new THREE.InstancedMesh(crownLowerGeo, crownMat, hTrees.length);
      const cUpper = new THREE.InstancedMesh(crownUpperGeo, crownMat, hTrees.length);

      hTrees.forEach((tp, idx) => {
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.scale.set(tp.scale, tp.scale, tp.scale);
        dummy.position.set(tp.x, tp.y + 1.5 * tp.scale, tp.z);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(tp.x, tp.y + 4.4 * tp.scale, tp.z);
        dummy.updateMatrix();
        cLower.setMatrixAt(idx, dummy.matrix);
        cLower.setColorAt(idx, tp.tint);

        dummy.position.set(tp.x, tp.y + 7.0 * tp.scale, tp.z);
        dummy.updateMatrix();
        cUpper.setMatrixAt(idx, dummy.matrix);
        cUpper.setColorAt(idx, tp.tint);
      });
      cLower.castShadow = true;
      cUpper.castShadow = true;
      trunks.computeBoundingSphere();
      cLower.computeBoundingSphere();
      cUpper.computeBoundingSphere();
      group.add(trunks, cLower, cUpper);
    }

    // Perimeter Scottish Mountain Ridge
    const mtnGeo = new THREE.ConeGeometry(92, 118, 6);
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x3b4840, roughness: 0.94, flatShading: true });
    geometries.push(mtnGeo);
    materials.push(mtnMat);
    const MTN_COUNT = 38;
    const mountains = new THREE.InstancedMesh(mtnGeo, mtnMat, MTN_COUNT);
    for (let i = 0; i < MTN_COUNT; i++) {
      const ang = (i / MTN_COUNT) * Math.PI * 2;
      const r = 820 + (Math.random() - 0.5) * 110;
      const hScale = 0.8 + Math.random() * 1.1;
      const mx = Math.cos(ang) * r;
      const mz = Math.sin(ang) * r;
      dummy.position.set(mx, freeRoamHeightAt(mx, mz) + 46 * hScale, mz);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.scale.set(1.0 + Math.random() * 0.7, hScale, 1.0 + Math.random() * 0.7);
      dummy.updateMatrix();
      mountains.setMatrixAt(i, dummy.matrix);
      const tint = 0.76 + Math.random() * 0.3;
      mountains.setColorAt(i, new THREE.Color(0.28 * tint, 0.34 * tint, 0.31 * tint));
    }
    mountains.computeBoundingSphere();
    group.add(mountains);
  } else if (isHighway) {
    // Shuto Revival Project: Multi-lane Expressway Asphalt with damp sheen + Concrete Viaduct Walls
    const highwayTex = createHighwayAsphaltTexture(maxAnisotropy);
    const highwayRoughTex = createAsphaltRoughnessTexture(true, maxAnisotropy);
    textures.push(highwayTex, highwayRoughTex);
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: highwayTex,
      roughnessMap: highwayRoughTex,
      roughness: 0.72,
      metalness: 0.14,
      envMapIntensity: 1.25,
    });
    materials.push(asphaltMat);
    const roadMesh = buildRibbonMesh(samples, 0, def.roadHalfWidth, 0.025, 220, asphaltMat);
    geometries.push(roadMesh.geometry);
    group.add(roadMesh);

    // Concrete Jersey / Acoustic Viaduct Barriers + Streetlight Poles + Road Light Pools + Lane Cat-Eyes
    const wallMatrices: THREE.Matrix4[] = [];
    const stripeMatrices: THREE.Matrix4[] = [];
    const poleMatrices: THREE.Matrix4[] = [];
    const armMatrices: THREE.Matrix4[] = [];
    const lampMatrices: THREE.Matrix4[] = [];
    const poolMatrices: THREE.Matrix4[] = [];
    const catEyeMatrices: THREE.Matrix4[] = [];

    for (const sideOffset of [def.barrierDist, -def.barrierDist]) {
      for (let i = 0; i < TRACK_SAMPLES; i += 2) {
        const s1 = samples[i];
        const s2 = samples[(i + 2) % TRACK_SAMPLES];
        p1.copy(s1.pos).addScaledVector(s1.normal, sideOffset);
        p2.copy(s2.pos).addScaledVector(s2.normal, sideOffset);
        const len = p1.distanceTo(p2);
        mid.copy(p1).add(p2).multiplyScalar(0.5);

        dummy.position.set(mid.x, 0.68, mid.z);
        dummy.lookAt(p2.x, 0.68, p2.z);
        dummy.scale.set(1, 1, (len + 0.25) / 3.0);
        dummy.updateMatrix();
        wallMatrices.push(dummy.matrix.clone());

        if (i % 10 === 0) {
          dummy.position.set(mid.x, 0.92, mid.z);
          dummy.scale.set(1, 1, 0.28);
          dummy.updateMatrix();
          stripeMatrices.push(dummy.matrix.clone());
        }

        // Lane divider cat-eyes along the 2 lane boundaries
        if (sideOffset > 0 && i % 4 === 0) {
          for (const laneOffset of [-3.5, 3.5]) {
            const cePos = s1.pos.clone().addScaledVector(s1.normal, laneOffset);
            dummy.position.set(cePos.x, 0.04, cePos.z);
            dummy.lookAt(s2.pos.x + s2.normal.x * laneOffset, 0.04, s2.pos.z + s2.normal.z * laneOffset);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            catEyeMatrices.push(dummy.matrix.clone());
          }
        }

        // Streetlights along outer highway wall every 12 samples
        if (sideOffset > 0 && i % 12 === 0) {
          dummy.position.set(p1.x, 3.6, p1.z);
          dummy.lookAt(p2.x, 3.6, p2.z);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          poleMatrices.push(dummy.matrix.clone());

          const armPos = p1.clone().addScaledVector(s1.normal, -1.6);
          dummy.position.set(armPos.x, 7.0, armPos.z);
          dummy.lookAt(p2.x - s1.normal.x * 1.6, 7.0, p2.z - s1.normal.z * 1.6);
          dummy.updateMatrix();
          armMatrices.push(dummy.matrix.clone());

          const lampPos = p1.clone().addScaledVector(s1.normal, -3.1);
          dummy.position.set(lampPos.x, 6.88, lampPos.z);
          dummy.updateMatrix();
          lampMatrices.push(dummy.matrix.clone());

          const poolPos = p1.clone().addScaledVector(s1.normal, -5.8);
          dummy.position.set(poolPos.x, 0.042, poolPos.z);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          poolMatrices.push(dummy.matrix.clone());
        }
      }
    }

    const wallGeo = new THREE.BoxGeometry(0.42, 1.35, 3.0);
    const reflectorGeo = new THREE.BoxGeometry(0.46, 0.16, 1.0);
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.14, 7.2, 8);
    const armGeo = new THREE.BoxGeometry(3.4, 0.12, 0.14);
    const lampGeo = new THREE.BoxGeometry(0.95, 0.1, 0.42);
    const poolGeo = new THREE.PlaneGeometry(14, 14);
    const catEyeGeo = new THREE.BoxGeometry(0.16, 0.03, 0.24);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x3b414d, roughness: 0.85, metalness: 0.1 });
    const reflectorMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.6, roughness: 0.4 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xffa73b,
      emissiveIntensity: 2.4,
    });
    const poolTex = createLightPoolTexture();
    textures.push(poolTex);
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const catEyeMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.5,
    });

    geometries.push(wallGeo, reflectorGeo, poleGeo, armGeo, lampGeo, poolGeo, catEyeGeo);
    materials.push(wallMat, reflectorMat, poleMat, lampMat, poolMat, catEyeMat);

    const walls = new THREE.InstancedMesh(wallGeo, wallMat, wallMatrices.length);
    wallMatrices.forEach((m, idx) => walls.setMatrixAt(idx, m));
    walls.castShadow = true;
    walls.receiveShadow = true;
    walls.computeBoundingSphere();

    const reflectors = new THREE.InstancedMesh(reflectorGeo, reflectorMat, stripeMatrices.length);
    stripeMatrices.forEach((m, idx) => reflectors.setMatrixAt(idx, m));
    reflectors.computeBoundingSphere();

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, poleMatrices.length);
    poleMatrices.forEach((m, idx) => poles.setMatrixAt(idx, m));
    poles.computeBoundingSphere();

    const arms = new THREE.InstancedMesh(armGeo, poleMat, armMatrices.length);
    armMatrices.forEach((m, idx) => arms.setMatrixAt(idx, m));
    arms.computeBoundingSphere();

    const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampMatrices.length);
    lampMatrices.forEach((m, idx) => lamps.setMatrixAt(idx, m));
    lamps.computeBoundingSphere();

    const pools = new THREE.InstancedMesh(poolGeo, poolMat, poolMatrices.length);
    poolMatrices.forEach((m, idx) => pools.setMatrixAt(idx, m));
    pools.computeBoundingSphere();

    const catEyes = new THREE.InstancedMesh(catEyeGeo, catEyeMat, catEyeMatrices.length);
    catEyeMatrices.forEach((m, idx) => catEyes.setMatrixAt(idx, m));
    catEyes.computeBoundingSphere();

    group.add(walls, reflectors, poles, arms, lamps, pools, catEyes);

    // Overhead Japanese Expressway Directional Gantries
    const gantrySpecs = [
      { idx: 120, code: 'C1', title: 'Wangan Line', sub: 'Haneda · Daikoku PA' },
      { idx: 330, code: 'B', title: 'Shibaura JCT', sub: 'Rainbow Bridge · Ginza' },
      { idx: 540, code: 'C1', title: 'Inner Loop', sub: 'Kasumigaseki · Tatsumi' },
    ];
    const hGantryMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.55, roughness: 0.4 });
    const hPillarGeo = new THREE.BoxGeometry(0.65, 8.2, 0.65);
    const hBeamGeo = new THREE.BoxGeometry(def.roadHalfWidth * 2 + 2.8, 0.5, 0.5);
    const hSignGeo = new THREE.BoxGeometry(10.5, 2.5, 0.24);
    geometries.push(hPillarGeo, hBeamGeo, hSignGeo);
    materials.push(hGantryMat);

    gantrySpecs.forEach((spec) => {
      const s = samples[spec.idx % TRACK_SAMPLES];
      const hg = new THREE.Group();
      const lP = new THREE.Mesh(hPillarGeo, hGantryMat);
      lP.position.set(-def.roadHalfWidth - 1.0, 4.1, 0);
      const rP = lP.clone();
      rP.position.x = def.roadHalfWidth + 1.0;
      const beam = new THREE.Mesh(hBeamGeo, hGantryMat);
      beam.position.set(0, 7.6, 0);

      const signTex = createHighwaySignTexture(spec.code, spec.title, spec.sub, maxAnisotropy);
      textures.push(signTex);
      const signFaceMat = new THREE.MeshBasicMaterial({ map: signTex });
      materials.push(signFaceMat);
      const sign = new THREE.Mesh(hSignGeo, [
        hGantryMat,
        hGantryMat,
        hGantryMat,
        hGantryMat,
        signFaceMat,
        signFaceMat,
      ]);
      sign.position.set(0, 6.7, 0);

      hg.add(lP, rP, beam, sign);
      hg.position.copy(s.pos);
      hg.lookAt(s.pos.clone().add(s.tangent));
      group.add(hg);
    });

    // Distant Tokyo Skyline Buildings (InstancedMesh with lit office window facade)
    const bldgPositions: { x: number; z: number; w: number; d: number; h: number }[] = [];
    const pad = 280;
    for (let i = 0; i < 220; i++) {
      const rx = minX - pad + Math.random() * (maxX - minX + pad * 2);
      const rz = minZ - pad + Math.random() * (maxZ - minZ + pad * 2);
      let minDist = Infinity;
      for (let j = 0; j < TRACK_SAMPLES; j += 6) {
        const dx = rx - samples[j].pos.x;
        const dz = rz - samples[j].pos.z;
        const d = Math.hypot(dx, dz);
        if (d < minDist) minDist = d;
      }
      if (minDist < def.barrierDist + 24) continue;
      bldgPositions.push({
        x: rx,
        z: rz,
        w: 18 + Math.random() * 26,
        d: 18 + Math.random() * 26,
        h: 34 + Math.random() * 115,
      });
    }

    if (bldgPositions.length > 0) {
      const facadeTex = createBuildingFacadeTexture(maxAnisotropy);
      textures.push(facadeTex);
      const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
      const bldgMat = new THREE.MeshStandardMaterial({
        map: facadeTex,
        emissiveMap: facadeTex,
        emissive: new THREE.Color(0x93c5fd),
        emissiveIntensity: 0.45,
        roughness: 0.6,
        metalness: 0.3,
      });
      geometries.push(bldgGeo);
      materials.push(bldgMat);

      const towers = new THREE.InstancedMesh(bldgGeo, bldgMat, bldgPositions.length);
      const beaconPositions: { x: number; y: number; z: number }[] = [];
      bldgPositions.forEach((b, idx) => {
        dummy.position.set(b.x, b.h * 0.5 - 0.1, b.z);
        dummy.rotation.set(0, Math.random() * Math.PI * 0.5, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        towers.setMatrixAt(idx, dummy.matrix);
        const shade = 0.72 + Math.random() * 0.45;
        towers.setColorAt(idx, new THREE.Color(shade, shade * 0.96, shade * 1.05));
        if (b.h > 92) {
          beaconPositions.push({ x: b.x, y: b.h + 1.2, z: b.z });
        }
      });
      towers.computeBoundingSphere();
      group.add(towers);

      if (beaconPositions.length > 0) {
        const beaconGeo = new THREE.SphereGeometry(0.95, 8, 8);
        const beaconMat = new THREE.MeshStandardMaterial({
          color: 0xff2233,
          emissive: 0xff1122,
          emissiveIntensity: 3.2,
        });
        geometries.push(beaconGeo);
        materials.push(beaconMat);
        const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, beaconPositions.length);
        beaconPositions.forEach((bp, idx) => {
          dummy.position.set(bp.x, bp.y, bp.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          beacons.setMatrixAt(idx, dummy.matrix);
        });
        beacons.computeBoundingSphere();
        group.add(beacons);
      }
    }
  } else {
    // Classic Racing Circuit, Ebisu Drift Park, & Rally OES Szuter
    const gravelTex = createGravelShoulderTexture(maxAnisotropy);
    textures.push(gravelTex);
    const gravelMat = new THREE.MeshStandardMaterial({
      map: gravelTex,
      roughness: 0.94,
      metalness: 0.0,
    });
    materials.push(gravelMat);
    const shoulderCenter = (def.roadHalfWidth + def.barrierDist) * 0.5;
    const shoulderHalfW = (def.barrierDist - def.roadHalfWidth) * 0.5 + 0.4;
    const uvLoop = isForest ? 195 : 85;
    const closedTrack = !isPointToPoint;
    const shoulderL = buildRibbonMesh(samples, shoulderCenter, shoulderHalfW, 0.005, uvLoop, gravelMat, closedTrack);
    const shoulderR = buildRibbonMesh(samples, -shoulderCenter, shoulderHalfW, 0.005, uvLoop, gravelMat, closedTrack);
    geometries.push(shoulderL.geometry, shoulderR.geometry);
    group.add(shoulderL, shoulderR);

    if (isRally) {
      // Dirt/gravel side berms connecting elevated hills & jump ramps solidly to terrain floor
      const bermL = buildBermMesh(
        samples,
        def.barrierDist + 0.35,
        def.barrierDist + 7.5,
        0.005,
        -0.35,
        uvLoop,
        gravelMat,
        closedTrack
      );
      const bermR = buildBermMesh(
        samples,
        -def.barrierDist - 0.35,
        -def.barrierDist - 7.5,
        0.005,
        -0.35,
        uvLoop,
        gravelMat,
        closedTrack
      );
      geometries.push(bermL.geometry, bermR.geometry);
      group.add(bermL, bermR);

      const rallyTex = createRallyGravelTexture(maxAnisotropy);
      textures.push(rallyTex);
      const rallyRoadMat = new THREE.MeshStandardMaterial({
        map: rallyTex,
        roughness: 0.93,
        metalness: 0.02,
      });
      materials.push(rallyRoadMat);
      const roadMesh = buildRibbonMesh(
        samples,
        0,
        def.roadHalfWidth + 0.2,
        0.028,
        isForest ? 240 : 105,
        rallyRoadMat,
        closedTrack
      );
      geometries.push(roadMesh.geometry);
      group.add(roadMesh);

      // Jump warning signs ("SKOK!") before each jump + roadside boulders + orange/white rally stakes
      const jumpSignTex = createRallyJumpSignTexture(maxAnisotropy);
      textures.push(jumpSignTex);
      const signFaceMat = new THREE.MeshBasicMaterial({ map: jumpSignTex });
      const signBackMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.6 });
      const signPostGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.3, 8);
      const signBoardGeo = new THREE.BoxGeometry(1.15, 1.15, 0.08);
      materials.push(signFaceMat, signBackMat);
      geometries.push(signPostGeo, signBoardGeo);

      rallyJumpPeaks.forEach((jmp) => {
        const warnIdx = Math.floor(((jmp.center - jmp.upSpan - 0.015 + 1) % 1) * TRACK_SAMPLES);
        const sw = samples[warnIdx];
        for (const side of [-1, 1]) {
          const signGrp = new THREE.Group();
          const post = new THREE.Mesh(signPostGeo, signBackMat);
          post.position.y = 1.15;
          const board = new THREE.Mesh(signBoardGeo, [
            signBackMat,
            signBackMat,
            signBackMat,
            signBackMat,
            signFaceMat,
            signFaceMat,
          ]);
          board.position.y = 2.05;
          board.rotation.z = Math.PI / 4;
          signGrp.add(post, board);
          signGrp.position
            .copy(sw.pos)
            .addScaledVector(sw.normal, side * (def.roadHalfWidth + 1.45));
          signGrp.lookAt(
            signGrp.position.x + sw.tangent.x,
            signGrp.position.y,
            signGrp.position.z + sw.tangent.z
          );
          group.add(signGrp);
        }
      });

      // Instanced Rally Stakes (orange/white) + Stage Boulders
      const stakeMatrices: THREE.Matrix4[] = [];
      const stakeTipMatrices: THREE.Matrix4[] = [];
      const rockMatrices: THREE.Matrix4[] = [];
      for (const sideOffset of [def.barrierDist - 0.25, -def.barrierDist + 0.25]) {
        for (let i = 0; i < TRACK_SAMPLES; i += 4) {
          const s = samples[i];
          p1.copy(s.pos).addScaledVector(s.normal, sideOffset);
          dummy.position.set(p1.x, s.pos.y + 0.55, p1.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          stakeMatrices.push(dummy.matrix.clone());

          dummy.position.set(p1.x, s.pos.y + 0.98, p1.z);
          dummy.updateMatrix();
          stakeTipMatrices.push(dummy.matrix.clone());

          if (i % 12 === 0) {
            const rockPos = s.pos
              .clone()
              .addScaledVector(s.normal, sideOffset + Math.sign(sideOffset) * (3.2 + Math.random() * 5.5));
            dummy.position.set(rockPos.x, Math.max(-0.1, s.pos.y * 0.45), rockPos.z);
            dummy.rotation.set(Math.random() * 2, Math.random() * 3, Math.random() * 2);
            const rs = 0.7 + Math.random() * 1.45;
            dummy.scale.set(rs * 1.2, rs * 0.75, rs);
            dummy.updateMatrix();
            rockMatrices.push(dummy.matrix.clone());
          }
        }
      }

      const stakeGeo = new THREE.CylinderGeometry(0.055, 0.065, 1.1, 8);
      const stakeTipGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.24, 8);
      const rockGeo = new THREE.DodecahedronGeometry(0.85, 0);
      const stakeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
      const stakeTipMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b6458, roughness: 0.94, flatShading: true });
      geometries.push(stakeGeo, stakeTipGeo, rockGeo);
      materials.push(stakeMat, stakeTipMat, rockMat);

      const stakes = new THREE.InstancedMesh(stakeGeo, stakeMat, stakeMatrices.length);
      stakeMatrices.forEach((m, idx) => stakes.setMatrixAt(idx, m));
      stakes.castShadow = true;
      stakes.computeBoundingSphere();

      const stakeTips = new THREE.InstancedMesh(stakeTipGeo, stakeTipMat, stakeTipMatrices.length);
      stakeTipMatrices.forEach((m, idx) => stakeTips.setMatrixAt(idx, m));
      stakeTips.computeBoundingSphere();

      const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockMatrices.length);
      rockMatrices.forEach((m, idx) => rocks.setMatrixAt(idx, m));
      rocks.castShadow = true;
      rocks.computeBoundingSphere();

      group.add(stakes, stakeTips, rocks);
    } else {
      const asphaltTex = isDrift
        ? createDriftAsphaltTexture(maxAnisotropy)
        : createAsphaltTexture(maxAnisotropy);
      const circuitRoughTex = createAsphaltRoughnessTexture(false, maxAnisotropy);
      textures.push(asphaltTex, circuitRoughTex);
      const asphaltMat = new THREE.MeshStandardMaterial({
        map: asphaltTex,
        roughnessMap: circuitRoughTex,
        roughness: isDrift ? 0.72 : 0.78,
        metalness: isDrift ? 0.12 : 0.08,
      });
      materials.push(asphaltMat);
      const roadMesh = buildRibbonMesh(samples, 0, def.roadHalfWidth, 0.025, 85, asphaltMat);
      geometries.push(roadMesh.geometry);
      group.add(roadMesh);

      const curbTex = createCurbTexture(maxAnisotropy);
      textures.push(curbTex);
      const curbMat = new THREE.MeshStandardMaterial({
        map: curbTex,
        roughness: 0.68,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      materials.push(curbMat);
      const curbL = buildRibbonMesh(samples, def.roadHalfWidth + 0.55, 0.65, 0.045, 200, curbMat);
      const curbR = buildRibbonMesh(samples, -def.roadHalfWidth - 0.55, 0.65, 0.045, 200, curbMat);
      geometries.push(curbL.geometry, curbR.geometry);
      group.add(curbL, curbR);
    }

    if (isDrift) {
      // Ebisu Drift Park: Clipping Cones, Tire Wall Stacks, Stadium Floodlights
      const coneMatrices: THREE.Matrix4[] = [];
      const tireMatrices: THREE.Matrix4[] = [];
      const towerMatrices: THREE.Matrix4[] = [];
      const floodHeadMatrices: THREE.Matrix4[] = [];
      const driftPoolMatrices: THREE.Matrix4[] = [];

      for (let i = 0; i < TRACK_SAMPLES; i += 6) {
        const s1 = samples[i];
        const s2 = samples[(i + 6) % TRACK_SAMPLES];
        const curv = 1 - s1.tangent.dot(s2.tangent);

        // Place clipping cones near corner entries/apexes
        if (curv > 0.008 || i % 24 === 0) {
          for (const side of [-1, 1]) {
            const cPos = s1.pos.clone().addScaledVector(s1.normal, side * (def.roadHalfWidth - 0.6));
            dummy.position.set(cPos.x, 0.36, cPos.z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            coneMatrices.push(dummy.matrix.clone());
          }
        }

        // Tire wall stacks along outer corners
        if (curv > 0.012 && i % 6 === 0) {
          for (const side of [-1, 1]) {
            const tPos = s1.pos.clone().addScaledVector(s1.normal, side * (def.barrierDist - 0.85));
            for (let layer = 0; layer < 3; layer++) {
              dummy.position.set(tPos.x, 0.22 + layer * 0.34, tPos.z);
              dummy.rotation.set(Math.PI / 2, 0, 0);
              dummy.scale.set(1, 1, 1);
              dummy.updateMatrix();
              tireMatrices.push(dummy.matrix.clone());
            }
          }
        }

        // Stadium Floodlight Towers every 36 samples
        if (i % 36 === 0) {
          const fPos = s1.pos.clone().addScaledVector(s1.normal, def.barrierDist + 2.4);
          dummy.position.set(fPos.x, 5.2, fPos.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          towerMatrices.push(dummy.matrix.clone());

          const hPos = s1.pos.clone().addScaledVector(s1.normal, def.barrierDist + 1.5);
          dummy.position.set(hPos.x, 10.4, hPos.z);
          dummy.lookAt(s1.pos.x, 10.4, s1.pos.z);
          dummy.updateMatrix();
          floodHeadMatrices.push(dummy.matrix.clone());

          const pPos = s1.pos.clone();
          dummy.position.set(pPos.x, 0.042, pPos.z);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.set(1.3, 1.3, 1.3);
          dummy.updateMatrix();
          driftPoolMatrices.push(dummy.matrix.clone());
        }
      }

      const coneGeo = new THREE.ConeGeometry(0.24, 0.72, 10);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0xff4500,
        emissive: 0xff3300,
        emissiveIntensity: 0.65,
        roughness: 0.4,
      });
      const tireStackGeo = new THREE.TorusGeometry(0.36, 0.16, 8, 16);
      const tireStackMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.88 });
      const towerGeo = new THREE.CylinderGeometry(0.18, 0.24, 10.4, 8);
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
      const floodHeadGeo = new THREE.BoxGeometry(2.4, 0.9, 0.35);
      const floodHeadMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0xfff7ed,
        emissiveIntensity: 2.6,
      });
      const driftPoolGeo = new THREE.PlaneGeometry(22, 22);
      const driftPoolTex = createLightPoolTexture();
      textures.push(driftPoolTex);
      const driftPoolMat = new THREE.MeshBasicMaterial({
        map: driftPoolTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.65,
      });

      geometries.push(coneGeo, tireStackGeo, towerGeo, floodHeadGeo, driftPoolGeo);
      materials.push(coneMat, tireStackMat, towerMat, floodHeadMat, driftPoolMat);

      if (coneMatrices.length > 0) {
        const cones = new THREE.InstancedMesh(coneGeo, coneMat, coneMatrices.length);
        coneMatrices.forEach((m, idx) => cones.setMatrixAt(idx, m));
        cones.computeBoundingSphere();
        group.add(cones);
      }
      if (tireMatrices.length > 0) {
        const tires = new THREE.InstancedMesh(tireStackGeo, tireStackMat, tireMatrices.length);
        tireMatrices.forEach((m, idx) => tires.setMatrixAt(idx, m));
        tires.castShadow = true;
        tires.computeBoundingSphere();
        group.add(tires);
      }
      if (towerMatrices.length > 0) {
        const towers = new THREE.InstancedMesh(towerGeo, towerMat, towerMatrices.length);
        towerMatrices.forEach((m, idx) => towers.setMatrixAt(idx, m));
        towers.computeBoundingSphere();
        const heads = new THREE.InstancedMesh(floodHeadGeo, floodHeadMat, floodHeadMatrices.length);
        floodHeadMatrices.forEach((m, idx) => heads.setMatrixAt(idx, m));
        heads.computeBoundingSphere();
        const pools = new THREE.InstancedMesh(driftPoolGeo, driftPoolMat, driftPoolMatrices.length);
        driftPoolMatrices.forEach((m, idx) => pools.setMatrixAt(idx, m));
        pools.computeBoundingSphere();
        group.add(towers, heads, pools);
      }
    }

    if (!isRally) {
      const railMatricesSilver: THREE.Matrix4[] = [];
      const railMatricesRed: THREE.Matrix4[] = [];
      const postMatrices: THREE.Matrix4[] = [];

      for (const sideOffset of [def.barrierDist, -def.barrierDist]) {
        for (let i = 0; i < TRACK_SAMPLES; i += 2) {
          const s1 = samples[i];
          const s2 = samples[(i + 2) % TRACK_SAMPLES];
          p1.copy(s1.pos).addScaledVector(s1.normal, sideOffset);
          p2.copy(s2.pos).addScaledVector(s2.normal, sideOffset);
          const len = p1.distanceTo(p2);
          mid.copy(p1).add(p2).multiplyScalar(0.5);

          dummy.position.set(mid.x, mid.y + 0.56, mid.z);
          dummy.lookAt(p2.x, p2.y + 0.56, p2.z);
          dummy.scale.set(1, 1, (len + 0.2) / 3.0);
          dummy.updateMatrix();

          if (i % 8 === 0) {
            railMatricesRed.push(dummy.matrix.clone());
          } else {
            railMatricesSilver.push(dummy.matrix.clone());
          }

          if (i % 6 === 0) {
            dummy.position.set(p1.x, p1.y + 0.45, p1.z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            postMatrices.push(dummy.matrix.clone());
          }
        }
      }

      const railGeo = new THREE.BoxGeometry(0.24, 0.62, 3.0);
      const postGeo = new THREE.BoxGeometry(0.16, 0.9, 0.16);
      const silverRailMat = new THREE.MeshStandardMaterial({ color: 0xc8ced6, metalness: 0.65, roughness: 0.35 });
      const redRailMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.25, roughness: 0.45 });
      const postMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.5, roughness: 0.6 });
      geometries.push(railGeo, postGeo);
      materials.push(silverRailMat, redRailMat, postMat);

      const silverRails = new THREE.InstancedMesh(railGeo, silverRailMat, railMatricesSilver.length);
      railMatricesSilver.forEach((m, idx) => silverRails.setMatrixAt(idx, m));
      silverRails.castShadow = true;
      silverRails.receiveShadow = true;
      silverRails.computeBoundingSphere();

      const redRails = new THREE.InstancedMesh(railGeo, redRailMat, railMatricesRed.length);
      railMatricesRed.forEach((m, idx) => redRails.setMatrixAt(idx, m));
      redRails.castShadow = true;
      redRails.receiveShadow = true;
      redRails.computeBoundingSphere();

      const posts = new THREE.InstancedMesh(postGeo, postMat, postMatrices.length);
      postMatrices.forEach((m, idx) => posts.setMatrixAt(idx, m));
      posts.computeBoundingSphere();

      group.add(silverRails, redRails, posts);
    }

    // Instanced Pine Trees (Dense Forest Corridor for Forest Stage, Perimeter Trees for Circuits)
    const treePositions: { x: number; z: number; scale: number; tint: THREE.Color }[] = [];
    if (isForest) {
      const logGeo = new THREE.CylinderGeometry(0.28, 0.3, 4.2, 8);
      const logMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.92 });
      geometries.push(logGeo);
      materials.push(logMat);
      const logMatrices: THREE.Matrix4[] = [];

      // Dense pine wall along every segment of the 6.5 km forest route
      const stepSamples = 2;
      for (let i = 0; i < TRACK_SAMPLES; i += stepSamples) {
        const s = samples[i];
        for (const side of [-1, 1]) {
          // 1-2 close corridor pines + 1 deeper background pine per step
          const closeCount = i % 4 === 0 ? 2 : 1;
          for (let k = 0; k < closeCount; k++) {
            const distSide = def.barrierDist + 2.2 + Math.random() * 14 + k * 14;
            const alongJitter = (Math.random() - 0.5) * 9;
            const tx = s.pos.x + s.normal.x * side * distSide + s.tangent.x * alongJitter;
            const tz = s.pos.z + s.normal.z * side * distSide + s.tangent.z * alongJitter;
            const scale = 0.95 + Math.random() * 1.15;
            const shade = 0.55 + Math.random() * 0.45;
            treePositions.push({
              x: tx,
              z: tz,
              scale,
              tint: new THREE.Color(0.14 * shade, 0.36 * shade, 0.13 * shade),
            });
          }
          // Deeper woodland canopy
          if (i % 3 === 0) {
            const deepDist = def.barrierDist + 24 + Math.random() * 48;
            const tx = s.pos.x + s.normal.x * side * deepDist + (Math.random() - 0.5) * 16;
            const tz = s.pos.z + s.normal.z * side * deepDist + (Math.random() - 0.5) * 16;
            const scale = 1.1 + Math.random() * 1.25;
            const shade = 0.45 + Math.random() * 0.4;
            treePositions.push({
              x: tx,
              z: tz,
              scale,
              tint: new THREE.Color(0.12 * shade, 0.32 * shade, 0.12 * shade),
            });
          }
        }

        // Stacked timber logs along roadside forest clearings
        if (i % 34 === 0) {
          const logSide = i % 68 === 0 ? 1 : -1;
          const lp = s.pos.clone().addScaledVector(s.normal, logSide * (def.barrierDist + 2.6));
          for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 2; col++) {
              dummy.position.set(
                lp.x + s.normal.x * logSide * (col * 0.65),
                s.pos.y + 0.3 + row * 0.52,
                lp.z + s.normal.z * logSide * (col * 0.65)
              );
              dummy.lookAt(
                dummy.position.x + s.tangent.x,
                dummy.position.y,
                dummy.position.z + s.tangent.z
              );
              dummy.rotateX(Math.PI / 2);
              dummy.scale.set(1, 1, 1);
              dummy.updateMatrix();
              logMatrices.push(dummy.matrix.clone());
            }
          }
        }
      }

      if (logMatrices.length > 0) {
        const logs = new THREE.InstancedMesh(logGeo, logMat, logMatrices.length);
        logMatrices.forEach((m, idx) => logs.setMatrixAt(idx, m));
        logs.castShadow = true;
        logs.computeBoundingSphere();
        group.add(logs);
      }
    } else {
      const pad = 135;
      const minTreeClearance = isRally ? def.barrierDist + 9.0 : def.barrierDist + 6.5;
      const treeAttempts = isRally ? 320 : 240;
      for (let i = 0; i < treeAttempts; i++) {
        const rx = minX - pad + Math.random() * (maxX - minX + pad * 2);
        const rz = minZ - pad + Math.random() * (maxZ - minZ + pad * 2);
        let minDist = Infinity;
        for (let j = 0; j < TRACK_SAMPLES; j += 4) {
          const dx = rx - samples[j].pos.x;
          const dz = rz - samples[j].pos.z;
          const d = Math.hypot(dx, dz);
          if (d < minDist) minDist = d;
        }
        if (minDist < minTreeClearance) continue;

        const scale = 0.8 + Math.random() * 0.95;
        const shade = 0.78 + Math.random() * 0.35;
        treePositions.push({
          x: rx,
          z: rz,
          scale,
          tint: new THREE.Color(0.2 * shade, 0.42 * shade, 0.16 * shade),
        });
      }
    }

    if (treePositions.length > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 3.0, 6);
      const crownLowerGeo = new THREE.ConeGeometry(2.5, 5.2, 7);
      const crownUpperGeo = new THREE.ConeGeometry(1.85, 4.4, 7);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.95 });
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
      geometries.push(trunkGeo, crownLowerGeo, crownUpperGeo);
      materials.push(trunkMat, crownMat);

      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
      const crownsLower = new THREE.InstancedMesh(crownLowerGeo, crownMat, treePositions.length);
      const crownsUpper = new THREE.InstancedMesh(crownUpperGeo, crownMat, treePositions.length);

      treePositions.forEach((tp, idx) => {
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.scale.set(tp.scale, tp.scale, tp.scale);

        dummy.position.set(tp.x, 1.5 * tp.scale, tp.z);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(tp.x, 4.4 * tp.scale, tp.z);
        dummy.updateMatrix();
        crownsLower.setMatrixAt(idx, dummy.matrix);
        crownsLower.setColorAt(idx, tp.tint);

        dummy.position.set(tp.x, 7.1 * tp.scale, tp.z);
        dummy.updateMatrix();
        crownsUpper.setMatrixAt(idx, dummy.matrix);
        crownsUpper.setColorAt(idx, tp.tint);
      });

      crownsLower.castShadow = true;
      crownsUpper.castShadow = true;
      trunks.computeBoundingSphere();
      crownsLower.computeBoundingSphere();
      crownsUpper.computeBoundingSphere();
      group.add(trunks, crownsLower, crownsUpper);
    }

    // Distant mountain ridge ring around perimeter
    const mtnGeo = new THREE.ConeGeometry(78, 95, 6);
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x35453d, roughness: 0.95, flatShading: true });
    geometries.push(mtnGeo);
    materials.push(mtnMat);
    const MTN_COUNT = 36;
    const mountains = new THREE.InstancedMesh(mtnGeo, mtnMat, MTN_COUNT);
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const baseRadius = Math.max(maxX - minX, maxZ - minZ) * 0.72 + 190;
    for (let i = 0; i < MTN_COUNT; i++) {
      const ang = (i / MTN_COUNT) * Math.PI * 2;
      const r = baseRadius + (Math.random() - 0.5) * 85;
      const hScale = 0.75 + Math.random() * 1.15;
      dummy.position.set(cx + Math.cos(ang) * r, 42 * hScale - 2, cz + Math.sin(ang) * r);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.scale.set(0.9 + Math.random() * 0.7, hScale, 0.9 + Math.random() * 0.7);
      dummy.updateMatrix();
      mountains.setMatrixAt(i, dummy.matrix);
      const tint = 0.78 + Math.random() * 0.32;
      mountains.setColorAt(i, new THREE.Color(0.24 * tint, 0.34 * tint, 0.28 * tint));
    }
    mountains.computeBoundingSphere();
    group.add(mountains);
  }

  // Start/Finish Gantry + Checkered Line (shared across all tracks)
  const s0 = samples[0];
  const gantry = new THREE.Group();
  const gantryMat = new THREE.MeshStandardMaterial({ color: 0x181c24, metalness: 0.55, roughness: 0.4 });
  materials.push(gantryMat);

  const pillarGeo = new THREE.BoxGeometry(0.85, 7.6, 0.85);
  geometries.push(pillarGeo);
  const leftPillar = new THREE.Mesh(pillarGeo, gantryMat);
  leftPillar.position.set(-def.roadHalfWidth - 1.3, 3.8, 0);
  leftPillar.castShadow = true;
  const rightPillar = new THREE.Mesh(pillarGeo, gantryMat);
  rightPillar.position.set(def.roadHalfWidth + 1.3, 3.8, 0);
  rightPillar.castShadow = true;

  const bannerCanvas = document.createElement('canvas');
  bannerCanvas.width = 512;
  bannerCanvas.height = 128;
  const bCtx = bannerCanvas.getContext('2d')!;
  bCtx.fillStyle = isHorizon ? '#181028' : '#0f1218';
  bCtx.fillRect(0, 0, 512, 128);
  bCtx.fillStyle = isHorizon ? '#ec4899' : isRally ? '#1d4ed8' : '#e11d48';
  bCtx.fillRect(0, 110, 512, 18);
  bCtx.fillStyle = isHorizon ? '#22d3ee' : '#f5c400';
  bCtx.fillRect(0, 0, 512, 8);
  bCtx.fillStyle = '#ffffff';
  bCtx.font = 'italic 700 48px "Chakra Petch", sans-serif';
  bCtx.textAlign = 'center';
  const gantryLabel = isHorizon
    ? 'HORIZON BRITAIN'
    : isHighway
      ? 'SHUTO · XracinG+'
      : isDrift
        ? 'EBISU DRIFT · XracinG+'
        : isForest
          ? 'START OES · LAS'
          : isRally
            ? 'RALLY OES · XracinG+'
            : 'XracinG+';
  bCtx.fillText(gantryLabel, 256, 80);

  const bannerTex = new THREE.CanvasTexture(bannerCanvas);
  bannerTex.colorSpace = THREE.SRGBColorSpace;
  bannerTex.anisotropy = maxAnisotropy;
  textures.push(bannerTex);

  const bannerFaceMat = new THREE.MeshBasicMaterial({ map: bannerTex });
  materials.push(bannerFaceMat);
  const bannerGeo = new THREE.BoxGeometry(def.roadHalfWidth * 2 + 3.4, 2.2, 0.72);
  geometries.push(bannerGeo);
  const banner = new THREE.Mesh(bannerGeo, [
    gantryMat,
    gantryMat,
    gantryMat,
    gantryMat,
    bannerFaceMat,
    bannerFaceMat,
  ]);
  banner.position.set(0, 6.4, 0);

  const lineCanvas = document.createElement('canvas');
  lineCanvas.width = 256;
  lineCanvas.height = 64;
  const lCtx = lineCanvas.getContext('2d')!;
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 4; y++) {
      lCtx.fillStyle = (x + y) % 2 === 0 ? '#f3f4f6' : '#111317';
      lCtx.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  const lineTex = new THREE.CanvasTexture(lineCanvas);
  lineTex.colorSpace = THREE.SRGBColorSpace;
  textures.push(lineTex);
  const lineMat = new THREE.MeshBasicMaterial({
    map: lineTex,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  materials.push(lineMat);
  const lineGeo = new THREE.PlaneGeometry(def.roadHalfWidth * 2, 2.4);
  geometries.push(lineGeo);
  const lineMesh = new THREE.Mesh(lineGeo, lineMat);
  lineMesh.rotation.x = -Math.PI / 2;
  lineMesh.position.y = 0.07;

  gantry.add(leftPillar, rightPillar, banner, lineMesh);
  gantry.position.copy(s0.pos);
  gantry.lookAt(s0.pos.clone().add(s0.tangent));
  group.add(gantry);

  // Finish Gantry for Point-to-Point Stages
  let finishLine: { x1: number; z1: number; x2: number; z2: number } | undefined;
  if (isPointToPoint) {
    const finishIdx = Math.max(10, TRACK_SAMPLES - 16);
    const sFin = samples[finishIdx];

    const finCanvas = document.createElement('canvas');
    finCanvas.width = 512;
    finCanvas.height = 128;
    const fCtx = finCanvas.getContext('2d')!;
    fCtx.fillStyle = '#0f1218';
    fCtx.fillRect(0, 0, 512, 128);
    fCtx.fillStyle = '#e11d48';
    fCtx.fillRect(0, 110, 512, 18);
    fCtx.fillStyle = '#22c55e';
    fCtx.fillRect(0, 0, 512, 8);
    fCtx.fillStyle = '#ffffff';
    fCtx.font = 'italic 700 54px "Chakra Petch", sans-serif';
    fCtx.textAlign = 'center';
    fCtx.fillText('META OES · FINISH', 256, 80);

    const finTex = new THREE.CanvasTexture(finCanvas);
    finTex.colorSpace = THREE.SRGBColorSpace;
    finTex.anisotropy = maxAnisotropy;
    textures.push(finTex);
    const finFaceMat = new THREE.MeshBasicMaterial({ map: finTex });
    materials.push(finFaceMat);

    const finishGantry = new THREE.Group();
    const finBanner = new THREE.Mesh(bannerGeo, [
      gantryMat,
      gantryMat,
      gantryMat,
      gantryMat,
      finFaceMat,
      finFaceMat,
    ]);
    finBanner.position.set(0, 6.4, 0);
    finishGantry.add(leftPillar.clone(), rightPillar.clone(), finBanner, lineMesh.clone());
    finishGantry.position.copy(sFin.pos);
    finishGantry.lookAt(sFin.pos.clone().add(sFin.tangent));
    group.add(finishGantry);

    const fL = sFin.pos.clone().addScaledVector(sFin.normal, def.roadHalfWidth);
    const fR = sFin.pos.clone().addScaledVector(sFin.normal, -def.roadHalfWidth);
    finishLine = { x1: fL.x, z1: fL.z, x2: fR.x, z2: fR.z };
  }

  // Minimap data
  const minimapPoints = samples
    .filter((_, idx) => idx % 4 === 0 || idx === samples.length - 1)
    .map((s) => ({ x: s.pos.x, z: s.pos.z }));

  const startLeft = s0.pos.clone().addScaledVector(s0.normal, def.roadHalfWidth);
  const startRight = s0.pos.clone().addScaledVector(s0.normal, -def.roadHalfWidth);

  return {
    group,
    samples,
    roadHalfWidth: def.roadHalfWidth,
    barrierDist: def.barrierDist,
    minimapData: {
      points: minimapPoints,
      secondaryPoints,
      hubPos: isHorizon ? HORIZON_HUB_POS : undefined,
      startLine: {
        x1: startLeft.x,
        z1: startLeft.z,
        x2: startRight.x,
        z2: startRight.z,
      },
      finishLine,
      isPointToPoint,
      isFreeRoam: Boolean(def.isFreeRoam),
      minX,
      maxX,
      minZ,
      maxZ,
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
