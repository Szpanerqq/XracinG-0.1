import * as THREE from 'three';
import type { TrackSample } from '../types/racing';
import type { CarPhysicsState } from './physics';
import { freeRoamHeightAt, getHorizonExtraRoads } from './tracks';

export type TrafficVehicleKind = 'sedan' | 'van' | 'coupe';

interface TrafficSplineNode {
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
}

interface TrafficSpline {
  nodes: TrafficSplineNode[];
  closed: boolean;
}

export interface TrafficCar {
  kind: TrafficVehicleKind;
  splineIdx: number;
  sampleFloatIdx: number;
  laneOffset: number;
  targetLaneOffset: number;
  direction: 1 | -1;
  baseSpeed: number;
  speed: number;
  pos: THREE.Vector3;
  heading: number;
  mesh: THREE.Group;
  hitCooldown: number;
}

export interface TrafficSystem {
  group: THREE.Group;
  cars: TrafficCar[];
  step: (
    player: CarPhysicsState,
    samples: TrackSample[],
    dt: number,
    onImpact: (intensity: number, hitDirX?: number, hitDirZ?: number) => void
  ) => void;
  dispose: () => void;
}

const LANE_OFFSETS = [-6.4, 0, 6.4] as const;

const SEDAN_COLORS = [0xe5e7eb, 0x94a3b8, 0x1e293b, 0xfbbf24, 0x334155, 0x7f1d1d];
const COUPE_COLORS = [0x1d4ed8, 0xdc2626, 0x0f172a, 0xd1d5db];
const VAN_COLORS = [0xf8fafc, 0xcbd5e1, 0x475569];

const _toPlayer = new THREE.Vector3();
const _tForward = new THREE.Vector3();
const _tRight = new THREE.Vector3();

function buildStreetSplineNodes(points: THREE.Vector3[]): TrafficSplineNode[] {
  const nodes: TrafficSplineNode[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const tangent = new THREE.Vector3(next.x - prev.x, 0, next.z - prev.z);
    if (tangent.lengthSq() < 1e-6) {
      tangent.set(0, 0, -1);
    } else {
      tangent.normalize();
    }
    const normal = new THREE.Vector3().crossVectors(up, tangent).normalize();
    const p = points[i];
    const pos = new THREE.Vector3(p.x, freeRoamHeightAt(p.x, p.z), p.z);
    nodes.push({ pos, tangent, normal });
  }
  return nodes;
}

