import * as THREE from 'three';
import type { CarDamageReport, CarId, CarTuning, UnderglowColor } from '../types/racing';

export interface CarCameraAnchors {
  hood: [number, number, number];
  cockpit: [number, number, number];
  bumper: [number, number, number];
}

export interface CarModelRig {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  wheelPivots: THREE.Group[];
  wheelSpins: THREE.Group[];
  steeringWheel: THREE.Object3D;
  brakeLightMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  exhaustFlames: THREE.Mesh[];
  headlights: THREE.SpotLight[];
  camAnchors: CarCameraAnchors;
  setHeadlightsEnabled: (on: boolean) => void;
  applyTuning: (tuning: CarTuning) => void;
  updateSuspension: (
    compressions: [number, number, number, number],
    pitchTilt: number,
    rollTilt: number,
    bounceY: number
  ) => void;
  applyDirtLevel: (dirt: number) => void;
  applyDamage: (damage: CarDamageReport, gLat?: number, gLong?: number) => void;
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 128, 18, 64, 128, 120);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.38)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOffroadTireTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 256, 256);

  // Deep knobby rally tread blocks across circumference
  for (let y = 0; y < 256; y += 22) {
    ctx.fillStyle = '#2d3139';
    ctx.fillRect(10, y + 2, 54, 14);
    ctx.fillRect(74, y + 10, 48, 13);
    ctx.fillRect(134, y + 10, 48, 13);
    ctx.fillRect(192, y + 2, 54, 14);

    // Subtle dusty gravel trapped in grooves
    ctx.fillStyle = 'rgba(138, 112, 78, 0.35)';
    ctx.fillRect(0, y + 17, 256, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  return tex;
}

function createDirtSplatterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // Heavy lower rocker / wheel-arch mud gradient
  const grad = ctx.createLinearGradient(0, 256, 0, 40);
  grad.addColorStop(0, 'rgba(92, 68, 40, 0.96)');
  grad.addColorStop(0.38, 'rgba(116, 86, 52, 0.72)');
  grad.addColorStop(0.75, 'rgba(132, 102, 66, 0.25)');
  grad.addColorStop(1, 'rgba(132, 102, 66, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Wheel arch spray streaks & mud flecks
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = 60 + Math.pow(Math.random(), 0.75) * 195;
    const r = 1.5 + Math.random() * 6.5;
    ctx.fillStyle =
      Math.random() > 0.45
        ? 'rgba(84, 60, 34, 0.78)'
        : 'rgba(154, 122, 78, 0.62)';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.4, r * 0.75, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDamageOverlayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // 1. Deep crumpled dent craters & oxidized primer/scorch spots
  for (let i = 0; i < 34; i++) {
    const cx = 18 + Math.random() * 476;
    const cy = 18 + Math.random() * 220;
    const r = 16 + Math.random() * 34;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    if (i % 3 === 0) {
      g.addColorStop(0, 'rgba(12, 13, 16, 0.92)');
      g.addColorStop(0.55, 'rgba(42, 30, 24, 0.65)');
      g.addColorStop(1, 'rgba(12, 13, 16, 0)');
    } else if (i % 3 === 1) {
      g.addColorStop(0, 'rgba(120, 53, 15, 0.78)');
      g.addColorStop(0.6, 'rgba(30, 34, 42, 0.52)');
      g.addColorStop(1, 'rgba(20, 20, 22, 0)');
    } else {
      g.addColorStop(0, 'rgba(203, 213, 225, 0.72)');
      g.addColorStop(0.5, 'rgba(51, 65, 85, 0.52)');
      g.addColorStop(1, 'rgba(20, 20, 22, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
  }

  // 2. Heavy dark paint-tear gashes + bright bare-steel edge scratches
  ctx.lineCap = 'round';
  for (let i = 0; i < 64; i++) {
    const x1 = Math.random() * 512;
    const y1 = Math.random() * 256;
    const dx = (Math.random() - 0.5) * 185;
    const dy = (Math.random() - 0.5) * 48;
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * 20;
    const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * 16;

    // Dark gouge shadow
    ctx.strokeStyle = 'rgba(12, 14, 18, 0.94)';
    ctx.lineWidth = 2.6 + Math.random() * 4.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();

    // Bright exposed bare-metal highlight next to gouge
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.95)';
    ctx.lineWidth = 1.2 + Math.random() * 2.0;
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 2.2);
    ctx.quadraticCurveTo(midX, midY - 2.2, x2, y2 - 2.2);
    ctx.stroke();
  }

  // 3. Parallel barrier-rub scuff clusters
  for (let cluster = 0; cluster < 6; cluster++) {
    const bx = 30 + Math.random() * 380;
    const by = 40 + Math.random() * 170;
    const len = 70 + Math.random() * 110;
    for (let s = 0; s < 4; s++) {
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(226, 232, 240, 0.92)' : 'rgba(15, 17, 22, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by + s * 5);
      ctx.lineTo(bx + len, by + s * 5 + (Math.random() - 0.5) * 10);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindshieldCrackTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  const origins = [
    { x: 165, y: 145, rays: 15, radius: 135 },
    { x: 355, y: 112, rays: 12, radius: 115 },
  ];

  origins.forEach((o) => {
    // Frosted shatter center
    const g = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, 32);
    g.addColorStop(0, 'rgba(248, 250, 252, 0.95)');
    g.addColorStop(0.5, 'rgba(226, 232, 240, 0.55)');
    g.addColorStop(1, 'rgba(226, 232, 240, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Concentric spiderweb rings
    [18, 38, 66, 98].forEach((r) => {
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let a = 0; a <= 14; a++) {
        const ang = (a / 14) * Math.PI * 2;
        const rr = r + (Math.random() - 0.5) * 6;
        const px = o.x + Math.cos(ang) * rr;
        const py = o.y + Math.sin(ang) * rr;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    // Jagged radial crack lines
    for (let r = 0; r < o.rays; r++) {
      const ang = (r / o.rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const len = o.radius * (0.55 + Math.random() * 0.5);
      const xEnd = o.x + Math.cos(ang) * len;
      const yEnd = o.y + Math.sin(ang) * len;
      const xMid = o.x + Math.cos(ang + 0.08) * len * 0.5;
      const yMid = o.y + Math.sin(ang + 0.08) * len * 0.5;

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(xMid, yMid);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(248, 250, 252, 0.96)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(xMid, yMid);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrashDummyBadgeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ff6a00';
  ctx.fillRect(0, 0, 128, 128);

  // Classic yellow/black quartered crash-test fiducial target circle
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.arc(64, 64, 48, 0, Math.PI / 2);
  ctx.closePath();
  ctx.fillStyle = '#111827';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.arc(64, 64, 48, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fillStyle = '#111827';
  ctx.fill();

  ctx.lineWidth = 4;
  ctx.strokeStyle = '#111827';
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildOrangeCrashDummy(
  isDriver: boolean,
  orangeMat: THREE.Material,
  jointMat: THREE.Material,
  targetMat: THREE.Material,
  geometries: THREE.BufferGeometry[]
): { root: THREE.Group; torsoPivot: THREE.Group } {
  const root = new THREE.Group();

  const pelvisGeo = new THREE.BoxGeometry(0.26, 0.12, 0.22);
  const thighGeo = new THREE.CylinderGeometry(0.058, 0.052, 0.28, 10);
  const torsoGeo = new THREE.BoxGeometry(0.28, 0.36, 0.16);
  const chestBadgeGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.015, 16);
  const neckGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.09, 10);
  const headGeo = new THREE.SphereGeometry(0.115, 16, 14);
  const headTargetGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.235, 12);
  const upperArmGeo = new THREE.CylinderGeometry(0.042, 0.038, 0.24, 10);
  const forearmGeo = new THREE.CylinderGeometry(0.036, 0.032, 0.22, 10);
  const shoulderJointGeo = new THREE.SphereGeometry(0.048, 10, 8);
  geometries.push(
    pelvisGeo,
    thighGeo,
    torsoGeo,
    chestBadgeGeo,
    neckGeo,
    headGeo,
    headTargetGeo,
    upperArmGeo,
    forearmGeo,
    shoulderJointGeo
  );

  // Seated pelvis + thighs
  const pelvis = new THREE.Mesh(pelvisGeo, orangeMat);
  pelvis.position.set(0, 0.04, 0.02);
  root.add(pelvis);

  [-0.08, 0.08].forEach((tx) => {
    const thigh = new THREE.Mesh(thighGeo, orangeMat);
    thigh.rotation.x = Math.PI / 2 - 0.12;
    thigh.position.set(tx, 0.04, -0.14);
    root.add(thigh);
  });

  // Pivoted upper torso + head (leans with G-forces & slumps on crash)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.08, 0.03);
  torsoPivot.rotation.x = 0.12; // Slight seat recline
  root.add(torsoPivot);

  const torso = new THREE.Mesh(torsoGeo, orangeMat);
  torso.position.set(0, 0.19, 0);
  torsoPivot.add(torso);

  const chestBadge = new THREE.Mesh(chestBadgeGeo, targetMat);
  chestBadge.rotation.x = Math.PI / 2;
  chestBadge.position.set(0, 0.23, -0.084);
  torsoPivot.add(chestBadge);

  const neck = new THREE.Mesh(neckGeo, jointMat);
  neck.position.set(0, 0.4, -0.01);
  torsoPivot.add(neck);

  const head = new THREE.Mesh(headGeo, orangeMat);
  head.scale.set(0.92, 1.08, 1.0);
  head.position.set(0, 0.51, -0.02);
  torsoPivot.add(head);

  // Fiducial crash-test target cylinder running side-to-side through temples
  const headTarget = new THREE.Mesh(headTargetGeo, targetMat);
  headTarget.rotation.z = Math.PI / 2;
  headTarget.position.set(0, 0.52, -0.02);
  torsoPivot.add(headTarget);

  // Arms reaching forward (driver holds wheel, co-driver rests forward)
  [-0.17, 0.17].forEach((sx) => {
    const joint = new THREE.Mesh(shoulderJointGeo, jointMat);
    joint.position.set(sx, 0.33, 0);
    torsoPivot.add(joint);

    const upperArm = new THREE.Mesh(upperArmGeo, orangeMat);
    upperArm.position.set(sx, 0.24, -0.08);
    upperArm.rotation.x = isDriver ? 0.85 : 0.45;
    torsoPivot.add(upperArm);

    const forearm = new THREE.Mesh(forearmGeo, orangeMat);
    forearm.position.set(sx * 0.86, isDriver ? 0.23 : 0.14, isDriver ? -0.24 : -0.18);
    forearm.rotation.x = isDriver ? 1.38 : 1.05;
    torsoPivot.add(forearm);
  });

  return { root, torsoPivot };
}

const UNDERGLOW_COLORS: Record<Exclude<UnderglowColor, 'none'>, number> = {
  red: 0xef4444,
  blue: 0x3b82f6,
  gold: 0xf5c400,
  white: 0xe2e8f0,
};

interface SuspensionAndDirtRig {
  setBaseDropY: (dropY: number) => void;
  setBaseCamber: (camber: number) => void;
  updateSuspension: (
    compressions: [number, number, number, number],
    pitchTilt: number,
    rollTilt: number,
    bounceY: number
  ) => void;
  applyDirtLevel: (dirt: number) => void;
  applyDamage: (damage: CarDamageReport, gLat?: number, gLong?: number) => void;
}

function attachSuspensionAndDirtSystem(opts: {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  wheelPivots: THREE.Group[];
  wheelBaseYs: number[];
  wheelCoords: [number, number, number][];
  paintMat: THREE.MeshPhysicalMaterial;
  tireMat: THREE.MeshStandardMaterial;
  rearWingGroup: THREE.Group;
  seatPos: { y: number; z: number };
  baseClearcoat: number;
  baseRoughness: number;
  baseTireHex: number;
  springHex: number;
  bodyHalfWidth: number;
  sideMaxX: number;
  sideSpan?: number;
  bumperSpan?: number;
  seatX?: number;
  dummyScale?: number;
  frontZ: number;
  rearZ: number;
  hoodY: number;
  hoodZ: number;
  roofY: number;
  windshieldSpec: { y: number; z: number; rotX: number; w: number; h: number };
  frontParts?: THREE.Object3D[];
  hoodParts?: THREE.Object3D[];
  rearParts?: THREE.Object3D[];
  materials: THREE.Material[];
  geometries: THREE.BufferGeometry[];
  textures: THREE.Texture[];
}): SuspensionAndDirtRig {
  let baseDropY = 0;
  let baseCamber = 0;
  let currentDamage = 0;
  const sideLen = opts.sideSpan ?? 3.45;
  const bumperLen = opts.bumperSpan ?? 1.66;
  const seatOffsetX = opts.seatX ?? 0.34;
  const dummyScale = opts.dummyScale ?? 1.0;

  // Visible coilover suspension struts (spring + piston damper inside each wheel arch)
  const springGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.22, 10);
  const pistonGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8);
  const springMat = new THREE.MeshStandardMaterial({
    color: opts.springHex,
    roughness: 0.35,
    metalness: 0.25,
  });
  const pistonMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.85,
  });
  opts.geometries.push(springGeo, pistonGeo);
  opts.materials.push(springMat, pistonMat);

  const springMeshes: THREE.Mesh[] = [];
  const pistonMeshes: THREE.Mesh[] = [];
  const strutBaseY = opts.wheelBaseYs[0] + 0.18;

  opts.wheelCoords.forEach(([wx, , wz]) => {
    const innerX = wx + (wx < 0 ? 0.14 : -0.14);
    const spring = new THREE.Mesh(springGeo, springMat);
    spring.position.set(innerX, strutBaseY + 0.04, wz);
    const piston = new THREE.Mesh(pistonGeo, pistonMat);
    piston.position.set(innerX, strutBaseY - 0.02, wz);
    opts.root.add(spring, piston);
    springMeshes.push(spring);
    pistonMeshes.push(piston);
  });

  // Dynamic dirt / mud splatter overlay panels on sides, front/rear bumpers & hood
  const dirtTex = createDirtSplatterTexture();
  opts.textures.push(dirtTex);
  const dirtMat = new THREE.MeshStandardMaterial({
    map: dirtTex,
    transparent: true,
    opacity: 0,
    roughness: 0.96,
    metalness: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: THREE.DoubleSide,
  });
  opts.materials.push(dirtMat);

  const sideSplashGeo = new THREE.PlaneGeometry(sideLen, 0.42);
  const bumperSplashGeo = new THREE.PlaneGeometry(bumperLen, 0.32);
  const hoodSplashGeo = new THREE.PlaneGeometry(Math.min(1.38, bumperLen * 0.84), 0.78);
  opts.geometries.push(sideSplashGeo, bumperSplashGeo, hoodSplashGeo);

  const sideL = new THREE.Mesh(sideSplashGeo, dirtMat);
  sideL.position.set(-opts.bodyHalfWidth - 0.015, 0.42, 0.02);
  sideL.rotation.y = -Math.PI / 2;

  const sideR = new THREE.Mesh(sideSplashGeo, dirtMat);
  sideR.position.set(opts.bodyHalfWidth + 0.015, 0.42, 0.02);
  sideR.rotation.y = Math.PI / 2;

  const rearSplash = new THREE.Mesh(bumperSplashGeo, dirtMat);
  rearSplash.position.set(0, 0.4, opts.rearZ - 0.05);

  const frontSplash = new THREE.Mesh(bumperSplashGeo, dirtMat);
  frontSplash.position.set(0, 0.37, opts.frontZ + 0.05);
  frontSplash.rotation.y = Math.PI;

  const hoodSplash = new THREE.Mesh(hoodSplashGeo, dirtMat);
  hoodSplash.position.set(0, opts.hoodY + 0.018, opts.hoodZ);
  hoodSplash.rotation.x = -Math.PI / 2 + 0.06;

  opts.bodyTilt.add(sideL, sideR, rearSplash, frontSplash, hoodSplash);

  const cleanTireColor = new THREE.Color(opts.baseTireHex);
  const muddyTireColor = new THREE.Color(0x6b5338);

  // Orange Crash Test Dummies inside the cabin (driver & passenger)
  const dummyOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xff6a00,
    emissive: 0x3a1400,
    emissiveIntensity: 0.22,
    roughness: 0.42,
    metalness: 0.06,
  });
  const dummyJointMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.5,
    metalness: 0.4,
  });
  const dummyBadgeTex = createCrashDummyBadgeTexture();
  opts.textures.push(dummyBadgeTex);
  const dummyTargetMat = new THREE.MeshStandardMaterial({
    map: dummyBadgeTex,
    roughness: 0.35,
  });
  opts.materials.push(dummyOrangeMat, dummyJointMat, dummyTargetMat);

  const driverDummy = buildOrangeCrashDummy(
    true,
    dummyOrangeMat,
    dummyJointMat,
    dummyTargetMat,
    opts.geometries
  );
  driverDummy.root.position.set(-seatOffsetX, opts.seatPos.y, opts.seatPos.z);
  driverDummy.root.scale.setScalar(dummyScale);

  const passengerDummy = buildOrangeCrashDummy(
    false,
    dummyOrangeMat,
    dummyJointMat,
    dummyTargetMat,
    opts.geometries
  );
  passengerDummy.root.position.set(seatOffsetX, opts.seatPos.y, opts.seatPos.z);
  passengerDummy.root.scale.setScalar(dummyScale);
  opts.bodyTilt.add(driverDummy.root, passengerDummy.root);

  // Progressive Zonal 3D Crash Damage Overlays (scrapes, dents, cracked glass & crumpled parts)
  const damageTex = createDamageOverlayTexture();
  const crackTex = createWindshieldCrackTexture();
  opts.textures.push(damageTex, crackTex);

  const makeDamageMat = () => {
    const m = new THREE.MeshStandardMaterial({
      map: damageTex,
      transparent: true,
      opacity: 0,
      roughness: 0.65,
      metalness: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      side: THREE.DoubleSide,
    });
    opts.materials.push(m);
    return m;
  };

  const frontDamageMat = makeDamageMat();
  const rearDamageMat = makeDamageMat();
  const leftDamageMat = makeDamageMat();
  const rightDamageMat = makeDamageMat();

  const windshieldCrackMat = new THREE.MeshBasicMaterial({
    map: crackTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    side: THREE.DoubleSide,
  });
  const crumpleMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1b1f26,
    roughness: 0.55,
    metalness: 0.72,
  });
  opts.materials.push(windshieldCrackMat, crumpleMetalMat);

  const fenderSpan = Math.min(0.95, sideLen * 0.28);
  const sideDmgGeo = new THREE.PlaneGeometry(sideLen, 0.54);
  const fenderDmgGeo = new THREE.PlaneGeometry(fenderSpan, 0.34);
  const frontDmgGeo = new THREE.PlaneGeometry(Math.min(1.88, bumperLen + 0.16), 0.42);
  const rearDmgGeo = new THREE.PlaneGeometry(Math.min(1.78, bumperLen + 0.1), 0.4);
  const hoodDmgGeo = new THREE.PlaneGeometry(Math.min(1.42, bumperLen * 0.85), Math.min(0.96, sideLen * 0.28));
  const roofDmgGeo = new THREE.PlaneGeometry(Math.min(1.18, bumperLen * 0.72), Math.min(0.92, sideLen * 0.28));
  const crackGeo = new THREE.PlaneGeometry(opts.windshieldSpec.w, opts.windshieldSpec.h);
  const crumpleBarGeo = new THREE.BoxGeometry(Math.min(0.82, bumperLen * 0.5), 0.09, 0.08);
  const sideDentBarGeo = new THREE.BoxGeometry(0.06, 0.14, Math.min(1.35, sideLen * 0.4));
  opts.geometries.push(
    sideDmgGeo,
    fenderDmgGeo,
    frontDmgGeo,
    rearDmgGeo,
    hoodDmgGeo,
    roofDmgGeo,
    crackGeo,
    crumpleBarGeo,
    sideDentBarGeo
  );

  // Left & Right side scratch panels placed cleanly outside widebody fenders
  const sideDmgL = new THREE.Mesh(sideDmgGeo, leftDamageMat);
  sideDmgL.position.set(-(opts.sideMaxX + 0.015), 0.56, -0.04);
  sideDmgL.rotation.y = -Math.PI / 2;

  const sideDmgR = new THREE.Mesh(sideDmgGeo, rightDamageMat);
  sideDmgR.position.set(opts.sideMaxX + 0.015, 0.56, -0.04);
  sideDmgR.rotation.y = Math.PI / 2;

  const fenderZ = opts.frontZ * 0.58;
  const fenderDmgFL = new THREE.Mesh(fenderDmgGeo, leftDamageMat);
  fenderDmgFL.position.set(-(opts.sideMaxX + 0.025), 0.52, fenderZ);
  fenderDmgFL.rotation.y = -Math.PI / 2;

  const fenderDmgFR = new THREE.Mesh(fenderDmgGeo, rightDamageMat);
  fenderDmgFR.position.set(opts.sideMaxX + 0.025, 0.52, fenderZ);
  fenderDmgFR.rotation.y = Math.PI / 2;

  const frontDmg = new THREE.Mesh(frontDmgGeo, frontDamageMat);
  frontDmg.position.set(0, 0.52, opts.frontZ);
  frontDmg.rotation.y = Math.PI;

  const rearDmg = new THREE.Mesh(rearDmgGeo, rearDamageMat);
  rearDmg.position.set(0, 0.54, opts.rearZ);

  const hoodDmg = new THREE.Mesh(hoodDmgGeo, frontDamageMat);
  hoodDmg.position.set(0, opts.hoodY + 0.048, opts.hoodZ);
  hoodDmg.rotation.x = -Math.PI / 2 + 0.06;

  const roofDmg = new THREE.Mesh(roofDmgGeo, frontDamageMat);
  roofDmg.position.set(0, opts.roofY, 0.14);
  roofDmg.rotation.x = -Math.PI / 2;

  const windshieldCrack = new THREE.Mesh(crackGeo, windshieldCrackMat);
  windshieldCrack.position.set(0, opts.windshieldSpec.y + 0.01, opts.windshieldSpec.z - 0.015);
  windshieldCrack.rotation.x = opts.windshieldSpec.rotX;

  // 3D crumpled sheetmetal crease bars (visible structural damage when slammed)
  const frontCrumple = new THREE.Mesh(crumpleBarGeo, crumpleMetalMat);
  frontCrumple.position.set(-0.22, 0.44, opts.frontZ + 0.03);
  frontCrumple.rotation.set(0.18, 0.12, -0.14);
  frontCrumple.visible = false;

  const rearCrumple = new THREE.Mesh(crumpleBarGeo, crumpleMetalMat);
  rearCrumple.position.set(0.2, 0.46, opts.rearZ - 0.03);
  rearCrumple.rotation.set(-0.14, -0.1, 0.12);
  rearCrumple.visible = false;

  const sideDentL = new THREE.Mesh(sideDentBarGeo, crumpleMetalMat);
  sideDentL.position.set(-(opts.sideMaxX + 0.01), 0.54, -0.15);
  sideDentL.rotation.set(0.08, 0.05, 0.06);
  sideDentL.visible = false;

  const sideDentR = new THREE.Mesh(sideDentBarGeo, crumpleMetalMat);
  sideDentR.position.set(opts.sideMaxX + 0.01, 0.54, -0.15);
  sideDentR.rotation.set(-0.08, -0.05, -0.06);
  sideDentR.visible = false;

  opts.bodyTilt.add(
    sideDmgL,
    sideDmgR,
    fenderDmgFL,
    fenderDmgFR,
    frontDmg,
    rearDmg,
    hoodDmg,
    roofDmg,
    windshieldCrack,
    frontCrumple,
    rearCrumple,
    sideDentL,
    sideDentR
  );

  // Snapshot original transforms of deformable body parts so reset (100%) restores them cleanly
  const snapParts = (parts?: THREE.Object3D[]) =>
    (parts ?? []).map((obj) => ({
      obj,
      pos: obj.position.clone(),
      rot: obj.rotation.clone(),
    }));
  const frontInit = snapParts(opts.frontParts);
  const hoodInit = snapParts(opts.hoodParts);
  const rearInit = snapParts(opts.rearParts);

  return {
    setBaseDropY: (dropY: number) => {
      baseDropY = dropY;
      opts.bodyTilt.position.y = baseDropY - currentDamage * 0.06;
    },
    setBaseCamber: (camber: number) => {
      baseCamber = camber;
    },
    updateSuspension: (compressions, pitchTilt, rollTilt, bounceY) => {
      const dmgSag = currentDamage * 0.06;
      const dmgTwistRoll = currentDamage > 0.25 ? (currentDamage - 0.25) * 0.085 : 0;
      const dmgNosePitch = currentDamage > 0.25 ? (currentDamage - 0.25) * 0.055 : 0;

      opts.bodyTilt.position.y = baseDropY + bounceY - dmgSag;
      opts.bodyTilt.rotation.x = pitchTilt + dmgNosePitch;
      opts.bodyTilt.rotation.z = rollTilt + dmgTwistRoll;

      for (let i = 0; i < 4; i++) {
        const comp = compressions[i];
        const hubY = opts.wheelBaseYs[i] + comp - currentDamage * 0.028;
        opts.wheelPivots[i].position.y = hubY;

        // Stretch/compress visible coilover spring & piston between wheel hub and body mount
        const bodyMountY = opts.wheelBaseYs[i] + 0.34 + baseDropY + bounceY - dmgSag;
        const span = Math.max(0.11, bodyMountY - hubY);
        const spring = springMeshes[i];
        const piston = pistonMeshes[i];
        spring.position.y = hubY + span * 0.62;
        spring.scale.y = span / 0.34;
        piston.position.y = hubY + span * 0.42;
        piston.scale.y = span / 0.34;
      }
    },
    applyDirtLevel: (dirt: number) => {
      const d = THREE.MathUtils.clamp(dirt, 0, 1);
      dirtMat.opacity = d * 0.92;
      opts.paintMat.clearcoat = THREE.MathUtils.lerp(opts.baseClearcoat, 0.08, Math.max(d, currentDamage * 0.85));
      opts.paintMat.roughness = THREE.MathUtils.lerp(opts.baseRoughness, 0.86, Math.max(d, currentDamage * 0.78));
      opts.tireMat.color.copy(cleanTireColor).lerp(muddyTireColor, d * 0.85);
    },
    applyDamage: (damage: CarDamageReport, gLat = 0, gLong = 0) => {
      const dmg = THREE.MathUtils.clamp(1 - damage.overall / 100, 0, 1);
      const dFront = THREE.MathUtils.clamp(1 - damage.front / 100, 0, 1);
      const dRear = THREE.MathUtils.clamp(1 - damage.rear / 100, 0, 1);
      const dLeft = THREE.MathUtils.clamp(1 - damage.left / 100, 0, 1);
      const dRight = THREE.MathUtils.clamp(1 - damage.right / 100, 0, 1);
      currentDamage = dmg;

      // High-visibility zonal scratch & dent overlays (visible even after first light scrape)
      frontDamageMat.opacity = dFront > 0.02 ? Math.min(0.98, 0.25 + dFront * 0.85) : 0;
      rearDamageMat.opacity = dRear > 0.02 ? Math.min(0.98, 0.25 + dRear * 0.85) : 0;
      leftDamageMat.opacity = dLeft > 0.02 ? Math.min(0.98, 0.25 + dLeft * 0.85) : 0;
      rightDamageMat.opacity = dRight > 0.02 ? Math.min(0.98, 0.25 + dRight * 0.85) : 0;

      // Spiderweb windshield cracks
      const glassDmg = Math.max(dFront, dmg * 0.85);
      windshieldCrackMat.opacity = glassDmg > 0.14 ? Math.min(0.95, (glassDmg - 0.14) * 1.35) : 0;

      // 3D physical crumple creases
      frontCrumple.visible = dFront > 0.22;
      frontCrumple.scale.set(0.7 + dFront * 0.75, 0.8 + dFront * 0.9, 1 + dFront * 0.6);
      rearCrumple.visible = dRear > 0.22;
      rearCrumple.scale.set(0.7 + dRear * 0.75, 0.8 + dRear * 0.9, 1 + dRear * 0.6);
      sideDentL.visible = dLeft > 0.2;
      sideDentL.scale.set(1 + dLeft * 0.7, 0.7 + dLeft * 0.9, 0.7 + dLeft * 0.4);
      sideDentR.visible = dRight > 0.2;
      sideDentR.scale.set(1 + dRight * 0.7, 0.7 + dRight * 0.9, 0.7 + dRight * 0.4);

      // Physical bumper drop/push & popped hood deformation
      frontInit.forEach((item, idx) => {
        if (dFront > 0.12) {
          const k = dFront - 0.12;
          item.obj.position.set(
            item.pos.x + (idx % 2 === 0 ? -0.02 : 0.02) * k,
            item.pos.y - k * 0.095,
            item.pos.z + k * 0.085
          );
          item.obj.rotation.set(
            item.rot.x + k * 0.14,
            item.rot.y + (idx % 2 === 0 ? -0.08 : 0.08) * k,
            item.rot.z + (idx % 2 === 0 ? 0.1 : -0.1) * k
          );
        } else {
          item.obj.position.copy(item.pos);
          item.obj.rotation.copy(item.rot);
        }
      });

      hoodInit.forEach((item) => {
        if (dFront > 0.18) {
          const k = dFront - 0.18;
          item.obj.position.set(item.pos.x, item.pos.y + k * 0.085, item.pos.z + k * 0.04);
          item.obj.rotation.set(item.rot.x - k * 0.13, item.rot.y, item.rot.z + k * 0.05);
        } else {
          item.obj.position.copy(item.pos);
          item.obj.rotation.copy(item.rot);
        }
      });

      rearInit.forEach((item, idx) => {
        if (dRear > 0.15) {
          const k = dRear - 0.15;
          item.obj.position.set(item.pos.x, item.pos.y - k * 0.08, item.pos.z - k * 0.06);
          item.obj.rotation.set(
            item.rot.x - k * 0.12,
            item.rot.y,
            item.rot.z + (idx % 2 === 0 ? -0.1 : 0.1) * k
          );
        } else {
          item.obj.position.copy(item.pos);
          item.obj.rotation.copy(item.rot);
        }
      });

      // Crooked wing when rear or overall damaged
      const wingDmg = Math.max(dRear, dmg * 0.75);
      if (wingDmg > 0.18) {
        const w = wingDmg - 0.18;
        opts.rearWingGroup.rotation.z = w * 0.34;
        opts.rearWingGroup.rotation.x = w * 0.22;
      } else {
        opts.rearWingGroup.rotation.z = 0;
        opts.rearWingGroup.rotation.x = 0;
      }

      // Per-wheel splayed broken suspension camber & rear toe misalignment
      opts.wheelPivots.forEach((p, idx) => {
        const wDmg = THREE.MathUtils.clamp(1 - damage.wheels[idx] / 100, 0, 1);
        const splay = wDmg > 0.22 ? (wDmg - 0.22) * 0.44 : 0;
        const isLeft = idx === 0 || idx === 2;
        p.rotation.z = (isLeft ? 1 : -1) * (baseCamber + splay);
        if (idx >= 2) {
          p.rotation.y = (isLeft ? 1 : -1) * (wDmg > 0.35 ? (wDmg - 0.35) * 0.18 : 0);
        }
      });

      // Crash test dummy torso sway with G-forces or slumped forward if wrecked
      if (damage.overall <= 0) {
        driverDummy.torsoPivot.rotation.x = -0.52;
        driverDummy.torsoPivot.rotation.z = 0.18;
        passengerDummy.torsoPivot.rotation.x = -0.58;
        passengerDummy.torsoPivot.rotation.z = -0.22;
      } else {
        const swayZ = THREE.MathUtils.clamp(-gLat * 0.12, -0.22, 0.22);
        const swayX = THREE.MathUtils.clamp(0.12 - gLong * 0.1, -0.15, 0.32);
        driverDummy.torsoPivot.rotation.x = swayX;
        driverDummy.torsoPivot.rotation.z = swayZ;
        passengerDummy.torsoPivot.rotation.x = swayX;
        passengerDummy.torsoPivot.rotation.z = swayZ;
      }
    },
  };
}

