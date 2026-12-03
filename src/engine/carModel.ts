import * as THREE from 'three';
import type { CarId, CarTuning, UnderglowColor } from '../types/racing';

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
  updateCabinMotion: (gLat?: number, gLong?: number) => void;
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

function createFormula1TireTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle slick contact sheen band + Pirelli Soft red shoulder ring stripes
  ctx.fillStyle = '#1c1f26';
  ctx.fillRect(36, 0, 184, 256);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(10, 0, 16, 256);
  ctx.fillRect(230, 0, 16, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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
  updateCabinMotion: (gLat?: number, gLong?: number) => void;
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
  sideMaxX?: number;
  sideSpan?: number;
  bumperSpan?: number;
  seatX?: number;
  singleSeater?: boolean;
  dummyScale?: number;
  strutSpan?: number;
  frontZ: number;
  rearZ: number;
  hoodY: number;
  hoodZ: number;
  roofY?: number;
  windshieldSpec?: { y: number; z: number; rotX: number; w: number; h: number };
  frontParts?: THREE.Object3D[];
  hoodParts?: THREE.Object3D[];
  rearParts?: THREE.Object3D[];
  materials: THREE.Material[];
  geometries: THREE.BufferGeometry[];
  textures: THREE.Texture[];
}): SuspensionAndDirtRig {
  let baseDropY = 0;
  let baseCamber = 0;
  const sideLen = opts.sideSpan ?? 3.45;
  const bumperLen = opts.bumperSpan ?? 1.66;
  const seatOffsetX = opts.seatX ?? 0.34;
  const dummyScale = opts.dummyScale ?? 1.0;
  const strutBaseSpan = opts.strutSpan ?? 0.34;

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
  const strutBaseY = opts.wheelBaseYs[0] + strutBaseSpan * 0.52;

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

  const splashMidY = opts.hoodY > 1.0 ? opts.hoodY - 0.55 : 0.42;
  const sideL = new THREE.Mesh(sideSplashGeo, dirtMat);
  sideL.position.set(-opts.bodyHalfWidth - 0.015, splashMidY, 0.02);
  sideL.rotation.y = -Math.PI / 2;

  const sideR = new THREE.Mesh(sideSplashGeo, dirtMat);
  sideR.position.set(opts.bodyHalfWidth + 0.015, splashMidY, 0.02);
  sideR.rotation.y = Math.PI / 2;

  const rearSplash = new THREE.Mesh(bumperSplashGeo, dirtMat);
  rearSplash.position.set(0, splashMidY, opts.rearZ - 0.05);

  const frontSplash = new THREE.Mesh(bumperSplashGeo, dirtMat);
  frontSplash.position.set(0, splashMidY - 0.03, opts.frontZ + 0.05);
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
  driverDummy.root.position.set(opts.singleSeater ? 0 : -seatOffsetX, opts.seatPos.y, opts.seatPos.z);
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
  if (opts.singleSeater) {
    opts.bodyTilt.add(driverDummy.root);
  } else {
    opts.bodyTilt.add(driverDummy.root, passengerDummy.root);
  }

  return {
    setBaseDropY: (dropY: number) => {
      baseDropY = dropY;
      opts.bodyTilt.position.y = baseDropY;
    },
    setBaseCamber: (camber: number) => {
      baseCamber = camber;
      opts.wheelPivots.forEach((p, idx) => {
        const isLeft = idx === 0 || idx === 2;
        p.rotation.z = isLeft ? baseCamber : -baseCamber;
      });
    },
    updateSuspension: (compressions, pitchTilt, rollTilt, bounceY) => {
      opts.bodyTilt.position.y = baseDropY + bounceY;
      opts.bodyTilt.rotation.x = pitchTilt;
      opts.bodyTilt.rotation.z = rollTilt;

      for (let i = 0; i < 4; i++) {
        const comp = compressions[i];
        const hubY = opts.wheelBaseYs[i] + comp;
        opts.wheelPivots[i].position.y = hubY;

        // Stretch/compress visible coilover spring & piston between wheel hub and body mount
        const bodyMountY = opts.wheelBaseYs[i] + strutBaseSpan + baseDropY + bounceY;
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
      opts.paintMat.clearcoat = THREE.MathUtils.lerp(opts.baseClearcoat, 0.08, d);
      opts.paintMat.roughness = THREE.MathUtils.lerp(opts.baseRoughness, 0.86, d);
      opts.tireMat.color.copy(cleanTireColor).lerp(muddyTireColor, d * 0.85);
    },
    updateCabinMotion: (gLat = 0, gLong = 0) => {
      const swayZ = THREE.MathUtils.clamp(-gLat * 0.12, -0.22, 0.22);
      const swayX = THREE.MathUtils.clamp(0.12 - gLong * 0.1, -0.15, 0.32);
      driverDummy.torsoPivot.rotation.x = swayX;
      driverDummy.torsoPivot.rotation.z = swayZ;
      passengerDummy.torsoPivot.rotation.x = swayX;
      passengerDummy.torsoPivot.rotation.z = swayZ;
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
  wingMode: CarId;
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
  const glowGeo = new THREE.PlaneGeometry(
    opts.wingMode === 'monster' || opts.wingMode === 'raptor' || opts.wingMode === 'g63_4x4' ? 2.9 : 2.35,
    opts.wingMode === 'monster' || opts.wingMode === 'raptor' || opts.wingMode === 'g63_4x4' ? 5.25 : 4.45
  );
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
    if (
      opts.wingMode === 'passat' ||
      opts.wingMode === 'abarth' ||
      opts.wingMode === 'alfa' ||
      opts.wingMode === 'raptor' ||
      opts.wingMode === 'charger_drag' ||
      opts.wingMode === 'rs6' ||
      opts.wingMode === 'g63_4x4' ||
      opts.wingMode === 'niva_rally' ||
      opts.wingMode === 'trackhawk'
    ) {
      opts.rearWingGroup.visible = tuning.spoilerSize !== 'stock';
      const s = tuning.spoilerSize === 'huge' ? 1.16 : 0.88;
      opts.rearWingGroup.scale.set(s, s, s);
    } else {
      opts.rearWingGroup.visible = true;
      const s =
        tuning.spoilerSize === 'huge'
          ? opts.wingMode === 'f1' || opts.wingMode === 'monster' || opts.wingMode === 'hyper2000'
            ? 1.12
            : 1.18
          : tuning.spoilerSize === 'gt'
            ? 1.04
            : opts.wingMode === 'f1'
              ? 0.94
              : 1.0;
      opts.rearWingGroup.scale.set(s, s, s);
    }

    // Stance ride height + camber (includes Terenowe +90mm Off-Road lift)
    const isTallTruck =
      opts.wingMode === 'monster' ||
      opts.wingMode === 'dakar' ||
      opts.wingMode === 'raptor' ||
      opts.wingMode === 'g63_4x4' ||
      opts.wingMode === 'niva_rally';
    const liftY = isTallTruck
      ? 0.095
      : opts.wingMode === 'f1'
        ? 0.04
        : 0.085;
    const maxDrop =
      opts.wingMode === 'monster' || opts.wingMode === 'raptor' || opts.wingMode === 'g63_4x4'
        ? -0.04
        : -0.068;
    const sportDrop =
      opts.wingMode === 'monster' || opts.wingMode === 'raptor' || opts.wingMode === 'g63_4x4'
        ? -0.02
        : -0.034;
    const dropY =
      tuning.stance === 'offroad'
        ? liftY
        : tuning.stance === 'low'
          ? maxDrop
          : tuning.stance === 'sport'
            ? sportDrop
            : 0;
    opts.suspensionRig.setBaseDropY(dropY);
    const camber = tuning.stance === 'low' ? 0.048 : tuning.stance === 'sport' ? 0.022 : 0;
    opts.suspensionRig.setBaseCamber(camber);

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
    updateCabinMotion: suspensionRig.updateCabinMotion,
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
    updateCabinMotion: suspensionRig.updateCabinMotion,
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
    updateCabinMotion: suspensionRig.updateCabinMotion,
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
    updateCabinMotion: suspensionRig.updateCabinMotion,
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
    updateCabinMotion: suspensionRig.updateCabinMotion,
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
    updateCabinMotion: suspensionRig.updateCabinMotion,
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
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createFormula1Model(variant: 'player' | 'ai'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowGeo = new THREE.PlaneGeometry(2.35, 5.25);
  materials.push(shadowMat);
  geometries.push(shadowGeo);
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xdc1f26 : 0x1d4ed8,
    roughness: 0.24,
    metalness: 0.38,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.52,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.44,
    metalness: 0.34,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xfacc15 : 0x38bdf8,
    roughness: 0.32,
    metalness: 0.25,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.28,
    metalness: 0.85,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x181b22,
    roughness: 0.3,
    metalness: 0.72,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x550000,
    emissive: 0x1a0000,
    emissiveIntensity: 0.4,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.5,
  });
  materials.push(
    bodyPaint,
    carbonMat,
    accentMat,
    titaniumMat,
    rimMat,
    brakeLightMat,
    headlightMat
  );

  // Venturi Ground-Effect Carbon Floor & Bargeboard Skirts
  const floorGeo = new THREE.BoxGeometry(1.76, 0.045, 4.18);
  const floorSideGeo = new THREE.BoxGeometry(0.1, 0.12, 2.35);
  const rearDiffuserGeo = new THREE.BoxGeometry(1.18, 0.16, 0.46);
  geometries.push(floorGeo, floorSideGeo, rearDiffuserGeo);

  const floor = new THREE.Mesh(floorGeo, carbonMat);
  floor.position.set(0, 0.11, 0.16);
  floor.castShadow = true;
  bodyTilt.add(floor);

  [-0.86, 0.86].forEach((sx) => {
    const skirt = new THREE.Mesh(floorSideGeo, carbonMat);
    skirt.position.set(sx, 0.16, 0.2);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 2.36), accentMat);
    geometries.push(stripe.geometry);
    stripe.position.set(sx + (sx < 0 ? -0.04 : 0.04), 0.18, 0.2);
    bodyTilt.add(skirt, stripe);
  });

  const diffuser = new THREE.Mesh(rearDiffuserGeo, carbonMat);
  diffuser.position.set(0, 0.19, 2.15);
  diffuser.rotation.x = -0.22;
  bodyTilt.add(diffuser);

  // Sculpted Monocoque Tub + Tapered F1 Nosecone
  const monocoqueGeo = createProfileExtrudeGeometry(
    [
      [-2.36, 0.19],
      [-1.72, 0.34],
      [-0.86, 0.56],
      [-0.45, 0.59],
      [0.36, 0.62],
      [0.64, 0.88],
      [1.36, 0.74],
      [2.02, 0.46],
      [2.05, 0.16],
      [-1.6, 0.15],
    ],
    0.58,
    0.045,
    0.055
  );
  geometries.push(monocoqueGeo);
  const monocoque = new THREE.Mesh(monocoqueGeo, bodyPaint);
  monocoque.castShadow = true;
  monocoque.receiveShadow = true;
  bodyTilt.add(monocoque);

  // Sidepods with undercut inlets & shark-fin engine cover
  const sidepodGeo = createProfileExtrudeGeometry(
    [
      [-0.46, 0.24],
      [-0.36, 0.54],
      [0.36, 0.55],
      [1.26, 0.38],
      [1.56, 0.22],
      [-0.34, 0.17],
    ],
    0.44,
    0.04,
    0.05
  );
  const intakeGeo = new THREE.BoxGeometry(0.34, 0.2, 0.12);
  const sharkFinGeo = createProfileExtrudeGeometry(
    [
      [0.64, 0.85],
      [1.24, 0.79],
      [1.76, 0.54],
      [1.76, 0.44],
      [0.64, 0.64],
    ],
    0.036,
    0.005,
    0.006
  );
  const airboxScoopGeo = new THREE.BoxGeometry(0.24, 0.22, 0.36);
  const tCamGeo = new THREE.BoxGeometry(0.46, 0.038, 0.1);
  geometries.push(sidepodGeo, intakeGeo, sharkFinGeo, airboxScoopGeo, tCamGeo);

  [-0.5, 0.5].forEach((sx) => {
    const pod = new THREE.Mesh(sidepodGeo, bodyPaint);
    pod.position.set(sx, 0, 0.08);
    pod.castShadow = true;
    const intake = new THREE.Mesh(intakeGeo, carbonMat);
    intake.position.set(sx, 0.41, -0.35);
    bodyTilt.add(pod, intake);
  });

  const sharkFin = new THREE.Mesh(sharkFinGeo, bodyPaint);
  const airbox = new THREE.Mesh(airboxScoopGeo, carbonMat);
  airbox.position.set(0, 0.8, 0.54);
  const tCamStem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.07), carbonMat);
  geometries.push(tCamStem.geometry);
  tCamStem.position.set(0, 0.96, 0.56);
  const tCamBar = new THREE.Mesh(tCamGeo, accentMat);
  tCamBar.position.set(0, 1.03, 0.56);
  bodyTilt.add(sharkFin, airbox, tCamStem, tCamBar);

  // Titanium Halo Cockpit Safety Hoop
  const haloRingGeo = new THREE.TorusGeometry(0.32, 0.032, 10, 22, Math.PI * 1.12);
  const haloPillarGeo = new THREE.CylinderGeometry(0.025, 0.03, 0.44, 10);
  geometries.push(haloRingGeo, haloPillarGeo);
  const haloRing = new THREE.Mesh(haloRingGeo, carbonMat);
  haloRing.rotation.x = Math.PI / 2 - 0.08;
  haloRing.rotation.z = -0.18;
  haloRing.position.set(0, 0.72, -0.02);
  const haloPillar = new THREE.Mesh(haloPillarGeo, carbonMat);
  haloPillar.position.set(0, 0.62, -0.38);
  haloPillar.rotation.x = 0.72;
  bodyTilt.add(haloRing, haloPillar);

  // Multi-element Front Wing + Endplates
  const frontWingGroup = new THREE.Group();
  const fwMainGeo = new THREE.BoxGeometry(1.98, 0.034, 0.38);
  const fwFlapGeo = new THREE.BoxGeometry(1.88, 0.028, 0.18);
  const fwEndplateGeo = new THREE.BoxGeometry(0.04, 0.24, 0.46);
  const fwAccentGeo = new THREE.BoxGeometry(1.94, 0.018, 0.08);
  geometries.push(fwMainGeo, fwFlapGeo, fwEndplateGeo, fwAccentGeo);

  const fwMain = new THREE.Mesh(fwMainGeo, carbonMat);
  fwMain.position.set(0, 0.14, -2.28);
  fwMain.castShadow = true;
  const fwFlap = new THREE.Mesh(fwFlapGeo, bodyPaint);
  fwFlap.position.set(0, 0.19, -2.14);
  fwFlap.rotation.x = -0.26;
  const fwStripe = new THREE.Mesh(fwAccentGeo, accentMat);
  fwStripe.position.set(0, 0.16, -2.43);
  frontWingGroup.add(fwMain, fwFlap, fwStripe);

  const lampGeo = new THREE.BoxGeometry(0.055, 0.045, 0.14);
  geometries.push(lampGeo);
  [-0.98, 0.98].forEach((ex) => {
    const ep = new THREE.Mesh(fwEndplateGeo, bodyPaint);
    ep.position.set(ex, 0.22, -2.24);
    const led = new THREE.Mesh(lampGeo, headlightMat);
    led.position.set(ex, 0.24, -2.42);
    frontWingGroup.add(ep, led);
  });
  bodyTilt.add(frontWingGroup);

  // Nose #1 Racing Number Badge
  const numTex = createNumberPlateTexture('1');
  textures.push(numTex);
  const numMat = new THREE.MeshStandardMaterial({ map: numTex, roughness: 0.4 });
  materials.push(numMat);
  const numGeo = new THREE.PlaneGeometry(0.32, 0.32);
  geometries.push(numGeo);
  const noseBadge = new THREE.Mesh(numGeo, numMat);
  noseBadge.position.set(0, 0.46, -1.32);
  noseBadge.rotation.x = -1.26;
  bodyTilt.add(noseBadge);

  // Dual-Plane Carbon Rear DRS Wing + FIA Rain Brake Light
  const f1WingGroup = new THREE.Group();
  f1WingGroup.position.set(0, 0.66, 2.08);
  const wingPylonGeo = new THREE.BoxGeometry(0.045, 0.38, 0.24);
  const wingMainGeo = new THREE.BoxGeometry(1.48, 0.04, 0.28);
  const wingDrsGeo = new THREE.BoxGeometry(1.44, 0.034, 0.16);
  const wingEndGeo = new THREE.BoxGeometry(0.036, 0.36, 0.46);
  geometries.push(wingPylonGeo, wingMainGeo, wingDrsGeo, wingEndGeo);

  const pylon = new THREE.Mesh(wingPylonGeo, carbonMat);
  pylon.position.set(0, 0.05, 0);
  const mainPlane = new THREE.Mesh(wingMainGeo, carbonMat);
  mainPlane.position.set(0, 0.24, 0.02);
  mainPlane.rotation.x = 0.14;
  mainPlane.castShadow = true;
  const drsFlap = new THREE.Mesh(wingDrsGeo, bodyPaint);
  drsFlap.position.set(0, 0.33, 0.14);
  drsFlap.rotation.x = 0.36;
  drsFlap.castShadow = true;
  f1WingGroup.add(pylon, mainPlane, drsFlap);

  [-0.74, 0.74].forEach((wx) => {
    const ep = new THREE.Mesh(wingEndGeo, bodyPaint);
    ep.position.set(wx, 0.18, 0.04);
    ep.castShadow = true;
    f1WingGroup.add(ep);
  });
  bodyTilt.add(f1WingGroup);

  // Central FIA Rain/Brake LED + Single Exhaust Tailpipe & Flame
  const rainLightGeo = new THREE.BoxGeometry(0.08, 0.14, 0.05);
  const pipeGeo = new THREE.CylinderGeometry(0.068, 0.074, 0.26, 14);
  const flameGeo = new THREE.ConeGeometry(0.095, 0.56, 12);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
  });
  materials.push(flameMat);
  geometries.push(rainLightGeo, pipeGeo, flameGeo);

  const rainLight = new THREE.Mesh(rainLightGeo, brakeLightMat);
  rainLight.position.set(0, 0.3, 2.34);
  const exhaustPipe = new THREE.Mesh(pipeGeo, titaniumMat);
  exhaustPipe.rotation.x = Math.PI / 2;
  exhaustPipe.position.set(0, 0.42, 2.08);
  const exhaustFlame = new THREE.Mesh(flameGeo, flameMat);
  exhaustFlame.rotation.x = Math.PI / 2;
  exhaustFlame.position.set(0, 0.42, 2.48);
  exhaustFlame.visible = false;
  bodyTilt.add(rainLight, exhaustPipe, exhaustFlame);

  // Centered Single-Seater Steering Yoke + Digital Dash
  const dashGeo = new THREE.BoxGeometry(0.3, 0.09, 0.05);
  const yokeGeo = new THREE.BoxGeometry(0.28, 0.14, 0.032);
  geometries.push(dashGeo, yokeGeo);
  const steeringWheel = new THREE.Group();
  const yokeBody = new THREE.Mesh(yokeGeo, carbonMat);
  const yokeScreen = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.038), accentMat);
  geometries.push(yokeScreen.geometry);
  steeringWheel.add(yokeBody, yokeScreen);
  steeringWheel.position.set(0, 0.52, -0.34);
  steeringWheel.rotation.x = -0.18;
  bodyTilt.add(steeringWheel);

  // Headlight beams from front wing pylons
  const { beamMeshes, spotLights: headlights } = createHeadlightBeams(
    [
      [-0.82, 0.28, -2.35],
      [0.82, 0.28, -2.35],
    ],
    0xe0f2fe,
    78,
    materials,
    geometries
  );
  headlights.forEach((s) => bodyTilt.add(s, s.target));
  beamMeshes.forEach((b) => bodyTilt.add(b));

  // Exposed Carbon Double-Wishbone Suspension Arms & Pushrods
  const armGeoFront = new THREE.BoxGeometry(0.56, 0.022, 0.055);
  const armGeoRear = new THREE.BoxGeometry(0.52, 0.022, 0.06);
  const pushrodGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.6, 8);
  geometries.push(armGeoFront, armGeoRear, pushrodGeo);

  [
    { x: -0.54, z: -1.52, isRear: false },
    { x: 0.54, z: -1.52, isRear: false },
    { x: -0.56, z: 1.44, isRear: true },
    { x: 0.56, z: 1.44, isRear: true },
  ].forEach(({ x, z, isRear }) => {
    const sign = x < 0 ? -1 : 1;
    const upper = new THREE.Mesh(isRear ? armGeoRear : armGeoFront, carbonMat);
    upper.position.set(x, 0.42, z);
    const lower = new THREE.Mesh(isRear ? armGeoRear : armGeoFront, carbonMat);
    lower.position.set(x, 0.24, z);
    const pushrod = new THREE.Mesh(pushrodGeo, carbonMat);
    pushrod.position.set(x - sign * 0.05, 0.36, z + 0.06);
    pushrod.rotation.z = sign * 0.92;
    bodyTilt.add(upper, lower, pushrod);
  });

  // Wide Open-Wheel Pirelli-Style Soft Slicks
  const f1TireTex = createFormula1TireTexture();
  textures.push(f1TireTex);
  const tireMat = new THREE.MeshStandardMaterial({
    map: f1TireTex,
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.05,
  });
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.72,
  });
  materials.push(tireMat, rotorMat);

  const frontGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.34, 0.34, 0.33, 28),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.058, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.23, 0.23, 0.3, 22),
    rimLip: new THREE.TorusGeometry(0.225, 0.015, 8, 24),
    spoke: new THREE.BoxGeometry(0.018, 0.2, 0.025),
    hub: new THREE.CylinderGeometry(0.055, 0.055, 0.05, 14),
    rotor: new THREE.CylinderGeometry(0.18, 0.18, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.13, 0.08),
  };
  const rearGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.35, 0.35, 0.4, 28),
    tireShoulder: new THREE.TorusGeometry(0.295, 0.06, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.235, 0.235, 0.37, 22),
    rimLip: new THREE.TorusGeometry(0.23, 0.015, 8, 24),
    spoke: new THREE.BoxGeometry(0.018, 0.21, 0.025),
    hub: new THREE.CylinderGeometry(0.055, 0.055, 0.05, 14),
    rotor: new THREE.CylinderGeometry(0.185, 0.185, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.13, 0.08),
  };
  Object.values(frontGeoSet).forEach((g) => geometries.push(g));
  Object.values(rearGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.92, 0.34, -1.52],
    [0.92, 0.34, -1.52],
    [-0.94, 0.35, 1.44],
    [0.94, 0.35, 1.44],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z], idx) => {
    const isRear = idx >= 2;
    const built = buildDetailedWheel(
      {
        radius: isRear ? 0.35 : 0.34,
        width: isRear ? 0.4 : 0.33,
        rimRadius: isRear ? 0.235 : 0.23,
        spokeCount: 10,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: accentMat,
        isLeft: x < 0,
      },
      isRear ? rearGeoSet : frontGeoSet
    );
    built.pivot.position.set(x, y, z);
    root.add(built.pivot);
    wheelPivots.push(built.pivot);
    wheelSpins.push(built.spinGroup);
  });

  const setHeadlightsEnabled = (on: boolean) => {
    headlightMat.emissiveIntensity = on ? 2.1 : 0.4;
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
    rearWingGroup: f1WingGroup,
    seatPos: { y: 0.28, z: 0.02 },
    seatX: 0,
    singleSeater: true,
    dummyScale: 0.94,
    sideSpan: 2.3,
    bumperSpan: 0.9,
    baseClearcoat: 0.72,
    baseRoughness: 0.24,
    baseTireHex: 0xffffff,
    springHex: 0xdc2626,
    bodyHalfWidth: 0.72,
    sideMaxX: 0.74,
    frontZ: -2.25,
    rearZ: 2.12,
    hoodY: 0.46,
    hoodZ: -1.1,
    roofY: 0.92,
    windshieldSpec: { y: 0.62, z: -0.35, rotX: -1.1, w: 0.42, h: 0.24 },
    frontParts: [frontWingGroup],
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
    factoryPaintHex: isPlayer ? 0xdc1f26 : 0x1d4ed8,
    factoryRimHex: 0x181b22,
    rearWingGroup: f1WingGroup,
    wingPivotY: 0.66,
    wingPivotZ: 2.08,
    wingMode: 'f1',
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
    exhaustFlames: [exhaustFlame],
    headlights,
    camAnchors: {
      hood: [0, 0.76, -0.78],
      cockpit: [0, 1.07, 0.46],
      bumper: [0, 0.34, -2.35],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createMonsterTruckModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x1d4ed8 : 0xb91c1c,
    roughness: 0.28,
    metalness: 0.25,
    clearcoat: 0.68,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.65,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xf59e0b : 0x38bdf8,
    roughness: 0.34,
    metalness: 0.28,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.72,
    metalness: 0.36,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
    envMapIntensity: 0.85,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x14171d,
    roughness: 0.84,
    metalness: 0.08,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.44,
    metalness: 0.1,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b121c,
    roughness: 0.06,
    metalness: 0.12,
    transparent: true,
    opacity: 0.4,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.65,
    roughness: 0.12,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x1e293b : 0xe2e8f0,
    roughness: 0.26,
    metalness: 0.78,
    envMapIntensity: 0.7,
  });

  materials.push(
    bodyPaint,
    accentMat,
    chassisMat,
    chromeMat,
    matteBlackMat,
    redMat,
    glassMat,
    headlightMat,
    amberMat,
    brakeLightMat,
    rimMat
  );

  // Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(3.3, 5.4);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Heavy tubular monster truck ladder frame & solid axles with differential pumpkins
  const railGeo = new THREE.BoxGeometry(0.14, 0.2, 3.85);
  const crossGeo = new THREE.BoxGeometry(1.16, 0.14, 0.14);
  const axleGeo = new THREE.CylinderGeometry(0.085, 0.085, 2.22, 12);
  const diffGeo = new THREE.SphereGeometry(0.18, 12, 10);
  const linkGeo = new THREE.CylinderGeometry(0.036, 0.036, 1.05, 8);
  geometries.push(railGeo, crossGeo, axleGeo, diffGeo, linkGeo);

  [-0.48, 0.48].forEach((x) => {
    const rail = new THREE.Mesh(railGeo, chassisMat);
    rail.position.set(x, 0.88, -0.02);
    rail.castShadow = true;
    bodyTilt.add(rail);
  });
  [-1.4, -0.5, 0.5, 1.4].forEach((z) => {
    const cross = new THREE.Mesh(crossGeo, chassisMat);
    cross.position.set(0, 0.88, z);
    bodyTilt.add(cross);
  });
  [-1.62, 1.56].forEach((az) => {
    const axle = new THREE.Mesh(axleGeo, chassisMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.64, az);
    const diff = new THREE.Mesh(diffGeo, accentMat);
    diff.position.set(0, 0.64, az);
    root.add(axle, diff);

    [-0.5, 0.5].forEach((lx) => {
      const link = new THREE.Mesh(linkGeo, accentMat);
      link.rotation.x = az < 0 ? -1.25 : 1.25;
      link.position.set(lx, 0.76, az * 0.68);
      root.add(link);
    });
  });

  // Lifted Trophy Pickup Body
  const truckBodyGeo = createProfileExtrudeGeometry(
    [
      [-2.18, 1.02],
      [-2.14, 1.48],
      [-1.02, 1.54],
      [-0.58, 2.04],
      [0.42, 2.04],
      [0.52, 1.54],
      [2.16, 1.54],
      [2.2, 1.06],
      [1.82, 1.02],
      [1.2, 1.02],
      [-1.18, 1.02],
    ],
    1.86,
    0.05,
    0.055
  );
  const bedFloorGeo = new THREE.BoxGeometry(1.52, 0.08, 1.5);
  const fenderFlareGeo = new THREE.BoxGeometry(0.14, 0.16, 1.05);
  const sideStepGeo = new THREE.BoxGeometry(0.18, 0.06, 1.28);
  const grilleGeo = new THREE.BoxGeometry(1.36, 0.34, 0.08);
  const bullbarGeo = new THREE.BoxGeometry(1.66, 0.24, 0.14);
  const bullbarLoopGeo = new THREE.TorusGeometry(0.24, 0.032, 8, 14, Math.PI);
  const rearBumperGeo = new THREE.BoxGeometry(1.76, 0.18, 0.14);
  geometries.push(
    truckBodyGeo,
    bedFloorGeo,
    fenderFlareGeo,
    sideStepGeo,
    grilleGeo,
    bullbarGeo,
    bullbarLoopGeo,
    rearBumperGeo
  );

  const truckBody = new THREE.Mesh(truckBodyGeo, bodyPaint);
  truckBody.castShadow = true;
  truckBody.receiveShadow = true;
  const bedFloor = new THREE.Mesh(bedFloorGeo, matteBlackMat);
  bedFloor.position.set(0, 1.53, 1.32);
  bodyTilt.add(truckBody, bedFloor);

  // Flared wheel-arch cladding & side steps
  [-0.98, 0.98].forEach((x) => {
    [-1.62, 1.56].forEach((z) => {
      const flare = new THREE.Mesh(fenderFlareGeo, matteBlackMat);
      flare.position.set(x, 1.18, z);
      bodyTilt.add(flare);
    });
    const step = new THREE.Mesh(sideStepGeo, chromeMat);
    step.position.set(x * 0.98, 0.94, -0.02);
    bodyTilt.add(step);
  });

  // Racing side stripes + front grille + heavy chrome bullbar
  const stripeGeo = new THREE.BoxGeometry(0.02, 0.14, 3.9);
  geometries.push(stripeGeo);
  [-0.935, 0.935].forEach((x) => {
    const stripe = new THREE.Mesh(stripeGeo, accentMat);
    stripe.position.set(x, 1.28, 0.02);
    bodyTilt.add(stripe);
  });

  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 1.28, -2.18);
  const bullbar = new THREE.Mesh(bullbarGeo, chromeMat);
  bullbar.position.set(0, 1.05, -2.28);
  const bullbarLoop = new THREE.Mesh(bullbarLoopGeo, chromeMat);
  bullbarLoop.position.set(0, 1.16, -2.31);
  const rearBumper = new THREE.Mesh(rearBumperGeo, chromeMat);
  rearBumper.position.set(0, 1.04, 2.24);
  bodyTilt.add(grille, bullbar, bullbarLoop, rearBumper);

  // Supercharger Chrome Blower + Red Bug-Catcher Scoop on Hood
  const blowerGeo = new THREE.BoxGeometry(0.46, 0.24, 0.54);
  const scoopGeo = new THREE.BoxGeometry(0.5, 0.18, 0.42);
  const butterflyGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.04, 14);
  geometries.push(blowerGeo, scoopGeo, butterflyGeo);
  const blower = new THREE.Mesh(blowerGeo, chromeMat);
  blower.position.set(0, 1.6, -1.34);
  const scoop = new THREE.Mesh(scoopGeo, chromeMat);
  scoop.position.set(0, 1.78, -1.34);
  [-0.14, 0, 0.14].forEach((bx) => {
    const bf = new THREE.Mesh(butterflyGeo, redMat);
    bf.rotation.x = Math.PI / 2;
    bf.position.set(bx, 1.78, -1.56);
    bodyTilt.add(bf);
  });
  bodyTilt.add(blower, scoop);

  // Rollbar in Truck Bed + Roof LED Lightbar
  const rollMainGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.56, 10);
  const rollTopGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.38, 10);
  const lightbarHousingGeo = new THREE.BoxGeometry(1.22, 0.09, 0.12);
  const lightbarLensGeo = new THREE.BoxGeometry(1.14, 0.06, 0.04);
  geometries.push(rollMainGeo, rollTopGeo, lightbarHousingGeo, lightbarLensGeo);

  [-0.64, 0.64].forEach((x) => {
    const post = new THREE.Mesh(rollMainGeo, chromeMat);
    post.position.set(x, 1.78, 0.72);
    bodyTilt.add(post);
  });
  const rollTop = new THREE.Mesh(rollTopGeo, chromeMat);
  rollTop.rotation.z = Math.PI / 2;
  rollTop.position.set(0, 2.04, 0.72);
  const lightbarHousing = new THREE.Mesh(lightbarHousingGeo, matteBlackMat);
  lightbarHousing.position.set(0, 2.09, -0.46);
  const lightbarLens = new THREE.Mesh(lightbarLensGeo, headlightMat);
  lightbarLens.position.set(0, 2.09, -0.52);
  bodyTilt.add(rollTop, lightbarHousing, lightbarLens);

  // Windshield + Side Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.52, 0.62);
  const sideWinGeo = new THREE.BoxGeometry(1.88, 0.42, 0.84);
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.79, -0.8);
  windshield.rotation.x = -0.78;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  sideWins.position.set(0, 1.79, -0.08);
  bodyTilt.add(windshield, sideWins);

  // Headlights, Bullbar Amber Fogs & Tail Lamps
  const hlGeo = new THREE.BoxGeometry(0.26, 0.16, 0.06);
  const fogGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.06, 12);
  const tailGeo = new THREE.BoxGeometry(0.14, 0.34, 0.06);
  geometries.push(hlGeo, fogGeo, tailGeo);

  [-0.74, 0.74].forEach((x) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(x, 1.32, -2.19);
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x * 1.06, 1.32, 2.21);
    bodyTilt.add(hl, tail);
  });
  [-0.4, 0, 0.4].forEach((fx) => {
    const fog = new THREE.Mesh(fogGeo, amberMat);
    fog.rotation.x = Math.PI / 2;
    fog.position.set(fx, 1.24, -2.31);
    bodyTilt.add(fog);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.74, 1.32, -2.24],
        [0.74, 1.32, -2.24],
      ],
      0xfffbeb,
      125,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Twin Chrome Upright Exhaust Stacks behind Cab + Vertical Flames
  const stackGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.92, 12);
  const flameGeo = new THREE.ConeGeometry(0.11, 0.55, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff8c1a,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(stackGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.72, 0.72].forEach((sx) => {
    const stack = new THREE.Mesh(stackGeo, chromeMat);
    stack.position.set(sx, 1.78, 0.58);
    stack.rotation.x = 0.08;
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(sx, 2.48, 0.62);
    fl.visible = false;
    bodyTilt.add(stack, fl);
    exhaustFlames.push(fl);
  });

  // Rear Trophy Wing (attached on rear tailgate for GT tuning)
  const rearWingGroup = new THREE.Group();
  rearWingGroup.position.set(0, 1.58, 2.08);
  const wingFoilGeo = new THREE.BoxGeometry(1.76, 0.045, 0.3);
  const wingEndGeo = new THREE.BoxGeometry(0.04, 0.22, 0.34);
  const wingPylonGeo = new THREE.BoxGeometry(0.05, 0.28, 0.16);
  geometries.push(wingFoilGeo, wingEndGeo, wingPylonGeo);
  const wingFoil = new THREE.Mesh(wingFoilGeo, matteBlackMat);
  wingFoil.position.set(0, 0.25, 0.02);
  wingFoil.rotation.x = 0.16;
  [-0.88, 0.88].forEach((x) => {
    const end = new THREE.Mesh(wingEndGeo, accentMat);
    end.position.set(x, 0.24, 0.02);
    rearWingGroup.add(end);
  });
  [-0.48, 0.48].forEach((x) => {
    const pylon = new THREE.Mesh(wingPylonGeo, chromeMat);
    pylon.position.set(x, 0.12, 0);
    rearWingGroup.add(pylon);
  });
  rearWingGroup.add(wingFoil);
  bodyTilt.add(rearWingGroup);

  // Cockpit (Dashboard, Steering Wheel, Seats)
  const dashGeo = new THREE.BoxGeometry(1.42, 0.24, 0.32);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.56, 0.12);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.3, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 1.48, -0.52);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 1.56, -0.35);
  const seatL = new THREE.Mesh(seatBackGeo, accentMat);
  seatL.position.set(-0.34, 1.45, 0.22);
  seatL.rotation.x = 0.16;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;
  const steeringWheel = buildSteeringWheel(0.165, matteBlackMat, chromeMat, accentMat, geometries);
  steeringWheel.position.set(-0.34, 1.59, -0.26);
  steeringWheel.rotation.x = -0.24;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Massive 54-inch Chevron Mud-Bogger Tires (0.64m radius!)
  const tireTex = createOffroadTireTexture();
  textures.push(tireTex);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1c1e22,
    map: tireTex,
    bumpMap: tireTex,
    bumpScale: 0.055,
    roughness: 0.94,
    metalness: 0.03,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.64, 0.64, 0.46, 30),
    tireShoulder: new THREE.TorusGeometry(0.51, 0.135, 12, 30),
    rimBarrel: new THREE.CylinderGeometry(0.3, 0.3, 0.44, 22),
    rimLip: new THREE.TorusGeometry(0.295, 0.024, 10, 24),
    spoke: new THREE.BoxGeometry(0.032, 0.29, 0.065),
    hub: new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14),
    rotor: new THREE.CylinderGeometry(0.21, 0.21, 0.05, 18),
    caliper: new THREE.BoxGeometry(0.085, 0.14, 0.095),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-1.14, 0.64, -1.62],
    [1.14, 0.64, -1.62],
    [-1.14, 0.64, 1.56],
    [1.14, 0.64, 1.56],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.64,
        width: 0.46,
        rimRadius: 0.3,
        spokeCount: 8,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: accentMat,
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
    headlightMat.emissiveIntensity = on ? 2.25 : 0.35;
    amberMat.emissiveIntensity = on ? 0.85 : 0.2;
    headlights.forEach((s) => {
      s.intensity = on ? 56 : 0;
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
    rearWingGroup,
    seatPos: { y: 1.24, z: 0.08 },
    seatX: 0.34,
    strutSpan: 0.68,
    sideSpan: 3.7,
    bumperSpan: 1.72,
    baseClearcoat: 0.68,
    baseRoughness: 0.28,
    baseTireHex: 0x1c1e22,
    springHex: 0xf59e0b,
    bodyHalfWidth: 0.94,
    sideMaxX: 0.98,
    frontZ: -2.28,
    rearZ: 2.26,
    hoodY: 1.5,
    hoodZ: -1.55,
    roofY: 2.04,
    windshieldSpec: { y: 1.79, z: -0.8, rotX: -0.78, w: 1.52, h: 0.62 },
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
    factoryPaintHex: isPlayer ? 0x1d4ed8 : 0xb91c1c,
    factoryRimHex: isPlayer ? 0x1e293b : 0xe2e8f0,
    rearWingGroup,
    wingPivotY: 1.58,
    wingPivotZ: 2.08,
    wingMode: 'monster',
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
      hood: [0, 1.62, -0.55],
      cockpit: [-0.34, 1.68, 0.12],
      bumper: [0, 0.88, -2.38],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createFerrariF40Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Classic Rosso Corsa (Player) / Giallo Modena (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xd91c24 : 0xfacc15,
    roughness: 0.2,
    metalness: 0.1,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.72,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111419,
    roughness: 0.78,
    metalness: 0.12,
  });
  const kevlarCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x202226,
    roughness: 0.48,
    metalness: 0.3,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.25,
    metalness: 0.82,
    envMapIntensity: 0.72,
  });
  const redSeatMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.56,
    metalness: 0.05,
  });
  const yellowCaliperMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.28,
    metalness: 0.2,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.12,
    transparent: true,
    opacity: 0.36,
    clearcoat: 1.0,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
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
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x3b0000,
    emissiveIntensity: 0.5,
    roughness: 0.22,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.22,
    metalness: 0.85,
    envMapIntensity: 0.75,
  });

  materials.push(
    bodyPaint,
    matteBlackMat,
    kevlarCarbonMat,
    alloyMat,
    redSeatMat,
    yellowCaliperMat,
    glassMat,
    lensGlassMat,
    headlightMat,
    amberMat,
    brakeLightMat,
    rimMat
  );

  // Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.55, 4.75);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Iconic Pininfarina Wedge F40 Profile
  const mainBodyGeo = createProfileExtrudeGeometry(
    [
      [-2.24, 0.18],
      [-2.2, 0.46],
      [-1.32, 0.68],
      [-0.72, 0.76],
      [-0.14, 1.11],
      [0.44, 1.11],
      [0.98, 0.88],
      [2.12, 0.82],
      [2.18, 0.24],
      [1.82, 0.16],
      [-1.88, 0.16],
    ],
    1.94,
    0.04,
    0.045
  );
  const rubStripSideGeo = new THREE.BoxGeometry(0.02, 0.04, 4.25);
  const rubStripFrontGeo = new THREE.BoxGeometry(1.94, 0.04, 0.04);
  const hoodNacaGeo = new THREE.BoxGeometry(0.24, 0.03, 0.48);
  const sideNacaGeo = new THREE.BoxGeometry(0.05, 0.2, 0.64);
  const rearGrilleGeo = new THREE.BoxGeometry(1.86, 0.34, 0.06);
  const splitterGeo = new THREE.BoxGeometry(1.94, 0.045, 0.28);
  const diffuserGeo = new THREE.BoxGeometry(1.76, 0.16, 0.2);
  geometries.push(
    mainBodyGeo,
    rubStripSideGeo,
    rubStripFrontGeo,
    hoodNacaGeo,
    sideNacaGeo,
    rearGrilleGeo,
    splitterGeo,
    diffuserGeo
  );

  const mainBody = new THREE.Mesh(mainBodyGeo, bodyPaint);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  const splitter = new THREE.Mesh(splitterGeo, matteBlackMat);
  splitter.position.set(0, 0.16, -2.18);
  const rubFront = new THREE.Mesh(rubStripFrontGeo, matteBlackMat);
  rubFront.position.set(0, 0.37, -2.25);
  const rearGrille = new THREE.Mesh(rearGrilleGeo, matteBlackMat);
  rearGrille.position.set(0, 0.62, 2.2);
  const diffuser = new THREE.Mesh(diffuserGeo, kevlarCarbonMat);
  diffuser.position.set(0, 0.22, 2.15);
  bodyTilt.add(mainBody, splitter, rubFront, rearGrille, diffuser);

  [-0.975, 0.975].forEach((x) => {
    const rub = new THREE.Mesh(rubStripSideGeo, matteBlackMat);
    rub.position.set(x, 0.44, -0.04);
    const sideDuct = new THREE.Mesh(sideNacaGeo, matteBlackMat);
    sideDuct.position.set(x, 0.56, 0.68);
    bodyTilt.add(rub, sideDuct);
  });
  [-0.46, 0.46].forEach((x) => {
    const duct = new THREE.Mesh(hoodNacaGeo, matteBlackMat);
    duct.position.set(x, 0.66, -1.35);
    duct.rotation.x = 0.16;
    bodyTilt.add(duct);
  });

  // Twin-Turbo V8 visible under slatted Lexan rear deck!
  const engineBlockGeo = new THREE.BoxGeometry(0.68, 0.22, 0.72);
  const plenumGeo = new THREE.BoxGeometry(0.2, 0.08, 0.66);
  const louverSlatGeo = new THREE.BoxGeometry(1.16, 0.018, 0.08);
  geometries.push(engineBlockGeo, plenumGeo, louverSlatGeo);

  const engineBlock = new THREE.Mesh(engineBlockGeo, alloyMat);
  engineBlock.position.set(0, 0.72, 1.38);
  bodyTilt.add(engineBlock);
  [-0.22, 0.22].forEach((px) => {
    const plenum = new THREE.Mesh(plenumGeo, redSeatMat);
    plenum.position.set(px, 0.84, 1.38);
    bodyTilt.add(plenum);
  });
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(louverSlatGeo, matteBlackMat);
    slat.position.set(0, 0.91 - i * 0.016, 0.98 + i * 0.17);
    slat.rotation.x = 0.16;
    bodyTilt.add(slat);
  }

  // Windshield + Side Windows + Rear Lexan Cover
  const windshieldGeo = new THREE.PlaneGeometry(1.36, 0.76);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.66, 0.78],
      [-0.14, 1.07],
      [0.42, 1.07],
      [0.64, 0.84],
    ],
    1.52,
    0.01,
    0.01
  );
  const rearLexanGeo = new THREE.PlaneGeometry(1.22, 1.02);
  geometries.push(windshieldGeo, sideWinGeo, rearLexanGeo);

  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 0.92, -0.45);
  windshield.rotation.x = -1.05;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  const rearLexan = new THREE.Mesh(rearLexanGeo, lensGlassMat);
  rearLexan.position.set(0, 0.9, 1.42);
  rearLexan.rotation.x = -1.49;
  bodyTilt.add(windshield, sideWins, rearLexan);

  // Recessed Quad Front Driving Lamps behind clear covers + Quad Round Taillights
  const frontPodGeo = new THREE.BoxGeometry(0.36, 0.14, 0.16);
  const frontLensGeo = new THREE.BoxGeometry(0.38, 0.16, 0.02);
  const fogPodGeo = new THREE.BoxGeometry(0.18, 0.08, 0.06);
  const roundTailGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.05, 16);
  geometries.push(frontPodGeo, frontLensGeo, fogPodGeo, roundTailGeo);

  [-0.68, 0.68].forEach((x) => {
    const pod = new THREE.Mesh(frontPodGeo, headlightMat);
    pod.position.set(x, 0.45, -2.14);
    const lens = new THREE.Mesh(frontLensGeo, lensGlassMat);
    lens.position.set(x, 0.45, -2.23);
    const fog = new THREE.Mesh(fogPodGeo, amberMat);
    fog.position.set(x * 0.92, 0.28, -2.24);
    bodyTilt.add(pod, lens, fog);

    [-0.11, 0.11].forEach((tx) => {
      const tail = new THREE.Mesh(roundTailGeo, brakeLightMat);
      tail.rotation.x = Math.PI / 2;
      tail.position.set(x + tx, 0.62, 2.22);
      bodyTilt.add(tail);
    });
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.68, 0.45, -2.24],
        [0.68, 0.45, -2.24],
      ],
      0xfef9c3,
      130,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Iconic Triple Center Exhaust Pipes + Twin Outer Flames
  const pipeGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.2, 14);
  const flameGeo = new THREE.ConeGeometry(0.08, 0.56, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff7700,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.095, 0, 0.095].forEach((px, idx) => {
    const p = new THREE.Mesh(pipeGeo, alloyMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, 0.3, 2.22);
    bodyTilt.add(p);
    if (idx !== 1) {
      const fl = new THREE.Mesh(flameGeo, flameMat);
      fl.rotation.x = Math.PI / 2;
      fl.position.set(px, 0.3, 2.54);
      fl.visible = false;
      bodyTilt.add(fl);
      exhaustFlames.push(fl);
    }
  });

  // Signature Integrated Tall F40 Rear Wing
  const f40WingGroup = new THREE.Group();
  f40WingGroup.position.set(0, 0.82, 2.02);
  const wingBladeGeo = new THREE.BoxGeometry(1.94, 0.045, 0.34);
  const wingSideGeo = createProfileExtrudeGeometry(
    [
      [-0.22, 0.0],
      [-0.14, 0.34],
      [0.24, 0.34],
      [0.2, 0.0],
    ],
    0.075,
    0.008,
    0.008
  );
  geometries.push(wingBladeGeo, wingSideGeo);
  const wingBlade = new THREE.Mesh(wingBladeGeo, bodyPaint);
  wingBlade.position.set(0, 0.32, 0.04);
  wingBlade.rotation.x = 0.08;
  wingBlade.castShadow = true;
  f40WingGroup.add(wingBlade);
  [-0.935, 0.935].forEach((x) => {
    const side = new THREE.Mesh(wingSideGeo, bodyPaint);
    side.position.set(x, 0, 0);
    side.castShadow = true;
    f40WingGroup.add(side);
  });
  bodyTilt.add(f40WingGroup);

  // Sparse Kevlar Racing Cockpit + Red Bucket Seats
  const dashGeo = new THREE.BoxGeometry(1.34, 0.2, 0.32);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.52, 0.1);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.28, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, kevlarCarbonMat);
  dash.position.set(0, 0.68, -0.45);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.76, -0.28);
  const seatL = new THREE.Mesh(seatBackGeo, redSeatMat);
  seatL.position.set(-0.34, 0.64, 0.16);
  seatL.rotation.x = 0.22;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;
  const steeringWheel = buildSteeringWheel(0.15, matteBlackMat, alloyMat, yellowCaliperMat, geometries);
  steeringWheel.position.set(-0.34, 0.77, -0.22);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Classic 5-Spoke Speedline Star Wheels + Yellow Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.84, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.86 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.34, 0.34, 0.28, 28),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.058, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.23, 0.23, 0.26, 22),
    rimLip: new THREE.TorusGeometry(0.225, 0.016, 8, 24),
    spoke: new THREE.BoxGeometry(0.022, 0.21, 0.046),
    hub: new THREE.CylinderGeometry(0.056, 0.056, 0.045, 14),
    rotor: new THREE.CylinderGeometry(0.175, 0.175, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.07, 0.12, 0.08),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.92, 0.34, -1.36],
    [0.92, 0.34, -1.36],
    [-0.95, 0.34, 1.38],
    [0.95, 0.34, 1.38],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.34,
        width: 0.28,
        rimRadius: 0.23,
        spokeCount: 5,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: yellowCaliperMat,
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
    headlightMat.emissiveIntensity = on ? 2.15 : 0.35;
    headlights.forEach((s) => {
      s.intensity = on ? 48 : 0;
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
    rearWingGroup: f40WingGroup,
    seatPos: { y: 0.48, z: 0.04 },
    seatX: 0.34,
    sideSpan: 3.7,
    bumperSpan: 1.82,
    baseClearcoat: 0.85,
    baseRoughness: 0.2,
    baseTireHex: 0x181a1e,
    springHex: 0xfacc15,
    bodyHalfWidth: 0.97,
    sideMaxX: 0.99,
    frontZ: -2.28,
    rearZ: 2.24,
    hoodY: 0.65,
    hoodZ: -1.45,
    roofY: 1.11,
    windshieldSpec: { y: 0.92, z: -0.45, rotX: -1.05, w: 1.36, h: 0.76 },
    frontParts: [splitter, rubFront],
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
    factoryPaintHex: isPlayer ? 0xd91c24 : 0xfacc15,
    factoryRimHex: 0xd1d5db,
    rearWingGroup: f40WingGroup,
    wingPivotY: 0.82,
    wingPivotZ: 2.02,
    wingMode: 'f40',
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
      hood: [0, 0.92, -0.78],
      cockpit: [-0.34, 0.93, 0.02],
      bumper: [0, 0.38, -2.32],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createSupraMk4Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Royal Sapphire Blue Pearl (Player) / Super White II (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x1d4ed8 : 0xf1f5f9,
    roughness: 0.22,
    metalness: 0.28,
    clearcoat: 0.82,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.72,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x12151a,
    roughness: 0.8,
    metalness: 0.1,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    roughness: 0.45,
    metalness: 0.32,
  });
  const intercoolerMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.86,
    envMapIntensity: 0.78,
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
    color: 0xe0f2fe,
    emissive: 0xbae6fd,
    emissiveIntensity: 1.5,
    roughness: 0.14,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.42,
    roughness: 0.22,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.22,
  });
  const redCaliperMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.32,
    metalness: 0.16,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xd4af37 : 0x1e293b,
    roughness: 0.24,
    metalness: 0.78,
    envMapIntensity: 0.72,
  });

  materials.push(
    bodyPaint,
    matteBlackMat,
    carbonMat,
    intercoolerMat,
    glassMat,
    lensGlassMat,
    headlightMat,
    amberMat,
    brakeLightMat,
    redCaliperMat,
    rimMat
  );

  // Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.45, 4.75);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Smooth A80 Supra Fastback Coupe Body
  const mainBodyGeo = createProfileExtrudeGeometry(
    [
      [-2.2, 0.24],
      [-2.14, 0.56],
      [-1.12, 0.78],
      [-0.64, 0.82],
      [-0.08, 1.24],
      [0.62, 1.24],
      [1.36, 0.94],
      [2.16, 0.88],
      [2.2, 0.3],
      [1.82, 0.19],
      [-1.84, 0.19],
    ],
    1.84,
    0.055,
    0.06
  );
  const splitterGeo = new THREE.BoxGeometry(1.82, 0.04, 0.24);
  const sideSkirtGeo = new THREE.BoxGeometry(0.08, 0.07, 2.3);
  const intakeMouthGeo = new THREE.BoxGeometry(1.06, 0.24, 0.08);
  const fmicGeo = new THREE.BoxGeometry(0.94, 0.2, 0.1);
  const rearDiffuserGeo = new THREE.BoxGeometry(1.66, 0.14, 0.18);
  geometries.push(mainBodyGeo, splitterGeo, sideSkirtGeo, intakeMouthGeo, fmicGeo, rearDiffuserGeo);

  const mainBody = new THREE.Mesh(mainBodyGeo, bodyPaint);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.18, -2.16);
  const mouth = new THREE.Mesh(intakeMouthGeo, matteBlackMat);
  mouth.position.set(0, 0.31, -2.21);
  const fmic = new THREE.Mesh(fmicGeo, intercoolerMat);
  fmic.position.set(0, 0.31, -2.19);
  const diffuser = new THREE.Mesh(rearDiffuserGeo, carbonMat);
  diffuser.position.set(0, 0.24, 2.16);
  bodyTilt.add(mainBody, splitter, mouth, fmic, diffuser);

  [-0.93, 0.93].forEach((x) => {
    const skirt = new THREE.Mesh(sideSkirtGeo, carbonMat);
    skirt.position.set(x, 0.21, 0);
    bodyTilt.add(skirt);
  });

  // Greenhouse Glass
  const windshieldGeo = new THREE.PlaneGeometry(1.26, 0.78);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.58, 0.84],
      [-0.08, 1.2],
      [0.62, 1.2],
      [1.26, 0.93],
    ],
    1.46,
    0.01,
    0.01
  );
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.03, -0.38);
  windshield.rotation.x = -1.0;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, sideWins);

  // Smoked 3-Projector Headlights & Iconic 4-Dot Rear Taillights
  const hlHousingGeo = new THREE.BoxGeometry(0.38, 0.13, 0.08);
  const hlLensGeo = new THREE.BoxGeometry(0.4, 0.14, 0.02);
  const projectorGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.05, 12);
  const tailBarGeo = new THREE.BoxGeometry(0.46, 0.13, 0.06);
  const tailDotGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.05, 14);
  const sideTurnGeo = new THREE.BoxGeometry(0.14, 0.05, 0.05);
  geometries.push(hlHousingGeo, hlLensGeo, projectorGeo, tailBarGeo, tailDotGeo, sideTurnGeo);

  [-0.64, 0.64].forEach((x) => {
    const housing = new THREE.Mesh(hlHousingGeo, matteBlackMat);
    housing.position.set(x, 0.56, -2.14);
    housing.rotation.y = x < 0 ? 0.18 : -0.18;
    const lens = new THREE.Mesh(hlLensGeo, lensGlassMat);
    lens.position.set(x, 0.56, -2.19);
    lens.rotation.y = x < 0 ? 0.18 : -0.18;
    bodyTilt.add(housing, lens);

    [-0.1, 0, 0.1].forEach((px) => {
      const proj = new THREE.Mesh(projectorGeo, headlightMat);
      proj.rotation.x = Math.PI / 2;
      proj.position.set(x + px, 0.56, -2.16);
      bodyTilt.add(proj);
    });

    const sideTurn = new THREE.Mesh(sideTurnGeo, amberMat);
    sideTurn.position.set(x * 1.38, 0.44, -2.0);
    bodyTilt.add(sideTurn);

    const tailBar = new THREE.Mesh(tailBarGeo, matteBlackMat);
    tailBar.position.set(x, 0.72, 2.2);
    bodyTilt.add(tailBar);
    [-0.15, -0.05, 0.05, 0.15].forEach((dx) => {
      const dot = new THREE.Mesh(tailDotGeo, brakeLightMat);
      dot.rotation.x = Math.PI / 2;
      dot.position.set(x + dx, 0.72, 2.22);
      bodyTilt.add(dot);
    });
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.64, 0.56, -2.2],
        [0.64, 0.56, -2.2],
      ],
      0xe0f2fe,
      130,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Big Angled Titanium Exhaust Cannon + Backfire Flame
  const pipeGeo = new THREE.CylinderGeometry(0.072, 0.066, 0.28, 16);
  const flameGeo = new THREE.ConeGeometry(0.115, 0.65, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const pipe = new THREE.Mesh(pipeGeo, intercoolerMat);
  pipe.rotation.x = Math.PI / 2;
  pipe.rotation.z = 0.14;
  pipe.position.set(-0.52, 0.29, 2.24);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.rotation.x = Math.PI / 2;
  flame.position.set(-0.52, 0.29, 2.58);
  flame.visible = false;
  bodyTilt.add(pipe, flame);

  // Signature Supra Curved Hoop Rear Wing
  const supraWingGroup = new THREE.Group();
  supraWingGroup.position.set(0, 0.89, 1.98);
  const wingFoilGeo = new THREE.BoxGeometry(1.78, 0.045, 0.28);
  const wingStrutGeo = createProfileExtrudeGeometry(
    [
      [-0.16, 0.0],
      [-0.08, 0.34],
      [0.2, 0.34],
      [0.16, 0.0],
    ],
    0.06,
    0.008,
    0.008
  );
  geometries.push(wingFoilGeo, wingStrutGeo);
  const wingFoil = new THREE.Mesh(wingFoilGeo, bodyPaint);
  wingFoil.position.set(0, 0.32, 0.04);
  wingFoil.castShadow = true;
  supraWingGroup.add(wingFoil);
  [-0.86, 0.86].forEach((x) => {
    const strut = new THREE.Mesh(wingStrutGeo, bodyPaint);
    strut.position.set(x, 0, 0);
    strut.castShadow = true;
    supraWingGroup.add(strut);
  });
  bodyTilt.add(supraWingGroup);

  // JDM Driver-Focused Cockpit
  const dashGeo = new THREE.BoxGeometry(1.36, 0.22, 0.34);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.54, 0.11);
  const gaugeTex = createGaugeClusterTexture('vw');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.28, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.74, -0.44);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.82, -0.26);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.34, 0.7, 0.2);
  seatL.rotation.x = 0.22;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;
  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, intercoolerMat, redCaliperMat, geometries);
  steeringWheel.position.set(-0.34, 0.84, -0.18);
  steeringWheel.rotation.x = -0.24;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // 6-Spoke Gold TE37 Wheels + Red Big Brake Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.84, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.86 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.34, 0.34, 0.27, 28),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.058, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.23, 0.23, 0.25, 22),
    rimLip: new THREE.TorusGeometry(0.225, 0.017, 8, 24),
    spoke: new THREE.BoxGeometry(0.022, 0.21, 0.042),
    hub: new THREE.CylinderGeometry(0.056, 0.056, 0.042, 14),
    rotor: new THREE.CylinderGeometry(0.175, 0.175, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.072, 0.12, 0.082),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.88, 0.34, -1.35],
    [0.88, 0.34, -1.35],
    [-0.9, 0.34, 1.36],
    [0.9, 0.34, 1.36],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.34,
        width: 0.27,
        rimRadius: 0.23,
        spokeCount: 6,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: redCaliperMat,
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
      s.intensity = on ? 48 : 0;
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
    rearWingGroup: supraWingGroup,
    seatPos: { y: 0.54, z: 0.06 },
    seatX: 0.34,
    sideSpan: 3.65,
    bumperSpan: 1.72,
    baseClearcoat: 0.82,
    baseRoughness: 0.22,
    baseTireHex: 0x181a1e,
    springHex: 0xef4444,
    bodyHalfWidth: 0.92,
    sideMaxX: 0.94,
    frontZ: -2.24,
    rearZ: 2.24,
    hoodY: 0.78,
    hoodZ: -1.45,
    roofY: 1.24,
    windshieldSpec: { y: 1.03, z: -0.38, rotX: -1.0, w: 1.26, h: 0.78 },
    frontParts: [splitter, mouth, fmic],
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
    factoryPaintHex: isPlayer ? 0x1d4ed8 : 0xf1f5f9,
    factoryRimHex: isPlayer ? 0xd4af37 : 0x1e293b,
    rearWingGroup: supraWingGroup,
    wingPivotY: 0.89,
    wingPivotZ: 1.98,
    wingMode: 'supra',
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
    exhaustFlames: [flame],
    headlights,
    camAnchors: {
      hood: [0, 0.98, -0.74],
      cockpit: [-0.34, 1.01, 0.04],
      bumper: [0, 0.4, -2.3],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createBmwM3E30Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Alpine White (Player) / Henna Red (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xf1f5f9 : 0xb91c1c,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.78,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.68,
  });
  const mLightBlueMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
  const mDarkBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });
  const mRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x12151a,
    roughness: 0.82,
    metalness: 0.08,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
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
    emissiveIntensity: 0.42,
    roughness: 0.24,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.45,
    roughness: 0.24,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.26,
    metalness: 0.74,
    envMapIntensity: 0.7,
  });

  materials.push(
    bodyPaint,
    mLightBlueMat,
    mDarkBlueMat,
    mRedMat,
    matteBlackMat,
    chromeMat,
    glassMat,
    headlightMat,
    amberMat,
    brakeLightMat,
    rimMat
  );

  // Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.35, 4.6);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Classic Boxy Three-Box E30 Silhouette + Flared DTM Box Fenders
  const mainBodyGeo = createProfileExtrudeGeometry(
    [
      [-2.14, 0.24],
      [-2.14, 0.72],
      [-0.76, 0.84],
      [-0.36, 1.32],
      [0.64, 1.32],
      [1.08, 0.9],
      [2.12, 0.88],
      [2.12, 0.28],
      [1.76, 0.22],
      [-1.78, 0.22],
    ],
    1.72,
    0.032,
    0.036
  );
  const boxArchGeo = new THREE.BoxGeometry(0.11, 0.28, 0.78);
  const splitterGeo = new THREE.BoxGeometry(1.78, 0.045, 0.26);
  const splitterLipRedGeo = new THREE.BoxGeometry(1.78, 0.02, 0.04);
  const grilleBarGeo = new THREE.BoxGeometry(1.62, 0.22, 0.05);
  const kidneyGeo = new THREE.BoxGeometry(0.11, 0.22, 0.04);
  const rearBumperGeo = new THREE.BoxGeometry(1.74, 0.16, 0.12);
  geometries.push(
    mainBodyGeo,
    boxArchGeo,
    splitterGeo,
    splitterLipRedGeo,
    grilleBarGeo,
    kidneyGeo,
    rearBumperGeo
  );

  const mainBody = new THREE.Mesh(mainBodyGeo, bodyPaint);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  const splitter = new THREE.Mesh(splitterGeo, matteBlackMat);
  splitter.position.set(0, 0.19, -2.14);
  const splitterRed = new THREE.Mesh(splitterLipRedGeo, mRedMat);
  splitterRed.position.set(0, 0.22, -2.26);
  const grilleBar = new THREE.Mesh(grilleBarGeo, matteBlackMat);
  grilleBar.position.set(0, 0.62, -2.14);
  const rearBumper = new THREE.Mesh(rearBumperGeo, matteBlackMat);
  rearBumper.position.set(0, 0.34, 2.15);
  bodyTilt.add(mainBody, splitter, splitterRed, grilleBar, rearBumper);

  // Twin-Kidney Center Grille
  [-0.08, 0.08].forEach((kx) => {
    const kidney = new THREE.Mesh(kidneyGeo, chromeMat);
    kidney.position.set(kx, 0.62, -2.16);
    bodyTilt.add(kidney);
  });

  // Iconic Box-Flared M3 Fenders
  [-0.86, 0.86].forEach((x) => {
    [-1.32, 1.32].forEach((z) => {
      const arch = new THREE.Mesh(boxArchGeo, bodyPaint);
      arch.position.set(x, 0.48, z);
      arch.castShadow = true;
      bodyTilt.add(arch);
    });
  });

  // BMW Motorsport Tricolor Racing Stripes along Flanks & Hood
  const sideStripeGeo = new THREE.BoxGeometry(0.018, 0.042, 2.95);
  const hoodStripeGeo = new THREE.BoxGeometry(0.11, 0.018, 1.42);
  geometries.push(sideStripeGeo, hoodStripeGeo);
  const mMats = [mLightBlueMat, mDarkBlueMat, mRedMat];
  mMats.forEach((mMat, idx) => {
    [-0.865, 0.865].forEach((x) => {
      const st = new THREE.Mesh(sideStripeGeo, mMat);
      st.position.set(x, 0.69 - idx * 0.044, -0.02);
      bodyTilt.add(st);
    });
    const hSt = new THREE.Mesh(hoodStripeGeo, mMat);
    hSt.position.set(-0.56 + idx * 0.115, 0.795, -1.44);
    hSt.rotation.x = 0.08;
    bodyTilt.add(hSt);
  });

  // Greenhouse Glass
  const windshieldGeo = new THREE.PlaneGeometry(1.3, 0.68);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.7, 0.86],
      [-0.36, 1.27],
      [0.62, 1.27],
      [1.02, 0.92],
    ],
    1.44,
    0.01,
    0.01
  );
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.07, -0.56);
  windshield.rotation.x = -0.86;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, sideWins);

  // Classic E30 Quad Round Headlamps & Rectangular Tail Lamps
  const roundLampGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.05, 14);
  const turnGeo = new THREE.BoxGeometry(0.14, 0.05, 0.05);
  const tailGeo = new THREE.BoxGeometry(0.42, 0.14, 0.05);
  geometries.push(roundLampGeo, turnGeo, tailGeo);

  [-0.64, -0.46, 0.46, 0.64].forEach((lx) => {
    const lamp = new THREE.Mesh(roundLampGeo, headlightMat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(lx, 0.62, -2.16);
    bodyTilt.add(lamp);
  });
  [-0.58, 0.58].forEach((x) => {
    const turn = new THREE.Mesh(turnGeo, amberMat);
    turn.position.set(x, 0.4, -2.15);
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x, 0.68, 2.13);
    bodyTilt.add(turn, tail);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.55, 0.62, -2.2],
        [0.55, 0.62, -2.2],
      ],
      0xfef9c3,
      125,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Twin Chrome Exhausts + Flame
  const pipeGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.24, 12);
  const flameGeo = new THREE.ConeGeometry(0.08, 0.5, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff8811,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.52, -0.4].forEach((px) => {
    const p = new THREE.Mesh(pipeGeo, chromeMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, 0.25, 2.16);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.25, 2.46);
    fl.visible = false;
    bodyTilt.add(p, fl);
    exhaustFlames.push(fl);
  });

  // DTM Evo Rear Wing + Black Adjustable Flap
  const m3WingGroup = new THREE.Group();
  m3WingGroup.position.set(0, 0.89, 1.94);
  const wingFoilGeo = new THREE.BoxGeometry(1.68, 0.042, 0.26);
  const wingFlapGeo = new THREE.BoxGeometry(1.66, 0.028, 0.1);
  const wingPylonGeo = new THREE.BoxGeometry(0.055, 0.24, 0.22);
  geometries.push(wingFoilGeo, wingFlapGeo, wingPylonGeo);
  const wingFoil = new THREE.Mesh(wingFoilGeo, bodyPaint);
  wingFoil.position.set(0, 0.23, 0.02);
  wingFoil.castShadow = true;
  const wingFlap = new THREE.Mesh(wingFlapGeo, matteBlackMat);
  wingFlap.position.set(0, 0.255, 0.14);
  wingFlap.rotation.x = 0.28;
  m3WingGroup.add(wingFoil, wingFlap);
  [-0.78, 0.78].forEach((x) => {
    const pylon = new THREE.Mesh(wingPylonGeo, bodyPaint);
    pylon.position.set(x, 0.11, 0);
    pylon.castShadow = true;
    m3WingGroup.add(pylon);
  });
  bodyTilt.add(m3WingGroup);

  // Classic DTM Cockpit
  const dashGeo = new THREE.BoxGeometry(1.32, 0.22, 0.34);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.56, 0.1);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.28, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.79, -0.5);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.87, -0.32);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.34, 0.75, 0.18);
  seatL.rotation.x = 0.18;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;
  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, matteBlackMat, mRedMat, geometries);
  steeringWheel.position.set(-0.34, 0.89, -0.24);
  steeringWheel.rotation.x = -0.24;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Gold BBS Cross-Mesh Wheels
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.86, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.3, metalness: 0.84 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.325, 0.325, 0.24, 26),
    tireShoulder: new THREE.TorusGeometry(0.27, 0.056, 10, 26),
    rimBarrel: new THREE.CylinderGeometry(0.21, 0.21, 0.22, 22),
    rimLip: new THREE.TorusGeometry(0.205, 0.016, 8, 24),
    spoke: new THREE.BoxGeometry(0.016, 0.19, 0.022),
    hub: new THREE.CylinderGeometry(0.052, 0.052, 0.04, 14),
    rotor: new THREE.CylinderGeometry(0.155, 0.155, 0.038, 18),
    caliper: new THREE.BoxGeometry(0.065, 0.105, 0.075),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.82, 0.325, -1.32],
    [0.82, 0.325, -1.32],
    [-0.82, 0.325, 1.32],
    [0.82, 0.325, 1.32],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.325,
        width: 0.24,
        rimRadius: 0.21,
        spokeCount: 10,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: mRedMat,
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
    headlightMat.emissiveIntensity = on ? 2.15 : 0.35;
    headlights.forEach((s) => {
      s.intensity = on ? 46 : 0;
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
    rearWingGroup: m3WingGroup,
    seatPos: { y: 0.58, z: 0.05 },
    seatX: 0.34,
    sideSpan: 3.45,
    bumperSpan: 1.66,
    baseClearcoat: 0.78,
    baseRoughness: 0.24,
    baseTireHex: 0x1a1c20,
    springHex: 0x0ea5e9,
    bodyHalfWidth: 0.87,
    sideMaxX: 0.89,
    frontZ: -2.18,
    rearZ: 2.16,
    hoodY: 0.78,
    hoodZ: -1.42,
    roofY: 1.32,
    windshieldSpec: { y: 1.07, z: -0.56, rotX: -0.86, w: 1.3, h: 0.68 },
    frontParts: [splitter, splitterRed],
    rearParts: [rearBumper],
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
    factoryPaintHex: isPlayer ? 0xf1f5f9 : 0xb91c1c,
    factoryRimHex: 0xd4af37,
    rearWingGroup: m3WingGroup,
    wingPivotY: 0.89,
    wingPivotZ: 1.94,
    wingMode: 'm3e30',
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
      hood: [0, 1.01, -0.72],
      cockpit: [-0.34, 1.07, 0.02],
      bumper: [0, 0.38, -2.22],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createSkylineR34Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Iconic Bayside Blue Metallic (Player) / Millennium Jade Silver (AI)
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x164fd6 : 0xb8c4bc,
    roughness: 0.22,
    metalness: 0.44,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.75,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x181c23,
    roughness: 0.38,
    metalness: 0.34,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111419,
    roughness: 0.84,
    metalness: 0.08,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.2,
    metalness: 0.9,
  });
  const bronzeRimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x8b5e34 : 0xd4af37,
    roughness: 0.28,
    metalness: 0.72,
    envMapIntensity: 0.7,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.34,
    metalness: 0.2,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xbae6fd,
    emissiveIntensity: 1.65,
    roughness: 0.12,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });
  const goldCaliperMat = new THREE.MeshStandardMaterial({
    color: 0xd9a00a,
    roughness: 0.28,
    metalness: 0.65,
  });

  materials.push(
    bodyPaint,
    carbonMat,
    matteBlackMat,
    silverMat,
    bronzeRimMat,
    crimsonMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    goldCaliperMat
  );

  // Soft contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.45, 4.8);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Sculpted BNR34 GT-R Coupe Hull
  const mainBodyGeo = createProfileExtrudeGeometry(
    [
      [-2.24, 0.23],
      [-2.27, 0.56],
      [-2.02, 0.76],
      [-0.86, 0.85],
      [-0.36, 1.32],
      [0.62, 1.32],
      [1.24, 0.91],
      [2.19, 0.89],
      [2.21, 0.3],
      [1.82, 0.22],
      [-1.82, 0.22],
    ],
    1.78,
    0.036,
    0.04
  );
  const flareGeo = createProfileExtrudeGeometry(
    [
      [-0.46, 0.24],
      [-0.41, 0.72],
      [0.41, 0.72],
      [0.46, 0.24],
      [0.33, 0.24],
      [0.24, 0.55],
      [-0.24, 0.55],
      [-0.33, 0.24],
    ],
    0.18,
    0.022,
    0.022
  );
  const splitterGeo = new THREE.BoxGeometry(1.88, 0.045, 0.32);
  const sideSkirtGeo = new THREE.BoxGeometry(1.86, 0.1, 1.72);
  const hoodVentGeo = new THREE.BoxGeometry(0.42, 0.035, 0.34);
  const fmicGeo = new THREE.BoxGeometry(0.94, 0.22, 0.1);
  const grilleGeo = new THREE.BoxGeometry(1.02, 0.14, 0.06);
  const gtrBadgeGeo = new THREE.BoxGeometry(0.14, 0.06, 0.03);
  const diffuserGeo = new THREE.BoxGeometry(1.68, 0.13, 0.14);
  const mirrorGeo = new THREE.BoxGeometry(0.16, 0.08, 0.12);
  geometries.push(
    mainBodyGeo,
    flareGeo,
    splitterGeo,
    sideSkirtGeo,
    hoodVentGeo,
    fmicGeo,
    grilleGeo,
    gtrBadgeGeo,
    diffuserGeo,
    mirrorGeo
  );

  const mainBody = new THREE.Mesh(mainBodyGeo, bodyPaint);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  bodyTilt.add(mainBody);

  [
    [-0.9, -1.34],
    [0.9, -1.34],
    [-0.9, 1.34],
    [0.9, 1.34],
  ].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(flareGeo, bodyPaint);
    f.position.set(fx, 0, fz);
    f.castShadow = true;
    bodyTilt.add(f);
  });

  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.2, -2.18);
  const sideSkirt = new THREE.Mesh(sideSkirtGeo, bodyPaint);
  sideSkirt.position.set(0, 0.25, 0);
  const hoodVent = new THREE.Mesh(hoodVentGeo, carbonMat);
  hoodVent.position.set(0, 0.81, -1.36);
  hoodVent.rotation.x = 0.08;
  const fmic = new THREE.Mesh(fmicGeo, silverMat);
  fmic.position.set(0, 0.34, -2.23);
  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 0.56, -2.23);
  const gtrBadge = new THREE.Mesh(gtrBadgeGeo, crimsonMat);
  gtrBadge.position.set(-0.22, 0.56, -2.26);
  const diffuser = new THREE.Mesh(diffuserGeo, carbonMat);
  diffuser.position.set(0, 0.25, 2.18);
  const mirrorL = new THREE.Mesh(mirrorGeo, bodyPaint);
  mirrorL.position.set(-0.84, 0.9, -0.58);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.84;
  bodyTilt.add(splitter, sideSkirt, hoodVent, fmic, grille, gtrBadge, diffuser, mirrorL, mirrorR);

  // Glass Greenhouse
  const windshieldGeo = new THREE.PlaneGeometry(1.32, 0.72);
  const rearGlassGeo = new THREE.PlaneGeometry(1.28, 0.74);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.72, 0.87],
      [-0.34, 1.26],
      [0.56, 1.26],
      [1.14, 0.92],
    ],
    1.46,
    0.01,
    0.01
  );
  geometries.push(windshieldGeo, rearGlassGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.07, -0.61);
  windshield.rotation.x = -0.82;
  windshield.material.side = THREE.DoubleSide;
  const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(0, 1.08, 0.96);
  rearGlass.rotation.x = 0.98;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearGlass, sideWins);

  // R34 Xenon Headlights & Iconic Unequal Quad Round Taillights
  const hlGeo = new THREE.BoxGeometry(0.42, 0.14, 0.06);
  const tailOutGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.05, 16);
  const tailInGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.05, 16);
  const plateTex = createLicensePlateTexture('JP', isPlayer ? 'R34-GT' : 'BNR34', false);
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.46, 0.13);
  geometries.push(hlGeo, tailOutGeo, tailInGeo, plateGeo);

  [-0.65, 0.65].forEach((x) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(x, 0.59, -2.22);
    hl.rotation.y = x < 0 ? 0.12 : -0.12;
    bodyTilt.add(hl);
  });

  [-0.66, 0.66].forEach((x) => {
    const tOut = new THREE.Mesh(tailOutGeo, brakeLightMat);
    tOut.rotation.x = Math.PI / 2;
    tOut.position.set(x, 0.68, 2.21);
    const tIn = new THREE.Mesh(tailInGeo, brakeLightMat);
    tIn.rotation.x = Math.PI / 2;
    tIn.position.set(x + (x < 0 ? 0.2 : -0.2), 0.68, 2.21);
    bodyTilt.add(tOut, tIn);
  });

  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, 0.53, 2.22);
  bodyTilt.add(plateRear);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.62, 0.6, -2.26],
        [0.62, 0.6, -2.26],
      ],
      0xe0f2fe,
      125,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Iconic BNR34 Two-Tier GT-R Rear Wing (body-colored uprights + adjustable carbon blade)
  const r34WingGroup = new THREE.Group();
  r34WingGroup.position.set(0, 0.89, 1.98);
  const wingBladeGeo = new THREE.BoxGeometry(1.74, 0.045, 0.28);
  const wingEndGeo = new THREE.BoxGeometry(0.045, 0.34, 0.38);
  geometries.push(wingBladeGeo, wingEndGeo);
  const wingBlade = new THREE.Mesh(wingBladeGeo, carbonMat);
  wingBlade.position.set(0, 0.31, 0.04);
  wingBlade.rotation.x = 0.14;
  wingBlade.castShadow = true;
  r34WingGroup.add(wingBlade);
  [-0.86, 0.86].forEach((wx) => {
    const end = new THREE.Mesh(wingEndGeo, bodyPaint);
    end.position.set(wx, 0.17, 0.02);
    end.castShadow = true;
    r34WingGroup.add(end);
  });
  bodyTilt.add(r34WingGroup);

  // Titanium Exhaust Cannon + Blue-Amber Flame
  const cannonGeo = new THREE.CylinderGeometry(0.068, 0.062, 0.3, 14);
  const flameGeo = new THREE.ConeGeometry(0.1, 0.58, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(cannonGeo, flameGeo);

  const cannon = new THREE.Mesh(cannonGeo, silverMat);
  cannon.rotation.x = Math.PI / 2;
  cannon.position.set(-0.54, 0.25, 2.24);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.rotation.x = Math.PI / 2;
  flame.position.set(-0.54, 0.25, 2.58);
  flame.visible = false;
  bodyTilt.add(cannon, flame);

  // Skyline Cockpit + MFD Telemetry Screen + Gauge Cluster
  const dashGeo = new THREE.BoxGeometry(1.36, 0.24, 0.36);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.54, 0.11);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.3, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.79, -0.5);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, 0.87, -0.315);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.34, 0.74, 0.18);
  seatL.rotation.x = 0.2;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;
  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, silverMat, crimsonMat, geometries);
  steeringWheel.position.set(-0.34, 0.89, -0.24);
  steeringWheel.rotation.x = -0.24;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // 6-Spoke Nismo LMGT4 Wheels + Gold Brembo Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.84, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.26, metalness: 0.88 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.335, 0.335, 0.26, 28),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.056, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.23, 0.23, 0.24, 22),
    rimLip: new THREE.TorusGeometry(0.225, 0.017, 8, 24),
    spoke: new THREE.BoxGeometry(0.024, 0.21, 0.044),
    hub: new THREE.CylinderGeometry(0.058, 0.058, 0.042, 14),
    rotor: new THREE.CylinderGeometry(0.175, 0.175, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.072, 0.118, 0.08),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.89, 0.335, -1.34],
    [0.89, 0.335, -1.34],
    [-0.89, 0.335, 1.34],
    [0.89, 0.335, 1.34],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.335,
        width: 0.26,
        rimRadius: 0.23,
        spokeCount: 6,
        tireMat,
        rimMat: bronzeRimMat,
        rotorMat,
        caliperMat: goldCaliperMat,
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
    headlightMat.emissiveIntensity = on ? 2.25 : 0.35;
    headlights.forEach((s) => {
      s.intensity = on ? 48 : 0;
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
    rearWingGroup: r34WingGroup,
    seatPos: { y: 0.6, z: 0.06 },
    seatX: 0.34,
    sideSpan: 3.6,
    bumperSpan: 1.72,
    baseClearcoat: 0.85,
    baseRoughness: 0.22,
    baseTireHex: 0x16181d,
    springHex: 0x3b82f6,
    bodyHalfWidth: 0.9,
    sideMaxX: 0.96,
    frontZ: -2.28,
    rearZ: 2.24,
    hoodY: 0.8,
    hoodZ: -1.46,
    roofY: 1.32,
    windshieldSpec: { y: 1.07, z: -0.61, rotX: -0.82, w: 1.32, h: 0.72 },
    frontParts: [splitter, grille, fmic],
    hoodParts: [hoodVent],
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
    rimMat: bronzeRimMat,
    factoryPaintHex: isPlayer ? 0x164fd6 : 0xb8c4bc,
    factoryRimHex: isPlayer ? 0x8b5e34 : 0xd4af37,
    rearWingGroup: r34WingGroup,
    wingPivotY: 0.89,
    wingPivotZ: 1.98,
    wingMode: 'r34',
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
    exhaustFlames: [flame],
    headlights,
    camAnchors: {
      hood: [0, 1.02, -0.82],
      cockpit: [-0.34, 1.07, 0.02],
      bumper: [0, 0.42, -2.3],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createPorscheDakarModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Iconic Rallye Design: White upper + Gentian Blue lower + Gold & Red Motorsport stripes
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xf1f5f9 : 0x5c6b57,
    roughness: 0.25,
    metalness: 0.14,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.65,
  });
  const gentianBlueMat = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x1e3a8a : 0x1e293b,
    roughness: 0.28,
    metalness: 0.32,
    clearcoat: 0.62,
  });
  const goldStripeMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 });
  const redStripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x15181f,
    roughness: 0.86,
    metalness: 0.06,
  });
  const alumSkidMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.32,
    metalness: 0.84,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    roughness: 0.42,
    metalness: 0.3,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    metalness: 0.48,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.75,
    roughness: 0.14,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });
  const amberBoardMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.65,
  });

  materials.push(
    bodyPaint,
    gentianBlueMat,
    goldStripeMat,
    redStripeMat,
    matteBlackMat,
    alumSkidMat,
    carbonMat,
    rimMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    amberBoardMat
  );

  // Soft contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.55, 4.7);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Lifted 911 (992) Fastback Silhouette
  const upperHullGeo = createProfileExtrudeGeometry(
    [
      [-2.14, 0.58],
      [-2.06, 0.78],
      [-1.12, 0.92],
      [-0.76, 0.96],
      [-0.24, 1.4],
      [0.44, 1.42],
      [1.76, 0.96],
      [2.12, 0.92],
      [2.14, 0.58],
    ],
    1.76,
    0.045,
    0.05
  );
  const lowerSkirtGeo = new THREE.BoxGeometry(1.78, 0.26, 4.18);
  const archFlareGeo = createProfileExtrudeGeometry(
    [
      [-0.5, 0.36],
      [-0.45, 0.86],
      [0.45, 0.86],
      [0.5, 0.36],
      [0.37, 0.36],
      [0.26, 0.68],
      [-0.26, 0.68],
      [-0.37, 0.36],
    ],
    0.19,
    0.02,
    0.02
  );
  const frontSkidGeo = new THREE.BoxGeometry(1.38, 0.06, 0.44);
  const rearSkidGeo = new THREE.BoxGeometry(1.44, 0.08, 0.38);
  const mirrorGeo = new THREE.BoxGeometry(0.15, 0.08, 0.12);
  geometries.push(upperHullGeo, lowerSkirtGeo, archFlareGeo, frontSkidGeo, rearSkidGeo, mirrorGeo);

  const upperHull = new THREE.Mesh(upperHullGeo, bodyPaint);
  upperHull.castShadow = true;
  upperHull.receiveShadow = true;
  const lowerSkirt = new THREE.Mesh(lowerSkirtGeo, gentianBlueMat);
  lowerSkirt.position.set(0, 0.48, 0);
  lowerSkirt.castShadow = true;

  const frontSkid = new THREE.Mesh(frontSkidGeo, alumSkidMat);
  frontSkid.position.set(0, 0.35, -2.02);
  frontSkid.rotation.x = -0.26;
  const rearSkid = new THREE.Mesh(rearSkidGeo, alumSkidMat);
  rearSkid.position.set(0, 0.36, 2.04);
  rearSkid.rotation.x = 0.22;

  const mirrorL = new THREE.Mesh(mirrorGeo, matteBlackMat);
  mirrorL.position.set(-0.85, 1.0, -0.58);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.85;
  bodyTilt.add(upperHull, lowerSkirt, frontSkid, rearSkid, mirrorL, mirrorR);

  // Flared matte-black offroad arches
  [
    [-0.91, -1.28],
    [0.91, -1.28],
    [-0.92, 1.28],
    [0.92, 1.28],
  ].forEach(([fx, fz]) => {
    const arch = new THREE.Mesh(archFlareGeo, matteBlackMat);
    arch.position.set(fx, 0, fz);
    arch.castShadow = true;
    bodyTilt.add(arch);
  });

  // Gold & Red Dakar Motorsport Stripes + Door Roundel
  const stripeGeo = new THREE.BoxGeometry(1.81, 0.045, 2.9);
  geometries.push(stripeGeo);
  const goldBand = new THREE.Mesh(stripeGeo, goldStripeMat);
  goldBand.position.set(0, 0.62, 0.02);
  const redBand = new THREE.Mesh(stripeGeo, redStripeMat);
  redBand.position.set(0, 0.67, 0.02);
  bodyTilt.add(goldBand, redBand);

  const numTex = createNumberPlateTexture(isPlayer ? '953' : '11');
  textures.push(numTex);
  const numMat = new THREE.MeshStandardMaterial({ map: numTex, roughness: 0.38 });
  materials.push(numMat);
  const doorRoundelGeo = new THREE.PlaneGeometry(0.42, 0.42);
  geometries.push(doorRoundelGeo);
  const doorL = new THREE.Mesh(doorRoundelGeo, numMat);
  doorL.position.set(-0.9, 0.72, -0.02);
  doorL.rotation.y = -Math.PI / 2;
  const doorR = new THREE.Mesh(doorRoundelGeo, numMat);
  doorR.position.set(0.9, 0.72, -0.02);
  doorR.rotation.y = Math.PI / 2;
  bodyTilt.add(doorL, doorR);

  // Sloped 911 Windshield & Side Glass
  const windshieldGeo = new THREE.PlaneGeometry(1.28, 0.72);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.68, 0.99],
      [-0.22, 1.36],
      [0.42, 1.36],
      [1.36, 1.03],
    ],
    1.44,
    0.01,
    0.01
  );
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.18, -0.5);
  windshield.rotation.x = -0.82;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, sideWins);

  // Iconic Round Frog-Eye Porsche Headlamps + Full-Width 992 Rear Light Bar
  const lampGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.07, 16);
  const lightBarGeo = new THREE.BoxGeometry(1.52, 0.065, 0.06);
  const towHookGeo = new THREE.TorusGeometry(0.065, 0.018, 8, 14);
  geometries.push(lampGeo, lightBarGeo, towHookGeo);

  [-0.64, 0.64].forEach((lx) => {
    const hl = new THREE.Mesh(lampGeo, headlightMat);
    hl.rotation.x = Math.PI / 2 - 0.36;
    hl.position.set(lx, 0.82, -1.94);
    bodyTilt.add(hl);
  });
  const lightBar = new THREE.Mesh(lightBarGeo, brakeLightMat);
  lightBar.position.set(0, 0.78, 2.13);
  const towHook = new THREE.Mesh(towHookGeo, redStripeMat);
  towHook.rotation.x = Math.PI / 2;
  towHook.position.set(-0.46, 0.44, -2.14);
  bodyTilt.add(lightBar, towHook);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.62, 0.82, -2.02],
        [0.62, 0.82, -2.02],
      ],
      0xfff6d6,
      130,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Roof Expedition Basket + LED Light Bar + Orange Recovery Boards + Strapped Spare Tire
  const rackRailGeo = new THREE.BoxGeometry(1.24, 0.055, 1.32);
  const ledBarGeo = new THREE.BoxGeometry(1.06, 0.075, 0.09);
  const ledEmitterGeo = new THREE.BoxGeometry(1.0, 0.045, 0.02);
  const boardGeo = new THREE.BoxGeometry(0.28, 0.04, 0.82);
  const spareTireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
  const spareRimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.23, 14);
  geometries.push(rackRailGeo, ledBarGeo, ledEmitterGeo, boardGeo, spareTireGeo, spareRimGeo);

  const roofRack = new THREE.Group();
  roofRack.position.set(0, 1.44, 0.18);
  const rackBase = new THREE.Mesh(rackRailGeo, matteBlackMat);
  rackBase.castShadow = true;
  const ledHousing = new THREE.Mesh(ledBarGeo, matteBlackMat);
  ledHousing.position.set(0, 0.06, -0.62);
  const ledEmitter = new THREE.Mesh(ledEmitterGeo, headlightMat);
  ledEmitter.position.set(0, 0.06, -0.665);
  const boardL = new THREE.Mesh(boardGeo, amberBoardMat);
  boardL.position.set(-0.42, 0.055, 0.04);
  const spareTire = new THREE.Mesh(spareTireGeo, matteBlackMat);
  spareTire.position.set(0.16, 0.14, 0.06);
  const spareRim = new THREE.Mesh(spareRimGeo, rimMat);
  spareRim.position.set(0.16, 0.14, 0.06);
  roofRack.add(rackBase, ledHousing, ledEmitter, boardL, spareTire, spareRim);
  bodyTilt.add(roofRack);

  // Dakar Fixed Rear Rally Wing + Twin Central Exhausts
  const dakarWingGroup = new THREE.Group();
  dakarWingGroup.position.set(0, 0.96, 1.94);
  const wingFoilGeo = new THREE.BoxGeometry(1.56, 0.048, 0.32);
  const wingPylonGeo = new THREE.BoxGeometry(0.06, 0.16, 0.24);
  geometries.push(wingFoilGeo, wingPylonGeo);
  const wingFoil = new THREE.Mesh(wingFoilGeo, carbonMat);
  wingFoil.position.set(0, 0.16, 0.06);
  wingFoil.castShadow = true;
  dakarWingGroup.add(wingFoil);
  [-0.56, 0.56].forEach((wx) => {
    const p = new THREE.Mesh(wingPylonGeo, matteBlackMat);
    p.position.set(wx, 0.08, 0.02);
    dakarWingGroup.add(p);
  });
  bodyTilt.add(dakarWingGroup);

  const pipeGeo = new THREE.CylinderGeometry(0.056, 0.052, 0.24, 12);
  const flameGeo = new THREE.ConeGeometry(0.095, 0.55, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff7711,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.22, 0.22].forEach((px) => {
    const pipe = new THREE.Mesh(pipeGeo, alumSkidMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, 0.4, 2.15);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.4, 2.48);
    fl.visible = false;
    bodyTilt.add(pipe, fl);
    exhaustFlames.push(fl);
  });

  // Dakar Rally Cockpit
  const dashGeo = new THREE.BoxGeometry(1.32, 0.22, 0.34);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.54, 0.1);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.28, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.9, -0.44);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.33, 0.98, -0.26);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.33, 0.85, 0.18);
  seatL.rotation.x = 0.2;
  const seatR = seatL.clone();
  seatR.position.x = 0.33;
  const steeringWheel = buildSteeringWheel(0.15, matteBlackMat, alumSkidMat, redStripeMat, geometries);
  steeringWheel.position.set(-0.33, 1.0, -0.18);
  steeringWheel.rotation.x = -0.24;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Chunky All-Terrain Scorpion Dakar Tires + White Rally 5-Spoke Wheels
  const tireTex = createOffroadTireTexture();
  textures.push(tireTex);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1e2024,
    map: tireTex,
    bumpMap: tireTex,
    bumpScale: 0.035,
    roughness: 0.92,
    metalness: 0.02,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.86 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.385, 0.385, 0.28, 28),
    tireShoulder: new THREE.TorusGeometry(0.325, 0.068, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.215, 0.215, 0.25, 20),
    rimLip: new THREE.TorusGeometry(0.21, 0.018, 8, 24),
    spoke: new THREE.BoxGeometry(0.028, 0.2, 0.048),
    hub: new THREE.CylinderGeometry(0.058, 0.058, 0.042, 14),
    rotor: new THREE.CylinderGeometry(0.165, 0.165, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.068, 0.11, 0.078),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.91, 0.39, -1.28],
    [0.91, 0.39, -1.28],
    [-0.92, 0.39, 1.28],
    [0.92, 0.39, 1.28],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.39,
        width: 0.28,
        rimRadius: 0.215,
        spokeCount: 5,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: redStripeMat,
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
    rearWingGroup: dakarWingGroup,
    seatPos: { y: 0.72, z: 0.06 },
    seatX: 0.33,
    strutSpan: 0.38,
    sideSpan: 3.45,
    bumperSpan: 1.72,
    baseClearcoat: 0.72,
    baseRoughness: 0.25,
    baseTireHex: 0x1e2024,
    springHex: 0xf97316,
    bodyHalfWidth: 0.91,
    sideMaxX: 0.96,
    frontZ: -2.18,
    rearZ: 2.18,
    hoodY: 0.92,
    hoodZ: -1.42,
    roofY: 1.42,
    windshieldSpec: { y: 1.18, z: -0.5, rotX: -0.82, w: 1.28, h: 0.72 },
    frontParts: [frontSkid, towHook],
    rearParts: [rearSkid],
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
    factoryPaintHex: isPlayer ? 0xf1f5f9 : 0x5c6b57,
    factoryRimHex: 0xf8fafc,
    rearWingGroup: dakarWingGroup,
    wingPivotY: 0.96,
    wingPivotZ: 1.94,
    wingMode: 'dakar',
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
      hood: [0, 1.2, -0.78],
      cockpit: [-0.33, 1.24, 0.04],
      bumper: [0, 0.56, -2.2],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createLexusLfaModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  // Whitest White / Nürburgring Vibrant Orange factory coat
  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xf4f5f7 : 0xf97316,
    roughness: 0.16,
    metalness: 0.18,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.82,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    roughness: 0.36,
    metalness: 0.42,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0f1217,
    roughness: 0.78,
    metalness: 0.12,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 0.78,
  });
  const redInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.54,
    metalness: 0.06,
  });
  const orangeCaliperMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.28,
    metalness: 0.24,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.05,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.45,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.65,
    roughness: 0.12,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x3b0000,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.22,
    metalness: 0.84,
    envMapIntensity: 0.75,
  });

  materials.push(
    bodyPaint,
    carbonMat,
    matteBlackMat,
    titaniumMat,
    redInteriorMat,
    orangeCaliperMat,
    glassMat,
    lensGlassMat,
    headlightMat,
    brakeLightMat,
    rimMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.55, 4.75);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Sculpted long-hood V10 cab-rearward LFA silhouette
  const mainBodyGeo = createProfileExtrudeGeometry(
    [
      [-2.24, 0.2],
      [-2.18, 0.48],
      [-1.34, 0.72],
      [-0.58, 0.77],
      [-0.08, 1.15],
      [0.64, 1.15],
      [1.36, 0.9],
      [2.16, 0.83],
      [2.21, 0.26],
      [1.82, 0.16],
      [-1.88, 0.16],
    ],
    1.9,
    0.045,
    0.055
  );
  const frontSplitterGeo = new THREE.BoxGeometry(1.94, 0.04, 0.3);
  const frontCanardGeo = new THREE.BoxGeometry(0.14, 0.04, 0.24);
  const spindleGrilleGeo = new THREE.BoxGeometry(0.92, 0.22, 0.08);
  const cornerIntakeGeo = new THREE.BoxGeometry(0.32, 0.18, 0.1);
  const hoodSlitGeo = new THREE.BoxGeometry(0.56, 0.025, 0.06);
  const sideSkirtGeo = new THREE.BoxGeometry(0.1, 0.06, 2.32);
  const rearFenderDuctGeo = new THREE.BoxGeometry(0.12, 0.18, 0.44);
  const rearMeshGrilleGeo = new THREE.BoxGeometry(0.46, 0.24, 0.06);
  const rearDiffuserGeo = new THREE.BoxGeometry(1.78, 0.15, 0.22);
  const finGeo = new THREE.BoxGeometry(0.025, 0.12, 0.24);
  geometries.push(
    mainBodyGeo,
    frontSplitterGeo,
    frontCanardGeo,
    spindleGrilleGeo,
    cornerIntakeGeo,
    hoodSlitGeo,
    sideSkirtGeo,
    rearFenderDuctGeo,
    rearMeshGrilleGeo,
    rearDiffuserGeo,
    finGeo
  );

  const mainBody = new THREE.Mesh(mainBodyGeo, bodyPaint);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  const frontSplitter = new THREE.Mesh(frontSplitterGeo, carbonMat);
  frontSplitter.position.set(0, 0.17, -2.18);
  const spindleGrille = new THREE.Mesh(spindleGrilleGeo, matteBlackMat);
  spindleGrille.position.set(0, 0.29, -2.23);
  const hoodSlit = new THREE.Mesh(hoodSlitGeo, matteBlackMat);
  hoodSlit.position.set(0, 0.56, -1.94);
  const rearDiffuser = new THREE.Mesh(rearDiffuserGeo, carbonMat);
  rearDiffuser.position.set(0, 0.22, 2.15);
  bodyTilt.add(mainBody, frontSplitter, spindleGrille, hoodSlit, rearDiffuser);

  [-0.95, 0.95].forEach((x) => {
    const canard = new THREE.Mesh(frontCanardGeo, carbonMat);
    canard.position.set(x, 0.24, -2.14);
    canard.rotation.z = x < 0 ? 0.12 : -0.12;
    const skirt = new THREE.Mesh(sideSkirtGeo, carbonMat);
    skirt.position.set(x, 0.19, 0.0);
    const intake = new THREE.Mesh(cornerIntakeGeo, matteBlackMat);
    intake.position.set(x * 0.7, 0.29, -2.2);
    const fenderDuct = new THREE.Mesh(rearFenderDuctGeo, matteBlackMat);
    fenderDuct.position.set(x * 0.85, 0.83, 0.82);
    const rearGrille = new THREE.Mesh(rearMeshGrilleGeo, matteBlackMat);
    rearGrille.position.set(x * 0.68, 0.52, 2.2);
    bodyTilt.add(canard, skirt, intake, fenderDuct, rearGrille);
  });
  [-0.56, -0.28, 0.28, 0.56].forEach((fx) => {
    const fin = new THREE.Mesh(finGeo, carbonMat);
    fin.position.set(fx, 0.22, 2.17);
    bodyTilt.add(fin);
  });

  // Cabin glass & fastback rear glass
  const windshieldGeo = new THREE.PlaneGeometry(1.38, 0.82);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.52, 0.79],
      [-0.08, 1.11],
      [0.62, 1.11],
      [1.14, 0.91],
    ],
    1.5,
    0.01,
    0.01
  );
  const rearGlassGeo = new THREE.PlaneGeometry(1.18, 0.88);
  geometries.push(windshieldGeo, sideWinGeo, rearGlassGeo);

  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 0.94, -0.35);
  windshield.rotation.x = -1.04;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(0, 0.98, 1.06);
  rearGlass.rotation.x = -1.32;
  rearGlass.material.side = THREE.DoubleSide;
  bodyTilt.add(windshield, sideWins, rearGlass);

  // Swept LFA triangular projector headlights & crisp LED taillights
  const hlPodGeo = new THREE.BoxGeometry(0.36, 0.11, 0.24);
  const hlLensGeo = new THREE.BoxGeometry(0.38, 0.13, 0.04);
  const tailGeo = new THREE.BoxGeometry(0.46, 0.09, 0.06);
  geometries.push(hlPodGeo, hlLensGeo, tailGeo);

  [-0.68, 0.68].forEach((x) => {
    const hl = new THREE.Mesh(hlPodGeo, headlightMat);
    hl.position.set(x, 0.49, -2.06);
    hl.rotation.y = x < 0 ? 0.16 : -0.16;
    const lens = new THREE.Mesh(hlLensGeo, lensGlassMat);
    lens.position.set(x, 0.49, -2.18);
    lens.rotation.y = x < 0 ? 0.16 : -0.16;
    const tail = new THREE.Mesh(tailGeo, brakeLightMat);
    tail.position.set(x * 0.94, 0.7, 2.21);
    tail.rotation.z = x < 0 ? -0.06 : 0.06;
    bodyTilt.add(hl, lens, tail);
  });

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.68, 0.49, -2.2],
        [0.68, 0.49, -2.2],
      ],
      0xf0f9ff,
      138,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Iconic Inverted-Triangle Triple Center Titanium Exhaust + 3 Flames
  const pipeGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.22, 14);
  const flameGeo = new THREE.ConeGeometry(0.075, 0.58, 10);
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
  const triPipes: [number, number][] = [
    [-0.075, 0.42],
    [0.075, 0.42],
    [0, 0.34],
  ];
  triPipes.forEach(([px, py]) => {
    const p = new THREE.Mesh(pipeGeo, titaniumMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, py, 2.21);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, py, 2.55);
    fl.visible = false;
    bodyTilt.add(p, fl);
    exhaustFlames.push(fl);
  });

  // Carbon Nürburgring Rear Wing
  const lfaWingGroup = new THREE.Group();
  lfaWingGroup.position.set(0, 0.85, 2.04);
  const wingBladeGeo = new THREE.BoxGeometry(1.76, 0.04, 0.3);
  const wingEndGeo = new THREE.BoxGeometry(0.03, 0.14, 0.34);
  const wingStrutGeo = new THREE.BoxGeometry(0.045, 0.22, 0.16);
  geometries.push(wingBladeGeo, wingEndGeo, wingStrutGeo);

  const wingBlade = new THREE.Mesh(wingBladeGeo, carbonMat);
  wingBlade.position.set(0, 0.22, 0.04);
  wingBlade.rotation.x = 0.08;
  wingBlade.castShadow = true;
  lfaWingGroup.add(wingBlade);
  [-0.88, 0.88].forEach((x) => {
    const endPlate = new THREE.Mesh(wingEndGeo, carbonMat);
    endPlate.position.set(x, 0.2, 0.04);
    lfaWingGroup.add(endPlate);
  });
  [-0.44, 0.44].forEach((x) => {
    const strut = new THREE.Mesh(wingStrutGeo, carbonMat);
    strut.position.set(x, 0.1, 0.04);
    lfaWingGroup.add(strut);
  });
  bodyTilt.add(lfaWingGroup);

  // Cockpit (Red/Carbon Sport Trim + Digital Central LFA Tachometer)
  const dashGeo = new THREE.BoxGeometry(1.36, 0.22, 0.34);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.54, 0.11);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.3, 0.11);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.69, -0.36);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.33, 0.78, -0.18);
  const seatL = new THREE.Mesh(seatBackGeo, redInteriorMat);
  seatL.position.set(-0.33, 0.64, 0.22);
  seatL.rotation.x = 0.22;
  const seatR = seatL.clone();
  seatR.position.x = 0.33;
  const steeringWheel = buildSteeringWheel(0.15, carbonMat, titaniumMat, orangeCaliperMat, geometries);
  steeringWheel.position.set(-0.33, 0.78, -0.13);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // 10-Spoke Forged BBS/LFA Wheels + Carbon-Ceramic Rotors + Orange Calipers
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.84, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.36, metalness: 0.65 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.34, 0.34, 0.28, 28),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.058, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.24, 0.24, 0.26, 22),
    rimLip: new THREE.TorusGeometry(0.235, 0.015, 8, 24),
    spoke: new THREE.BoxGeometry(0.016, 0.22, 0.032),
    hub: new THREE.CylinderGeometry(0.054, 0.054, 0.045, 14),
    rotor: new THREE.CylinderGeometry(0.185, 0.185, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.13, 0.085),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.91, 0.34, -1.36],
    [0.91, 0.34, -1.36],
    [-0.94, 0.34, 1.38],
    [0.94, 0.34, 1.38],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.34,
        width: 0.28,
        rimRadius: 0.24,
        spokeCount: 10,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: orangeCaliperMat,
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
    rearWingGroup: lfaWingGroup,
    seatPos: { y: 0.49, z: 0.1 },
    seatX: 0.33,
    sideSpan: 3.7,
    bumperSpan: 1.82,
    baseClearcoat: 0.92,
    baseRoughness: 0.16,
    baseTireHex: 0x181a1e,
    springHex: 0xf97316,
    bodyHalfWidth: 0.95,
    sideMaxX: 0.97,
    frontZ: -2.26,
    rearZ: 2.24,
    hoodY: 0.68,
    hoodZ: -1.42,
    roofY: 1.15,
    windshieldSpec: { y: 0.94, z: -0.35, rotX: -1.04, w: 1.38, h: 0.82 },
    frontParts: [frontSplitter, spindleGrille],
    rearParts: [rearDiffuser],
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
    factoryPaintHex: isPlayer ? 0xf4f5f7 : 0xf97316,
    factoryRimHex: 0x334155,
    rearWingGroup: lfaWingGroup,
    wingPivotY: 0.85,
    wingPivotZ: 2.04,
    wingMode: 'lfa',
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
      hood: [0, 0.95, -0.75],
      cockpit: [-0.33, 0.96, 0.08],
      bumper: [0, 0.38, -2.3],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createPorscheGt3RsModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x1b64d8 : 0xd1d5db,
    roughness: 0.16,
    metalness: 0.22,
    clearcoat: 0.94,
    clearcoatRoughness: 0.07,
    envMapIntensity: 0.85,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x171a22,
    roughness: 0.36,
    metalness: 0.44,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x101318,
    roughness: 0.8,
    metalness: 0.1,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.86,
  });
  const yellowCaliperMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.28,
    metalness: 0.25,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.05,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.75,
    roughness: 0.12,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x3b0000,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xc29b53 : 0x1e293b,
    roughness: 0.24,
    metalness: 0.82,
    envMapIntensity: 0.78,
  });

  materials.push(
    bodyPaint,
    carbonMat,
    matteBlackMat,
    titaniumMat,
    yellowCaliperMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    rimMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.65, 4.75);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.024;
  root.add(shadowMesh);

  // 992 GT3 RS Sculpted Fastback Body Profile
  const hullGeo = createProfileExtrudeGeometry(
    [
      [-2.24, 0.2],
      [-2.18, 0.46],
      [-1.12, 0.72],
      [-0.78, 0.78],
      [-0.25, 1.21],
      [0.45, 1.22],
      [1.76, 0.84],
      [2.16, 0.78],
      [2.19, 0.26],
      [1.82, 0.16],
      [-1.92, 0.16],
    ],
    1.94,
    0.045,
    0.055
  );
  const carbonRoofGeo = new THREE.BoxGeometry(1.18, 0.035, 0.92);
  const carbonHoodGeo = new THREE.BoxGeometry(1.1, 0.03, 0.86);
  const splitterGeo = new THREE.BoxGeometry(2.02, 0.045, 0.36);
  const divePlaneGeo = new THREE.BoxGeometry(0.18, 0.04, 0.28);
  const sideSkirtGeo = new THREE.BoxGeometry(0.12, 0.07, 2.34);
  const louverGeo = new THREE.BoxGeometry(0.16, 0.035, 0.42);
  const diffuserGeo = new THREE.BoxGeometry(1.82, 0.16, 0.24);
  const mirrorGeo = new THREE.BoxGeometry(0.16, 0.08, 0.12);
  geometries.push(
    hullGeo,
    carbonRoofGeo,
    carbonHoodGeo,
    splitterGeo,
    divePlaneGeo,
    sideSkirtGeo,
    louverGeo,
    diffuserGeo,
    mirrorGeo
  );

  const hull = new THREE.Mesh(hullGeo, bodyPaint);
  hull.castShadow = true;
  hull.receiveShadow = true;
  const carbonRoof = new THREE.Mesh(carbonRoofGeo, carbonMat);
  carbonRoof.position.set(0, 1.225, 0.12);
  const carbonHood = new THREE.Mesh(carbonHoodGeo, carbonMat);
  carbonHood.position.set(0, 0.65, -1.52);
  carbonHood.rotation.x = 0.16;
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.165, -2.18);
  const diffuser = new THREE.Mesh(diffuserGeo, carbonMat);
  diffuser.position.set(0, 0.22, 2.15);
  bodyTilt.add(hull, carbonRoof, carbonHood, splitter, diffuser);

  [-0.99, 0.99].forEach((x) => {
    const canard = new THREE.Mesh(divePlaneGeo, carbonMat);
    canard.position.set(x, 0.28, -2.1);
    canard.rotation.z = x < 0 ? 0.15 : -0.15;
    const skirt = new THREE.Mesh(sideSkirtGeo, carbonMat);
    skirt.position.set(x, 0.185, 0.02);
    const louver = new THREE.Mesh(louverGeo, matteBlackMat);
    louver.position.set(x * 0.78, 0.74, -1.32);
    const mirror = new THREE.Mesh(mirrorGeo, carbonMat);
    mirror.position.set(x * 0.92, 0.88, -0.58);
    bodyTilt.add(canard, skirt, louver, mirror);
  });

  // Roof aero flow fins
  [-0.44, 0.44].forEach((rx) => {
    const fin = new THREE.Mesh(louverGeo, carbonMat);
    fin.position.set(rx, 1.255, 0.14);
    fin.scale.set(0.35, 1.1, 1.8);
    bodyTilt.add(fin);
  });

  // Windshield & Side Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.32, 0.74);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.72, 0.81],
      [-0.24, 1.17],
      [0.42, 1.18],
      [1.38, 0.88],
    ],
    1.48,
    0.01,
    0.01
  );
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.0, -0.52);
  windshield.rotation.x = -0.84;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, sideWins);

  // Iconic Round Frog-Eye Headlights + Full-Width 992 LED Rear Lightbar
  const hlGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.07, 16);
  const lightBarGeo = new THREE.BoxGeometry(1.6, 0.06, 0.06);
  geometries.push(hlGeo, lightBarGeo);
  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.rotation.x = Math.PI / 2 - 0.36;
    hl.position.set(lx, 0.62, -1.96);
    bodyTilt.add(hl);
  });
  const lightBar = new THREE.Mesh(lightBarGeo, brakeLightMat);
  lightBar.position.set(0, 0.62, 2.18);
  bodyTilt.add(lightBar);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.66, 0.62, -2.08],
        [0.66, 0.62, -2.08],
      ],
      0xf0f9ff,
      140,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Towering Swan-Neck Active DRS GT3 RS Rear Wing
  const gt3WingGroup = new THREE.Group();
  gt3WingGroup.position.set(0, 0.82, 2.02);
  const wingMainGeo = new THREE.BoxGeometry(1.96, 0.045, 0.36);
  const wingDrsGeo = new THREE.BoxGeometry(1.94, 0.035, 0.18);
  const wingEndGeo = new THREE.BoxGeometry(0.035, 0.24, 0.48);
  const swanPylonGeo = new THREE.BoxGeometry(0.05, 0.56, 0.18);
  geometries.push(wingMainGeo, wingDrsGeo, wingEndGeo, swanPylonGeo);

  const wingMain = new THREE.Mesh(wingMainGeo, carbonMat);
  wingMain.position.set(0, 0.52, 0.06);
  wingMain.rotation.x = 0.06;
  wingMain.castShadow = true;
  const wingDrs = new THREE.Mesh(wingDrsGeo, bodyPaint);
  wingDrs.position.set(0, 0.6, 0.22);
  wingDrs.rotation.x = 0.22;
  gt3WingGroup.add(wingMain, wingDrs);
  [-0.98, 0.98].forEach((wx) => {
    const endPlate = new THREE.Mesh(wingEndGeo, carbonMat);
    endPlate.position.set(wx, 0.52, 0.12);
    gt3WingGroup.add(endPlate);
  });
  [-0.44, 0.44].forEach((wx) => {
    const pylon = new THREE.Mesh(swanPylonGeo, matteBlackMat);
    pylon.position.set(wx, 0.28, -0.02);
    pylon.rotation.x = 0.18;
    gt3WingGroup.add(pylon);
  });
  bodyTilt.add(gt3WingGroup);

  // Twin Center Exhaust + Flames
  const pipeGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.22, 14);
  const flameGeo = new THREE.ConeGeometry(0.085, 0.55, 10);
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
  [-0.085, 0.085].forEach((px) => {
    const p = new THREE.Mesh(pipeGeo, titaniumMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, 0.24, 2.2);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.24, 2.52);
    fl.visible = false;
    bodyTilt.add(p, fl);
    exhaustFlames.push(fl);
  });

  // Cockpit
  const dashGeo = new THREE.BoxGeometry(1.34, 0.22, 0.34);
  const seatBackGeo = new THREE.BoxGeometry(0.4, 0.54, 0.11);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.3, 0.11);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.72, -0.44);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.33, 0.81, -0.26);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.33, 0.67, 0.18);
  seatL.rotation.x = 0.22;
  const seatR = seatL.clone();
  seatR.position.x = 0.33;
  const steeringWheel = buildSteeringWheel(0.15, carbonMat, titaniumMat, yellowCaliperMat, geometries);
  steeringWheel.position.set(-0.33, 0.82, -0.18);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Forged Center-Lock Motorsport Wheels
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.82, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.35, metalness: 0.65 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.35, 0.35, 0.3, 28),
    tireShoulder: new THREE.TorusGeometry(0.295, 0.058, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.245, 0.245, 0.28, 22),
    rimLip: new THREE.TorusGeometry(0.24, 0.016, 8, 24),
    spoke: new THREE.BoxGeometry(0.016, 0.225, 0.032),
    hub: new THREE.CylinderGeometry(0.056, 0.056, 0.048, 14),
    rotor: new THREE.CylinderGeometry(0.19, 0.19, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.13, 0.085),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.93, 0.35, -1.3],
    [0.93, 0.35, -1.3],
    [-0.96, 0.35, 1.3],
    [0.96, 0.35, 1.3],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.35,
        width: 0.3,
        rimRadius: 0.245,
        spokeCount: 10,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: yellowCaliperMat,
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
    rearWingGroup: gt3WingGroup,
    seatPos: { y: 0.52, z: 0.08 },
    seatX: 0.33,
    sideSpan: 3.65,
    bumperSpan: 1.85,
    baseClearcoat: 0.94,
    baseRoughness: 0.16,
    baseTireHex: 0x16181d,
    springHex: 0xfacc15,
    bodyHalfWidth: 0.97,
    sideMaxX: 0.99,
    frontZ: -2.24,
    rearZ: 2.2,
    hoodY: 0.72,
    hoodZ: -1.48,
    roofY: 1.24,
    windshieldSpec: { y: 1.0, z: -0.52, rotX: -0.84, w: 1.32, h: 0.74 },
    frontParts: [splitter],
    hoodParts: [carbonHood],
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
    factoryPaintHex: isPlayer ? 0x1b64d8 : 0xd1d5db,
    factoryRimHex: isPlayer ? 0xc29b53 : 0x1e293b,
    rearWingGroup: gt3WingGroup,
    wingPivotY: 0.82,
    wingPivotZ: 2.02,
    wingMode: 'gt3rs',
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
      hood: [0, 1.0, -0.82],
      cockpit: [-0.33, 1.04, 0.04],
      bumper: [0, 0.38, -2.28],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createFordRaptorRModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xe64d19 : 0xb8c0c8,
    roughness: 0.26,
    metalness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.7,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.86,
    metalness: 0.08,
  });
  const alumSkidMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.34,
    metalness: 0.82,
  });
  const foxOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.32,
    metalness: 0.35,
  });
  const amberMarkerMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.75,
    roughness: 0.18,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.85,
    roughness: 0.14,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x3b0000,
    emissiveIntensity: 0.55,
    roughness: 0.22,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x262b34,
    roughness: 0.36,
    metalness: 0.72,
  });

  materials.push(
    bodyPaint,
    matteBlackMat,
    alumSkidMat,
    foxOrangeMat,
    amberMarkerMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    rimMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.8, 5.55);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Muscular Crew-Cab + Trophy Bed Baja Truck Silhouette
  const truckHullGeo = createProfileExtrudeGeometry(
    [
      [-2.58, 0.62],
      [-2.54, 1.32],
      [-1.08, 1.4],
      [-0.64, 1.98],
      [0.64, 1.98],
      [0.72, 1.38],
      [2.52, 1.38],
      [2.56, 0.68],
    ],
    2.04,
    0.045,
    0.055
  );
  const hoodScoopGeo = new THREE.BoxGeometry(1.12, 0.1, 0.95);
  const archFlareGeo = createProfileExtrudeGeometry(
    [
      [-0.58, 0.44],
      [-0.5, 1.12],
      [0.5, 1.12],
      [0.58, 0.44],
      [0.42, 0.44],
      [0.3, 0.88],
      [-0.3, 0.88],
      [-0.42, 0.44],
    ],
    0.22,
    0.02,
    0.02
  );
  const skidPlateGeo = new THREE.BoxGeometry(1.56, 0.08, 0.56);
  const frontBumperGeo = new THREE.BoxGeometry(2.26, 0.24, 0.34);
  const grilleGeo = new THREE.BoxGeometry(1.42, 0.38, 0.1);
  const markerGeo = new THREE.BoxGeometry(0.14, 0.06, 0.06);
  const stepBarGeo = new THREE.BoxGeometry(0.14, 0.08, 2.02);
  const mirrorGeo = new THREE.BoxGeometry(0.22, 0.14, 0.14);
  geometries.push(
    truckHullGeo,
    hoodScoopGeo,
    archFlareGeo,
    skidPlateGeo,
    frontBumperGeo,
    grilleGeo,
    markerGeo,
    stepBarGeo,
    mirrorGeo
  );

  const truckHull = new THREE.Mesh(truckHullGeo, bodyPaint);
  truckHull.castShadow = true;
  truckHull.receiveShadow = true;
  const hoodScoop = new THREE.Mesh(hoodScoopGeo, matteBlackMat);
  hoodScoop.position.set(0, 1.4, -1.62);
  const frontSkid = new THREE.Mesh(skidPlateGeo, alumSkidMat);
  frontSkid.position.set(0, 0.46, -2.42);
  frontSkid.rotation.x = -0.34;
  const frontBumper = new THREE.Mesh(frontBumperGeo, matteBlackMat);
  frontBumper.position.set(0, 0.68, -2.55);
  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 1.08, -2.56);
  bodyTilt.add(truckHull, hoodScoop, frontSkid, frontBumper, grille);

  // Iconic Raptor 3 Amber Grille Marker Lights
  [-0.22, 0, 0.22].forEach((mx) => {
    const led = new THREE.Mesh(markerGeo, amberMarkerMat);
    led.position.set(mx, 1.24, -2.6);
    bodyTilt.add(led);
  });

  // Widebody Flared Fender Arches + Running Boards + Tow Mirrors
  [
    [-1.08, -1.58],
    [1.08, -1.58],
    [-1.08, 1.56],
    [1.08, 1.56],
  ].forEach(([fx, fz]) => {
    const flare = new THREE.Mesh(archFlareGeo, matteBlackMat);
    flare.position.set(fx, 0, fz);
    flare.castShadow = true;
    bodyTilt.add(flare);
  });
  [-1.06, 1.06].forEach((sx) => {
    const step = new THREE.Mesh(stepBarGeo, matteBlackMat);
    step.position.set(sx, 0.56, -0.05);
    const mirror = new THREE.Mesh(mirrorGeo, matteBlackMat);
    mirror.position.set(sx * 1.04, 1.48, -0.82);
    bodyTilt.add(step, mirror);
  });

  // Windshield & Side Cab Windows
  const windshieldGeo = new THREE.PlaneGeometry(1.56, 0.72);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.86, 1.44],
      [-0.58, 1.9],
      [0.58, 1.9],
      [0.64, 1.44],
    ],
    1.78,
    0.01,
    0.01
  );
  geometries.push(windshieldGeo, sideWinGeo);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.69, -0.86);
  windshield.rotation.x = -0.68;
  windshield.material.side = THREE.DoubleSide;
  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, sideWins);

  // C-Clamp Raptor LED Headlights + Amber Roof Lightbar + Tailgate Lamps
  const hlGeo = new THREE.BoxGeometry(0.32, 0.24, 0.08);
  const lightBarHousingGeo = new THREE.BoxGeometry(1.48, 0.09, 0.11);
  const lightBarLensGeo = new THREE.BoxGeometry(1.4, 0.055, 0.03);
  const tailGeo = new THREE.BoxGeometry(0.18, 0.38, 0.08);
  geometries.push(hlGeo, lightBarHousingGeo, lightBarLensGeo, tailGeo);

  [-0.88, 0.88].forEach((lx) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(lx, 1.08, -2.56);
    const tl = new THREE.Mesh(tailGeo, brakeLightMat);
    tl.position.set(lx * 1.04, 1.12, 2.55);
    bodyTilt.add(hl, tl);
  });

  const roofBarHousing = new THREE.Mesh(lightBarHousingGeo, matteBlackMat);
  roofBarHousing.position.set(0, 2.04, -0.58);
  const roofBarLens = new THREE.Mesh(lightBarLensGeo, amberMarkerMat);
  roofBarLens.position.set(0, 2.04, -0.64);
  bodyTilt.add(roofBarHousing, roofBarLens);

  // Baja Tubular Chase Rack + Dual Angled Full-Size Spare Tires in Bed
  const barGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.65, 10);
  const spareTireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20);
  const spareRimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.29, 14);
  geometries.push(barGeo, spareTireGeo, spareRimGeo);

  const chaseBarTop = new THREE.Mesh(barGeo, matteBlackMat);
  chaseBarTop.rotation.z = Math.PI / 2;
  chaseBarTop.position.set(0, 1.95, 1.02);
  bodyTilt.add(chaseBarTop);
  [-0.84, 0.84].forEach((bx) => {
    const post = new THREE.Mesh(barGeo, matteBlackMat);
    post.scale.set(1, 0.45, 1);
    post.position.set(bx, 1.62, 1.02);
    const strut = new THREE.Mesh(barGeo, matteBlackMat);
    strut.scale.set(1, 0.72, 1);
    strut.rotation.x = -0.82;
    strut.position.set(bx, 1.68, 1.52);
    bodyTilt.add(post, strut);
  });

  [-0.44, 0.44].forEach((sx) => {
    const st = new THREE.Mesh(spareTireGeo, matteBlackMat);
    st.rotation.x = 0.65;
    st.position.set(sx, 1.52, 1.72);
    const sr = new THREE.Mesh(spareRimGeo, rimMat);
    sr.rotation.x = 0.65;
    sr.position.set(sx, 1.52, 1.72);
    bodyTilt.add(st, sr);
  });

  // Optional Tailgate Baja Spoiler Wing (shown when upgraded in Garage)
  const raptorWingGroup = new THREE.Group();
  raptorWingGroup.position.set(0, 1.4, 2.38);
  const rWingGeo = new THREE.BoxGeometry(1.94, 0.055, 0.34);
  const rWingEndGeo = new THREE.BoxGeometry(0.04, 0.22, 0.38);
  geometries.push(rWingGeo, rWingEndGeo);
  const rWing = new THREE.Mesh(rWingGeo, matteBlackMat);
  rWing.position.set(0, 0.35, 0.04);
  rWing.rotation.x = 0.08;
  raptorWingGroup.add(rWing);
  [-0.96, 0.96].forEach((wx) => {
    const ep = new THREE.Mesh(rWingEndGeo, foxOrangeMat);
    ep.position.set(wx, 0.25, 0.04);
    raptorWingGroup.add(ep);
  });
  bodyTilt.add(raptorWingGroup);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.86, 1.08, -2.62],
        [0.86, 1.08, -2.62],
      ],
      0xfff6d6,
      140,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Dual V8 Exhaust + Flames
  const pipeGeo = new THREE.CylinderGeometry(0.068, 0.064, 0.26, 12);
  const flameGeo = new THREE.ConeGeometry(0.11, 0.6, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff7711,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.68, 0.68].forEach((px) => {
    const pipe = new THREE.Mesh(pipeGeo, alumSkidMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, 0.54, 2.58);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.54, 2.92);
    fl.visible = false;
    bodyTilt.add(pipe, fl);
    exhaustFlames.push(fl);
  });

  // Elevated Cockpit
  const dashGeo = new THREE.BoxGeometry(1.62, 0.26, 0.38);
  const seatBackGeo = new THREE.BoxGeometry(0.46, 0.58, 0.12);
  const gaugeTex = createGaugeClusterTexture('rally');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.32, 0.12);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 1.38, -0.78);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.42, 1.48, -0.58);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.42, 1.32, -0.1);
  seatL.rotation.x = 0.16;
  const seatR = seatL.clone();
  seatR.position.x = 0.42;
  const steeringWheel = buildSteeringWheel(0.16, matteBlackMat, alumSkidMat, foxOrangeMat, geometries);
  steeringWheel.position.set(-0.42, 1.5, -0.44);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Massive 37" BFGoodrich Baja All-Terrain Tires + Beadlock Wheels
  const tireTex = createOffroadTireTexture();
  textures.push(tireTex);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1d1f24,
    map: tireTex,
    bumpMap: tireTex,
    bumpScale: 0.042,
    roughness: 0.92,
    metalness: 0.02,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.3, metalness: 0.84 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.455, 0.455, 0.35, 28),
    tireShoulder: new THREE.TorusGeometry(0.385, 0.078, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.24, 0.24, 0.3, 20),
    rimLip: new THREE.TorusGeometry(0.235, 0.022, 8, 24),
    spoke: new THREE.BoxGeometry(0.032, 0.22, 0.052),
    hub: new THREE.CylinderGeometry(0.068, 0.068, 0.05, 14),
    rotor: new THREE.CylinderGeometry(0.18, 0.18, 0.045, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.12, 0.085),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-1.08, 0.46, -1.58],
    [1.08, 0.46, -1.58],
    [-1.08, 0.46, 1.56],
    [1.08, 0.46, 1.56],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.46,
        width: 0.35,
        rimRadius: 0.24,
        spokeCount: 6,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: foxOrangeMat,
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
      s.intensity = on ? 56 : 0;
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
    rearWingGroup: raptorWingGroup,
    seatPos: { y: 1.18, z: -0.22 },
    seatX: 0.42,
    strutSpan: 0.44,
    sideSpan: 4.15,
    bumperSpan: 2.04,
    baseClearcoat: 0.72,
    baseRoughness: 0.26,
    baseTireHex: 0x1d1f24,
    springHex: 0xf97316,
    bodyHalfWidth: 1.04,
    sideMaxX: 1.12,
    frontZ: -2.58,
    rearZ: 2.56,
    hoodY: 1.38,
    hoodZ: -1.72,
    roofY: 2.0,
    windshieldSpec: { y: 1.69, z: -0.86, rotX: -0.68, w: 1.56, h: 0.72 },
    frontParts: [frontSkid, frontBumper, grille],
    hoodParts: [hoodScoop],
    rearParts: [raptorWingGroup],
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
    factoryPaintHex: isPlayer ? 0xe64d19 : 0xb8c0c8,
    factoryRimHex: 0x262b34,
    rearWingGroup: raptorWingGroup,
    wingPivotY: 1.4,
    wingPivotZ: 2.38,
    wingMode: 'raptor',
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
      hood: [0, 1.56, -0.95],
      cockpit: [-0.42, 1.68, -0.05],
      bumper: [0, 0.72, -2.65],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createChargerDragModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x11131a : 0x3b0d14,
    roughness: 0.2,
    metalness: 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.85,
  });
  const stripeMat = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xf97316 : 0xe5e7eb,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.7,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.14,
    metalness: 0.94,
    envMapIntensity: 0.95,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.82, metalness: 0.1 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x1e232c, roughness: 0.42, metalness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.16,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
  });
  const redAccentMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.2 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.6,
    roughness: 0.1,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x550000,
    emissive: 0x1a0000,
    emissiveIntensity: 0.3,
    roughness: 0.25,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.22,
    metalness: 0.88,
  });
  materials.push(
    bodyPaint,
    stripeMat,
    chromeMat,
    matteBlackMat,
    carbonMat,
    glassMat,
    redAccentMat,
    headlightMat,
    brakeLightMat,
    rimMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false });
  materials.push(shadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.55, 5.4);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Classic 1970 Charger R/T Fastback Muscular Profile (slightly raked stance)
  const hullGeo = createProfileExtrudeGeometry(
    [
      [-2.48, 0.34],
      [-2.45, 0.88],
      [-0.95, 0.96],
      [-0.48, 1.38],
      [0.62, 1.38],
      [1.45, 1.04],
      [2.42, 0.98],
      [2.46, 0.42],
    ],
    1.94,
    0.04,
    0.045
  );
  const rearArchFlareGeo = new THREE.BoxGeometry(0.16, 0.56, 1.18);
  const frontSplitterGeo = new THREE.BoxGeometry(1.98, 0.08, 0.36);
  const grilleGeo = new THREE.BoxGeometry(1.78, 0.26, 0.12);
  const stripeRearGeo = new THREE.BoxGeometry(1.98, 0.42, 0.36);
  const stripeHoodGeo = new THREE.BoxGeometry(0.32, 0.02, 1.48);
  const tailPanelGeo = new THREE.BoxGeometry(1.78, 0.2, 0.08);
  geometries.push(hullGeo, rearArchFlareGeo, frontSplitterGeo, grilleGeo, stripeRearGeo, stripeHoodGeo, tailPanelGeo);

  const hull = new THREE.Mesh(hullGeo, bodyPaint);
  hull.castShadow = true;
  hull.receiveShadow = true;
  const frontSplitter = new THREE.Mesh(frontSplitterGeo, carbonMat);
  frontSplitter.position.set(0, 0.26, -2.42);
  const grille = new THREE.Mesh(grilleGeo, chromeMat);
  grille.position.set(0, 0.66, -2.46);
  const bumbleStripe = new THREE.Mesh(stripeRearGeo, stripeMat);
  bumbleStripe.position.set(0, 0.78, 1.98);
  const hoodStripe = new THREE.Mesh(stripeHoodGeo, stripeMat);
  hoodStripe.position.set(0, 0.95, -1.68);
  const tailBar = new THREE.Mesh(tailPanelGeo, brakeLightMat);
  tailBar.position.set(0, 0.72, 2.45);
  bodyTilt.add(hull, frontSplitter, grille, bumbleStripe, hoodStripe, tailBar);

  [-0.94, 0.94].forEach((sx) => {
    const flare = new THREE.Mesh(rearArchFlareGeo, bodyPaint);
    flare.position.set(sx, 0.64, 1.48);
    bodyTilt.add(flare);
  });

  // Towering Chrome Supercharger Blower & Triple Bug-Catcher Scoop on Hood
  const blowerBaseGeo = new THREE.BoxGeometry(0.46, 0.26, 0.68);
  const blowerSnoutGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.36, 12);
  const scoopGeo = new THREE.BoxGeometry(0.5, 0.2, 0.48);
  const butterflyGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12);
  geometries.push(blowerBaseGeo, blowerSnoutGeo, scoopGeo, butterflyGeo);

  const blowerBase = new THREE.Mesh(blowerBaseGeo, chromeMat);
  blowerBase.position.set(0, 1.06, -1.38);
  blowerBase.castShadow = true;
  const blowerSnout = new THREE.Mesh(blowerSnoutGeo, chromeMat);
  blowerSnout.rotation.x = Math.PI / 2;
  blowerSnout.position.set(0, 1.04, -1.78);
  const bugCatcher = new THREE.Mesh(scoopGeo, chromeMat);
  bugCatcher.position.set(0, 1.29, -1.36);
  bodyTilt.add(blowerBase, blowerSnout, bugCatcher);
  [-0.14, 0, 0.14].forEach((bx) => {
    const valve = new THREE.Mesh(butterflyGeo, redAccentMat);
    valve.rotation.x = Math.PI / 2;
    valve.position.set(bx, 1.29, -1.6);
    bodyTilt.add(valve);
  });

  // Windows & Quad Headlights
  const windGeo = new THREE.PlaneGeometry(1.52, 0.58);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.82, 0.98],
      [-0.44, 1.34],
      [0.58, 1.34],
      [1.08, 1.02],
    ],
    1.76,
    0.01,
    0.01
  );
  const hlGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.06, 14);
  geometries.push(windGeo, sideWinGeo, hlGeo);
  const wind = new THREE.Mesh(windGeo, glassMat);
  wind.position.set(0, 1.18, -0.72);
  wind.rotation.x = -0.82;
  wind.material.side = THREE.DoubleSide;
  const sideWin = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(wind, sideWin);
  [-0.74, -0.56, 0.56, 0.74].forEach((lx) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(lx, 0.66, -2.51);
    bodyTilt.add(hl);
  });

  // Tubular Rear Wheelie Bars + Twin Drag Parachute Packs
  const wBarGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8);
  const wWheelGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12);
  const chutePackGeo = new THREE.BoxGeometry(0.24, 0.22, 0.22);
  geometries.push(wBarGeo, wWheelGeo, chutePackGeo);
  [-0.44, 0.44].forEach((wx) => {
    const bar = new THREE.Mesh(wBarGeo, chromeMat);
    bar.rotation.x = Math.PI / 2 - 0.14;
    bar.position.set(wx, 0.24, 2.86);
    const wheel = new THREE.Mesh(wWheelGeo, matteBlackMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.14, 3.35);
    const chute = new THREE.Mesh(chutePackGeo, redAccentMat);
    chute.position.set(wx * 0.78, 0.66, 2.52);
    bodyTilt.add(bar, wheel, chute);
  });

  // Optional Pro-Mod Aluminum Drag Wing
  const dragWingGroup = new THREE.Group();
  dragWingGroup.position.set(0, 1.0, 2.38);
  const dwDeckGeo = new THREE.BoxGeometry(1.88, 0.04, 0.46);
  const dwSpillGeo = new THREE.BoxGeometry(0.03, 0.22, 0.5);
  geometries.push(dwDeckGeo, dwSpillGeo);
  const dwDeck = new THREE.Mesh(dwDeckGeo, carbonMat);
  dwDeck.rotation.x = 0.08;
  dragWingGroup.add(dwDeck);
  [-0.93, 0.93].forEach((wx) => {
    const sp = new THREE.Mesh(dwSpillGeo, stripeMat);
    sp.position.set(wx, -0.06, 0);
    dragWingGroup.add(sp);
  });
  bodyTilt.add(dragWingGroup);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.65, 0.66, -2.52],
        [0.65, 0.66, -2.52],
      ],
      0xe0f2fe,
      140,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Side Fender Exit Drag Zoomies / Rear Dump Pipes + Flames
  const pipeGeo = new THREE.CylinderGeometry(0.06, 0.055, 0.3, 12);
  const flameGeo = new THREE.ConeGeometry(0.11, 0.65, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff6600,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);
  const exhaustFlames: THREE.Mesh[] = [];
  [-0.58, 0.58].forEach((px) => {
    const pipe = new THREE.Mesh(pipeGeo, chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, 0.25, 2.48);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.25, 2.84);
    fl.visible = false;
    bodyTilt.add(pipe, fl);
    exhaustFlames.push(fl);
  });

  // Interior + Steering Wheel
  const dashGeo = new THREE.BoxGeometry(1.48, 0.22, 0.36);
  const seatGeo = new THREE.BoxGeometry(0.42, 0.56, 0.12);
  geometries.push(dashGeo, seatGeo);
  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.88, -0.58);
  const seatL = new THREE.Mesh(seatGeo, matteBlackMat);
  seatL.position.set(-0.36, 0.78, 0.08);
  seatL.rotation.x = 0.16;
  const seatR = seatL.clone();
  seatR.position.x = 0.36;
  const steeringWheel = buildSteeringWheel(0.16, matteBlackMat, chromeMat, stripeMat, geometries);
  steeringWheel.position.set(-0.36, 0.94, -0.34);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, seatL, seatR, steeringWheel);

  // Staggered Big & Little Drag Slicks
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.86, metalness: 0.04 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 });
  materials.push(tireMat, rotorMat);

  const frontWheelGeo = {
    tireCore: new THREE.CylinderGeometry(0.33, 0.33, 0.19, 26),
    tireShoulder: new THREE.TorusGeometry(0.285, 0.048, 10, 26),
    rimBarrel: new THREE.CylinderGeometry(0.21, 0.21, 0.17, 18),
    rimLip: new THREE.TorusGeometry(0.205, 0.018, 8, 22),
    spoke: new THREE.BoxGeometry(0.028, 0.19, 0.04),
    hub: new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12),
    rotor: new THREE.CylinderGeometry(0.15, 0.15, 0.035, 16),
    caliper: new THREE.BoxGeometry(0.06, 0.1, 0.07),
  };
  const rearWheelGeo = {
    tireCore: new THREE.CylinderGeometry(0.43, 0.43, 0.44, 30),
    tireShoulder: new THREE.TorusGeometry(0.355, 0.082, 10, 30),
    rimBarrel: new THREE.CylinderGeometry(0.21, 0.21, 0.36, 20),
    rimLip: new THREE.TorusGeometry(0.205, 0.022, 8, 24),
    spoke: new THREE.BoxGeometry(0.034, 0.19, 0.055),
    hub: new THREE.CylinderGeometry(0.065, 0.065, 0.05, 14),
    rotor: new THREE.CylinderGeometry(0.16, 0.16, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.07, 0.11, 0.08),
  };
  Object.values(frontWheelGeo).forEach((g) => geometries.push(g));
  Object.values(rearWheelGeo).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.88, 0.34, -1.56],
    [0.88, 0.34, -1.56],
    [-0.92, 0.43, 1.48],
    [0.92, 0.43, 1.48],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z], idx) => {
    const isRear = idx >= 2;
    const built = buildDetailedWheel(
      {
        radius: isRear ? 0.43 : 0.34,
        width: isRear ? 0.44 : 0.19,
        rimRadius: 0.21,
        spokeCount: 5,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: redAccentMat,
        isLeft: x < 0,
      },
      isRear ? rearWheelGeo : frontWheelGeo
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
    rearWingGroup: dragWingGroup,
    seatPos: { y: 0.62, z: 0.04 },
    seatX: 0.36,
    sideSpan: 4.1,
    bumperSpan: 1.88,
    baseClearcoat: 0.85,
    baseRoughness: 0.2,
    baseTireHex: 0x121418,
    springHex: 0xf97316,
    bodyHalfWidth: 0.96,
    frontZ: -2.48,
    rearZ: 2.46,
    hoodY: 0.94,
    hoodZ: -1.6,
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
    factoryPaintHex: isPlayer ? 0x11131a : 0x3b0d14,
    factoryRimHex: 0xd4d4d8,
    rearWingGroup: dragWingGroup,
    wingPivotY: 1.0,
    wingPivotZ: 2.38,
    wingMode: 'charger_drag',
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
      hood: [0, 1.18, -0.78],
      cockpit: [-0.36, 1.12, 0.08],
      bumper: [0, 0.48, -2.52],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createGtrDragModel(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0xeef2f7 : 0x1d4ed8,
    roughness: 0.16,
    metalness: 0.18,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.9,
  });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.36, metalness: 0.38 });
  const alphaBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.25, metalness: 0.45 });
  const matteBlackMat = new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.8, metalness: 0.12 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ee, roughness: 0.16, metalness: 0.92 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x08101c,
    roughness: 0.06,
    metalness: 0.16,
    transparent: true,
    opacity: 0.4,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    emissive: 0xbae6fd,
    emissiveIntensity: 1.7,
    roughness: 0.1,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x550000,
    emissive: 0x1a0000,
    emissiveIntensity: 0.3,
    roughness: 0.2,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.26,
    metalness: 0.78,
  });
  materials.push(
    bodyPaint,
    carbonMat,
    alphaBlueMat,
    matteBlackMat,
    chromeMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    rimMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false });
  materials.push(shadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.55, 5.2);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // GT-R R35 Alpha-20 Widebody Silhouette
  const hullGeo = createProfileExtrudeGeometry(
    [
      [-2.38, 0.28],
      [-2.34, 0.84],
      [-0.98, 0.94],
      [-0.45, 1.32],
      [0.62, 1.32],
      [1.36, 1.02],
      [2.28, 0.94],
      [2.34, 0.34],
    ],
    1.94,
    0.04,
    0.045
  );
  const carbonHoodGeo = new THREE.BoxGeometry(1.52, 0.04, 1.32);
  const splitterGeo = new THREE.BoxGeometry(2.04, 0.06, 0.4);
  const grilleGeo = new THREE.BoxGeometry(1.18, 0.38, 0.08);
  const intercoolerGeo = new THREE.BoxGeometry(1.06, 0.3, 0.1);
  const wideFlareGeo = new THREE.BoxGeometry(0.14, 0.44, 0.95);
  const chuteGeo = new THREE.BoxGeometry(0.28, 0.22, 0.24);
  geometries.push(hullGeo, carbonHoodGeo, splitterGeo, grilleGeo, intercoolerGeo, wideFlareGeo, chuteGeo);

  const hull = new THREE.Mesh(hullGeo, bodyPaint);
  hull.castShadow = true;
  hull.receiveShadow = true;
  const carbonHood = new THREE.Mesh(carbonHoodGeo, carbonMat);
  carbonHood.position.set(0, 0.93, -1.58);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.22, -2.28);
  const grille = new THREE.Mesh(grilleGeo, matteBlackMat);
  grille.position.set(0, 0.56, -2.36);
  const intercooler = new THREE.Mesh(intercoolerGeo, chromeMat);
  intercooler.position.set(0, 0.56, -2.32);
  const dragChute = new THREE.Mesh(chuteGeo, alphaBlueMat);
  dragChute.position.set(0, 0.62, 2.42);
  bodyTilt.add(hull, carbonHood, splitter, grille, intercooler, dragChute);

  [
    [-0.96, -1.42],
    [0.96, -1.42],
    [-0.98, 1.44],
    [0.98, 1.44],
  ].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(wideFlareGeo, carbonMat);
    f.position.set(fx, 0.56, fz);
    bodyTilt.add(f);
  });

  // Glass + GT-R Headlights + Quad Signature Circular Taillights
  const windGeo = new THREE.PlaneGeometry(1.52, 0.62);
  const sideWinGeo = createProfileExtrudeGeometry(
    [
      [-0.86, 0.95],
      [-0.42, 1.29],
      [0.58, 1.29],
      [1.12, 1.0],
    ],
    1.76,
    0.01,
    0.01
  );
  const hlGeo = new THREE.BoxGeometry(0.22, 0.14, 0.18);
  const tailRingGeo = new THREE.TorusGeometry(0.085, 0.025, 8, 18);
  geometries.push(windGeo, sideWinGeo, hlGeo, tailRingGeo);

  const wind = new THREE.Mesh(windGeo, glassMat);
  wind.position.set(0, 1.15, -0.7);
  wind.rotation.x = -0.84;
  wind.material.side = THREE.DoubleSide;
  const sideWin = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(wind, sideWin);

  [-0.76, 0.76].forEach((lx) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(lx, 0.72, -2.28);
    hl.rotation.y = lx < 0 ? 0.16 : -0.16;
    bodyTilt.add(hl);
  });
  [-0.78, -0.54, 0.54, 0.78].forEach((tx, idx) => {
    const ring = new THREE.Mesh(tailRingGeo, brakeLightMat);
    ring.scale.setScalar(idx === 0 || idx === 3 ? 1.0 : 0.84);
    ring.position.set(tx, 0.78, 2.35);
    bodyTilt.add(ring);
  });

  // Carbon GT Drag Wing
  const gtrWingGroup = new THREE.Group();
  gtrWingGroup.position.set(0, 0.96, 2.18);
  const wingGeo = new THREE.BoxGeometry(1.94, 0.045, 0.38);
  const strutGeo = new THREE.BoxGeometry(0.04, 0.34, 0.22);
  const endGeo = new THREE.BoxGeometry(0.03, 0.2, 0.44);
  geometries.push(wingGeo, strutGeo, endGeo);
  const deck = new THREE.Mesh(wingGeo, carbonMat);
  deck.position.set(0, 0.32, 0.06);
  deck.rotation.x = 0.07;
  gtrWingGroup.add(deck);
  [-0.48, 0.48].forEach((sx) => {
    const st = new THREE.Mesh(strutGeo, matteBlackMat);
    st.position.set(sx, 0.16, 0);
    gtrWingGroup.add(st);
  });
  [-0.96, 0.96].forEach((ex) => {
    const ep = new THREE.Mesh(endGeo, alphaBlueMat);
    ep.position.set(ex, 0.3, 0.06);
    gtrWingGroup.add(ep);
  });
  bodyTilt.add(gtrWingGroup);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.74, 0.72, -2.34],
        [0.74, 0.72, -2.34],
      ],
      0xf0f9ff,
      140,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Twin Hood-Exit Exhaust Stacks + Rear Diffuser Quads + Flames
  const hoodStackGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.14, 12);
  const flameGeo = new THREE.ConeGeometry(0.095, 0.56, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(hoodStackGeo, flameGeo);

  const exhaustFlames: THREE.Mesh[] = [];
  [-0.25, 0.25].forEach((px) => {
    const stack = new THREE.Mesh(hoodStackGeo, chromeMat);
    stack.position.set(px, 0.99, -1.42);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(px, 1.34, -1.42);
    fl.visible = false;
    bodyTilt.add(stack, fl);
    exhaustFlames.push(fl);
  });
  [-0.62, 0.62].forEach((px) => {
    const rearPipe = new THREE.Mesh(hoodStackGeo, chromeMat);
    rearPipe.rotation.x = Math.PI / 2;
    rearPipe.position.set(px, 0.3, 2.36);
    bodyTilt.add(rearPipe);
  });

  // Interior
  const dashGeo = new THREE.BoxGeometry(1.48, 0.22, 0.36);
  const seatGeo = new THREE.BoxGeometry(0.42, 0.54, 0.12);
  geometries.push(dashGeo, seatGeo);
  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, 0.86, -0.58);
  const seatL = new THREE.Mesh(seatGeo, matteBlackMat);
  seatL.position.set(-0.36, 0.76, 0.05);
  seatL.rotation.x = 0.16;
  const seatR = seatL.clone();
  seatR.position.x = 0.36;
  const steeringWheel = buildSteeringWheel(0.155, matteBlackMat, chromeMat, alphaBlueMat, geometries);
  steeringWheel.position.set(-0.36, 0.92, -0.34);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(dash, seatL, seatR, steeringWheel);

  // Beadlock Drag Radial Tires (wide 17" drag radials all around)
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.82, metalness: 0.05 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.26, metalness: 0.86 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.36, 0.36, 0.34, 28),
    tireShoulder: new THREE.TorusGeometry(0.305, 0.06, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(0.21, 0.21, 0.28, 20),
    rimLip: new THREE.TorusGeometry(0.205, 0.02, 8, 22),
    spoke: new THREE.BoxGeometry(0.03, 0.19, 0.048),
    hub: new THREE.CylinderGeometry(0.06, 0.06, 0.045, 14),
    rotor: new THREE.CylinderGeometry(0.165, 0.165, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.068, 0.11, 0.075),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.92, 0.36, -1.42],
    [0.92, 0.36, -1.42],
    [-0.95, 0.36, 1.44],
    [0.95, 0.36, 1.44],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.36,
        width: 0.34,
        rimRadius: 0.21,
        spokeCount: 6,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: alphaBlueMat,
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
    headlightMat.emissiveIntensity = on ? 2.4 : 0.4;
    headlights.forEach((s) => {
      s.intensity = on ? 54 : 0;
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
    rearWingGroup: gtrWingGroup,
    seatPos: { y: 0.6, z: 0.02 },
    seatX: 0.36,
    sideSpan: 3.9,
    bumperSpan: 1.88,
    baseClearcoat: 0.92,
    baseRoughness: 0.16,
    baseTireHex: 0x14171c,
    springHex: 0x2563eb,
    bodyHalfWidth: 0.96,
    frontZ: -2.38,
    rearZ: 2.34,
    hoodY: 0.94,
    hoodZ: -1.58,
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
    factoryPaintHex: isPlayer ? 0xeef2f7 : 0x1d4ed8,
    factoryRimHex: 0xb45309,
    rearWingGroup: gtrWingGroup,
    wingPivotY: 0.96,
    wingPivotZ: 2.18,
    wingMode: 'gtr_drag',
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
      hood: [0, 1.14, -0.82],
      cockpit: [-0.36, 1.08, 0.04],
      bumper: [0, 0.44, -2.42],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createHyperion2000Model(variant: 'player' | 'ai' = 'player'): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? 0x075985 : 0x7c2d12,
    roughness: 0.14,
    metalness: 0.58,
    clearcoat: 0.96,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.0,
  });
  const cyanTrimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0x38bdf8 : 0xf97316,
    emissive: isPlayer ? 0x0284c7 : 0xea580c,
    emissiveIntensity: 0.65,
    roughness: 0.22,
  });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f141d, roughness: 0.34, metalness: 0.45 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.9 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c1b2e,
    roughness: 0.04,
    metalness: 0.22,
    transparent: true,
    opacity: 0.46,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.0,
    roughness: 0.08,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x550000,
    emissive: 0x1a0000,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.2,
    metalness: 0.85,
  });
  materials.push(
    bodyPaint,
    cyanTrimMat,
    carbonMat,
    titaniumMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    rimMat
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.7, depthWrite: false });
  materials.push(shadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.6, 6.2);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // Supersonic Needle-Nose Land-Speed Fuselage (5.9m sleek wedge)
  const centerBodyGeo = createProfileExtrudeGeometry(
    [
      [-3.05, 0.22],
      [-2.85, 0.46],
      [-1.15, 0.72],
      [-0.45, 1.12],
      [0.52, 1.12],
      [1.45, 0.86],
      [2.72, 0.76],
      [2.78, 0.28],
    ],
    1.18,
    0.04,
    0.05
  );
  const sidePodGeo = createProfileExtrudeGeometry(
    [
      [-2.15, 0.24],
      [-1.85, 0.62],
      [1.95, 0.66],
      [2.35, 0.32],
    ],
    0.42,
    0.03,
    0.035
  );
  const floorSplitterGeo = new THREE.BoxGeometry(2.08, 0.04, 5.4);
  const canardGeo = new THREE.BoxGeometry(0.42, 0.03, 0.36);
  const sharkFinGeo = createProfileExtrudeGeometry(
    [
      [0.35, 1.05],
      [1.15, 1.46],
      [2.35, 1.38],
      [2.45, 0.78],
    ],
    0.05,
    0.01,
    0.01
  );
  const turbinePodGeo = new THREE.CylinderGeometry(0.24, 0.28, 1.1, 20);
  const canopyGeo = new THREE.SphereGeometry(0.48, 20, 14);
  geometries.push(centerBodyGeo, sidePodGeo, floorSplitterGeo, canardGeo, sharkFinGeo, turbinePodGeo, canopyGeo);

  const centerBody = new THREE.Mesh(centerBodyGeo, bodyPaint);
  centerBody.castShadow = true;
  centerBody.receiveShadow = true;
  const floorAero = new THREE.Mesh(floorSplitterGeo, carbonMat);
  floorAero.position.set(0, 0.2, -0.15);
  const sharkFin = new THREE.Mesh(sharkFinGeo, carbonMat);
  const canopy = new THREE.Mesh(canopyGeo, glassMat);
  canopy.scale.set(0.95, 0.65, 2.35);
  canopy.position.set(0, 0.96, -0.15);
  bodyTilt.add(centerBody, floorAero, sharkFin, canopy);

  [-0.78, 0.78].forEach((sx) => {
    const pod = new THREE.Mesh(sidePodGeo, bodyPaint);
    pod.position.set(sx, 0, 0);
    pod.castShadow = true;
    const canard = new THREE.Mesh(canardGeo, cyanTrimMat);
    canard.position.set(sx * 1.18, 0.34, -2.32);
    const turbine = new THREE.Mesh(turbinePodGeo, titaniumMat);
    turbine.rotation.x = Math.PI / 2;
    turbine.position.set(sx * 0.44, 0.56, 2.35);
    bodyTilt.add(pod, canard, turbine);
  });

  // Laser LED Blade Headlights & Rear Tail Strip
  const laserBladeGeo = new THREE.BoxGeometry(0.34, 0.045, 0.28);
  const tailStripGeo = new THREE.BoxGeometry(1.52, 0.06, 0.08);
  geometries.push(laserBladeGeo, tailStripGeo);
  [-0.58, 0.58].forEach((lx) => {
    const hl = new THREE.Mesh(laserBladeGeo, headlightMat);
    hl.position.set(lx, 0.48, -2.35);
    hl.rotation.y = lx < 0 ? 0.24 : -0.24;
    bodyTilt.add(hl);
  });
  const tailBar = new THREE.Mesh(tailStripGeo, brakeLightMat);
  tailBar.position.set(0, 0.36, 2.75);
  bodyTilt.add(tailBar);

  // Active Supersonic Carbon Delta Rear Wing
  const hyperWingGroup = new THREE.Group();
  hyperWingGroup.position.set(0, 0.92, 2.52);
  const wMainGeo = new THREE.BoxGeometry(2.14, 0.05, 0.46);
  const wPylonGeo = new THREE.BoxGeometry(0.04, 0.52, 0.34);
  const wEndGeo = new THREE.BoxGeometry(0.03, 0.28, 0.54);
  geometries.push(wMainGeo, wPylonGeo, wEndGeo);
  const wMain = new THREE.Mesh(wMainGeo, carbonMat);
  wMain.position.set(0, 0.46, 0.04);
  wMain.rotation.x = 0.06;
  hyperWingGroup.add(wMain);
  [-0.52, 0.52].forEach((px) => {
    const py = new THREE.Mesh(wPylonGeo, titaniumMat);
    py.position.set(px, 0.22, 0);
    hyperWingGroup.add(py);
  });
  [-1.06, 1.06].forEach((ex) => {
    const ep = new THREE.Mesh(wEndGeo, cyanTrimMat);
    ep.position.set(ex, 0.44, 0.04);
    hyperWingGroup.add(ep);
  });
  bodyTilt.add(hyperWingGroup);

  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-0.58, 0.5, -2.42],
        [0.58, 0.5, -2.42],
      ],
      0xbae6fd,
      165,
      materials,
      geometries
    );
    beamMeshes = hlRig.beamMeshes;
    headlights = hlRig.spotLights;
    headlights.forEach((s) => bodyTilt.add(s, s.target));
    beamMeshes.forEach((b) => bodyTilt.add(b));
  }

  // Twin Afterburner Plasma Cones (continuous blue-white Mach thrust!)
  const jetConeGeo = new THREE.ConeGeometry(0.24, 1.25, 16);
  const jetFlameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(jetFlameMat);
  geometries.push(jetConeGeo);
  const exhaustFlames: THREE.Mesh[] = [];
  [-0.34, 0.34].forEach((px) => {
    const fl = new THREE.Mesh(jetConeGeo, jetFlameMat);
    fl.rotation.x = Math.PI / 2;
    fl.position.set(px, 0.56, 3.38);
    fl.visible = false;
    bodyTilt.add(fl);
    exhaustFlames.push(fl);
  });

  // Single-seater Center Jet Cockpit + Yoke Steering Wheel
  const seatGeo = new THREE.BoxGeometry(0.42, 0.52, 0.14);
  geometries.push(seatGeo);
  const seat = new THREE.Mesh(seatGeo, carbonMat);
  seat.position.set(0, 0.56, 0.02);
  seat.rotation.x = 0.24;
  const steeringWheel = buildSteeringWheel(0.14, carbonMat, titaniumMat, cyanTrimMat, geometries);
  steeringWheel.position.set(0, 0.72, -0.45);
  steeringWheel.rotation.x = -0.22;
  bodyTilt.add(seat, steeringWheel);

  // Shrouded Solid Forged LSR Speed Wheels
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.7, metalness: 0.1 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 });
  materials.push(tireMat, rotorMat);

  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(0.36, 0.36, 0.34, 30),
    tireShoulder: new THREE.TorusGeometry(0.315, 0.048, 10, 30),
    rimBarrel: new THREE.CylinderGeometry(0.25, 0.25, 0.29, 24),
    rimLip: new THREE.TorusGeometry(0.245, 0.02, 8, 24),
    spoke: new THREE.BoxGeometry(0.045, 0.24, 0.07),
    hub: new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16),
    rotor: new THREE.CylinderGeometry(0.2, 0.2, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.075, 0.11, 0.08),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-0.95, 0.36, -1.72],
    [0.95, 0.36, -1.72],
    [-0.98, 0.36, 1.72],
    [0.98, 0.36, 1.72],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: 0.36,
        width: 0.34,
        rimRadius: 0.25,
        spokeCount: 8,
        tireMat,
        rimMat,
        rotorMat,
        caliperMat: cyanTrimMat,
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
    headlightMat.emissiveIntensity = on ? 2.6 : 0.45;
    headlights.forEach((s) => {
      s.intensity = on ? 60 : 0;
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
    rearWingGroup: hyperWingGroup,
    seatPos: { y: 0.48, z: 0.02 },
    singleSeater: true,
    sideSpan: 4.5,
    bumperSpan: 1.7,
    baseClearcoat: 0.96,
    baseRoughness: 0.14,
    baseTireHex: 0x101318,
    springHex: 0x38bdf8,
    bodyHalfWidth: 0.98,
    frontZ: -2.85,
    rearZ: 2.75,
    hoodY: 0.68,
    hoodZ: -1.85,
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
    factoryPaintHex: isPlayer ? 0x075985 : 0x7c2d12,
    factoryRimHex: 0x38bdf8,
    rearWingGroup: hyperWingGroup,
    wingPivotY: 0.92,
    wingPivotZ: 2.52,
    wingMode: 'hyper2000',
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
      hood: [0, 0.98, -0.95],
      cockpit: [0, 0.92, -0.1],
      bumper: [0, 0.36, -2.95],
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

type SignatureCarId =
  | 'chiron_ss'
  | 'jesko'
  | 'svj'
  | 'rx7'
  | 'nsx'
  | 'evo9'
  | 'z350'
  | 'viper_acr'
  | 'gt500'
  | 'c8z'
  | 'amg_gt'
  | 'rs6'
  | 'g63_4x4'
  | 'niva_rally'
  | 'trackhawk';

interface SignatureCarBlueprint {
  id: SignatureCarId;
  playerPaint: number;
  aiPaint: number;
  accentHex: number;
  playerRim: number;
  aiRim: number;
  caliperHex: number;
  bodyWidth: number;
  profile: [number, number][];
  glassProfile: [number, number][];
  glassWidth: number;
  windshield: { y: number; z: number; rotX: number; w: number; h: number };
  rearGlass: { y: number; z: number; rotX: number; w: number; h: number };
  frontZ: number;
  rearZ: number;
  hoodY: number;
  hoodZ: number;
  roofY: number;
  wheelRadius: number;
  wheelWidth: number;
  wheelX: number;
  frontAxleZ: number;
  rearAxleZ: number;
  rimRadius: number;
  spokeCount: number;
  offroadTires?: boolean;
  headlightStyle: 'quad_led' | 'y_blade' | 'round_dual' | 'slim_blade' | 'popup_pod';
  headlightY: number;
  tailStyle: 'bar' | 'quad_round' | 'wide_led' | 'vertical_box';
  tailY: number;
  grilleStyle: 'horseshoe' | 'panamericana' | 'seven_slot' | 'intercooler' | 'wide_mesh' | 'none';
  wingStyle: 'swan_neck' | 'dual_fin' | 'ala_wing' | 'evo_tall' | 'acr_giant' | 'gt_blade' | 'wagon_lip';
  wingY: number;
  wingZ: number;
  exhaustStyle: 'quad' | 'center_quad' | 'center_twin' | 'side_twin' | 'twin_oval' | 'cannon_dual';
  exhaustY: number;
  plateCode: string;
  plateText: string;
  hasDualStripes?: boolean;
  hasSideBlades?: boolean;
  hasHoodVent?: boolean;
  hasCanards?: boolean;
  hasRoofLedBar?: boolean;
  hasRoofRackSpare?: boolean;
  hasRearSpare?: boolean;
  hasBullbar?: boolean;
  hasVortexFins?: boolean;
  hasBlackRoof?: boolean;
  hasWideFenders?: boolean;
  seatY: number;
  seatZ: number;
  dashY: number;
  dashZ: number;
  camHood: [number, number, number];
  camCockpit: [number, number, number];
  camBumper: [number, number, number];
}

const SIGNATURE_CAR_BLUEPRINTS: Record<SignatureCarId, SignatureCarBlueprint> = {
  chiron_ss: {
    id: 'chiron_ss',
    playerPaint: 0x11151d,
    aiPaint: 0x1e3a8a,
    accentHex: 0xf97316,
    playerRim: 0xf97316,
    aiRim: 0xd1d5db,
    caliperHex: 0xf97316,
    bodyWidth: 1.96,
    profile: [
      [-2.38, 0.2],
      [-2.42, 0.46],
      [-2.05, 0.72],
      [-0.88, 0.82],
      [-0.36, 1.18],
      [0.52, 1.18],
      [1.36, 0.88],
      [2.44, 0.8],
      [2.48, 0.28],
      [2.02, 0.19],
      [-2.02, 0.19],
    ],
    glassProfile: [
      [-0.76, 0.84],
      [-0.34, 1.14],
      [0.48, 1.14],
      [1.06, 0.88],
    ],
    glassWidth: 1.48,
    windshield: { y: 0.99, z: -0.62, rotX: -0.94, w: 1.38, h: 0.72 },
    rearGlass: { y: 0.98, z: 1.05, rotX: 1.15, w: 1.12, h: 0.74 },
    frontZ: -2.42,
    rearZ: 2.48,
    hoodY: 0.74,
    hoodZ: -1.52,
    roofY: 1.19,
    wheelRadius: 0.35,
    wheelWidth: 0.32,
    wheelX: 0.96,
    frontAxleZ: -1.42,
    rearAxleZ: 1.42,
    rimRadius: 0.25,
    spokeCount: 10,
    headlightStyle: 'quad_led',
    headlightY: 0.54,
    tailStyle: 'bar',
    tailY: 0.62,
    grilleStyle: 'horseshoe',
    wingStyle: 'gt_blade',
    wingY: 0.83,
    wingZ: 2.26,
    exhaustStyle: 'quad',
    exhaustY: 0.28,
    plateCode: 'FR',
    plateText: 'SS 300',
    hasDualStripes: true,
    hasSideBlades: true,
    hasHoodVent: false,
    seatY: 0.48,
    seatZ: 0.04,
    dashY: 0.72,
    dashZ: -0.52,
    camHood: [0, 0.95, -0.92],
    camCockpit: [-0.34, 0.96, -0.02],
    camBumper: [0, 0.34, -2.5],
  },
  jesko: {
    id: 'jesko',
    playerPaint: 0xe2e8f0,
    aiPaint: 0x181c24,
    accentHex: 0x84cc16,
    playerRim: 0x181c24,
    aiRim: 0x84cc16,
    caliperHex: 0x84cc16,
    bodyWidth: 1.94,
    profile: [
      [-2.34, 0.18],
      [-2.38, 0.42],
      [-1.92, 0.69],
      [-0.86, 0.78],
      [-0.38, 1.17],
      [0.48, 1.17],
      [1.34, 0.86],
      [2.38, 0.76],
      [2.4, 0.25],
      [1.96, 0.18],
      [-1.96, 0.18],
    ],
    glassProfile: [
      [-0.78, 0.8],
      [-0.36, 1.13],
      [0.44, 1.13],
      [0.98, 0.86],
    ],
    glassWidth: 1.44,
    windshield: { y: 0.96, z: -0.64, rotX: -0.96, w: 1.36, h: 0.76 },
    rearGlass: { y: 0.96, z: 0.96, rotX: 1.12, w: 1.16, h: 0.7 },
    frontZ: -2.38,
    rearZ: 2.4,
    hoodY: 0.7,
    hoodZ: -1.48,
    roofY: 1.18,
    wheelRadius: 0.35,
    wheelWidth: 0.32,
    wheelX: 0.95,
    frontAxleZ: -1.42,
    rearAxleZ: 1.42,
    rimRadius: 0.25,
    spokeCount: 9,
    headlightStyle: 'slim_blade',
    headlightY: 0.5,
    tailStyle: 'wide_led',
    tailY: 0.56,
    grilleStyle: 'wide_mesh',
    wingStyle: 'dual_fin',
    wingY: 0.82,
    wingZ: 2.18,
    exhaustStyle: 'center_twin',
    exhaustY: 0.36,
    plateCode: 'SE',
    plateText: 'JESKO',
    hasCanards: true,
    hasSideBlades: true,
    hasHoodVent: true,
    seatY: 0.46,
    seatZ: 0.04,
    dashY: 0.7,
    dashZ: -0.5,
    camHood: [0, 0.92, -0.9],
    camCockpit: [-0.34, 0.95, -0.02],
    camBumper: [0, 0.32, -2.46],
  },
  svj: {
    id: 'svj',
    playerPaint: 0x65a30d,
    aiPaint: 0xfacc15,
    accentHex: 0x181c24,
    playerRim: 0x181c24,
    aiRim: 0x94a3b8,
    caliperHex: 0xef4444,
    bodyWidth: 1.98,
    profile: [
      [-2.38, 0.18],
      [-2.4, 0.38],
      [-1.78, 0.68],
      [-0.86, 0.77],
      [-0.36, 1.12],
      [0.44, 1.12],
      [1.48, 0.84],
      [2.32, 0.78],
      [2.34, 0.25],
      [1.92, 0.18],
      [-1.92, 0.18],
    ],
    glassProfile: [
      [-0.78, 0.79],
      [-0.34, 1.09],
      [0.42, 1.09],
      [0.98, 0.85],
    ],
    glassWidth: 1.46,
    windshield: { y: 0.94, z: -0.66, rotX: -1.02, w: 1.38, h: 0.78 },
    rearGlass: { y: 0.95, z: 0.98, rotX: 1.2, w: 1.2, h: 0.75 },
    frontZ: -2.4,
    rearZ: 2.34,
    hoodY: 0.68,
    hoodZ: -1.46,
    roofY: 1.13,
    wheelRadius: 0.345,
    wheelWidth: 0.32,
    wheelX: 0.97,
    frontAxleZ: -1.4,
    rearAxleZ: 1.4,
    rimRadius: 0.25,
    spokeCount: 7,
    headlightStyle: 'y_blade',
    headlightY: 0.48,
    tailStyle: 'wide_led',
    tailY: 0.58,
    grilleStyle: 'wide_mesh',
    wingStyle: 'ala_wing',
    wingY: 0.84,
    wingZ: 2.08,
    exhaustStyle: 'center_twin',
    exhaustY: 0.5,
    plateCode: 'IT',
    plateText: 'SVJ 770',
    hasCanards: true,
    hasSideBlades: true,
    hasHoodVent: true,
    seatY: 0.45,
    seatZ: 0.02,
    dashY: 0.69,
    dashZ: -0.5,
    camHood: [0, 0.9, -0.9],
    camCockpit: [-0.34, 0.92, -0.04],
    camBumper: [0, 0.32, -2.46],
  },
  rx7: {
    id: 'rx7',
    playerPaint: 0xd97706,
    aiPaint: 0xb91c1c,
    accentHex: 0x181c24,
    playerRim: 0xd4af37,
    aiRim: 0xe5e7eb,
    caliperHex: 0xef4444,
    bodyWidth: 1.78,
    profile: [
      [-2.14, 0.22],
      [-2.18, 0.48],
      [-1.82, 0.68],
      [-0.78, 0.79],
      [-0.28, 1.2],
      [0.52, 1.2],
      [1.46, 0.86],
      [2.12, 0.82],
      [2.14, 0.28],
      [1.76, 0.21],
      [-1.76, 0.21],
    ],
    glassProfile: [
      [-0.68, 0.81],
      [-0.26, 1.16],
      [0.48, 1.16],
      [1.16, 0.87],
    ],
    glassWidth: 1.4,
    windshield: { y: 0.99, z: -0.54, rotX: -0.88, w: 1.28, h: 0.68 },
    rearGlass: { y: 1.0, z: 0.96, rotX: 1.14, w: 1.22, h: 0.72 },
    frontZ: -2.18,
    rearZ: 2.14,
    hoodY: 0.72,
    hoodZ: -1.36,
    roofY: 1.21,
    wheelRadius: 0.33,
    wheelWidth: 0.26,
    wheelX: 0.88,
    frontAxleZ: -1.3,
    rearAxleZ: 1.3,
    rimRadius: 0.225,
    spokeCount: 6,
    headlightStyle: 'popup_pod',
    headlightY: 0.56,
    tailStyle: 'bar',
    tailY: 0.62,
    grilleStyle: 'wide_mesh',
    wingStyle: 'gt_blade',
    wingY: 0.85,
    wingZ: 1.94,
    exhaustStyle: 'cannon_dual',
    exhaustY: 0.25,
    plateCode: 'JP',
    plateText: 'FD3S-7',
    hasWideFenders: true,
    hasHoodVent: true,
    seatY: 0.54,
    seatZ: 0.06,
    dashY: 0.74,
    dashZ: -0.46,
    camHood: [0, 0.96, -0.8],
    camCockpit: [-0.32, 0.99, 0.02],
    camBumper: [0, 0.36, -2.24],
  },
  nsx: {
    id: 'nsx',
    playerPaint: 0xf1f5f9,
    aiPaint: 0xdc2626,
    accentHex: 0x111827,
    playerRim: 0xf8fafc,
    aiRim: 0xd4af37,
    caliperHex: 0xdc2626,
    bodyWidth: 1.8,
    profile: [
      [-2.18, 0.2],
      [-2.22, 0.44],
      [-1.72, 0.68],
      [-0.82, 0.77],
      [-0.36, 1.15],
      [0.46, 1.15],
      [1.36, 0.84],
      [2.2, 0.8],
      [2.22, 0.26],
      [1.8, 0.2],
      [-1.8, 0.2],
    ],
    glassProfile: [
      [-0.72, 0.8],
      [-0.34, 1.12],
      [0.44, 1.12],
      [1.06, 0.85],
    ],
    glassWidth: 1.4,
    windshield: { y: 0.96, z: -0.6, rotX: -0.92, w: 1.3, h: 0.68 },
    rearGlass: { y: 0.97, z: 0.9, rotX: 1.08, w: 1.24, h: 0.68 },
    frontZ: -2.22,
    rearZ: 2.22,
    hoodY: 0.69,
    hoodZ: -1.42,
    roofY: 1.16,
    wheelRadius: 0.325,
    wheelWidth: 0.25,
    wheelX: 0.89,
    frontAxleZ: -1.32,
    rearAxleZ: 1.32,
    rimRadius: 0.22,
    spokeCount: 7,
    headlightStyle: 'popup_pod',
    headlightY: 0.54,
    tailStyle: 'bar',
    tailY: 0.64,
    grilleStyle: 'wide_mesh',
    wingStyle: 'gt_blade',
    wingY: 0.83,
    wingZ: 2.02,
    exhaustStyle: 'quad',
    exhaustY: 0.25,
    plateCode: 'JP',
    plateText: 'NSX-R',
    hasBlackRoof: true,
    hasSideBlades: true,
    hasHoodVent: true,
    seatY: 0.5,
    seatZ: 0.04,
    dashY: 0.72,
    dashZ: -0.48,
    camHood: [0, 0.94, -0.82],
    camCockpit: [-0.32, 0.96, 0.0],
    camBumper: [0, 0.34, -2.28],
  },
  evo9: {
    id: 'evo9',
    playerPaint: 0xdc2626,
    aiPaint: 0x334155,
    accentHex: 0x181c24,
    playerRim: 0x334155,
    aiRim: 0xe5e7eb,
    caliperHex: 0xdc2626,
    bodyWidth: 1.78,
    profile: [
      [-2.2, 0.24],
      [-2.22, 0.64],
      [-1.98, 0.8],
      [-0.86, 0.89],
      [-0.4, 1.38],
      [0.64, 1.38],
      [1.24, 0.94],
      [2.18, 0.92],
      [2.2, 0.32],
      [1.8, 0.24],
      [-1.8, 0.24],
    ],
    glassProfile: [
      [-0.76, 0.91],
      [-0.36, 1.32],
      [0.58, 1.32],
      [1.14, 0.95],
    ],
    glassWidth: 1.44,
    windshield: { y: 1.12, z: -0.64, rotX: -0.78, w: 1.32, h: 0.72 },
    rearGlass: { y: 1.13, z: 0.96, rotX: 0.92, w: 1.28, h: 0.72 },
    frontZ: -2.22,
    rearZ: 2.2,
    hoodY: 0.84,
    hoodZ: -1.42,
    roofY: 1.39,
    wheelRadius: 0.34,
    wheelWidth: 0.26,
    wheelX: 0.89,
    frontAxleZ: -1.32,
    rearAxleZ: 1.32,
    rimRadius: 0.225,
    spokeCount: 8,
    headlightStyle: 'slim_blade',
    headlightY: 0.66,
    tailStyle: 'wide_led',
    tailY: 0.72,
    grilleStyle: 'intercooler',
    wingStyle: 'evo_tall',
    wingY: 0.93,
    wingZ: 2.02,
    exhaustStyle: 'cannon_dual',
    exhaustY: 0.26,
    plateCode: 'JP',
    plateText: 'EVO-IX',
    hasWideFenders: true,
    hasHoodVent: true,
    hasVortexFins: true,
    seatY: 0.62,
    seatZ: 0.06,
    dashY: 0.84,
    dashZ: -0.5,
    camHood: [0, 1.06, -0.84],
    camCockpit: [-0.34, 1.1, 0.02],
    camBumper: [0, 0.42, -2.28],
  },
  z350: {
    id: 'z350',
    playerPaint: 0x334155,
    aiPaint: 0xf97316,
    accentHex: 0x111827,
    playerRim: 0xd9a00a,
    aiRim: 0x181c24,
    caliperHex: 0xf59e0b,
    bodyWidth: 1.84,
    profile: [
      [-2.16, 0.22],
      [-2.2, 0.5],
      [-1.88, 0.74],
      [-0.78, 0.83],
      [-0.24, 1.26],
      [0.52, 1.26],
      [1.46, 0.88],
      [2.14, 0.84],
      [2.16, 0.28],
      [1.78, 0.22],
      [-1.78, 0.22],
    ],
    glassProfile: [
      [-0.68, 0.86],
      [-0.22, 1.22],
      [0.48, 1.22],
      [1.18, 0.9],
    ],
    glassWidth: 1.42,
    windshield: { y: 1.04, z: -0.52, rotX: -0.84, w: 1.28, h: 0.68 },
    rearGlass: { y: 1.04, z: 0.96, rotX: 1.12, w: 1.24, h: 0.72 },
    frontZ: -2.2,
    rearZ: 2.16,
    hoodY: 0.77,
    hoodZ: -1.36,
    roofY: 1.27,
    wheelRadius: 0.335,
    wheelWidth: 0.28,
    wheelX: 0.91,
    frontAxleZ: -1.32,
    rearAxleZ: 1.32,
    rimRadius: 0.23,
    spokeCount: 6,
    headlightStyle: 'vertical_box' as never,
    headlightY: 0.58,
    tailStyle: 'wide_led',
    tailY: 0.66,
    grilleStyle: 'intercooler',
    wingStyle: 'acr_giant',
    wingY: 0.86,
    wingZ: 1.96,
    exhaustStyle: 'cannon_dual',
    exhaustY: 0.25,
    plateCode: 'JP',
    plateText: 'DK-350Z',
    hasWideFenders: true,
    hasCanards: true,
    hasHoodVent: true,
    seatY: 0.56,
    seatZ: 0.06,
    dashY: 0.78,
    dashZ: -0.46,
    camHood: [0, 1.0, -0.82],
    camCockpit: [-0.33, 1.04, 0.02],
    camBumper: [0, 0.38, -2.28],
  },
  viper_acr: {
    id: 'viper_acr',
    playerPaint: 0xdc2626,
    aiPaint: 0xe2e8f0,
    accentHex: 0x181c24,
    playerRim: 0x181c24,
    aiRim: 0xdc2626,
    caliperHex: 0xdc2626,
    bodyWidth: 1.94,
    profile: [
      [-2.32, 0.2],
      [-2.36, 0.46],
      [-1.98, 0.74],
      [-0.58, 0.82],
      [-0.08, 1.18],
      [0.72, 1.18],
      [1.46, 0.86],
      [2.22, 0.82],
      [2.24, 0.27],
      [1.86, 0.2],
      [-1.86, 0.2],
    ],
    glassProfile: [
      [-0.48, 0.84],
      [-0.06, 1.14],
      [0.66, 1.14],
      [1.18, 0.88],
    ],
    glassWidth: 1.44,
    windshield: { y: 1.0, z: -0.34, rotX: -0.84, w: 1.3, h: 0.64 },
    rearGlass: { y: 1.0, z: 1.02, rotX: 1.08, w: 1.24, h: 0.66 },
    frontZ: -2.36,
    rearZ: 2.24,
    hoodY: 0.77,
    hoodZ: -1.42,
    roofY: 1.19,
    wheelRadius: 0.34,
    wheelWidth: 0.32,
    wheelX: 0.95,
    frontAxleZ: -1.36,
    rearAxleZ: 1.36,
    rimRadius: 0.24,
    spokeCount: 8,
    headlightStyle: 'slim_blade',
    headlightY: 0.56,
    tailStyle: 'wide_led',
    tailY: 0.64,
    grilleStyle: 'wide_mesh',
    wingStyle: 'acr_giant',
    wingY: 0.85,
    wingZ: 2.08,
    exhaustStyle: 'side_twin',
    exhaustY: 0.24,
    plateCode: 'US',
    plateText: 'ACR-V10',
    hasDualStripes: true,
    hasCanards: true,
    hasHoodVent: true,
    hasWideFenders: true,
    seatY: 0.5,
    seatZ: 0.24,
    dashY: 0.74,
    dashZ: -0.26,
    camHood: [0, 0.96, -0.78],
    camCockpit: [-0.34, 0.98, 0.16],
    camBumper: [0, 0.35, -2.42],
  },
  gt500: {
    id: 'gt500',
    playerPaint: 0x0284c7,
    aiPaint: 0x1e293b,
    accentHex: 0xf8fafc,
    playerRim: 0x181c24,
    aiRim: 0xe5e7eb,
    caliperHex: 0xef4444,
    bodyWidth: 1.9,
    profile: [
      [-2.34, 0.24],
      [-2.38, 0.62],
      [-2.04, 0.84],
      [-0.78, 0.92],
      [-0.28, 1.34],
      [0.64, 1.34],
      [1.46, 0.94],
      [2.32, 0.9],
      [2.34, 0.3],
      [1.92, 0.23],
      [-1.92, 0.23],
    ],
    glassProfile: [
      [-0.68, 0.94],
      [-0.24, 1.29],
      [0.58, 1.29],
      [1.22, 0.96],
    ],
    glassWidth: 1.46,
    windshield: { y: 1.12, z: -0.54, rotX: -0.82, w: 1.34, h: 0.68 },
    rearGlass: { y: 1.12, z: 1.04, rotX: 1.08, w: 1.28, h: 0.72 },
    frontZ: -2.38,
    rearZ: 2.34,
    hoodY: 0.86,
    hoodZ: -1.48,
    roofY: 1.35,
    wheelRadius: 0.345,
    wheelWidth: 0.29,
    wheelX: 0.94,
    frontAxleZ: -1.38,
    rearAxleZ: 1.38,
    rimRadius: 0.24,
    spokeCount: 7,
    headlightStyle: 'slim_blade',
    headlightY: 0.65,
    tailStyle: 'wide_led',
    tailY: 0.72,
    grilleStyle: 'wide_mesh',
    wingStyle: 'gt_blade',
    wingY: 0.92,
    wingZ: 2.14,
    exhaustStyle: 'quad',
    exhaustY: 0.27,
    plateCode: 'US',
    plateText: 'GT500',
    hasDualStripes: true,
    hasHoodVent: true,
    hasWideFenders: true,
    seatY: 0.6,
    seatZ: 0.08,
    dashY: 0.84,
    dashZ: -0.44,
    camHood: [0, 1.06, -0.84],
    camCockpit: [-0.34, 1.09, 0.04],
    camBumper: [0, 0.4, -2.44],
  },
  c8z: {
    id: 'c8z',
    playerPaint: 0xe11d48,
    aiPaint: 0xfacc15,
    accentHex: 0x181c24,
    playerRim: 0x181c24,
    aiRim: 0xcbd5e1,
    caliperHex: 0xfacc15,
    bodyWidth: 1.94,
    profile: [
      [-2.28, 0.2],
      [-2.32, 0.45],
      [-1.82, 0.7],
      [-0.84, 0.79],
      [-0.36, 1.17],
      [0.48, 1.17],
      [1.38, 0.87],
      [2.26, 0.84],
      [2.28, 0.27],
      [1.86, 0.2],
      [-1.86, 0.2],
    ],
    glassProfile: [
      [-0.74, 0.81],
      [-0.34, 1.13],
      [0.44, 1.13],
      [1.06, 0.88],
    ],
    glassWidth: 1.44,
    windshield: { y: 0.97, z: -0.6, rotX: -0.92, w: 1.34, h: 0.72 },
    rearGlass: { y: 0.98, z: 0.94, rotX: 1.06, w: 1.24, h: 0.68 },
    frontZ: -2.32,
    rearZ: 2.28,
    hoodY: 0.72,
    hoodZ: -1.42,
    roofY: 1.18,
    wheelRadius: 0.34,
    wheelWidth: 0.31,
    wheelX: 0.95,
    frontAxleZ: -1.36,
    rearAxleZ: 1.36,
    rimRadius: 0.24,
    spokeCount: 10,
    headlightStyle: 'y_blade',
    headlightY: 0.52,
    tailStyle: 'wide_led',
    tailY: 0.64,
    grilleStyle: 'wide_mesh',
    wingStyle: 'swan_neck',
    wingY: 0.85,
    wingZ: 2.08,
    exhaustStyle: 'center_quad',
    exhaustY: 0.26,
    plateCode: 'US',
    plateText: 'C8 Z06',
    hasSideBlades: true,
    hasCanards: true,
    hasHoodVent: true,
    seatY: 0.48,
    seatZ: 0.02,
    dashY: 0.72,
    dashZ: -0.48,
    camHood: [0, 0.94, -0.84],
    camCockpit: [-0.33, 0.96, -0.02],
    camBumper: [0, 0.34, -2.4],
  },
  amg_gt: {
    id: 'amg_gt',
    playerPaint: 0xea580c,
    aiPaint: 0x181c24,
    accentHex: 0x111827,
    playerRim: 0x181c24,
    aiRim: 0xd4af37,
    caliperHex: 0xfacc15,
    bodyWidth: 1.92,
    profile: [
      [-2.32, 0.2],
      [-2.35, 0.48],
      [-1.96, 0.75],
      [-0.58, 0.83],
      [-0.08, 1.22],
      [0.7, 1.22],
      [1.46, 0.87],
      [2.24, 0.83],
      [2.26, 0.28],
      [1.88, 0.2],
      [-1.88, 0.2],
    ],
    glassProfile: [
      [-0.48, 0.85],
      [-0.06, 1.18],
      [0.64, 1.18],
      [1.18, 0.89],
    ],
    glassWidth: 1.44,
    windshield: { y: 1.02, z: -0.34, rotX: -0.84, w: 1.32, h: 0.66 },
    rearGlass: { y: 1.02, z: 1.02, rotX: 1.08, w: 1.24, h: 0.68 },
    frontZ: -2.35,
    rearZ: 2.26,
    hoodY: 0.78,
    hoodZ: -1.42,
    roofY: 1.23,
    wheelRadius: 0.34,
    wheelWidth: 0.3,
    wheelX: 0.94,
    frontAxleZ: -1.36,
    rearAxleZ: 1.36,
    rimRadius: 0.24,
    spokeCount: 10,
    headlightStyle: 'slim_blade',
    headlightY: 0.58,
    tailStyle: 'wide_led',
    tailY: 0.64,
    grilleStyle: 'panamericana',
    wingStyle: 'ala_wing',
    wingY: 0.85,
    wingZ: 2.08,
    exhaustStyle: 'quad',
    exhaustY: 0.26,
    plateCode: 'DE',
    plateText: 'AMG-BS',
    hasCanards: true,
    hasHoodVent: true,
    hasWideFenders: true,
    seatY: 0.52,
    seatZ: 0.2,
    dashY: 0.76,
    dashZ: -0.26,
    camHood: [0, 0.98, -0.78],
    camCockpit: [-0.34, 1.0, 0.14],
    camBumper: [0, 0.35, -2.42],
  },
  rs6: {
    id: 'rs6',
    playerPaint: 0x64748b,
    aiPaint: 0x111827,
    accentHex: 0x181c24,
    playerRim: 0x181c24,
    aiRim: 0xcbd5e1,
    caliperHex: 0xdc2626,
    bodyWidth: 1.88,
    profile: [
      [-2.34, 0.24],
      [-2.38, 0.6],
      [-2.04, 0.82],
      [-0.88, 0.92],
      [-0.36, 1.42],
      [1.42, 1.4],
      [2.12, 0.95],
      [2.34, 0.88],
      [2.36, 0.3],
      [1.94, 0.23],
      [-1.94, 0.23],
    ],
    glassProfile: [
      [-0.78, 0.94],
      [-0.34, 1.36],
      [1.36, 1.34],
      [1.92, 0.97],
    ],
    glassWidth: 1.48,
    windshield: { y: 1.15, z: -0.62, rotX: -0.78, w: 1.36, h: 0.72 },
    rearGlass: { y: 1.17, z: 1.78, rotX: 0.72, w: 1.34, h: 0.6 },
    frontZ: -2.38,
    rearZ: 2.36,
    hoodY: 0.86,
    hoodZ: -1.48,
    roofY: 1.43,
    wheelRadius: 0.35,
    wheelWidth: 0.28,
    wheelX: 0.93,
    frontAxleZ: -1.38,
    rearAxleZ: 1.38,
    rimRadius: 0.245,
    spokeCount: 10,
    headlightStyle: 'slim_blade',
    headlightY: 0.64,
    tailStyle: 'bar',
    tailY: 0.74,
    grilleStyle: 'wide_mesh',
    wingStyle: 'wagon_lip',
    wingY: 1.41,
    wingZ: 1.65,
    exhaustStyle: 'twin_oval',
    exhaustY: 0.28,
    plateCode: 'DE',
    plateText: 'RS6-GT',
    hasWideFenders: true,
    seatY: 0.62,
    seatZ: 0.04,
    dashY: 0.86,
    dashZ: -0.5,
    camHood: [0, 1.08, -0.84],
    camCockpit: [-0.34, 1.12, 0.0],
    camBumper: [0, 0.4, -2.44],
  },
  g63_4x4: {
    id: 'g63_4x4',
    playerPaint: 0x3f6212,
    aiPaint: 0x181c24,
    accentHex: 0x181c24,
    playerRim: 0x181c24,
    aiRim: 0xd9a00a,
    caliperHex: 0xdc2626,
    bodyWidth: 1.94,
    profile: [
      [-2.24, 0.44],
      [-2.28, 0.92],
      [-2.14, 1.16],
      [-0.86, 1.24],
      [-0.58, 1.92],
      [1.88, 1.92],
      [2.16, 1.26],
      [2.22, 0.5],
      [1.9, 0.42],
      [-1.9, 0.42],
    ],
    glassProfile: [
      [-0.78, 1.27],
      [-0.54, 1.84],
      [1.78, 1.84],
      [1.98, 1.29],
    ],
    glassWidth: 1.64,
    windshield: { y: 1.56, z: -0.72, rotX: -0.38, w: 1.48, h: 0.68 },
    rearGlass: { y: 1.58, z: 2.04, rotX: 0.24, w: 1.44, h: 0.56 },
    frontZ: -2.28,
    rearZ: 2.22,
    hoodY: 1.19,
    hoodZ: -1.48,
    roofY: 1.93,
    wheelRadius: 0.44,
    wheelWidth: 0.34,
    wheelX: 0.99,
    frontAxleZ: -1.4,
    rearAxleZ: 1.4,
    rimRadius: 0.24,
    spokeCount: 7,
    offroadTires: true,
    headlightStyle: 'round_dual',
    headlightY: 0.94,
    tailStyle: 'vertical_box' as never,
    tailY: 0.88,
    grilleStyle: 'panamericana',
    wingStyle: 'wagon_lip',
    wingY: 1.92,
    wingZ: 1.88,
    exhaustStyle: 'side_twin',
    exhaustY: 0.38,
    plateCode: 'DE',
    plateText: 'G63-4X4',
    hasWideFenders: true,
    hasRoofLedBar: true,
    hasRearSpare: true,
    hasBullbar: true,
    seatY: 1.0,
    seatZ: 0.04,
    dashY: 1.26,
    dashZ: -0.5,
    camHood: [0, 1.45, -0.84],
    camCockpit: [-0.36, 1.56, 0.02],
    camBumper: [0, 0.62, -2.36],
  },
  niva_rally: {
    id: 'niva_rally',
    playerPaint: 0xdc2626,
    aiPaint: 0xf8fafc,
    accentHex: 0xfacc15,
    playerRim: 0xf8fafc,
    aiRim: 0x181c24,
    caliperHex: 0xf59e0b,
    bodyWidth: 1.66,
    profile: [
      [-1.92, 0.36],
      [-1.96, 0.82],
      [-1.78, 0.98],
      [-0.74, 1.06],
      [-0.4, 1.64],
      [1.24, 1.64],
      [1.78, 1.06],
      [1.9, 0.42],
      [1.62, 0.35],
      [-1.62, 0.35],
    ],
    glassProfile: [
      [-0.66, 1.09],
      [-0.36, 1.56],
      [1.16, 1.56],
      [1.56, 1.12],
    ],
    glassWidth: 1.4,
    windshield: { y: 1.34, z: -0.56, rotX: -0.52, w: 1.28, h: 0.6 },
    rearGlass: { y: 1.35, z: 1.54, rotX: 0.56, w: 1.24, h: 0.54 },
    frontZ: -1.96,
    rearZ: 1.9,
    hoodY: 1.01,
    hoodZ: -1.26,
    roofY: 1.65,
    wheelRadius: 0.38,
    wheelWidth: 0.25,
    wheelX: 0.85,
    frontAxleZ: -1.16,
    rearAxleZ: 1.16,
    rimRadius: 0.2,
    spokeCount: 5,
    offroadTires: true,
    headlightStyle: 'round_dual',
    headlightY: 0.78,
    tailStyle: 'vertical_box' as never,
    tailY: 0.82,
    grilleStyle: 'wide_mesh',
    wingStyle: 'wagon_lip',
    wingY: 1.64,
    wingZ: 1.24,
    exhaustStyle: 'cannon_dual',
    exhaustY: 0.34,
    plateCode: 'RU',
    plateText: 'NIVA 4X4',
    hasBullbar: true,
    hasRoofRackSpare: true,
    hasWideFenders: true,
    seatY: 0.84,
    seatZ: 0.04,
    dashY: 1.08,
    dashZ: -0.44,
    camHood: [0, 1.26, -0.74],
    camCockpit: [-0.32, 1.34, 0.0],
    camBumper: [0, 0.52, -2.06],
  },
  trackhawk: {
    id: 'trackhawk',
    playerPaint: 0x991b1b,
    aiPaint: 0x1e293b,
    accentHex: 0x111827,
    playerRim: 0x181c24,
    aiRim: 0x94a3b8,
    caliperHex: 0xfacc15,
    bodyWidth: 1.92,
    profile: [
      [-2.32, 0.34],
      [-2.36, 0.84],
      [-2.06, 1.08],
      [-0.86, 1.16],
      [-0.36, 1.76],
      [1.48, 1.74],
      [2.16, 1.16],
      [2.32, 0.4],
      [1.92, 0.32],
      [-1.92, 0.32],
    ],
    glassProfile: [
      [-0.76, 1.19],
      [-0.34, 1.68],
      [1.42, 1.66],
      [1.94, 1.22],
    ],
    glassWidth: 1.54,
    windshield: { y: 1.44, z: -0.62, rotX: -0.68, w: 1.4, h: 0.68 },
    rearGlass: { y: 1.45, z: 1.84, rotX: 0.66, w: 1.38, h: 0.58 },
    frontZ: -2.36,
    rearZ: 2.32,
    hoodY: 1.11,
    hoodZ: -1.48,
    roofY: 1.77,
    wheelRadius: 0.38,
    wheelWidth: 0.31,
    wheelX: 0.96,
    frontAxleZ: -1.38,
    rearAxleZ: 1.38,
    rimRadius: 0.255,
    spokeCount: 10,
    headlightStyle: 'slim_blade',
    headlightY: 0.86,
    tailStyle: 'wide_led',
    tailY: 0.96,
    grilleStyle: 'seven_slot',
    wingStyle: 'wagon_lip',
    wingY: 1.74,
    wingZ: 1.68,
    exhaustStyle: 'quad',
    exhaustY: 0.35,
    plateCode: 'US',
    plateText: 'HAWK717',
    hasWideFenders: true,
    hasHoodVent: true,
    seatY: 0.88,
    seatZ: 0.06,
    dashY: 1.16,
    dashZ: -0.5,
    camHood: [0, 1.34, -0.84],
    camCockpit: [-0.35, 1.42, 0.02],
    camBumper: [0, 0.52, -2.44],
  },
};

function createSignatureCarModel(
  spec: SignatureCarBlueprint,
  variant: 'player' | 'ai' = 'player'
): CarModelRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const isPlayer = variant === 'player';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: isPlayer ? spec.playerPaint : spec.aiPaint,
    roughness: spec.id === 'g63_4x4' && isPlayer ? 0.48 : 0.2,
    metalness: 0.38,
    clearcoat: spec.id === 'g63_4x4' && isPlayer ? 0.35 : 0.92,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.78,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: spec.accentHex,
    roughness: 0.26,
    metalness: 0.28,
    clearcoat: 0.7,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x151820,
    roughness: 0.36,
    metalness: 0.38,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111419,
    roughness: 0.86,
    metalness: 0.08,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.18,
    metalness: 0.92,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? spec.playerRim : spec.aiRim,
    roughness: 0.26,
    metalness: 0.76,
    envMapIntensity: 0.75,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: spec.caliperHex,
    roughness: 0.28,
    metalness: 0.55,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x091018,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.4,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xeff6ff,
    emissive: 0xdbeafe,
    emissiveIntensity: 1.75,
    roughness: 0.12,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x2a0000,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.6,
    roughness: 0.24,
  });

  materials.push(
    bodyPaint,
    accentMat,
    carbonMat,
    matteBlackMat,
    chromeMat,
    rimMat,
    caliperMat,
    glassMat,
    headlightMat,
    brakeLightMat,
    amberMat
  );

  // Contact Shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
  });
  materials.push(contactShadowMat);
  const shadowGeo = new THREE.PlaneGeometry(spec.bodyWidth + 0.72, spec.rearZ - spec.frontZ + 0.48);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  root.add(shadowMesh);

  // 1. Main Beveled Profile Body
  const mainBodyGeo = createProfileExtrudeGeometry(spec.profile, spec.bodyWidth, 0.036, 0.042);
  geometries.push(mainBodyGeo);
  const mainBody = new THREE.Mesh(mainBodyGeo, bodyPaint);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  bodyTilt.add(mainBody);

  // Contrast Black Roof (e.g. Honda NSX-R)
  if (spec.hasBlackRoof) {
    const roofCapGeo = new THREE.BoxGeometry(spec.glassWidth * 0.94, 0.04, 0.88);
    geometries.push(roofCapGeo);
    const roofCap = new THREE.Mesh(roofCapGeo, carbonMat);
    roofCap.position.set(0, spec.roofY + 0.005, 0.06);
    bodyTilt.add(roofCap);
  }

  // Dual Racing Stripes (Chiron SS, Viper ACR, Shelby GT500)
  if (spec.hasDualStripes) {
    const stripeW = spec.id === 'chiron_ss' ? 0.14 : 0.17;
    const stripeLen = (spec.rearZ - spec.frontZ) * 0.86;
    const stripeGeo = new THREE.BoxGeometry(stripeW, 0.018, stripeLen);
    geometries.push(stripeGeo);
    [-0.18, 0.18].forEach((sx) => {
      const st = new THREE.Mesh(stripeGeo, accentMat);
      st.position.set(sx, spec.roofY + 0.014, 0.05);
      bodyTilt.add(st);
      const hoodSt = new THREE.Mesh(
        new THREE.BoxGeometry(stripeW, 0.02, 1.35),
        accentMat
      );
      geometries.push(hoodSt.geometry);
      hoodSt.position.set(sx, spec.hoodY + 0.012, spec.hoodZ + 0.12);
      hoodSt.rotation.x = 0.07;
      bodyTilt.add(hoodSt);
    });
  }

  // Wide Fenders + Side Skirts + Front Splitter + Rear Diffuser
  const halfW = spec.bodyWidth * 0.5;
  if (spec.hasWideFenders) {
    const flareGeo = createProfileExtrudeGeometry(
      [
        [-spec.wheelRadius * 1.28, spec.wheelRadius * 0.65],
        [-spec.wheelRadius * 1.1, spec.wheelRadius * 2.02],
        [spec.wheelRadius * 1.1, spec.wheelRadius * 2.02],
        [spec.wheelRadius * 1.28, spec.wheelRadius * 0.65],
        [spec.wheelRadius * 0.9, spec.wheelRadius * 0.65],
        [spec.wheelRadius * 0.68, spec.wheelRadius * 1.56],
        [-spec.wheelRadius * 0.68, spec.wheelRadius * 1.56],
        [-spec.wheelRadius * 0.9, spec.wheelRadius * 0.65],
      ],
      0.16,
      0.02,
      0.02
    );
    geometries.push(flareGeo);
    const flareMat = spec.offroadTires || spec.id === 'niva_rally' ? matteBlackMat : bodyPaint;
    [
      [-halfW - 0.02, spec.frontAxleZ],
      [halfW + 0.02, spec.frontAxleZ],
      [-halfW - 0.02, spec.rearAxleZ],
      [halfW + 0.02, spec.rearAxleZ],
    ].forEach(([fx, fz]) => {
      const f = new THREE.Mesh(flareGeo, flareMat);
      f.position.set(fx, 0, fz);
      f.castShadow = true;
      bodyTilt.add(f);
    });
  }

  const skirtGeo = new THREE.BoxGeometry(spec.bodyWidth + 0.12, 0.08, (spec.rearAxleZ - spec.frontAxleZ) * 0.72);
  const splitterGeo = new THREE.BoxGeometry(spec.bodyWidth + 0.1, 0.045, 0.34);
  const diffuserGeo = new THREE.BoxGeometry(spec.bodyWidth * 0.86, 0.13, 0.16);
  const mirrorGeo = new THREE.BoxGeometry(0.17, 0.085, 0.12);
  geometries.push(skirtGeo, splitterGeo, diffuserGeo, mirrorGeo);

  const skirt = new THREE.Mesh(skirtGeo, carbonMat);
  skirt.position.set(0, spec.profile[0][1] + 0.02, 0);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, spec.profile[0][1] - 0.01, spec.frontZ + 0.08);
  const diffuser = new THREE.Mesh(diffuserGeo, carbonMat);
  diffuser.position.set(0, spec.profile[0][1] + 0.04, spec.rearZ - 0.06);
  const mirrorL = new THREE.Mesh(mirrorGeo, spec.hasBlackRoof ? carbonMat : bodyPaint);
  mirrorL.position.set(-halfW - 0.04, spec.hoodY + 0.12, spec.windshield.z);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = -mirrorL.position.x;
  bodyTilt.add(skirt, splitter, diffuser, mirrorL, mirrorR);

  // Side Intake Blades (Bugatti C-Line, Jesko, SVJ, C8Z, NSX)
  if (spec.hasSideBlades) {
    const bladeGeo = new THREE.BoxGeometry(0.06, 0.34, 0.82);
    geometries.push(bladeGeo);
    [-halfW - 0.01, halfW + 0.01].forEach((bx) => {
      const b = new THREE.Mesh(bladeGeo, spec.id === 'chiron_ss' ? accentMat : carbonMat);
      b.position.set(bx, spec.hoodY - 0.16, 0.42);
      bodyTilt.add(b);
    });
  }

  // Front Dive Planes / Canards
  if (spec.hasCanards) {
    const canardGeo = new THREE.BoxGeometry(0.16, 0.025, 0.24);
    geometries.push(canardGeo);
    [-halfW - 0.02, halfW + 0.02].forEach((cx) => {
      const c = new THREE.Mesh(canardGeo, carbonMat);
      c.position.set(cx, spec.profile[0][1] + 0.18, spec.frontZ + 0.16);
      c.rotation.z = cx < 0 ? 0.25 : -0.25;
      bodyTilt.add(c);
    });
  }

  // Hood Vent / Scoop
  if (spec.hasHoodVent) {
    const hvGeo = new THREE.BoxGeometry(0.56, 0.04, 0.42);
    geometries.push(hvGeo);
    const hv = new THREE.Mesh(hvGeo, carbonMat);
    hv.position.set(0, spec.hoodY + 0.02, spec.hoodZ + 0.06);
    hv.rotation.x = 0.08;
    bodyTilt.add(hv);
  }

  // Evo IX Roof Vortex Generator Fins
  if (spec.hasVortexFins) {
    const finGeo = new THREE.BoxGeometry(0.03, 0.055, 0.12);
    geometries.push(finGeo);
    for (let i = -3; i <= 3; i++) {
      const fin = new THREE.Mesh(finGeo, carbonMat);
      fin.position.set(i * 0.16, spec.roofY + 0.02, 0.56);
      bodyTilt.add(fin);
    }
  }

  // Offroad Roof LED Bar, Bullbar, Roof Rack & Rear Spare Tire
  if (spec.hasRoofLedBar) {
    const barGeo = new THREE.BoxGeometry(1.38, 0.08, 0.14);
    const ledGeo = new THREE.BoxGeometry(1.26, 0.05, 0.02);
    geometries.push(barGeo, ledGeo);
    const bar = new THREE.Mesh(barGeo, matteBlackMat);
    bar.position.set(0, spec.roofY + 0.06, -0.42);
    const led = new THREE.Mesh(ledGeo, headlightMat);
    led.position.set(0, spec.roofY + 0.06, -0.495);
    bodyTilt.add(bar, led);
  }

  if (spec.hasBullbar) {
    const bullGeo = new THREE.BoxGeometry(1.18, 0.16, 0.12);
    const podGeo = new THREE.CylinderGeometry(0.11, 0.1, 0.1, 14);
    geometries.push(bullGeo, podGeo);
    const bull = new THREE.Mesh(bullGeo, matteBlackMat);
    bull.position.set(0, spec.headlightY - 0.14, spec.frontZ - 0.06);
    bodyTilt.add(bull);
    [-0.28, 0.28].forEach((px) => {
      const pod = new THREE.Mesh(podGeo, amberMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(px, spec.headlightY + 0.02, spec.frontZ - 0.08);
      bodyTilt.add(pod);
    });
  }

  if (spec.hasRoofRackSpare) {
    const rackGeo = new THREE.BoxGeometry(1.28, 0.07, 1.32);
    const spareTireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
    geometries.push(rackGeo, spareTireGeo);
    const rack = new THREE.Mesh(rackGeo, matteBlackMat);
    rack.position.set(0, spec.roofY + 0.05, 0.35);
    const spare = new THREE.Mesh(spareTireGeo, matteBlackMat);
    spare.position.set(0, spec.roofY + 0.18, 0.42);
    bodyTilt.add(rack, spare);
  }

  if (spec.hasRearSpare) {
    const coverGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.24, 20);
    geometries.push(coverGeo);
    const cover = new THREE.Mesh(coverGeo, carbonMat);
    cover.rotation.x = Math.PI / 2;
    cover.position.set(0, 1.08, spec.rearZ + 0.11);
    bodyTilt.add(cover);
  }

  // Front Grille
  if (spec.grilleStyle === 'horseshoe') {
    const archGeo = new THREE.TorusGeometry(0.24, 0.036, 10, 22, Math.PI * 1.45);
    const meshGeo = new THREE.CircleGeometry(0.22, 18);
    geometries.push(archGeo, meshGeo);
    const arch = new THREE.Mesh(archGeo, chromeMat);
    arch.rotation.z = -Math.PI * 0.225;
    arch.position.set(0, spec.headlightY - 0.08, spec.frontZ - 0.01);
    const gMesh = new THREE.Mesh(meshGeo, matteBlackMat);
    gMesh.rotation.y = Math.PI;
    gMesh.position.set(0, spec.headlightY - 0.08, spec.frontZ - 0.005);
    bodyTilt.add(arch, gMesh);
  } else if (spec.grilleStyle === 'panamericana') {
    const boxGeo = new THREE.BoxGeometry(0.92, 0.24, 0.06);
    const slatGeo = new THREE.BoxGeometry(0.025, 0.22, 0.075);
    geometries.push(boxGeo, slatGeo);
    const box = new THREE.Mesh(boxGeo, matteBlackMat);
    box.position.set(0, spec.headlightY - 0.06, spec.frontZ);
    bodyTilt.add(box);
    for (let sx = -0.38; sx <= 0.38; sx += 0.095) {
      const sl = new THREE.Mesh(slatGeo, chromeMat);
      sl.position.set(sx, spec.headlightY - 0.06, spec.frontZ - 0.005);
      bodyTilt.add(sl);
    }
  } else if (spec.grilleStyle === 'seven_slot') {
    const boxGeo = new THREE.BoxGeometry(1.02, 0.2, 0.06);
    const slotGeo = new THREE.BoxGeometry(0.07, 0.16, 0.07);
    geometries.push(boxGeo, slotGeo);
    const box = new THREE.Mesh(boxGeo, matteBlackMat);
    box.position.set(0, spec.headlightY, spec.frontZ);
    bodyTilt.add(box);
    for (let i = -3; i <= 3; i++) {
      const slot = new THREE.Mesh(slotGeo, carbonMat);
      slot.position.set(i * 0.125, spec.headlightY, spec.frontZ - 0.005);
      bodyTilt.add(slot);
    }
  } else if (spec.grilleStyle === 'intercooler') {
    const fmicGeo = new THREE.BoxGeometry(0.92, 0.22, 0.09);
    const topGeo = new THREE.BoxGeometry(0.96, 0.14, 0.06);
    geometries.push(fmicGeo, topGeo);
    const fmic = new THREE.Mesh(fmicGeo, chromeMat);
    fmic.position.set(0, spec.profile[0][1] + 0.12, spec.frontZ - 0.01);
    const topG = new THREE.Mesh(topGeo, matteBlackMat);
    topG.position.set(0, spec.headlightY, spec.frontZ);
    bodyTilt.add(fmic, topG);
  } else if (spec.grilleStyle === 'wide_mesh') {
    const meshGeo = new THREE.BoxGeometry(1.12, 0.18, 0.06);
    geometries.push(meshGeo);
    const mesh = new THREE.Mesh(meshGeo, matteBlackMat);
    mesh.position.set(0, spec.headlightY - 0.12, spec.frontZ);
    bodyTilt.add(mesh);
  }

  // Glass Greenhouse
  const wsGeo = new THREE.PlaneGeometry(spec.windshield.w, spec.windshield.h);
  const rgGeo = new THREE.PlaneGeometry(spec.rearGlass.w, spec.rearGlass.h);
  const sideWinGeo = createProfileExtrudeGeometry(spec.glassProfile, spec.glassWidth, 0.01, 0.01);
  geometries.push(wsGeo, rgGeo, sideWinGeo);

  const windshield = new THREE.Mesh(wsGeo, glassMat);
  windshield.position.set(0, spec.windshield.y, spec.windshield.z);
  windshield.rotation.x = spec.windshield.rotX;
  windshield.material.side = THREE.DoubleSide;

  const rearGlass = new THREE.Mesh(rgGeo, glassMat);
  rearGlass.position.set(0, spec.rearGlass.y, spec.rearGlass.z);
  rearGlass.rotation.x = spec.rearGlass.rotX;

  const sideWins = new THREE.Mesh(sideWinGeo, glassMat);
  bodyTilt.add(windshield, rearGlass, sideWins);

  // Headlights & Taillights
  const hlX = halfW * 0.68;
  if (spec.headlightStyle === 'round_dual') {
    const roundGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16);
    geometries.push(roundGeo);
    [-hlX, hlX].forEach((x) => {
      const h = new THREE.Mesh(roundGeo, headlightMat);
      h.rotation.x = Math.PI / 2;
      h.position.set(x, spec.headlightY, spec.frontZ + 0.01);
      bodyTilt.add(h);
    });
  } else if (spec.headlightStyle === 'quad_led') {
    const dotGeo = new THREE.BoxGeometry(0.08, 0.055, 0.05);
    geometries.push(dotGeo);
    [-hlX, hlX].forEach((x) => {
      for (let i = 0; i < 4; i++) {
        const d = new THREE.Mesh(dotGeo, headlightMat);
        d.position.set(x + (i - 1.5) * 0.09, spec.headlightY, spec.frontZ + 0.01);
        bodyTilt.add(d);
      }
    });
  } else {
    const bladeGeo = new THREE.BoxGeometry(0.38, spec.headlightStyle === 'popup_pod' ? 0.1 : 0.09, 0.08);
    geometries.push(bladeGeo);
    [-hlX, hlX].forEach((x) => {
      const h = new THREE.Mesh(bladeGeo, headlightMat);
      h.position.set(x, spec.headlightY, spec.frontZ + 0.02);
      h.rotation.y = x < 0 ? 0.18 : -0.18;
      bodyTilt.add(h);
    });
  }

  if (spec.tailStyle === 'bar') {
    const tBarGeo = new THREE.BoxGeometry(spec.bodyWidth * 0.86, 0.08, 0.06);
    geometries.push(tBarGeo);
    const tb = new THREE.Mesh(tBarGeo, brakeLightMat);
    tb.position.set(0, spec.tailY, spec.rearZ - 0.01);
    bodyTilt.add(tb);
  } else {
    const tBoxGeo = new THREE.BoxGeometry(0.44, 0.11, 0.06);
    geometries.push(tBoxGeo);
    [-hlX, hlX].forEach((x) => {
      const t = new THREE.Mesh(tBoxGeo, brakeLightMat);
      t.position.set(x, spec.tailY, spec.rearZ - 0.01);
      bodyTilt.add(t);
    });
  }

  // Rear Plate
  const plateTex = createLicensePlateTexture(spec.plateCode, spec.plateText, Boolean(spec.offroadTires));
  textures.push(plateTex);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 });
  materials.push(plateMat);
  const plateGeo = new THREE.PlaneGeometry(0.46, 0.13);
  geometries.push(plateGeo);
  const plateRear = new THREE.Mesh(plateGeo, plateMat);
  plateRear.position.set(0, spec.tailY - 0.16, spec.rearZ + 0.015);
  bodyTilt.add(plateRear);

  // Headlight Beams
  let beamMeshes: THREE.Mesh[] = [];
  let headlights: THREE.SpotLight[] = [];
  if (isPlayer) {
    const hlRig = createHeadlightBeams(
      [
        [-hlX, spec.headlightY, spec.frontZ - 0.06],
        [hlX, spec.headlightY, spec.frontZ - 0.06],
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

  // Rear Wing / Aero Assembly
  const rearWingGroup = new THREE.Group();
  rearWingGroup.position.set(0, spec.wingY, spec.wingZ);
  if (spec.wingStyle === 'dual_fin') {
    const finGeo = new THREE.BoxGeometry(0.04, 0.44, 0.72);
    const bladeGeo = new THREE.BoxGeometry(1.78, 0.04, 0.3);
    geometries.push(finGeo, bladeGeo);
    [-0.56, 0.56].forEach((fx) => {
      const f = new THREE.Mesh(finGeo, carbonMat);
      f.position.set(fx, 0.22, -0.05);
      rearWingGroup.add(f);
    });
    const wb = new THREE.Mesh(bladeGeo, carbonMat);
    wb.position.set(0, 0.34, 0.04);
    wb.rotation.x = 0.08;
    rearWingGroup.add(wb);
  } else if (spec.wingStyle === 'wagon_lip') {
    const lipGeo = new THREE.BoxGeometry(spec.bodyWidth * 0.78, 0.05, 0.24);
    geometries.push(lipGeo);
    const lip = new THREE.Mesh(lipGeo, bodyPaint);
    lip.position.set(0, 0.04, 0.06);
    rearWingGroup.add(lip);
  } else {
    const wWidth = spec.wingStyle === 'acr_giant' ? 2.08 : spec.wingStyle === 'ala_wing' || spec.wingStyle === 'swan_neck' ? 1.94 : 1.76;
    const wH = spec.wingStyle === 'acr_giant' || spec.wingStyle === 'evo_tall' ? 0.36 : 0.28;
    const bladeGeo = new THREE.BoxGeometry(wWidth, 0.045, 0.32);
    const strutGeo = new THREE.BoxGeometry(0.045, wH, 0.24);
    const endGeo = new THREE.BoxGeometry(0.035, 0.22, 0.38);
    geometries.push(bladeGeo, strutGeo, endGeo);
    const blade = new THREE.Mesh(bladeGeo, carbonMat);
    blade.position.set(0, wH, 0.04);
    blade.rotation.x = 0.14;
    blade.castShadow = true;
    rearWingGroup.add(blade);
    [-0.48, 0.48].forEach((sx) => {
      const s = new THREE.Mesh(strutGeo, matteBlackMat);
      s.position.set(sx, wH * 0.5, 0);
      rearWingGroup.add(s);
    });
    [-wWidth * 0.5, wWidth * 0.5].forEach((ex) => {
      const ep = new THREE.Mesh(endGeo, spec.id === 'viper_acr' ? bodyPaint : accentMat);
      ep.position.set(ex, wH - 0.02, 0.04);
      rearWingGroup.add(ep);
    });
  }
  bodyTilt.add(rearWingGroup);

  // Exhaust Pipes & Backfire Flames
  const pipeGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.26, 12);
  const flameGeo = new THREE.ConeGeometry(0.095, 0.56, 10);
  const flameMat = new THREE.MeshBasicMaterial({
    color: spec.id === 'chiron_ss' || spec.id === 'jesko' ? 0x38bdf8 : 0xff8811,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(flameMat);
  geometries.push(pipeGeo, flameGeo);

  const exhaustXs =
    spec.exhaustStyle === 'center_quad'
      ? [-0.18, -0.06, 0.06, 0.18]
      : spec.exhaustStyle === 'center_twin'
        ? [-0.11, 0.11]
        : spec.exhaustStyle === 'cannon_dual' || spec.exhaustStyle === 'twin_oval'
          ? [-0.56, 0.56]
          : spec.exhaustStyle === 'side_twin'
            ? [-halfW - 0.02, halfW + 0.02]
            : [-0.62, -0.48, 0.48, 0.62];

  const exhaustFlames: THREE.Mesh[] = [];
  exhaustXs.forEach((px) => {
    const pipe = new THREE.Mesh(pipeGeo, chromeMat);
    if (spec.exhaustStyle === 'side_twin') {
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(px, spec.exhaustY, 0.42);
      bodyTilt.add(pipe);
      const fl = new THREE.Mesh(flameGeo, flameMat);
      fl.rotation.z = px < 0 ? Math.PI / 2 : -Math.PI / 2;
      fl.position.set(px + (px < 0 ? -0.32 : 0.32), spec.exhaustY, 0.42);
      fl.visible = false;
      bodyTilt.add(fl);
      exhaustFlames.push(fl);
    } else {
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(px, spec.exhaustY, spec.rearZ + 0.03);
      bodyTilt.add(pipe);
      const fl = new THREE.Mesh(flameGeo, flameMat);
      fl.rotation.x = Math.PI / 2;
      fl.position.set(px, spec.exhaustY, spec.rearZ + 0.34);
      fl.visible = false;
      bodyTilt.add(fl);
      exhaustFlames.push(fl);
    }
  });

  // Detailed Cockpit
  const dashGeo = new THREE.BoxGeometry(spec.glassWidth * 0.9, 0.24, 0.34);
  const seatBackGeo = new THREE.BoxGeometry(0.42, 0.54, 0.11);
  const gaugeTex = createGaugeClusterTexture(spec.offroadTires ? 'rally' : 'vw');
  textures.push(gaugeTex);
  const gaugeMat = new THREE.MeshBasicMaterial({ map: gaugeTex });
  materials.push(gaugeMat);
  const gaugeGeo = new THREE.PlaneGeometry(0.3, 0.1);
  geometries.push(dashGeo, seatBackGeo, gaugeGeo);

  const dash = new THREE.Mesh(dashGeo, matteBlackMat);
  dash.position.set(0, spec.dashY, spec.dashZ);
  const gaugeFace = new THREE.Mesh(gaugeGeo, gaugeMat);
  gaugeFace.position.set(-0.34, spec.dashY + 0.08, spec.dashZ + 0.18);
  const seatL = new THREE.Mesh(seatBackGeo, matteBlackMat);
  seatL.position.set(-0.34, spec.seatY + 0.14, spec.seatZ + 0.12);
  seatL.rotation.x = 0.2;
  const seatR = seatL.clone();
  seatR.position.x = 0.34;
  const steeringWheel = buildSteeringWheel(0.15, matteBlackMat, chromeMat, accentMat, geometries);
  steeringWheel.position.set(-0.34, spec.dashY + 0.1, spec.dashZ + 0.25);
  steeringWheel.rotation.x = -0.24;
  bodyTilt.add(dash, gaugeFace, seatL, seatR, steeringWheel);

  // Wheels + Brakes
  let tireTex: THREE.CanvasTexture | undefined;
  if (spec.offroadTires) {
    tireTex = createOffroadTireTexture();
    textures.push(tireTex);
  }
  const tireMat = new THREE.MeshStandardMaterial({
    color: spec.offroadTires ? 0x1c1f24 : 0x15181d,
    map: tireTex ?? null,
    roughness: spec.offroadTires ? 0.9 : 0.82,
    metalness: 0.05,
  });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.24, metalness: 0.88 });
  materials.push(tireMat, rotorMat);

  const r = spec.wheelRadius;
  const w = spec.wheelWidth;
  const rr = spec.rimRadius;
  const wheelGeoSet = {
    tireCore: new THREE.CylinderGeometry(r, r, w, 28),
    tireShoulder: new THREE.TorusGeometry(r - 0.048, 0.052, 10, 28),
    rimBarrel: new THREE.CylinderGeometry(rr, rr, w * 0.9, 22),
    rimLip: new THREE.TorusGeometry(rr - 0.005, 0.017, 8, 24),
    spoke: new THREE.BoxGeometry(0.024, rr * 0.9, 0.042),
    hub: new THREE.CylinderGeometry(0.056, 0.056, 0.042, 14),
    rotor: new THREE.CylinderGeometry(rr * 0.78, rr * 0.78, 0.04, 18),
    caliper: new THREE.BoxGeometry(0.072, 0.115, 0.08),
  };
  Object.values(wheelGeoSet).forEach((g) => geometries.push(g));

  const wheelCoords: [number, number, number][] = [
    [-spec.wheelX, r, spec.frontAxleZ],
    [spec.wheelX, r, spec.frontAxleZ],
    [-spec.wheelX, r, spec.rearAxleZ],
    [spec.wheelX, r, spec.rearAxleZ],
  ];
  const wheelPivots: THREE.Group[] = [];
  const wheelSpins: THREE.Group[] = [];
  wheelCoords.forEach(([x, y, z]) => {
    const built = buildDetailedWheel(
      {
        radius: r,
        width: w,
        rimRadius: rr,
        spokeCount: spec.spokeCount,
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
    headlightMat.emissiveIntensity = on ? 2.3 : 0.35;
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
    rearWingGroup,
    seatPos: { y: spec.seatY, z: spec.seatZ },
    seatX: 0.34,
    sideSpan: (spec.rearZ - spec.frontZ) * 0.78,
    bumperSpan: spec.bodyWidth * 0.94,
    baseClearcoat: spec.id === 'g63_4x4' && isPlayer ? 0.35 : 0.92,
    baseRoughness: spec.id === 'g63_4x4' && isPlayer ? 0.48 : 0.2,
    baseTireHex: spec.offroadTires ? 0x1c1f24 : 0x15181d,
    springHex: spec.caliperHex,
    bodyHalfWidth: halfW + 0.02,
    frontZ: spec.frontZ - 0.04,
    rearZ: spec.rearZ + 0.04,
    hoodY: spec.hoodY,
    hoodZ: spec.hoodZ,
    roofY: spec.roofY,
    windshieldSpec: spec.windshield,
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
    factoryPaintHex: isPlayer ? spec.playerPaint : spec.aiPaint,
    factoryRimHex: isPlayer ? spec.playerRim : spec.aiRim,
    rearWingGroup,
    wingPivotY: spec.wingY,
    wingPivotZ: spec.wingZ,
    wingMode: spec.id,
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
      hood: spec.camHood,
      cockpit: spec.camCockpit,
      bumper: spec.camBumper,
    },
    setHeadlightsEnabled,
    applyTuning,
    updateSuspension: suspensionRig.updateSuspension,
    applyDirtLevel: suspensionRig.applyDirtLevel,
    updateCabinMotion: suspensionRig.updateCabinMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createCarModel(carId: CarId, variant: 'player' | 'ai' = 'player'): CarModelRig {
  if (carId === 'hyper2000') return createHyperion2000Model(variant);
  if (carId === 'charger_drag') return createChargerDragModel(variant);
  if (carId === 'gtr_drag') return createGtrDragModel(variant);
  if (carId === 'gt3rs') return createPorscheGt3RsModel(variant);
  if (carId === 'raptor') return createFordRaptorRModel(variant);
  if (carId === 'lfa') return createLexusLfaModel(variant);
  if (carId === 'monster') return createMonsterTruckModel(variant);
  if (carId === 'r34') return createSkylineR34Model(variant);
  if (carId === 'dakar') return createPorscheDakarModel(variant);
  if (carId === 'f40') return createFerrariF40Model(variant);
  if (carId === 'supra') return createSupraMk4Model(variant);
  if (carId === 'm3e30') return createBmwM3E30Model(variant);
  if (carId === 'passat') return createPassatB5Model(variant);
  if (carId === 'silvia') return createSilviaS15Model(variant);
  if (carId === 'subaru') return createSubaruImpreza1998Model(variant);
  if (carId === 'abarth') return createAbarth595Model(variant);
  if (carId === 'alfa') return createAlfaGiuliaGTAModel(variant);
  if (carId === 'senna') return createMcLarenSennaModel(variant);
  if (carId === 'f1') return createFormula1Model(variant);
  if (carId in SIGNATURE_CAR_BLUEPRINTS) {
    return createSignatureCarModel(SIGNATURE_CAR_BLUEPRINTS[carId as SignatureCarId], variant);
  }
  return createQuattroS1Model(variant);
}