export function createHighwayTraffic(
  samples: TrackSample[],
  mode: 'highway' | 'horizon' = 'highway'
): TrafficSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Shared materials
  const cabinGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const dummyOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xff6a00,
    roughness: 0.52,
    metalness: 0.08,
  });
  const dummyAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.45,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.85,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.9,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });
  const cargoBoxMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.65,
  });
  materials.push(
    cabinGlassMat,
    dummyOrangeMat,
    dummyAccentMat,
    wheelMat,
    headlightMat,
    taillightMat,
    cargoBoxMat
  );

  // Shared geometries
  const sedanBodyGeo = new THREE.BoxGeometry(1.82, 0.56, 4.45);
  const sedanCabinGeo = new THREE.BoxGeometry(1.48, 0.48, 2.2);
  const coupeBodyGeo = new THREE.BoxGeometry(1.86, 0.48, 4.35);
  const coupeCabinGeo = new THREE.BoxGeometry(1.44, 0.42, 1.85);
  const vanCabGeo = new THREE.BoxGeometry(1.86, 1.05, 1.45);
  const vanBoxGeo = new THREE.BoxGeometry(1.94, 1.45, 3.45);
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const lampGeo = new THREE.BoxGeometry(0.32, 0.14, 0.06);
  const dummyTorsoGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.28, 10);
  const dummyHeadGeo = new THREE.SphereGeometry(0.1, 10, 8);
  const dummyBandGeo = new THREE.BoxGeometry(0.16, 0.05, 0.16);
  const vanWindGeo = new THREE.BoxGeometry(1.66, 0.46, 0.08);
  const mirrorGeo = new THREE.BoxGeometry(0.14, 0.1, 0.18);

  geometries.push(
    sedanBodyGeo,
    sedanCabinGeo,
    coupeBodyGeo,
    coupeCabinGeo,
    vanCabGeo,
    vanBoxGeo,
    wheelGeo,
    lampGeo,
    dummyTorsoGeo,
    dummyHeadGeo,
    dummyBandGeo,
    vanWindGeo,
    mirrorGeo
  );

  const isHorizon = mode === 'horizon';
  const splines: TrafficSpline[] = [
    {
      nodes: samples.map((s) => ({ pos: s.pos, tangent: s.tangent, normal: s.normal })),
      closed: true,
    },
  ];
  if (isHorizon) {
    const asphaltStreets = getHorizonExtraRoads().filter((r) => r.kind === 'asphalt');
    for (const st of asphaltStreets) {
      splines.push({
        nodes: buildStreetSplineNodes(st.points),
        closed: false,
      });
    }
  }

  const cars: TrafficCar[] = [];
  const HORIZON_COLORS = [
    0x14533c, 0xb91c1c, 0xe5e7eb, 0x1e3a8a, 0x475569, 0xd97706, 0x0f766e, 0x6d28d9,
  ];
  const playerStartPos = samples[0].pos;
  let colorCounter = 0;

  const spawnTrafficCar = (
    splineIdx: number,
    startIdx: number,
    direction: 1 | -1,
    laneOffset: number,
    kind: TrafficVehicleKind,
    baseSpeed: number
  ) => {
    const palette = isHorizon
      ? HORIZON_COLORS
      : kind === 'coupe'
        ? COUPE_COLORS
        : kind === 'van'
          ? VAN_COLORS
          : SEDAN_COLORS;
    const colorHex = palette[colorCounter % palette.length];
    colorCounter++;

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.3,
      metalness: 0.45,
      clearcoat: 0.6,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.55,
    });
    materials.push(bodyMat);

    const mesh = new THREE.Group();

    const addTrafficDummy = (dx: number, dy: number, dz: number) => {
      const torso = new THREE.Mesh(dummyTorsoGeo, dummyOrangeMat);
      torso.position.set(dx, dy, dz);
      const head = new THREE.Mesh(dummyHeadGeo, dummyOrangeMat);
      head.position.set(dx, dy + 0.24, dz);
      const band = new THREE.Mesh(dummyBandGeo, dummyAccentMat);
      band.position.set(dx, dy + 0.24, dz);
      mesh.add(torso, head, band);
    };

    if (kind === 'van') {
      const cab = new THREE.Mesh(vanCabGeo, bodyMat);
      cab.position.set(0, 0.72, -1.65);
      cab.castShadow = true;
      const box = new THREE.Mesh(vanBoxGeo, cargoBoxMat);
      box.position.set(0, 1.04, 0.8);
      box.castShadow = true;
      const wind = new THREE.Mesh(vanWindGeo, cabinGlassMat);
      wind.position.set(0, 0.92, -2.36);
      mesh.add(cab, box, wind);
      addTrafficDummy(isHorizon ? 0.42 : -0.42, 0.82, -1.78);
    } else if (kind === 'coupe') {
      const body = new THREE.Mesh(coupeBodyGeo, bodyMat);
      body.position.set(0, 0.5, 0);
      body.castShadow = true;
      addTrafficDummy(-0.34, 0.74, 0.12);
      addTrafficDummy(0.34, 0.74, 0.12);
      const cabin = new THREE.Mesh(coupeCabinGeo, cabinGlassMat);
      cabin.position.set(0, 0.9, 0.15);
      mesh.add(body, cabin);
    } else {
      const body = new THREE.Mesh(sedanBodyGeo, bodyMat);
      body.position.set(0, 0.54, 0);
      body.castShadow = true;
      addTrafficDummy(-0.35, 0.82, 0.08);
      addTrafficDummy(0.35, 0.82, 0.08);
      const cabin = new THREE.Mesh(sedanCabinGeo, cabinGlassMat);
      cabin.position.set(0, 0.98, 0.1);
      mesh.add(body, cabin);
    }

    const zWheel = kind === 'van' ? 1.55 : 1.38;
    const xWheel = 0.86;
    [
      [-xWheel, 0.32, -zWheel],
      [xWheel, 0.32, -zWheel],
      [-xWheel, 0.32, zWheel],
      [xWheel, 0.32, zWheel],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, wy, wz);
      mesh.add(w);
    });

    [-0.94, 0.94].forEach((mx) => {
      const m = new THREE.Mesh(mirrorGeo, bodyMat);
      m.position.set(mx, kind === 'van' ? 0.88 : 0.78, kind === 'van' ? -1.85 : -0.62);
      mesh.add(m);
    });

    const zFront = kind === 'van' ? -2.38 : -2.22;
    const zRear = kind === 'van' ? 2.53 : 2.23;
    const yLamp = kind === 'van' ? 0.54 : 0.56;
    [-0.64, 0.64].forEach((lx) => {
      const hl = new THREE.Mesh(lampGeo, headlightMat);
      hl.position.set(lx, yLamp, zFront);
      const tl = new THREE.Mesh(lampGeo, taillightMat);
      tl.position.set(lx, yLamp, zRear);
      mesh.add(hl, tl);
    });

    const s = splines[splineIdx].nodes[startIdx];
    const pos = s.pos.clone().addScaledVector(s.normal, laneOffset);
    const heading =
      direction === 1
        ? Math.atan2(-s.tangent.x, -s.tangent.z)
        : Math.atan2(s.tangent.x, s.tangent.z);
    mesh.position.copy(pos);
    mesh.rotation.y = heading;
    group.add(mesh);

    cars.push({
      kind,
      splineIdx,
      sampleFloatIdx: startIdx,
      laneOffset,
      targetLaneOffset: laneOffset,
      direction,
      baseSpeed,
      speed: baseSpeed,
      pos,
      heading,
      mesh,
      hitCooldown: 0,
    });
  };

  // Main track / FH4 grand loop traffic
  const mainCount = splines[0].nodes.length;
  const MAIN_TRAFFIC_COUNT = isHorizon ? 88 : 18;
  for (let i = 0; i < MAIN_TRAFFIC_COUNT; i++) {
    const startIdx = Math.floor(28 + (i / MAIN_TRAFFIC_COUNT) * (mainCount - 36)) % mainCount;
    const direction: 1 | -1 = isHorizon ? (i % 2 === 0 ? 1 : -1) : 1;
    const laneIdx = i % 3;
    const laneOffset = isHorizon
      ? direction === 1
        ? -3.5
        : 3.5
      : LANE_OFFSETS[laneIdx];
    const kind: TrafficVehicleKind =
      laneIdx === 2 && i % 2 === 0 ? 'van' : laneIdx === 0 ? 'coupe' : 'sedan';
    const baseSpeed = isHorizon
      ? 16.5 + (i % 4) * 2.4
      : laneIdx === 0
        ? 31 + (i % 3) * 2.5
        : laneIdx === 1
          ? 26 + (i % 3) * 1.8
          : 21.5 + (i % 2) * 1.8;
    spawnTrafficCar(0, startIdx, direction, laneOffset, kind, baseSpeed);
  }

  // FH4 interior asphalt streets traffic (including Arequipa, Volcano spiral & expanded highways)
  if (isHorizon && splines.length > 1) {
    const streetCounts = [5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 4, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4];
    for (let sIdx = 1; sIdx < splines.length; sIdx++) {
      const nodes = splines[sIdx].nodes;
      const n = nodes.length;
      if (n < 12) continue;
      const perStreet = streetCounts[sIdx - 1] ?? 4;
      for (let k = 0; k < perStreet; k++) {
        let startIdx = Math.floor(6 + ((k + 0.5) / perStreet) * (n - 12));
        startIdx = Math.max(4, Math.min(n - 5, startIdx));
        // Nudge off player spawn / hub center if too close
        if (nodes[startIdx].pos.distanceTo(playerStartPos) < 28) {
          startIdx = Math.min(n - 5, startIdx + 12);
        }
        const direction: 1 | -1 = k % 2 === 0 ? 1 : -1;
        const laneOffset = direction === 1 ? -3.0 : 3.0;
        const kind: TrafficVehicleKind =
          k % 3 === 2 ? 'van' : k % 2 === 0 ? 'sedan' : 'coupe';
        const baseSpeed = 14.5 + ((sIdx + k) % 4) * 2.0;
        spawnTrafficCar(sIdx, startIdx, direction, laneOffset, kind, baseSpeed);
      }
    }
  }

  const step = (
    player: CarPhysicsState,
    _trackSamples: TrackSample[],
    dt: number,
    onImpact: (intensity: number, hitDirX?: number, hitDirZ?: number) => void
  ) => {
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i];
      if (c.hitCooldown > 0) c.hitCooldown = Math.max(0, c.hitCooldown - dt);

      const spline = splines[c.splineIdx];
      const nodes = spline.nodes;
      const n = nodes.length;

      // Keep safe following gap behind slower vehicles on same spline, direction & lane
      let desiredSpeed = c.baseSpeed;
      for (let j = 0; j < cars.length; j++) {
        if (i === j) continue;
        const other = cars[j];
        if (
          other.splineIdx !== c.splineIdx ||
          other.direction !== c.direction ||
          Math.abs(other.targetLaneOffset - c.targetLaneOffset) > 1.5
        ) {
          continue;
        }
        let idxDiff = (other.sampleFloatIdx - c.sampleFloatIdx) * c.direction;
        if (spline.closed && idxDiff < 0) idxDiff += n;
        if (idxDiff > 0 && idxDiff < 6.0) {
          desiredSpeed = Math.min(desiredSpeed, Math.max(9.5, other.speed - 2.0));
        }
      }

      c.speed += (desiredSpeed - c.speed) * Math.min(1, dt * 2.2);

      const curIdx = Math.min(n - 2, Math.max(0, Math.floor(c.sampleFloatIdx)));
      const nextIdx = spline.closed ? (curIdx + 1) % n : Math.min(n - 1, curIdx + 1);
      const segLen = nodes[curIdx].pos.distanceTo(nodes[nextIdx].pos) || 1;
      const deltaIdx = (c.speed * dt * c.direction) / segLen;

      if (spline.closed) {
        c.sampleFloatIdx = (((c.sampleFloatIdx + deltaIdx) % n) + n) % n;
      } else {
        c.sampleFloatIdx += deltaIdx;
        if (c.direction === 1 && c.sampleFloatIdx >= n - 2.5) {
          c.sampleFloatIdx = n - 2.5;
          c.direction = -1;
          c.targetLaneOffset = 3.0;
        } else if (c.direction === -1 && c.sampleFloatIdx <= 1.5) {
          c.sampleFloatIdx = 1.5;
          c.direction = 1;
          c.targetLaneOffset = -3.0;
        }
      }

      c.laneOffset += (c.targetLaneOffset - c.laneOffset) * Math.min(1, dt * 4);

      const idxA = spline.closed
        ? Math.floor(c.sampleFloatIdx) % n
        : Math.min(n - 2, Math.max(0, Math.floor(c.sampleFloatIdx)));
      const idxB = spline.closed ? (idxA + 1) % n : idxA + 1;
      const alpha = THREE.MathUtils.clamp(c.sampleFloatIdx - Math.floor(c.sampleFloatIdx), 0, 1);
      const sA = nodes[idxA];
      const sB = nodes[idxB];

      c.pos.lerpVectors(sA.pos, sB.pos, alpha).addScaledVector(sA.normal, c.laneOffset);
      const targetHeading =
        c.direction === 1
          ? Math.atan2(-sA.tangent.x, -sA.tangent.z)
          : Math.atan2(sA.tangent.x, sA.tangent.z);
      let hDiff = targetHeading - c.heading;
      while (hDiff > Math.PI) hDiff -= Math.PI * 2;
      while (hDiff < -Math.PI) hDiff += Math.PI * 2;
      c.heading += hDiff * Math.min(1, dt * 8);

      c.mesh.position.copy(c.pos);
      c.mesh.rotation.y = c.heading;

      // Player vs Traffic oriented collision check
      _toPlayer.subVectors(player.pos, c.pos);
      if (Math.abs(_toPlayer.x) > 5.5 || Math.abs(_toPlayer.z) > 5.5) continue;

      _tForward.set(-Math.sin(c.heading), 0, -Math.cos(c.heading));
      _tRight.set(Math.cos(c.heading), 0, -Math.sin(c.heading));

      const localZ = _toPlayer.dot(_tForward);
      const localX = _toPlayer.dot(_tRight);
      const halfW = 1.9;
      const halfL = c.kind === 'van' ? 4.4 : 4.15;

      if (Math.abs(localX) < halfW && Math.abs(localZ) < halfL) {
        const overlapX = halfW - Math.abs(localX);
        const overlapZ = halfL - Math.abs(localZ);

        if (overlapX < overlapZ) {
          const signX = localX >= 0 ? 1 : -1;
          player.pos.addScaledVector(_tRight, signX * (overlapX + 0.08));
          const relVn = player.vel.dot(_tRight);
          if (relVn * signX < 0) {
            player.vel.addScaledVector(_tRight, -relVn * 1.35);
          }
          player.vel.multiplyScalar(0.84);
        } else {
          const signZ = localZ >= 0 ? 1 : -1;
          player.pos.addScaledVector(_tForward, signZ * (overlapZ + 0.1));
          const trafficVelZ = c.speed;
          const playerVelZ = player.vel.dot(_tForward);
          const relSpeed = Math.abs(playerVelZ - trafficVelZ);
          player.vel.addScaledVector(_tForward, (trafficVelZ - playerVelZ) * 0.72);
          if (c.hitCooldown <= 0) {
            onImpact(
              Math.max(4, relSpeed),
              c.pos.x - player.pos.x,
              c.pos.z - player.pos.z
            );
            c.hitCooldown = 0.72;
          }
          c.speed = Math.max(10, c.speed * 0.65);
          continue;
        }

        if (c.hitCooldown <= 0) {
          onImpact(
            Math.max(4, player.vel.length() * 0.45),
            c.pos.x - player.pos.x,
            c.pos.z - player.pos.z
          );
          c.hitCooldown = 0.72;
        }
      }
    }
  };

  return {
    group,
    cars,
    step,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