function attachTuningEffects(opts: {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  wheelPivots: THREE.Group[];
  paintMat: THREE.MeshPhysicalMaterial;
  rimMat: THREE.MeshStandardMaterial;
  factoryPaintHex: number;
  factoryRimHex: number;
  rearWingGroup: THREE.Group;
  wingPivotY: number;
  wingPivotZ: number;
  wingMode: 'quattro' | 'passat' | 'silvia' | 'subaru' | 'abarth' | 'alfa' | 'senna';
  shadowTex: THREE.Texture;
  suspensionRig: SuspensionAndDirtRig;
  materials: THREE.Material[];
  geometries: THREE.BufferGeometry[];
}): (tuning: CarTuning) => void {
  const glowMat = new THREE.MeshBasicMaterial({
    map: opts.shadowTex,
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glowGeo = new THREE.PlaneGeometry(2.35, 4.45);
  opts.materials.push(glowMat);
  opts.geometries.push(glowGeo);

  const glowMesh = new THREE.Mesh(glowGeo, glowMat);
  glowMesh.rotation.x = -Math.PI / 2;
  glowMesh.position.y = 0.036;
  glowMesh.visible = false;
  opts.root.add(glowMesh);

  opts.wheelPivots.forEach((p) => {
    p.rotation.order = 'YXZ';
  });

  return (tuning: CarTuning) => {
    // Paint
    if (tuning.paintHex === 'factory') {
      opts.paintMat.color.setHex(opts.factoryPaintHex);
    } else {
      opts.paintMat.color.set(tuning.paintHex);
    }

    // Rims
    if (tuning.rimHex === 'factory') {
      opts.rimMat.color.setHex(opts.factoryRimHex);
    } else {
      opts.rimMat.color.set(tuning.rimHex);
    }

    // Spoiler / GT Wing
    if (opts.wingMode === 'passat' || opts.wingMode === 'abarth' || opts.wingMode === 'alfa') {
      opts.rearWingGroup.visible = tuning.spoilerSize !== 'stock';
      const s = tuning.spoilerSize === 'huge' ? 1.16 : 0.85;
      opts.rearWingGroup.scale.set(s, s, s);
    } else if (opts.wingMode === 'quattro' || opts.wingMode === 'subaru' || opts.wingMode === 'senna') {
      opts.rearWingGroup.visible =
        tuning.spoilerSize !== 'stock' || opts.wingMode === 'subaru' || opts.wingMode === 'senna';
      const s =
        tuning.spoilerSize === 'huge'
          ? 1.18
          : tuning.spoilerSize === 'gt'
            ? 1.04
            : 1.0;
      opts.rearWingGroup.scale.set(s, s, s);
    } else {
      opts.rearWingGroup.visible = tuning.spoilerSize !== 'stock';
      const s = tuning.spoilerSize === 'huge' ? 1.0 : 0.78;
      opts.rearWingGroup.scale.set(s, s, s);
    }

    // Stance ride height + camber
    const dropY = tuning.stance === 'low' ? -0.068 : tuning.stance === 'sport' ? -0.034 : 0;
    opts.suspensionRig.setBaseDropY(dropY);
    const camber = tuning.stance === 'low' ? 0.048 : tuning.stance === 'sport' ? 0.022 : 0;
    opts.suspensionRig.setBaseCamber(camber);
    opts.wheelPivots.forEach((p, idx) => {
      const isLeft = idx === 0 || idx === 2;
      p.rotation.z = isLeft ? camber : -camber;
    });

    // Ground underglow
    if (tuning.underglow === 'none') {
      glowMesh.visible = false;
    } else {
      glowMat.color.setHex(UNDERGLOW_COLORS[tuning.underglow]);
      glowMesh.visible = true;
    }
  };
}

function createLicensePlateTexture(
  codeLeft: string,
  text: string,
  isRally = false
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);

  // Thin border
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  // Left badge band
  ctx.fillStyle = isRally ? '#111827' : '#1d4ed8';
  ctx.fillRect(4, 4, 34, 56);
  ctx.fillStyle = isRally ? '#f5c400' : '#ffffff';
  ctx.font = '700 18px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(codeLeft, 21, 40);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 29px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, 144, 43);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNumberPlateTexture(numStr: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(0, 0, 128, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AUDI SPORT', 64, 17);
  ctx.fillStyle = '#111827';
  ctx.font = 'italic 700 66px "Chakra Petch", sans-serif';
  ctx.fillText(numStr, 64, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGaugeClusterTexture(variant: 'rally' | 'vw'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, 256, 96);

  const dialCenters = [72, 184];
  dialCenters.forEach((cx, idx) => {
    ctx.beginPath();
    ctx.arc(cx, 48, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#111622';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = variant === 'vw' ? '#3b82f6' : '#f5c400';
    ctx.stroke();

    // Tick marks
    for (let a = 0; a <= 10; a++) {
      const ang = Math.PI * 0.75 + (a / 10) * Math.PI * 1.5;
      const x1 = cx + Math.cos(ang) * 24;
      const y1 = 48 + Math.sin(ang) * 24;
      const x2 = cx + Math.cos(ang) * 30;
      const y2 = 48 + Math.sin(ang) * 30;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = a >= 8 ? '#ef4444' : variant === 'vw' ? '#60a5fa' : '#e5e7eb';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Needle
    const needleAng = idx === 0 ? Math.PI * 1.15 : Math.PI * 1.35;
    ctx.beginPath();
    ctx.moveTo(cx, 48);
    ctx.lineTo(cx + Math.cos(needleAng) * 23, 48 + Math.sin(needleAng) * 23);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // Center digital readout
  ctx.fillStyle = variant === 'vw' ? '#1e3a8a' : '#7f1d1d';
  ctx.fillRect(114, 30, 28, 36);
  ctx.fillStyle = variant === 'vw' ? '#93c5fd' : '#fde047';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(variant === 'vw' ? 'TDI' : '2.1', 128, 52);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Extrudes a 2D side-profile Shape (x = longitudinal Z where - is front, + is rear; y = height)
 * symmetrically along the car's width X.
 */
function createProfileExtrudeGeometry(
  points: [number, number][],
  width: number,
  bevelSize = 0.04,
  bevelThickness = 0.045
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const innerDepth = Math.max(0.05, width - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelThickness,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 8,
  });

  geo.translate(0, 0, -innerDepth * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildSteeringWheel(
  radius: number,
  rimMat: THREE.Material,
  spokeMat: THREE.Material,
  accentMat: THREE.Material,
  geometries: THREE.BufferGeometry[]
): THREE.Group {
  const grp = new THREE.Group();
  const rimGeo = new THREE.TorusGeometry(radius, 0.02, 10, 28);
  const hubGeo = new THREE.CylinderGeometry(0.042, 0.046, 0.035, 14);
  const spokeHGeo = new THREE.BoxGeometry(radius * 1.85, 0.026, 0.015);
  const spokeVGeo = new THREE.BoxGeometry(0.028, radius * 0.9, 0.015);
  const badgeGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.038, 12);
  geometries.push(rimGeo, hubGeo, spokeHGeo, spokeVGeo, badgeGeo);

  const rim = new THREE.Mesh(rimGeo, rimMat);
  const hub = new THREE.Mesh(hubGeo, spokeMat);
  hub.rotation.x = Math.PI / 2;

  const spokeH = new THREE.Mesh(spokeHGeo, spokeMat);
  spokeH.position.z = -0.005;

  const spokeV = new THREE.Mesh(spokeVGeo, spokeMat);
  spokeV.position.set(0, -radius * 0.45, -0.005);

  const badge = new THREE.Mesh(badgeGeo, accentMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.z = 0.002;

  grp.add(rim, hub, spokeH, spokeV, badge);
  return grp;
}

interface WheelStyleOptions {
  radius: number;
  width: number;
  rimRadius: number;
  spokeCount: number;
  tireMat: THREE.Material;
  rimMat: THREE.Material;
  rotorMat: THREE.Material;
  caliperMat: THREE.Material;
  isLeft: boolean;
}

function buildDetailedWheel(
  opts: WheelStyleOptions,
  sharedGeos: {
    tireCore: THREE.BufferGeometry;
    tireShoulder: THREE.BufferGeometry;
    rimBarrel: THREE.BufferGeometry;
    rimLip: THREE.BufferGeometry;
    spoke: THREE.BufferGeometry;
    hub: THREE.BufferGeometry;
    rotor: THREE.BufferGeometry;
    caliper: THREE.BufferGeometry;
  }
): { pivot: THREE.Group; spinGroup: THREE.Group } {
  const pivot = new THREE.Group();
  const spinGroup = new THREE.Group();

  const tire = new THREE.Mesh(sharedGeos.tireCore, opts.tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;

  const shoulderOut = new THREE.Mesh(sharedGeos.tireShoulder, opts.tireMat);
  shoulderOut.rotation.y = Math.PI / 2;
  shoulderOut.position.x = (opts.isLeft ? -1 : 1) * (opts.width * 0.38);

  const shoulderIn = shoulderOut.clone();
  shoulderIn.position.x = -shoulderOut.position.x;

  const barrel = new THREE.Mesh(sharedGeos.rimBarrel, opts.rimMat);
  barrel.rotation.z = Math.PI / 2;

  const lip = new THREE.Mesh(sharedGeos.rimLip, opts.rimMat);
  lip.rotation.y = Math.PI / 2;
  lip.position.x = (opts.isLeft ? -1 : 1) * (opts.width * 0.46);

  const hub = new THREE.Mesh(sharedGeos.hub, opts.rimMat);
  hub.rotation.z = Math.PI / 2;
  hub.position.x = (opts.isLeft ? -1 : 1) * (opts.width * 0.34);

  for (let i = 0; i < opts.spokeCount; i++) {
    const ang = (i / opts.spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(sharedGeos.spoke, opts.rimMat);
    spoke.position.set(
      (opts.isLeft ? -1 : 1) * (opts.width * 0.36),
      Math.cos(ang) * (opts.rimRadius * 0.48),
      Math.sin(ang) * (opts.rimRadius * 0.48)
    );
    spoke.rotation.x = ang;
    spinGroup.add(spoke);
  }

  const rotor = new THREE.Mesh(sharedGeos.rotor, opts.rotorMat);
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = (opts.isLeft ? 1 : -1) * 0.025;

  spinGroup.add(tire, shoulderOut, shoulderIn, barrel, lip, hub, rotor);
  pivot.add(spinGroup);

  // Fixed brake caliper attached to pivot (does not spin with wheel)
  const caliper = new THREE.Mesh(sharedGeos.caliper, opts.caliperMat);
  caliper.position.set((opts.isLeft ? 1 : -1) * 0.01, 0.06, -opts.rimRadius * 0.54);
  pivot.add(caliper);

  return { pivot, spinGroup };
}

function createHeadlightBeams(
  positions: [number, number, number][],
  colorHex: number,
  range: number,
  materials: THREE.Material[],
  geometries: THREE.BufferGeometry[]
): { beamMeshes: THREE.Mesh[]; spotLights: THREE.SpotLight[] } {
  const beamGeo = new THREE.ConeGeometry(2.6, 17, 16, 1, true);
  beamGeo.translate(0, -8.5, 0);
  beamGeo.rotateX(Math.PI / 2);
  geometries.push(beamGeo);

  const beamMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.045,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  materials.push(beamMat);

  const beamMeshes: THREE.Mesh[] = [];
  const spotLights: THREE.SpotLight[] = [];

  positions.forEach(([x, y, z]) => {
    const spot = new THREE.SpotLight(colorHex, 0, range, Math.PI / 4.4, 0.55, 1.15);
    spot.position.set(x, y, z - 0.16);
    spot.target.position.set(x * 0.85, 0.1, z - 24);
    spotLights.push(spot);

    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(x, y, z - 0.18);
    beam.rotation.x = -0.05;
    beam.visible = false;
    beamMeshes.push(beam);
  });

  return { beamMeshes, spotLights };
}

export function createQuattroS1Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  const primaryPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xe5e9f0 : 0x1b202b,
    roughness: 0.28,
    metalness: isPlayer ? 0.08 : 0.42,
    clearcoat: 0.68,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.65,
  });
  const stripeGoldMat = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xeab308 : 0xe11d48,
    roughness: 0.3,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.65,
  });
  const stripeGreyMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x64748b : 0x475569,
    roughness: 0.4,
    metalness: 0.22,
    envMapIntensity: 0.65,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x12151a,
    roughness: 0.8,
    metalness: 0.1,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    roughness: 0.48,
    metalness: 0.3,
    envMapIntensity: 0.55,
  });
  const metalSilverMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.3,
    metalness: 0.78,
    envMapIntensity: 0.65,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeff6ff,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.48,
    metalness: 0.08,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.4,
    roughness: 0.14,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });

  materials.push(
    primaryPaint,
    stripeGoldMat,
    stripeGreyMat,
    matteBlackMat,
    carbonMat,
    metalSilverMat,
    glassMat,
    lensGlassMat,
    redMat,
    amberMat,
    headlightMat,
    brakeLightMat
  );

  // Soft contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.6,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(2.55, 4.75);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.032;
  root.add(contactShadow);

  // 1. Sculpted Group B Body Profile (ExtrudeGeometry with smooth bevels)
  const lowerProfileGeo = createProfileExtrudeGeometry(
    [
      [-2.04, 0.3],
      [-2.07, 0.68],
      [-1.92, 0.8],
      [-0.86, 0.87],
      [1.82, 0.88],
      [2.05, 0.84],
      [2.06, 0.34],
      [1.76, 0.26],
      [-1.76, 0.26],
    ],
    1.76,
    0.04,
    0.045
  );
  // Sloped Quattro fastback greenhouse
  const cabinProfileGeo = createProfileExtrudeGeometry(
    [
      [-0.84, 0.84],
      [-0.36, 1.32],
      [0.64, 1.32],
      [1.56, 0.86],
      [1.56, 0.82],
      [-0.84, 0.82],
    ],
    1.44,
    0.035,
    0.04
  );
  geometries.push(lowerProfileGeo, cabinProfileGeo);

  const lowerBody = new THREE.Mesh(lowerProfileGeo, primaryPaint);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;

  const cabinMesh = new THREE.Mesh(cabinProfileGeo, primaryPaint);
  cabinMesh.castShadow = true;
  bodyTilt.add(lowerBody, cabinMesh);

  // Windshield, Rear Fastback Window & Side Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.32, 0.68);
  const rearGlassGeo = new THREE.PlaneGeometry(1.28, 0.88);
  const sideWinProfile = createProfileExtrudeGeometry(
    [
      [-0.7, 0.89],
      [-0.32, 1.24],
      [0.58, 1.24],
      [1.22, 0.91],
    ],
    1.48,
    0.008,
    0.01
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinProfile);

  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.09, -0.61);
  windshield.rotation.x = -0.78;
  windshield.material.side = THREE.DoubleSide;

  const rearWindow = new THREE.Mesh(rearGlassGeo, glassMat);
  rearWindow.position.set(0, 1.09, 1.12);
  rearWindow.rotation.x = 1.08;

  const sideWindows = new THREE.Mesh(sideWinProfile, glassMat);
  bodyTilt.add(windshield, rearWindow, sideWindows);

  // 2. Signature Group B Box Fenders + Brake Cooling Vents + Side Skirts
  const fenderGeo = createProfileExtrudeGeometry(
    [
      [-0.48, 0.28],
      [-0.44, 0.77],
      [0.44, 0.77],
      [0.48, 0.28],
      [0.34, 0.28],
      [0.24, 0.56],
      [-0.24, 0.56],
      [-0.34, 0.28],
    ],
    0.22,
    0.025,
    0.025
  );
  const sideSkirtGeo = new THREE.BoxGeometry(1.9, 0.14, 1.66);
  const ventSlotGeo = new THREE.BoxGeometry(0.06, 0.28, 0.18);
  geometries.push(fenderGeo, sideSkirtGeo, ventSlotGeo);

  const fenderCoords: [number, number][] = [
    [-0.9, -1.28],
    [0.9, -1.28],
    [-0.9, 1.26],
    [0.9, 1.26],
  ];
  fenderCoords.forEach(([x, z]) => {
    const f = new THREE.Mesh(fenderGeo, primaryPaint);
    f.position.set(x, 0, z);
    f.castShadow = true;
    bodyTilt.add(f);
  });

  const sideSkirt = new THREE.Mesh(sideSkirtGeo, primaryPaint);
  sideSkirt.position.set(0, 0.31, -0.01);
  bodyTilt.add(sideSkirt);

  // Rear fender brake intake ducts
  [-0.95, 0.95].forEach((x) => {
    const duct = new THREE.Mesh(ventSlotGeo, matteBlackMat);
    duct.position.set(x, 0.56, 0.85);
    bodyTilt.add(duct);
  });

  // 3. Audi Sport Diagonal Livery + Door Rally Number Plates
  const stripeYGeo = new THREE.BoxGeometry(1.79, 0.11, 2.35);
  const stripeGGeo = new THREE.BoxGeometry(1.785, 0.085, 1.65);
  const hoodStripeGeo = new THREE.BoxGeometry(0.38, 0.02, 1.15);
  geometries.push(stripeYGeo, stripeGGeo, hoodStripeGeo);

  const stripeY = new THREE.Mesh(stripeYGeo, stripeGoldMat);
  stripeY.position.set(0, 0.62, 0.45);
  stripeY.rotation.x = 0.08;
  const stripeG = new THREE.Mesh(stripeGGeo, stripeGreyMat);
  stripeG.position.set(0, 0.5, 0.82);
  stripeG.rotation.x = 0.08;
  const hoodStripe = new THREE.Mesh(hoodStripeGeo, stripeGoldMat);
  hoodStripe.position.set(-0.34, 0.845, -1.36);
  hoodStripe.rotation.x = 0.06;
  bodyTilt.add(stripeY, stripeG, hoodStripe);

  const numTex = createNumberPlateTexture(isPlayer ? '1' : '5');
  textures.push(numTex);
  const numMat = new THREE.MeshStandardMaterial({ map: numTex, roughness: 0.35 });
  materials.push(numMat);
  const doorPlateGeo = new THREE.PlaneGeometry(0.46, 0.46);
  geometries.push(doorPlateGeo);

  const doorPlateL = new THREE.Mesh(doorPlateGeo, numMat);
  doorPlateL.position.set(-0.89, 0.62, -0.02);
  doorPlateL.rotation.y = -Math.PI / 2;
  const doorPlateR = new THREE.Mesh(doorPlateGeo, numMat);
  doorPlateR.position.set(0.89, 0.62, -0.02);
  doorPlateR.rotation.y = Math.PI / 2;
  bodyTilt.add(doorPlateL, doorPlateR);

  // Hood vents, roof scoop & rally mirrors
  const hoodVentGeo = new THREE.BoxGeometry(0.88, 0.05, 0.44);
  const hoodLouversGeo = new THREE.BoxGeometry(0.14, 0.04, 0.36);
  const roofScoopGeo = new THREE.BoxGeometry(0.44, 0.09, 0.42);
  const mirrorGeo = new THREE.BoxGeometry(0.16, 0.09, 0.12);
  geometries.push(hoodVentGeo, hoodLouversGeo, roofScoopGeo, mirrorGeo);

  const hoodVent = new THREE.Mesh(hoodVentGeo, matteBlackMat);
  hoodVent.position.set(0, 0.84, -1.34);
  hoodVent.rotation.x = 0.06;
  const louverL = new THREE.Mesh(hoodLouversGeo, matteBlackMat);
  louverL.position.set(-0.56, 0.84, -1.46);
  const louverR = louverL.clone();
  louverR.position.x = 0.56;
  const roofScoop = new THREE.Mesh(roofScoopGeo, matteBlackMat);
  roofScoop.position.set(0, 1.36, -0.15);

  const mirrorL = new THREE.Mesh(mirrorGeo, primaryPaint);
  mirrorL.position.set(-0.82, 0.94, -0.58);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.82;
  bodyTilt.add(hoodVent, louverL, louverR, roofScoop, mirrorL, mirrorR);

  // 4. Massive S1 E2 Dual-Plane Rear Wing + Endplates
  const wingEndplateGeo = createProfileExtrudeGeometry(
    [
      [-0.36, 0.88],
      [-0.24, 1.44],
      [0.36, 1.48],
      [0.44, 0.88],
    ],
    0.06,
    0.01,
    0.01
  );
  const wingMainGeo = new THREE.BoxGeometry(1.76, 0.06, 0.46);
  const wingLowerGeo = new THREE.BoxGeometry(1.72, 0.045, 0.26);
  const wingLipGeo = new THREE.BoxGeometry(1.76, 0.075, 0.13);
  geometries.push(wingEndplateGeo, wingMainGeo, wingLowerGeo, wingLipGeo);

  const rearWingGroup = new THREE.Group();
  rearWingGroup.position.set(0, 0.88, 1.92);

  const wingSideL = new THREE.Mesh(wingEndplateGeo, primaryPaint);
  wingSideL.position.set(-0.85, -0.88, -0.04);
  const wingSideR = wingSideL.clone();
  wingSideR.position.x = 0.85;

  const wingMain = new THREE.Mesh(wingMainGeo, primaryPaint);
  wingMain.position.set(0, 0.5, 0);
  wingMain.rotation.x = 0.2;
  wingMain.castShadow = true;

  const wingLower = new THREE.Mesh(wingLowerGeo, carbonMat);
  wingLower.position.set(0, 0.24, -0.04);
  wingLower.rotation.x = 0.1;

  const wingLip = new THREE.Mesh(wingLipGeo, stripeGoldMat);
  wingLip.position.set(0, 0.56, 0.21);
  rearWingGroup.add(wingSideL, wingSideR, wingMain, wingLower, wingLip);
  bodyTilt.add(rearWingGroup);

  // 5. Front Rally Aero Splitter + Exposed Intercooler + 4 Audi Rings + 4 Cibie Fog Pods
  const splitterGeo = new THREE.BoxGeometry(1.94, 0.16, 0.44);
  const splitterLipGeo = new THREE.BoxGeometry(1.96, 0.04, 0.28);
  const intercoolerGeo = new THREE.BoxGeometry(0.92, 0.22, 0.08);
  const grilleGeo = new THREE.BoxGeometry(0.98, 0.22, 0.06);
  const ringGeo = new THREE.TorusGeometry(0.052, 0.011, 8, 18);
  geometries.push(splitterGeo, splitterLipGeo, intercoolerGeo, grilleGeo, ringGeo);

  const splitter = new THREE.Mesh(splitterGeo, primaryPaint);
  splitter.position.set(0, 0.29, -2.06);
  splitter.castShadow = true;
  const splitterLip = new THREE.Mesh(splitterLipGeo, carbonMat);
  splitterLip.position.set(0, 0.2, -2.14);
  const intercooler = new THREE.Mesh(intercoolerGeo, metalSilverMat);
  intercooler.position.set(0, 0.34, -2.16);
  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 0.65, -2.07);
  bodyTilt.add(splitter, splitterLip, intercooler, grille);

  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(ringGeo, metalSilverMat);
    ring.position.set(-0.115 + i * 0.076, 0.65, -2.105);
    bodyTilt.add(ring);
  }

  // Headlights + Protective Covers + 4 Rally Cibie Fog Pods
  const hlGeo = new THREE.BoxGeometry(0.36, 0.16, 0.05);
  const hlLensGeo = new THREE.BoxGeometry(0.38, 0.18, 0.02);
  const indicatorGeo = new THREE.BoxGeometry(0.08, 0.14, 0.05);
  const podHousingGeo = new THREE.CylinderGeometry(0.115, 0.1, 0.13, 16);
  const podEmitterGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.02, 16);
  geometries.push(hlGeo, hlLensGeo, indicatorGeo, podHousingGeo, podEmitterGeo);

  [-0.68, 0.68].forEach((x) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(x, 0.65, -2.06);
    const lens = new THREE.Mesh(hlLensGeo, lensGlassMat);
    lens.position.set(x, 0.65, -2.09);
    const ind = new THREE.Mesh(indicatorGeo, amberMat);
    ind.position.set(x + (x < 0 ? -0.2 : 0.2), 0.65, -2.06);
    bodyTilt.add(hl, lens, ind);
  });

  for (let i = 0; i < 4; i++) {
    const pod = new THREE.Mesh(podHousingGeo, matteBlackMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(-0.33 + i * 0.22, 0.56, -2.14);
    const emitter = new THREE.Mesh(podEmitterGeo, headlightMat);
    emitter.rotation.x = Math.PI / 2;
    emitter.position.set(-0.33 + i * 0.22, 0.56, -2.205);
    bodyTilt.add(pod, emitter);
  }

  // Headlight SpotLights + Volumetric Cones
  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.64, 0.65, -2.12],
        [0.64, 0.65, -2.12],
      ],
      0xfff5d6,
      105,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Rear Brake Lights + License Plate + Black Rear Garnish Panel
  const rearPanelGeo = new THREE.BoxGeometry(1.72, 0.2, 0.05);
  const tailGeo = new THREE.BoxGeometry(0.56, 0.16, 0.05);
  const plateTex = createLicensePlateTexture('D', isPlayer ? 'IN-Q 85' : 'IN-S 12', true);
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.48, 0.12);
  geometries.push(rearPanelGeo, tailGeo, plateGeo);

  const rearPanel = new THREE.Mesh(rearPanelGeo, matteBlackMat);
  rearPanel.position.set(0, 0.65, 2.06);
  const tailL = new THREE.Mesh(tailGeo, brakeLightMat);
  tailL.position.set(-0.57, 0.65, 2.075);
  const tailR = tailL.clone();
  tailR.position.x = 0.57;
  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, 0.64, 2.1);
  bodyTilt.add(rearPanel, tailL, tailR, plateRear);

  // Red Rally Mudflaps
  const flapGeo = new THREE.BoxGeometry(0.3, 0.28, 0.035);
  geometries.push(flapGeo);
  [
    [-0.84, 0.2, -0.84],
    [0.84, 0.2, -0.84],
    [-0.84, 0.2, 1.68],
    [0.84, 0.2, 1.68],
  ].forEach(([x, y, z]) => {
    const flap = new THREE.Mesh(flapGeo, redMat);
    flap.position.set(x, y, z);
    bodyTilt.add(flap);
  });

  // Twin Exhaust Pipes + Backfire Flames
  const pipeGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.24, 12);
  const flameGeo = new THREE.ConeGeometry(0.09, 0.54, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff8811,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geometries.push(pipeGeo, flameGeo);
  materials.push(flameMat);

  const exhaustFlames: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const pipe = new THREE.Mesh(pipeGeo, metalSilverMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(-0.48 + i * 0.14, 0.25, 2.12);
    bodyTilt.add(pipe);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(-0.48 + i * 0.14, 0.25, 2.42);
    flame.visible = false;
    bodyTilt.add(flame);
    exhaustFlames.push(flame);
  }

  // Detailed Cockpit (Dash, Glowing Rally Gauges, Bucket Seats, Rollcage, 3-Spoke Steering Wheel)
  const dashGeo = new THREE.BoxGeometry(1.36, 0.26, 0.36);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.32, 0.11);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.56, 0.12);
  const pillarCageGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8);
  const cageBarGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.24, 8);
  geometries.push(dashGeo, gaugeGeo, seatBackGeo, pillarCageGeo, cageBarGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.83, -0.52);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.92, -0.335);

  const seatL = new THREE.Mesh(seatBackGeo, redMat);
  seatL.position.set(-0.34, 0.78, 0.22);
  seatL.rotation.x = 0.18;
  const seatR = new THREE.Mesh(seatBackGeo, redMat);
  seatR.position.set(0.34, 0.78, 0.22);
  seatR.rotation.x = 0.18;

  const cageL = new THREE.Mesh(pillarCageGeo, metalSilverMat);
  cageL.position.set(-0.62, 1.06, -0.54);
  cageL.rotation.x = -0.52;
  const cageR = cageL.clone();
  cageR.position.x = 0.62;
  const cageCross = new THREE.Mesh(cageBarGeo, metalSilverMat);
  cageCross.rotation.z = Math.PI / 2;
  cageCross.position.set(0, 1.25, 0.45);

  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, metalSilverMat, stripeGoldMat, geometries);
  steeringWheel.position.set(-0.34, 0.94, -0.26);
  steeringWheel.rotation.x = -0.25;

  bodyTilt.add(dash, gaugeFace, seatL, seatR, cageL, cageR, cageCross, steeringWheel);

  // Detailed 6-Spoke Rally Speedline Wheels + Drilled Rotors + Red Brake Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.86, metalness: 0.04 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xf8fafc : 0xd1d5db,
    roughness: 0.24,
    metalness: 0.55,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.88 });
  materials.push(tireMat, rimMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.33, 0.33, 0.25, 28),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.055, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.22, 0.22, 0.24, 20),
    rimLip: new THREE.TorusGeometry(0.215, 0.018, 8, 24),
    spoke: new THREE.BoxGeometry(0.025, 0.21, 0.042),
    hub: new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14),
    rotor: new THREE.CylinderGeometry(0.165, 0.165, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.065, 0.11, 0.075),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.89, 0.34, -1.28],
    [0.89, 0.34, -1.28],
    [-0.89, 0.34, 1.26],
    [0.89, 0.34, 1.26],
  ];

  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];

  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.34,
        width: 0.27,
        rimRadius: 0.22,
        spokeCount: 6,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: redMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.0 : 0.35;
    headlights.forEach((spot) => {
      spot.intensity = on ? 42 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: primaryPaint,
    tireMat,
    rearWingGroup,
    seatPos: { y: 0.66, z: 0.08 },
    baseClearcoat: 0.68,
    baseRoughness: 0.28,
    baseTireHex: 0x15181d,
    springHex: 0xf5c400,
    bodyHalfWidth: 0.89,
    sideMaxX: 0.96,
    frontZ: -2.18,
    rearZ: 2.13,
    hoodY: 0.83,
    hoodZ: -1.36,
    roofY: 1.35,
    windshieldSpec: { y: 1.09, z: -0.61, rotX: -0.78, w: 1.32, h: 0.68 },
    frontParts: [splitter, splitterLip, intercooler, grille],
    hoodParts: [hoodVent, hoodStripe],
    rearParts: [rearPanel, plateRear],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: primaryPaint,
    rimMat,
    factoryPaintHex: isPlayer ? 0xe5e9f0 : 0x1b202b,
    factoryRimHex: isPlayer ? 0xf8fafc : 0xd1d5db,
    rearWingGroup,
    wingPivotY: 0.88,
    wingPivotZ: 1.92,
    wingMode: 'quattro',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 1.12, -0.78],
      cockpit: [-0.34, 1.13, 0.02],
      bumper: [0, 0.48, -2.14],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createPassatB5Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Reflex Silver Metallic (Player) / Midnight Ink Blue Pearl (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xcbd2db : 0x16243d,
    roughness: 0.26,
    metalness: 0.52,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.65,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.88,
    envMapIntensity: 0.7,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x14171d,
    roughness: 0.76,
    metalness: 0.08,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091119,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.4,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xeef6ff,
    emissive: 0xdbeafe,
    emissiveIntensity: 1.4,
    roughness: 0.12,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.35,
    metalness: 0.72,
  });

  materials.push(
    bodyPaint,
    chromeMat,
    matteBlackMat,
    glassMat,
    lensGlassMat,
    headlightMat,
    amberMat,
    brakeLightMat,
    caliperMat
  );

  // Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.6,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(2.45, 5.15);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.032;
  root.add(contactShadow);

  // 1. Sleek B5.5 Sedan Side Silhouette (ExtrudeGeometry with bevels)
  const lowerHullGeo = createProfileExtrudeGeometry(
    [
      [-2.3, 0.28],
      [-2.34, 0.58],
      [-2.18, 0.72],
      [-1.02, 0.85],
      [1.36, 0.87],
      [2.26, 0.83],
      [2.32, 0.62],
      [2.28, 0.3],
      [1.82, 0.25],
      [-1.82, 0.25],
    ],
    1.76,
    0.045,
    0.05
  );
  // Smooth curved Passat greenhouse
  const cabinGeo = createProfileExtrudeGeometry(
    [
      [-1.02, 0.82],
      [-0.45, 1.28],
      [0.42, 1.3],
      [1.35, 0.86],
      [1.35, 0.81],
      [-1.02, 0.81],
    ],
    1.48,
    0.04,
    0.045
  );
  geometries.push(lowerHullGeo, cabinGeo);

  const lowerHull = new THREE.Mesh(lowerHullGeo, bodyPaint);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;

  const cabin = new THREE.Mesh(cabinGeo, bodyPaint);
  cabin.castShadow = true;
  bodyTilt.add(lowerHull, cabin);

  // Front Windshield, Rear Glass, Side Greenhouse Glass
  const windshieldGeo = new THREE.PlaneGeometry(1.36, 0.72);
  const rearGlassGeo = new THREE.PlaneGeometry(1.34, 0.82);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.86, 0.88],
      [-0.4, 1.22],
      [0.38, 1.23],
      [1.15, 0.9],
    ],
    1.51,
    0.008,
    0.01
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinGeo);

  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.07, -0.74);
  windshield.rotation.x = -0.85;
  windshield.material.side = THREE.DoubleSide;

  const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(0, 1.07, 0.96);
  rearGlass.rotation.x = 1.04;

  const sideWindows = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearGlass, sideWindows);

  // Subtle Wheel Arch Lips + Side Rubbing Strips + Chrome Window Surround + Mirrors
  const archGeo = createProfileExtrudeGeometry(
    [
      [-0.44, 0.27],
      [-0.4, 0.72],
      [0.4, 0.72],
      [0.44, 0.27],
      [0.34, 0.27],
      [0.24, 0.56],
      [-0.24, 0.56],
      [-0.34, 0.27],
    ],
    0.09,
    0.015,
    0.015
  );
  const moldingGeo = new THREE.BoxGeometry(1.81, 0.06, 2.55);
  const chromeBeltGeo = new THREE.BoxGeometry(1.52, 0.025, 1.98);
  const handleGeo = new THREE.BoxGeometry(0.04, 0.035, 0.16);
  const mirrorGeo = new THREE.BoxGeometry(0.18, 0.095, 0.13);
  const lipGeo = new THREE.BoxGeometry(1.58, 0.04, 0.12);
  geometries.push(archGeo, moldingGeo, chromeBeltGeo, handleGeo, mirrorGeo, lipGeo);

  [
    [-0.89, -1.36],
    [0.89, -1.36],
    [-0.89, 1.36],
    [0.89, 1.36],
  ].forEach(([x, z]) => {
    const arch = new THREE.Mesh(archGeo, bodyPaint);
    arch.position.set(x, 0, z);
    bodyTilt.add(arch);
  });

  const molding = new THREE.Mesh(moldingGeo, matteBlackMat);
  molding.position.set(0, 0.46, 0.0);
  const chromeBelt = new THREE.Mesh(chromeBeltGeo, chromeMat);
  chromeBelt.position.set(0, 0.85, 0.14);
  const trunkLip = new THREE.Mesh(lipGeo, bodyPaint);
  trunkLip.position.set(0, 0.86, 2.24);

  [-0.89, 0.89].forEach((x) => {
    const hFront = new THREE.Mesh(handleGeo, bodyPaint);
    hFront.position.set(x, 0.72, -0.2);
    const hRear = new THREE.Mesh(handleGeo, bodyPaint);
    hRear.position.set(x, 0.72, 0.64);
    bodyTilt.add(hFront, hRear);
  });

  const mirrorL = new THREE.Mesh(mirrorGeo, bodyPaint);
  mirrorL.position.set(-0.92, 0.91, -0.62);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.92;

  bodyTilt.add(molding, chromeBelt, trunkLip, mirrorL, mirrorR);

  // 2. Iconic Passat B5.5 Facelift Front (Chrome-Slat Grille + VW Emblem + Projector Headlamps)
  const grilleGeo = new THREE.BoxGeometry(0.84, 0.23, 0.06);
  const slatGeo = new THREE.BoxGeometry(0.8, 0.02, 0.07);
  const vwRingGeo = new THREE.TorusGeometry(0.082, 0.015, 10, 22);
  const vwBarGeo = new THREE.BoxGeometry(0.02, 0.11, 0.02);
  const lowerIntakeGeo = new THREE.BoxGeometry(1.44, 0.14, 0.08);
  const fogLampGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12);
  geometries.push(grilleGeo, slatGeo, vwRingGeo, vwBarGeo, lowerIntakeGeo, fogLampGeo);

  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 0.59, -2.32);
  bodyTilt.add(grille);

  for (let s = 0; s < 3; s++) {
    const slat = new THREE.Mesh(slatGeo, chromeMat);
    slat.position.set(0, 0.52 + s * 0.068, -2.33);
    bodyTilt.add(slat);
  }

  const vwRing = new THREE.Mesh(vwRingGeo, chromeMat);
  vwRing.position.set(0, 0.6, -2.36);
  const vwV1 = new THREE.Mesh(vwBarGeo, chromeMat);
  vwV1.position.set(-0.02, 0.6, -2.36);
  vwV1.rotation.z = -0.35;
  const vwV2 = vwV1.clone();
  vwV2.position.x = 0.02;
  vwV2.rotation.z = 0.35;
  bodyTilt.add(vwRing, vwV1, vwV2);

  const lowerIntake = new THREE.Mesh(lowerIntakeGeo, matteBlackMat);
  lowerIntake.position.set(0, 0.36, -2.31);
  bodyTilt.add(lowerIntake);

  [-0.64, 0.64].forEach((x) => {
    const fog = new THREE.Mesh(fogLampGeo, headlightMat);
    fog.rotation.x = Math.PI / 2;
    fog.position.set(x, 0.36, -2.32);
    bodyTilt.add(fog);
  });

  // Clear-Lens Projector Headlights + Inner Projector Rings
  const hlHousingGeo = new THREE.BoxGeometry(0.42, 0.17, 0.05);
  const projectorGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.04, 14);
  const hlLensGeo = new THREE.BoxGeometry(0.44, 0.19, 0.02);
  const cornerIndGeo = new THREE.BoxGeometry(0.08, 0.14, 0.05);
  geometries.push(hlHousingGeo, projectorGeo, hlLensGeo, cornerIndGeo);

  [-0.64, 0.64].forEach((x) => {
    const housing = new THREE.Mesh(hlHousingGeo, chromeMat);
    housing.position.set(x, 0.6, -2.29);
    const projMain = new THREE.Mesh(projectorGeo, headlightMat);
    projMain.rotation.x = Math.PI / 2;
    projMain.position.set(x + (x < 0 ? 0.08 : -0.08), 0.6, -2.31);
    const projHi = projMain.clone();
    projHi.position.x = x + (x < 0 ? -0.06 : 0.06);
    const corner = new THREE.Mesh(cornerIndGeo, amberMat);
    corner.position.set(x + (x < 0 ? -0.17 : 0.17), 0.6, -2.3);
    const lens = new THREE.Mesh(hlLensGeo, lensGlassMat);
    lens.position.set(x, 0.6, -2.33);
    bodyTilt.add(housing, projMain, projHi, corner, lens);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.62, 0.61, -2.35],
        [0.62, 0.61, -2.35],
      ],
      0xeef6ff,
      115,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // 3. Rear B5.5 Dual-Ring Taillights + Chrome Strip + License Plates
  const tailGeo = new THREE.BoxGeometry(0.46, 0.19, 0.05);
  const tailRingGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.025, 16);
  const rearChromeGeo = new THREE.BoxGeometry(0.76, 0.03, 0.03);
  const plateTex = createLicensePlateTexture('PL', isPlayer ? 'DW 19TDI' : 'PO 4MOTN', false);
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.52, 0.12);
  geometries.push(tailGeo, tailRingGeo, rearChromeGeo, plateGeo);

  [-0.62, 0.62].forEach((x) => {
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x, 0.65, 2.31);
    const ring1 = new THREE.Mesh(tailRingGeo, brakeLightMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.set(x - 0.1, 0.65, 2.33);
    const ring2 = ring1.clone();
    ring2.position.x = x + 0.1;
    bodyTilt.add(tail, ring1, ring2);
  });

  const rearChrome = new THREE.Mesh(rearChromeGeo, chromeMat);
  rearChrome.position.set(0, 0.72, 2.33);
  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, 0.6, 2.34);
  const plateFront = new THREE.Mesh(plateGeo, plateMat);
  plateFront.position.set(0, 0.42, -2.36);
  plateFront.rotation.y = Math.PI;
  bodyTilt.add(rearChrome, plateRear, plateFront);

  // Optional Bolt-On Carbon GT Wing for Passat Tuning
  const passatWingGroup = new THREE.Group();
  passatWingGroup.position.set(0, 0.85, 2.08);
  passatWingGroup.visible = false;
  const pWingStrutGeo = new THREE.BoxGeometry(0.035, 0.44, 0.16);
  const pWingBladeGeo = new THREE.BoxGeometry(1.78, 0.045, 0.34);
  const pWingEndGeo = new THREE.BoxGeometry(0.03, 0.24, 0.42);
  geometries.push(pWingStrutGeo, pWingBladeGeo, pWingEndGeo);
  [-0.45, 0.45].forEach((x) => {
    const st = new THREE.Mesh(pWingStrutGeo, matteBlackMat);
    st.position.set(x, 0.2, 0);
    passatWingGroup.add(st);
  });
  const pBlade = new THREE.Mesh(pWingBladeGeo, matteBlackMat);
  pBlade.position.set(0, 0.42, 0.05);
  pBlade.rotation.x = 0.18;
  pBlade.castShadow = true;
  passatWingGroup.add(pBlade);
  [-0.89, 0.89].forEach((x) => {
    const ep = new THREE.Mesh(pWingEndGeo, matteBlackMat);
    ep.position.set(x, 0.44, 0.05);
    passatWingGroup.add(ep);
  });
  bodyTilt.add(passatWingGroup);

  // Twin TDI exhaust pipes + subtle diesel soot puff cones
  const pipeGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.2, 10);
  const puffGeo = new THREE.ConeGeometry(0.11, 0.55, 8);
  const puffMat = new THREE.MeshBasicMaterial({
    color: 0x262930,
    transparent: true,
    opacity: 0.68,
  });
  geometries.push(pipeGeo, puffGeo);
  materials.push(puffMat);

  const exhaustFlames: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const pipe = new THREE.Mesh(pipeGeo, matteBlackMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(-0.54 + i * 0.12, 0.25, 2.34);
    bodyTilt.add(pipe);

    const puff = new THREE.Mesh(puffGeo, puffMat);
    puff.rotation.x = Math.PI / 2;
    puff.position.set(-0.54 + i * 0.12, 0.25, 2.64);
    puff.visible = false;
    bodyTilt.add(puff);
    exhaustFlames.push(puff);
  }

  // Cockpit (Dash, Iconic VW Blue/Red Gauge Cluster, Center Console, Bolstered Seats, Steering Wheel)
  const dashGeo = new THREE.BoxGeometry(1.4, 0.26, 0.36);
  const consoleGeo = new THREE.BoxGeometry(0.24, 0.22, 0.85);
  const seatBackGeo = new THREE.BoxGeometry(0.44, 0.54, 0.14);
  const gaugeTex = createGaugeClusterTexture('vw');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.32, 0.11);
  geometries.push(dashGeo, consoleGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.81, -0.58);
  const consoleBox = new THREE.Mesh(consoleGeo, matteBlackMat);
  consoleBox.position.set(0, 0.6, -0.2);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.89, -0.395);

  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.35, 0.76, 0.18);
  seatL.rotation.x = 0.2;
  const seatR = seatL.clone();
  seatR.position.x = 0.35;

  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, matteBlackMat, chromeMat, geometries);
  steeringWheel.position.set(-0.34, 0.91, -0.32);
  steeringWheel.rotation.x = -0.25;

  bodyTilt.add(dash, consoleBox, gaugeFace, seatL, seatR, steeringWheel);

  // 5-Spoke VW 17" Alloy Wheels + Brake Rotors & Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.86, metalness: 0.04 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xdce1e8, roughness: 0.2, metalness: 0.78 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.88 });
  materials.push(tireMat, rimMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.32, 0.32, 0.22, 28),
    tireShoulder: new THREE.TorusGeometry(0.28, 0.05, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.23, 0.23, 0.21, 20),
    rimLip: new THREE.TorusGeometry(0.225, 0.016, 8, 24),
    spoke: new THREE.BoxGeometry(0.025, 0.215, 0.048),
    hub: new THREE.CylinderGeometry(0.058, 0.058, 0.04, 14),
    rotor: new THREE.CylinderGeometry(0.165, 0.165, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.06, 0.105, 0.07),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.86, 0.33, -1.36],
    [0.86, 0.33, -1.36],
    [-0.86, 0.33, 1.36],
    [0.86, 0.33, 1.36],
  ];

  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];

  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.33,
        width: 0.24,
        rimRadius: 0.23,
        spokeCount: 5,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.0 : 0.35;
    headlights.forEach((spot) => {
      spot.intensity = on ? 44 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: bodyPaint,
    tireMat,
    rearWingGroup: passatWingGroup,
    seatPos: { y: 0.64, z: 0.04 },
    baseClearcoat: 0.72,
    baseRoughness: 0.26,
    baseTireHex: 0x15181d,
    springHex: 0x3b82f6,
    bodyHalfWidth: 0.89,
    sideMaxX: 0.915,
    frontZ: -2.38,
    rearZ: 2.36,
    hoodY: 0.8,
    hoodZ: -1.48,
    roofY: 1.34,
    windshieldSpec: { y: 1.07, z: -0.74, rotX: -0.85, w: 1.36, h: 0.72 },
    frontParts: [grille, lowerIntake, plateFront],
    rearParts: [rearChrome, plateRear, trunkLip],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: bodyPaint,
    rimMat,
    factoryPaintHex: isPlayer ? 0xcbd2db : 0x16243d,
    factoryRimHex: 0xdce1e8,
    rearWingGroup: passatWingGroup,
    wingPivotY: 0.85,
    wingPivotZ: 2.08,
    wingMode: 'passat',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 1.07, -0.96],
      cockpit: [-0.34, 1.1, -0.02],
      bumper: [0, 0.46, -2.38],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createSilviaS15Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Bayside Pearl Blue (Player) / Championship Pearl White (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x164fd6 : 0xe5e9f0,
    roughness: 0.25,
    metalness: 0.52,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.65,
  });
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x181b22,
    roughness: 0.42,
    metalness: 0.28,
    clearcoat: 0.42,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.55,
  });
  const goldRimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xd9a00a : 0xe11d48,
    roughness: 0.28,
    metalness: 0.72,
    envMapIntensity: 0.7,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdde2e8,
    roughness: 0.18,
    metalness: 0.86,
    envMapIntensity: 0.7,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111419,
    roughness: 0.78,
    metalness: 0.1,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.42,
    metalness: 0.15,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    emissive: 0xbae6fd,
    emissiveIntensity: 1.5,
    roughness: 0.12,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });

  materials.push(
    bodyPaint,
    carbonMat,
    goldRimMat,
    chromeMat,
    matteBlackMat,
    crimsonMat,
    glassMat,
    lensGlassMat,
    headlightMat,
    amberMat,
    brakeLightMat
  );

  // Soft contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.6,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(2.55, 4.9);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.032;
  root.add(contactShadow);

  // 1. Sleek S15 Spec-R JDM Coupe Side Profile
  const lowerHullGeo = createProfileExtrudeGeometry(
    [
      [-2.22, 0.24],
      [-2.26, 0.52],
      [-2.06, 0.68],
      [-0.9, 0.84],
      [1.42, 0.87],
      [2.16, 0.85],
      [2.2, 0.56],
      [2.12, 0.28],
      [1.76, 0.23],
      [-1.76, 0.23],
    ],
    1.76,
    0.04,
    0.045
  );
  const cabinGeo = createProfileExtrudeGeometry(
    [
      [-0.86, 0.81],
      [-0.32, 1.24],
      [0.48, 1.24],
      [1.42, 0.85],
      [1.42, 0.8],
      [-0.86, 0.8],
    ],
    1.44,
    0.035,
    0.04
  );
  geometries.push(lowerHullGeo, cabinGeo);

  const lowerHull = new THREE.Mesh(lowerHullGeo, bodyPaint);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;

  const cabin = new THREE.Mesh(cabinGeo, carbonMat);
  cabin.castShadow = true;
  bodyTilt.add(lowerHull, cabin);

  // Carbon Vented Drift Hood + Heat Extractors
  const carbonHoodGeo = new THREE.BoxGeometry(1.56, 0.04, 1.18);
  const hoodScoopGeo = new THREE.BoxGeometry(0.86, 0.045, 0.34);
  geometries.push(carbonHoodGeo, hoodScoopGeo);

  const carbonHood = new THREE.Mesh(carbonHoodGeo, carbonMat);
  carbonHood.position.set(0, 0.77, -1.46);
  carbonHood.rotation.x = 0.135;
  const hoodVent = new THREE.Mesh(hoodScoopGeo, matteBlackMat);
  hoodVent.position.set(0, 0.8, -1.36);
  hoodVent.rotation.x = 0.135;
  bodyTilt.add(carbonHood, hoodVent);

  // Windshield, Rear Fastback Glass & Side Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.32, 0.68);
  const rearGlassGeo = new THREE.PlaneGeometry(1.28, 0.86);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.72, 0.86],
      [-0.28, 1.18],
      [0.44, 1.18],
      [1.2, 0.88],
    ],
    1.47,
    0.008,
    0.01
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinGeo);

  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.04, -0.62);
  windshield.rotation.x = -0.82;
  windshield.material.side = THREE.DoubleSide;

  const rearWindow = new THREE.Mesh(rearGlassGeo, glassMat);
  rearWindow.position.set(0, 1.04, 1.0);
  rearWindow.rotation.x = 1.08;

  const sideWindows = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearWindow, sideWindows);

  // 2. Widebody Overfenders + Aero Side Skirts + Front Splitter + Canards
  const overfenderGeo = createProfileExtrudeGeometry(
    [
      [-0.48, 0.25],
      [-0.44, 0.74],
      [0.44, 0.74],
      [0.48, 0.25],
      [0.34, 0.25],
      [0.24, 0.56],
      [-0.24, 0.56],
      [-0.34, 0.25],
    ],
    0.2,
    0.025,
    0.025
  );
  const sideSkirtGeo = new THREE.BoxGeometry(1.94, 0.11, 1.72);
  const splitterGeo = new THREE.BoxGeometry(1.96, 0.045, 0.42);
  const canardGeo = new THREE.BoxGeometry(0.14, 0.025, 0.26);
  const mirrorGeo = new THREE.BoxGeometry(0.16, 0.085, 0.12);
  geometries.push(overfenderGeo, sideSkirtGeo, splitterGeo, canardGeo, mirrorGeo);

  [
    [-0.9, -1.32],
    [0.9, -1.32],
    [-0.9, 1.32],
    [0.9, 1.32],
  ].forEach(([x, z]) => {
    const f = new THREE.Mesh(overfenderGeo, bodyPaint);
    f.position.set(x, 0, z);
    f.castShadow = true;
    bodyTilt.add(f);
  });

  const sideSkirt = new THREE.Mesh(sideSkirtGeo, carbonMat);
  sideSkirt.position.set(0, 0.24, 0.0);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.21, -2.14);
  splitter.castShadow = true;

  [-0.92, 0.92].forEach((x) => {
    const canard = new THREE.Mesh(canardGeo, carbonMat);
    canard.position.set(x, 0.36, -2.12);
    canard.rotation.z = x < 0 ? 0.2 : -0.2;
    bodyTilt.add(canard);
  });

  const mirrorL = new THREE.Mesh(mirrorGeo, carbonMat);
  mirrorL.position.set(-0.84, 0.9, -0.58);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.84;

  bodyTilt.add(sideSkirt, splitter, mirrorL, mirrorR);

  // 3. ENORMOUS Carbon GT Drift Wing ("ogromny spojler") + Tall Swan-Neck Uprights + Giant Endplates
  const uprightGeo = createProfileExtrudeGeometry(
    [
      [-0.14, 0.85],
      [0.08, 1.66],
      [0.24, 1.66],
      [0.04, 0.85],
    ],
    0.036,
    0.006,
    0.006
  );
  const gtWingMainGeo = new THREE.BoxGeometry(2.08, 0.055, 0.44);
  const gtWingUpperGeo = new THREE.BoxGeometry(2.04, 0.038, 0.2);
  const gtEndplateGeo = createProfileExtrudeGeometry(
    [
      [-0.3, 1.46],
      [-0.24, 1.84],
      [0.36, 1.88],
      [0.42, 1.5],
    ],
    0.032,
    0.008,
    0.008
  );
  const endplateTrimGeo = new THREE.BoxGeometry(0.04, 0.04, 0.56);
  const mountStrutGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.82, 8);
  geometries.push(uprightGeo, gtWingMainGeo, gtWingUpperGeo, gtEndplateGeo, endplateTrimGeo, mountStrutGeo);

  const silviaWingGroup = new THREE.Group();
  silviaWingGroup.position.set(0, 0.86, 2.12);

  [-0.48, 0.48].forEach((x) => {
    const upright = new THREE.Mesh(uprightGeo, matteBlackMat);
    upright.position.set(x, -0.86, -0.1);
    upright.castShadow = true;
    silviaWingGroup.add(upright);
  });

  const gtWingMain = new THREE.Mesh(gtWingMainGeo, carbonMat);
  gtWingMain.position.set(0, 0.79, 0.06);
  gtWingMain.rotation.x = 0.22;
  gtWingMain.castShadow = true;

  const gtWingUpper = new THREE.Mesh(gtWingUpperGeo, carbonMat);
  gtWingUpper.position.set(0, 0.91, 0.21);
  gtWingUpper.rotation.x = 0.34;
  gtWingUpper.castShadow = true;

  [-1.04, 1.04].forEach((x) => {
    const ep = new THREE.Mesh(gtEndplateGeo, carbonMat);
    ep.position.set(x, -0.86, 0.06);
    ep.castShadow = true;
    const epTrim = new THREE.Mesh(endplateTrimGeo, crimsonMat);
    epTrim.position.set(x + (x < 0 ? -0.01 : 0.01), 0.98, 0.12);
    epTrim.rotation.x = 0.06;
    silviaWingGroup.add(ep, epTrim);
  });

  // Diagonal rear chassis brace rods supporting the huge GT wing
  [-0.56, 0.56].forEach((x) => {
    const rod = new THREE.Mesh(mountStrutGeo, chromeMat);
    rod.position.set(x, 0.38, 0.04);
    rod.rotation.x = -0.35;
    silviaWingGroup.add(rod);
  });

  silviaWingGroup.add(gtWingMain, gtWingUpper);
  bodyTilt.add(silviaWingGroup);

  // 4. S15 Aggressive Nose + Exposed FMIC Intercooler + Tow Strap + Slanted Headlamps
  const grilleMouthGeo = new THREE.BoxGeometry(1.1, 0.2, 0.06);
  const fmicGeo = new THREE.BoxGeometry(0.98, 0.22, 0.12);
  const fmicPipeGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.26, 10);
  const towStrapGeo = new THREE.BoxGeometry(0.05, 0.015, 0.14);
  geometries.push(grilleMouthGeo, fmicGeo, fmicPipeGeo, towStrapGeo);

  const grilleMouth = new THREE.Mesh(grilleMouthGeo, matteBlackMat);
  grilleMouth.position.set(0, 0.56, -2.23);
  const fmic = new THREE.Mesh(fmicGeo, chromeMat);
  fmic.position.set(0, 0.35, -2.22);
  [-0.52, 0.52].forEach((x) => {
    const pipe = new THREE.Mesh(fmicPipeGeo, chromeMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(x, 0.36, -2.18);
    bodyTilt.add(pipe);
  });
  const towStrap = new THREE.Mesh(towStrapGeo, crimsonMat);
  towStrap.position.set(-0.56, 0.26, -2.3);
  bodyTilt.add(grilleMouth, fmic, towStrap);

  // Iconic Slanted S15 Headlights
  const hlHousingGeo = new THREE.BoxGeometry(0.44, 0.13, 0.06);
  const projGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.04, 14);
  const hlLensGeo = new THREE.BoxGeometry(0.46, 0.15, 0.02);
  geometries.push(hlHousingGeo, projGeo, hlLensGeo);

  [-0.65, 0.65].forEach((x) => {
    const housing = new THREE.Mesh(hlHousingGeo, matteBlackMat);
    housing.position.set(x, 0.57, -2.21);
    housing.rotation.y = x < 0 ? 0.14 : -0.14;
    housing.rotation.z = x < 0 ? -0.08 : 0.08;

    const proj1 = new THREE.Mesh(projGeo, headlightMat);
    proj1.rotation.x = Math.PI / 2;
    proj1.position.set(x + (x < 0 ? 0.08 : -0.08), 0.57, -2.23);

    const proj2 = proj1.clone();
    proj2.position.x = x + (x < 0 ? -0.06 : 0.06);

    const lens = new THREE.Mesh(hlLensGeo, lensGlassMat);
    lens.position.set(x, 0.57, -2.25);
    lens.rotation.y = x < 0 ? 0.14 : -0.14;
    lens.rotation.z = x < 0 ? -0.08 : 0.08;

    bodyTilt.add(housing, proj1, proj2, lens);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.62, 0.58, -2.26],
        [0.62, 0.58, -2.26],
      ],
      0xe0f2fe,
      110,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Rear S15 Taillights + Diffuser + Shotgun Titanium Exhaust Cannon + JDM Plate
  const tailGeo = new THREE.BoxGeometry(0.48, 0.16, 0.05);
  const diffuserGeo = new THREE.BoxGeometry(1.66, 0.14, 0.14);
  const plateTex = createLicensePlateTexture('JP', isPlayer ? '15-88' : 'D1-GP', false);
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.46, 0.14);
  geometries.push(tailGeo, diffuserGeo, plateGeo);

  [-0.6, 0.6].forEach((x) => {
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x, 0.68, 2.19);
    bodyTilt.add(tail);
  });

  const diffuser = new THREE.Mesh(diffuserGeo, carbonMat);
  diffuser.position.set(0, 0.27, 2.16);
  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, 0.56, 2.21);
  bodyTilt.add(diffuser, plateRear);

  // Big Angled Titanium Cannon Exhaust + Flame
  const cannonGeo = new THREE.CylinderGeometry(0.068, 0.062, 0.34, 14);
  const flameGeo = new THREE.ConeGeometry(0.11, 0.62, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff7711,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geometries.push(cannonGeo, flameGeo);
  materials.push(flameMat);

  const cannon = new THREE.Mesh(cannonGeo, chromeMat);
  cannon.rotation.x = Math.PI / 2 - 0.08;
  cannon.rotation.z = -0.12;
  cannon.position.set(-0.56, 0.25, 2.24);
  bodyTilt.add(cannon);

  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.rotation.x = Math.PI / 2;
  flame.position.set(-0.58, 0.26, 2.58);
  flame.visible = false;
  bodyTilt.add(flame);
  const exhaustFlames: THREE.Mesh[] = [flame];

  // JDM Drift Cockpit (Dash, White-Face Nismo Gauges, Hydraulic Handbrake, Bucket Seats, Half-Cage)
  const dashGeo = new THREE.BoxGeometry(1.34, 0.25, 0.36);
  const hydroGeo = new THREE.CylinderGeometry(0.015, 0.018, 0.32, 8);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.54, 0.12);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.32, 0.11);
  const cageBarGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.24, 8);
  geometries.push(dashGeo, hydroGeo, seatBackGeo, gaugeGeo, cageBarGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.8, -0.54);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.89, -0.355);
  const hydro = new THREE.Mesh(hydroGeo, crimsonMat);
  hydro.position.set(-0.04, 0.78, -0.15);
  hydro.rotation.x = -0.25;

  const seatL = new THREE.Mesh(seatBackGeo, crimsonMat);
  seatL.position.set(-0.34, 0.76, 0.18);
  seatL.rotation.x = 0.2;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;

  const cageCross = new THREE.Mesh(cageBarGeo, crimsonMat);
  cageCross.rotation.z = Math.PI / 2;
  cageCross.position.set(0, 1.18, 0.44);

  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, goldRimMat, amberMat, geometries);
  steeringWheel.position.set(-0.34, 0.91, -0.28);
  steeringWheel.rotation.x = -0.24;

  bodyTilt.add(dash, gaugeFace, hydro, seatL, seatR, cageCross, steeringWheel);

  // 6-Spoke Gold/Bronze Deep-Dish Drift Wheels + Red Big Brake Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.86, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.88 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.325, 0.325, 0.24, 28),
    tireShoulder: new THREE.TorusGeometry(0.28, 0.052, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.23, 0.23, 0.23, 20),
    rimLip: new THREE.TorusGeometry(0.228, 0.018, 8, 24),
    spoke: new THREE.BoxGeometry(0.025, 0.215, 0.044),
    hub: new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14),
    rotor: new THREE.CylinderGeometry(0.168, 0.168, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.065, 0.11, 0.075),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.89, 0.33, -1.32],
    [0.89, 0.33, -1.32],
    [-0.9, 0.33, 1.32],
    [0.9, 0.33, 1.32],
  ];

  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];

  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.33,
        width: 0.25,
        rimRadius: 0.23,
        spokeCount: 6,
        tireMat,
        rimMat: goldRimMat,
        rotorMat,
        caliperMat: crimsonMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.0 : 0.35;
    headlights.forEach((spot) => {
      spot.intensity = on ? 42 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: bodyPaint,
    tireMat,
    rearWingGroup: silviaWingGroup,
    seatPos: { y: 0.63, z: 0.05 },
    baseClearcoat: 0.72,
    baseRoughness: 0.25,
    baseTireHex: 0x14171c,
    springHex: 0xe11d48,
    bodyHalfWidth: 0.89,
    sideMaxX: 0.975,
    frontZ: -2.28,
    rearZ: 2.24,
    hoodY: 0.78,
    hoodZ: -1.42,
    roofY: 1.27,
    windshieldSpec: { y: 1.04, z: -0.62, rotX: -0.82, w: 1.32, h: 0.68 },
    frontParts: [splitter, fmic, grilleMouth, towStrap],
    hoodParts: [carbonHood, hoodVent],
    rearParts: [diffuser, plateRear],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: bodyPaint,
    rimMat: goldRimMat,
    factoryPaintHex: isPlayer ? 0x164fd6 : 0xe5e9f0,
    factoryRimHex: isPlayer ? 0xd9a00a : 0xe11d48,
    rearWingGroup: silviaWingGroup,
    wingPivotY: 0.86,
    wingPivotZ: 2.12,
    wingMode: 'silvia',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 1.04, -0.84],
      cockpit: [-0.34, 1.07, 0.02],
      bumper: [0, 0.45, -2.28],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createSubaruSideSponsorTexture(isLeft: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 256);

  // If left side, mirror drawing horizontally so logos read forward-to-back cleanly
  ctx.save();
  if (!isLeft) {
    ctx.translate(1024, 0);
    ctx.scale(-1, 1);
  }

  // Iconic gold/yellow 555 SWRT swooshes across doors & quarter
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(180, 142);
  ctx.bezierCurveTo(320, 76, 560, 76, 740, 134);
  ctx.lineTo(710, 162);
  ctx.bezierCurveTo(540, 108, 330, 112, 200, 168);
  ctx.closePath();
  ctx.fill();

  // Giant "555" stylized emblem
  ctx.fillStyle = '#fde047';
  ctx.font = 'italic 900 104px "Chakra Petch", sans-serif';
  ctx.fillText('555', 290, 135);

  // White/yellow rally door plate #3
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(505, 58, 128, 138);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(505, 58, 128, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WRC RALLY', 569, 79);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'italic 900 84px "Chakra Petch", sans-serif';
  ctx.fillText('3', 569, 174);

  // Sponsor cluster: PIRELLI, MOTUL, BILSTEIN, OZ RACING, SPARCO, BREMBO, KENWOOD, BOSCH, CASTROL
  ctx.textAlign = 'left';
  // Pirelli yellow badge
  ctx.fillStyle = '#facc15';
  ctx.fillRect(66, 98, 152, 42);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 28px "Chakra Petch", sans-serif';
  ctx.fillText('PIRELLI', 78, 129);

  // Motul red badge
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(68, 152, 132, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 24px "Chakra Petch", sans-serif';
  ctx.fillText('MOTUL', 80, 177);

  // Bilstein blue/yellow strip
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(216, 178, 166, 30);
  ctx.fillStyle = '#facc15';
  ctx.font = '700 20px "Chakra Petch", sans-serif';
  ctx.fillText('BILSTEIN', 232, 200);

  // OZ Racing + Brembo + Sparco on rear quarter
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 28px "Chakra Petch", sans-serif';
  ctx.fillText('SUBARU', 662, 108);

  ctx.fillStyle = '#facc15';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.fillText('OZ RACING', 664, 140);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(664, 152, 126, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Chakra Petch", sans-serif';
  ctx.fillText('brembo', 676, 173);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(806, 96, 144, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.fillText('SPARCO', 822, 121);

  ctx.fillStyle = '#16a34a';
  ctx.fillRect(806, 138, 144, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Chakra Petch", sans-serif';
  ctx.fillText('Castrol', 826, 160);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 18px "Chakra Petch", sans-serif';
  ctx.fillText('KENWOOD · BOSCH', 782, 198);

  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSubaruHoodRoofTexture(): {
  hoodTex: THREE.CanvasTexture;
  roofTex: THREE.CanvasTexture;
  sunstripTex: THREE.CanvasTexture;
} {
  // Hood sponsors
  const hc = document.createElement('canvas');
  hc.width = 512;
  hc.height = 512;
  const hCtx = hc.getContext('2d')!;
  hCtx.clearRect(0, 0, 512, 512);

  hCtx.fillStyle = '#facc15';
  hCtx.font = 'italic 900 132px "Chakra Petch", sans-serif';
  hCtx.textAlign = 'center';
  hCtx.fillText('555', 256, 392);

  hCtx.fillStyle = '#ffffff';
  hCtx.font = '700 44px "Chakra Petch", sans-serif';
  hCtx.fillText('SUBARU', 256, 452);

  hCtx.fillStyle = '#facc15';
  hCtx.fillRect(34, 86, 168, 44);
  hCtx.fillStyle = '#dc2626';
  hCtx.font = '900 30px "Chakra Petch", sans-serif';
  hCtx.fillText('PIRELLI', 118, 118);

  hCtx.fillStyle = '#dc2626';
  hCtx.fillRect(310, 86, 168, 44);
  hCtx.fillStyle = '#ffffff';
  hCtx.font = 'italic 900 30px "Chakra Petch", sans-serif';
  hCtx.fillText('MOTUL', 394, 118);

  hCtx.fillStyle = '#ffffff';
  hCtx.font = '700 26px "Chakra Petch", sans-serif';
  hCtx.fillText('KENWOOD', 118, 174);
  hCtx.fillText('BOSCH', 394, 174);

  const hoodTex = new THREE.CanvasTexture(hc);
  hoodTex.colorSpace = THREE.SRGBColorSpace;

  // Roof plate & sponsors
  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rCtx = rc.getContext('2d')!;
  rCtx.clearRect(0, 0, 512, 512);

  rCtx.fillStyle = '#ffffff';
  rCtx.fillRect(96, 130, 320, 250);
  rCtx.fillStyle = '#dc2626';
  rCtx.fillRect(96, 130, 320, 48);
  rCtx.fillStyle = '#ffffff';
  rCtx.font = '700 28px "Chakra Petch", sans-serif';
  rCtx.textAlign = 'center';
  rCtx.fillText('SWRT · RALLY 98', 256, 164);

  rCtx.fillStyle = '#0f172a';
  rCtx.font = 'italic 900 148px "Chakra Petch", sans-serif';
  rCtx.fillText('3', 256, 338);

  rCtx.fillStyle = '#facc15';
  rCtx.font = '700 34px "Chakra Petch", sans-serif';
  rCtx.fillText('SPARCO · BILSTEIN', 256, 445);

  const roofTex = new THREE.CanvasTexture(rc);
  roofTex.colorSpace = THREE.SRGBColorSpace;

  // Windshield sunstrip
  const sc = document.createElement('canvas');
  sc.width = 512;
  sc.height = 96;
  const sCtx = sc.getContext('2d')!;
  sCtx.fillStyle = '#0f2f82';
  sCtx.fillRect(0, 0, 512, 96);
  sCtx.fillStyle = '#facc15';
  sCtx.fillRect(0, 82, 512, 14);
  sCtx.fillStyle = '#ffffff';
  sCtx.font = 'italic 900 48px "Chakra Petch", sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('SUBARU  555  PIRELLI', 256, 62);

  const sunstripTex = new THREE.CanvasTexture(sc);
  sunstripTex.colorSpace = THREE.SRGBColorSpace;

  return { hoodTex, roofTex, sunstripTex };
}

export function createSubaruImpreza1998Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Iconic 555 World Rally Blue Mica (Player) / Championship White (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x1145b8 : 0xe5e9f0,
    roughness: 0.28,
    metalness: 0.36,
    clearcoat: 0.66,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.62,
  });
  const rallyGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.28,
    metalness: 0.65,
    envMapIntensity: 0.68,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x12151a,
    roughness: 0.82,
    metalness: 0.08,
  });
  const skidAlumMat = new THREE.MeshStandardMaterial({
    color: 0xb8c2ce,
    roughness: 0.36,
    metalness: 0.82,
    envMapIntensity: 0.65,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeff6ff,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.5,
    roughness: 0.14,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.46,
    metalness: 0.1,
  });

  materials.push(
    bodyPaint,
    rallyGoldMat,
    matteBlackMat,
    skidAlumMat,
    glassMat,
    lensGlassMat,
    headlightMat,
    amberMat,
    brakeLightMat,
    crimsonMat
  );

  // Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(2.55, 4.85);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.032;
  root.add(contactShadow);

  // 1. Lifted 1998 Impreza GC8 22B Rally Silhouette (+0.055m rally clearance!)
  const lowerHullGeo = createProfileExtrudeGeometry(
    [
      [-2.14, 0.35],
      [-2.18, 0.68],
      [-1.98, 0.82],
      [-0.92, 0.91],
      [1.38, 0.93],
      [2.12, 0.89],
      [2.16, 0.62],
      [2.11, 0.36],
      [1.76, 0.31],
      [-1.76, 0.31],
    ],
    1.76,
    0.04,
    0.045
  );
  const cabinGeo = createProfileExtrudeGeometry(
    [
      [-0.9, 0.89],
      [-0.4, 1.38],
      [0.52, 1.38],
      [1.42, 0.92],
      [1.42, 0.87],
      [-0.9, 0.87],
    ],
    1.46,
    0.035,
    0.04
  );
  geometries.push(lowerHullGeo, cabinGeo);

  const lowerHull = new THREE.Mesh(lowerHullGeo, bodyPaint);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;

  const cabin = new THREE.Mesh(cabinGeo, bodyPaint);
  cabin.castShadow = true;
  bodyTilt.add(lowerHull, cabin);

  // Windshield, Rear Glass, Side Windows & Sunstrip
  const windshieldGeo = new THREE.PlaneGeometry(1.34, 0.7);
  const rearGlassGeo = new THREE.PlaneGeometry(1.3, 0.84);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.75, 0.94],
      [-0.36, 1.31],
      [0.48, 1.31],
      [1.22, 0.96],
    ],
    1.49,
    0.008,
    0.01
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinGeo);

  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.15, -0.66);
  windshield.rotation.x = -0.8;
  windshield.material.side = THREE.DoubleSide;

  const rearWindow = new THREE.Mesh(rearGlassGeo, glassMat);
  rearWindow.position.set(0, 1.15, 1.01);
  rearWindow.rotation.x = 1.06;

  const sideWindows = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearWindow, sideWindows);

  // 2. Wide 22B Rally Blistered Fenders + High-Clearance Arches + Mudflaps + Skid Plate
  const fenderGeo = createProfileExtrudeGeometry(
    [
      [-0.5, 0.34],
      [-0.46, 0.84],
      [0.46, 0.84],
      [0.5, 0.34],
      [0.37, 0.34],
      [0.26, 0.65],
      [-0.26, 0.65],
      [-0.37, 0.34],
    ],
    0.2,
    0.025,
    0.025
  );
  const sideSkirtGeo = new THREE.BoxGeometry(1.88, 0.12, 1.66);
  const skidPlateGeo = new THREE.BoxGeometry(1.32, 0.04, 0.56);
  const hoodScoopGeo = new THREE.BoxGeometry(0.68, 0.11, 0.48);
  const hoodVentGeo = new THREE.BoxGeometry(0.28, 0.035, 0.34);
  const roofScoopGeo = new THREE.BoxGeometry(0.36, 0.1, 0.42);
  const mirrorGeo = new THREE.BoxGeometry(0.16, 0.085, 0.12);
  geometries.push(fenderGeo, sideSkirtGeo, skidPlateGeo, hoodScoopGeo, hoodVentGeo, roofScoopGeo, mirrorGeo);

  [
    [-0.9, -1.32],
    [0.9, -1.32],
    [-0.9, 1.32],
    [0.9, 1.32],
  ].forEach(([x, z]) => {
    const f = new THREE.Mesh(fenderGeo, bodyPaint);
    f.position.set(x, 0, z);
    f.castShadow = true;
    bodyTilt.add(f);
  });

  const sideSkirt = new THREE.Mesh(sideSkirtGeo, bodyPaint);
  sideSkirt.position.set(0, 0.35, 0.0);
  const skidPlate = new THREE.Mesh(skidPlateGeo, skidAlumMat);
  skidPlate.position.set(0, 0.3, -1.96);
  skidPlate.rotation.x = -0.18;

  const hoodScoop = new THREE.Mesh(hoodScoopGeo, bodyPaint);
  hoodScoop.position.set(0, 0.9, -1.34);
  hoodScoop.rotation.x = 0.06;
  const scoopMouth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.04), matteBlackMat);
  geometries.push(scoopMouth.geometry);
  scoopMouth.position.set(0, 0.92, -1.58);

  [-0.56, 0.56].forEach((x) => {
    const hv = new THREE.Mesh(hoodVentGeo, matteBlackMat);
    hv.position.set(x, 0.89, -1.38);
    hv.rotation.x = 0.07;
    bodyTilt.add(hv);
  });

  const roofScoop = new THREE.Mesh(roofScoopGeo, bodyPaint);
  roofScoop.position.set(0, 1.43, -0.12);

  const mirrorL = new THREE.Mesh(mirrorGeo, bodyPaint);
  mirrorL.position.set(-0.84, 0.99, -0.62);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.84;

  bodyTilt.add(sideSkirt, skidPlate, hoodScoop, scoopMouth, roofScoop, mirrorL, mirrorR);

  // 3. Rich Procedural Rally Sponsor Decal Sheets (Sides, Hood, Roof, Windshield Sunstrip)
  const leftSponsorTex = createSubaruSideSponsorTexture(true);
  const rightSponsorTex = createSubaruSideSponsorTexture(false);
  const { hoodTex, roofTex, sunstripTex } = createSubaruHoodRoofTexture();
  textures.push(leftSponsorTex, rightSponsorTex, hoodTex, roofTex, sunstripTex);

  const sideDecalMatL = new THREE.MeshStandardMaterial({
    map: leftSponsorTex,
    transparent: true,
    roughness: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const sideDecalMatR = new THREE.MeshStandardMaterial({
    map: rightSponsorTex,
    transparent: true,
    roughness: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const hoodDecalMat = new THREE.MeshStandardMaterial({
    map: hoodTex,
    transparent: true,
    roughness: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const roofDecalMat = new THREE.MeshStandardMaterial({
    map: roofTex,
    transparent: true,
    roughness: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const sunstripMat = new THREE.MeshBasicMaterial({ map: sunstripTex });
  materials.push(sideDecalMatL, sideDecalMatR, hoodDecalMat, roofDecalMat, sunstripMat);

  const sideSponsorGeo = new THREE.PlaneGeometry(3.2, 0.56);
  const hoodSponsorGeo = new THREE.PlaneGeometry(1.36, 1.05);
  const roofSponsorGeo = new THREE.PlaneGeometry(1.1, 0.82);
  const sunstripGeo = new THREE.PlaneGeometry(1.32, 0.18);
  geometries.push(sideSponsorGeo, hoodSponsorGeo, roofSponsorGeo, sunstripGeo);

  const decalL = new THREE.Mesh(sideSponsorGeo, sideDecalMatL);
  decalL.position.set(-0.895, 0.65, 0.04);
  decalL.rotation.y = -Math.PI / 2;

  const decalR = new THREE.Mesh(sideSponsorGeo, sideDecalMatR);
  decalR.position.set(0.895, 0.65, 0.04);
  decalR.rotation.y = Math.PI / 2;

  const hoodDecal = new THREE.Mesh(hoodSponsorGeo, hoodDecalMat);
  hoodDecal.position.set(0, 0.89, -1.52);
  hoodDecal.rotation.x = -Math.PI / 2 + 0.08;

  const roofDecal = new THREE.Mesh(roofSponsorGeo, roofDecalMat);
  roofDecal.position.set(0, 1.395, 0.14);
  roofDecal.rotation.x = -Math.PI / 2;

  const sunstrip = new THREE.Mesh(sunstripGeo, sunstripMat);
  sunstrip.position.set(0, 1.32, -0.45);
  sunstrip.rotation.x = -0.8;

  bodyTilt.add(decalL, decalR, hoodDecal, roofDecal, sunstrip);

  // 4. 1998 Impreza WRC Twin-Tier Rear Rally Wing
  const wingEndGeo = createProfileExtrudeGeometry(
    [
      [-0.3, 0.91],
      [-0.22, 1.34],
      [0.3, 1.38],
      [0.36, 0.91],
    ],
    0.045,
    0.008,
    0.008
  );
  const wingMainGeo = new THREE.BoxGeometry(1.66, 0.05, 0.36);
  const wingMidGeo = new THREE.BoxGeometry(1.62, 0.036, 0.18);
  geometries.push(wingEndGeo, wingMainGeo, wingMidGeo);

  const wrxWingGroup = new THREE.Group();
  wrxWingGroup.position.set(0, 0.91, 1.96);

  [-0.81, 0.81].forEach((x) => {
    const ep = new THREE.Mesh(wingEndGeo, bodyPaint);
    ep.position.set(x, -0.91, -0.02);
    ep.castShadow = true;
    const epGold = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.06, 0.38), rallyGoldMat);
    geometries.push(epGold.geometry);
    epGold.position.set(x, 0.34, 0.02);
    wrxWingGroup.add(ep, epGold);
  });

  const wMain = new THREE.Mesh(wingMainGeo, bodyPaint);
  wMain.position.set(0, 0.42, 0.02);
  wMain.rotation.x = 0.18;
  wMain.castShadow = true;

  const wMid = new THREE.Mesh(wingMidGeo, bodyPaint);
  wMid.position.set(0, 0.18, 0.0);
  wMid.rotation.x = 0.1;

  wrxWingGroup.add(wMain, wMid);
  bodyTilt.add(wrxWingGroup);

  // 5. GC8 Front Grille, Pink STi Badge, Headlights & Quad Hella Rally Fog Lamp Pod
  const grilleGeo = new THREE.BoxGeometry(0.86, 0.17, 0.06);
  const intakeGeo = new THREE.BoxGeometry(1.16, 0.2, 0.08);
  const badgeGeo = new THREE.BoxGeometry(0.16, 0.08, 0.03);
  const podBarGeo = new THREE.BoxGeometry(1.12, 0.14, 0.2);
  const podHousingGeo = new THREE.CylinderGeometry(0.115, 0.1, 0.13, 16);
  const podEmitterGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.02, 16);
  geometries.push(grilleGeo, intakeGeo, badgeGeo, podBarGeo, podHousingGeo, podEmitterGeo);

  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 0.72, -2.14);
  const badge = new THREE.Mesh(badgeGeo, rallyGoldMat);
  badge.position.set(0, 0.72, -2.175);
  const intake = new THREE.Mesh(intakeGeo, matteBlackMat);
  intake.position.set(0, 0.45, -2.15);
  const podBar = new THREE.Mesh(podBarGeo, bodyPaint);
  podBar.position.set(0, 0.85, -2.02);
  bodyTilt.add(grille, badge, intake, podBar);

  // Quad Hella Rally Fog Pods on hood/bumper light pod
  for (let i = 0; i < 4; i++) {
    const px = -0.39 + i * 0.26;
    const py = i === 1 || i === 2 ? 0.88 : 0.84;
    const pod = new THREE.Mesh(podHousingGeo, matteBlackMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(px, py, -2.11);
    const emitter = new THREE.Mesh(podEmitterGeo, headlightMat);
    emitter.rotation.x = Math.PI / 2;
    emitter.position.set(px, py, -2.175);
    bodyTilt.add(pod, emitter);
  }

  // GC8 Rectangle Headlights + Amber Corners
  const hlGeo = new THREE.BoxGeometry(0.42, 0.16, 0.05);
  const hlLensGeo = new THREE.BoxGeometry(0.44, 0.18, 0.02);
  const indGeo = new THREE.BoxGeometry(0.09, 0.14, 0.05);
  geometries.push(hlGeo, hlLensGeo, indGeo);

  [-0.66, 0.66].forEach((x) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(x, 0.72, -2.12);
    const lens = new THREE.Mesh(hlLensGeo, lensGlassMat);
    lens.position.set(x, 0.72, -2.15);
    const ind = new THREE.Mesh(indGeo, amberMat);
    ind.position.set(x + (x < 0 ? -0.22 : 0.22), 0.71, -2.12);
    bodyTilt.add(hl, lens, ind);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.64, 0.74, -2.18],
        [0.64, 0.74, -2.18],
      ],
      0xfff6d6,
      115,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Rear GC8 Taillights + Rally Plate + Mudflaps + Big Single Titanium Exhaust
  const tailGeo = new THREE.BoxGeometry(0.48, 0.17, 0.05);
  const plateTex = createLicensePlateTexture('GB', isPlayer ? 'P7 WRC' : 'R555', true);
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.48, 0.13);
  const flapGeo = new THREE.BoxGeometry(0.3, 0.3, 0.035);
  geometries.push(tailGeo, plateGeo, flapGeo);

  [-0.62, 0.62].forEach((x) => {
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x, 0.72, 2.13);
    bodyTilt.add(tail);
  });
  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, 0.65, 2.155);
  bodyTilt.add(plateRear);

  // Heavy STi Blue/Crimson Rally Mudflaps
  [
    [-0.86, 0.24, -0.88],
    [0.86, 0.24, -0.88],
    [-0.86, 0.24, 1.74],
    [0.86, 0.24, 1.74],
  ].forEach(([x, y, z]) => {
    const flap = new THREE.Mesh(flapGeo, crimsonMat);
    flap.position.set(x, y, z);
    bodyTilt.add(flap);
  });

  // Big Angled Rally Exhaust + Backfire Flame
  const pipeGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.28, 14);
  const flameGeo = new THREE.ConeGeometry(0.11, 0.6, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff8811,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geometries.push(pipeGeo, flameGeo);
  materials.push(flameMat);

  const pipe = new THREE.Mesh(pipeGeo, skidAlumMat);
  pipe.rotation.x = Math.PI / 2;
  pipe.position.set(-0.56, 0.3, 2.18);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.rotation.x = Math.PI / 2;
  flame.position.set(-0.56, 0.3, 2.52);
  flame.visible = false;
  bodyTilt.add(pipe, flame);
  const exhaustFlames = [flame];

  // Rally Cockpit (Rollcage, Co-Driver & Driver Bucket Seats, Sparco Suede Wheel)
  const dashGeo = new THREE.BoxGeometry(1.36, 0.26, 0.36);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.32, 0.11);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.56, 0.12);
  const pillarCageGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8);
  const cageBarGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.24, 8);
  geometries.push(dashGeo, gaugeGeo, seatBackGeo, pillarCageGeo, cageBarGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.87, -0.54);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.96, -0.355);

  const seatL = new THREE.Mesh(seatBackGeo, crimsonMat);
  seatL.position.set(-0.34, 0.83, 0.22);
  seatL.rotation.x = 0.18;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;

  const cageL = new THREE.Mesh(pillarCageGeo, skidAlumMat);
  cageL.position.set(-0.62, 1.12, -0.54);
  cageL.rotation.x = -0.52;
  const cageR = cageL.clone();
  cageR.position.x = 0.62;
  const cageCross = new THREE.Mesh(cageBarGeo, skidAlumMat);
  cageCross.rotation.z = Math.PI / 2;
  cageCross.position.set(0, 1.3, 0.45);

  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, matteBlackMat, rallyGoldMat, geometries);
  steeringWheel.position.set(-0.34, 0.98, -0.28);
  steeringWheel.rotation.x = -0.25;

  bodyTilt.add(dash, gaugeFace, seatL, seatR, cageL, cageR, cageCross, steeringWheel);

  // Chunky Off-Road / Gravel Rally Tires + Gold 6-Spoke OZ Racing Wheels
  const tireTex = createOffroadTireTexture();
  textures.push(tireTex);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x202226,
    map: tireTex,
    bumpMap: tireTex,
    bumpScale: 0.032,
    roughness: 0.92,
    metalness: 0.02,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.88 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.355, 0.355, 0.26, 28),
    tireShoulder: new THREE.TorusGeometry(0.305, 0.062, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.21, 0.21, 0.24, 20),
    rimLip: new THREE.TorusGeometry(0.205, 0.018, 8, 24),
    spoke: new THREE.BoxGeometry(0.025, 0.2, 0.044),
    hub: new THREE.CylinderGeometry(0.058, 0.058, 0.04, 14),
    rotor: new THREE.CylinderGeometry(0.158, 0.158, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.065, 0.105, 0.075),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.9, 0.36, -1.32],
    [0.9, 0.36, -1.32],
    [-0.9, 0.36, 1.32],
    [0.9, 0.36, 1.32],
  ];

  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];

  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.36,
        width: 0.27,
        rimRadius: 0.21,
        spokeCount: 6,
        tireMat,
        rimMat: rallyGoldMat,
        rotorMat,
        caliperMat: rallyGoldMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.1 : 0.35;
    headlights.forEach((spot) => {
      spot.intensity = on ? 46 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: bodyPaint,
    tireMat,
    rearWingGroup: wrxWingGroup,
    seatPos: { y: 0.71, z: 0.08 },
    baseClearcoat: 0.66,
    baseRoughness: 0.28,
    baseTireHex: 0x202226,
    springHex: 0xfacc15,
    bodyHalfWidth: 0.89,
    sideMaxX: 0.965,
    frontZ: -2.2,
    rearZ: 2.18,
    hoodY: 0.89,
    hoodZ: -1.46,
    roofY: 1.42,
    windshieldSpec: { y: 1.15, z: -0.66, rotX: -0.8, w: 1.34, h: 0.7 },
    frontParts: [skidPlate, intake, grille, podBar],
    hoodParts: [hoodScoop, scoopMouth, hoodDecal],
    rearParts: [plateRear],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: bodyPaint,
    rimMat: rallyGoldMat,
    factoryPaintHex: isPlayer ? 0x1145b8 : 0xe5e9f0,
    factoryRimHex: 0xeab308,
    rearWingGroup: wrxWingGroup,
    wingPivotY: 0.91,
    wingPivotZ: 1.96,
    wingMode: 'subaru',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 1.18, -0.82],
      cockpit: [-0.34, 1.2, 0.02],
      bumper: [0, 0.54, -2.2],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createAbarthStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  // Classic red lower rocker stripe with white border & ABARTH script
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 34, 512, 60);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 30, 512, 5);
  ctx.fillRect(0, 93, 512, 5);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ABARTH 595', 256, 76);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAlfaCloverTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  // White Quadrifoglio Verde triangle badge
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(114, 106);
  ctx.lineTo(14, 106);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#166534';
  ctx.stroke();

  // Four-leaf clover
  ctx.fillStyle = '#15803d';
  const cx = 64;
  const cy = 72;
  [
    [0, -14],
    [14, 0],
    [0, 14],
    [-14, 0],
  ].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 11, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillRect(cx - 2, cy + 8, 4, 20);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAbarth595Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xf2efe6 : 0xcbd5e1,
    roughness: 0.26,
    metalness: 0.06,
    clearcoat: 0.68,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.65,
  });
  const abarthRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.35,
    metalness: 0.1,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.84,
    metalness: 0.08,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.9,
    envMapIntensity: 0.72,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.75,
    envMapIntensity: 0.65,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b121b,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.36,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.45,
    roughness: 0.14,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
    roughness: 0.24,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  materials.push(
    bodyPaint,
    abarthRedMat,
    matteBlackMat,
    chromeMat,
    rimMat,
    glassMat,
    headlightMat,
    amberMat,
    brakeLightMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(1.95, 3.45);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  // 1. 1968 Abarth 595 rounded compact hull + tall greenhouse
  const lowerHullGeo = createProfileExtrudeGeometry(
    [
      [-1.46, 0.25],
      [-1.51, 0.52],
      [-1.36, 0.72],
      [-0.7, 0.8],
      [0.95, 0.82],
      [1.46, 0.74],
      [1.49, 0.34],
      [1.26, 0.23],
      [-1.26, 0.23],
    ],
    1.34,
    0.05,
    0.06
  );
  const cabinGeo = createProfileExtrudeGeometry(
    [
      [-0.7, 0.78],
      [-0.38, 1.32],
      [0.48, 1.32],
      [1.18, 0.8],
      [1.18, 0.76],
      [-0.7, 0.76],
    ],
    1.16,
    0.045,
    0.055
  );
  geometries.push(lowerHullGeo, cabinGeo);

  const lowerHull = new THREE.Mesh(lowerHullGeo, bodyPaint);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  const cabin = new THREE.Mesh(cabinGeo, bodyPaint);
  cabin.castShadow = true;
  bodyTilt.add(lowerHull, cabin);

  // Canvas sunroof + Abarth side stripes
  const sunroofGeo = new THREE.BoxGeometry(0.84, 0.04, 0.64);
  const stripeTex = createAbarthStripeTexture();
  textures.push(stripeTex);
  const stripeMat = new THREE.MeshStandardMaterial({
    map: stripeTex,
    transparent: true,
    roughness: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  materials.push(stripeMat);
  const stripeGeo = new THREE.PlaneGeometry(1.96, 0.24);
  geometries.push(sunroofGeo, stripeGeo);

  const sunroof = new THREE.Mesh(sunroofGeo, matteBlackMat);
  sunroof.position.set(0, 1.355, 0.05);
  const stripeL = new THREE.Mesh(stripeGeo, stripeMat);
  stripeL.position.set(-0.678, 0.43, 0.02);
  stripeL.rotation.y = -Math.PI / 2;
  const stripeR = new THREE.Mesh(stripeGeo, stripeMat);
  stripeR.position.set(0.678, 0.43, 0.02);
  stripeR.rotation.y = Math.PI / 2;
  bodyTilt.add(sunroof, stripeL, stripeR);

  // Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.04, 0.56);
  const rearGlassGeo = new THREE.PlaneGeometry(0.98, 0.56);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.58, 0.84],
      [-0.32, 1.25],
      [0.44, 1.25],
      [0.98, 0.86],
    ],
    1.21,
    0.006,
    0.008
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.07, -0.53);
  windshield.rotation.x = -0.56;
  windshield.material.side = THREE.DoubleSide;
  const rearWin = new THREE.Mesh(rearGlassGeo, glassMat);
  rearWin.position.set(0, 1.08, 0.85);
  rearWin.rotation.x = 0.82;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearWin, sideWins);

  // Classic round headlamps, chrome grille whisker bar & Abarth shield
  const hlRimGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.06, 18);
  const hlLensGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.03, 18);
  const indGeo = new THREE.SphereGeometry(0.038, 10, 8);
  const bumperBarGeo = new THREE.BoxGeometry(1.22, 0.065, 0.06);
  const noseBadgeGeo = new THREE.BoxGeometry(0.16, 0.12, 0.035);
  const whiskerGeo = new THREE.BoxGeometry(0.56, 0.028, 0.03);
  geometries.push(hlRimGeo, hlLensGeo, indGeo, bumperBarGeo, noseBadgeGeo, whiskerGeo);

  [-0.44, 0.44].forEach((x) => {
    const rim = new THREE.Mesh(hlRimGeo, chromeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, 0.62, -1.45);
    const lens = new THREE.Mesh(hlLensGeo, headlightMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, 0.62, -1.475);
    const ind = new THREE.Mesh(indGeo, amberMat);
    ind.position.set(x + (x < 0 ? -0.1 : 0.1), 0.5, -1.48);
    bodyTilt.add(rim, lens, ind);
  });

  const frontBumper = new THREE.Mesh(bumperBarGeo, chromeMat);
  frontBumper.position.set(0, 0.31, -1.51);
  const noseBadge = new THREE.Mesh(noseBadgeGeo, abarthRedMat);
  noseBadge.position.set(0, 0.58, -1.49);
  const whisker = new THREE.Mesh(whiskerGeo, chromeMat);
  whisker.position.set(0, 0.58, -1.485);
  bodyTilt.add(frontBumper, noseBadge, whisker);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.44, 0.62, -1.5],
        [0.44, 0.62, -1.5],
      ],
      0xfff6d2,
      85,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Signature popped-open rear Abarth engine lid + cooling fan & twin exhaust
  const engineBayGeo = new THREE.BoxGeometry(0.68, 0.24, 0.26);
  const fanGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16);
  const deckLidGeo = new THREE.BoxGeometry(0.74, 0.42, 0.045);
  const tailGeo = new THREE.BoxGeometry(0.09, 0.17, 0.05);
  const pipeGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.22, 12);
  const flameGeo = new THREE.ConeGeometry(0.06, 0.36, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff8811,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(engineBayGeo, fanGeo, deckLidGeo, tailGeo, pipeGeo, flameGeo);

  const engineBlock = new THREE.Mesh(engineBayGeo, matteBlackMat);
  engineBlock.position.set(0, 0.45, 1.38);
  const coolingFan = new THREE.Mesh(fanGeo, chromeMat);
  coolingFan.rotation.x = Math.PI / 2;
  coolingFan.position.set(0, 0.5, 1.49);
  const poppedLid = new THREE.Mesh(deckLidGeo, bodyPaint);
  poppedLid.position.set(0, 0.62, 1.56);
  poppedLid.rotation.x = -0.45;
  const rearBumper = new THREE.Mesh(bumperBarGeo, chromeMat);
  rearBumper.position.set(0, 0.31, 1.5);
  bodyTilt.add(engineBlock, coolingFan, poppedLid, rearBumper);

  [-0.5, 0.5].forEach((x) => {
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x, 0.55, 1.48);
    bodyTilt.add(tail);
  });

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.14, -0.04].forEach((px) => {
    const p = new THREE.Mesh(pipeGeo, chromeMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, 0.24, 1.52);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.24, 1.72);
    fl.visible = false;
    bodyTilt.add(p, fl);
    exhaustFlames.push(fl);
  });

  // Optional aftermarket wing (hidden on stock)
  const wingGroup = new THREE.Group();
  wingGroup.position.set(0, 1.31, 0.85);
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.22), matteBlackMat);
  const wingPostL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.12), chromeMat);
  wingPostL.position.set(-0.36, -0.06, 0);
  const wingPostR = wingPostL.clone();
  wingPostR.position.x = 0.36;
  wingBlade.position.set(0, 0.04, 0.04);
  geometries.push(wingBlade.geometry, wingPostL.geometry);
  wingGroup.add(wingBlade, wingPostL, wingPostR);
  wingGroup.visible = false;
  bodyTilt.add(wingGroup);

  // Vintage 595 Interior + Veglia Gauge + 2-spoke wheel
  const dashGeo = new THREE.BoxGeometry(1.06, 0.22, 0.28);
  const seatBackGeo = new THREE.BoxGeometry(0.32, 0.44, 0.1);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.22, 0.09);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, bodyPaint);
  dash.position.set(0, 0.78, -0.42);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.25, 0.86, -0.27);
  const seatL = new THREE.Mesh(seatBackGeo, abarthRedMat);
  seatL.position.set(-0.25, 0.72, 0.18);
  seatL.rotation.x = 0.16;
  const seatR = seatL.clone();
  seatR.position.x = 0.25;

  const steeringWheel = buildSteeringWheel(0.145, matteBlackMat, chromeMat, abarthRedMat, geometries);
  steeringWheel.position.set(-0.25, 0.88, -0.22);
  steeringWheel.rotation.x = -0.28;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Tiny 12-inch Campagnolo-style wheels
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.86, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.3, metalness: 0.86 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.272, 0.272, 0.18, 24),
    tireShoulder: new THREE.TorusGeometry(0.232, 0.045, 10, 24),
    rimBarrel: new THREE.CylinderGeometry(0.165, 0.165, 0.165, 20),
    rimLip: new THREE.TorusGeometry(0.16, 0.015, 8, 20),
    spoke: new THREE.BoxGeometry(0.024, 0.15, 0.036),
    hub: new THREE.CylinderGeometry(0.045, 0.045, 0.032, 12),
    rotor: new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16),
    caliper: new THREE.BoxGeometry(0.05, 0.08, 0.06),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.65, 0.275, -1.0],
    [0.65, 0.275, -1.0],
    [-0.65, 0.275, 1.0],
    [0.65, 0.275, 1.0],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.275,
        width: 0.19,
        rimRadius: 0.165,
        spokeCount: 8,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: abarthRedMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.0 : 0.35;
    headlights.forEach((s) => {
      s.intensity = on ? 36 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: bodyPaint,
    tireMat,
    rearWingGroup: wingGroup,
    seatPos: { y: 0.61, z: 0.08 },
    seatX: 0.25,
    dummyScale: 0.86,
    sideSpan: 2.25,
    bumperSpan: 1.24,
    baseClearcoat: 0.68,
    baseRoughness: 0.26,
    baseTireHex: 0x1a1c20,
    springHex: 0xdc2626,
    bodyHalfWidth: 0.67,
    sideMaxX: 0.72,
    frontZ: -1.52,
    rearZ: 1.52,
    hoodY: 0.77,
    hoodZ: -1.04,
    roofY: 1.35,
    windshieldSpec: { y: 1.07, z: -0.53, rotX: -0.56, w: 1.02, h: 0.54 },
    frontParts: [frontBumper, noseBadge, whisker],
    rearParts: [rearBumper, poppedLid],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: bodyPaint,
    rimMat,
    factoryPaintHex: isPlayer ? 0xf2efe6 : 0xcbd5e1,
    factoryRimHex: 0x94a3b8,
    rearWingGroup: wingGroup,
    wingPivotY: 1.31,
    wingPivotZ: 0.85,
    wingMode: 'abarth',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 1.04, -0.55],
      cockpit: [-0.25, 1.08, 0.02],
      bumper: [0, 0.45, -1.54],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createAlfaGiuliaGTAModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xb91c1c : 0x1e3a8a,
    roughness: 0.25,
    metalness: 0.1,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.65,
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.36,
    metalness: 0.05,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x14171d,
    roughness: 0.82,
    metalness: 0.1,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.92,
    envMapIntensity: 0.75,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.8,
    envMapIntensity: 0.65,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.45,
    metalness: 0.06,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.36,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.45,
    roughness: 0.14,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  materials.push(
    bodyPaint,
    whiteTrimMat,
    matteBlackMat,
    chromeMat,
    rimMat,
    woodMat,
    glassMat,
    headlightMat,
    brakeLightMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(2.25, 4.45);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.032;
  root.add(contactShadow);

  // 1. 1965 Bertone Giulia Sprint GTA Stradale "Scalino" silhouette
  const lowerHullGeo = createProfileExtrudeGeometry(
    [
      [-1.96, 0.28],
      [-2.02, 0.58],
      [-1.88, 0.72],
      [-0.86, 0.81],
      [1.36, 0.84],
      [1.98, 0.79],
      [2.02, 0.34],
      [1.72, 0.24],
      [-1.7, 0.24],
    ],
    1.58,
    0.04,
    0.05
  );
  const cabinGeo = createProfileExtrudeGeometry(
    [
      [-0.84, 0.79],
      [-0.4, 1.24],
      [0.48, 1.25],
      [1.36, 0.82],
      [1.36, 0.78],
      [-0.84, 0.78],
    ],
    1.34,
    0.035,
    0.045
  );
  geometries.push(lowerHullGeo, cabinGeo);

  const lowerHull = new THREE.Mesh(lowerHullGeo, bodyPaint);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  const cabin = new THREE.Mesh(cabinGeo, bodyPaint);
  cabin.castShadow = true;
  bodyTilt.add(lowerHull, cabin);

  // Iconic "Scalino" stepped hood gap lip + classic white GTA nose/side trim
  const scalinoLipGeo = new THREE.BoxGeometry(1.44, 0.035, 0.05);
  const noseBandGeo = new THREE.BoxGeometry(1.56, 0.08, 0.14);
  const sideStripeGeo = new THREE.BoxGeometry(0.025, 0.075, 2.55);
  const cloverTex = createAlfaCloverTexture();
  textures.push(cloverTex);
  const cloverMat = new THREE.MeshStandardMaterial({
    map: cloverTex,
    transparent: true,
    roughness: 0.35,
    depthWrite: false,
  });
  materials.push(cloverMat);
  const cloverGeo = new THREE.PlaneGeometry(0.22, 0.22);
  geometries.push(scalinoLipGeo, noseBandGeo, sideStripeGeo, cloverGeo);

  const scalinoLip = new THREE.Mesh(scalinoLipGeo, matteBlackMat);
  scalinoLip.position.set(0, 0.735, -1.78);
  const noseBand = new THREE.Mesh(noseBandGeo, whiteTrimMat);
  noseBand.position.set(0, 0.56, -1.96);
  const sideStripeL = new THREE.Mesh(sideStripeGeo, whiteTrimMat);
  sideStripeL.position.set(-0.795, 0.42, 0.02);
  const sideStripeR = sideStripeL.clone();
  sideStripeR.position.x = 0.795;
  const cloverL = new THREE.Mesh(cloverGeo, cloverMat);
  cloverL.position.set(-0.8, 0.66, -1.04);
  cloverL.rotation.y = -Math.PI / 2;
  const cloverR = new THREE.Mesh(cloverGeo, cloverMat);
  cloverR.position.set(0.8, 0.66, -1.04);
  cloverR.rotation.y = Math.PI / 2;
  bodyTilt.add(scalinoLip, noseBand, sideStripeL, sideStripeR, cloverL, cloverR);

  // Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.22, 0.62);
  const rearGlassGeo = new THREE.PlaneGeometry(1.18, 0.74);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.72, 0.84],
      [-0.36, 1.19],
      [0.44, 1.19],
      [1.18, 0.86],
    ],
    1.38,
    0.008,
    0.01
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.04, -0.64);
  windshield.rotation.x = -0.74;
  windshield.material.side = THREE.DoubleSide;
  const rearWin = new THREE.Mesh(rearGlassGeo, glassMat);
  rearWin.position.set(0, 1.05, 0.96);
  rearWin.rotation.x = 1.02;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearWin, sideWins);

  // Chrome Scudetto Triangle Shield Grille + Quad Carello Round Lamps
  const scudettoGeo = new THREE.CylinderGeometry(0.16, 0.04, 0.06, 3);
  const grilleMeshGeo = new THREE.BoxGeometry(1.36, 0.16, 0.04);
  const grilleSlatGeo = new THREE.BoxGeometry(1.36, 0.025, 0.055);
  const hlGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.05, 16);
  const hlOuterGeo = new THREE.CylinderGeometry(0.098, 0.098, 0.04, 16);
  const tailGeo = new THREE.BoxGeometry(0.36, 0.11, 0.05);
  const bumperOverriderGeo = new THREE.BoxGeometry(0.08, 0.14, 0.07);
  geometries.push(
    scudettoGeo,
    grilleMeshGeo,
    grilleSlatGeo,
    hlGeo,
    hlOuterGeo,
    tailGeo,
    bumperOverriderGeo
  );

  const frontGrille = new THREE.Mesh(grilleMeshGeo, matteBlackMat);
  frontGrille.position.set(0, 0.56, -2.01);
  const frontSlat = new THREE.Mesh(grilleSlatGeo, chromeMat);
  frontSlat.position.set(0, 0.56, -2.02);
  const scudetto = new THREE.Mesh(scudettoGeo, chromeMat);
  scudetto.rotation.x = Math.PI / 2;
  scudetto.rotation.z = Math.PI;
  scudetto.scale.set(0.95, 1.0, 1.75);
  scudetto.position.set(0, 0.54, -2.02);
  bodyTilt.add(frontGrille, frontSlat, scudetto);

  [-0.6, -0.4, 0.4, 0.6].forEach((x) => {
    const rim = new THREE.Mesh(hlOuterGeo, chromeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, 0.57, -2.0);
    const lens = new THREE.Mesh(hlGeo, headlightMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, 0.57, -2.015);
    bodyTilt.add(rim, lens);
  });

  const ovFL = new THREE.Mesh(bumperOverriderGeo, chromeMat);
  ovFL.position.set(-0.46, 0.36, -2.02);
  const ovFR = ovFL.clone();
  ovFR.position.x = 0.46;
  bodyTilt.add(ovFL, ovFR);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.54, 0.57, -2.05],
        [0.54, 0.57, -2.05],
      ],
      0xfff6d6,
      105,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  [-0.56, 0.56].forEach((x) => {
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x, 0.6, 2.01);
    bodyTilt.add(tail);
  });

  const plateTex = createLicensePlateTexture('I', isPlayer ? 'MI 65 GTA' : 'ALFA 65', false);
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.42 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.44, 0.12);
  geometries.push(plateGeo);
  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, 0.54, 2.03);
  bodyTilt.add(plateRear);

  // Single vintage chrome exhaust + backfire flame
  const pipeGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.24, 12);
  const flameGeo = new THREE.ConeGeometry(0.075, 0.45, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff8811,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);
  const pipe = new THREE.Mesh(pipeGeo, chromeMat);
  pipe.rotation.x = Math.PI / 2;
  pipe.position.set(-0.48, 0.25, 2.02);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.rotation.x = Math.PI / 2;
  flame.position.set(-0.48, 0.25, 2.28);
  flame.visible = false;
  bodyTilt.add(pipe, flame);
  const exhaustFlames = [flame];

  // Optional rear wing (hidden on stock Stradale)
  const wingGroup = new THREE.Group();
  wingGroup.position.set(0, 0.85, 1.85);
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.24), matteBlackMat);
  const wingPostL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.12), matteBlackMat);
  wingPostL.position.set(-0.45, 0.08, 0);
  const wingPostR = wingPostL.clone();
  wingPostR.position.x = 0.45;
  wingBlade.position.set(0, 0.17, 0.02);
  geometries.push(wingBlade.geometry, wingPostL.geometry);
  wingGroup.add(wingBlade, wingPostL, wingPostR);
  wingGroup.visible = false;
  bodyTilt.add(wingGroup);

  // Classic Nardi wood-rim cockpit
  const dashGeo = new THREE.BoxGeometry(1.26, 0.22, 0.32);
  const seatBackGeo = new THREE.BoxGeometry(0.38, 0.48, 0.11);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.28, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.78, -0.5);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.32, 0.86, -0.335);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.32, 0.74, 0.2);
  seatL.rotation.x = 0.18;
  const seatR = seatL.clone();
  seatR.position.x = 0.32;

  const steeringWheel = buildSteeringWheel(0.155, woodMat, chromeMat, abarthBadgeMatPlaceholder(), geometries);
  function abarthBadgeMatPlaceholder() {
    return bodyPaint;
  }
  steeringWheel.position.set(-0.32, 0.88, -0.26);
  steeringWheel.rotation.x = -0.26;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Campagnolo 5-spoke classic alloys
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.86, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.86 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.325, 0.325, 0.22, 26),
    tireShoulder: new THREE.TorusGeometry(0.28, 0.05, 10, 26),
    rimBarrel: new THREE.CylinderGeometry(0.2, 0.2, 0.2, 20),
    rimLip: new THREE.TorusGeometry(0.195, 0.016, 8, 22),
    spoke: new THREE.BoxGeometry(0.026, 0.18, 0.052),
    hub: new THREE.CylinderGeometry(0.052, 0.052, 0.036, 14),
    rotor: new THREE.CylinderGeometry(0.145, 0.145, 0.035, 18),
    caliper: new THREE.BoxGeometry(0.055, 0.09, 0.065),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.78, 0.325, -1.24],
    [0.78, 0.325, -1.24],
    [-0.78, 0.325, 1.24],
    [0.78, 0.325, 1.24],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.325,
        width: 0.225,
        rimRadius: 0.2,
        spokeCount: 5,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: chromeMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.1 : 0.35;
    headlights.forEach((s) => {
      s.intensity = on ? 42 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: bodyPaint,
    tireMat,
    rearWingGroup: wingGroup,
    seatPos: { y: 0.63, z: 0.08 },
    seatX: 0.32,
    sideSpan: 3.15,
    bumperSpan: 1.5,
    baseClearcoat: 0.72,
    baseRoughness: 0.25,
    baseTireHex: 0x1b1d22,
    springHex: 0x16a34a,
    bodyHalfWidth: 0.79,
    sideMaxX: 0.83,
    frontZ: -2.05,
    rearZ: 2.04,
    hoodY: 0.78,
    hoodZ: -1.36,
    roofY: 1.27,
    windshieldSpec: { y: 1.04, z: -0.64, rotX: -0.74, w: 1.2, h: 0.6 },
    frontParts: [frontGrille, frontSlat, scudetto, ovFL, ovFR],
    rearParts: [plateRear],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: bodyPaint,
    rimMat,
    factoryPaintHex: isPlayer ? 0xb91c1c : 0x1e3a8a,
    factoryRimHex: 0xcbd5e1,
    rearWingGroup: wingGroup,
    wingPivotY: 0.85,
    wingPivotZ: 1.85,
    wingMode: 'alfa',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 1.03, -0.78],
      cockpit: [-0.32, 1.08, 0.02],
      bumper: [0, 0.46, -2.08],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createMcLarenSennaModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x4b5563 : 0x1e293b,
    roughness: 0.24,
    metalness: 0.35,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.68,
  });
  const papayaMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.34,
    metalness: 0.14,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    roughness: 0.46,
    metalness: 0.28,
    envMapIntensity: 0.55,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    roughness: 0.26,
    metalness: 0.85,
    envMapIntensity: 0.65,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a131c,
    roughness: 0.05,
    metalness: 0.12,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xeff6ff,
    emissive: 0xbae6fd,
    emissiveIntensity: 1.75,
    roughness: 0.1,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xd6c7b2,
    roughness: 0.24,
    metalness: 0.9,
  });
  materials.push(
    bodyPaint,
    papayaMat,
    carbonMat,
    rimMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    titaniumMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.64,
  });
  materials.push(contactShadowMat);
  const contactGeo = new THREE.PlaneGeometry(2.65, 5.05);
  geometries.push(contactGeo);
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  // 1. Ultra-low Senna wedge monocoque + sculpted rear deck
  const lowerHullGeo = createProfileExtrudeGeometry(
    [
      [-2.26, 0.2],
      [-2.32, 0.36],
      [-2.06, 0.62],
      [-1.08, 0.74],
      [1.24, 0.84],
      [2.18, 0.8],
      [2.26, 0.56],
      [2.16, 0.22],
      [-1.92, 0.18],
    ],
    1.88,
    0.04,
    0.05
  );
  const teardropCabinGeo = createProfileExtrudeGeometry(
    [
      [-0.98, 0.72],
      [-0.4, 1.15],
      [0.42, 1.16],
      [1.22, 0.82],
      [1.22, 0.76],
      [-0.98, 0.72],
    ],
    1.36,
    0.04,
    0.05
  );
  geometries.push(lowerHullGeo, teardropCabinGeo);

  const lowerHull = new THREE.Mesh(lowerHullGeo, bodyPaint);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  const cabin = new THREE.Mesh(teardropCabinGeo, carbonMat);
  cabin.castShadow = true;
  bodyTilt.add(lowerHull, cabin);

  // Signature McLaren Senna Transparent Lower Door Glass Cutouts (exposing crash dummies inside!)
  const doorGlassGeo = new THREE.PlaneGeometry(1.12, 0.34);
  const doorFrameGeo = new THREE.BoxGeometry(0.05, 0.38, 1.18);
  geometries.push(doorGlassGeo, doorFrameGeo);
  [-0.945, 0.945].forEach((x) => {
    const dGlass = new THREE.Mesh(doorGlassGeo, glassMat);
    dGlass.position.set(x, 0.52, -0.02);
    dGlass.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
    const dFrame = new THREE.Mesh(doorFrameGeo, carbonMat);
    dFrame.position.set(x * 0.97, 0.35, -0.02);
    bodyTilt.add(dGlass, dFrame);
  });

  // Carbon front splitter with Papaya Orange aero blades + side skirts + huge rear diffuser
  const splitterGeo = new THREE.BoxGeometry(1.98, 0.04, 0.58);
  const splitterTipGeo = new THREE.BoxGeometry(0.18, 0.09, 0.44);
  const sideBladeGeo = new THREE.BoxGeometry(0.12, 0.06, 2.05);
  const fenderLouverGeo = new THREE.BoxGeometry(0.32, 0.045, 0.42);
  const roofSnorkelGeo = new THREE.BoxGeometry(0.32, 0.12, 0.62);
  const diffuserGeo = new THREE.BoxGeometry(1.78, 0.24, 0.36);
  const finGeo = new THREE.BoxGeometry(0.03, 0.26, 0.38);
  geometries.push(
    splitterGeo,
    splitterTipGeo,
    sideBladeGeo,
    fenderLouverGeo,
    roofSnorkelGeo,
    diffuserGeo,
    finGeo
  );

  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.16, -2.14);
  const tipL = new THREE.Mesh(splitterTipGeo, papayaMat);
  tipL.position.set(-0.96, 0.22, -2.08);
  const tipR = tipL.clone();
  tipR.position.x = 0.96;
  const skirtL = new THREE.Mesh(sideBladeGeo, papayaMat);
  skirtL.position.set(-0.96, 0.2, 0.02);
  const skirtR = skirtL.clone();
  skirtR.position.x = 0.96;
  const snorkel = new THREE.Mesh(roofSnorkelGeo, carbonMat);
  snorkel.position.set(0, 1.2, 0.12);
  const diffuser = new THREE.Mesh(diffuserGeo, carbonMat);
  diffuser.position.set(0, 0.24, 2.16);
  bodyTilt.add(splitter, tipL, tipR, skirtL, skirtR, snorkel, diffuser);

  [-0.58, -0.2, 0.2, 0.58].forEach((x) => {
    const fin = new THREE.Mesh(finGeo, papayaMat);
    fin.position.set(x, 0.24, 2.24);
    bodyTilt.add(fin);
  });

  [-0.78, 0.78].forEach((x) => {
    const louver = new THREE.Mesh(fenderLouverGeo, carbonMat);
    louver.position.set(x, 0.72, -1.46);
    louver.rotation.x = 0.16;
    bodyTilt.add(louver);
  });

  // Canopy Glass + Side Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.18, 0.78);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.82, 0.78],
      [-0.36, 1.1],
      [0.38, 1.1],
      [0.98, 0.84],
    ],
    1.4,
    0.008,
    0.01
  );
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 0.95, -0.74);
  windshield.rotation.x = -1.04;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, sideWins);

  // LED Blade Headlights & Ultra-Slim Rear Light Bars
  const hlGeo = new THREE.BoxGeometry(0.42, 0.055, 0.12);
  const tailGeo = new THREE.BoxGeometry(0.54, 0.04, 0.06);
  geometries.push(hlGeo, tailGeo);
  [-0.7, 0.7].forEach((x) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(x, 0.52, -2.14);
    hl.rotation.y = x < 0 ? 0.22 : -0.22;
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x * 0.9, 0.72, 2.22);
    bodyTilt.add(hl, tail);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.7, 0.52, -2.2],
        [0.7, 0.52, -2.2],
      ],
      0xe0f2fe,
      135,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Triple Center Exhaust + Twin Flame Cones
  const pipeGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.2, 14);
  const flameGeo = new THREE.ConeGeometry(0.095, 0.65, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.12, 0, 0.12].forEach((px, idx) => {
    const p = new THREE.Mesh(pipeGeo, titaniumMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, 0.74, 2.24);
    bodyTilt.add(p);
    if (idx !== 1) {
      const fl = new THREE.Mesh(flameGeo, flameMat);
      fl.rotation.x = Math.PI / 2;
      fl.position.set(px, 0.74, 2.62);
      fl.visible = false;
      bodyTilt.add(fl);
      exhaustFlames.push(fl);
    }
  });

  // Giant Top-Mounted Swan-Neck Carbon Rear Wing (signature McLaren Senna aero!)
  const sennaWingGroup = new THREE.Group();
  sennaWingGroup.position.set(0, 0.86, 2.02);
  const swanPylonGeo = createProfileExtrudeGeometry(
    [
      [-0.22, 0.0],
      [-0.1, 0.52],
      [0.2, 0.6],
      [0.24, 0.48],
      [-0.02, 0.0],
    ],
    0.045,
    0.005,
    0.006
  );
  const mainFoilGeo = new THREE.BoxGeometry(1.94, 0.05, 0.44);
  const endplateGeo = createProfileExtrudeGeometry(
    [
      [-0.26, 0.24],
      [-0.24, 0.64],
      [0.34, 0.66],
      [0.36, 0.22],
    ],
    0.036,
    0.004,
    0.005
  );
  const papayaTipGeo = new THREE.BoxGeometry(0.042, 0.06, 0.52);
  geometries.push(swanPylonGeo, mainFoilGeo, endplateGeo, papayaTipGeo);

  [-0.42, 0.42].forEach((x) => {
    const pylon = new THREE.Mesh(swanPylonGeo, carbonMat);
    pylon.position.set(x, 0, -0.05);
    pylon.castShadow = true;
    sennaWingGroup.add(pylon);
  });
  [-0.98, 0.98].forEach((x) => {
    const ep = new THREE.Mesh(endplateGeo, carbonMat);
    ep.position.set(x, 0, 0.05);
    ep.castShadow = true;
    const tip = new THREE.Mesh(papayaTipGeo, papayaMat);
    tip.position.set(x, 0.63, 0.08);
    sennaWingGroup.add(ep, tip);
  });
  const mainFoil = new THREE.Mesh(mainFoilGeo, carbonMat);
  mainFoil.position.set(0, 0.52, 0.08);
  mainFoil.rotation.x = 0.2;
  mainFoil.castShadow = true;
  sennaWingGroup.add(mainFoil);
  bodyTilt.add(sennaWingGroup);

  // Carbon F1 Cockpit + Orange Crash Dummies
  const dashGeo = new THREE.BoxGeometry(1.3, 0.2, 0.32);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.52, 0.09);
  const gaugeTex = createGaugeClusterTexture('vw');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.28, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, carbonMat);
  dash.position.set(0, 0.68, -0.62);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.77, -0.45);
  const seatL = new THREE.Mesh(seatBackGeo, papayaMat);
  seatL.position.set(-0.34, 0.66, 0.14);
  seatL.rotation.x = 0.22;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;

  const steeringWheel = buildSteeringWheel(0.145, carbonMat, carbonMat, papayaMat, geometries);
  steeringWheel.position.set(-0.34, 0.78, -0.34);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Ultra-wide forged hypercar wheels + orange carbon-ceramic brake calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.84, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.7 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.345, 0.345, 0.295, 28),
    tireShoulder: new THREE.TorusGeometry(0.295, 0.055, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.24, 0.24, 0.27, 22),
    rimLip: new THREE.TorusGeometry(0.235, 0.015, 8, 24),
    spoke: new THREE.BoxGeometry(0.018, 0.22, 0.026),
    hub: new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14),
    rotor: new THREE.CylinderGeometry(0.19, 0.19, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.135, 0.085),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.92, 0.345, -1.42],
    [0.92, 0.345, -1.42],
    [-0.94, 0.345, 1.42],
    [0.94, 0.345, 1.42],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.345,
        width: 0.295,
        rimRadius: 0.24,
        spokeCount: 10,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: papayaMat,
        isLeft: x < 0,
      },
      wheelGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.2 : 0.35;
    headlights.forEach((s) => {
      s.intensity = on ? 50 : 0;
    });
    beamMeshes.forEach((b) => {
      b.visible = on;
    });
  };

  const suspensionRig = attachSuspensionAndDirtSystem({
    root,
    bodyTilt,
    wheelPivots,
    wheelBaseYs: wheelCoords.map((c) => c[1]),
    wheelCoords,
    paintMat: bodyPaint,
    tireMat,
    rearWingGroup: sennaWingGroup,
    seatPos: { y: 0.54, z: 0.02 },
    seatX: 0.34,
    sideSpan: 3.7,
    bumperSpan: 1.78,
    baseClearcoat: 0.72,
    baseRoughness: 0.24,
    baseTireHex: 0x181a1e,
    springHex: 0xf97316,
    bodyHalfWidth: 0.94,
    sideMaxX: 0.98,
    frontZ: -2.33,
    rearZ: 2.28,
    hoodY: 0.66,
    hoodZ: -1.52,
    roofY: 1.18,
    windshieldSpec: { y: 0.95, z: -0.74, rotX: -1.04, w: 1.18, h: 0.76 },
    frontParts: [splitter, tipL, tipR],
    rearParts: [diffuser],
    materials,
    geometries,
    textures,
  });

  const applyTuning = attachTuningEffects({
    root,
    bodyTilt,
    wheelPivots,
    paintMat: bodyPaint,
    rimMat,
    factoryPaintHex: isPlayer ? 0x4b5563 : 0x1e293b,
    factoryRimHex: 0x1e222a,
    rearWingGroup: sennaWingGroup,
    wingPivotY: 0.86,
    wingPivotZ: 2.02,
    wingMode: 'senna',
    shadowTex,
    suspensionRig,
    materials,
    geometries,
  });

  return {
    root,
    bodyTilt,
    wheelPivots,
    wheelSpins,
    steeringWheel,
    brakeLightMat,
    headlightMat,
    exhaustFlames,
    headlights,
    camAnchors: {
      hood: [0, 0.96, -0.95],
      cockpit: [-0.34, 0.99, -0.05],
      bumper: [0, 0.4, -2.35],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    applyDamage: suspensionRig.applyDamage,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createCarModel(carId: CarId, variant: 'player' | 'ai' = 'player'): CarModelRig {
  if (carId === 'passat') return createPassatB5Model(variant);
  if (carId === 'silvia') return createSilviaS15Model(variant);
  if (carId === 'subaru') return createSubaruImpreza1998Model(variant);
  if (carId === 'abarth') return createAbarth595Model(variant);
  if (carId === 'alfa') return createAlfaGiuliaGTAModel(variant);
  if (carId === 'senna') return createMcLarenSennaModel(variant);
  return createQuattroS1Model(variant);
}

