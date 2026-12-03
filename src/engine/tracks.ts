import * as THREE from 'three';
import { TRACKS, type MinimapTrackData, type TrackDefinition, type TrackSample } from '../types/racing';

export interface WorldCollider {
  id: number;
  kind: 'circle' | 'box';
  x: number;
  z: number;
  r: number;
  hx: number;
  hz: number;
  cos: number;
  sin: number;
  minY: number;
  maxY: number;
  lastStamp: number;
}

export class WorldColliderIndex {
  private readonly cellSize = 90;
  private readonly cells = new Map<string, WorldCollider[]>();
  private nextId = 1;
  private stampCounter = 1;

  private insertCollider(c: WorldCollider, boundR: number): void {
    const minCx = Math.floor((c.x - boundR) / this.cellSize);
    const maxCx = Math.floor((c.x + boundR) / this.cellSize);
    const minCz = Math.floor((c.z - boundR) / this.cellSize);
    const maxCz = Math.floor((c.z + boundR) / this.cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = `${cx},${cz}`;
        let list = this.cells.get(key);
        if (!list) {
          list = [];
          this.cells.set(key, list);
        }
        list.push(c);
      }
    }
  }

  registerCircle(x: number, z: number, radius: number, minY = -50, maxY = 500): void {
    if (radius <= 0.05) return;
    this.insertCollider(
      {
        id: this.nextId++,
        kind: 'circle',
        x,
        z,
        r: radius,
        hx: radius,
        hz: radius,
        cos: 1,
        sin: 0,
        minY,
        maxY,
        lastStamp: 0,
      },
      radius
    );
  }

  registerBox(
    x: number,
    z: number,
    halfW: number,
    halfD: number,
    rotY = 0,
    minY = -50,
    maxY = 500
  ): void {
    if (halfW <= 0.05 || halfD <= 0.05) return;
    const boundR = Math.hypot(halfW, halfD);
    this.insertCollider(
      {
        id: this.nextId++,
        kind: 'box',
        x,
        z,
        r: boundR,
        hx: halfW,
        hz: halfD,
        cos: Math.cos(rotY),
        sin: Math.sin(rotY),
        minY,
        maxY,
        lastStamp: 0,
      },
      boundR
    );
  }

  query(x: number, z: number, radius: number): WorldCollider[] {
    const stamp = ++this.stampCounter;
    const out: WorldCollider[] = [];
    const minCx = Math.floor((x - radius) / this.cellSize);
    const maxCx = Math.floor((x + radius) / this.cellSize);
    const minCz = Math.floor((z - radius) / this.cellSize);
    const maxCz = Math.floor((z + radius) / this.cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.cells.get(`${cx},${cz}`);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (c.lastStamp === stamp) continue;
          c.lastStamp = stamp;
          out.push(c);
        }
      }
    }
    return out;
  }
}

export interface BuiltTrack {
  group: THREE.Group;
  samples: TrackSample[];
  roadHalfWidth: number;
  barrierDist: number;
  colliders?: WorldColliderIndex;
  minimapData: MinimapTrackData;
  update?: (dt: number) => void;
  dispose: () => void;
}

export const HORIZON_HUB_POS = { x: -45, z: -55 };
export const HORIZON_TEST_POS = { x: 640, z: 580 };
export const HORIZON_PIT_POS = { x: 548, z: 650 };
export const HORIZON_SPEED_TRAP = { x: 702, z: 470, halfWidth: 16 };
export const HORIZON_EDINBURGH_POS = { x: -435, z: -435 };
export const HORIZON_LONDON_POS = { x: 1550, z: -2150 };
export const HORIZON_LUBLIN_POS = { x: 3340, z: -560 };
export const HORIZON_LOS_ANGELES_POS = { x: -3620, z: 2860 };
export const HORIZON_LAKE_POS = { x: 1320, z: -290, r: 800 };
export const HORIZON_GDANSK_POS = { x: 2050, z: -3850 };
export const HORIZON_SANDY_SHORES_POS = { x: -2150, z: 1050 };
export const HORIZON_AIRSTRIP_POS = { x: -2620, z: 1480 };
export const HORIZON_DZBENIN_POS = { x: 2250, z: 1350 };
export const HORIZON_AREQUIPA_POS = { x: 420, z: 2220 };
export const HORIZON_VOLCANO_POS = { x: -2350, z: -2450 };
export const HORIZON_CANYON_POS = { x: -1450, z: 1920 };
export const HORIZON_MOUNTAIN_CITY_POS = { x: 60, z: -2620 };
export const HORIZON_MOUNTAINS_POS = { x: 60, z: -2920 };
export const HORIZON_MOSCOW_POS = { x: 3550, z: -2650 };
export const HORIZON_TOKYO_POS = { x: -4120, z: -1180 };
export const HORIZON_DRAG_POS = {
  x: 2280,
  startZ: 920,
  finishZ: -1780,
  endZ: -2180,
  halfWidth: 18,
};

function horizonLakeRadiusAt(angle: number): number {
  const organic =
    1 +
    0.14 * Math.sin(angle * 3 + 0.4) +
    0.085 * Math.cos(angle * 5 - 1.15) +
    0.045 * Math.sin(angle * 7 + 0.6);
  let r = HORIZON_LAKE_POS.r * organic;
  const eastCos = Math.max(0, Math.cos(angle));
  r = Math.min(r, 790 - eastCos * 55 + 22 * Math.sin(angle * 2));
  const swAlign = Math.max(0, Math.cos(angle - 2.38));
  r -= swAlign * 95;
  return THREE.MathUtils.clamp(r, 560, 910);
}

function horizonLakeMetrics(x: number, z: number): { dist: number; angle: number; shoreR: number } {
  const dx = x - HORIZON_LAKE_POS.x;
  const dz = z - HORIZON_LAKE_POS.z;
  const dist = Math.hypot(dx, dz);
  const angle = Math.atan2(dz, dx);
  return { dist, angle, shoreR: horizonLakeRadiusAt(angle) };
}

function balticCoastZ(x: number): number {
  return -4120 + 68 * Math.sin((x - 1950) * 0.0032) + 28 * Math.cos(x * 0.0085);
}

function balticCoastMetrics(x: number, z: number): {
  coastZ: number;
  seaWeight: number;
  beachWeight: number;
  openHorizonMask: number;
} {
  const sectorX =
    THREE.MathUtils.smoothstep(x, 1440, 1680) *
    (1 - THREE.MathUtils.smoothstep(x, 3040, 3360));
  const coastZ = balticCoastZ(x);
  if (sectorX < 0.001) {
    return { coastZ, seaWeight: 0, beachWeight: 0, openHorizonMask: 0 };
  }
  const seaWeight = sectorX * (1 - THREE.MathUtils.smoothstep(z, coastZ - 26, coastZ + 10));
  const beachWeight =
    sectorX *
    THREE.MathUtils.smoothstep(z, coastZ - 14, coastZ + 18) *
    (1 - THREE.MathUtils.smoothstep(z, coastZ + 68, coastZ + 115));
  const openHorizonMask =
    THREE.MathUtils.smoothstep(x, 1460, 1740) *
    (1 - THREE.MathUtils.smoothstep(x, 3000, 3320)) *
    THREE.MathUtils.smoothstep(-z, 4040, 4480);
  return { coastZ, seaWeight, beachWeight, openHorizonMask };
}

export interface HorizonEasterEggSpec {
  id: string;
  label: string;
  hint: string;
  x: number;
  z: number;
}

export const HORIZON_EASTER_EGGS: HorizonEasterEggSpec[] = [
  { id: 'ufo_sandy', label: 'Rozbite UFO na Wydmach', hint: 'Dalekie wydmy północno-zachodnie', x: -3580, z: -340 },
  { id: 'monolith_desert', label: 'Chromowany Monolit', hint: 'Ukryty załom pustyni', x: -3180, z: 1980 },
  { id: 'tdi_lublin', label: 'Złoty Pomnik 1.9 TDI', hint: 'Wzgórza za Lublinem', x: 3960, z: -890 },
  { id: 'la_pacific_idol', label: 'Złoty Totem Pacyfiku', hint: 'Klif nad oceanem na zachód od LA', x: -4540, z: 2660 },
  { id: 'lake_secret_islet', label: 'Złoty Puchar Tajnej Wysepki', hint: 'Samotna wysepka na Wielkim Jeziorze', x: 1810, z: -490 },
  { id: 'volcano_crystal', label: 'Kryształ Wnętrza Kalderu', hint: 'Dno krateru Wielkiego Wulkanu', x: -2390, z: -2510 },
  { id: 'mountain_peak_axe', label: 'Złoty Czekan na Szczycie Gór', hint: 'Najwyższy szczyt Gór Horizon', x: 380, z: -2940 },
  { id: 'canyon_totem', label: 'Skalny Totem Kanionu', hint: 'Półka skalna nad Kanionem', x: -1490, z: 1740 },
  { id: 'jungle_skull', label: 'Złota Czaszka Dżungli', hint: 'Głęboko w tropikach za Dzbeninem', x: 3480, z: 2060 },
  { id: 'arctic_capsule', label: 'Zamarznięta Kapsuła Czasu', hint: 'Północna przełęcz graniczna', x: 1260, z: -3980 },
];

export interface HorizonFestivalSpec {
  id: string;
  label: string;
  biome: string;
  short: string;
  x: number;
  z: number;
  yaw: number;
}

export const HORIZON_FESTIVALS: HorizonFestivalSpec[] = [
  { id: 'fest_highlands', label: 'Horizon Highlands Hub', biome: 'Highlands', short: 'H1', x: -45, z: -55, yaw: 0 },
  { id: 'fest_london', label: 'Horizon London Urban', biome: 'Londyn', short: 'H2', x: 1550, z: -2255, yaw: 0 },
  { id: 'fest_desert', label: 'Horizon Sandy Shores', biome: 'Pustynia / Kanion', short: 'H3', x: -2140, z: 1125, yaw: 0 },
  { id: 'fest_jungle', label: 'Horizon Dzbenin Tropiki', biome: 'Dżungla', short: 'H4', x: 2250, z: 1470, yaw: Math.PI },
  { id: 'fest_arequipa', label: 'Horizon Arequipa Andy', biome: 'Arequipa', short: 'H5', x: 420, z: 2295, yaw: Math.PI },
  { id: 'fest_volcano', label: 'Horizon Mega Wulkan', biome: 'Wulkan', short: 'H6', x: -1120, z: -1750, yaw: -0.65 },
  { id: 'fest_drag', label: 'Horizon Strefa Drag', biome: 'Strefa Drag', short: 'H7', x: 2236, z: 920, yaw: Math.PI / 2 },
  { id: 'fest_lublin', label: 'Horizon Lublin Stare Miasto', biome: 'Lublin', short: 'H8', x: 3340, z: -685, yaw: 0 },
  { id: 'fest_la', label: 'Horizon Los Angeles Sunset', biome: 'Los Angeles', short: 'H9', x: -3620, z: 2745, yaw: 0 },
  { id: 'fest_mountains', label: 'Horizon Miasto w Górach', biome: 'Góry / Szczyt', short: 'H10', x: 60, z: -2572, yaw: Math.PI },
  { id: 'fest_moscow', label: 'Horizon Moskwa Prospekt', biome: 'Moskwa', short: 'H11', x: 3492, z: -2518, yaw: 0 },
  { id: 'fest_tokyo', label: 'Horizon Tokio Shibuya', biome: 'Tokio', short: 'H12', x: -4042, z: -1042, yaw: 0 },
  { id: 'fest_gdansk', label: 'Horizon Gdańsk Nadmorski', biome: 'Gdańsk · Bałtyk', short: 'H13', x: 2050, z: -3735, yaw: 0 },
];

export const HORIZON_PARKING_ZONES = [
  { x: -330, z: -365, w: 84, d: 62, label: 'Parking Edynburg' },
  { x: -135, z: -85, w: 66, d: 52, label: 'Parking Festival' },
  { x: 1390, z: -2040, w: 94, d: 68, label: 'Parking Londyn' },
  { x: -2020, z: 1035, w: 72, d: 54, label: 'Parking Sandy Shores' },
  { x: 525, z: 2145, w: 68, d: 50, label: 'Parking Arequipa' },
  { x: 3195, z: -485, w: 72, d: 52, label: 'Parking Lublin' },
  { x: -3465, z: 2945, w: 78, d: 56, label: 'Parking Los Angeles' },
  { x: 118, z: -2668, w: 54, d: 42, label: 'Parking Miasto w Górach' },
  { x: 3395, z: -2495, w: 76, d: 54, label: 'Parking Moskwa' },
  { x: -3945, z: -1245, w: 78, d: 56, label: 'Parking Tokio' },
  { x: 2215, z: -3965, w: 76, d: 54, label: 'Parking Plaża Gdańsk' },
];
export const F1_PIT_POS = { x: -12.6, z: -90 };

export type FreeRoamBiome =
  | 'highlands'
  | 'edinburgh'
  | 'london'
  | 'lublin'
  | 'los_angeles'
  | 'moscow'
  | 'tokyo'
  | 'gdansk'
  | 'beach'
  | 'desert'
  | 'canyon'
  | 'jungle'
  | 'volcano'
  | 'arequipa'
  | 'mountains'
  | 'mountain_city';

function canyonSpineMetrics(x: number, z: number): { dist: number; t: number } {
  const ax = -1920;
  const az = 1800;
  const bx = -940;
  const bz = 2070;
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  const rawT = ((x - ax) * dx + (z - az) * dz) / lenSq;
  const t = THREE.MathUtils.clamp(rawT, 0, 1);
  // Slight organic canyon meander
  const px = ax + dx * t;
  const pz = az + dz * t + Math.sin(t * Math.PI * 2) * 38;
  return { dist: Math.hypot(x - px, z - pz), t };
}

export function freeRoamBiomeAt(x: number, z: number): FreeRoamBiome {
  const baltic = balticCoastMetrics(x, z);
  if (baltic.beachWeight > 0.35 || baltic.seaWeight > 0.25) {
    return 'beach';
  }
  if (Math.hypot(x - HORIZON_GDANSK_POS.x, z - HORIZON_GDANSK_POS.z) < 720) {
    return 'gdansk';
  }
  const mtnCityD = Math.hypot(x - HORIZON_MOUNTAIN_CITY_POS.x, z - HORIZON_MOUNTAIN_CITY_POS.z);
  if (mtnCityD < 285) {
    return 'mountain_city';
  }
  if (mtnCityD < 940) {
    return 'mountains';
  }
  if (Math.hypot(x - HORIZON_MOSCOW_POS.x, z - HORIZON_MOSCOW_POS.z) < 820) {
    return 'moscow';
  }
  if (Math.hypot(x - HORIZON_TOKYO_POS.x, z - HORIZON_TOKYO_POS.z) < 840) {
    return 'tokyo';
  }
  if (Math.hypot(x - HORIZON_VOLCANO_POS.x, z - HORIZON_VOLCANO_POS.z) < 1450) {
    return 'volcano';
  }
  if (Math.hypot(x - HORIZON_LUBLIN_POS.x, z - HORIZON_LUBLIN_POS.z) < 680) {
    return 'lublin';
  }
  if (Math.hypot(x - HORIZON_LOS_ANGELES_POS.x, z - HORIZON_LOS_ANGELES_POS.z) < 780) {
    return 'los_angeles';
  }
  if (Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z) < 660) {
    return 'arequipa';
  }
  const can = canyonSpineMetrics(x, z);
  if (can.dist < 195) {
    return 'canyon';
  }
  if (Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z) < 1150) {
    return 'london';
  }
  if (Math.hypot(x - HORIZON_EDINBURGH_POS.x, z - HORIZON_EDINBURGH_POS.z) < 485) {
    return 'edinburgh';
  }
  if (
    Math.hypot(x - -2850, z - 1250) < 2350 ||
    (x < -1250 && z > -550)
  ) {
    return 'desert';
  }
  if (
    Math.hypot(x - 2750, z - 1550) < 2350 ||
    (x > 1320 && z > 340)
  ) {
    return 'jungle';
  }
  return 'highlands';
}

export interface HorizonRampSpec {
  x: number;
  z: number;
  yaw: number;
  halfW: number;
  upLen: number;
  downLen: number;
  height: number;
  label: string;
}

export const HORIZON_RAMPS: HorizonRampSpec[] = [
  { x: -82, z: -76, yaw: 0, halfW: 6.2, upLen: 34, downLen: 14, height: 4.1, label: 'Rampa Festival' },
  { x: 140, z: -135, yaw: -0.42, halfW: 6.0, upLen: 30, downLen: 14, height: 3.7, label: 'Skok nad Loch' },
  { x: 608, z: 485, yaw: 0, halfW: 6.8, upLen: 36, downLen: 16, height: 4.6, label: 'Mega Rampa Testowa' },
  { x: -420, z: 495, yaw: 0.72, halfW: 6.0, upLen: 32, downLen: 14, height: 3.9, label: 'Skok Kamieniołom' },
  { x: 255, z: -690, yaw: 1.48, halfW: 6.0, upLen: 32, downLen: 14, height: 3.8, label: 'Skok Wrzosowiska' },
  { x: -435, z: -265, yaw: 0, halfW: 5.8, upLen: 30, downLen: 14, height: 3.6, label: 'Skok Edynburg' },
  { x: 250, z: 1020, yaw: -1.35, halfW: 6.4, upLen: 34, downLen: 15, height: 4.3, label: 'Mega Skok Południe' },
  { x: -1760, z: 860, yaw: -0.95, halfW: 6.8, upLen: 36, downLen: 16, height: 5.1, label: 'Kanion Sandy Shores' },
  { x: 2040, z: 1120, yaw: 0.78, halfW: 6.4, upLen: 34, downLen: 15, height: 4.7, label: 'Skok Świątynia Dzbenin' },
  { x: 1740, z: -1950, yaw: -0.45, halfW: 6.4, upLen: 34, downLen: 15, height: 4.4, label: 'Skok London Docks' },
  { x: -1450, z: 1920, yaw: -1.32, halfW: 6.4, upLen: 34, downLen: 15, height: 4.5, label: 'Skok Kanion Czerwonych Skał' },
  { x: -1240, z: -1860, yaw: 0.9, halfW: 6.2, upLen: 32, downLen: 14, height: 4.4, label: 'Skok Podnóże Wulkanu' },
  { x: -2060, z: -2255, yaw: 0.78, halfW: 6.6, upLen: 34, downLen: 15, height: 5.4, label: 'Mega Skok Krater Wulkanu' },
  { x: 325, z: 2040, yaw: 0.25, halfW: 6.0, upLen: 30, downLen: 14, height: 3.9, label: 'Skok Andy Arequipa' },
  { x: 3255, z: -380, yaw: -0.6, halfW: 6.2, upLen: 32, downLen: 14, height: 4.2, label: 'Skok Zamek Lublin' },
  { x: -3810, z: 2860, yaw: 1.57, halfW: 6.4, upLen: 34, downLen: 15, height: 4.6, label: 'Skok Santa Monica LA' },
  { x: 205, z: -2695, yaw: -0.78, halfW: 6.4, upLen: 32, downLen: 14, height: 5.2, label: 'Skok Alpejska Grań' },
  { x: 3655, z: -2495, yaw: -0.7, halfW: 6.4, upLen: 34, downLen: 15, height: 4.6, label: 'Skok Moskwa City' },
  { x: -4295, z: -1180, yaw: 1.57, halfW: 6.4, upLen: 34, downLen: 15, height: 4.8, label: 'Skok Tokio Wangan' },
  { x: 2390, z: -4055, yaw: 0.25, halfW: 6.4, upLen: 32, downLen: 14, height: 4.5, label: 'Skok Wydma Bałtyk Gdańsk' },
];

export type ExtraRoadKind = 'asphalt' | 'gravel' | 'crosscountry';

export interface ExtraRoadSplineData {
  kind: ExtraRoadKind;
  halfWidth: number;
  points: THREE.Vector3[];
  isBridgeFlags: boolean[];
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function buildVolcanoSpiralPoints(): [number, number, number][] {
  const pts: [number, number, number][] = [
    [-280, 0, -900],
    [-920, 0, -1550],
    [-1120, 0, -1750],
  ];
  const vx = HORIZON_VOLCANO_POS.x;
  const vz = HORIZON_VOLCANO_POS.z;
  const startAngle = Math.atan2(-1750 - vz, -1120 - vx);
  const steps = 40;
  // Smooth continuous 1.7-turn climb from foothills (r=1380) to crater rim (r=348)
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const angle = startAngle + u * Math.PI * 3.4;
    const radius = 1360 - u * (1360 - 348);
    pts.push([
      Math.round(vx + Math.cos(angle) * radius),
      0,
      Math.round(vz + Math.sin(angle) * radius),
    ]);
  }
  // Complete full 360-degree Crater Rim scenic loop at r=348
  const rimStartAngle = startAngle + Math.PI * 3.4;
  for (let k = 1; k <= 12; k++) {
    const a = rimStartAngle + (k / 12) * Math.PI * 2;
    pts.push([
      Math.round(vx + Math.cos(a) * 348),
      0,
      Math.round(vz + Math.sin(a) * 348),
    ]);
  }
  return pts;
}

function buildVolcanoCalderaDescentPoints(): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const vx = HORIZON_VOLCANO_POS.x;
  const vz = HORIZON_VOLCANO_POS.z;
  const steps = 22;
  // Smooth spiral ramp descending gently inside crater from rim (r=348) to caldera floor (r=120)
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = 0.25 + u * Math.PI * 1.75;
    const r = 348 - u * (348 - 120);
    pts.push([Math.round(vx + Math.cos(a) * r), 0, Math.round(vz + Math.sin(a) * r)]);
  }
  // Caldera floor loop around crater floor
  const endA = 0.25 + Math.PI * 1.75;
  for (let k = 1; k <= 8; k++) {
    const a = endA + (k / 8) * Math.PI * 2;
    pts.push([Math.round(vx + Math.cos(a) * 120), 0, Math.round(vz + Math.sin(a) * 120)]);
  }
  return pts;
}

const EXTRA_ROAD_CONTROL_SPECS: {
  kind: ExtraRoadKind;
  halfWidth: number;
  controlPoints: [number, number, number][];
}[] = [
  // 1. Asphalt: North-South Grand Avenue through Festival Hub down to South Coast Ring
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [-355, 0, -640],
      [-70, 0, -320],
      [-45, 0, -55],
      [-10, 0, 240],
      [40, 0, 580],
      [160, 0, 960],
      [520, 0, 1850],
      [520, 0, 2860],
    ],
  },
  // 2. Asphalt: East-West Highland Cross connecting Desert West -> Hub -> Proving Ground -> Dzbenin Jungle
  {
    kind: 'asphalt',
    halfWidth: 6.5,
    controlPoints: [
      [-3420, 0, -360],
      [-1860, 0, -680],
      [-1280, 0, -240],
      [-640, 0, -40],
      [-310, 0, -50],
      [-45, 0, -55],
      [120, 0, 110],
      [360, 0, 220],
      [560, 0, 390],
      [640, 0, 580],
      [1350, 0, 880],
      [2250, 0, 1380],
    ],
  },
  // 3. Asphalt: Edinburgh Royal Mile -> Lochside North Pass -> London Highway
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [-280, 0, -900],
      [-355, 0, -640],
      [-355, 0, -355],
      [-190, 0, -290],
      [95, 0, -310],
      [520, 0, -680],
      [980, 0, -1350],
      [1320, 0, -1980],
      [1550, 0, -2150],
    ],
  },
  // 4. Asphalt: Edinburgh Castle Boulevard & West Quarry Parkway
  {
    kind: 'asphalt',
    halfWidth: 5.9,
    controlPoints: [
      [-1180, 0, -680],
      [-920, 0, -490],
      [-620, 0, -350],
      [-495, 0, -345],
      [-555, 0, -15],
      [-620, 0, 320],
      [-640, 0, 740],
      [-520, 0, 1260],
      [-1180, 0, 580],
    ],
  },
  // 5. Asphalt: Edinburgh Princes Street Axis
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [-280, 0, -900],
      [-435, 0, -560],
      [-435, 0, -345],
      [-405, 0, -165],
      [-310, 0, -50],
    ],
  },
  // 6. Asphalt: Southern Proving Ground -> South Coast Connector
  {
    kind: 'asphalt',
    halfWidth: 6.2,
    controlPoints: [
      [520, 0, 2860],
      [580, 0, 1680],
      [702, 0, 960],
      [702, 0, 520],
      [640, 0, 580],
    ],
  },
  // 7. Asphalt: London Grand Westminster & Tower Bridge Boulevard (North-South across Thames)
  {
    kind: 'asphalt',
    halfWidth: 7.4,
    controlPoints: [
      [1550, 0, -2780],
      [1550, 0, -2420],
      [1550, 0, -2150],
      [1550, 0, -1840],
      [1550, 0, -1420],
      [1320, 0, -820],
      [920, 0, -120],
      [640, 0, 580],
    ],
  },
  // 8. Asphalt: London Piccadilly / City Crosstown Avenue
  {
    kind: 'asphalt',
    halfWidth: 7.0,
    controlPoints: [
      [960, 0, -2185],
      [1260, 0, -2150],
      [1550, 0, -2150],
      [1840, 0, -2150],
      [2280, 0, -2220],
    ],
  },
  // 9. Asphalt: London Canary Wharf & Docks Inner Loop
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [1240, 0, -2420],
      [1840, 0, -2420],
      [1860, 0, -1960],
      [1240, 0, -1960],
      [1240, 0, -2420],
    ],
  },
  // 10. Asphalt: Sandy Shores Route 66 Desert Highway (Highlands -> Sandy Shores -> Airstrip -> West Ring)
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [-640, 0, 320],
      [-1180, 0, 580],
      [-1720, 0, 840],
      [-2150, 0, 1050],
      [-2620, 0, 1480],
      [-3180, 0, 1360],
    ],
  },
  // 11. Asphalt: Sandy Shores Town Loop & Gas Station Strip
  {
    kind: 'asphalt',
    halfWidth: 6.2,
    controlPoints: [
      [-2320, 0, 910],
      [-1990, 0, 910],
      [-1990, 0, 1210],
      [-2320, 0, 1210],
      [-2320, 0, 910],
    ],
  },
  // 12. Asphalt: Dzbenin Jungle Parkway & Village Road
  {
    kind: 'asphalt',
    halfWidth: 6.2,
    controlPoints: [
      [2250, 0, 1380],
      [2520, 0, 1280],
      [2560, 0, 1520],
      [2220, 0, 1620],
      [1960, 0, 1360],
      [1350, 0, 880],
    ],
  },
  // 13. Asphalt: Arequipa White City Boulevard & Andean Connector
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [520, 0, 1850],
      [435, 0, 2040],
      [420, 0, 2220],
      [420, 0, 2295],
      [505, 0, 2560],
      [520, 0, 2860],
    ],
  },
  // 14. Asphalt: Arequipa Plaza Ring & Colonial Quarter
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [255, 0, 2160],
      [420, 0, 2105],
      [585, 0, 2195],
      [545, 0, 2345],
      [285, 0, 2315],
      [255, 0, 2160],
    ],
  },
  // 15. Asphalt: Mega Volcano Smooth Parametric Grand Spiral Touge + Full Caldera Rim Circuit
  {
    kind: 'asphalt',
    halfWidth: 7.0,
    controlPoints: buildVolcanoSpiralPoints(),
  },
  // 16. Asphalt: Dragway Staging & East Loop (London East -> Drag Return Bypass -> Drag Start -> Proving Ground)
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [1860, 0, -1960],
      [2280, 0, -2220],
      [2520, 0, -1850],
      [2520, 0, -520],
      [2520, 0, 960],
      [2280, 0, 960],
      [1960, 0, 980],
      [1350, 0, 880],
    ],
  },
  // 17. Asphalt: Northern Highlands -> London Superhighway Express
  {
    kind: 'asphalt',
    halfWidth: 7.0,
    controlPoints: [
      [-620, 0, -3280],
      [580, 0, -4120],
      [1680, 0, -3180],
      [1550, 0, -2780],
    ],
  },
  // 18. Asphalt: Mega Volcano North Perimeter Bypass Highway
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [-3520, 0, -2960],
      [-2350, 0, -3880],
      [-980, 0, -3560],
      [-620, 0, -3280],
    ],
  },
  // 19. Asphalt: Western Desert Outer Expressway (Sandy Shores North -> Rim NW -> Tokio)
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [-3180, 0, 1360],
      [-3950, 0, 720],
      [-4350, 0, -420],
      [-4380, 0, -1480],
      [-4340, 0, -1395],
    ],
  },
  // 20. Asphalt: Sandy Shores South Coast Highway (Sandy Shores -> Southern Dunes -> Arequipa South)
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [-2150, 0, 1050],
      [-2450, 0, 2320],
      [-1960, 0, 3580],
      [-420, 0, 4050],
      [520, 0, 2860],
    ],
  },
  // 21. Asphalt: Southern Arequipa -> East Jungle Coast Highway
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [520, 0, 2860],
      [1480, 0, 2940],
      [2680, 0, 2480],
      [3720, 0, 2680],
      [3860, 0, 1460],
    ],
  },
  // 22. Asphalt: Far East Rainforest Orbital Highway (East of Dragway)
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [3290, 0, -2445],
      [2920, 0, -2420],
      [3840, 0, -1240],
      [4320, 0, 180],
      [3860, 0, 1460],
      [2920, 0, 1880],
      [2680, 0, 2480],
    ],
  },
  // 23. Asphalt: Highlands Cross-Country Express (West Desert -> Volcano Base -> North Edinburgh -> London Docks)
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [-1860, 0, -680],
      [-1120, 0, -1750],
      [-280, 0, -900],
      [520, 0, -680],
      [1320, 0, -820],
    ],
  },
  // 24. Asphalt: Lublin Express & Stare Miasto Boulevard (Drag Bypass -> Lublin -> East Orbital)
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [2520, 0, -520],
      [2940, 0, -545],
      [3340, 0, -560],
      [3720, 0, -575],
      [4140, 0, -340],
      [4320, 0, 180],
    ],
  },
  // 25. Asphalt: Lublin Downtown & Castle Loop
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [3210, 0, -685],
      [3470, 0, -685],
      [3470, 0, -430],
      [3210, 0, -430],
      [3210, 0, -685],
    ],
  },
  // 26. Asphalt: Wielkie Jezioro Horizon Grand Causeway Bridge & Lakeside Dragway Link
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [485, 0, -290],
      [620, 0, -290],
      [960, 0, -290],
      [1320, 0, -290],
      [1680, 0, -290],
      [2055, 0, -290],
      [2165, 0, -40],
      [2185, 0, 420],
      [2236, 0, 920],
      [2280, 0, 960],
    ],
  },
  // 27. Asphalt: Los Angeles Sunset Boulevard & Coast Connector (West Ring -> LA -> Pier -> Ring)
  {
    kind: 'asphalt',
    halfWidth: 7.0,
    controlPoints: [
      [-2980, 0, 2660],
      [-3420, 0, 2710],
      [-3620, 0, 2860],
      [-3860, 0, 2940],
      [-4060, 0, 3040],
      [-3940, 0, 3080],
      [-3775, 0, 2985],
    ],
  },
  // 28. Asphalt: Los Angeles Downtown Boulevard Loop & Sandy Shores Link
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [-3465, 0, 2745],
      [-3775, 0, 2745],
      [-3775, 0, 2985],
      [-3465, 0, 2985],
      [-3465, 0, 2745],
    ],
  },
  // 29. Asphalt: Los Angeles -> Sandy Shores South Coast Highway Link
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [-2450, 0, 2320],
      [-2980, 0, 2660],
      [-3465, 0, 2860],
    ],
  },
  // 30. Asphalt: SMOOTH Engineered Alpine Grand Hairpin Pass (Highlands -> Valley -> Miasto w Górach)
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [520, 0, -680],
      [340, 0, -1060],
      [140, 0, -1420],
      [-110, 0, -1690],
      [220, 0, -1940],
      [-85, 0, -2175],
      [165, 0, -2345],
      [60, 0, -2495],
      [60, 0, -2525],
    ],
  },
  // 31. Asphalt: Miasto w Górach (Alpine City) Plateau Loop
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [-40, 0, -2715],
      [160, 0, -2715],
      [160, 0, -2525],
      [-40, 0, -2525],
      [-40, 0, -2715],
    ],
  },
  // 32. Asphalt: SMOOTH West Col du Horizon (Miasto w Górach -> South-West Saddle -> North Ring Highway)
  {
    kind: 'asphalt',
    halfWidth: 6.5,
    controlPoints: [
      [-40, 0, -2620],
      [-210, 0, -2465],
      [-510, 0, -2510],
      [-715, 0, -2840],
      [-620, 0, -3280],
    ],
  },
  // 33. Asphalt: SMOOTH East Panorama Alpine Descent (Miasto w Górach -> Saddle -> London West)
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [160, 0, -2620],
      [330, 0, -2385],
      [630, 0, -2255],
      [960, 0, -2185],
      [1260, 0, -2150],
    ],
  },

  // === NEW EXPANDED ASPHALT METROPOLISES & CONTINENTAL EXPRESSWAYS ===
  // 34. Asphalt: MOSKWA Grand Prospekt & East-West Kremlin Avenue
  {
    kind: 'asphalt',
    halfWidth: 7.4,
    controlPoints: [
      [2380, 0, -2560],
      [3040, 0, -2650],
      [3340, 0, -2650],
      [3550, 0, -2650],
      [3820, 0, -2650],
      [4280, 0, -2520],
    ],
  },
  // 35. Asphalt: MOSKWA MKAD Inner Garden Ring Loop
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [3290, 0, -2855],
      [3815, 0, -2855],
      [3815, 0, -2445],
      [3290, 0, -2445],
      [3290, 0, -2855],
    ],
  },
  // 36. Asphalt: MOSKWA <-> LONDYN Northern Superhighway Express
  {
    kind: 'asphalt',
    halfWidth: 7.2,
    controlPoints: [
      [1840, 0, -2420],
      [2380, 0, -2560],
      [2920, 0, -2620],
      [3290, 0, -2650],
    ],
  },
  // 37. Asphalt: MOSKWA <-> LUBLIN North-South Autobahn (Eastern Frontier)
  {
    kind: 'asphalt',
    halfWidth: 7.0,
    controlPoints: [
      [3550, 0, -2445],
      [3580, 0, -1840],
      [3480, 0, -1180],
      [3340, 0, -685],
    ],
  },
  // 38. Asphalt: MOSKWA North Polar Highway -> Arctic Pass
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [3550, 0, -2855],
      [3240, 0, -3420],
      [2460, 0, -3780],
      [1680, 0, -3180],
    ],
  },
  // 39. Asphalt: TOKIO Shuto Wangan Expressway & Shibuya Crossing Axis
  {
    kind: 'asphalt',
    halfWidth: 7.5,
    controlPoints: [
      [-4350, 0, -420],
      [-4680, 0, -1180],
      [-4350, 0, -1180],
      [-4120, 0, -1180],
      [-3860, 0, -1180],
      [-3520, 0, -1380],
      [-3180, 0, -2060],
      [-3520, 0, -2960],
    ],
  },
  // 40. Asphalt: TOKIO Shibuya-Shinjuku Metropolitan Ring Loop
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [-4340, 0, -1395],
      [-3890, 0, -1395],
      [-3890, 0, -965],
      [-4340, 0, -965],
      [-4340, 0, -1395],
    ],
  },
  // 41. Asphalt: TOKIO <-> LOS ANGELES Grand Pacific Coast Highway
  {
    kind: 'asphalt',
    halfWidth: 7.2,
    controlPoints: [
      [-4120, 0, -965],
      [-4280, 0, -240],
      [-4460, 0, 680],
      [-4380, 0, 1680],
      [-4060, 0, 2480],
      [-3775, 0, 2745],
    ],
  },
  // 42. Asphalt: TOKIO <-> SANDY SHORES Express Diagonal Highway
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [-3890, 0, -965],
      [-3420, 0, -360],
      [-2960, 0, 240],
      [-2480, 0, 740],
      [-2150, 0, 910],
    ],
  },
  // 43. Asphalt: Wielkie Jezioro Full Organic Perimeter Scenic Ring Road
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [485, 0, -290],
      [640, 0, -820],
      [1020, 0, -1180],
      [1480, 0, -1240],
      [1940, 0, -960],
      [2140, 0, -520],
      [2140, 0, -60],
      [1960, 0, 440],
      [1520, 0, 620],
      [1040, 0, 440],
      [640, 0, 180],
      [485, 0, -290],
    ],
  },
  // 44. Asphalt: Dzbenin <-> Lublin Eastern Jungle-to-Castle Highway
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [2520, 0, 1280],
      [2940, 0, 720],
      [3180, 0, 120],
      [3340, 0, -430],
    ],
  },
  // 45. Asphalt: Central Super-Cross (Arequipa -> Proving Ground -> Lake South -> Lublin West)
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [585, 0, 2195],
      [1140, 0, 1620],
      [1480, 0, 960],
      [1520, 0, 620],
    ],
  },
  // 46. Asphalt: Mountain North -> Arctic North Ring Expressway
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [160, 0, -2715],
      [420, 0, -3260],
      [580, 0, -3720],
      [580, 0, -4120],
    ],
  },
  // 47. Asphalt: GDAŃSK Baltic Coastal Boulevard & Old Town Ring
  {
    kind: 'asphalt',
    halfWidth: 6.8,
    controlPoints: [
      [1830, 0, -3985],
      [2050, 0, -3995],
      [2290, 0, -3980],
      [2290, 0, -3690],
      [2050, 0, -3680],
      [1830, 0, -3690],
      [1830, 0, -3985],
    ],
  },
  // 48. Asphalt: GDAŃSK <-> LONDYN <-> MOSKWA Baltic Maritime Expressway
  {
    kind: 'asphalt',
    halfWidth: 7.0,
    controlPoints: [
      [1680, 0, -3180],
      [1840, 0, -3490],
      [2050, 0, -3680],
      [2050, 0, -3850],
      [2050, 0, -3995],
    ],
  },
  // 49. Asphalt: GDAŃSK East Promenade -> Stocznia -> Moscow North Link
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [2290, 0, -3820],
      [2660, 0, -3760],
      [3040, 0, -3560],
      [3240, 0, -3420],
    ],
  },
  // 50. Asphalt: GDAŃSK Wooden Molo Pier over the Baltic Sea
  {
    kind: 'asphalt',
    halfWidth: 5.5,
    controlPoints: [
      [2050, 0, -3995],
      [2050, 0, -4085],
      [2050, 0, -4220],
      [2050, 0, -4385],
    ],
  },

  // === RALLY STAGES (GRAVEL / SZUTER OES) ===
  // Gravel 1: Cairngorm Mountain Ridge -> Hub -> Proving Ground -> SE Coast Trail
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [-1180, 0, -680],
      [-1240, 0, -820],
      [-960, 0, -640],
      [-670, 0, -460],
      [-380, 0, -220],
      [-120, 0, -75],
      [135, 0, 160],
      [385, 0, 360],
      [640, 0, 580],
      [960, 0, 820],
      [1350, 0, 880],
    ],
  },
  // Gravel 2: High Mountain North Moorland Rally Stage
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [-1180, 0, -680],
      [-920, 0, -960],
      [-560, 0, -820],
      [-180, 0, -780],
      [260, 0, -720],
      [680, 0, -840],
      [980, 0, -540],
      [780, 0, -260],
      [360, 0, -420],
      [-120, 0, -490],
      [-355, 0, -640],
    ],
  },
  // Gravel 3: Desert Canyon & Red Rock Baja Trail around Sandy Shores
  {
    kind: 'gravel',
    halfWidth: 5.6,
    controlPoints: [
      [-1990, 0, 1210],
      [-2160, 0, 1940],
      [-2920, 0, 1820],
      [-3320, 0, 960],
      [-2880, 0, 180],
      [-2240, 0, 380],
      [-1720, 0, 840],
    ],
  },
  // Gravel 4: Dzbenin Jungle River & Temple Canopy Rally Stage
  {
    kind: 'gravel',
    halfWidth: 5.6,
    controlPoints: [
      [2220, 0, 1620],
      [2040, 0, 1740],
      [2720, 0, 1840],
      [3180, 0, 1180],
      [2920, 0, 480],
      [2180, 0, 620],
      [1960, 0, 1360],
    ],
  },
  // Gravel 5: Coast-to-Coast Southern Desert <-> Jungle Dunes & Rainforest Trail
  {
    kind: 'gravel',
    halfWidth: 5.6,
    controlPoints: [
      [-1920, 0, 1800],
      [-860, 0, 2380],
      [180, 0, 2460],
      [1120, 0, 2180],
      [2220, 0, 1620],
    ],
  },
  // Gravel 6: Red Rock Canyon Gorge Highway (Sandy Shores -> Canyon -> Arequipa Valley)
  {
    kind: 'gravel',
    halfWidth: 6.2,
    controlPoints: [
      [-1990, 0, 1210],
      [-2010, 0, 1580],
      [-1920, 0, 1800],
      [-1680, 0, 1890],
      [-1450, 0, 1920],
      [-1180, 0, 2005],
      [-940, 0, 2070],
      [-420, 0, 2180],
      [255, 0, 2160],
    ],
  },
  // Gravel 7: Alpine High-Saddle Scenic Rally Loop (smoothly weaving between peaks!)
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [160, 0, -2715],
      [285, 0, -2775],
      [220, 0, -2960],
      [60, 0, -2920],
      [-105, 0, -2845],
      [-155, 0, -2725],
      [-40, 0, -2715],
    ],
  },
  // Gravel 8: Volcano Caldera Inner Descent & Lava Floor Rally Spiral
  {
    kind: 'gravel',
    halfWidth: 5.6,
    controlPoints: buildVolcanoCalderaDescentPoints(),
  },
  // Gravel 9: Moscow Birch Taiga & River Rally Special
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [3815, 0, -2855],
      [4280, 0, -3120],
      [4460, 0, -2380],
      [4180, 0, -1720],
      [3680, 0, -1980],
      [3815, 0, -2445],
    ],
  },
  // Gravel 10: Tokyo Hakone Forest & Foothill Touge Gravel Stage
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [-3890, 0, -1395],
      [-3560, 0, -1620],
      [-3420, 0, -1120],
      [-3640, 0, -760],
      [-3890, 0, -965],
    ],
  },
  // Gravel 11: Lublin Fields & Wieprz Valley Dirt Rally OES
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [3470, 0, -685],
      [3840, 0, -940],
      [4180, 0, -760],
      [4050, 0, -240],
      [3720, 0, -160],
      [3470, 0, -430],
    ],
  },
  // Gravel 12: Los Angeles San Gabriel Foothills Rally Stage
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [-3465, 0, 2745],
      [-3280, 0, 2320],
      [-3640, 0, 2120],
      [-4020, 0, 2360],
      [-3775, 0, 2745],
    ],
  },
  // Gravel 13: Arequipa Andean Terrace Hairpin Rally OES
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [585, 0, 2195],
      [860, 0, 2420],
      [780, 0, 2790],
      [320, 0, 2740],
      [90, 0, 2440],
      [255, 0, 2160],
    ],
  },
  // Gravel 14: Great Lake Northern Pines & Shore Rally Trail
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [640, 0, -820],
      [1040, 0, -1290],
      [1620, 0, -1350],
      [2080, 0, -960],
      [1940, 0, -960],
    ],
  },
  // Gravel 16: Baltic Dunes & Gdańsk Eastern Spit Beach Rally Stage
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [1480, 0, -3820],
      [1720, 0, -4035],
      [2050, 0, -4045],
      [2520, 0, -4025],
      [2980, 0, -3960],
      [3140, 0, -3640],
      [3240, 0, -3420],
    ],
  },
  // Gravel 15: West Highlands Loch & Windfarm Gravel Stage
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [-1180, 0, -680],
      [-1460, 0, -320],
      [-1490, 0, 220],
      [-1320, 0, 580],
      [-640, 0, 320],
    ],
  },

  // === CROSS-COUNTRY TRAILS ("DROGI PRZEŁAJOWE" · BAJA / RAID / MUD / OFF-ROAD) ===
  // Cross-Country 1: Trans-Desert Baja Raid (Sandy Shores Dunes -> Mesas -> West Foothills)
  {
    kind: 'crosscountry',
    halfWidth: 6.2,
    controlPoints: [
      [-2620, 0, 1480],
      [-3120, 0, 1080],
      [-3280, 0, 420],
      [-3080, 0, -240],
      [-3420, 0, -780],
      [-3890, 0, -965],
    ],
  },
  // Cross-Country 2: Great Volcano West Basalt Ridge Raid
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [-3520, 0, -2960],
      [-3520, 0, -2180],
      [-3160, 0, -2420],
      [-2920, 0, -2780],
      [-2480, 0, -3040],
      [-2060, 0, -2880],
      [-2350, 0, -3880],
    ],
  },
  // Cross-Country 3: Red Rock Canyon Rim Overlook Trail (South Cliff Raid)
  {
    kind: 'crosscountry',
    halfWidth: 5.8,
    controlPoints: [
      [-1990, 0, 1210],
      [-2150, 0, 1460],
      [-1880, 0, 1640],
      [-1480, 0, 1710],
      [-1040, 0, 1860],
      [-680, 0, 1980],
      [-420, 0, 2180],
    ],
  },
  // Cross-Country 4: Deep Jungle Expedition (Dzbenin -> Tropical Lagoon -> East Coast Border)
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [2220, 0, 1620],
      [2520, 0, 1780],
      [2940, 0, 2060],
      [3420, 0, 1920],
      [3880, 0, 1820],
      [3860, 0, 1460],
    ],
  },
  // Cross-Country 5: Southern Safari Coast-to-Coast Raid (LA -> Desert South -> Arequipa -> Jungle)
  {
    kind: 'crosscountry',
    halfWidth: 6.4,
    controlPoints: [
      [-3465, 0, 2985],
      [-2860, 0, 3180],
      [-1960, 0, 3120],
      [-980, 0, 3260],
      [120, 0, 3280],
      [1260, 0, 2920],
      [2280, 0, 2380],
      [2720, 0, 1840],
    ],
  },
  // Cross-Country 6: Alpine Glacier -> Arctic Tundra Raid (Mountains -> Polar Frontier -> Moscow NW)
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [-155, 0, -2840],
      [-460, 0, -3220],
      [80, 0, -3560],
      [780, 0, -3720],
      [1480, 0, -3820],
      [2340, 0, -3540],
      [3080, 0, -3120],
      [3290, 0, -2855],
    ],
  },
  // Cross-Country 7: Moscow Taiga -> Lublin Forest Cross-Country Raid
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [3290, 0, -2445],
      [2980, 0, -1920],
      [2860, 0, -1320],
      [2940, 0, -860],
      [3210, 0, -685],
    ],
  },
  // Cross-Country 8: Great Lake Muddy Shores & East Peninsula Expedition
  {
    kind: 'crosscountry',
    halfWidth: 5.8,
    controlPoints: [
      [1520, 0, 620],
      [1320, 0, 560],
      [1960, 0, 440],
      [2460, 0, 180],
      [2760, 0, -260],
      [2680, 0, -760],
      [2140, 0, -520],
    ],
  },
  // Cross-Country 9: Central Highlands Bog & Quarry Off-Road Scramble
  {
    kind: 'crosscountry',
    halfWidth: 5.8,
    controlPoints: [
      [-640, 0, 320],
      [-660, 0, 560],
      [-380, 0, 780],
      [20, 0, 1180],
      [-320, 0, 1680],
      [-740, 0, 1460],
      [-1450, 0, 1920],
    ],
  },
  // Cross-Country 10: Tokyo Coastal Cliffs -> Sandy Shores Beach Run
  {
    kind: 'crosscountry',
    halfWidth: 6.2,
    controlPoints: [
      [-4340, 0, -965],
      [-4580, 0, -380],
      [-4640, 0, 380],
      [-4360, 0, 1180],
      [-3920, 0, 1780],
      [-3520, 0, 2240],
      [-3465, 0, 2745],
    ],
  },
  // Cross-Country 11: Northern Mountains -> Volcano Foothills Ridge Raid
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [-715, 0, -2840],
      [-1080, 0, -2960],
      [-1460, 0, -3280],
      [-1920, 0, -3560],
      [-2680, 0, -3620],
      [-3360, 0, -3180],
      [-3520, 0, -2960],
    ],
  },
  // Cross-Country 12: Far East Lublin -> Dzbenin Swamp & Jungle Border Trail
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [4140, 0, -340],
      [4460, 0, 420],
      [4280, 0, 1080],
      [3680, 0, 1440],
      [2920, 0, 1280],
      [2560, 0, 1520],
    ],
  },
  // Cross-Country 13: London Docks -> Great Lake West Shore Mud Run
  {
    kind: 'crosscountry',
    halfWidth: 5.8,
    controlPoints: [
      [1240, 0, -1960],
      [960, 0, -1580],
      [680, 0, -1180],
      [485, 0, -720],
      [485, 0, -290],
    ],
  },
  // Cross-Country 14: Moscow East Steppe Horizon Trail
  {
    kind: 'crosscountry',
    halfWidth: 6.0,
    controlPoints: [
      [4280, 0, -2520],
      [4640, 0, -1860],
      [4540, 0, -1120],
      [4180, 0, -760],
    ],
  },
  // === EXPANDED OUTER CITY RING AVENUES (CLOSED LOOPS) ===
  {
    kind: 'asphalt',
    halfWidth: 6.2,
    controlPoints: [
      [-640, 0, -560],
      [-220, 0, -560],
      [-220, 0, -220],
      [-640, 0, -220],
      [-640, 0, -560],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [1020, 0, -2640],
      [2080, 0, -2640],
      [2080, 0, -1950],
      [1550, 0, -1950],
      [1020, 0, -1950],
      [1020, 0, -2640],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.2,
    controlPoints: [
      [2940, 0, -840],
      [3720, 0, -840],
      [3720, 0, -310],
      [2940, 0, -310],
      [2940, 0, -840],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.5,
    controlPoints: [
      [-3260, 0, 2610],
      [-3940, 0, 2610],
      [-3940, 0, 3080],
      [-3260, 0, 3080],
      [-3260, 0, 2610],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.5,
    controlPoints: [
      [3040, 0, -3010],
      [4050, 0, -3010],
      [4050, 0, -2260],
      [3040, 0, -2260],
      [3040, 0, -3010],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [-4580, 0, -1580],
      [-3660, 0, -1580],
      [-3660, 0, -770],
      [-4580, 0, -770],
      [-4580, 0, -1580],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.4,
    controlPoints: [
      [1640, 0, -4000],
      [2050, 0, -3995],
      [2480, 0, -4000],
      [2480, 0, -3550],
      [1640, 0, -3550],
      [1640, 0, -4000],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [-2520, 0, 760],
      [-1780, 0, 760],
      [-1780, 0, 1360],
      [-2520, 0, 1360],
      [-2520, 0, 760],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [1960, 0, 1150],
      [2510, 0, 1150],
      [2510, 0, 1650],
      [1960, 0, 1650],
      [1960, 0, 1150],
    ],
  },
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [140, 0, 1970],
      [700, 0, 1970],
      [700, 0, 2490],
      [140, 0, 2490],
      [140, 0, 1970],
    ],
  },
];

interface RoadSegEntry {
  ax: number;
  ay: number;
  az: number;
  dx: number;
  dy: number;
  dz: number;
  invLenSq: number;
  halfW: number;
  isBridge: boolean;
}

const ROAD_GRID_CELL = 64;
let cachedExtraRoads: ExtraRoadSplineData[] | null = null;
let cachedMainRingSamples: THREE.Vector3[] | null = null;
let cachedRoadSegments: RoadSegEntry[] = [];
let cachedRoadGrid: Map<number, number[]> | null = null;
let roadVisitedStamp: Int32Array = new Int32Array(0);
let roadQueryCounter = 1;

function isHorizonWaterBridgeXY(x: number, z: number, rawY: number): boolean {
  // Gdańsk Molo Pier over Baltic Sea
  if (Math.abs(x - HORIZON_GDANSK_POS.x) < 12 && z < -4055 && z > -4410) return true;
  if (rawY >= -0.32) {
    // London Tower Bridge over River Thames channel at x~1550, z~-1840
    if (x > 1495 && x < 1605 && Math.abs(z - -1840) < 58) return true;
    return false;
  }
  const lake = horizonLakeMetrics(x, z);
  if (lake.dist < lake.shoreR + 18) return true;
  if (Math.hypot(x - 245, z - -105) < 135) return true;
  if (Math.hypot(x - 2660, z - 1620) < 140) return true;
  if (Math.hypot(x - -4260, z - 3180) < 318) return true;
  if (x > 960 && x < 2140 && Math.abs(z - -1840) < 58) return true;
  return false;
}

function isFlatUrbanAnchorXY(x: number, z: number): boolean {
  if (Math.hypot(x - HORIZON_HUB_POS.x, z - HORIZON_HUB_POS.z) < 75) return true;
  if (Math.hypot(x - HORIZON_EDINBURGH_POS.x, z - HORIZON_EDINBURGH_POS.z) < 295) return true;
  if (Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z) < 640 && Math.abs(z - -1840) > 58) return true;
  if (Math.hypot(x - HORIZON_LUBLIN_POS.x, z - HORIZON_LUBLIN_POS.z) < 440) return true;
  if (Math.hypot(x - HORIZON_LOS_ANGELES_POS.x, z - HORIZON_LOS_ANGELES_POS.z) < 510) return true;
  if (Math.hypot(x - HORIZON_MOSCOW_POS.x, z - HORIZON_MOSCOW_POS.z) < 540) return true;
  if (Math.hypot(x - HORIZON_TOKYO_POS.x, z - HORIZON_TOKYO_POS.z) < 560) return true;
  if (Math.hypot(x - HORIZON_GDANSK_POS.x, z - HORIZON_GDANSK_POS.z) < 480 && z > -4030) return true;
  if (Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z) < 420) return true;
  if (Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z) < 370) return true;
  if (Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z) < 380) return true;
  if (Math.hypot(x - HORIZON_MOUNTAIN_CITY_POS.x, z - HORIZON_MOUNTAIN_CITY_POS.z) < 275) return true;
  return false;
}

function computeSmoothedRoadElevations(pts: THREE.Vector3[], closed: boolean): boolean[] {
  const n = pts.length;
  const rawY = new Float64Array(n);
  const smoothY = new Float64Array(n);
  const pinned = new Uint8Array(n);
  const isBridge = new Array<boolean>(n);

  for (let i = 0; i < n; i++) {
    const ry = baseTerrainHeightAt(pts[i].x, pts[i].z);
    const bridge = isHorizonWaterBridgeXY(pts[i].x, pts[i].z, ry);
    isBridge[i] = bridge;
    if (bridge) {
      rawY[i] = Math.max(ry, 0.95);
      pinned[i] = 1;
    } else {
      rawY[i] = ry;
      if (isFlatUrbanAnchorXY(pts[i].x, pts[i].z)) {
        pinned[i] = 1;
      }
    }
    smoothY[i] = rawY[i];
  }

  // 18 passes of longitudinal profile smoothing eliminates rollercoaster bumps on volcano & mountains
  const passes = 18;
  const tmp = new Float64Array(n);
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < n; i++) {
      if (pinned[i]) {
        tmp[i] = rawY[i];
        continue;
      }
      if (!closed && (i === 0 || i === n - 1)) {
        tmp[i] = smoothY[i];
        continue;
      }
      const prev = smoothY[(i - 1 + n) % n];
      const next = smoothY[(i + 1) % n];
      tmp[i] = prev * 0.25 + smoothY[i] * 0.5 + next * 0.25;
    }
    smoothY.set(tmp);
  }

  for (let i = 0; i < n; i++) {
    pts[i].y = smoothY[i];
  }
  return isBridge;
}

function gridKey(gx: number, gz: number): number {
  return (gx + 512) * 2048 + (gz + 512);
}

function ensureHorizonRoadNetwork(): void {
  if (cachedExtraRoads && cachedRoadGrid) return;

  const segments: RoadSegEntry[] = [];
  const grid = new Map<number, number[]>();

  const registerPolyline = (pts: THREE.Vector3[], bridgeFlags: boolean[], halfW: number, closed: boolean) => {
    const pad = halfW + 42;
    const count = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < count; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const lenSq = dx * dx + dz * dz;
      if (lenSq < 1e-4) continue;
      const segIdx = segments.length;
      segments.push({
        ax: a.x,
        ay: a.y,
        az: a.z,
        dx,
        dy,
        dz,
        invLenSq: 1 / lenSq,
        halfW,
        isBridge: Boolean(bridgeFlags[i] || bridgeFlags[(i + 1) % pts.length]),
      });

      const minGX = Math.floor((Math.min(a.x, b.x) - pad) / ROAD_GRID_CELL);
      const maxGX = Math.floor((Math.max(a.x, b.x) + pad) / ROAD_GRID_CELL);
      const minGZ = Math.floor((Math.min(a.z, b.z) - pad) / ROAD_GRID_CELL);
      const maxGZ = Math.floor((Math.max(a.z, b.z) + pad) / ROAD_GRID_CELL);
      for (let gx = minGX; gx <= maxGX; gx++) {
        for (let gz = minGZ; gz <= maxGZ; gz++) {
          const key = gridKey(gx, gz);
          let arr = grid.get(key);
          if (!arr) {
            arr = [];
            grid.set(key, arr);
          }
          arr.push(segIdx);
        }
      }
    }
  };

  // 1. Main Ring Road from TRACKS.fh4.controlPoints
  const mainVecs = TRACKS.fh4.controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const mainCurve = new THREE.CatmullRomCurve3(mainVecs, true, 'catmullrom', 0.5);
  const MAIN_COUNT = 2000;
  const mainPts: THREE.Vector3[] = [];
  for (let i = 0; i < MAIN_COUNT; i++) {
    mainPts.push(mainCurve.getPointAt(i / MAIN_COUNT));
  }
  const mainBridgeFlags = computeSmoothedRoadElevations(mainPts, true);
  cachedMainRingSamples = mainPts;
  registerPolyline(mainPts, mainBridgeFlags, TRACKS.fh4.roadHalfWidth, true);

  // 2. All Extra Asphalt, Rally Gravel & Cross-Country Roads
  cachedExtraRoads = EXTRA_ROAD_CONTROL_SPECS.map((spec) => {
    const vectors = spec.controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.5);
    let approxLen = 0;
    for (let i = 1; i < vectors.length; i++) {
      approxLen += vectors[i].distanceTo(vectors[i - 1]);
    }
    const segs = Math.max(200, Math.min(820, Math.round(approxLen / 8.5)));
    const pts: THREE.Vector3[] = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i <= segs; i++) {
      const p = curve.getPointAt(i / segs);
      pts.push(p);
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const isBridgeFlags = computeSmoothedRoadElevations(pts, false);
    registerPolyline(pts, isBridgeFlags, spec.halfWidth, false);
    return {
      kind: spec.kind,
      halfWidth: spec.halfWidth,
      points: pts,
      isBridgeFlags,
      minX: minX - spec.halfWidth - 6,
      maxX: maxX + spec.halfWidth + 6,
      minZ: minZ - spec.halfWidth - 6,
      maxZ: maxZ + spec.halfWidth + 6,
    };
  });

  cachedRoadSegments = segments;
  cachedRoadGrid = grid;
  roadVisitedStamp = new Int32Array(segments.length);
}

export function getHorizonExtraRoads(): ExtraRoadSplineData[] {
  ensureHorizonRoadNetwork();
  return cachedExtraRoads!;
}

export function getHorizonMainRingPoints(): THREE.Vector3[] {
  ensureHorizonRoadNetwork();
  return cachedMainRingSamples!;
}

function evalHorizonRampHeight(x: number, z: number, r: HorizonRampSpec): number {
  const dx = x - r.x;
  const dz = z - r.z;
  const fwdX = -Math.sin(r.yaw);
  const fwdZ = -Math.cos(r.yaw);
  const rgtX = Math.cos(r.yaw);
  const rgtZ = -Math.sin(r.yaw);

  const localFwd = dx * fwdX + dz * fwdZ;
  const localSide = dx * rgtX + dz * rgtZ;
  const halfUp = r.upLen * 0.5;
  if (
    Math.abs(localSide) > r.halfW + 3.5 ||
    localFwd < -halfUp ||
    localFwd > halfUp + r.downLen
  ) {
    return 0;
  }

  const sideBlend = 1 - THREE.MathUtils.smoothstep(Math.abs(localSide), r.halfW - 0.5, r.halfW + 3.5);
  if (localFwd <= halfUp) {
    const u = THREE.MathUtils.clamp((localFwd + halfUp) / r.upLen, 0, 1);
    return r.height * u * u * (3 - 2 * u) * sideBlend;
  }
  const u = THREE.MathUtils.clamp((localFwd - halfUp) / r.downLen, 0, 1);
  return r.height * (1 - u * u) * sideBlend;
}

function evalHorizonRampsAndBumpAt(x: number, z: number): number {
  let rampH = 0;
  for (let i = 0; i < HORIZON_RAMPS.length; i++) {
    const h = evalHorizonRampHeight(x, z, HORIZON_RAMPS[i]);
    if (h > rampH) rampH = h;
  }

  let bumpH = 0;
  if (x >= 624 && x <= 652 && z >= 498 && z <= 618) {
    const edgeX = 1 - THREE.MathUtils.smoothstep(Math.abs(x - 638), 10, 14);
    const edgeZ =
      THREE.MathUtils.smoothstep(z, 498, 505) * (1 - THREE.MathUtils.smoothstep(z, 610, 618));
    bumpH = 0.16 * (0.5 - 0.5 * Math.cos((z - 500) * 0.85)) * edgeX * edgeZ;
  }

  return rampH + bumpH;
}

function baseTerrainHeightAt(x: number, z: number): number {
  const hubDist = Math.hypot(x - HORIZON_HUB_POS.x, z - HORIZON_HUB_POS.z);
  const hubFlat = THREE.MathUtils.smoothstep(hubDist, 70, 145);

  const edinburghDist = Math.hypot(x - HORIZON_EDINBURGH_POS.x, z - HORIZON_EDINBURGH_POS.z);
  const edinburghFlat = THREE.MathUtils.smoothstep(edinburghDist, 260, 380);

  const londonDist = Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z);
  const londonFlat = THREE.MathUtils.smoothstep(londonDist, 610, 820);

  const sandyDist = Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z);
  const sandyFlat = THREE.MathUtils.smoothstep(sandyDist, 390, 540);

  const airstripDX = Math.abs(x - HORIZON_AIRSTRIP_POS.x);
  const airstripDZ = Math.abs(z - HORIZON_AIRSTRIP_POS.z);
  const airstripFlat = THREE.MathUtils.smoothstep(Math.max(airstripDX * 0.45, airstripDZ), 75, 165);

  const dzbeninDist = Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z);
  const dzbeninFlat = THREE.MathUtils.smoothstep(dzbeninDist, 350, 490);

  const arequipaDist = Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z);
  const arequipaFlat = THREE.MathUtils.smoothstep(arequipaDist, 350, 490);

  const lublinDist = Math.hypot(x - HORIZON_LUBLIN_POS.x, z - HORIZON_LUBLIN_POS.z);
  const lublinFlat = THREE.MathUtils.smoothstep(lublinDist, 420, 570);

  const laDist = Math.hypot(x - HORIZON_LOS_ANGELES_POS.x, z - HORIZON_LOS_ANGELES_POS.z);
  const laFlat = THREE.MathUtils.smoothstep(laDist, 490, 660);

  const moscowDist = Math.hypot(x - HORIZON_MOSCOW_POS.x, z - HORIZON_MOSCOW_POS.z);
  const moscowFlat = THREE.MathUtils.smoothstep(moscowDist, 520, 700);

  const tokyoDist = Math.hypot(x - HORIZON_TOKYO_POS.x, z - HORIZON_TOKYO_POS.z);
  const tokyoFlat = THREE.MathUtils.smoothstep(tokyoDist, 540, 720);

  const lakeInfo = horizonLakeMetrics(x, z);
  const lakeDist = lakeInfo.dist;
  const lakeFlat = THREE.MathUtils.smoothstep(lakeDist, lakeInfo.shoreR - 20, lakeInfo.shoreR + 120);

  const gdanskDist = Math.hypot(x - HORIZON_GDANSK_POS.x, z - HORIZON_GDANSK_POS.z);
  const gdanskFlat = THREE.MathUtils.smoothstep(gdanskDist, 450, 620);
  const baltic = balticCoastMetrics(x, z);
  const balticCoastFlat = THREE.MathUtils.smoothstep(Math.abs(z - baltic.coastZ), 35, 130);

  const festVolcDist = Math.hypot(x - -1120, z - -1750);
  const festVolcFlat = THREE.MathUtils.smoothstep(festVolcDist, 54, 115);

  const festDragDist = Math.hypot(x - 2236, z - 920);
  const festDragFlat = THREE.MathUtils.smoothstep(festDragDist, 52, 110);

  const festMscDist = Math.hypot(x - 3492, z - -2518);
  const festMscFlat = THREE.MathUtils.smoothstep(festMscDist, 52, 108);

  const festTkyDist = Math.hypot(x - -4042, z - -1042);
  const festTkyFlat = THREE.MathUtils.smoothstep(festTkyDist, 52, 108);

  const parkEdDist = Math.hypot(x - HORIZON_PARKING_ZONES[0].x, z - HORIZON_PARKING_ZONES[0].z);
  const parkFlat = THREE.MathUtils.smoothstep(parkEdDist, 52, 105);

  const testDist = Math.hypot(x - HORIZON_TEST_POS.x, z - HORIZON_TEST_POS.z);
  const testFlat = THREE.MathUtils.smoothstep(testDist, 165, 260);

  const dragDistX = Math.abs(x - HORIZON_SPEED_TRAP.x);
  const dragDistZ = z < 110 ? 110 - z : z > 930 ? z - 930 : 0;
  const dragDist = Math.hypot(dragDistX, dragDistZ);
  const dragFlat = THREE.MathUtils.smoothstep(dragDist, 24, 85);

  const mainDragDX = Math.abs(x - HORIZON_DRAG_POS.x);
  const mainDragDZ =
    z < HORIZON_DRAG_POS.endZ
      ? HORIZON_DRAG_POS.endZ - z
      : z > HORIZON_DRAG_POS.startZ + 60
        ? z - (HORIZON_DRAG_POS.startZ + 60)
        : 0;
  const mainDragFlat = THREE.MathUtils.smoothstep(Math.hypot(mainDragDX, mainDragDZ), 46, 125);

  const flatMask =
    hubFlat *
    edinburghFlat *
    londonFlat *
    lublinFlat *
    laFlat *
    moscowFlat *
    tokyoFlat *
    gdanskFlat *
    balticCoastFlat *
    lakeFlat *
    sandyFlat *
    airstripFlat *
    dzbeninFlat *
    arequipaFlat *
    festVolcFlat *
    festDragFlat *
    festMscFlat *
    festTkyFlat *
    parkFlat *
    testFlat *
    dragFlat *
    mainDragFlat;

  // Base undulating British / World relief
  const rolling =
    Math.sin(x * 0.0046) * Math.cos(z * 0.0044) * 7.8 +
    Math.sin((x + z) * 0.0026) * 5.6 +
    Math.cos(x * 0.011 - z * 0.01) * 2.2;

  // Classic Highland Peaks & Quarry
  const nwDist = Math.hypot(x - -1020, z - -780);
  const nwHill = 22.0 * (1 - THREE.MathUtils.smoothstep(nwDist, 110, 560));

  const neDist = Math.hypot(x - 920, z - -760);
  const neRidge = 14.5 * (1 - THREE.MathUtils.smoothstep(neDist, 95, 480));

  const quarryDist = Math.hypot(x - -660, z - 560);
  const quarryBowl =
    -7.0 * (1 - THREE.MathUtils.smoothstep(quarryDist, 50, 210)) +
    8.5 *
      THREE.MathUtils.smoothstep(quarryDist, 180, 280) *
      (1 - THREE.MathUtils.smoothstep(quarryDist, 320, 480));

  // DESERT BIOME (West/South-West): sweeping golden sand dunes & flat-topped red rock mesas
  const desertInfluence = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - -2850, z - 1250), 1250, 2400);
  const sandDunes =
    desertInfluence *
    (Math.sin(x * 0.016 + Math.sin(z * 0.01) * 2.2) * 5.2 +
      Math.cos(z * 0.013 - x * 0.006) * 3.4);
  const mesa1Dist = Math.hypot(x - -2960, z - 480);
  const mesa1 = 26.0 * (1 - THREE.MathUtils.smoothstep(mesa1Dist, 65, 165));
  const mesa2Dist = Math.hypot(x - -2560, z - -360);
  const mesa2 = 22.0 * (1 - THREE.MathUtils.smoothstep(mesa2Dist, 55, 150));

  // RED ROCK CANYON GORGE (SW Desert -> Arequipa Valley)
  const can = canyonSpineMetrics(x, z);
  const endBlend = THREE.MathUtils.smoothstep(can.t, 0.04, 0.16) * (1 - THREE.MathUtils.smoothstep(can.t, 0.84, 0.96));
  const gorgeFloorDip = -11.5 * endBlend * (1 - THREE.MathUtils.smoothstep(can.dist, 30, 52));
  const cliffBand =
    THREE.MathUtils.smoothstep(can.dist, 44, 72) *
    (1 - THREE.MathUtils.smoothstep(can.dist, 125, 195));
  const cliffStrata = 30.0 * cliffBand * endBlend * (0.85 + 0.15 * Math.sin(x * 0.025 - z * 0.02));

  // COLOSSAL MEGA VOLCANO ("WULKAN") in NW Highlands (-2350, -2450): 260m cone + wide molten caldera
  const volcDist = Math.hypot(x - HORIZON_VOLCANO_POS.x, z - HORIZON_VOLCANO_POS.z);
  const volcAngle = Math.atan2(z - HORIZON_VOLCANO_POS.z, x - HORIZON_VOLCANO_POS.x);
  const volcRidges =
    1 +
    0.055 * Math.sin(volcAngle * 7 + volcDist * 0.008) +
    0.03 * Math.cos(volcAngle * 13 - volcDist * 0.005);
  const coneRise = 260.0 * (1 - THREE.MathUtils.smoothstep(volcDist, 320, 1420)) * volcRidges;
  const craterDip = -105.0 * (1 - THREE.MathUtils.smoothstep(volcDist, 185, 320));
  const volcanoHeight = coneRise + craterDip;

  // AREQUIPA ANDEAN FOOTHILLS (South-Central): dramatic terraced valley overlooking White City
  const andesInfluence =
    THREE.MathUtils.smoothstep(arequipaDist, 240, 360) *
    (1 - THREE.MathUtils.smoothstep(arequipaDist, 580, 920));
  const andesPeaks = andesInfluence * (14.0 + 7.5 * Math.sin(x * 0.011) * Math.cos(z * 0.012));

  // JUNGLE BIOME (East/South-East): emerald terraces & tropical river lagoon
  const jungleInfluence = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - 2750, z - 1550), 1200, 2350);
  const jungleTerraces =
    jungleInfluence *
    (Math.sin(x * 0.011 + z * 0.009) * 5.4 + Math.cos(z * 0.015) * 2.8);
  const lagoonDist = Math.hypot(x - 2660, z - 1620);
  const lagoonDip = -3.8 * (1 - THREE.MathUtils.smoothstep(lagoonDist, 75, 155));

  // Scottish Loch east of Hub
  const lochDist = Math.hypot(x - 245, z - -105);
  const lochDip = -3.8 * (1 - THREE.MathUtils.smoothstep(lochDist, 72, 148));

  // Wielkie Jezioro Horizon (1.6+ km organic lake with bays, peninsulas, gently shelving beaches, Central Island & Secret Islet)
  const islandMask = THREE.MathUtils.smoothstep(lakeDist, 78, 130);
  const secretIsletDist = Math.hypot(x - 1810, z - -490);
  const secretIsletMask = THREE.MathUtils.smoothstep(secretIsletDist, 24, 52);
  const secretIsletRise = 1.55 * (1 - THREE.MathUtils.smoothstep(secretIsletDist, 20, 44));
  const shallowShelf = 1 - THREE.MathUtils.smoothstep(lakeDist, lakeInfo.shoreR - 95, lakeInfo.shoreR + 18);
  const deepBasin = 1 - THREE.MathUtils.smoothstep(lakeDist, lakeInfo.shoreR - 220, lakeInfo.shoreR - 40);
  const lakeDip =
    islandMask *
    secretIsletMask *
    (-1.4 * shallowShelf - 4.2 * deepBasin);
  const lakeIslandRise =
    1.45 * (1 - THREE.MathUtils.smoothstep(lakeDist, 54, 96)) + secretIsletRise;

  // Baltic Sea & Golden Sandy Beach north of Gdańsk (open horizon to the North)
  const balticSeaDip = -5.8 * baltic.seaWeight;
  const balticBeachSlope = baltic.beachWeight * 1.15 * (1 - THREE.MathUtils.smoothstep(baltic.coastZ + 35 - z, 0, 55));

  // Pacific Bay west of Los Angeles (Santa Monica Ocean)
  const laBayDist = Math.hypot(x - -4260, z - 3180);
  const laBayPierMask =
    z >= 2980 && z <= 3160 && x <= -3960
      ? THREE.MathUtils.smoothstep(Math.abs(z - 3045), 9, 18)
      : 1;
  const laBayDip = -4.0 * (1 - THREE.MathUtils.smoothstep(laBayDist, 210, 340)) * laBayPierMask;

  // London River Thames channel at z ~ -1840 (keeps Tower Bridge roadway at x=1515..1585 dry & level!)
  let thamesDip = 0;
  if (x > 960 && x < 2140 && Math.abs(z - -1840) < 62) {
    const bridgeRoadMask = THREE.MathUtils.smoothstep(Math.abs(x - 1550), 16, 44);
    const channelMask = 1 - THREE.MathUtils.smoothstep(Math.abs(z - -1840), 22, 58);
    thamesDip = -2.4 * channelMask * bridgeRoadMask;
  }

  // Ultra-distant outer perimeter mountains outside ~12 km playable world (masked open in Baltic Sea north sector!)
  const radial = Math.hypot(x, z);
  const outerRise =
    radial > 5800
      ? Math.pow((radial - 5800) / 480, 1.45) *
        (36 + 12 * Math.sin(Math.atan2(z, x) * 5)) *
        (1 - baltic.openHorizonMask)
      : 0;

  // ALPINE MOUNTAINS ("GÓRY HORIZON") & HIGH MOUNTAIN CITY PLATEAU ("MIASTO W GÓRACH")
  const mtnCityDist = Math.hypot(x - HORIZON_MOUNTAIN_CITY_POS.x, z - HORIZON_MOUNTAIN_CITY_POS.z);
  const mtnCityFlat = 1 - THREE.MathUtils.smoothstep(mtnCityDist, 275, 355);
  const mtnMassifCore = 92.0 * (1 - THREE.MathUtils.smoothstep(mtnCityDist, 285, 950));
  const mtnRidgeWave =
    (1 - mtnCityFlat) *
    (1 - THREE.MathUtils.smoothstep(mtnCityDist, 300, 930)) *
    (9.5 * Math.sin(x * 0.011 + z * 0.008) + 6.5 * Math.cos(x * 0.017 - z * 0.014));
  const mtnPeak1 = 108.0 * (1 - THREE.MathUtils.smoothstep(Math.hypot(x - -240, z - -2960), 68, 300));
  const mtnPeak2 = 116.0 * (1 - THREE.MathUtils.smoothstep(Math.hypot(x - 380, z - -2940), 74, 320));
  const mtnPeak3 = 82.0 * (1 - THREE.MathUtils.smoothstep(Math.hypot(x - 490, z - -2520), 65, 275));
  const mtnPeak4 = 86.0 * (1 - THREE.MathUtils.smoothstep(Math.hypot(x - -375, z - -2560), 65, 275));
  const mtnPeak5 = 98.0 * (1 - THREE.MathUtils.smoothstep(Math.hypot(x - 75, z - -3110), 68, 290));
  const mountainsHeight =
    mtnMassifCore +
    (mtnRidgeWave + mtnPeak1 + mtnPeak2 + mtnPeak3 + mtnPeak4 + mtnPeak5) * (1 - mtnCityFlat);

  const terrainRelief =
    (rolling +
      nwHill +
      neRidge +
      quarryBowl +
      sandDunes +
      mesa1 +
      mesa2 +
      cliffStrata +
      volcanoHeight +
      andesPeaks +
      jungleTerraces) *
      flatMask *
      (1 - mtnCityFlat) +
    mountainsHeight;

  return Math.max(
    -13.5,
    terrainRelief +
      gorgeFloorDip +
      lochDip +
      lakeDip +
      lakeIslandRise +
      balticSeaDip +
      balticBeachSlope +
      laBayDip +
      lagoonDip +
      thamesDip +
      outerRise
  );
}

function evalRoadGrading(x: number, z: number, baseH: number, forTerrainMesh: boolean): number {
  ensureHorizonRoadNetwork();
  const grid = cachedRoadGrid!;
  const segments = cachedRoadSegments;

  roadQueryCounter++;
  if (roadQueryCounter > 1_000_000_000) {
    roadVisitedStamp.fill(0);
    roadQueryCounter = 1;
  }
  const stamp = roadQueryCounter;

  const gx0 = Math.floor(x / ROAD_GRID_CELL);
  const gz0 = Math.floor(z / ROAD_GRID_CELL);

  let bestEdgeDist = Infinity;
  let bestRoadY = baseH;
  let minOverlapRoadY = Infinity;
  let hasOverlap = false;

  let wSum = 0;
  let wTotal = 0;
  let maxBlend = 0;
  let maxSubFade = 0;

  let bridgeWSum = 0;
  let bridgeWTotal = 0;

  for (let ox = -1; ox <= 1; ox++) {
    for (let oz = -1; oz <= 1; oz++) {
      const bucket = grid.get(gridKey(gx0 + ox, gz0 + oz));
      if (!bucket) continue;
      for (let k = 0; k < bucket.length; k++) {
        const segIdx = bucket[k];
        if (roadVisitedStamp[segIdx] === stamp) continue;
        roadVisitedStamp[segIdx] = stamp;

        const seg = segments[segIdx];
        const t = THREE.MathUtils.clamp(
          ((x - seg.ax) * seg.dx + (z - seg.az) * seg.dz) * seg.invLenSq,
          0,
          1
        );
        const cx = seg.ax + seg.dx * t;
        const cz = seg.az + seg.dz * t;
        const d = Math.hypot(x - cx, z - cz);

        if (seg.isBridge) {
          if (!forTerrainMesh && d <= seg.halfW + 2.4) {
            const roadY = seg.ay + seg.dy * t;
            const bw = 1 / (d * 0.25 + 0.05);
            bridgeWSum += roadY * bw;
            bridgeWTotal += bw;
          }
          continue;
        }

        const reach = forTerrainMesh ? seg.halfW + 34.0 : seg.halfW + 24.0;
        if (d < reach) {
          const roadY = seg.ay + seg.dy * t;
          const edgeDist = d - seg.halfW;
          if (edgeDist < bestEdgeDist) {
            bestEdgeDist = edgeDist;
            bestRoadY = roadY;
          }

          if (forTerrainMesh && d <= seg.halfW + 17.5) {
            hasOverlap = true;
            if (roadY < minOverlapRoadY) minOverlapRoadY = roadY;
          }

          const fadeStart = forTerrainMesh ? seg.halfW + 17.0 : seg.halfW + 4.0;
          const fade = 1 - THREE.MathUtils.smoothstep(d, fadeStart, reach);
          if (fade > maxBlend) maxBlend = fade;

          const eff = Math.max(0.18, d - seg.halfW * 0.72);
          const invD = 1 / (eff * eff * eff);
          wSum += roadY * invD * fade;
          wTotal += invD * fade;

          if (forTerrainMesh) {
            const subFade = 1 - THREE.MathUtils.smoothstep(d, seg.halfW + 17.0, seg.halfW + 33.5);
            if (subFade > maxSubFade) maxSubFade = subFade;
          }
        }
      }
    }
  }

  if (!forTerrainMesh && bridgeWTotal > 0) {
    return bridgeWSum / bridgeWTotal;
  }

  if (wTotal > 0) {
    const avgRoadY = wSum / wTotal;
    const targetRoadY = bestEdgeDist <= 2.0 ? THREE.MathUtils.lerp(avgRoadY, bestRoadY, 0.55) : avgRoadY;
    let graded = THREE.MathUtils.lerp(baseH, targetRoadY, maxBlend);
    if (forTerrainMesh) {
      const hE = baseTerrainHeightAt(x + 22, z);
      const hW = baseTerrainHeightAt(x - 22, z);
      const hN = baseTerrainHeightAt(x, z + 22);
      const hS = baseTerrainHeightAt(x, z - 22);
      const localDiff = Math.max(
        Math.abs(baseH - targetRoadY),
        Math.abs(hE - targetRoadY),
        Math.abs(hW - targetRoadY),
        Math.abs(hN - targetRoadY),
        Math.abs(hS - targetRoadY)
      );
      const subgradeDepth = THREE.MathUtils.lerp(
        0.55,
        2.65,
        THREE.MathUtils.clamp(localDiff / 9.0, 0, 1)
      );
      graded -= maxSubFade * subgradeDepth;
      if (hasOverlap) {
        graded = Math.min(graded, minOverlapRoadY - subgradeDepth * 0.85);
      }
    }
    return graded;
  }

  return baseH;
}

export function freeRoamHeightAt(x: number, z: number): number {
  const baseH = baseTerrainHeightAt(x, z);
  const graded = evalRoadGrading(x, z, baseH, false);
  return Math.max(-13.5, graded + evalHorizonRampsAndBumpAt(x, z));
}

export function freeRoamTerrainMeshHeightAt(x: number, z: number): number {
  const baseH = baseTerrainHeightAt(x, z);
  const graded = evalRoadGrading(x, z, baseH, true);
  return Math.max(-13.5, graded + evalHorizonRampsAndBumpAt(x, z));
}

export type FreeRoamSurfaceKind =
  | 'testpad'
  | 'dragstrip'
  | 'hub'
  | 'festival'
  | 'edinburgh'
  | 'london'
  | 'lublin'
  | 'los_angeles'
  | 'moscow'
  | 'tokyo'
  | 'gdansk'
  | 'beach'
  | 'lake'
  | 'sandy_shores'
  | 'dzbenin'
  | 'arequipa'
  | 'mountain_city'
  | 'mountains'
  | 'canyon'
  | 'volcano'
  | 'desert'
  | 'jungle'
  | 'parking'
  | 'ramp'
  | 'asphalt'
  | 'gravel'
  | 'crosscountry'
  | 'water'
  | 'offroad';

export function freeRoamSurfaceAt(x: number, z: number): FreeRoamSurfaceKind {
  for (let i = 0; i < HORIZON_RAMPS.length; i++) {
    const r = HORIZON_RAMPS[i];
    const dx = x - r.x;
    const dz = z - r.z;
    const localFwd = dx * -Math.sin(r.yaw) + dz * -Math.cos(r.yaw);
    const localSide = dx * Math.cos(r.yaw) + dz * -Math.sin(r.yaw);
    if (Math.abs(localSide) <= r.halfW + 0.5 && Math.abs(localFwd) <= r.upLen * 0.5 + 2) {
      return 'ramp';
    }
  }

  if (
    Math.abs(x - HORIZON_DRAG_POS.x) <= HORIZON_DRAG_POS.halfWidth &&
    z >= HORIZON_DRAG_POS.endZ &&
    z <= HORIZON_DRAG_POS.startZ + 35
  ) {
    return 'dragstrip';
  }

  for (let i = 0; i < HORIZON_PARKING_ZONES.length; i++) {
    const p = HORIZON_PARKING_ZONES[i];
    if (Math.abs(x - p.x) <= p.w * 0.5 && Math.abs(z - p.z) <= p.d * 0.5) {
      return 'parking';
    }
  }

  if (Math.hypot(x - HORIZON_HUB_POS.x, z - HORIZON_HUB_POS.z) <= 66) {
    return 'hub';
  }
  for (let i = 1; i < HORIZON_FESTIVALS.length; i++) {
    const f = HORIZON_FESTIVALS[i];
    if (Math.hypot(x - f.x, z - f.z) <= 32) {
      return 'festival';
    }
  }

  if (x >= -620 && x <= -250 && z >= -620 && z <= -250) {
    return 'edinburgh';
  }

  if (
    Math.abs(x - HORIZON_AIRSTRIP_POS.x) <= 210 &&
    Math.abs(z - HORIZON_AIRSTRIP_POS.z) <= 28
  ) {
    return 'testpad';
  }

  // Proving Ground apron & V-Max Strip
  if (
    (x >= 505 && x <= 740 && z >= 420 && z <= 730) ||
    (Math.abs(x - HORIZON_SPEED_TRAP.x) <= 13.5 && z >= 120 && z <= 920)
  ) {
    return 'testpad';
  }

  const roads = getHorizonExtraRoads();
  let onGravel = false;
  let onCrossCountry = false;
  for (let rIdx = 0; rIdx < roads.length; rIdx++) {
    const rd = roads[rIdx];
    if (x < rd.minX || x > rd.maxX || z < rd.minZ || z > rd.maxZ) continue;
    const rSq = (rd.halfWidth + 0.5) * (rd.halfWidth + 0.5);
    const pts = rd.points;
    for (let i = 0; i < pts.length; i++) {
      const dx = x - pts[i].x;
      const dz = z - pts[i].z;
      if (dx * dx + dz * dz <= rSq) {
        if (rd.kind === 'asphalt') {
          const b = freeRoamBiomeAt(x, z);
          if (b === 'gdansk' || (Math.abs(x - HORIZON_GDANSK_POS.x) < 12 && z < -3990 && z > -4400)) return 'gdansk';
          if (b === 'london') return 'london';
          if (b === 'lublin') return 'lublin';
          if (b === 'los_angeles') return 'los_angeles';
          if (b === 'moscow') return 'moscow';
          if (b === 'tokyo') return 'tokyo';
          if (b === 'arequipa') return 'arequipa';
          if (b === 'mountain_city') return 'mountain_city';
          if (b === 'volcano') return 'volcano';
          if (Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z) < 420) {
            return 'sandy_shores';
          }
          if (Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z) < 370) {
            return 'dzbenin';
          }
          return 'asphalt';
        }
        if (rd.kind === 'crosscountry') {
          onCrossCountry = true;
        } else {
          onGravel = true;
        }
        break;
      }
    }
  }
  if (onGravel) {
    if (freeRoamBiomeAt(x, z) === 'canyon') return 'canyon';
    if (freeRoamBiomeAt(x, z) === 'beach') return 'beach';
    return 'gravel';
  }
  if (onCrossCountry) {
    return 'crosscountry';
  }

  if (
    Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z) <= 520 &&
    Math.abs(z - -1840) > 36
  ) {
    return 'london';
  }
  if (Math.hypot(x - HORIZON_LUBLIN_POS.x, z - HORIZON_LUBLIN_POS.z) <= 390) {
    return 'lublin';
  }
  if (Math.hypot(x - HORIZON_LOS_ANGELES_POS.x, z - HORIZON_LOS_ANGELES_POS.z) <= 460) {
    return 'los_angeles';
  }
  if (Math.hypot(x - HORIZON_MOSCOW_POS.x, z - HORIZON_MOSCOW_POS.z) <= 490) {
    return 'moscow';
  }
  if (Math.hypot(x - HORIZON_TOKYO_POS.x, z - HORIZON_TOKYO_POS.z) <= 500) {
    return 'tokyo';
  }
  if (Math.hypot(x - HORIZON_GDANSK_POS.x, z - HORIZON_GDANSK_POS.z) <= 420 && z > -4030) {
    return 'gdansk';
  }
  if (Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z) <= 330) {
    return 'sandy_shores';
  }
  if (Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z) <= 280) {
    return 'dzbenin';
  }
  if (Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z) <= 300) {
    return 'arequipa';
  }
  if (Math.hypot(x - HORIZON_MOUNTAIN_CITY_POS.x, z - HORIZON_MOUNTAIN_CITY_POS.z) <= 225) {
    return 'mountain_city';
  }

  const lakeM = horizonLakeMetrics(x, z);
  if (lakeM.dist < lakeM.shoreR && freeRoamHeightAt(x, z) < -0.55) {
    return 'lake';
  }
  const balticS = balticCoastMetrics(x, z);
  if (balticS.seaWeight > 0.3 && freeRoamHeightAt(x, z) < -0.55) {
    return 'water';
  }
  if (balticS.beachWeight > 0.25) {
    return 'beach';
  }
  if (
    (Math.hypot(x - 245, z - -105) < 130 && freeRoamHeightAt(x, z) < -0.55) ||
    (Math.hypot(x - 2660, z - 1620) < 135 && freeRoamHeightAt(x, z) < -0.55) ||
    (Math.hypot(x - -4260, z - 3180) < 310 && freeRoamHeightAt(x, z) < -0.55) ||
    (x > 960 && x < 2140 && Math.abs(z - -1840) < 34 && Math.abs(x - 1550) > 16)
  ) {
    return 'water';
  }

  const biome = freeRoamBiomeAt(x, z);
  if (biome === 'gdansk') return 'gdansk';
  if (biome === 'beach') return 'beach';
  if (biome === 'moscow') return 'moscow';
  if (biome === 'tokyo') return 'tokyo';
  if (biome === 'mountain_city') return 'mountain_city';
  if (biome === 'mountains') return 'mountains';
  if (biome === 'volcano') return 'volcano';
  if (biome === 'canyon') return 'canyon';
  if (biome === 'desert') return 'desert';
  if (biome === 'jungle') return 'jungle';
  return 'offroad';
}

const _mcMeadow = new THREE.Color(0x527a39);
const _mcHeather = new THREE.Color(0x7c4870);
const _mcAutumn = new THREE.Color(0x947338);
const _mcShore = new THREE.Color(0x8a795d);
const _mcCrag = new THREE.Color(0x646870);
const _mcSand = new THREE.Color(0xdfb36b);
const _mcRedRock = new THREE.Color(0xb85b34);
const _mcCanyonFloor = new THREE.Color(0xc97b49);
const _mcCanyonCliff = new THREE.Color(0xa63922);
const _mcJungle = new THREE.Color(0x235f2d);
const _mcJungleMoss = new THREE.Color(0x3a7a34);
const _mcLondonGreen = new THREE.Color(0x4b743c);
const _mcLondonUrban = new THREE.Color(0x556070);
const _mcLublinGreen = new THREE.Color(0x5d823b);
const _mcLublinUrban = new THREE.Color(0xb87654);
const _mcLAUrban = new THREE.Color(0xc8b89a);
const _mcMoscowGreen = new THREE.Color(0x3d6636);
const _mcMoscowUrban = new THREE.Color(0x9c3b32);
const _mcTokyoUrban = new THREE.Color(0x3d495b);
const _mcGdanskUrban = new THREE.Color(0xb4533c);
const _mcBalticBeach = new THREE.Color(0xecd08b);
const _mcBalticSea = new THREE.Color(0x0369a1);
const _mcWaterShallow = new THREE.Color(0x38bdf8);
const _mcArequipaValley = new THREE.Color(0x79844c);
const _mcArequipaWhite = new THREE.Color(0xe6dfd3);
const _mcMountainPine = new THREE.Color(0x2e583b);
const _mcMountainGranite = new THREE.Color(0x767c87);
const _mcMountainSnow = new THREE.Color(0xf1f5f9);
const _mcMountainCityStone = new THREE.Color(0x9b8c78);
const _mcVolcanoBasalt = new THREE.Color(0x383331);
const _mcVolcanoAsh = new THREE.Color(0x524943);
const _mcVolcanoLava = new THREE.Color(0xff4d00);
const _mcWaterLoch = new THREE.Color(0x165e75);
const _mcWaterLake = new THREE.Color(0x0284c7);
const _mcWaterLagoon = new THREE.Color(0x0d9488);
const _mcTemp = new THREE.Color();

export function freeRoamMapColorAt(
  x: number,
  z: number,
  includeWater = true
): [number, number, number] {
  const vy = freeRoamHeightAt(x, z);
  const lakeInfo = horizonLakeMetrics(x, z);
  const baltic = balticCoastMetrics(x, z);

  if (includeWater) {
    if (lakeInfo.dist < lakeInfo.shoreR + 4 && vy < -0.42) {
      const shallowMix = THREE.MathUtils.clamp((vy + 3.2) / 2.7, 0, 1);
      _mcTemp.copy(_mcWaterLake).lerp(_mcWaterShallow, shallowMix * 0.55);
      return [
        Math.round(_mcTemp.r * 255),
        Math.round(_mcTemp.g * 255),
        Math.round(_mcTemp.b * 255),
      ];
    }
    if (baltic.seaWeight > 0.2 && vy < -0.45) {
      const shallowMix = THREE.MathUtils.clamp((vy + 2.8) / 2.3, 0, 1);
      _mcTemp.copy(_mcBalticSea).lerp(_mcWaterShallow, shallowMix * 0.52);
      return [
        Math.round(_mcTemp.r * 255),
        Math.round(_mcTemp.g * 255),
        Math.round(_mcTemp.b * 255),
      ];
    }
    const lochD = Math.hypot(x - 245, z - -105);
    if (lochD < 120 && vy < -0.5) {
      return [
        Math.round(_mcWaterLoch.r * 255),
        Math.round(_mcWaterLoch.g * 255),
        Math.round(_mcWaterLoch.b * 255),
      ];
    }
    const laBayD = Math.hypot(x - -4260, z - 3180);
    if (laBayD < 295 && vy < -0.5) {
      return [
        Math.round(_mcWaterLake.r * 255),
        Math.round(_mcWaterLake.g * 255),
        Math.round(_mcWaterLake.b * 255),
      ];
    }
    const lagD = Math.hypot(x - 2660, z - 1620);
    if (lagD < 126 && vy < -0.5) {
      return [
        Math.round(_mcWaterLagoon.r * 255),
        Math.round(_mcWaterLagoon.g * 255),
        Math.round(_mcWaterLagoon.b * 255),
      ];
    }
    if (x > 960 && x < 2140 && Math.abs(z - -1840) < 34) {
      return [
        Math.round(_mcWaterLoch.r * 255),
        Math.round(_mcWaterLoch.g * 255),
        Math.round(_mcWaterLoch.b * 255),
      ];
    }
  }

  const desertW = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - -2850, z - 1250), 1250, 2380);
  const jungleW = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - 2750, z - 1550), 1180, 2320);
  const londonW = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z), 650, 1120);
  const lublinDist = Math.hypot(x - HORIZON_LUBLIN_POS.x, z - HORIZON_LUBLIN_POS.z);
  const lublinW = 1 - THREE.MathUtils.smoothstep(lublinDist, 430, 700);
  const laDist = Math.hypot(x - HORIZON_LOS_ANGELES_POS.x, z - HORIZON_LOS_ANGELES_POS.z);
  const laW = 1 - THREE.MathUtils.smoothstep(laDist, 520, 790);
  const moscowDist = Math.hypot(x - HORIZON_MOSCOW_POS.x, z - HORIZON_MOSCOW_POS.z);
  const moscowW = 1 - THREE.MathUtils.smoothstep(moscowDist, 550, 840);
  const tokyoDist = Math.hypot(x - HORIZON_TOKYO_POS.x, z - HORIZON_TOKYO_POS.z);
  const tokyoW = 1 - THREE.MathUtils.smoothstep(tokyoDist, 570, 860);
  const gdanskDist = Math.hypot(x - HORIZON_GDANSK_POS.x, z - HORIZON_GDANSK_POS.z);
  const gdanskW = 1 - THREE.MathUtils.smoothstep(gdanskDist, 450, 720);
  const volcDist = Math.hypot(x - HORIZON_VOLCANO_POS.x, z - HORIZON_VOLCANO_POS.z);
  const volcAngle = Math.atan2(z - HORIZON_VOLCANO_POS.z, x - HORIZON_VOLCANO_POS.x);
  const volcW = 1 - THREE.MathUtils.smoothstep(volcDist, 980, 1420);
  const areqDist = Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z);
  const areqW = 1 - THREE.MathUtils.smoothstep(areqDist, 420, 680);
  const mtnDist = Math.hypot(x - HORIZON_MOUNTAIN_CITY_POS.x, z - HORIZON_MOUNTAIN_CITY_POS.z);
  const mtnW = 1 - THREE.MathUtils.smoothstep(mtnDist, 540, 940);
  const can = canyonSpineMetrics(x, z);
  const canyonW =
    (1 - THREE.MathUtils.smoothstep(can.dist, 120, 210)) *
    THREE.MathUtils.smoothstep(can.t, 0.02, 0.14) *
    (1 - THREE.MathUtils.smoothstep(can.t, 0.86, 0.98));

  const heatherMask = THREE.MathUtils.clamp(0.5 + 0.5 * Math.sin(x * 0.012 + z * 0.009), 0, 1);
  const autumnMask = THREE.MathUtils.clamp(0.5 + 0.5 * Math.cos(x * 0.01 - z * 0.014), 0, 1);

  _mcTemp.copy(_mcMeadow);
  if (vy < -0.25) {
    _mcTemp.lerp(_mcShore, THREE.MathUtils.clamp((-0.25 - vy) / 1.5, 0, 1));
  } else {
    _mcTemp.lerp(_mcAutumn, autumnMask * 0.42);
    if (vy > 3.0) {
      _mcTemp.lerp(_mcHeather, heatherMask * THREE.MathUtils.clamp((vy - 3.0) / 10.0, 0, 0.72));
    }
  }

  // Organic Lake Sandy-Pebble Shoreline Band
  if (lakeInfo.dist > 110 && lakeInfo.dist < lakeInfo.shoreR + 28 && lakeInfo.dist > lakeInfo.shoreR - 55) {
    const shoreBand =
      THREE.MathUtils.smoothstep(lakeInfo.dist, lakeInfo.shoreR - 55, lakeInfo.shoreR - 14) *
      (1 - THREE.MathUtils.smoothstep(lakeInfo.dist, lakeInfo.shoreR - 4, lakeInfo.shoreR + 28));
    _mcTemp.lerp(_mcBalticBeach, shoreBand * 0.78);
  }

  if (londonW > 0.01) {
    _mcTemp.lerp(_mcLondonGreen, londonW * 0.85);
    if (includeWater) {
      const lonCore = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z), 430, 620);
      _mcTemp.lerp(_mcLondonUrban, lonCore * 0.78);
    }
  }
  if (lublinW > 0.01) {
    _mcTemp.lerp(_mcLublinGreen, lublinW * 0.8);
    if (includeWater) {
      const lubCore = 1 - THREE.MathUtils.smoothstep(lublinDist, 320, 440);
      _mcTemp.lerp(_mcLublinUrban, lubCore * 0.78);
    }
  }
  if (moscowW > 0.01) {
    _mcTemp.lerp(_mcMoscowGreen, moscowW * 0.84);
    if (includeWater) {
      const mscCore = 1 - THREE.MathUtils.smoothstep(moscowDist, 380, 540);
      _mcTemp.lerp(_mcMoscowUrban, mscCore * 0.82);
    }
  }
  if (tokyoW > 0.01) {
    _mcTemp.lerp(_mcLondonGreen, tokyoW * 0.65);
    if (includeWater) {
      const tkyCore = 1 - THREE.MathUtils.smoothstep(tokyoDist, 390, 560);
      _mcTemp.lerp(_mcTokyoUrban, tkyCore * 0.88);
    }
  }
  if (gdanskW > 0.01) {
    _mcTemp.lerp(_mcLondonGreen, gdanskW * 0.65);
    if (includeWater) {
      const gdCore = 1 - THREE.MathUtils.smoothstep(gdanskDist, 310, 460);
      _mcTemp.lerp(_mcGdanskUrban, gdCore * 0.86);
    }
  }
  if (baltic.beachWeight > 0.01 || baltic.seaWeight > 0.01) {
    const sandBlend = Math.min(1, baltic.beachWeight * 1.15 + baltic.seaWeight * 0.65);
    _mcTemp.lerp(_mcBalticBeach, sandBlend);
  }
  if (desertW > 0.01) {
    _mcTemp.lerp(_mcSand, desertW);
    if (vy > 8.5) {
      _mcTemp.lerp(_mcRedRock, desertW * THREE.MathUtils.clamp((vy - 8.5) / 12.0, 0, 0.92));
    }
  }
  if (laW > 0.01) {
    _mcTemp.lerp(_mcSand, laW * 0.65);
    if (includeWater) {
      const laCore = 1 - THREE.MathUtils.smoothstep(laDist, 370, 520);
      _mcTemp.lerp(_mcLAUrban, laCore * 0.88);
    }
  }
  if (canyonW > 0.01) {
    _mcTemp.lerp(_mcCanyonFloor, canyonW);
    if (vy > 2.0) {
      _mcTemp.lerp(_mcCanyonCliff, canyonW * THREE.MathUtils.clamp((vy - 2.0) / 14.0, 0, 0.96));
    }
  }
  if (areqW > 0.01) {
    _mcTemp.lerp(_mcArequipaValley, areqW * 0.85);
    if (includeWater) {
      const whiteCityMask = 1 - THREE.MathUtils.smoothstep(areqDist, 230, 350);
      _mcTemp.lerp(_mcArequipaWhite, whiteCityMask * 0.92);
    }
  }
  if (mtnW > 0.01) {
    _mcTemp.lerp(_mcMountainPine, mtnW * 0.92);
    if (vy > 48.0) {
      const rockBlend = THREE.MathUtils.clamp((vy - 48.0) / 36.0, 0, 1);
      _mcTemp.lerp(_mcMountainGranite, mtnW * rockBlend * 0.94);
    }
    if (vy > 118.0) {
      const snowBlend = THREE.MathUtils.clamp((vy - 118.0) / 34.0, 0, 1);
      _mcTemp.lerp(_mcMountainSnow, mtnW * snowBlend * 0.96);
    }
    if (includeWater && mtnDist < 260) {
      const mtnCityMask = 1 - THREE.MathUtils.smoothstep(mtnDist, 165, 255);
      _mcTemp.lerp(_mcMountainCityStone, mtnCityMask * 0.85);
    }
  }
  if (jungleW > 0.01) {
    _mcTemp.lerp(_mcJungle, jungleW);
    _mcTemp.lerp(_mcJungleMoss, jungleW * autumnMask * 0.48);
  }
  if (volcW > 0.01) {
    _mcTemp.lerp(_mcVolcanoBasalt, volcW * 0.96);
    _mcTemp.lerp(_mcVolcanoAsh, volcW * autumnMask * 0.44);
    if (volcDist < 265 && includeWater) {
      const lavaGlow = 1 - THREE.MathUtils.smoothstep(volcDist, 140, 260);
      _mcTemp.lerp(_mcVolcanoLava, lavaGlow);
    }
    const lavaVeinWave = Math.sin(volcAngle * 5 + Math.sin(volcDist * 0.014) * 1.4);
    if (volcDist >= 260 && volcDist < 1120 && lavaVeinWave > 0.945 && includeWater) {
      const veinFade =
        (1 - THREE.MathUtils.smoothstep(volcDist, 760, 1120)) *
        THREE.MathUtils.smoothstep(lavaVeinWave, 0.945, 0.99);
      _mcTemp.lerp(_mcVolcanoLava, veinFade * 0.95);
    }
  }
  if (vy > 19.0 && desertW < 0.3 && volcW < 0.25 && canyonW < 0.25 && mtnW < 0.25) {
    _mcTemp.lerp(_mcCrag, THREE.MathUtils.clamp((vy - 19.0) / 16.0, 0, 0.75));
  }

  return [
    Math.round(_mcTemp.r * 255),
    Math.round(_mcTemp.g * 255),
    Math.round(_mcTemp.b * 255),
  ];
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

function createCobblestoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#47433e';
  ctx.fillRect(0, 0, 512, 512);

  const stoneColors = ['#696259', '#777066', '#5c564f', '#837b6f', '#605a52'];
  const rowH = 32;
  const colW = 48;
  for (let row = 0; row < 512 / rowH; row++) {
    const offset = (row % 2) * (colW * 0.5);
    for (let col = -1; col < 512 / colW + 1; col++) {
      ctx.fillStyle = stoneColors[(row * 7 + col * 3 + 100) % stoneColors.length];
      ctx.fillRect(col * colW + offset + 2, row * rowH + 2, colW - 4, rowH - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(col * colW + offset + 3, row * rowH + 3, colW - 6, 3);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createParkingLotTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#252932';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 10000; i++) {
    const v = 30 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Crisp perimeter border & double-sided parking bays along top & bottom
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.9)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 488);

  const bays = 8;
  const stepX = 460 / bays;
  for (let b = 0; b <= bays; b++) {
    const bx = 26 + b * stepX;
    // Top row stalls
    ctx.beginPath();
    ctx.moveTo(bx, 18);
    ctx.lineTo(bx, 152);
    ctx.stroke();
    // Bottom row stalls
    ctx.beginPath();
    ctx.moveTo(bx, 360);
    ctx.lineTo(bx, 494);
    ctx.stroke();
  }

  // Disabled / EV accent bay in blue + yellow zone
  ctx.fillStyle = 'rgba(37, 99, 235, 0.45)';
  ctx.fillRect(28, 22, stepX - 4, 124);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.fillRect(42, 248, 86, 8);
  ctx.fillRect(212, 248, 86, 8);
  ctx.fillRect(382, 248, 86, 8);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createFacadeTexture(
  style: 'georgian' | 'block' | 'cottage',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle =
    style === 'georgian' ? '#9e8f77' : style === 'block' ? '#8c4b3b' : '#ddd4c1';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle stone / brick courses
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = 0; y < 256; y += 16) {
    ctx.fillRect(0, y, 256, 2);
  }

  const rows = style === 'block' ? 5 : style === 'georgian' ? 4 : 2;
  const cols = style === 'block' ? 5 : style === 'georgian' ? 4 : 3;
  const padX = 256 / cols;
  const padY = 256 / (rows + 0.5);

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = col * padX + padX * 0.24;
      const wy = r * padY + padY * 0.2;
      const ww = padX * 0.52;
      const wh = padY * 0.62;

      // Stone/trim window frame
      ctx.fillStyle = style === 'georgian' ? '#cbbda3' : '#e2e8f0';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

      // Warm lit evening vs cool sky-reflective glass
      const lit = (r * 3 + col * 5) % 3 !== 0;
      ctx.fillStyle = lit ? '#f6cf78' : '#253447';
      ctx.fillRect(wx, wy, ww, wh);

      // Mullion crossbars
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx + ww * 0.46, wy, 2, wh);
      ctx.fillRect(wx, wy + wh * 0.46, ww, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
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

function createHorizonTerrainNoiseTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d4d4cf';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 7500; i++) {
    const v = 175 + Math.floor(Math.random() * 62);
    ctx.fillStyle = `rgb(${v},${v},${v - 4})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(380, 380);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDesertSandTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c89b5a';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = 'rgba(255, 224, 168, 0.16)';
    ctx.fillRect(0, y, 256, 6);
  }
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#b38445' : '#dfb26f';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(95, 95);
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

function createCrossCountryTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#6c5234';
  ctx.fillRect(0, 0, 512, 512);

  // Grassy/mossy center median strip typical of cross-country dirt trails
  ctx.fillStyle = 'rgba(72, 96, 44, 0.36)';
  ctx.fillRect(204, 0, 104, 512);

  // Two dark muddy tire ruts
  ctx.fillStyle = 'rgba(42, 29, 17, 0.46)';
  ctx.fillRect(98, 0, 86, 512);
  ctx.fillRect(328, 0, 86, 512);

  // Soft blended trail borders
  const edgeGrad = ctx.createLinearGradient(0, 0, 512, 0);
  edgeGrad.addColorStop(0, 'rgba(65, 84, 40, 0.62)');
  edgeGrad.addColorStop(0.14, 'rgba(108, 82, 52, 0)');
  edgeGrad.addColorStop(0.86, 'rgba(108, 82, 52, 0)');
  edgeGrad.addColorStop(1, 'rgba(65, 84, 40, 0.62)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 20000; i++) {
    const r = Math.random();
    if (r < 0.38) {
      const shade = 52 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${shade + 20},${shade + 6},${shade - 10})`;
    } else if (r < 0.72) {
      const shade = 92 + Math.floor(Math.random() * 36);
      ctx.fillStyle = `rgb(${shade + 16},${shade + 2},${shade - 18})`;
    } else {
      ctx.fillStyle = 'rgba(84, 114, 52, 0.48)';
    }
    const sz = Math.random() > 0.8 ? 3 : 2;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, sz, sz);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildRoadDeckAndBermGeos(
  samples: TrackSample[],
  halfWidth: number,
  deckLift: number,
  uvRepeat: number,
  closed: boolean
): { deckGeo: THREE.BufferGeometry; bermGeo: THREE.BufferGeometry } {
  const count = samples.length;
  const steps = closed ? count : count - 1;

  // 1. Road Deck Geometry
  const dPos = new Float32Array((steps + 1) * 2 * 3);
  const dNorm = new Float32Array((steps + 1) * 2 * 3);
  const dUv = new Float32Array((steps + 1) * 2 * 2);
  const dIdx: number[] = [];

  // 2. Left & Right Embankment Skirts anchored deep (-3.6m) into graded terrain
  const shoulderW = 8.5;
  const bPos = new Float32Array((steps + 1) * 4 * 3);
  const bNorm = new Float32Array((steps + 1) * 4 * 3);
  const bUv = new Float32Array((steps + 1) * 4 * 2);
  const bIdx: number[] = [];

  const leftEdge = new THREE.Vector3();
  const rightEdge = new THREE.Vector3();
  const leftOuter = new THREE.Vector3();
  const rightOuter = new THREE.Vector3();

  for (let i = 0; i <= steps; i++) {
    const s = closed ? samples[i % count] : samples[Math.min(i, count - 1)];
    leftEdge.copy(s.pos).addScaledVector(s.normal, halfWidth);
    rightEdge.copy(s.pos).addScaledVector(s.normal, -halfWidth);
    leftOuter.copy(s.pos).addScaledVector(s.normal, halfWidth + shoulderW);
    rightOuter.copy(s.pos).addScaledVector(s.normal, -(halfWidth + shoulderW));

    const vCoord = (i / Math.max(1, steps)) * uvRepeat;
    const di = i * 2;
    dPos[di * 3] = leftEdge.x;
    dPos[di * 3 + 1] = s.pos.y + deckLift;
    dPos[di * 3 + 2] = leftEdge.z;
    dPos[(di + 1) * 3] = rightEdge.x;
    dPos[(di + 1) * 3 + 1] = s.pos.y + deckLift;
    dPos[(di + 1) * 3 + 2] = rightEdge.z;

    dNorm[di * 3 + 1] = 1;
    dNorm[(di + 1) * 3 + 1] = 1;
    dUv[di * 2] = 0;
    dUv[di * 2 + 1] = vCoord;
    dUv[(di + 1) * 2] = 1;
    dUv[(di + 1) * 2 + 1] = vCoord;

    const bi = i * 4;
    // Left shoulder: outer (-3.6) -> inner (deckLift - 0.02)
    bPos[bi * 3] = leftOuter.x;
    bPos[bi * 3 + 1] = s.pos.y - 3.6;
    bPos[bi * 3 + 2] = leftOuter.z;
    bPos[(bi + 1) * 3] = leftEdge.x;
    bPos[(bi + 1) * 3 + 1] = s.pos.y + deckLift - 0.02;
    bPos[(bi + 1) * 3 + 2] = leftEdge.z;
    // Right shoulder: inner (deckLift - 0.02) -> outer (-3.6)
    bPos[(bi + 2) * 3] = rightEdge.x;
    bPos[(bi + 2) * 3 + 1] = s.pos.y + deckLift - 0.02;
    bPos[(bi + 2) * 3 + 2] = rightEdge.z;
    bPos[(bi + 3) * 3] = rightOuter.x;
    bPos[(bi + 3) * 3 + 1] = s.pos.y - 3.6;
    bPos[(bi + 3) * 3 + 2] = rightOuter.z;

    for (let k = 0; k < 4; k++) {
      bNorm[(bi + k) * 3 + 1] = 1;
      bUv[(bi + k) * 2] = k % 2;
      bUv[(bi + k) * 2 + 1] = vCoord;
    }

    if (i < steps) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      dIdx.push(a, b, c, b, d, c);

      const la = i * 4;
      const lb = i * 4 + 1;
      const lc = (i + 1) * 4;
      const ld = (i + 1) * 4 + 1;
      bIdx.push(la, lb, lc, lb, ld, lc);

      const ra = i * 4 + 2;
      const rb = i * 4 + 3;
      const rc = (i + 1) * 4 + 2;
      const rd = (i + 1) * 4 + 3;
      bIdx.push(ra, rb, rc, rb, rd, rc);
    }
  }

  const deckGeo = new THREE.BufferGeometry();
  deckGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  deckGeo.setAttribute('normal', new THREE.BufferAttribute(dNorm, 3));
  deckGeo.setAttribute('uv', new THREE.BufferAttribute(dUv, 2));
  deckGeo.setIndex(dIdx);
  deckGeo.computeVertexNormals();

  const bermGeo = new THREE.BufferGeometry();
  bermGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bermGeo.setAttribute('normal', new THREE.BufferAttribute(bNorm, 3));
  bermGeo.setAttribute('uv', new THREE.BufferAttribute(bUv, 2));
  bermGeo.setIndex(bIdx);
  bermGeo.computeVertexNormals();

  return { deckGeo, bermGeo };
}

function mergeBufferGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;
  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    totalVerts += g.attributes.position.count;
    totalIndices += g.index ? g.index.count : g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;
  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const pos = g.attributes.position as THREE.BufferAttribute;
    const norm = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const count = pos.count;

    positions.set(pos.array as Float32Array, vOffset * 3);
    if (norm) normals.set(norm.array as Float32Array, vOffset * 3);
    if (uv) uvs.set(uv.array as Float32Array, vOffset * 2);

    if (g.index) {
      const idxArr = g.index.array;
      for (let k = 0; k < idxArr.length; k++) {
        indices[iOffset + k] = idxArr[k] + vOffset;
      }
      iOffset += idxArr.length;
    } else {
      for (let k = 0; k < count; k++) {
        indices[iOffset + k] = vOffset + k;
      }
      iOffset += count;
    }

    vOffset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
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
    const sinB = s.bankAngle ? Math.sin(s.bankAngle) : 0;
    center.copy(s.pos).addScaledVector(s.normal, offsetCenter);
    left.copy(center).addScaledVector(s.normal, halfWidth);
    right.copy(center).addScaledVector(s.normal, -halfWidth);

    const vIdx = i * 2;
    positions[vIdx * 3] = left.x;
    positions[vIdx * 3 + 1] = s.pos.y + heightY + sinB * (offsetCenter + halfWidth);
    positions[vIdx * 3 + 2] = left.z;

    positions[(vIdx + 1) * 3] = right.x;
    positions[(vIdx + 1) * 3 + 1] = s.pos.y + heightY + sinB * (offsetCenter - halfWidth);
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
    const sinB = s.bankAngle ? Math.sin(s.bankAngle) : 0;
    inner.copy(s.pos).addScaledVector(s.normal, innerOffset);
    outer.copy(s.pos).addScaledVector(s.normal, outerOffset);

    const vIdx = i * 2;
    const swapOrder = outerOffset < innerOffset;
    const innerTopY = s.pos.y + topHeight + sinB * innerOffset;
    const pA = swapOrder ? outer : inner;
    const yA = swapOrder ? bottomHeight : innerTopY;
    const pB = swapOrder ? inner : outer;
    const yB = swapOrder ? innerTopY : bottomHeight;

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

function createSurfaceMicroBumpTexture(
  contrast: number,
  repeat: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const px = ((i >> 2) % 256);
    const py = ((i >> 2) / 256) | 0;
    const h = Math.sin(px * 0.37 + Math.cos(py * 0.29) * 2.1) * 0.5 + (Math.random() - 0.5);
    const val = Math.max(0, Math.min(255, Math.round(128 + h * contrast)));
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAnisotropy;
  return tex;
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
  const isBankedF1 = Boolean(def.hasBanking);
  const isPointToPoint = Boolean(def.isPointToPoint);
  const isForest = def.id === 'forest';
  const isBaja = def.id === 'baja';
  const TRACK_SAMPLES = isForest ? 1200 : isHorizon ? 2000 : isHighway ? 720 : isBankedF1 ? 640 : isRally ? 620 : 480;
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

  if (isBankedF1) {
    // Compute smooth parabolic corner banking (~20.5 deg max) while keeping Pit Straight flat
    const rawBank = new Float32Array(TRACK_SAMPLES);
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      const sPrev = samples[(i - 10 + TRACK_SAMPLES) % TRACK_SAMPLES];
      const sNext = samples[(i + 10) % TRACK_SAMPLES];
      const crossY =
        sPrev.tangent.x * sNext.tangent.z - sPrev.tangent.z * sNext.tangent.x;
      const t = samples[i].t;
      const pitMask =
        THREE.MathUtils.smoothstep(t, 0.08, 0.14) *
        (1 - THREE.MathUtils.smoothstep(t, 0.89, 0.95));
      rawBank[i] = THREE.MathUtils.clamp(crossY * 0.92, -0.36, 0.36) * pitMask;
    }
    const smoothBank = new Float32Array(TRACK_SAMPLES);
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      let sum = 0;
      for (let k = -9; k <= 9; k++) {
        sum += rawBank[(i + k + TRACK_SAMPLES) % TRACK_SAMPLES];
      }
      smoothBank[i] = sum / 19;
    }
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      const b = smoothBank[i];
      samples[i].bankAngle = b;
      // Lift centerline proportionally so inner edge of banked track always clears y = 0.04
      samples[i].pos.y = Math.abs(Math.sin(b)) * (def.barrierDist + 1.2);
    }
  }

  if (isHorizon) {
    const mainPts = getHorizonMainRingPoints();
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      if (i < mainPts.length) {
        samples[i].pos.copy(mainPts[i]);
      }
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

  // Embed rally jump ramps + rolling gravel crests along Rally / Forest / Baja stages
  const rallyJumpPeaks = isForest
    ? [
        { center: 0.17, peak: 2.85, upSpan: 0.015, downSpan: 0.022 },
        { center: 0.39, peak: 3.35, upSpan: 0.016, downSpan: 0.023 },
        { center: 0.63, peak: 3.1, upSpan: 0.015, downSpan: 0.022 },
        { center: 0.84, peak: 3.45, upSpan: 0.016, downSpan: 0.024 },
      ]
    : isBaja
      ? [
          { center: 0.16, peak: 3.65, upSpan: 0.028, downSpan: 0.042 },
          { center: 0.44, peak: 4.15, upSpan: 0.032, downSpan: 0.046 },
          { center: 0.72, peak: 3.85, upSpan: 0.03, downSpan: 0.044 },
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
        Math.min(t, 1 - t),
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

  const groundSize = isForest ? 8400 : isHorizon ? 15600 : isHighway ? 3600 : 2600;
  const groundTex = isHighway
    ? createUrbanBayTexture(maxAnisotropy)
    : isHorizon
      ? createHorizonTerrainNoiseTexture(maxAnisotropy)
      : isBaja
        ? createDesertSandTexture(maxAnisotropy)
        : createGrassTexture(maxAnisotropy);
  if (isForest) {
    groundTex.repeat.set(280, 280);
  }
  textures.push(groundTex);

  if (isHorizon) {
    // High-resolution displaced multi-biome terrain (~15.6 km, 768x768 grid with deep graded subgrade under roads)
    const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize, 768, 768);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = freeRoamTerrainMeshHeightAt(vx, vz);
      posAttr.setY(i, vy);
      const [r, g, b] = freeRoamMapColorAt(vx, vz, false);
      colors[i * 3] = r / 255;
      colors[i * 3 + 1] = g / 255;
      colors[i * 3 + 2] = b / 255;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    groundGeo.computeVertexNormals();

    const groundBumpTex = createSurfaceMicroBumpTexture(68, 220, maxAnisotropy);
    textures.push(groundBumpTex);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      bumpMap: groundBumpTex,
      bumpScale: 0.14,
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
  const extraPaths: { kind: 'asphalt' | 'gravel' | 'crosscountry'; points: { x: number; z: number }[] }[] = [];
  const minimapRamps: { x: number; z: number }[] = [];
  const spinAnimTargets: { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }[] = [];
  const cloudDriftTargets: { mesh: THREE.Object3D; minX: number; maxX: number; speed: number }[] = [];
  const ashDriftTargets: { mesh: THREE.Object3D; baseY: number; maxY: number; speed: number; phase: number }[] = [];
  const dragTreeLamps: { amber: THREE.Mesh[]; green: THREE.Mesh[]; timer: number } = {
    amber: [],
    green: [],
    timer: 0,
  };
  const colliders = isHorizon ? new WorldColliderIndex() : undefined;
  let waterRippleTex: THREE.CanvasTexture | null = null;

  if (isHorizon) {
    // Forza Horizon Ultra Mega: Merged 3D Road Decks & Solid Embankments (Asphalt, Rally Gravel & Cross-Country)
    const horizonRoadTex = createHorizonRoadTexture(maxAnisotropy);
    const horizonRoughTex = createAsphaltRoughnessTexture(false, maxAnisotropy);
    const asphaltBumpTex = createSurfaceMicroBumpTexture(26, 2, maxAnisotropy);
    const dirtRoadTex = createRallyGravelTexture(maxAnisotropy);
    const dirtBumpTex = createSurfaceMicroBumpTexture(54, 2, maxAnisotropy);
    const crossCountryTex = createCrossCountryTexture(maxAnisotropy);
    const shoulderTex = createGravelShoulderTexture(maxAnisotropy);
    textures.push(
      horizonRoadTex,
      horizonRoughTex,
      asphaltBumpTex,
      dirtRoadTex,
      dirtBumpTex,
      crossCountryTex,
      shoulderTex
    );

    const horizonRoadMat = new THREE.MeshStandardMaterial({
      map: horizonRoadTex,
      roughnessMap: horizonRoughTex,
      bumpMap: asphaltBumpTex,
      bumpScale: 0.035,
      roughness: 0.76,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const dirtRoadMat = new THREE.MeshStandardMaterial({
      map: dirtRoadTex,
      bumpMap: dirtBumpTex,
      bumpScale: 0.08,
      roughness: 0.94,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const crossCountryMat = new THREE.MeshStandardMaterial({
      map: crossCountryTex,
      bumpMap: dirtBumpTex,
      bumpScale: 0.095,
      roughness: 0.96,
      metalness: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const gravelShoulderMat = new THREE.MeshStandardMaterial({
      map: shoulderTex,
      roughness: 0.95,
      metalness: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    materials.push(horizonRoadMat, dirtRoadMat, crossCountryMat, gravelShoulderMat);

    const asphaltDeckGeos: THREE.BufferGeometry[] = [];
    const gravelDeckGeos: THREE.BufferGeometry[] = [];
    const ccDeckGeos: THREE.BufferGeometry[] = [];
    const bermGeos: THREE.BufferGeometry[] = [];

    // Main Ring Road + 3D Embankments
    const mainParts = buildRoadDeckAndBermGeos(samples, def.roadHalfWidth, 0.075, 290, true);
    asphaltDeckGeos.push(mainParts.deckGeo);
    bermGeos.push(mainParts.bermGeo);

    // Build all shared extra asphalt, rally gravel & cross-country roads with smooth 3D embankments
    const extraRoads = getHorizonExtraRoads();
    extraRoads.forEach((rd) => {
      const roadSamples: TrackSample[] = [];
      const count = rd.points.length;
      let roadLen = 0;
      for (let i = 0; i < count; i++) {
        const p = rd.points[i].clone();
        p.y = freeRoamHeightAt(p.x, p.z);
        if (i > 0) roadLen += p.distanceTo(roadSamples[i - 1].pos);
        roadSamples.push({
          t: i / (count - 1),
          pos: p,
          tangent: new THREE.Vector3(0, 0, -1),
          normal: new THREE.Vector3(1, 0, 0),
        });
      }
      const flatR = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const prev = roadSamples[Math.max(0, i - 1)].pos;
        const next = roadSamples[Math.min(count - 1, i + 1)].pos;
        roadSamples[i].tangent.subVectors(next, prev).normalize();
        flatR.set(roadSamples[i].tangent.x, 0, roadSamples[i].tangent.z).normalize();
        roadSamples[i].normal.crossVectors(up, flatR).normalize();
      }

      const uvRep = Math.max(20, Math.round(roadLen / 18));
      const deckLift = rd.kind === 'asphalt' ? 0.068 : rd.kind === 'gravel' ? 0.056 : 0.048;
      const parts = buildRoadDeckAndBermGeos(roadSamples, rd.halfWidth, deckLift, uvRep, false);
      if (rd.kind === 'asphalt') asphaltDeckGeos.push(parts.deckGeo);
      else if (rd.kind === 'gravel') gravelDeckGeos.push(parts.deckGeo);
      else ccDeckGeos.push(parts.deckGeo);
      bermGeos.push(parts.bermGeo);

      const sampledPts = roadSamples
        .filter((_, idx) => idx % 4 === 0 || idx === count - 1)
        .map((s) => ({ x: s.pos.x, z: s.pos.z }));
      extraPaths.push({ kind: rd.kind, points: sampledPts });
      if (!secondaryPoints && rd.kind === 'gravel') {
        secondaryPoints = sampledPts;
      }
    });

    if (bermGeos.length > 0) {
      const mergedBermsGeo = mergeBufferGeometries(bermGeos);
      geometries.push(mergedBermsGeo);
      const bermMesh = new THREE.Mesh(mergedBermsGeo, gravelShoulderMat);
      bermMesh.receiveShadow = true;
      group.add(bermMesh);
    }
    if (asphaltDeckGeos.length > 0) {
      const mergedAsphaltGeo = mergeBufferGeometries(asphaltDeckGeos);
      geometries.push(mergedAsphaltGeo);
      const asphaltMesh = new THREE.Mesh(mergedAsphaltGeo, horizonRoadMat);
      asphaltMesh.receiveShadow = true;
      group.add(asphaltMesh);
    }
    if (gravelDeckGeos.length > 0) {
      const mergedGravelGeo = mergeBufferGeometries(gravelDeckGeos);
      geometries.push(mergedGravelGeo);
      const gravelMesh = new THREE.Mesh(mergedGravelGeo, dirtRoadMat);
      gravelMesh.receiveShadow = true;
      group.add(gravelMesh);
    }
    if (ccDeckGeos.length > 0) {
      const mergedCcGeo = mergeBufferGeometries(ccDeckGeos);
      geometries.push(mergedCcGeo);
      const ccMesh = new THREE.Mesh(mergedCcGeo, crossCountryMat);
      ccMesh.receiveShadow = true;
      group.add(ccMesh);
    }

    // Horizon Festival Britain Hub Plaza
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
    const pitGreenMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 1.8,
    });
    materials.push(stageMat, pinkNeonMat, cyanNeonMat, goldNeonMat, pitGreenMat);

    // Festival Main Stage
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

    // Render all 5 Horizon Stunt Jump Ramps matching freeRoamHeightAt exact orientation
    const rampEdgeGeo = new THREE.BoxGeometry(0.38, 0.45, 1);
    const rampChevGeo = new THREE.BoxGeometry(1, 0.12, 1.3);
    geometries.push(rampEdgeGeo, rampChevGeo);

    HORIZON_RAMPS.forEach((r, idx) => {
      minimapRamps.push({ x: r.x, z: r.z });
      const rGrp = new THREE.Group();
      rGrp.position.set(r.x, 0, r.z);
      rGrp.rotation.y = r.yaw;

      const fwdX = -Math.sin(r.yaw);
      const fwdZ = -Math.cos(r.yaw);
      const baseH = freeRoamHeightAt(r.x - fwdX * (r.upLen * 0.55), r.z - fwdZ * (r.upLen * 0.55));

      const strips = 6;
      for (let s = 0; s < strips; s++) {
        const localZ = r.upLen * 0.42 - (s / (strips - 1)) * (r.upLen * 0.84);
        const wx = r.x - fwdX * localZ;
        const wz = r.z - fwdZ * localZ;
        const wy = freeRoamHeightAt(wx, wz);
        const chev = new THREE.Mesh(
          rampChevGeo,
          s % 2 === 0 ? pinkNeonMat : idx === 2 ? cyanNeonMat : goldNeonMat
        );
        chev.scale.set(r.halfW * 1.85, 1, 1);
        chev.position.set(0, wy + 0.08, localZ);
        chev.rotation.x = Math.atan2(r.height, r.upLen);
        rGrp.add(chev);
      }

      // Flanking glowing guide rails at top launch edge
      const lipY = Math.max(baseH + r.height, freeRoamHeightAt(r.x + fwdX * (r.upLen * 0.48), r.z + fwdZ * (r.upLen * 0.48)));
      [-r.halfW - 0.15, r.halfW + 0.15].forEach((sx) => {
        const rail = new THREE.Mesh(rampEdgeGeo, idx === 2 ? cyanNeonMat : pinkNeonMat);
        rail.scale.set(1, 1, r.upLen * 0.5);
        rail.position.set(sx, lipY * 0.55 + 0.25, -r.upLen * 0.25);
        rail.rotation.x = Math.atan2(r.height, r.upLen);
        rGrp.add(rail);
      });

      group.add(rGrp);
    });

    // Dedicated STREFA TESTÓW (Horizon Proving Ground) centered around (640, 580)
    const testPadGeo = new THREE.PlaneGeometry(235, 310);
    testPadGeo.rotateX(-Math.PI / 2);
    const testPadMesh = new THREE.Mesh(testPadGeo, horizonRoadMat);
    testPadMesh.position.set(622, 0.028, 575);
    testPadMesh.receiveShadow = true;
    geometries.push(testPadGeo);
    group.add(testPadMesh);

    // 1 km Drag / V-Max Acceleration Strip along x=702, z=120..920
    const dragGeo = new THREE.PlaneGeometry(24, 800);
    dragGeo.rotateX(-Math.PI / 2);
    const dragMesh = new THREE.Mesh(dragGeo, horizonRoadMat);
    dragMesh.position.set(HORIZON_SPEED_TRAP.x, 0.036, 520);
    dragMesh.receiveShadow = true;
    geometries.push(dragGeo);
    group.add(dragMesh);

    // Speed Trap Gate & Distance Marker Gantries along the Drag Strip
    const gatePillarGeo = new THREE.BoxGeometry(0.65, 7.2, 0.65);
    const gateBeamGeo = new THREE.BoxGeometry(27, 1.35, 0.65);
    geometries.push(gatePillarGeo, gateBeamGeo);
    [
      { z: HORIZON_SPEED_TRAP.z, label: 'FOTORADAR V-MAX', accent: cyanNeonMat },
      { z: 760, label: 'START DRAG 1/2 MILI', accent: goldNeonMat },
      { z: 220, label: 'HAMOWANIE 1 KM', accent: pinkNeonMat },
    ].forEach((g) => {
      const grp = new THREE.Group();
      const gy = freeRoamHeightAt(HORIZON_SPEED_TRAP.x, g.z);
      grp.position.set(HORIZON_SPEED_TRAP.x, gy, g.z);
      [-13.2, 13.2].forEach((px) => {
        const pil = new THREE.Mesh(gatePillarGeo, stageMat);
        pil.position.set(px, 3.6, 0);
        grp.add(pil);
      });
      const beam = new THREE.Mesh(gateBeamGeo, stageMat);
      beam.position.set(0, 6.8, 0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.32, 0.72), g.accent);
      geometries.push(strip.geometry);
      strip.position.set(0, 6.2, 0);
      grp.add(beam, strip);
      group.add(grp);
    });

    // Proving Ground Drift Skidpad Target Rings at (562, 560)
    const skidCenterX = 562;
    const skidCenterZ = 560;
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
    materials.push(ringMat);
    [18, 34, 50].forEach((rad, rIdx) => {
      const rGeo = new THREE.RingGeometry(rad - 0.45, rad + 0.45, 48);
      rGeo.rotateX(-Math.PI / 2);
      geometries.push(rGeo);
      const ring = new THREE.Mesh(rGeo, rIdx === 1 ? cyanNeonMat : ringMat);
      ring.position.set(skidCenterX, 0.055, skidCenterZ);
      group.add(ring);
    });

    // Proving Ground Slalom Cones (10 cones for handling test)
    const testConeGeo = new THREE.ConeGeometry(0.28, 0.78, 10);
    const testConeMat = new THREE.MeshStandardMaterial({
      color: 0xff5500,
      emissive: 0xff3300,
      emissiveIntensity: 0.6,
      roughness: 0.4,
    });
    geometries.push(testConeGeo);
    materials.push(testConeMat);
    const coneInst = new THREE.InstancedMesh(testConeGeo, testConeMat, 10);
    for (let c = 0; c < 10; c++) {
      dummy.position.set(664 + (c % 2 === 0 ? -2.2 : 2.2), 0.39, 445 + c * 22);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      coneInst.setMatrixAt(c, dummy.matrix);
    }
    coneInst.computeBoundingSphere();
    group.add(coneInst);

    // Proving Ground Suspension Bump Test Strip visual markings (x=638, z=500..615)
    for (let bz = 502; bz <= 612; bz += 8) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 1.2), goldNeonMat);
      geometries.push(stripe.geometry);
      stripe.position.set(638, freeRoamHeightAt(638, bz) + 0.05, bz);
      group.add(stripe);
    }

    // Proving Ground Green Drive-Through MYJNIA Zone at HORIZON_PIT_POS (548, 650)
    const pitBoxGrp = new THREE.Group();
    pitBoxGrp.position.set(HORIZON_PIT_POS.x, 0.05, HORIZON_PIT_POS.z);
    const pitFloorGeo = new THREE.PlaneGeometry(16, 22);
    pitFloorGeo.rotateX(-Math.PI / 2);
    const pitFloorMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.36,
    });
    const pitBorderGeo = new THREE.BoxGeometry(16.4, 0.35, 0.4);
    const pitArchGeo = new THREE.BoxGeometry(17, 0.5, 0.8);
    const pitPostGeo = new THREE.BoxGeometry(0.45, 4.6, 0.45);
    geometries.push(pitFloorGeo, pitBorderGeo, pitArchGeo, pitPostGeo);
    materials.push(pitFloorMat);
    const pitFloor = new THREE.Mesh(pitFloorGeo, pitFloorMat);
    const borderF = new THREE.Mesh(pitBorderGeo, cyanNeonMat);
    borderF.position.set(0, 0.15, -11);
    const borderB = new THREE.Mesh(pitBorderGeo, cyanNeonMat);
    borderB.position.set(0, 0.15, 11);
    const postL = new THREE.Mesh(pitPostGeo, stageMat);
    postL.position.set(-8.2, 2.3, 0);
    const postR = postL.clone();
    postR.position.x = 8.2;
    const pitArch = new THREE.Mesh(pitArchGeo, cyanNeonMat);
    pitArch.position.set(0, 4.5, 0);
    pitBoxGrp.add(pitFloor, borderF, borderB, postL, postR, pitArch);
    group.add(pitBoxGrp);

    // Reflective Scottish Loch at (245, -105) with shore boulders & timber jetty pier
    const lochGeo = new THREE.CircleGeometry(122, 48);
    lochGeo.rotateX(-Math.PI / 2);
    const lochMat = new THREE.MeshStandardMaterial({
      color: 0x155e75,
      roughness: 0.12,
      metalness: 0.72,
      envMapIntensity: 0.9,
    });
    geometries.push(lochGeo);
    materials.push(lochMat);
    const lochMesh = new THREE.Mesh(lochGeo, lochMat);
    lochMesh.position.set(245, -0.85, -105);
    group.add(lochMesh);

    const shoreBoulderGeo = new THREE.DodecahedronGeometry(2.4, 0);
    const shoreBoulderMat = new THREE.MeshStandardMaterial({
      color: 0x6b675f,
      roughness: 0.92,
      flatShading: true,
    });
    geometries.push(shoreBoulderGeo);
    materials.push(shoreBoulderMat);
    const shoreRocks = new THREE.InstancedMesh(shoreBoulderGeo, shoreBoulderMat, 32);
    for (let b = 0; b < 32; b++) {
      const ang = (b / 32) * Math.PI * 2;
      const rad = 114 + (b % 3) * 4.5;
      const bx = 245 + Math.cos(ang) * rad;
      const bz = -105 + Math.sin(ang) * rad;
      dummy.position.set(bx, freeRoamHeightAt(bx, bz) + 0.1, bz);
      dummy.rotation.set(b * 0.4, b * 0.9, 0);
      dummy.scale.set(1.2 + (b % 2) * 0.5, 0.55 + (b % 3) * 0.18, 1.0);
      dummy.updateMatrix();
      shoreRocks.setMatrixAt(b, dummy.matrix);
    }
    shoreRocks.computeBoundingSphere();
    group.add(shoreRocks);

    const pierMat = new THREE.MeshStandardMaterial({ color: 0x6b4b2f, roughness: 0.88 });
    const pierDeckGeo = new THREE.BoxGeometry(26, 0.35, 4.4);
    const pierPostGeo = new THREE.CylinderGeometry(0.18, 0.2, 2.6, 6);
    geometries.push(pierDeckGeo, pierPostGeo);
    materials.push(pierMat);
    const pierGrp = new THREE.Group();
    pierGrp.position.set(145, -0.35, -105);
    const pDeck = new THREE.Mesh(pierDeckGeo, pierMat);
    pDeck.position.set(12, 0.2, 0);
    pierGrp.add(pDeck);
    for (let px = 0; px <= 24; px += 6) {
      [-1.9, 1.9].forEach((pz) => {
        const post = new THREE.Mesh(pierPostGeo, pierMat);
        post.position.set(px, -0.7, pz);
        pierGrp.add(post);
      });
    }
    group.add(pierGrp);

    // Glenfinnan-Style Stone Viaduct Landmark
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x7c746a,
      roughness: 0.92,
      flatShading: true,
    });
    const edinburghStoneMat = new THREE.MeshStandardMaterial({
      color: 0x8b7e6b,
      roughness: 0.88,
    });
    const darkSlateMat = new THREE.MeshStandardMaterial({
      color: 0x2f3742,
      roughness: 0.72,
    });
    const gothicDarkMat = new THREE.MeshStandardMaterial({
      color: 0x4b433b,
      roughness: 0.86,
    });
    const stainedGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    materials.push(stoneMat, edinburghStoneMat, darkSlateMat, gothicDarkMat, stainedGlassMat);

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

    // ==================== EDINBURGH HISTORIC DISTRICT & LANDMARKS ====================
    const cobbleTex = createCobblestoneTexture(maxAnisotropy);
    const parkingTex = createParkingLotTexture(maxAnisotropy);
    const georgianTex = createFacadeTexture('georgian', maxAnisotropy);
    const blockTex = createFacadeTexture('block', maxAnisotropy);
    const cottageTex = createFacadeTexture('cottage', maxAnisotropy);
    textures.push(cobbleTex, parkingTex, georgianTex, blockTex, cottageTex);

    const cobbleMat = new THREE.MeshStandardMaterial({
      map: cobbleTex,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const georgianMat = new THREE.MeshStandardMaterial({ map: georgianTex, roughness: 0.82 });
    const blockMat = new THREE.MeshStandardMaterial({ map: blockTex, roughness: 0.84 });
    const cottageMat = new THREE.MeshStandardMaterial({ map: cottageTex, roughness: 0.84 });
    const tileRoofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.82 });
    materials.push(cobbleMat, georgianMat, blockMat, cottageMat, tileRoofMat);

    // Royal Mile Historic Cobblestone Plaza
    const edBaseY = freeRoamHeightAt(HORIZON_EDINBURGH_POS.x, HORIZON_EDINBURGH_POS.z);
    const edPlazaGeo = new THREE.PlaneGeometry(360, 360);
    edPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(edPlazaGeo);
    const edPlaza = new THREE.Mesh(edPlazaGeo, cobbleMat);
    edPlaza.position.set(HORIZON_EDINBURGH_POS.x, edBaseY + 0.035, HORIZON_EDINBURGH_POS.z);
    edPlaza.receiveShadow = true;
    group.add(edPlaza);

    // 1. ZABYTEK: Zamek w Edynburgu (Edinburgh Castle) na skale zamkowej (-502, -498)
    const edCastleGrp = new THREE.Group();
    const edCastleY = freeRoamHeightAt(-502, -498);
    edCastleGrp.position.set(-502, edCastleY, -498);
    const cragGeo = new THREE.CylinderGeometry(24, 30, 6.5, 9);
    const edKeepGeo = new THREE.BoxGeometry(20, 18, 16);
    const edHallRoofGeo = new THREE.ConeGeometry(14.5, 7.5, 4);
    const edWallGeo = new THREE.BoxGeometry(34, 10.5, 2.2);
    const edSideWallGeo = new THREE.BoxGeometry(2.2, 10.5, 26);
    const edTurretGeo = new THREE.CylinderGeometry(2.8, 3.1, 21, 10);
    const edMerlonGeo = new THREE.BoxGeometry(1.5, 1.4, 2.4);
    geometries.push(cragGeo, edKeepGeo, edHallRoofGeo, edWallGeo, edSideWallGeo, edTurretGeo, edMerlonGeo);

    const crag = new THREE.Mesh(cragGeo, shoreBoulderMat);
    crag.position.y = 3.2;
    crag.receiveShadow = true;
    edCastleGrp.add(crag);

    const edKeep = new THREE.Mesh(edKeepGeo, edinburghStoneMat);
    edKeep.position.set(0, 15.2, -2);
    edKeep.castShadow = true;
    const edHallRoof = new THREE.Mesh(edHallRoofGeo, darkSlateMat);
    edHallRoof.position.set(0, 27.6, -2);
    edHallRoof.rotation.y = Math.PI / 4;
    const edWallF = new THREE.Mesh(edWallGeo, edinburghStoneMat);
    edWallF.position.set(0, 11.4, 12);
    edWallF.castShadow = true;
    const edWallB = new THREE.Mesh(edWallGeo, edinburghStoneMat);
    edWallB.position.set(0, 11.4, -12);
    const edWallL = new THREE.Mesh(edSideWallGeo, edinburghStoneMat);
    edWallL.position.set(-16, 11.4, 0);
    const edWallR = new THREE.Mesh(edSideWallGeo, edinburghStoneMat);
    edWallR.position.set(16, 11.4, 0);
    edCastleGrp.add(edKeep, edHallRoof, edWallF, edWallB, edWallL, edWallR);

    for (let mx = -14; mx <= 14; mx += 4) {
      const m = new THREE.Mesh(edMerlonGeo, edinburghStoneMat);
      m.position.set(mx, 17.2, 12);
      edCastleGrp.add(m);
    }
    [
      [-16, -12],
      [16, -12],
      [-16, 12],
      [16, 12],
    ].forEach(([tx, tz]) => {
      const tur = new THREE.Mesh(edTurretGeo, edinburghStoneMat);
      tur.position.set(tx, 16.5, tz);
      tur.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(3.3, 4.2, 10), darkSlateMat);
      geometries.push(cap.geometry);
      cap.position.set(tx, 29, tz);
      edCastleGrp.add(tur, cap);
    });
    group.add(edCastleGrp);

    // 2. ZABYTEK: Scott Monument — strzelista gotycka iglica Edynburga (-382, -438)
    const scottGrp = new THREE.Group();
    const scottY = freeRoamHeightAt(-382, -438);
    scottGrp.position.set(-382, scottY, -438);
    const scottPlinthGeo = new THREE.BoxGeometry(10.5, 2.2, 10.5);
    const scottBaseTierGeo = new THREE.BoxGeometry(7.2, 9.0, 7.2);
    const scottMidTierGeo = new THREE.BoxGeometry(4.6, 8.5, 4.6);
    const scottSpireGeo = new THREE.ConeGeometry(2.6, 15.0, 4);
    const scottPinGeo = new THREE.ConeGeometry(0.65, 4.5, 4);
    geometries.push(scottPlinthGeo, scottBaseTierGeo, scottMidTierGeo, scottSpireGeo, scottPinGeo);
    const sPlinth = new THREE.Mesh(scottPlinthGeo, gothicDarkMat);
    sPlinth.position.y = 1.1;
    const sBase = new THREE.Mesh(scottBaseTierGeo, gothicDarkMat);
    sBase.position.y = 6.7;
    sBase.castShadow = true;
    const sMid = new THREE.Mesh(scottMidTierGeo, gothicDarkMat);
    sMid.position.y = 15.2;
    sMid.castShadow = true;
    const sSpire = new THREE.Mesh(scottSpireGeo, gothicDarkMat);
    sSpire.position.y = 26.8;
    sSpire.rotation.y = Math.PI / 4;
    sSpire.castShadow = true;
    scottGrp.add(sPlinth, sBase, sMid, sSpire);
    [
      [-3.5, -3.5],
      [3.5, -3.5],
      [-3.5, 3.5],
      [3.5, 3.5],
    ].forEach(([px, pz]) => {
      const pin = new THREE.Mesh(scottPinGeo, gothicDarkMat);
      pin.position.set(px, 13.2, pz);
      pin.rotation.y = Math.PI / 4;
      scottGrp.add(pin);
    });
    group.add(scottGrp);

    // 3. ZABYTEK: Katedra St Giles' Cathedral z koroną wieży (-460, -386)
    const kirkGrp = new THREE.Group();
    const kirkY = freeRoamHeightAt(-460, -386);
    kirkGrp.position.set(-460, kirkY, -386);
    const naveGeo = new THREE.BoxGeometry(24, 11.5, 13);
    const naveRoofGeo = new THREE.CylinderGeometry(0.2, 9.6, 24.4, 4);
    const towerGeo = new THREE.BoxGeometry(8.5, 21, 8.5);
    const crownSpireGeo = new THREE.ConeGeometry(3.8, 7.5, 8);
    const roseWinGeo = new THREE.CylinderGeometry(2.1, 2.1, 0.4, 12);
    geometries.push(naveGeo, naveRoofGeo, towerGeo, crownSpireGeo, roseWinGeo);
    const nave = new THREE.Mesh(naveGeo, edinburghStoneMat);
    nave.position.y = 5.75;
    nave.castShadow = true;
    const tower = new THREE.Mesh(towerGeo, edinburghStoneMat);
    tower.position.set(0, 10.5, 0);
    tower.castShadow = true;
    const crown = new THREE.Mesh(crownSpireGeo, darkSlateMat);
    crown.position.set(0, 24.5, 0);
    const naveRoof = new THREE.Mesh(naveRoofGeo, darkSlateMat);
    naveRoof.position.y = 13.4;
    naveRoof.rotation.z = Math.PI / 2;
    naveRoof.rotation.x = Math.PI / 4;
    const roseF = new THREE.Mesh(roseWinGeo, stainedGlassMat);
    roseF.rotation.x = Math.PI / 2;
    roseF.position.set(0, 7.5, 6.6);
    kirkGrp.add(nave, tower, crown, roseF);
    group.add(kirkGrp);

    // ==================== MULTI-BAY PARKING LOTS (PARKING) ====================
    const parkingMat = new THREE.MeshStandardMaterial({
      map: parkingTex,
      roughness: 0.8,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
    const parkedCarBodyGeo = new THREE.BoxGeometry(1.85, 0.65, 4.1);
    const parkedCarCabGeo = new THREE.BoxGeometry(1.52, 0.48, 2.0);
    const parkedGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.4,
    });
    const parkedPalette = [0xb91c1c, 0x1d4ed8, 0xe2e8f0, 0x334155, 0xd97706, 0x15803d];
    geometries.push(parkedCarBodyGeo, parkedCarCabGeo);
    materials.push(parkingMat, curbMat, parkedGlassMat);

    HORIZON_PARKING_ZONES.forEach((pz, pIdx) => {
      const py = freeRoamHeightAt(pz.x, pz.z);
      const pGrp = new THREE.Group();
      pGrp.position.set(pz.x, py, pz.z);

      const padGeo = new THREE.PlaneGeometry(pz.w, pz.d);
      padGeo.rotateX(-Math.PI / 2);
      geometries.push(padGeo);
      const pad = new THREE.Mesh(padGeo, parkingMat);
      pad.position.y = 0.04;
      pad.receiveShadow = true;
      pGrp.add(pad);

      // Perimeter concrete curbs & LED parking floodlight poles
      const curbZGeo = new THREE.BoxGeometry(pz.w, 0.3, 0.6);
      const curbXGeo = new THREE.BoxGeometry(0.6, 0.3, pz.d);
      const lampPoleGeo = new THREE.CylinderGeometry(0.14, 0.18, 7.2, 6);
      const lampHeadGeo = new THREE.BoxGeometry(1.1, 0.25, 0.45);
      geometries.push(curbZGeo, curbXGeo, lampPoleGeo, lampHeadGeo);

      const cN = new THREE.Mesh(curbZGeo, curbMat);
      cN.position.set(0, 0.15, -pz.d * 0.5);
      const cS = new THREE.Mesh(curbZGeo, curbMat);
      cS.position.set(0, 0.15, pz.d * 0.5);
      const cW = new THREE.Mesh(curbXGeo, curbMat);
      cW.position.set(-pz.w * 0.5, 0.15, 0);
      pGrp.add(cN, cS, cW);

      [-pz.w * 0.35, 0, pz.w * 0.35].forEach((lx) => {
        [-pz.d * 0.48, pz.d * 0.48].forEach((lz) => {
          const pole = new THREE.Mesh(lampPoleGeo, stageMat);
          pole.position.set(lx, 3.6, lz);
          const head = new THREE.Mesh(lampHeadGeo, goldNeonMat);
          head.position.set(lx, 7.2, lz);
          pGrp.add(pole, head);
        });
      });

      // Parked static cars sitting neatly inside edge stalls (central drive lane stays completely open!)
      const stallCount = 8;
      const stallW = (pz.w * 0.9) / stallCount;
      for (let s = 0; s < stallCount; s++) {
        if ((s + pIdx) % 2 === 0) continue; // leave half the bays empty so player can park!
        const sx = -pz.w * 0.45 + (s + 0.5) * stallW;
        const rowZ = s % 3 === 0 ? pz.d * 0.36 : -pz.d * 0.36;
        const cMat = new THREE.MeshPhysicalMaterial({
          color: parkedPalette[(s + pIdx * 2) % parkedPalette.length],
          roughness: 0.32,
          metalness: 0.45,
          clearcoat: 0.65,
        });
        materials.push(cMat);
        const pcBody = new THREE.Mesh(parkedCarBodyGeo, cMat);
        pcBody.position.set(sx, 0.52, rowZ);
        pcBody.castShadow = true;
        const pcCab = new THREE.Mesh(parkedCarCabGeo, parkedGlassMat);
        pcCab.position.set(sx, 1.0, rowZ);
        pGrp.add(pcBody, pcCab);
      }

      group.add(pGrp);
    });

    // ==================== HELPER: ROAD & ZONE CLEARANCE ====================
    const isClearForBuilding = (bx: number, bz: number, minRoadClearance: number): boolean => {
      if (Math.hypot(bx, bz) < 95) return false;
      if (Math.abs(bx) < 55 && bz >= -440 && bz <= 95) return false;
      if (Math.hypot(bx - HORIZON_HUB_POS.x, bz - HORIZON_HUB_POS.z) < 92) return false;
      if (bx >= 490 && bx <= 765 && bz >= 400 && bz <= 755) return false;
      if (Math.abs(bx - HORIZON_SPEED_TRAP.x) < 28 && bz >= 100 && bz <= 945) return false;
      if (
        Math.abs(bx - HORIZON_DRAG_POS.x) < 42 &&
        bz >= HORIZON_DRAG_POS.endZ - 35 &&
        bz <= HORIZON_DRAG_POS.startZ + 75
      ) {
        return false;
      }
      if (Math.hypot(bx - 245, bz - -105) < 130) return false;
      const lakeChk = horizonLakeMetrics(bx, bz);
      if (lakeChk.dist < lakeChk.shoreR + 18) return false;
      const balticChk = balticCoastMetrics(bx, bz);
      if (balticChk.seaWeight > 0.08 || balticChk.beachWeight > 0.32) return false;
      for (let i = 0; i < HORIZON_PARKING_ZONES.length; i++) {
        const p = HORIZON_PARKING_ZONES[i];
        if (Math.abs(bx - p.x) < p.w * 0.5 + 10 && Math.abs(bz - p.z) < p.d * 0.5 + 10) return false;
      }
      for (let i = 0; i < HORIZON_RAMPS.length; i++) {
        if (Math.hypot(bx - HORIZON_RAMPS[i].x, bz - HORIZON_RAMPS[i].z) < 28) return false;
      }
      for (let j = 0; j < TRACK_SAMPLES; j++) {
        if (Math.hypot(bx - samples[j].pos.x, bz - samples[j].pos.z) < def.roadHalfWidth + minRoadClearance) {
          return false;
        }
      }
      for (let rIdx = 0; rIdx < extraRoads.length; rIdx++) {
        const rd = extraRoads[rIdx];
        if (bx < rd.minX - 18 || bx > rd.maxX + 18 || bz < rd.minZ - 18 || bz > rd.maxZ + 18) continue;
        for (let j = 0; j < rd.points.length; j++) {
          if (Math.hypot(bx - rd.points[j].x, bz - rd.points[j].z) < rd.halfWidth + minRoadClearance) {
            return false;
          }
        }
      }
      return true;
    };

    // ==================== BLOKI MIESZKALNE (EDINBURGH & URBAN BLOCKS) ====================
    const blockSpecs: { x: number; z: number; w: number; h: number; d: number; rot: number; style: 'georgian' | 'block' }[] = [
      { x: -395, z: -535, w: 28, h: 17, d: 16, rot: 0, style: 'georgian' },
      { x: -315, z: -505, w: 24, h: 19, d: 15, rot: 0.08, style: 'georgian' },
      { x: -535, z: -415, w: 22, h: 18, d: 16, rot: 1.57, style: 'georgian' },
      { x: -395, z: -310, w: 28, h: 21, d: 16, rot: 0, style: 'block' },
      { x: -305, z: -295, w: 24, h: 24, d: 15, rot: 0, style: 'block' },
      { x: -545, z: -290, w: 26, h: 22, d: 15, rot: 0.12, style: 'block' },
      { x: -245, z: -465, w: 24, h: 20, d: 16, rot: 1.57, style: 'georgian' },
      { x: -245, z: -395, w: 24, h: 22, d: 16, rot: 1.57, style: 'block' },
      { x: -490, z: -615, w: 28, h: 20, d: 16, rot: 0, style: 'block' },
      { x: -380, z: -615, w: 26, h: 18, d: 16, rot: 0, style: 'georgian' },
      { x: -615, z: -460, w: 24, h: 23, d: 16, rot: 1.57, style: 'block' },
      { x: -615, z: -380, w: 24, h: 19, d: 16, rot: 1.57, style: 'georgian' },
      { x: -220, z: -135, w: 24, h: 20, d: 15, rot: 0, style: 'block' },
      { x: 105, z: 30, w: 24, h: 22, d: 15, rot: 1.57, style: 'block' },
    ];

    blockSpecs.forEach((bs) => {
      if (!isClearForBuilding(bs.x, bs.z, 13)) return;
      const by = freeRoamHeightAt(bs.x, bs.z);
      const bGrp = new THREE.Group();
      bGrp.position.set(bs.x, by, bs.z);
      bGrp.rotation.y = bs.rot;
      const bGeo = new THREE.BoxGeometry(bs.w, bs.h, bs.d);
      const rGeo = new THREE.BoxGeometry(bs.w + 0.8, 0.9, bs.d + 0.8);
      geometries.push(bGeo, rGeo);
      const body = new THREE.Mesh(bGeo, bs.style === 'georgian' ? georgianMat : blockMat);
      body.position.y = bs.h * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      const roof = new THREE.Mesh(rGeo, darkSlateMat);
      roof.position.y = bs.h + 0.45;
      bGrp.add(body, roof);
      group.add(bGrp);
    });

    // ==================== DOMY JEDNORODZINNE (SUBURBS, VILLAGES & LOCHSIDE) ====================
    const houseCoords: [number, number, number][] = [
      [-655, -245, 0.2],
      [-685, -210, 1.4],
      [-720, -255, 0.0],
      [-645, -145, 1.57],
      [-695, -105, 0.0],
      [-735, 65, 0.3],
      [-690, 145, 1.2],
      [-510, -205, 0.0],
      [-475, -175, 1.57],
      [-310, -185, 0.5],
      [-230, -205, 0.0],
      [-175, -355, 1.4],
      [-190, -435, 0.2],
      [-155, 95, 0.0],
      [-185, 175, 1.5],
      [-140, 265, 0.3],
      [95, -185, 0.8],
      [135, -335, 0.0],
      [215, -340, 0.0],
      [295, -335, 0.0],
      [415, -175, 1.2],
      [445, -95, 1.5],
      [-515, 290, 0.0],
      [-535, 365, 1.4],
      [-115, 595, 0.0],
      [195, 665, 0.4],
    ];
    const houseBodyGeo = new THREE.BoxGeometry(10.5, 5.2, 8.6);
    const houseRoofGeo = new THREE.ConeGeometry(7.9, 3.6, 4);
    const chimneyGeo = new THREE.BoxGeometry(1.1, 2.6, 1.1);
    geometries.push(houseBodyGeo, houseRoofGeo, chimneyGeo);

    houseCoords.forEach(([hx, hz, rot], hIdx) => {
      if (!isClearForBuilding(hx, hz, 9)) return;
      const hy = freeRoamHeightAt(hx, hz);
      const hGrp = new THREE.Group();
      hGrp.position.set(hx, hy, hz);
      hGrp.rotation.y = rot;
      const hBody = new THREE.Mesh(houseBodyGeo, cottageMat);
      hBody.position.y = 2.6;
      hBody.castShadow = true;
      hBody.receiveShadow = true;
      const hRoof = new THREE.Mesh(houseRoofGeo, hIdx % 3 === 0 ? tileRoofMat : darkSlateMat);
      hRoof.position.y = 7.0;
      hRoof.rotation.y = Math.PI / 4;
      hRoof.castShadow = true;
      const chim = new THREE.Mesh(chimneyGeo, blockMat);
      chim.position.set(2.8, 7.6, -1.6);
      hGrp.add(hBody, hRoof, chim);
      group.add(hGrp);
    });

    // Highland Stone Castle Keep overlooking the East Loch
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

    // Scottish Wind Turbines along far western ridge (animated rotating blades!)
    const turbPoleGeo = new THREE.CylinderGeometry(0.45, 0.95, 34, 8);
    const turbBladeGeo = new THREE.BoxGeometry(1.1, 14, 0.25);
    const turbMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
    geometries.push(turbPoleGeo, turbBladeGeo);
    materials.push(turbMat);
    [
      [-1460, -520],
      [-1520, -140],
      [-1490, 220],
      [-1420, 580],
    ].forEach(([wx, wz], idx) => {
      const tg = new THREE.Group();
      tg.position.set(wx, freeRoamHeightAt(wx, wz), wz);
      const pole = new THREE.Mesh(turbPoleGeo, turbMat);
      pole.position.y = 17;
      const hubRotor = new THREE.Group();
      hubRotor.position.set(0, 34, 1.1);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(turbBladeGeo, turbMat);
        const ang = (b / 3) * Math.PI * 2;
        blade.position.set(Math.sin(ang) * 7, Math.cos(ang) * 7, 0);
        blade.rotation.z = -ang;
        hubRotor.add(blade);
      }
      tg.add(pole, hubRotor);
      group.add(tg);
      spinAnimTargets.push({ obj: hubRotor, axis: 'z', speed: 0.85 + idx * 0.12 });
    });

    // ==================== 1. LONDON METROPOLIS (NE BIOME) ====================
    const lonBaseY = freeRoamHeightAt(HORIZON_LONDON_POS.x, HORIZON_LONDON_POS.z);
    const lonMatSlate = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.28 });
    const lonMatGlass = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.72,
    });
    const lonMatBrick = new THREE.MeshStandardMaterial({ color: 0x883a2e, roughness: 0.82 });
    const lonMatSandstone = new THREE.MeshStandardMaterial({ color: 0xc2aa82, roughness: 0.78 });
    const lonRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.25 });
    const lonClockMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfacc15,
      emissiveIntensity: 1.5,
    });
    const thamesWaterMat = new THREE.MeshStandardMaterial({
      color: 0x164e63,
      roughness: 0.14,
      metalness: 0.76,
    });
    materials.push(lonMatSlate, lonMatGlass, lonMatBrick, lonMatSandstone, lonRedMat, lonClockMat, thamesWaterMat);

    // River Thames & Urban Plaza Pavement
    const thamesGeo = new THREE.PlaneGeometry(1180, 74);
    thamesGeo.rotateX(-Math.PI / 2);
    const lonPlazaGeo = new THREE.PlaneGeometry(780, 440);
    lonPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(thamesGeo, lonPlazaGeo);

    const thamesWater = new THREE.Mesh(thamesGeo, thamesWaterMat);
    thamesWater.position.set(1550, -0.85, -1840);
    const lonPlaza = new THREE.Mesh(lonPlazaGeo, blockMat);
    lonPlaza.position.set(1550, lonBaseY + 0.022, -2180);
    lonPlaza.receiveShadow = true;
    group.add(thamesWater, lonPlaza);

    // Tower Bridge spanning River Thames at (1550, -1840)
    const tbGrp = new THREE.Group();
    tbGrp.position.set(1550, lonBaseY, -1840);
    const tbTowerGeo = new THREE.BoxGeometry(9.5, 44, 11);
    const tbSpireGeo = new THREE.ConeGeometry(6.8, 12, 4);
    const tbWalkwayGeo = new THREE.BoxGeometry(6.2, 3.2, 66);
    const tbSuspGeo = new THREE.BoxGeometry(1.4, 2.2, 92);
    geometries.push(tbTowerGeo, tbSpireGeo, tbWalkwayGeo, tbSuspGeo);
    [-26, 26].forEach((tz) => {
      [-11.5, 11.5].forEach((tx) => {
        const tw = new THREE.Mesh(tbTowerGeo, lonMatSandstone);
        tw.position.set(tx, 22, tz);
        tw.castShadow = true;
        const sp = new THREE.Mesh(tbSpireGeo, lonMatSlate);
        sp.position.set(tx, 50, tz);
        sp.rotation.y = Math.PI / 4;
        tbGrp.add(tw, sp);
      });
    });
    [-11.5, 11.5].forEach((tx) => {
      const walk = new THREE.Mesh(tbWalkwayGeo, cyanNeonMat);
      walk.position.set(tx, 34, 0);
      const rail = new THREE.Mesh(tbSuspGeo, lonMatGlass);
      rail.position.set(tx, 3.2, 0);
      tbGrp.add(walk, rail);
    });
    group.add(tbGrp);

    // Big Ben (Elizabeth Tower) & Palace of Westminster at (1465, -2060)
    const bbGrp = new THREE.Group();
    bbGrp.position.set(1465, lonBaseY, -2060);
    const bbShaftGeo = new THREE.BoxGeometry(11, 56, 11);
    const bbClockGeo = new THREE.CylinderGeometry(3.8, 3.8, 11.6, 16);
    const bbBelfryGeo = new THREE.BoxGeometry(9.5, 12, 9.5);
    const bbSpireGeo = new THREE.ConeGeometry(6.8, 22, 4);
    const palGeo = new THREE.BoxGeometry(58, 18, 20);
    geometries.push(bbShaftGeo, bbClockGeo, bbBelfryGeo, bbSpireGeo, palGeo);
    const bbShaft = new THREE.Mesh(bbShaftGeo, lonMatSandstone);
    bbShaft.position.y = 28;
    bbShaft.castShadow = true;
    const bbClockX = new THREE.Mesh(bbClockGeo, lonClockMat);
    bbClockX.rotation.z = Math.PI / 2;
    bbClockX.position.y = 48;
    const bbClockZ = new THREE.Mesh(bbClockGeo, lonClockMat);
    bbClockZ.rotation.x = Math.PI / 2;
    bbClockZ.position.y = 48;
    const bbBelfry = new THREE.Mesh(bbBelfryGeo, lonMatSandstone);
    bbBelfry.position.y = 61;
    const bbSpire = new THREE.Mesh(bbSpireGeo, lonMatSlate);
    bbSpire.position.y = 78;
    bbSpire.rotation.y = Math.PI / 4;
    const palace = new THREE.Mesh(palGeo, lonMatSandstone);
    palace.position.set(-34, 9, 4);
    palace.castShadow = true;
    bbGrp.add(bbShaft, bbClockX, bbClockZ, bbBelfry, bbSpire, palace);
    group.add(bbGrp);

    // The Shard Glass Skyscraper (1735, -2025)
    const shardGrp = new THREE.Group();
    shardGrp.position.set(1735, lonBaseY, -2025);
    const shardGeo = new THREE.ConeGeometry(22, 168, 4);
    geometries.push(shardGeo);
    const shardMesh = new THREE.Mesh(shardGeo, lonMatGlass);
    shardMesh.position.y = 84;
    shardMesh.rotation.y = Math.PI / 4;
    shardMesh.castShadow = true;
    shardGrp.add(shardMesh);
    group.add(shardGrp);

    // Animated London Eye Ferris Wheel (1325, -1935)
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(1325, lonBaseY, -1935);
    const eyeStandGeo = new THREE.CylinderGeometry(1.1, 1.8, 52, 8);
    const eyeRimGeo = new THREE.TorusGeometry(36, 1.35, 10, 42);
    const eyeSpokeGeo = new THREE.CylinderGeometry(0.32, 0.32, 72, 6);
    const eyePodGeo = new THREE.SphereGeometry(2.3, 10, 8);
    geometries.push(eyeStandGeo, eyeRimGeo, eyeSpokeGeo, eyePodGeo);
    [-6, 6].forEach((sz) => {
      const leg = new THREE.Mesh(eyeStandGeo, stageMat);
      leg.position.set(0, 23, sz);
      leg.rotation.x = sz < 0 ? 0.25 : -0.25;
      eyeGrp.add(leg);
    });
    const eyeWheel = new THREE.Group();
    eyeWheel.position.set(0, 46, 0);
    const eyeRim = new THREE.Mesh(eyeRimGeo, stageMat);
    eyeWheel.add(eyeRim);
    for (let s = 0; s < 12; s++) {
      const ang = (s / 12) * Math.PI * 2;
      if (s < 6) {
        const spoke = new THREE.Mesh(eyeSpokeGeo, stageMat);
        spoke.rotation.z = ang;
        eyeWheel.add(spoke);
      }
      const pod = new THREE.Mesh(eyePodGeo, lonMatGlass);
      pod.position.set(Math.cos(ang) * 36.5, Math.sin(ang) * 36.5, 0);
      eyeWheel.add(pod);
    }
    eyeGrp.add(eyeWheel);
    group.add(eyeGrp);
    spinAnimTargets.push({ obj: eyeWheel, axis: 'z', speed: 0.18 });

    // London Skyscrapers & City Blocks + Red Double-Decker Buses & Telephone Boxes
    const lonFacadeTex = createBuildingFacadeTexture(maxAnisotropy);
    textures.push(lonFacadeTex);
    const lonTowerMat = new THREE.MeshStandardMaterial({
      map: lonFacadeTex,
      emissiveMap: lonFacadeTex,
      emissive: new THREE.Color(0xfef08a),
      emissiveIntensity: 0.42,
      roughness: 0.48,
      metalness: 0.35,
    });
    materials.push(lonTowerMat);

    const lonBuildings: [number, number, number, number, number, 'tower' | 'brick' | 'georgian'][] = [
      [1650, -2300, 34, 92, 30, 'tower'],
      [1765, -2295, 30, 118, 28, 'tower'],
      [1425, -2295, 32, 82, 28, 'tower'],
      [1315, -2295, 28, 68, 28, 'tower'],
      [1640, -2035, 36, 48, 26, 'brick'],
      [1370, -2385, 38, 26, 22, 'georgian'],
      [1495, -2385, 36, 24, 22, 'brick'],
      [1625, -2385, 36, 28, 22, 'georgian'],
      [1765, -2385, 34, 30, 22, 'brick'],
      [1155, -2265, 30, 36, 24, 'brick'],
      [1155, -2065, 30, 32, 24, 'georgian'],
      [1955, -2265, 32, 64, 28, 'tower'],
      [1960, -2060, 34, 54, 28, 'tower'],
    ];
    lonBuildings.forEach(([bx, bz, w, h, d, style]) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      geometries.push(geo);
      const mat = style === 'tower' ? lonTowerMat : style === 'brick' ? lonMatBrick : georgianMat;
      const m = new THREE.Mesh(geo, mat);
      m.position.set(bx, freeRoamHeightAt(bx, bz) + h * 0.5, bz);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    // London Red Double-Decker Buses & Red Phone Boxes along Westminster/Piccadilly
    const busBodyGeo = new THREE.BoxGeometry(2.6, 4.3, 9.8);
    const phoneBoxGeo = new THREE.BoxGeometry(1.1, 2.6, 1.1);
    geometries.push(busBodyGeo, phoneBoxGeo);
    [
      [1495, -2142, Math.PI / 2],
      [1618, -2158, -Math.PI / 2],
      [1542, -2245, 0],
    ].forEach(([bx, bz, ry]) => {
      const bus = new THREE.Mesh(busBodyGeo, lonRedMat);
      bus.position.set(bx, freeRoamHeightAt(bx, bz) + 2.15, bz);
      bus.rotation.y = ry;
      bus.castShadow = true;
      group.add(bus);
    });
    [
      [1485, -2120],
      [1520, -2120],
      [1585, -2120],
      [1640, -2120],
    ].forEach(([px, pz]) => {
      const pb = new THREE.Mesh(phoneBoxGeo, lonRedMat);
      pb.position.set(px, freeRoamHeightAt(px, pz) + 1.3, pz);
      group.add(pb);
    });

    // ==================== 2. DESERT BIOME & SANDY SHORES (SW BIOME) ====================
    const ssBaseY = freeRoamHeightAt(HORIZON_SANDY_SHORES_POS.x, HORIZON_SANDY_SHORES_POS.z);
    const adobeMat = new THREE.MeshStandardMaterial({ color: 0xd6b489, roughness: 0.9 });
    const rustMetalMat = new THREE.MeshStandardMaterial({ color: 0x8a5136, roughness: 0.72, metalness: 0.35 });
    const ronOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    });
    const desertRockMat = new THREE.MeshStandardMaterial({
      color: 0xb65d38,
      roughness: 0.92,
      flatShading: true,
    });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x3b7a3d, roughness: 0.85 });
    materials.push(adobeMat, rustMetalMat, ronOrangeMat, desertRockMat, cactusMat);

    // Desert Airstrip Runway & Hangar at HORIZON_AIRSTRIP_POS (-2620, 1480)
    const airBaseY = freeRoamHeightAt(HORIZON_AIRSTRIP_POS.x, HORIZON_AIRSTRIP_POS.z);
    const runwayGeo = new THREE.PlaneGeometry(420, 38);
    runwayGeo.rotateX(-Math.PI / 2);
    const hangarGeo = new THREE.CylinderGeometry(18, 18, 42, 12, 1, false, 0, Math.PI);
    hangarGeo.rotateZ(Math.PI / 2);
    geometries.push(runwayGeo, hangarGeo);
    const runway = new THREE.Mesh(runwayGeo, horizonRoadMat);
    runway.position.set(HORIZON_AIRSTRIP_POS.x, airBaseY + 0.04, HORIZON_AIRSTRIP_POS.z);
    runway.receiveShadow = true;
    const hangar = new THREE.Mesh(hangarGeo, rustMetalMat);
    hangar.position.set(HORIZON_AIRSTRIP_POS.x - 165, airBaseY, HORIZON_AIRSTRIP_POS.z - 42);
    hangar.castShadow = true;
    group.add(runway, hangar);

    // Sandy Shores Town Buildings: RON/X-Oil Gas Station, Desert Motel, Diner, Water Tower, Trailers & Adobe Houses
    const gasStationGrp = new THREE.Group();
    gasStationGrp.position.set(-2075, ssBaseY, 965);
    const canopyGeo = new THREE.BoxGeometry(24, 1.4, 14);
    const gsShopGeo = new THREE.BoxGeometry(16, 5.2, 10);
    const gsPumpGeo = new THREE.BoxGeometry(1.1, 2.2, 0.8);
    geometries.push(canopyGeo, gsShopGeo, gsPumpGeo);
    const gsCanopy = new THREE.Mesh(canopyGeo, ronOrangeMat);
    gsCanopy.position.set(0, 6.2, 0);
    const gsShop = new THREE.Mesh(gsShopGeo, adobeMat);
    gsShop.position.set(0, 2.6, -12);
    gsShop.castShadow = true;
    gasStationGrp.add(gsCanopy, gsShop);
    [-6, 0, 6].forEach((px) => {
      const pump = new THREE.Mesh(gsPumpGeo, ronOrangeMat);
      pump.position.set(px, 1.1, 0);
      gasStationGrp.add(pump);
    });
    group.add(gasStationGrp);

    // Sandy Shores Motel & Diner + Water Tower
    const motelGeo = new THREE.BoxGeometry(36, 7.2, 12);
    const motelWingGeo = new THREE.BoxGeometry(12, 7.2, 24);
    const waterTankGeo = new THREE.CylinderGeometry(5.5, 5.5, 7.5, 12);
    const waterLegGeo = new THREE.CylinderGeometry(0.45, 0.55, 19, 6);
    const trailerGeo = new THREE.BoxGeometry(14, 3.6, 4.6);
    geometries.push(motelGeo, motelWingGeo, waterTankGeo, waterLegGeo, trailerGeo);

    const motel = new THREE.Mesh(motelGeo, adobeMat);
    motel.position.set(-2240, ssBaseY + 3.6, 975);
    motel.castShadow = true;
    const motelWing = new THREE.Mesh(motelWingGeo, adobeMat);
    motelWing.position.set(-2252, ssBaseY + 3.6, 992);
    const motelNeon = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 0.5), pinkNeonMat);
    geometries.push(motelNeon.geometry);
    motelNeon.position.set(-2240, ssBaseY + 8.2, 981);
    group.add(motel, motelWing, motelNeon);

    const wtGrp = new THREE.Group();
    wtGrp.position.set(-2150, ssBaseY, 1145);
    const wtTank = new THREE.Mesh(waterTankGeo, rustMetalMat);
    wtTank.position.y = 20;
    wtGrp.add(wtTank);
    [
      [-3.5, -3.5],
      [3.5, -3.5],
      [-3.5, 3.5],
      [3.5, 3.5],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(waterLegGeo, stageMat);
      leg.position.set(lx, 9.5, lz);
      wtGrp.add(leg);
    });
    group.add(wtGrp);

    // Sandy Shores Trailers, Outposts & Desert Solar Array Buildings
    const desertBuildings: [number, number, number, 'trailer' | 'adobe' | 'outpost'][] = [
      [-2215, 1085, 0.1, 'trailer'],
      [-2185, 1125, -0.2, 'trailer'],
      [-2120, 1020, 1.57, 'adobe'],
      [-2065, 1140, 0.4, 'trailer'],
      [-2285, 1120, 0, 'adobe'],
      [-1960, 1070, 0.25, 'adobe'],
      [-2410, 1280, 0.6, 'outpost'],
      [-2590, 920, -0.35, 'outpost'],
      [-2820, 1520, 0.2, 'trailer'],
      [-1910, 740, 1.1, 'outpost'],
      [-2390, 620, 0.4, 'adobe'],
    ];
    const outpostGeo = new THREE.BoxGeometry(16, 6.4, 14);
    geometries.push(outpostGeo);
    desertBuildings.forEach(([bx, bz, rot, kind]) => {
      const by = freeRoamHeightAt(bx, bz);
      const mesh = new THREE.Mesh(
        kind === 'trailer' ? trailerGeo : kind === 'outpost' ? outpostGeo : houseBodyGeo,
        kind === 'trailer' ? blockMat : kind === 'outpost' ? rustMetalMat : adobeMat
      );
      const hh = kind === 'trailer' ? 1.8 : kind === 'outpost' ? 3.2 : 2.6;
      mesh.position.set(bx, by + hh, bz);
      mesh.rotation.y = rot;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });

    // Red Rock Canyon Arches & Desert Boulders + Instanced Cacti
    const archPillarGeo = new THREE.BoxGeometry(7, 22, 7);
    const archSpanGeo = new THREE.BoxGeometry(28, 6.5, 7.5);
    geometries.push(archPillarGeo, archSpanGeo);
    [
      [-2760, 720, 0.4],
      [-2450, 1680, -0.5],
      [-1820, 1420, 0.85],
    ].forEach(([ax, az, rot]) => {
      const arch = new THREE.Group();
      arch.position.set(ax, freeRoamHeightAt(ax, az), az);
      arch.rotation.y = rot;
      const pL = new THREE.Mesh(archPillarGeo, desertRockMat);
      pL.position.set(-10.5, 11, 0);
      const pR = new THREE.Mesh(archPillarGeo, desertRockMat);
      pR.position.set(10.5, 11, 0);
      const sp = new THREE.Mesh(archSpanGeo, desertRockMat);
      sp.position.set(0, 21.5, 0);
      arch.add(pL, pR, sp);
      group.add(arch);
    });

    // Instanced Saguaro Cacti across Desert
    const cactiCoords: { x: number; y: number; z: number; s: number }[] = [];
    for (let i = 0; i < 320; i++) {
      const cx = -3650 + Math.random() * 2250;
      const cz = -200 + Math.random() * 2550;
      if (freeRoamBiomeAt(cx, cz) !== 'desert') continue;
      if (!isClearForBuilding(cx, cz, 8.5)) continue;
      if (Math.hypot(cx - HORIZON_SANDY_SHORES_POS.x, cz - HORIZON_SANDY_SHORES_POS.z) < 190) continue;
      if (Math.abs(cx - HORIZON_AIRSTRIP_POS.x) < 230 && Math.abs(cz - HORIZON_AIRSTRIP_POS.z) < 60) continue;
      cactiCoords.push({ x: cx, y: freeRoamHeightAt(cx, cz), z: cz, s: 0.8 + Math.random() * 0.9 });
    }
    if (cactiCoords.length > 0) {
      const cacTrunkGeo = new THREE.CylinderGeometry(0.32, 0.38, 4.4, 7);
      const cacArmGeo = new THREE.CylinderGeometry(0.2, 0.24, 1.8, 6);
      geometries.push(cacTrunkGeo, cacArmGeo);
      const cacTrunks = new THREE.InstancedMesh(cacTrunkGeo, cactusMat, cactiCoords.length);
      const cacArms = new THREE.InstancedMesh(cacArmGeo, cactusMat, cactiCoords.length);
      cactiCoords.forEach((c, idx) => {
        dummy.rotation.set(0, idx * 0.9, 0);
        dummy.scale.setScalar(c.s);
        dummy.position.set(c.x, c.y + 2.2 * c.s, c.z);
        dummy.updateMatrix();
        cacTrunks.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(c.x + 0.55 * c.s, c.y + 2.8 * c.s, c.z);
        dummy.rotation.set(0, idx * 0.9, -0.55);
        dummy.updateMatrix();
        cacArms.setMatrixAt(idx, dummy.matrix);
      });
      cacTrunks.computeBoundingSphere();
      cacArms.computeBoundingSphere();
      group.add(cacTrunks, cacArms);
    }

    // ==================== 3. JUNGLE BIOME & DZBENIN (SE BIOME) ====================
    const dzBaseY = freeRoamHeightAt(HORIZON_DZBENIN_POS.x, HORIZON_DZBENIN_POS.z);
    const jungleWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 });
    const thatchMat = new THREE.MeshStandardMaterial({ color: 0xb6954e, roughness: 0.95 });
    const templeStoneMat = new THREE.MeshStandardMaterial({ color: 0x6f7363, roughness: 0.9, flatShading: true });
    const lagoonMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      roughness: 0.12,
      metalness: 0.72,
    });
    materials.push(jungleWoodMat, thatchMat, templeStoneMat, lagoonMat);

    // Tropical Lagoon Water at (2660, 1620)
    const lagoonGeo = new THREE.CircleGeometry(130, 44);
    lagoonGeo.rotateX(-Math.PI / 2);
    geometries.push(lagoonGeo);
    const lagoonMesh = new THREE.Mesh(lagoonGeo, lagoonMat);
    lagoonMesh.position.set(2660, -0.85, 1620);
    group.add(lagoonMesh);

    // Ancient Stepped Jungle Pyramid Temple near Dzbenin (2385, 1140)
    const templeGrp = new THREE.Group();
    templeGrp.position.set(2385, freeRoamHeightAt(2385, 1140), 1140);
    [
      [42, 4.5, 42, 2.25],
      [32, 4.5, 32, 6.75],
      [22, 4.5, 22, 11.25],
      [12, 4.5, 12, 15.75],
      [7, 4.2, 7, 20.1],
    ].forEach(([tw, th, td, ty]) => {
      const tGeo = new THREE.BoxGeometry(tw, th, td);
      geometries.push(tGeo);
      const tMesh = new THREE.Mesh(tGeo, templeStoneMat);
      tMesh.position.y = ty;
      tMesh.castShadow = true;
      tMesh.receiveShadow = true;
      templeGrp.add(tMesh);
    });
    group.add(templeGrp);

    // Dzbenin Jungle Village Settlement (Stilt Houses, Market Plaza, Torches)
    const dzHutCoords: [number, number, number][] = [
      [2205, 1305, 0.2],
      [2295, 1295, -0.4],
      [2315, 1410, 1.5],
      [2190, 1435, 0.6],
      [2130, 1345, -0.3],
      [2465, 1390, 0.8],
      [2515, 1485, 0.1],
      [2345, 1535, 1.2],
      [2085, 1510, -0.5],
      [2250, 1235, 0],
    ];
    const stiltGeo = new THREE.CylinderGeometry(0.24, 0.28, 3.2, 6);
    const hutBodyGeo = new THREE.BoxGeometry(9.2, 4.2, 7.6);
    const hutRoofGeo = new THREE.ConeGeometry(7.6, 4.4, 4);
    const torchFlameGeo = new THREE.SphereGeometry(0.45, 8, 6);
    geometries.push(stiltGeo, hutBodyGeo, hutRoofGeo, torchFlameGeo);

    dzHutCoords.forEach(([hx, hz, rot]) => {
      const hy = freeRoamHeightAt(hx, hz);
      const hGrp = new THREE.Group();
      hGrp.position.set(hx, hy, hz);
      hGrp.rotation.y = rot;
      const body = new THREE.Mesh(hutBodyGeo, jungleWoodMat);
      body.position.y = 3.4;
      body.castShadow = true;
      const roof = new THREE.Mesh(hutRoofGeo, thatchMat);
      roof.position.y = 7.4;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const post = new THREE.Mesh(stiltGeo, jungleWoodMat);
      post.position.set(0, 1.2, 0);
      const lantern = new THREE.Mesh(torchFlameGeo, goldNeonMat);
      lantern.position.set(0, 3.2, 4.1);
      hGrp.add(body, roof, post, lantern);
      group.add(hGrp);
    });

    // Dzbenin Bamboo Welcome Archway
    const dzArchGrp = new THREE.Group();
    dzArchGrp.position.set(HORIZON_DZBENIN_POS.x, dzBaseY, HORIZON_DZBENIN_POS.z);
    const dzPillarGeo = new THREE.CylinderGeometry(0.45, 0.55, 8.2, 8);
    const dzSignGeo = new THREE.BoxGeometry(19, 1.8, 0.8);
    geometries.push(dzPillarGeo, dzSignGeo);
    [-9, 9].forEach((px) => {
      const p = new THREE.Mesh(dzPillarGeo, jungleWoodMat);
      p.position.set(px, 4.1, 0);
      dzArchGrp.add(p);
    });
    const dzSign = new THREE.Mesh(dzSignGeo, goldNeonMat);
    dzSign.position.set(0, 7.8, 0);
    dzArchGrp.add(dzSign);
    group.add(dzArchGrp);

    // Instanced Jungle Palms & Dense Rainforest Canopy Trees
    const palmSpots: { x: number; y: number; z: number; s: number }[] = [];
    const jungleCanopySpots: { x: number; y: number; z: number; s: number; tint: THREE.Color }[] = [];
    for (let i = 0; i < 1200; i++) {
      const rx = 1200 + Math.random() * 3400;
      const rz = -1400 + Math.random() * 4400;
      if (freeRoamBiomeAt(rx, rz) !== 'jungle') continue;
      if (!isClearForBuilding(rx, rz, 8.2)) continue;
      if (Math.hypot(rx - HORIZON_DZBENIN_POS.x, rz - HORIZON_DZBENIN_POS.z) < 120) continue;
      const ry = freeRoamHeightAt(rx, rz);
      if (ry < -0.25) continue;
      if (i % 3 === 0) {
        palmSpots.push({ x: rx, y: ry, z: rz, s: 0.9 + Math.random() * 0.9 });
      } else {
        const shade = 0.72 + Math.random() * 0.42;
        jungleCanopySpots.push({
          x: rx,
          y: ry,
          z: rz,
          s: 1.0 + Math.random() * 1.15,
          tint: new THREE.Color(0.11 * shade, 0.44 * shade, 0.16 * shade),
        });
      }
    }

    if (palmSpots.length > 0) {
      const pTrunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 9.5, 6);
      const pCrownGeo = new THREE.ConeGeometry(4.2, 2.6, 6);
      const pCrownMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85 });
      geometries.push(pTrunkGeo, pCrownGeo);
      materials.push(pCrownMat);
      const pTrunks = new THREE.InstancedMesh(pTrunkGeo, jungleWoodMat, palmSpots.length);
      const pCrowns = new THREE.InstancedMesh(pCrownGeo, pCrownMat, palmSpots.length);
      palmSpots.forEach((p, idx) => {
        dummy.rotation.set((Math.random() - 0.5) * 0.18, Math.random() * Math.PI, (Math.random() - 0.5) * 0.18);
        dummy.scale.setScalar(p.s);
        dummy.position.set(p.x, p.y + 4.7 * p.s, p.z);
        dummy.updateMatrix();
        pTrunks.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(p.x, p.y + 9.2 * p.s, p.z);
        dummy.updateMatrix();
        pCrowns.setMatrixAt(idx, dummy.matrix);
        colliders?.registerCircle(p.x, p.z, 0.52 * p.s, p.y, p.y + 10 * p.s);
      });
      pTrunks.computeBoundingSphere();
      pCrowns.computeBoundingSphere();
      group.add(pTrunks, pCrowns);
    }

    if (jungleCanopySpots.length > 0) {
      const jTrunkGeo = new THREE.CylinderGeometry(0.45, 0.65, 7.5, 6);
      const jCanopyGeo = new THREE.DodecahedronGeometry(4.6, 1);
      const jCanopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true });
      geometries.push(jTrunkGeo, jCanopyGeo);
      materials.push(jCanopyMat);
      const jTrunks = new THREE.InstancedMesh(jTrunkGeo, jungleWoodMat, jungleCanopySpots.length);
      const jCanopies = new THREE.InstancedMesh(jCanopyGeo, jCanopyMat, jungleCanopySpots.length);
      jungleCanopySpots.forEach((jc, idx) => {
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.scale.setScalar(jc.s);
        dummy.position.set(jc.x, jc.y + 3.75 * jc.s, jc.z);
        dummy.updateMatrix();
        jTrunks.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(jc.x, jc.y + 8.6 * jc.s, jc.z);
        dummy.scale.set(jc.s * 1.15, jc.s * 0.78, jc.s * 1.15);
        dummy.updateMatrix();
        jCanopies.setMatrixAt(idx, dummy.matrix);
        jCanopies.setColorAt(idx, jc.tint);
        colliders?.registerCircle(jc.x, jc.z, 0.75 * jc.s, jc.y, jc.y + 10 * jc.s);
      });
      jCanopies.castShadow = true;
      jTrunks.computeBoundingSphere();
      jCanopies.computeBoundingSphere();
      group.add(jTrunks, jCanopies);
    }

    // ==================== 4. MEGA VOLCANO ("WULKAN KALDERA") NW BIOME ====================
    const magmaMat = new THREE.MeshStandardMaterial({
      color: 0xff4500,
      emissive: 0xff5500,
      emissiveIntensity: 2.55,
      roughness: 0.35,
    });
    const basaltRockMat = new THREE.MeshStandardMaterial({
      color: 0x312b29,
      roughness: 0.94,
      flatShading: true,
    });
    const volcanicAshMat = new THREE.MeshStandardMaterial({
      color: 0x4b4644,
      transparent: true,
      opacity: 0.56,
      roughness: 0.98,
    });
    materials.push(magmaMat, basaltRockMat, volcanicAshMat);

    // Colossal Molten Lava Lake inside Caldera Crater
    const lavaGeo = new THREE.CircleGeometry(245, 48);
    lavaGeo.rotateX(-Math.PI / 2);
    geometries.push(lavaGeo);
    const craterFloorY = freeRoamHeightAt(HORIZON_VOLCANO_POS.x, HORIZON_VOLCANO_POS.z);
    const lavaPool = new THREE.Mesh(lavaGeo, magmaMat);
    lavaPool.position.set(HORIZON_VOLCANO_POS.x, craterFloorY + 12, HORIZON_VOLCANO_POS.z);
    group.add(lavaPool);

    // Glowing Lava Magma Streams cascading down the Mega Volcano ridges
    [0.25, 1.55, 2.85, 4.15, 5.4].forEach((baseAng) => {
      const flowSamples: TrackSample[] = [];
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const r = 285 + u * 840;
        const a = baseAng + Math.sin(u * Math.PI * 2.2) * 0.14;
        const fx = HORIZON_VOLCANO_POS.x + Math.cos(a) * r;
        const fz = HORIZON_VOLCANO_POS.z + Math.sin(a) * r;
        const fy = freeRoamHeightAt(fx, fz);
        flowSamples.push({
          t: u,
          pos: new THREE.Vector3(fx, fy, fz),
          tangent: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)),
          normal: new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)),
        });
      }
      for (let i = 0; i < flowSamples.length; i++) {
        const prev = flowSamples[Math.max(0, i - 1)].pos;
        const next = flowSamples[Math.min(flowSamples.length - 1, i + 1)].pos;
        flowSamples[i].tangent.subVectors(next, prev).normalize();
        const fFlat = new THREE.Vector3(flowSamples[i].tangent.x, 0, flowSamples[i].tangent.z).normalize();
        flowSamples[i].normal.crossVectors(up, fFlat).normalize();
      }
      const streamMesh = buildRibbonMesh(flowSamples, 0, 9.5, 0.55, 16, magmaMat, false);
      geometries.push(streamMesh.geometry);
      group.add(streamMesh);
    });

    // Towering Volcanic Basalt Spires around Crater Rim
    const spireGeo = new THREE.ConeGeometry(13.5, 38, 6);
    geometries.push(spireGeo);
    const volcSpires = new THREE.InstancedMesh(spireGeo, basaltRockMat, 30);
    for (let s = 0; s < 30; s++) {
      const ang = (s / 30) * Math.PI * 2;
      const rad = 308 + (s % 3) * 18;
      const vx = HORIZON_VOLCANO_POS.x + Math.cos(ang) * rad;
      const vz = HORIZON_VOLCANO_POS.z + Math.sin(ang) * rad;
      const vy = freeRoamHeightAt(vx, vz);
      const scXZ = 0.85 + (s % 3) * 0.35;
      const scY = 0.75 + (s % 4) * 0.28;
      dummy.position.set(vx, vy + 12 * scY, vz);
      dummy.rotation.set(0, s * 0.7, (s % 2 === 0 ? 1 : -1) * 0.14);
      dummy.scale.set(scXZ, scY, scXZ);
      dummy.updateMatrix();
      volcSpires.setMatrixAt(s, dummy.matrix);
      colliders?.registerCircle(vx, vz, 11 * scXZ, vy - 5, vy + 38 * scY);
    }
    volcSpires.computeBoundingSphere();
    group.add(volcSpires);

    // Colossal Rising Volcanic Ash & Ember Plume Clouds above Caldera
    const ashPuffGeo = new THREE.DodecahedronGeometry(38, 1);
    geometries.push(ashPuffGeo);
    for (let p = 0; p < 16; p++) {
      const ash = new THREE.Mesh(ashPuffGeo, volcanicAshMat);
      const startY = 195 + (p / 16) * 320;
      ash.position.set(
        HORIZON_VOLCANO_POS.x + (Math.random() - 0.5) * 140,
        startY,
        HORIZON_VOLCANO_POS.z + (Math.random() - 0.5) * 140
      );
      ash.scale.set(1.3 + Math.random() * 1.1, 0.75 + Math.random() * 0.5, 1.3 + Math.random() * 1.1);
      group.add(ash);
      ashDriftTargets.push({
        mesh: ash,
        baseY: 185,
        maxY: 540,
        speed: 18 + (p % 4) * 4.5,
        phase: p * 0.85,
      });
    }

    // ==================== 5. RED ROCK CANYON ("KANION") SW-SOUTH ====================
    const canyonPillarGeo = new THREE.DodecahedronGeometry(9.5, 0);
    geometries.push(canyonPillarGeo);
    const canyonRocks = new THREE.InstancedMesh(canyonPillarGeo, desertRockMat, 34);
    for (let c = 0; c < 34; c++) {
      const t = 0.08 + (c / 34) * 0.84;
      const side = c % 2 === 0 ? 1 : -1;
      const cx = -1920 + 980 * t + side * (22 + (c % 3) * 10);
      const cz = 1800 + 270 * t + Math.sin(t * Math.PI * 2) * 38 + side * (56 + (c % 4) * 14);
      dummy.position.set(cx, freeRoamHeightAt(cx, cz) + 8, cz);
      dummy.rotation.set(0, c * 0.8, 0);
      dummy.scale.set(1.1 + (c % 3) * 0.4, 1.8 + (c % 2) * 0.9, 1.1 + (c % 2) * 0.5);
      dummy.updateMatrix();
      canyonRocks.setMatrixAt(c, dummy.matrix);
    }
    canyonRocks.computeBoundingSphere();
    group.add(canyonRocks);

    // Canyon Natural Stone Arches straddling the Canyon Trail
    [
      [-1690, 1892, 1.32],
      [-1360, 1945, 1.28],
    ].forEach(([ax, az, rot]) => {
      const arch = new THREE.Group();
      arch.position.set(ax, freeRoamHeightAt(ax, az), az);
      arch.rotation.y = rot;
      const pL = new THREE.Mesh(archPillarGeo, desertRockMat);
      pL.position.set(-14.5, 11, 0);
      const pR = new THREE.Mesh(archPillarGeo, desertRockMat);
      pR.position.set(14.5, 11, 0);
      const sp = new THREE.Mesh(archSpanGeo, desertRockMat);
      sp.scale.set(1.25, 1, 1);
      sp.position.set(0, 22, 0);
      arch.add(pL, pR, sp);
      group.add(arch);
    });

    // ==================== 6. AREQUIPA "BIAŁE MIASTO" (ANDES SOUTH) ====================
    const arBaseY = freeRoamHeightAt(HORIZON_AREQUIPA_POS.x, HORIZON_AREQUIPA_POS.z);
    const sillarWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf2ece1, roughness: 0.78 });
    const sillarWarmMat = new THREE.MeshStandardMaterial({ color: 0xe4dac8, roughness: 0.82 });
    const copperDomeMat = new THREE.MeshStandardMaterial({ color: 0x3b6e6c, roughness: 0.45, metalness: 0.3 });
    materials.push(sillarWhiteMat, sillarWarmMat, copperDomeMat);

    // Plaza de Armas Cobblestone Square
    const arPlazaGeo = new THREE.PlaneGeometry(290, 290);
    arPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(arPlazaGeo);
    const arPlaza = new THREE.Mesh(arPlazaGeo, cobbleMat);
    arPlaza.position.set(HORIZON_AREQUIPA_POS.x, arBaseY + 0.036, HORIZON_AREQUIPA_POS.z);
    arPlaza.receiveShadow = true;
    group.add(arPlaza);

    // Central Plaza Fountain
    const fountBaseGeo = new THREE.CylinderGeometry(8.5, 9.5, 1.4, 16);
    const fountTierGeo = new THREE.CylinderGeometry(3.2, 4.2, 4.2, 12);
    geometries.push(fountBaseGeo, fountTierGeo);
    const fountBase = new THREE.Mesh(fountBaseGeo, sillarWhiteMat);
    fountBase.position.set(HORIZON_AREQUIPA_POS.x, arBaseY + 0.7, HORIZON_AREQUIPA_POS.z);
    const fountTier = new THREE.Mesh(fountTierGeo, sillarWarmMat);
    fountTier.position.set(HORIZON_AREQUIPA_POS.x, arBaseY + 2.8, HORIZON_AREQUIPA_POS.z);
    group.add(fountBase, fountTier);

    // Cathedral Basilica of Arequipa (White Sillar Twin Belltowers & Domed Nave)
    const cathGrp = new THREE.Group();
    cathGrp.position.set(HORIZON_AREQUIPA_POS.x, arBaseY, HORIZON_AREQUIPA_POS.z - 64);
    const cathBodyGeo = new THREE.BoxGeometry(58, 13.5, 18);
    const cathTowerGeo = new THREE.BoxGeometry(8.5, 29, 8.5);
    const cathSpireGeo = new THREE.ConeGeometry(5.6, 13, 8);
    const cathDomeGeo = new THREE.SphereGeometry(6.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    geometries.push(cathBodyGeo, cathTowerGeo, cathSpireGeo, cathDomeGeo);
    const cathBody = new THREE.Mesh(cathBodyGeo, sillarWhiteMat);
    cathBody.position.set(0, 6.75, 0);
    cathBody.castShadow = true;
    const cathDome = new THREE.Mesh(cathDomeGeo, copperDomeMat);
    cathDome.position.set(0, 13.5, 0);
    cathGrp.add(cathBody, cathDome);
    [-23, 23].forEach((tx) => {
      const tw = new THREE.Mesh(cathTowerGeo, sillarWhiteMat);
      tw.position.set(tx, 14.5, 2.5);
      tw.castShadow = true;
      const sp = new THREE.Mesh(cathSpireGeo, sillarWarmMat);
      sp.position.set(tx, 35.5, 2.5);
      cathGrp.add(tw, sp);
    });
    group.add(cathGrp);

    // Colonial White Sillar Townhouses & Arched Portales surrounding Plaza de Armas
    const portalBlockGeo = new THREE.BoxGeometry(36, 10.5, 14);
    const sillarHouseGeo = new THREE.BoxGeometry(16, 8.2, 13);
    const sillarRoofGeo = new THREE.BoxGeometry(16.6, 1.0, 13.6);
    geometries.push(portalBlockGeo, sillarHouseGeo, sillarRoofGeo);
    [
      [HORIZON_AREQUIPA_POS.x - 66, HORIZON_AREQUIPA_POS.z, Math.PI / 2],
      [HORIZON_AREQUIPA_POS.x + 66, HORIZON_AREQUIPA_POS.z, Math.PI / 2],
      [HORIZON_AREQUIPA_POS.x - 36, HORIZON_AREQUIPA_POS.z + 52, 0],
      [HORIZON_AREQUIPA_POS.x + 36, HORIZON_AREQUIPA_POS.z + 52, 0],
    ].forEach(([px, pz, rot]) => {
      const portal = new THREE.Mesh(portalBlockGeo, sillarWhiteMat);
      portal.position.set(px, arBaseY + 5.25, pz);
      portal.rotation.y = rot;
      portal.castShadow = true;
      group.add(portal);
    });
    [
      [310, 2120, 0.2],
      [310, 2260, 0],
      [530, 2280, 0.3],
      [530, 2060, -0.2],
      [340, 2365, 0.1],
      [495, 2380, -0.15],
      [255, 2245, 1.57],
      [585, 2135, 1.57],
    ].forEach(([hx, hz, rot]) => {
      if (!isClearForBuilding(hx, hz, 9)) return;
      const hy = freeRoamHeightAt(hx, hz);
      const hg = new THREE.Group();
      hg.position.set(hx, hy, hz);
      hg.rotation.y = rot;
      const hb = new THREE.Mesh(sillarHouseGeo, sillarWarmMat);
      hb.position.y = 4.1;
      hb.castShadow = true;
      const hr = new THREE.Mesh(sillarRoofGeo, tileRoofMat);
      hr.position.y = 8.7;
      hg.add(hb, hr);
      group.add(hg);
    });

    // ==================== 6b. WIELKIE JEZIORO HORIZON (ORGANIC LAKE, BAYS, JETTIES & BOATS) ====================
    const waterNormCanvas = document.createElement('canvas');
    waterNormCanvas.width = 256;
    waterNormCanvas.height = 256;
    {
      const wCtx = waterNormCanvas.getContext('2d')!;
      wCtx.fillStyle = '#8080ff';
      wCtx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        for (let x = 0; x < 256; x += 2) {
          const nx = Math.sin(x * 0.14 + Math.cos(y * 0.09) * 2.0) * 18;
          const ny = Math.cos(y * 0.16 + Math.sin(x * 0.11) * 2.0) * 18;
          wCtx.fillStyle = `rgb(${Math.round(128 + nx)},${Math.round(128 + ny)},245)`;
          wCtx.fillRect(x, y, 2, 2);
        }
      }
    }
    const waterNormalTex = new THREE.CanvasTexture(waterNormCanvas);
    waterNormalTex.wrapS = THREE.RepeatWrapping;
    waterNormalTex.wrapT = THREE.RepeatWrapping;
    waterNormalTex.repeat.set(34, 34);
    waterRippleTex = waterNormalTex;
    textures.push(waterNormalTex);

    const greatLakeMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      normalMap: waterNormalTex,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.11,
      metalness: 0.72,
      envMapIntensity: 1.05,
    });
    materials.push(greatLakeMat);

    // Organic multi-ring water geometry following horizonLakeRadiusAt(angle) with shallow-to-deep color gradient
    const lakeAngSegs = 128;
    const lakeRadRings = 7;
    const lakePosArr: number[] = [0, 0, 0];
    const lakeColArr: number[] = [0.01, 0.34, 0.58];
    const lakeUvArr: number[] = [0.5, 0.5];
    const lakeIdxArr: number[] = [];
    for (let rIdx = 1; rIdx <= lakeRadRings; rIdx++) {
      const rFrac = rIdx / lakeRadRings;
      for (let aIdx = 0; aIdx < lakeAngSegs; aIdx++) {
        const ang = (aIdx / lakeAngSegs) * Math.PI * 2;
        const rad = horizonLakeRadiusAt(ang) * (0.08 + 0.94 * rFrac);
        const lx = Math.cos(ang) * rad;
        const lz = Math.sin(ang) * rad;
        lakePosArr.push(lx, 0, lz);
        lakeUvArr.push(0.5 + (lx / 1800), 0.5 + (lz / 1800));
        const shoreBlend = Math.pow(rFrac, 2.2);
        const col = new THREE.Color(0x035388).lerp(new THREE.Color(0x22a6d4), shoreBlend * 0.72);
        lakeColArr.push(col.r, col.g, col.b);
      }
    }
    for (let aIdx = 0; aIdx < lakeAngSegs; aIdx++) {
      const nextA = (aIdx + 1) % lakeAngSegs;
      lakeIdxArr.push(0, 1 + nextA, 1 + aIdx);
      for (let rIdx = 1; rIdx < lakeRadRings; rIdx++) {
        const ringA = 1 + (rIdx - 1) * lakeAngSegs;
        const ringB = 1 + rIdx * lakeAngSegs;
        lakeIdxArr.push(ringA + aIdx, ringA + nextA, ringB + nextA);
        lakeIdxArr.push(ringA + aIdx, ringB + nextA, ringB + aIdx);
      }
    }
    const greatLakeGeo = new THREE.BufferGeometry();
    greatLakeGeo.setAttribute('position', new THREE.Float32BufferAttribute(lakePosArr, 3));
    greatLakeGeo.setAttribute('color', new THREE.Float32BufferAttribute(lakeColArr, 3));
    greatLakeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(lakeUvArr, 2));
    greatLakeGeo.setIndex(lakeIdxArr);
    greatLakeGeo.computeVertexNormals();
    geometries.push(greatLakeGeo);
    const greatLakeMesh = new THREE.Mesh(greatLakeGeo, greatLakeMat);
    greatLakeMesh.position.set(HORIZON_LAKE_POS.x, -0.74, HORIZON_LAKE_POS.z);
    group.add(greatLakeMesh);

    // Extended Twin Causeway Bridges (West Shore -> Central Island -> East Shore) + Concrete Piers
    const westBridgeLen = 635;
    const eastBridgeLen = 640;
    const westRailGeo = new THREE.BoxGeometry(westBridgeLen, 0.72, 0.48);
    const eastRailGeo = new THREE.BoxGeometry(eastBridgeLen, 0.72, 0.48);
    const bridgePierGeo = new THREE.CylinderGeometry(1.15, 1.35, 7.2, 8);
    geometries.push(westRailGeo, eastRailGeo, bridgePierGeo);
    [
      { cx: HORIZON_LAKE_POS.x - 420, len: westBridgeLen, geo: westRailGeo },
      { cx: HORIZON_LAKE_POS.x + 422, len: eastBridgeLen, geo: eastRailGeo },
    ].forEach((span) => {
      [-7.0, 7.0].forEach((rzOff) => {
        const rail = new THREE.Mesh(span.geo, stoneMat);
        rail.position.set(span.cx, 1.3, HORIZON_LAKE_POS.z + rzOff);
        group.add(rail);
        colliders?.registerBox(span.cx, HORIZON_LAKE_POS.z + rzOff, span.len * 0.5, 0.45, 0, -2, 3.5);
      });
      for (let px = -span.len * 0.44; px <= span.len * 0.44; px += 58) {
        [-5.6, 5.6].forEach((pzOff) => {
          const pier = new THREE.Mesh(bridgePierGeo, stoneMat);
          pier.position.set(span.cx + px, -2.9, HORIZON_LAKE_POS.z + pzOff);
          group.add(pier);
        });
      }
    });

    // Organic Shoreline Boulders & Cattail Reed Clusters around bays
    const lakeRockMatrices: THREE.Matrix4[] = [];
    for (let i = 0; i < 118; i++) {
      const ang = (i / 118) * Math.PI * 2;
      const rad = horizonLakeRadiusAt(ang) - 10 + (i % 5) * 6.2;
      const rx = HORIZON_LAKE_POS.x + Math.cos(ang) * rad;
      const rz = HORIZON_LAKE_POS.z + Math.sin(ang) * rad;
      if (Math.abs(rz - HORIZON_LAKE_POS.z) < 16) continue;
      dummy.position.set(rx, freeRoamHeightAt(rx, rz) + 0.15, rz);
      dummy.rotation.set(i * 0.3, i * 0.8, 0);
      dummy.scale.set(1.4 + (i % 3) * 0.5, 0.72, 1.25);
      dummy.updateMatrix();
      lakeRockMatrices.push(dummy.matrix.clone());
    }
    if (lakeRockMatrices.length > 0) {
      const lakeRocks = new THREE.InstancedMesh(shoreBoulderGeo, shoreBoulderMat, lakeRockMatrices.length);
      lakeRockMatrices.forEach((m, idx) => lakeRocks.setMatrixAt(idx, m));
      lakeRocks.computeBoundingSphere();
      group.add(lakeRocks);
    }

    const reedGeo = new THREE.ConeGeometry(0.28, 2.2, 5);
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4d7c36, roughness: 0.9 });
    geometries.push(reedGeo);
    materials.push(reedMat);
    const lakeReeds = new THREE.InstancedMesh(reedGeo, reedMat, 150);
    for (let i = 0; i < 150; i++) {
      const ang = (i / 150) * Math.PI * 2 + 0.08;
      const rad = horizonLakeRadiusAt(ang) - 24 + (i % 4) * 5;
      const rx = HORIZON_LAKE_POS.x + Math.cos(ang) * rad;
      const rz = HORIZON_LAKE_POS.z + Math.sin(ang) * rad;
      const ry = freeRoamHeightAt(rx, rz);
      dummy.position.set(rx, Math.max(-0.9, ry) + 0.85, rz);
      dummy.rotation.set((i % 3 - 1) * 0.1, i * 1.1, (i % 2 ? 1 : -1) * 0.08);
      dummy.scale.set(1 + (i % 3) * 0.35, 0.85 + (i % 4) * 0.22, 1 + (i % 3) * 0.35);
      dummy.updateMatrix();
      lakeReeds.setMatrixAt(i, dummy.matrix);
    }
    lakeReeds.computeBoundingSphere();
    group.add(lakeReeds);

    // 3 Wooden Lakeside Jetties & 8 Moored Sailboats across Wielkie Jezioro
    const boatHullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.12 });
    const boatTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.75, side: THREE.DoubleSide });
    const boatHullGeo = new THREE.BoxGeometry(3.2, 1.35, 9.5);
    const boatCabinGeo = new THREE.BoxGeometry(2.2, 1.1, 3.6);
    const boatMastGeo = new THREE.CylinderGeometry(0.1, 0.14, 9.2, 6);
    const boatSailGeo = new THREE.BufferGeometry();
    boatSailGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, 0, 0, 7.6, 0.3, 0, 0.4, 3.8], 3)
    );
    boatSailGeo.computeVertexNormals();
    const jettyDeckGeo = new THREE.BoxGeometry(5.4, 0.42, 34);
    geometries.push(boatHullGeo, boatCabinGeo, boatMastGeo, boatSailGeo, jettyDeckGeo);
    materials.push(boatHullMat, boatTrimMat, sailMat);

    [
      { x: 1320, z: 430, ry: Math.PI },
      { x: 1260, z: -1020, ry: 0 },
      { x: 645, z: -195, ry: Math.PI / 2 },
    ].forEach((jt) => {
      const jGrp = new THREE.Group();
      jGrp.position.set(jt.x, -0.15, jt.z);
      jGrp.rotation.y = jt.ry;
      const dk = new THREE.Mesh(jettyDeckGeo, pierMat);
      dk.castShadow = true;
      dk.receiveShadow = true;
      jGrp.add(dk);
      for (let pz = -14; pz <= 14; pz += 7) {
        [-2.4, 2.4].forEach((px) => {
          const post = new THREE.Mesh(pierPostGeo, pierMat);
          post.position.set(px, -0.75, pz);
          jGrp.add(post);
        });
      }
      group.add(jGrp);
      colliders?.registerBox(jt.x, jt.z, 2.7, 17, jt.ry, -2, 2);
    });

    [
      [1040, -640, 0.5],
      [1580, -760, -0.8],
      [1680, 120, 1.1],
      [960, 150, -0.4],
      [1910, -140, 2.2],
      [780, -490, 0.2],
      [1420, 290, -1.3],
      [1180, -840, 0.9],
    ].forEach(([bx, bz, bry]) => {
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, -0.58, bz);
      bGrp.rotation.y = bry;
      const hull = new THREE.Mesh(boatHullGeo, boatHullMat);
      hull.castShadow = true;
      const cab = new THREE.Mesh(boatCabinGeo, boatTrimMat);
      cab.position.set(0, 1.05, 0.4);
      const mast = new THREE.Mesh(boatMastGeo, boatTrimMat);
      mast.position.set(0, 4.9, -0.4);
      const sail = new THREE.Mesh(boatSailGeo, sailMat);
      sail.position.set(0, 1.6, -0.4);
      bGrp.add(hull, cab, mast, sail);
      group.add(bGrp);
      colliders?.registerCircle(bx, bz, 4.6, -2, 6);
    });

    // ==================== 6c. MIASTO LUBLIN (EAST HIGHLANDS) ====================
    const lubBaseY = freeRoamHeightAt(HORIZON_LUBLIN_POS.x, HORIZON_LUBLIN_POS.z);
    const lubLimeMat = new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.82 });
    const lubBrickMat = new THREE.MeshStandardMaterial({ color: 0x9c452d, roughness: 0.86 });
    const lubCopperMat = new THREE.MeshStandardMaterial({ color: 0x2f6b5a, roughness: 0.42, metalness: 0.35 });
    materials.push(lubLimeMat, lubBrickMat, lubCopperMat);

    // Stare Miasto cobblestone square
    const lubPlazaGeo = new THREE.PlaneGeometry(460, 460);
    lubPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(lubPlazaGeo);
    const lubPlaza = new THREE.Mesh(lubPlazaGeo, cobbleMat);
    lubPlaza.position.set(HORIZON_LUBLIN_POS.x, lubBaseY + 0.032, HORIZON_LUBLIN_POS.z);
    lubPlaza.receiveShadow = true;
    group.add(lubPlaza);

    // Zamek Lubelski & Romanesque Round Brick Donżon Tower
    const lubCastleGrp = new THREE.Group();
    lubCastleGrp.position.set(HORIZON_LUBLIN_POS.x + 88, lubBaseY, HORIZON_LUBLIN_POS.z - 52);
    const lubWingGeo = new THREE.BoxGeometry(44, 15, 16);
    const lubDonjonGeo = new THREE.CylinderGeometry(6.8, 7.2, 29, 16);
    const lubDonjonTopGeo = new THREE.ConeGeometry(7.6, 5.5, 16);
    geometries.push(lubWingGeo, lubDonjonGeo, lubDonjonTopGeo);
    const lubWing1 = new THREE.Mesh(lubWingGeo, lubLimeMat);
    lubWing1.position.set(0, 7.5, -14);
    lubWing1.castShadow = true;
    const lubWing2 = new THREE.Mesh(lubWingGeo, lubLimeMat);
    lubWing2.position.set(16, 7.5, 4);
    lubWing2.rotation.y = Math.PI / 2;
    lubWing2.castShadow = true;
    const lubDonjon = new THREE.Mesh(lubDonjonGeo, lubBrickMat);
    lubDonjon.position.set(-16, 14.5, 6);
    lubDonjon.castShadow = true;
    const lubDonjonRoof = new THREE.Mesh(lubDonjonTopGeo, darkSlateMat);
    lubDonjonRoof.position.set(-16, 31.5, 6);
    lubCastleGrp.add(lubWing1, lubWing2, lubDonjon, lubDonjonRoof);
    group.add(lubCastleGrp);

    // Brama Krakowska (Iconic Lublin Gatehouse Arch — drivable!)
    const lubGateGrp = new THREE.Group();
    lubGateGrp.position.set(HORIZON_LUBLIN_POS.x - 56, lubBaseY, HORIZON_LUBLIN_POS.z);
    const lubGatePierGeo = new THREE.BoxGeometry(7.2, 16, 9.5);
    const lubGateTopGeo = new THREE.BoxGeometry(10, 12, 24);
    const lubGateCupolaGeo = new THREE.ConeGeometry(5.5, 11, 8);
    geometries.push(lubGatePierGeo, lubGateTopGeo, lubGateCupolaGeo);
    [-9.5, 9.5].forEach((gz) => {
      const pier = new THREE.Mesh(lubGatePierGeo, lubBrickMat);
      pier.position.set(0, 8, gz);
      pier.castShadow = true;
      lubGateGrp.add(pier);
    });
    const gateTop = new THREE.Mesh(lubGateTopGeo, lubLimeMat);
    gateTop.position.set(0, 20, 0);
    gateTop.castShadow = true;
    const gateCupola = new THREE.Mesh(lubGateCupolaGeo, lubCopperMat);
    gateCupola.position.set(0, 31.5, 0);
    lubGateGrp.add(gateTop, gateCupola);
    group.add(lubGateGrp);

    // Neon Welcome Gantry "LUBLIN"
    const lubSignCanvas = document.createElement('canvas');
    lubSignCanvas.width = 512;
    lubSignCanvas.height = 128;
    const lsCtx = lubSignCanvas.getContext('2d')!;
    lsCtx.fillStyle = '#111827';
    lsCtx.fillRect(0, 0, 512, 128);
    lsCtx.fillStyle = '#e11d48';
    lsCtx.fillRect(0, 108, 512, 20);
    lsCtx.fillStyle = '#22c55e';
    lsCtx.fillRect(0, 0, 512, 10);
    lsCtx.fillStyle = '#ffffff';
    lsCtx.font = '700 62px "Chakra Petch", sans-serif';
    lsCtx.textAlign = 'center';
    lsCtx.fillText('LUBLIN · POLSKA', 256, 82);
    const lubSignTex = new THREE.CanvasTexture(lubSignCanvas);
    lubSignTex.colorSpace = THREE.SRGBColorSpace;
    textures.push(lubSignTex);
    const lubSignFaceMat = new THREE.MeshBasicMaterial({ map: lubSignTex });
    materials.push(lubSignFaceMat);
    const lubSignMesh = new THREE.Mesh(new THREE.BoxGeometry(22, 4.5, 0.8), [
      stageMat, stageMat, stageMat, stageMat, lubSignFaceMat, lubSignFaceMat,
    ]);
    geometries.push(lubSignMesh.geometry);
    lubSignMesh.position.set(HORIZON_LUBLIN_POS.x - 115, lubBaseY + 9.2, HORIZON_LUBLIN_POS.z);
    lubSignMesh.rotation.y = Math.PI / 2;
    group.add(lubSignMesh);

    // Lublin Kamienice & Apartment Blocks around Stare Miasto
    const lubBuildings: [number, number, number, number, number, number, 'georgian' | 'block' | 'brick'][] = [
      [3255, -625, 22, 15, 14, 0, 'georgian'],
      [3315, -625, 22, 17, 14, 0, 'brick'],
      [3375, -625, 22, 16, 14, 0, 'georgian'],
      [3255, -495, 22, 18, 14, 0, 'brick'],
      [3325, -495, 22, 15, 14, 0, 'georgian'],
      [3430, -490, 24, 24, 15, 1.57, 'block'],
      [3495, -605, 28, 32, 18, 1.57, 'block'],
      [3505, -495, 28, 36, 18, 1.57, 'block'],
      [3145, -625, 26, 28, 18, 0, 'block'],
      [3145, -430, 26, 25, 18, 0, 'block'],
      [3340, -370, 32, 26, 18, 0, 'block'],
    ];
    lubBuildings.forEach(([bx, bz, w, h, d, rot, style]) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      geometries.push(geo);
      const mat = style === 'georgian' ? georgianMat : style === 'brick' ? lubBrickMat : blockMat;
      const m = new THREE.Mesh(geo, mat);
      m.position.set(bx, freeRoamHeightAt(bx, bz) + h * 0.5, bz);
      m.rotation.y = rot;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    // ==================== 6d. LOS ANGELES METROPOLIS & PACIFIC COAST (SW) ====================
    const laBaseY = freeRoamHeightAt(HORIZON_LOS_ANGELES_POS.x, HORIZON_LOS_ANGELES_POS.z);
    const laConcreteMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.72 });
    const laSunGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.85 });
    const laOceanMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.1, metalness: 0.8 });
    materials.push(laConcreteMat, laSunGoldMat, laOceanMat);

    // Urban Downtown LA Plaza & Pacific Ocean Bay + Santa Monica Pier
    const laPlazaGeo = new THREE.PlaneGeometry(700, 560);
    laPlazaGeo.rotateX(-Math.PI / 2);
    const laBayGeo = new THREE.CircleGeometry(320, 48);
    laBayGeo.rotateX(-Math.PI / 2);
    const laPierGeo = new THREE.BoxGeometry(240, 1.2, 16);
    geometries.push(laPlazaGeo, laBayGeo, laPierGeo);

    const laPlaza = new THREE.Mesh(laPlazaGeo, laConcreteMat);
    laPlaza.position.set(HORIZON_LOS_ANGELES_POS.x, laBaseY + 0.025, HORIZON_LOS_ANGELES_POS.z);
    laPlaza.receiveShadow = true;
    const laBay = new THREE.Mesh(laBayGeo, laOceanMat);
    laBay.position.set(-4260, -0.75, 3180);
    const laPier = new THREE.Mesh(laPierGeo, pierMat);
    laPier.position.set(-4080, laBaseY + 0.45, 3045);
    laPier.receiveShadow = true;
    group.add(laPlaza, laBay, laPier);

    // Santa Monica Pier Ferris Wheel on Pier end
    const smWheelGrp = new THREE.Group();
    smWheelGrp.position.set(-4165, laBaseY + 1.0, 3045);
    const smRimGeo = new THREE.TorusGeometry(22, 1.0, 8, 32);
    const smPodGeo = new THREE.SphereGeometry(1.6, 8, 6);
    geometries.push(smRimGeo, smPodGeo);
    const smWheel = new THREE.Group();
    smWheel.position.set(0, 26, 0);
    smWheel.add(new THREE.Mesh(smRimGeo, pinkNeonMat));
    for (let p = 0; p < 10; p++) {
      const ang = (p / 10) * Math.PI * 2;
      const pod = new THREE.Mesh(smPodGeo, goldNeonMat);
      pod.position.set(Math.cos(ang) * 22.4, Math.sin(ang) * 22.4, 0);
      smWheel.add(pod);
    }
    const smStand = new THREE.Mesh(new THREE.BoxGeometry(4, 28, 4), stageMat);
    geometries.push(smStand.geometry);
    smStand.position.set(0, 14, 0);
    smWheelGrp.add(smStand, smWheel);
    group.add(smWheelGrp);
    spinAnimTargets.push({ obj: smWheel, axis: 'z', speed: 0.25 });

    // US Bank-Style Crown Skyscraper + Wilshire Downtown LA Skyline
    const usBankGeo = new THREE.CylinderGeometry(18, 22, 172, 16);
    const usCrownGeo = new THREE.CylinderGeometry(12, 18, 16, 16);
    geometries.push(usBankGeo, usCrownGeo);
    const usBank = new THREE.Mesh(usBankGeo, lonTowerMat);
    usBank.position.set(-3620, laBaseY + 86, 2860);
    usBank.castShadow = true;
    const usCrown = new THREE.Mesh(usCrownGeo, cyanNeonMat);
    usCrown.position.set(-3620, laBaseY + 178, 2860);
    group.add(usBank, usCrown);

    const laBuildings: [number, number, number, number, number, 'tower' | 'glass' | 'concrete'][] = [
      [-3535, 2815, 34, 128, 30, 'tower'],
      [-3705, 2815, 32, 142, 30, 'glass'],
      [-3535, 2915, 34, 96, 28, 'tower'],
      [-3705, 2915, 32, 112, 28, 'tower'],
      [-3420, 2810, 28, 64, 26, 'concrete'],
      [-3420, 2910, 30, 52, 26, 'tower'],
      [-3835, 2805, 28, 72, 26, 'concrete'],
      [-3835, 2910, 30, 58, 26, 'glass'],
      [-3560, 2685, 32, 46, 24, 'concrete'],
      [-3690, 2685, 32, 54, 24, 'tower'],
      [-3560, 3045, 34, 42, 24, 'concrete'],
      [-3700, 3045, 32, 48, 24, 'concrete'],
    ];
    laBuildings.forEach(([bx, bz, w, h, d, style]) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      geometries.push(geo);
      const mat = style === 'tower' ? lonTowerMat : style === 'glass' ? lonMatGlass : laConcreteMat;
      const m = new THREE.Mesh(geo, mat);
      m.position.set(bx, freeRoamHeightAt(bx, bz) + h * 0.5, bz);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    // California Fan Palms along Sunset Boulevard & Santa Monica
    const laPalmTrunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 12.5, 6);
    const laPalmCrownGeo = new THREE.ConeGeometry(4.4, 2.8, 7);
    const laPalmCrownMat = new THREE.MeshStandardMaterial({ color: 0x3a8d40, roughness: 0.84 });
    geometries.push(laPalmTrunkGeo, laPalmCrownGeo);
    materials.push(laPalmCrownMat);
    const laPalmCoords: [number, number][] = [
      [-3495, 2730], [-3545, 2730], [-3695, 2730], [-3745, 2730],
      [-3495, 2998], [-3545, 2998], [-3695, 2998], [-3745, 2998],
      [-3900, 2925], [-3955, 2945], [-4005, 2975], [-3910, 3005],
    ];
    laPalmCoords.forEach(([px, pz]) => {
      const py = freeRoamHeightAt(px, pz);
      const tr = new THREE.Mesh(laPalmTrunkGeo, jungleWoodMat);
      tr.position.set(px, py + 6.25, pz);
      const cr = new THREE.Mesh(laPalmCrownGeo, laPalmCrownMat);
      cr.position.set(px, py + 12.5, pz);
      group.add(tr, cr);
      colliders?.registerCircle(px, pz, 0.55, py, py + 13);
    });

    // Hillside "LOS ANGELES" Landmark Sign (-3620, 2565)
    {
      const signY = freeRoamHeightAt(-3620, 2565);
      const laSignCanvas = document.createElement('canvas');
      laSignCanvas.width = 1024;
      laSignCanvas.height = 256;
      const hCtx = laSignCanvas.getContext('2d')!;
      hCtx.fillStyle = '#0f172a';
      hCtx.fillRect(0, 0, 1024, 256);
      hCtx.fillStyle = '#f8fafc';
      hCtx.font = '900 124px "Chakra Petch", sans-serif';
      hCtx.textAlign = 'center';
      hCtx.fillText('LOS ANGELES', 512, 168);
      const laSignTex = new THREE.CanvasTexture(laSignCanvas);
      laSignTex.colorSpace = THREE.SRGBColorSpace;
      textures.push(laSignTex);
      const laFaceMat = new THREE.MeshBasicMaterial({ map: laSignTex });
      materials.push(laFaceMat);
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(68, 17, 1.6), [
        stageMat, stageMat, stageMat, stageMat, laFaceMat, laFaceMat,
      ]);
      const signPostGeo = new THREE.BoxGeometry(1.4, 18, 1.4);
      geometries.push(signBoard.geometry, signPostGeo);
      signBoard.position.set(-3620, signY + 17, 2565);
      group.add(signBoard);
      [-26, 0, 26].forEach((px) => {
        const st = new THREE.Mesh(signPostGeo, stageMat);
        st.position.set(-3620 + px, signY + 9, 2565);
        group.add(st);
        colliders?.registerBox(-3620 + px, 2565, 0.9, 0.9, 0, signY - 2, signY + 18);
      });
    }

    // ==================== 6f. GÓRY HORIZON & MIASTO W GÓRACH (ALPINE CITY AT +92m) ====================
    const mtnBaseY = freeRoamHeightAt(HORIZON_MOUNTAIN_CITY_POS.x, HORIZON_MOUNTAIN_CITY_POS.z);
    const mtnTimberMat = new THREE.MeshStandardMaterial({ color: 0x6d4226, roughness: 0.88 });
    const mtnDarkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3f2616, roughness: 0.9 });
    const mtnPlasterMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.84 });
    const mtnSnowRoofMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 });
    const mtnGraniteMat = new THREE.MeshStandardMaterial({ color: 0x646b75, roughness: 0.92, flatShading: true });
    const mtnWarmWinMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.05,
      roughness: 0.25,
    });
    const mtnGondolaRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 });
    materials.push(
      mtnTimberMat,
      mtnDarkWoodMat,
      mtnPlasterMat,
      mtnSnowRoofMat,
      mtnGraniteMat,
      mtnWarmWinMat,
      mtnGondolaRedMat
    );

    // Cobblestone Alpine Town Square perched at y = 92m
    const mtnPlazaGeo = new THREE.PlaneGeometry(320, 290);
    mtnPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(mtnPlazaGeo);
    const mtnPlaza = new THREE.Mesh(mtnPlazaGeo, cobbleMat);
    mtnPlaza.position.set(HORIZON_MOUNTAIN_CITY_POS.x, mtnBaseY + 0.03, HORIZON_MOUNTAIN_CITY_POS.z);
    mtnPlaza.receiveShadow = true;
    group.add(mtnPlaza);

    // 1. ZABYTEK: Ratusz Góralski & Kamienna Wieża Zegarowa (60, -2638)
    const mtnHallGrp = new THREE.Group();
    const mtnHallX = HORIZON_MOUNTAIN_CITY_POS.x;
    const mtnHallZ = HORIZON_MOUNTAIN_CITY_POS.z - 18;
    const mtnHallY = freeRoamHeightAt(mtnHallX, mtnHallZ);
    mtnHallGrp.position.set(mtnHallX, mtnHallY, mtnHallZ);

    const hallPlinthGeo = new THREE.BoxGeometry(28, 3.2, 18);
    const hallBodyGeo = new THREE.BoxGeometry(25, 10.5, 15.5);
    const hallRoofGeo = new THREE.ConeGeometry(16.2, 7.5, 4);
    const hallTowerGeo = new THREE.BoxGeometry(7.2, 26, 7.2);
    const hallClockGeo = new THREE.CylinderGeometry(2.1, 2.1, 7.7, 14);
    const hallSpireGeo = new THREE.ConeGeometry(5.2, 11.5, 4);
    geometries.push(hallPlinthGeo, hallBodyGeo, hallRoofGeo, hallTowerGeo, hallClockGeo, hallSpireGeo);

    const hallPlinth = new THREE.Mesh(hallPlinthGeo, mtnGraniteMat);
    hallPlinth.position.y = 1.6;
    const hallBody = new THREE.Mesh(hallBodyGeo, mtnPlasterMat);
    hallBody.position.y = 8.4;
    hallBody.castShadow = true;
    const hallRoof = new THREE.Mesh(hallRoofGeo, mtnSnowRoofMat);
    hallRoof.position.y = 17.4;
    hallRoof.rotation.y = Math.PI / 4;
    const hallTower = new THREE.Mesh(hallTowerGeo, mtnGraniteMat);
    hallTower.position.set(0, 14.5, 1.5);
    hallTower.castShadow = true;
    const hallClockX = new THREE.Mesh(hallClockGeo, lonClockMat);
    hallClockX.rotation.z = Math.PI / 2;
    hallClockX.position.set(0, 22.8, 1.5);
    const hallClockZ = new THREE.Mesh(hallClockGeo, lonClockMat);
    hallClockZ.rotation.x = Math.PI / 2;
    hallClockZ.position.set(0, 22.8, 1.5);
    const hallSpire = new THREE.Mesh(hallSpireGeo, lubCopperMat);
    hallSpire.position.set(0, 33.2, 1.5);
    hallSpire.rotation.y = Math.PI / 4;
    mtnHallGrp.add(hallPlinth, hallBody, hallRoof, hallTower, hallClockX, hallClockZ, hallSpire);
    group.add(mtnHallGrp);

    // 2. ZABYTEK: Kolej Linowa "Szczyt Horizon" (Lower Station + Animated Bullwheel + Pylons + Cabins)
    const gondolaStart = new THREE.Vector3(10, freeRoamHeightAt(10, -2676), -2676);
    const gondolaStGrp = new THREE.Group();
    gondolaStGrp.position.copy(gondolaStart);
    const gStBaseGeo = new THREE.BoxGeometry(16, 2.4, 14);
    const gStHallGeo = new THREE.BoxGeometry(14, 7.2, 12);
    const gStRoofGeo = new THREE.ConeGeometry(10.8, 5.2, 4);
    const gWheelGeo = new THREE.TorusGeometry(4.2, 0.35, 8, 24);
    geometries.push(gStBaseGeo, gStHallGeo, gStRoofGeo, gWheelGeo);
    const gStBase = new THREE.Mesh(gStBaseGeo, mtnGraniteMat);
    gStBase.position.y = 1.2;
    const gStHall = new THREE.Mesh(gStHallGeo, mtnTimberMat);
    gStHall.position.y = 6.0;
    gStHall.castShadow = true;
    const gStRoof = new THREE.Mesh(gStRoofGeo, mtnSnowRoofMat);
    gStRoof.position.y = 12.1;
    gStRoof.rotation.y = Math.PI / 4;
    const gWheel = new THREE.Mesh(gWheelGeo, mtnGondolaRedMat);
    gWheel.rotation.x = Math.PI / 2;
    gWheel.position.set(0, 8.6, -7.2);
    gondolaStGrp.add(gStBase, gStHall, gStRoof, gWheel);
    group.add(gondolaStGrp);
    spinAnimTargets.push({ obj: gWheel, axis: 'y', speed: 0.75 });

    const pylonSpecs: [number, number][] = [
      [34, -2805],
      [54, -2945],
      [72, -3075],
    ];
    const pylonMastGeo = new THREE.CylinderGeometry(0.65, 1.35, 22, 6);
    const pylonCrossGeo = new THREE.BoxGeometry(10.5, 0.85, 1.0);
    const cabinBodyGeo = new THREE.BoxGeometry(3.2, 2.6, 2.4);
    const cabinGlassGeo = new THREE.BoxGeometry(3.3, 1.1, 2.5);
    const cabinHangerGeo = new THREE.CylinderGeometry(0.12, 0.12, 3.2, 6);
    geometries.push(pylonMastGeo, pylonCrossGeo, cabinBodyGeo, cabinGlassGeo, cabinHangerGeo);

    const cableNodes: THREE.Vector3[] = [
      new THREE.Vector3(gondolaStart.x, gondolaStart.y + 8.6, gondolaStart.z - 6),
    ];
    pylonSpecs.forEach(([px, pz]) => {
      const py = freeRoamHeightAt(px, pz);
      const pg = new THREE.Group();
      pg.position.set(px, py, pz);
      const mast = new THREE.Mesh(pylonMastGeo, stageMat);
      mast.position.y = 11;
      mast.castShadow = true;
      const cross = new THREE.Mesh(pylonCrossGeo, stageMat);
      cross.position.y = 21.5;
      pg.add(mast, cross);
      group.add(pg);
      cableNodes.push(new THREE.Vector3(px, py + 21.5, pz));
    });

    // Twin Steel Haul Cables & Gondola Cabins between Pylons
    for (let c = 0; c < cableNodes.length - 1; c++) {
      const a = cableNodes[c];
      const b = cableNodes[c + 1];
      const spanLen = a.distanceTo(b);
      const cableGeo = new THREE.CylinderGeometry(0.11, 0.11, spanLen, 6);
      geometries.push(cableGeo);
      [-3.8, 3.8].forEach((sideOff, sIdx) => {
        const cMesh = new THREE.Mesh(cableGeo, stageMat);
        cMesh.position.copy(a).add(b).multiplyScalar(0.5);
        cMesh.position.x += sideOff;
        cMesh.lookAt(b.x + sideOff, b.y, b.z);
        cMesh.rotateX(Math.PI / 2);
        group.add(cMesh);

        // Hang one Gondola Cabin midway along each cable segment
        const cabT = sIdx === 0 ? 0.42 : 0.62;
        const cabPos = new THREE.Vector3().lerpVectors(a, b, cabT);
        const cabGrp = new THREE.Group();
        cabGrp.position.set(cabPos.x + sideOff, cabPos.y - 3.2, cabPos.z);
        const cabHanger = new THREE.Mesh(cabinHangerGeo, stageMat);
        cabHanger.position.y = 1.6;
        const cabBox = new THREE.Mesh(cabinBodyGeo, mtnGondolaRedMat);
        const cabWin = new THREE.Mesh(cabinGlassGeo, mtnWarmWinMat);
        cabWin.position.y = 0.25;
        cabGrp.add(cabHanger, cabBox, cabWin);
        group.add(cabGrp);
      });
    }

    // 3. DREWNIANE WILLE GÓRALSKIE, HOTELE I SCHRONISKA (Composite Multi-Part Chalets)
    const mtnBuildings: [number, number, number, number, number, number, 'chalet' | 'hotel'][] = [
      [-8, -2598, 17, 8.2, 12, 0, 'chalet'],
      [-12, -2562, 16, 7.6, 11.5, 0.06, 'chalet'],
      [18, -2610, 15, 8.4, 12, 1.57, 'hotel'],
      [-14, -2686, 16.5, 8.0, 12, 0, 'chalet'],
      [38, -2692, 18, 9.2, 12.5, 0, 'hotel'],
      [118, -2596, 19, 11.0, 13.5, 0, 'hotel'],
      [124, -2562, 16, 8.2, 11.5, -0.06, 'chalet'],
      [-68, -2555, 16, 8.2, 12, 1.57, 'chalet'],
      [188, -2605, 18, 10.5, 13.5, 1.57, 'hotel'],
      [188, -2555, 16, 8.0, 12, 1.57, 'chalet'],
      [2, -2748, 18.5, 9.2, 13, 0, 'hotel'],
      [115, -2748, 17, 8.4, 12, 0, 'chalet'],
      [0, -2495, 16, 8.0, 12, 0.08, 'chalet'],
      [122, -2495, 18, 9.0, 13, -0.08, 'hotel'],
    ];

    mtnBuildings.forEach(([bx, bz, w, h, d, rot, style]) => {
      if (!isClearForBuilding(bx, bz, 9.5)) return;
      const by = freeRoamHeightAt(bx, bz);
      const chGrp = new THREE.Group();
      chGrp.position.set(bx, by, bz);
      chGrp.rotation.y = rot;

      const plinthGeo = new THREE.BoxGeometry(w + 0.8, 2.2, d + 0.8);
      const lowerGeo = new THREE.BoxGeometry(w, h * 0.48, d);
      const upperGeo = new THREE.BoxGeometry(w + 0.9, h * 0.44, d + 0.9);
      const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.78, style === 'hotel' ? 6.2 : 5.0, 4);
      const winBandGeo = new THREE.BoxGeometry(w + 1.05, 1.25, d * 0.72);
      const chimGeo = new THREE.BoxGeometry(1.3, 3.8, 1.3);
      geometries.push(plinthGeo, lowerGeo, upperGeo, roofGeo, winBandGeo, chimGeo);

      const plinth = new THREE.Mesh(plinthGeo, mtnGraniteMat);
      plinth.position.y = 1.1;
      const lower = new THREE.Mesh(lowerGeo, mtnPlasterMat);
      lower.position.y = 2.2 + h * 0.24;
      lower.castShadow = true;
      lower.receiveShadow = true;
      const upper = new THREE.Mesh(upperGeo, mtnTimberMat);
      upper.position.y = 2.2 + h * 0.48 + h * 0.22;
      upper.castShadow = true;
      const winBand = new THREE.Mesh(winBandGeo, mtnWarmWinMat);
      winBand.position.y = 2.2 + h * 0.68;
      const roof = new THREE.Mesh(roofGeo, mtnSnowRoofMat);
      roof.position.y = 2.2 + h * 0.92 + (style === 'hotel' ? 3.0 : 2.4);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const chim = new THREE.Mesh(chimGeo, mtnGraniteMat);
      chim.position.set(w * 0.26, 2.2 + h + 2.2, -d * 0.22);

      chGrp.add(plinth, lower, upper, winBand, roof, chim);
      group.add(chGrp);
    });

    // 4. SNOW-DUSTED ALPINE SPRUCE FORESTS & GRANITE CRAG BOULDERS
    const mtnTrees: { x: number; y: number; z: number; scale: number; tint: THREE.Color }[] = [];
    for (let i = 0; i < 820; i++) {
      const rx = HORIZON_MOUNTAIN_CITY_POS.x + (Math.random() - 0.5) * 1820;
      const rz = HORIZON_MOUNTAIN_CITY_POS.z + (Math.random() - 0.5) * 1820;
      if (freeRoamBiomeAt(rx, rz) !== 'mountains') continue;
      if (!isClearForBuilding(rx, rz, 7.8)) continue;
      const ry = freeRoamHeightAt(rx, rz);
      if (ry > 136 || ry < 14) continue;
      const tintShade = 0.72 + Math.random() * 0.35;
      mtnTrees.push({
        x: rx,
        y: ry,
        z: rz,
        scale: 0.9 + Math.random() * 1.15,
        tint: new THREE.Color(0.13 * tintShade, 0.3 * tintShade, 0.2 * tintShade),
      });
    }

    if (mtnTrees.length > 0) {
      const mTrunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 3.0, 6);
      const mSpruceGeo = new THREE.ConeGeometry(2.6, 5.4, 7);
      const mSnowCapGeo = new THREE.ConeGeometry(1.7, 3.8, 7);
      geometries.push(mTrunkGeo, mSpruceGeo, mSnowCapGeo);

      const mTrunks = new THREE.InstancedMesh(mTrunkGeo, mtnDarkWoodMat, mtnTrees.length);
      const mSpruce = new THREE.InstancedMesh(mSpruceGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }), mtnTrees.length);
      const mCaps = new THREE.InstancedMesh(mSnowCapGeo, mtnSnowRoofMat, mtnTrees.length);
      materials.push(mSpruce.material as THREE.Material);

      mtnTrees.forEach((tp, idx) => {
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.scale.setScalar(tp.scale);
        dummy.position.set(tp.x, tp.y + 1.5 * tp.scale, tp.z);
        dummy.updateMatrix();
        mTrunks.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(tp.x, tp.y + 4.3 * tp.scale, tp.z);
        dummy.updateMatrix();
        mSpruce.setMatrixAt(idx, dummy.matrix);
        mSpruce.setColorAt(idx, tp.tint);

        dummy.position.set(tp.x, tp.y + 7.2 * tp.scale, tp.z);
        dummy.updateMatrix();
        mCaps.setMatrixAt(idx, dummy.matrix);
      });
      mSpruce.castShadow = true;
      mCaps.castShadow = true;
      mTrunks.computeBoundingSphere();
      mSpruce.computeBoundingSphere();
      mCaps.computeBoundingSphere();
      group.add(mTrunks, mSpruce, mCaps);
    }

    const mtnBoulderSpecs: { x: number; y: number; z: number; sx: number; sy: number; sz: number; r: number }[] = [];
    for (let i = 0; i < 180 && mtnBoulderSpecs.length < 95; i++) {
      const rx = HORIZON_MOUNTAIN_CITY_POS.x + (Math.random() - 0.5) * 1650;
      const rz = HORIZON_MOUNTAIN_CITY_POS.z + (Math.random() - 0.5) * 1650;
      if (freeRoamBiomeAt(rx, rz) !== 'mountains') continue;
      if (!isClearForBuilding(rx, rz, 11)) continue;
      const ry = freeRoamHeightAt(rx, rz);
      if (ry < 55) continue;
      const s = 1.6 + Math.random() * 2.4;
      mtnBoulderSpecs.push({ x: rx, y: ry, z: rz, sx: s * 1.25, sy: s * 0.9, sz: s, r: 2.3 * s });
    }
    if (mtnBoulderSpecs.length > 0) {
      const mtnRockGeo = new THREE.DodecahedronGeometry(2.4, 0);
      geometries.push(mtnRockGeo);
      const mtnRocks = new THREE.InstancedMesh(mtnRockGeo, mtnGraniteMat, mtnBoulderSpecs.length);
      mtnBoulderSpecs.forEach((rb, idx) => {
        dummy.position.set(rb.x, rb.y + rb.sy * 0.65, rb.z);
        dummy.rotation.set(idx * 0.4, idx * 0.9, idx * 0.2);
        dummy.scale.set(rb.sx, rb.sy, rb.sz);
        dummy.updateMatrix();
        mtnRocks.setMatrixAt(idx, dummy.matrix);
      });
      mtnRocks.castShadow = true;
      mtnRocks.computeBoundingSphere();
      group.add(mtnRocks);
    }

    // ==================== 6g. MOSKWA METROPOLIS (NE RUSSIAN PLAZA, KREMLIN & MOSKWA-CITY) ====================
    const mscBaseY = freeRoamHeightAt(HORIZON_MOSCOW_POS.x, HORIZON_MOSCOW_POS.z);
    const mscBrickMat = new THREE.MeshStandardMaterial({ color: 0x992b24, roughness: 0.78 });
    const mscGranitePlazaMat = new THREE.MeshStandardMaterial({
      color: 0x5c2b28,
      roughness: 0.84,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const mscLimestoneMat = new THREE.MeshStandardMaterial({ color: 0xded5c3, roughness: 0.76 });
    const mscEmeraldRoofMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.48, metalness: 0.25 });
    const mscGoldDomeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 });
    const mscCobaltDomeMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.45 });
    const mscCrimsonStarMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 2.8,
      roughness: 0.2,
    });
    const mscCityGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0369a1,
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.78,
    });
    materials.push(
      mscBrickMat,
      mscGranitePlazaMat,
      mscLimestoneMat,
      mscEmeraldRoofMat,
      mscGoldDomeMat,
      mscCobaltDomeMat,
      mscCrimsonStarMat,
      mscCityGlassMat
    );

    // Plac Czerwony / Moscow Central Red Granite Esplanade
    const mscPlazaGeo = new THREE.PlaneGeometry(600, 460);
    mscPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(mscPlazaGeo);
    const mscPlaza = new THREE.Mesh(mscPlazaGeo, mscGranitePlazaMat);
    mscPlaza.position.set(HORIZON_MOSCOW_POS.x, mscBaseY + 0.024, HORIZON_MOSCOW_POS.z);
    mscPlaza.receiveShadow = true;
    group.add(mscPlaza);

    // 1. ZABYTEK: Kremlin Crenellated Red Brick Walls & Spasskaya Clock Tower (3495, -2700)
    const kremlinWallSegs: { x: number; z: number; w: number; d: number; h: number }[] = [
      { x: 3425, z: -2696, w: 112, d: 5.2, h: 12.5 },
      { x: 3368, z: -2755, w: 5.2, d: 118, h: 12.5 },
      { x: 3425, z: -2814, w: 112, d: 5.2, h: 12.5 },
    ];
    kremlinWallSegs.forEach((ws) => {
      const wg = new THREE.BoxGeometry(ws.w, ws.h, ws.d);
      geometries.push(wg);
      const wm = new THREE.Mesh(wg, mscBrickMat);
      wm.position.set(ws.x, mscBaseY + ws.h * 0.5, ws.z);
      wm.castShadow = true;
      wm.receiveShadow = true;
      group.add(wm);
    });

    const spassGrp = new THREE.Group();
    spassGrp.position.set(3494, mscBaseY, -2702);
    const spBaseGeo = new THREE.BoxGeometry(11, 28, 11);
    const spUpperGeo = new THREE.BoxGeometry(8.5, 11, 8.5);
    const spClockGeo = new THREE.CylinderGeometry(2.4, 2.4, 8.9, 14);
    const spSpireGeo = new THREE.ConeGeometry(6.8, 16, 4);
    const spStarGeo = new THREE.OctahedronGeometry(2.1, 0);
    geometries.push(spBaseGeo, spUpperGeo, spClockGeo, spSpireGeo, spStarGeo);
    const spBase = new THREE.Mesh(spBaseGeo, mscBrickMat);
    spBase.position.y = 14;
    spBase.castShadow = true;
    const spUpper = new THREE.Mesh(spUpperGeo, mscLimestoneMat);
    spUpper.position.y = 33.5;
    const spClockX = new THREE.Mesh(spClockGeo, lonClockMat);
    spClockX.rotation.z = Math.PI / 2;
    spClockX.position.y = 33.5;
    const spClockZ = new THREE.Mesh(spClockGeo, lonClockMat);
    spClockZ.rotation.x = Math.PI / 2;
    spClockZ.position.y = 33.5;
    const spSpire = new THREE.Mesh(spSpireGeo, mscEmeraldRoofMat);
    spSpire.position.y = 47;
    spSpire.rotation.y = Math.PI / 4;
    const spStar = new THREE.Mesh(spStarGeo, mscCrimsonStarMat);
    spStar.position.y = 56.8;
    spassGrp.add(spBase, spUpper, spClockX, spClockZ, spSpire, spStar);
    group.add(spassGrp);
    spinAnimTargets.push({ obj: spStar, axis: 'y', speed: 0.7 });

    // 2. ZABYTEK: Sobór Wasyla Błogosławionego (St. Basil's Cathedral, 3628, -2718)
    const basilGrp = new THREE.Group();
    basilGrp.position.set(3628, mscBaseY, -2718);
    const basPlinthGeo = new THREE.BoxGeometry(28, 4.5, 28);
    const basCoreGeo = new THREE.CylinderGeometry(4.6, 5.4, 20, 8);
    const basTentGeo = new THREE.ConeGeometry(5.2, 16, 8);
    const basTowerGeo = new THREE.CylinderGeometry(2.7, 3.1, 15, 10);
    const basOnionGeo = new THREE.SphereGeometry(3.4, 14, 12);
    const basFinialGeo = new THREE.ConeGeometry(0.9, 5.5, 8);
    geometries.push(basPlinthGeo, basCoreGeo, basTentGeo, basTowerGeo, basOnionGeo, basFinialGeo);

    const basPlinth = new THREE.Mesh(basPlinthGeo, mscLimestoneMat);
    basPlinth.position.y = 2.25;
    basPlinth.receiveShadow = true;
    const basCore = new THREE.Mesh(basCoreGeo, mscBrickMat);
    basCore.position.y = 14.5;
    basCore.castShadow = true;
    const basTent = new THREE.Mesh(basTentGeo, mscGoldDomeMat);
    basTent.position.y = 32.5;
    const basTopFinial = new THREE.Mesh(basFinialGeo, mscGoldDomeMat);
    basTopFinial.position.y = 42.5;
    basilGrp.add(basPlinth, basCore, basTent, basTopFinial);

    const basilDomeSpecs: { dx: number; dz: number; h: number; mat: THREE.Material }[] = [
      { dx: 8.5, dz: 0, h: 15, mat: mscCobaltDomeMat },
      { dx: -8.5, dz: 0, h: 15, mat: mscEmeraldRoofMat },
      { dx: 0, dz: 8.5, h: 15, mat: mscCrimsonStarMat },
      { dx: 0, dz: -8.5, h: 15, mat: mscGoldDomeMat },
      { dx: 6.2, dz: 6.2, h: 12.5, mat: mscEmeraldRoofMat },
      { dx: -6.2, dz: 6.2, h: 12.5, mat: mscCobaltDomeMat },
      { dx: 6.2, dz: -6.2, h: 12.5, mat: mscGoldDomeMat },
      { dx: -6.2, dz: -6.2, h: 12.5, mat: mscCrimsonStarMat },
    ];
    basilDomeSpecs.forEach((ds) => {
      const twr = new THREE.Mesh(basTowerGeo, mscBrickMat);
      twr.position.set(ds.dx, 4.5 + ds.h * 0.5, ds.dz);
      twr.castShadow = true;
      const onion = new THREE.Mesh(basOnionGeo, ds.mat);
      onion.scale.set(1, 1.15, 1);
      onion.position.set(ds.dx, 4.5 + ds.h + 2.4, ds.dz);
      const fin = new THREE.Mesh(basFinialGeo, mscGoldDomeMat);
      fin.position.set(ds.dx, 4.5 + ds.h + 7.0, ds.dz);
      basilGrp.add(twr, onion, fin);
    });
    group.add(basilGrp);

    // 3. ZABYTEK: Moskwa-City Glass Skyscrapers & Seven Sisters Stalinist Tower
    const mscTowers: [number, number, number, number, number, 'glass' | 'brick' | 'limestone' | 'slate'][] = [
      [3735, -2555, 28, 162, 28, 'glass'],
      [3660, -2540, 26, 128, 26, 'glass'],
      [3745, -2775, 28, 114, 28, 'glass'],
      [3665, -2795, 26, 86, 26, 'limestone'],
      [3415, -2760, 32, 34, 24, 'limestone'], // GUM Department Gallery inside Kremlin quadrant
      [3385, -2575, 28, 72, 24, 'limestone'],
      [3455, -2585, 26, 54, 24, 'brick'],
      [3605, -2525, 24, 62, 24, 'slate'],
      [3755, -2705, 26, 78, 26, 'slate'],
      [3350, -2790, 26, 58, 26, 'brick'],
    ];
    mscTowers.forEach(([bx, bz, w, h, d, style], idx) => {
      const by = freeRoamHeightAt(bx, bz);
      const mat =
        style === 'glass'
          ? mscCityGlassMat
          : style === 'brick'
            ? mscBrickMat
            : style === 'limestone'
              ? mscLimestoneMat
              : lonMatSlate;
      const bGeo = new THREE.BoxGeometry(w, h, d);
      geometries.push(bGeo);
      const bMesh = new THREE.Mesh(bGeo, mat);
      bMesh.position.set(bx, by + h * 0.5, bz);
      if (style === 'glass' && idx === 0) {
        bMesh.rotation.y = 0.25;
      }
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      group.add(bMesh);

      if (h >= 110) {
        // Aviation beacon & neon crown rim
        const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 1.4, d + 0.8), cyanNeonMat);
        geometries.push(crown.geometry);
        crown.position.set(bx, by + h + 0.6, bz);
        group.add(crown);
      }
      if (style === 'limestone' && h >= 70) {
        // Stalinist stepped spire crown
        const sp = new THREE.Mesh(new THREE.ConeGeometry(8, 24, 4), mscGoldDomeMat);
        geometries.push(sp.geometry);
        sp.position.set(bx, by + h + 12, bz);
        sp.rotation.y = Math.PI / 4;
        group.add(sp);
      }
    });

    // Moskwa Welcome Prospekt Gantry at West Approach (3320, -2650)
    {
      const mgY = freeRoamHeightAt(3320, -2650);
      const mSignCanvas = document.createElement('canvas');
      mSignCanvas.width = 512;
      mSignCanvas.height = 128;
      const mCtx = mSignCanvas.getContext('2d')!;
      mCtx.fillStyle = '#450a0a';
      mCtx.fillRect(0, 0, 512, 128);
      mCtx.fillStyle = '#dc2626';
      mCtx.fillRect(0, 108, 512, 20);
      mCtx.fillStyle = '#facc15';
      mCtx.font = '900 44px "Chakra Petch", sans-serif';
      mCtx.textAlign = 'center';
      mCtx.fillText('MOSKWA · КРЕМЛЬ', 256, 78);
      const mTex = new THREE.CanvasTexture(mSignCanvas);
      mTex.colorSpace = THREE.SRGBColorSpace;
      textures.push(mTex);
      const mFaceMat = new THREE.MeshBasicMaterial({ map: mTex });
      materials.push(mFaceMat);
      const mGantry = new THREE.Group();
      mGantry.position.set(3320, mgY, -2650);
      mGantry.rotation.y = Math.PI / 2;
      const mpGeo = new THREE.BoxGeometry(0.9, 8.2, 0.9);
      const mbGeo = new THREE.BoxGeometry(20, 2.4, 0.8);
      geometries.push(mpGeo, mbGeo);
      const mpL = new THREE.Mesh(mpGeo, stageMat);
      mpL.position.set(-9.5, 4.1, 0);
      const mpR = new THREE.Mesh(mpGeo, stageMat);
      mpR.position.set(9.5, 4.1, 0);
      const mBan = new THREE.Mesh(mbGeo, [stageMat, stageMat, stageMat, stageMat, mFaceMat, mFaceMat]);
      mBan.position.set(0, 7.2, 0);
      mGantry.add(mpL, mpR, mBan);
      group.add(mGantry);
    }

    // ==================== 6h. TOKIO METROPOLIS (SHIBUYA SCRAMBLE, TOKYO TOWER & SAKURA) ====================
    const tkyBaseY = freeRoamHeightAt(HORIZON_TOKYO_POS.x, HORIZON_TOKYO_POS.z);
    const tkyTowerRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.36, metalness: 0.45 });
    const tkyTowerWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.3 });
    const tkyToriiRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 });
    const tkySakuraLeafMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.86 });
    const tkyDarkSlateMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.3 });
    materials.push(tkyTowerRedMat, tkyTowerWhiteMat, tkyToriiRedMat, tkySakuraLeafMat, tkyDarkSlateMat);

    // 1. Shibuya Scramble Neon Asphalt Plaza + Diagonal Crosswalk Texture
    const shibuyaPlazaGeo = new THREE.PlaneGeometry(720, 640);
    shibuyaPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(shibuyaPlazaGeo);
    const shibuyaPlaza = new THREE.Mesh(shibuyaPlazaGeo, tkyDarkSlateMat);
    shibuyaPlaza.position.set(HORIZON_TOKYO_POS.x, tkyBaseY + 0.022, HORIZON_TOKYO_POS.z);
    shibuyaPlaza.receiveShadow = true;
    group.add(shibuyaPlaza);

    {
      const xwCanvas = document.createElement('canvas');
      xwCanvas.width = 512;
      xwCanvas.height = 512;
      const xCtx = xwCanvas.getContext('2d')!;
      xCtx.clearRect(0, 0, 512, 512);
      xCtx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      // Border pedestrian zebra bars + Shibuya signature diagonal crossings
      for (let i = 0; i < 12; i++) {
        const p = 72 + i * 32;
        xCtx.fillRect(p, 28, 16, 44);
        xCtx.fillRect(p, 440, 16, 44);
        xCtx.fillRect(28, p, 44, 16);
        xCtx.fillRect(440, p, 44, 16);
      }
      xCtx.save();
      xCtx.translate(256, 256);
      xCtx.rotate(Math.PI / 4);
      for (let s = -180; s <= 180; s += 28) {
        xCtx.fillRect(s, -26, 14, 52);
        xCtx.fillRect(-26, s, 52, 14);
      }
      xCtx.restore();
      const xwTex = new THREE.CanvasTexture(xwCanvas);
      xwTex.colorSpace = THREE.SRGBColorSpace;
      textures.push(xwTex);
      const xwMat = new THREE.MeshBasicMaterial({
        map: xwTex,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      materials.push(xwMat);
      const xwGeo = new THREE.PlaneGeometry(46, 46);
      xwGeo.rotateX(-Math.PI / 2);
      geometries.push(xwGeo);
      const xwMesh = new THREE.Mesh(xwGeo, xwMat);
      xwMesh.position.set(HORIZON_TOKYO_POS.x, tkyBaseY + 0.082, HORIZON_TOKYO_POS.z);
      group.add(xwMesh);
    }

    // 2. ZABYTEK: Tokyo Tower (178m Composite Red & White Lattice Spire at -3990, -1305)
    const ttGrp = new THREE.Group();
    ttGrp.position.set(-3990, tkyBaseY, -1305);
    const ttFootGeo = new THREE.BoxGeometry(5.4, 54, 5.4);
    const ttDeckLowerGeo = new THREE.BoxGeometry(22, 7.5, 22);
    const ttUpperShaftGeo = new THREE.CylinderGeometry(4.2, 11.5, 68, 4);
    const ttDeckTopGeo = new THREE.BoxGeometry(12.5, 6.2, 12.5);
    const ttAntennaGeo = new THREE.CylinderGeometry(0.9, 3.6, 56, 8);
    geometries.push(ttFootGeo, ttDeckLowerGeo, ttUpperShaftGeo, ttDeckTopGeo, ttAntennaGeo);

    [
      [-10.5, -10.5, 0.16, -0.16],
      [10.5, -10.5, 0.16, 0.16],
      [-10.5, 10.5, -0.16, -0.16],
      [10.5, 10.5, -0.16, 0.16],
    ].forEach(([lx, lz, rx, rz]) => {
      const leg = new THREE.Mesh(ttFootGeo, tkyTowerRedMat);
      leg.position.set(lx, 26, lz);
      leg.rotation.set(rx, 0, rz);
      leg.castShadow = true;
      ttGrp.add(leg);
    });
    const ttDeckLower = new THREE.Mesh(ttDeckLowerGeo, tkyTowerWhiteMat);
    ttDeckLower.position.y = 54;
    const ttDeckGlass = new THREE.Mesh(new THREE.BoxGeometry(22.8, 3.0, 22.8), pinkNeonMat);
    geometries.push(ttDeckGlass.geometry);
    ttDeckGlass.position.y = 54;
    const ttUpper = new THREE.Mesh(ttUpperShaftGeo, tkyTowerRedMat);
    ttUpper.position.y = 89;
    ttUpper.rotation.y = Math.PI / 4;
    const ttDeckTop = new THREE.Mesh(ttDeckTopGeo, tkyTowerWhiteMat);
    ttDeckTop.position.y = 124;
    const ttSpire = new THREE.Mesh(ttAntennaGeo, tkyTowerWhiteMat);
    ttSpire.position.y = 154;
    const ttBeacon = new THREE.Mesh(new THREE.SphereGeometry(2.0, 10, 8), mscCrimsonStarMat);
    geometries.push(ttBeacon.geometry);
    ttBeacon.position.y = 183;
    ttGrp.add(ttDeckLower, ttDeckGlass, ttUpper, ttDeckTop, ttSpire, ttBeacon);
    group.add(ttGrp);

    // 3. ZABYTEK: Drivable Red Vermilion Torii Gate (-4120, -1090) & Senso-ji 5-Tier Pagoda (-4265, -1295)
    const toriiGrp = new THREE.Group();
    toriiGrp.position.set(-4120, tkyBaseY, -1090);
    const toriiPillarGeo = new THREE.CylinderGeometry(0.95, 1.15, 13.5, 12);
    const toriiTopGeo = new THREE.BoxGeometry(24.5, 1.4, 2.2);
    const toriiSubGeo = new THREE.BoxGeometry(20.5, 0.95, 1.4);
    geometries.push(toriiPillarGeo, toriiTopGeo, toriiSubGeo);
    const tPilL = new THREE.Mesh(toriiPillarGeo, tkyToriiRedMat);
    tPilL.position.set(-9.2, 6.75, 0);
    tPilL.castShadow = true;
    const tPilR = new THREE.Mesh(toriiPillarGeo, tkyToriiRedMat);
    tPilR.position.set(9.2, 6.75, 0);
    tPilR.castShadow = true;
    const tTopBeam = new THREE.Mesh(toriiTopGeo, stageMat);
    tTopBeam.position.set(0, 13.8, 0);
    const tSubBeam = new THREE.Mesh(toriiSubGeo, tkyToriiRedMat);
    tSubBeam.position.set(0, 11.4, 0);
    toriiGrp.add(tPilL, tPilR, tTopBeam, tSubBeam);
    group.add(toriiGrp);

    const pagodaGrp = new THREE.Group();
    pagodaGrp.position.set(-4265, tkyBaseY, -1295);
    const pagEaveGeo = new THREE.ConeGeometry(11.5, 3.4, 4);
    const pagBodyGeo = new THREE.BoxGeometry(8.5, 4.8, 8.5);
    geometries.push(pagEaveGeo, pagBodyGeo);
    for (let tier = 0; tier < 5; tier++) {
      const s = 1 - tier * 0.13;
      const body = new THREE.Mesh(pagBodyGeo, tkyToriiRedMat);
      body.scale.set(s, 1, s);
      body.position.y = 2.4 + tier * 6.2;
      body.castShadow = true;
      const eave = new THREE.Mesh(pagEaveGeo, stageMat);
      eave.scale.set(s, 1, s);
      eave.position.y = 5.4 + tier * 6.2;
      eave.rotation.y = Math.PI / 4;
      pagodaGrp.add(body, eave);
    }
    const pagSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.7, 9.5, 8), mscGoldDomeMat);
    geometries.push(pagSpire.geometry);
    pagSpire.position.y = 35.5;
    pagodaGrp.add(pagSpire);
    group.add(pagodaGrp);

    // 4. Shinjuku Neon Skyscrapers + Procedural Glowing Japanese Kanji Neon Billboards
    const createJapaneseNeonTex = (text: string, bg: string, fg: string) => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 512;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 128, 512);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 120, 504);
      ctx.fillStyle = fg;
      ctx.font = '900 42px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      const chars = text.split('');
      chars.forEach((ch, ci) => {
        ctx.fillText(ch, 64, 72 + ci * 56);
      });
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tex);
      return tex;
    };

    const neonSignTex1 = createJapaneseNeonTex('東京渋谷GT', '#180824', '#f472b6');
    const neonSignTex2 = createJapaneseNeonTex('新宿湾岸R', '#071b2e', '#22d3ee');
    const neonSignMat1 = new THREE.MeshBasicMaterial({ map: neonSignTex1 });
    const neonSignMat2 = new THREE.MeshBasicMaterial({ map: neonSignTex2 });
    materials.push(neonSignMat1, neonSignMat2);

    const tkyBuildings: [number, number, number, number, number, 'glass' | 'slate' | 'tower'][] = [
      [-4235, -1265, 28, 134, 28, 'glass'],
      [-4185, -1270, 26, 98, 26, 'slate'],
      [-4260, -1100, 30, 118, 28, 'glass'],
      [-4195, -1085, 26, 86, 26, 'tower'],
      [-4015, -1105, 28, 108, 28, 'glass'],
      [-3945, -1095, 26, 142, 26, 'glass'],
      [-3950, -1245, 26, 78, 26, 'slate'],
      [-4055, -1265, 26, 92, 26, 'tower'],
      [-4295, -1350, 24, 68, 24, 'slate'],
      [-3940, -1355, 28, 84, 28, 'tower'],
      [-4300, -1010, 24, 64, 24, 'glass'],
      [-3940, -1015, 26, 72, 26, 'slate'],
    ];
    const neonSignGeo = new THREE.BoxGeometry(5.5, 22, 0.8);
    geometries.push(neonSignGeo);
    tkyBuildings.forEach(([bx, bz, w, h, d, style], idx) => {
      if (!isClearForBuilding(bx, bz, 16)) return;
      const by = freeRoamHeightAt(bx, bz);
      const bGeo = new THREE.BoxGeometry(w, h, d);
      geometries.push(bGeo);
      const mat = style === 'glass' ? mscCityGlassMat : style === 'tower' ? lonTowerMat : lonMatSlate;
      const m = new THREE.Mesh(bGeo, mat);
      m.position.set(bx, by + h * 0.5, bz);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);

      // Add vertical glowing Japanese neon blade sign on roadside towers
      const sign = new THREE.Mesh(neonSignGeo, idx % 2 === 0 ? neonSignMat1 : neonSignMat2);
      sign.position.set(bx, by + h * 0.45, bz + (bz < -1180 ? d * 0.5 + 1.1 : -d * 0.5 - 1.1));
      group.add(sign);

      // Glowing rooftop neon crown stripe
      const roofNeon = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.6, 1.3, d + 0.6),
        idx % 2 === 0 ? pinkNeonMat : cyanNeonMat
      );
      geometries.push(roofNeon.geometry);
      roofNeon.position.set(bx, by + h + 0.6, bz);
      group.add(roofNeon);
    });

    // 5. Sakura Cherry Blossom Trees lining Tokyo Avenues & Gardens (InstancedMesh)
    const sakuraCoords: { x: number; y: number; z: number; s: number }[] = [];
    for (let i = 0; i < 180 && sakuraCoords.length < 75; i++) {
      const sx = HORIZON_TOKYO_POS.x + (Math.random() - 0.5) * 640;
      const sz = HORIZON_TOKYO_POS.z + (Math.random() - 0.5) * 620;
      if (!isClearForBuilding(sx, sz, 9.5)) continue;
      sakuraCoords.push({ x: sx, y: freeRoamHeightAt(sx, sz), z: sz, s: 0.9 + Math.random() * 0.6 });
    }
    if (sakuraCoords.length > 0) {
      const sakTrunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 3.6, 6);
      const sakCanopyGeo = new THREE.DodecahedronGeometry(3.2, 1);
      geometries.push(sakTrunkGeo, sakCanopyGeo);
      const sakTrunks = new THREE.InstancedMesh(sakTrunkGeo, jungleWoodMat, sakuraCoords.length);
      const sakLeaves = new THREE.InstancedMesh(sakCanopyGeo, tkySakuraLeafMat, sakuraCoords.length);
      sakuraCoords.forEach((sc, idx) => {
        dummy.rotation.set(0, idx * 0.8, 0);
        dummy.scale.setScalar(sc.s);
        dummy.position.set(sc.x, sc.y + 1.8 * sc.s, sc.z);
        dummy.updateMatrix();
        sakTrunks.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(sc.x, sc.y + 4.8 * sc.s, sc.z);
        dummy.scale.set(sc.s * 1.25, sc.s * 0.8, sc.s * 1.25);
        dummy.updateMatrix();
        sakLeaves.setMatrixAt(idx, dummy.matrix);
      });
      sakLeaves.castShadow = true;
      sakTrunks.computeBoundingSphere();
      sakLeaves.computeBoundingSphere();
      group.add(sakTrunks, sakLeaves);
    }

    // Tokyo Shuto Welcome Gantry (-4365, -1180)
    {
      const tgY = freeRoamHeightAt(-4365, -1180);
      const tSignCanvas = document.createElement('canvas');
      tSignCanvas.width = 512;
      tSignCanvas.height = 128;
      const tCtx = tSignCanvas.getContext('2d')!;
      tCtx.fillStyle = '#090d16';
      tCtx.fillRect(0, 0, 512, 128);
      tCtx.fillStyle = '#ec4899';
      tCtx.fillRect(0, 108, 512, 20);
      tCtx.fillStyle = '#22d3ee';
      tCtx.font = '900 44px "Chakra Petch", sans-serif';
      tCtx.textAlign = 'center';
      tCtx.fillText('TOKIO · 東京 SHUTO', 256, 78);
      const tTex = new THREE.CanvasTexture(tSignCanvas);
      tTex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tTex);
      const tFaceMat = new THREE.MeshBasicMaterial({ map: tTex });
      materials.push(tFaceMat);
      const tGantry = new THREE.Group();
      tGantry.position.set(-4365, tgY, -1180);
      tGantry.rotation.y = Math.PI / 2;
      const tpGeo = new THREE.BoxGeometry(0.9, 8.2, 0.9);
      const tb2Geo = new THREE.BoxGeometry(20, 2.4, 0.8);
      geometries.push(tpGeo, tb2Geo);
      const tpL = new THREE.Mesh(tpGeo, stageMat);
      tpL.position.set(-9.5, 4.1, 0);
      const tpR = new THREE.Mesh(tpGeo, stageMat);
      tpR.position.set(9.5, 4.1, 0);
      const tBan = new THREE.Mesh(tb2Geo, [stageMat, stageMat, stageMat, stageMat, tFaceMat, tFaceMat]);
      tBan.position.set(0, 7.2, 0);
      tGantry.add(tpL, tpR, tBan);
      group.add(tGantry);
    }

    // ==================== 6i. GDAŃSK, PLAŻA, MOLO & MORZE BAŁTYCKIE ====================
    const gdBaseY = freeRoamHeightAt(HORIZON_GDANSK_POS.x, HORIZON_GDANSK_POS.z);
    const balticSeaGeo = new THREE.PlaneGeometry(2400, 6200);
    balticSeaGeo.rotateX(-Math.PI / 2);
    const balticSeaMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1,
      normalMap: waterNormalTex,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.12,
      metalness: 0.74,
      envMapIntensity: 1.0,
    });
    const gdBrickMat = new THREE.MeshStandardMaterial({ color: 0x9c3d28, roughness: 0.84 });
    const gdPlasterColors = [0xfef3c7, 0xfecaca, 0xd9f99d, 0xbae6fd, 0xfed7aa, 0xe9d5ff];
    const gdPlasterMats = gdPlasterColors.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 })
    );
    const gdShipyardTealMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.5, metalness: 0.45 });
    const gdShipyardOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.4 });
    const gdWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    geometries.push(balticSeaGeo);
    materials.push(balticSeaMat, gdBrickMat, ...gdPlasterMats, gdShipyardTealMat, gdShipyardOrangeMat, gdWhiteMat);

    // Open Baltic Sea extending far to the northern horizon
    const balticSeaMesh = new THREE.Mesh(balticSeaGeo, balticSeaMat);
    balticSeaMesh.position.set(2340, -0.78, -7140);
    group.add(balticSeaMesh);

    // Długi Targ Historic Cobblestone Promenade & Old Town Plaza
    const gdPlazaGeo = new THREE.PlaneGeometry(660, 350);
    gdPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(gdPlazaGeo);
    const gdPlaza = new THREE.Mesh(gdPlazaGeo, cobbleMat);
    gdPlaza.position.set(HORIZON_GDANSK_POS.x, gdBaseY + 0.032, HORIZON_GDANSK_POS.z + 30);
    gdPlaza.receiveShadow = true;
    group.add(gdPlaza);

    // Wooden Molo Pier extending 395m out into the Baltic Sea (drivable road #50 + side balustrades)
    const moloDeckLen = 395;
    const moloDeckGeo = new THREE.BoxGeometry(11.6, 0.36, moloDeckLen);
    const moloRailGeo = new THREE.BoxGeometry(0.32, 0.95, moloDeckLen);
    const moloGazeboFloorGeo = new THREE.CylinderGeometry(18, 19, 0.6, 8);
    const moloGazeboRoofGeo = new THREE.ConeGeometry(11, 5.5, 8);
    const moloGazeboColGeo = new THREE.CylinderGeometry(0.28, 0.32, 4.8, 8);
    geometries.push(moloDeckGeo, moloRailGeo, moloGazeboFloorGeo, moloGazeboRoofGeo, moloGazeboColGeo);

    const moloGrp = new THREE.Group();
    moloGrp.position.set(HORIZON_GDANSK_POS.x, 0.9, -4198);
    const moloDeck = new THREE.Mesh(moloDeckGeo, pierMat);
    moloDeck.receiveShadow = true;
    moloGrp.add(moloDeck);
    [-5.85, 5.85].forEach((mx) => {
      const mRail = new THREE.Mesh(moloRailGeo, gdWhiteMat);
      mRail.position.set(mx, 0.62, 0);
      moloGrp.add(mRail);
      colliders?.registerBox(HORIZON_GDANSK_POS.x + mx, -4198, 0.32, moloDeckLen * 0.5, 0, -2, 3.5);
    });
    for (let mz = -190; mz <= 190; mz += 16) {
      [-5.1, 5.1].forEach((mx) => {
        const pile = new THREE.Mesh(pierPostGeo, pierMat);
        pile.position.set(mx, -1.5, mz);
        pile.scale.set(1.2, 2.2, 1.2);
        moloGrp.add(pile);
      });
    }
    const moloHeadFloor = new THREE.Mesh(moloGazeboFloorGeo, pierMat);
    moloHeadFloor.position.set(0, -0.05, -200);
    const moloHeadRoof = new THREE.Mesh(moloGazeboRoofGeo, gdBrickMat);
    moloHeadRoof.position.set(0, 7.6, -200);
    moloGrp.add(moloHeadFloor, moloHeadRoof);
    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * Math.PI * 2;
      const col = new THREE.Mesh(moloGazeboColGeo, gdWhiteMat);
      col.position.set(Math.cos(ca) * 9, 2.6, -200 + Math.sin(ca) * 9);
      moloGrp.add(col);
    }
    group.add(moloGrp);

    // ZABYTEK 1: Żuraw Gdański (Medieval Brick & Timber Port Crane at 1968, -3955)
    const zurawGrp = new THREE.Group();
    zurawGrp.position.set(1968, gdBaseY, -3955);
    const zurawTowerGeo = new THREE.CylinderGeometry(4.6, 5.0, 26, 12);
    const zurawHoistGeo = new THREE.BoxGeometry(10.5, 16, 14);
    const zurawRoofGeo = new THREE.ConeGeometry(8.5, 11, 4);
    geometries.push(zurawTowerGeo, zurawHoistGeo, zurawRoofGeo);
    [-6.2, 6.2].forEach((zx) => {
      const tw = new THREE.Mesh(zurawTowerGeo, gdBrickMat);
      tw.position.set(zx, 13, 0);
      tw.castShadow = true;
      zurawGrp.add(tw);
    });
    const zHoist = new THREE.Mesh(zurawHoistGeo, pierMat);
    zHoist.position.set(0, 19, -3.5);
    zHoist.castShadow = true;
    const zRoof = new THREE.Mesh(zurawRoofGeo, gdBrickMat);
    zRoof.position.set(0, 32, -1);
    zRoof.rotation.y = Math.PI / 4;
    zurawGrp.add(zHoist, zRoof);
    group.add(zurawGrp);
    colliders?.registerBox(1968, -3955, 11.2, 9.2, 0, gdBaseY - 2, gdBaseY + 38);

    // ZABYTEK 2: Bazylika Mariacka (St. Mary's Gothic Brick Cathedral at 1920, -3775)
    const bazGrp = new THREE.Group();
    bazGrp.position.set(1920, gdBaseY, -3775);
    const bazNaveGeo = new THREE.BoxGeometry(36, 26, 22);
    const bazTowerGeo = new THREE.BoxGeometry(11.5, 58, 11.5);
    const bazGableGeo = new THREE.ConeGeometry(13, 12, 4);
    geometries.push(bazNaveGeo, bazTowerGeo, bazGableGeo);
    const bazNave = new THREE.Mesh(bazNaveGeo, gdBrickMat);
    bazNave.position.set(4, 13, 0);
    bazNave.castShadow = true;
    const bazTower = new THREE.Mesh(bazTowerGeo, gdBrickMat);
    bazTower.position.set(-16, 29, 0);
    bazTower.castShadow = true;
    const bazRoof1 = new THREE.Mesh(bazGableGeo, darkSlateMat);
    bazRoof1.position.set(12, 31, 0);
    bazRoof1.rotation.y = Math.PI / 4;
    const bazRoof2 = new THREE.Mesh(bazGableGeo, darkSlateMat);
    bazRoof2.position.set(-16, 62, 0);
    bazRoof2.rotation.y = Math.PI / 4;
    bazRoof2.scale.set(0.62, 0.7, 0.62);
    bazGrp.add(bazNave, bazTower, bazRoof1, bazRoof2);
    group.add(bazGrp);
    colliders?.registerBox(1920, -3775, 24, 11.5, 0, gdBaseY - 2, gdBaseY + 65);

    // ZABYTEK 3: Fontanna Neptuna na Długim Targu (2050, -3845)
    const nepGrp = new THREE.Group();
    nepGrp.position.set(2050, gdBaseY, -3845);
    const nepBasinGeo = new THREE.CylinderGeometry(7.2, 8.0, 1.3, 16);
    const nepColGeo = new THREE.CylinderGeometry(1.1, 1.5, 5.2, 10);
    const nepFigGeo = new THREE.CylinderGeometry(0.65, 0.8, 3.4, 8);
    geometries.push(nepBasinGeo, nepColGeo, nepFigGeo);
    const nepBasin = new THREE.Mesh(nepBasinGeo, stoneMat);
    nepBasin.position.y = 0.65;
    const nepCol = new THREE.Mesh(nepColGeo, stoneMat);
    nepCol.position.y = 3.2;
    const nepFig = new THREE.Mesh(nepFigGeo, lubCopperMat);
    nepFig.position.y = 7.4;
    nepGrp.add(nepBasin, nepCol, nepFig);
    group.add(nepGrp);
    colliders?.registerCircle(2050, -3845, 7.6, gdBaseY - 2, gdBaseY + 10);

    // Colorful Gdańsk Kamienice Rows lining Old Town (avoiding main avenues & Długi Targ center)
    const kamGeo = new THREE.BoxGeometry(10.5, 16, 13);
    const kamGableGeo = new THREE.ConeGeometry(7.6, 7.0, 4);
    geometries.push(kamGeo, kamGableGeo);
    const kamieniceCoords: [number, number, number][] = [
      [1878, -3915, 0],
      [1892, -3915, 0],
      [1906, -3915, 0],
      [1920, -3915, 0],
      [1934, -3915, 0],
      [2120, -3915, 0],
      [2134, -3915, 0],
      [2148, -3915, 0],
      [2162, -3915, 0],
      [2176, -3915, 0],
      [2125, -3765, 0],
      [2140, -3765, 0],
      [2155, -3765, 0],
      [2170, -3765, 0],
      [2185, -3765, 0],
      [1895, -3850, Math.PI / 2],
      [1895, -3835, Math.PI / 2],
      [2205, -3855, Math.PI / 2],
      [2205, -3840, Math.PI / 2],
      [2205, -3825, Math.PI / 2],
    ];
    kamieniceCoords.forEach(([kx, kz, krot], idx) => {
      if (!isClearForBuilding(kx, kz, 7.5)) return;
      const ky = freeRoamHeightAt(kx, kz);
      const kg = new THREE.Group();
      kg.position.set(kx, ky, kz);
      kg.rotation.y = krot;
      const hScale = 0.85 + (idx % 4) * 0.12;
      const body = new THREE.Mesh(kamGeo, gdPlasterMats[idx % gdPlasterMats.length]);
      body.scale.y = hScale;
      body.position.y = 8 * hScale;
      body.castShadow = true;
      const roof = new THREE.Mesh(kamGableGeo, idx % 2 === 0 ? gdBrickMat : darkSlateMat);
      roof.position.y = 16 * hScale + 3.4;
      roof.rotation.y = Math.PI / 4;
      kg.add(body, roof);
      group.add(kg);
      colliders?.registerBox(kx, kz, 5.4, 6.6, krot, ky - 2, ky + 20);
    });

    // ZABYTEK 4: Stocznia Gdańska (Gdańsk Shipyard Cranes at 2345..2455, -3975)
    const craneLegGeo = new THREE.BoxGeometry(1.8, 42, 1.8);
    const craneBoomGeo = new THREE.BoxGeometry(38, 3.6, 3.2);
    const craneCabGeo = new THREE.BoxGeometry(6.5, 5.5, 4.8);
    geometries.push(craneLegGeo, craneBoomGeo, craneCabGeo);
    [
      [2345, -3965, 0.15, true],
      [2405, -3975, -0.1, false],
      [2465, -3960, 0.25, true],
    ].forEach(([cx, cz, ry, isTeal]) => {
      const cy = freeRoamHeightAt(cx as number, cz as number);
      const cg = new THREE.Group();
      cg.position.set(cx as number, cy, cz as number);
      cg.rotation.y = ry as number;
      const cMat = isTeal ? gdShipyardTealMat : gdShipyardOrangeMat;
      [-4.2, 4.2].forEach((lx) => {
        const leg = new THREE.Mesh(craneLegGeo, cMat);
        leg.position.set(lx, 21, 0);
        leg.rotation.z = lx < 0 ? -0.08 : 0.08;
        leg.castShadow = true;
        cg.add(leg);
      });
      const cab = new THREE.Mesh(craneCabGeo, cMat);
      cab.position.set(0, 42, 0);
      const boom = new THREE.Mesh(craneBoomGeo, isTeal ? gdShipyardOrangeMat : gdShipyardTealMat);
      boom.position.set(4, 44.5, 0);
      boom.rotation.z = 0.16;
      boom.castShadow = true;
      cg.add(cab, boom);
      group.add(cg);
      colliders?.registerBox(cx as number, cz as number, 6.2, 2.4, ry as number, cy - 2, cy + 48);
    });

    // Baltic Sea Freighters & Yachts anchored off the Gdańsk Coast
    const shipHullGeo = new THREE.BoxGeometry(18, 9, 78);
    const shipBridgeGeo = new THREE.BoxGeometry(15, 13, 14);
    const shipCargoGeo = new THREE.BoxGeometry(14, 7, 44);
    geometries.push(shipHullGeo, shipBridgeGeo, shipCargoGeo);
    [
      [2380, -4560, 1.38],
      [1760, -4820, -1.15],
      [2720, -5120, 0.45],
    ].forEach(([sx, sz, sry]) => {
      const sg = new THREE.Group();
      sg.position.set(sx, -0.4, sz);
      sg.rotation.y = sry;
      const hull = new THREE.Mesh(shipHullGeo, gdBrickMat);
      hull.position.y = 3.2;
      hull.castShadow = true;
      const bridge = new THREE.Mesh(shipBridgeGeo, gdWhiteMat);
      bridge.position.set(0, 13, 24);
      const cargo = new THREE.Mesh(shipCargoGeo, gdShipyardTealMat);
      cargo.position.set(0, 10.5, -8);
      sg.add(hull, bridge, cargo);
      group.add(sg);
    });

    // Latarnia Morska (Red & White Striped Baltic Lighthouse on NW headland 1735, -4085)
    const lhY = freeRoamHeightAt(1735, -4085);
    const lhGrp = new THREE.Group();
    lhGrp.position.set(1735, lhY, -4085);
    const lhBaseGeo = new THREE.CylinderGeometry(4.2, 5.2, 16, 14);
    const lhTopGeo = new THREE.CylinderGeometry(3.2, 4.2, 16, 14);
    const lhLampGeo = new THREE.CylinderGeometry(2.6, 2.6, 4.2, 12);
    const lhCapGeo = new THREE.ConeGeometry(3.6, 4.5, 12);
    geometries.push(lhBaseGeo, lhTopGeo, lhLampGeo, lhCapGeo);
    const lhBase = new THREE.Mesh(lhBaseGeo, gdWhiteMat);
    lhBase.position.y = 8;
    lhBase.castShadow = true;
    const lhTop = new THREE.Mesh(lhTopGeo, lonRedMat);
    lhTop.position.y = 24;
    lhTop.castShadow = true;
    const lhLamp = new THREE.Mesh(lhLampGeo, goldNeonMat);
    lhLamp.position.y = 34;
    const lhCap = new THREE.Mesh(lhCapGeo, lonRedMat);
    lhCap.position.y = 38.2;
    lhGrp.add(lhBase, lhTop, lhLamp, lhCap);
    group.add(lhGrp);
    colliders?.registerCircle(1735, -4085, 5.2, lhY - 2, lhY + 40);

    // Gdańsk Beach Decor: Lifeguard Towers, Colorful Umbrellas & Sun Loungers along sandy shore
    const umbPoleGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.8, 6);
    const umbTopGeo = new THREE.ConeGeometry(2.1, 0.85, 8);
    const loungerGeo = new THREE.BoxGeometry(0.85, 0.28, 2.1);
    const towerDeckGeo = new THREE.BoxGeometry(3.4, 2.8, 3.4);
    const towerLegsGeo = new THREE.BoxGeometry(3.2, 3.5, 3.2);
    geometries.push(umbPoleGeo, umbTopGeo, loungerGeo, towerDeckGeo, towerLegsGeo);

    for (let bx = 1710; bx <= 2780; bx += 42) {
      if (Math.abs(bx - HORIZON_GDANSK_POS.x) < 28) continue;
      const bz = balticCoastZ(bx) + 34 + ((bx % 3) * 8);
      const by = freeRoamHeightAt(bx, bz);
      if (by < -0.15) continue;
      const ug = new THREE.Group();
      ug.position.set(bx, by, bz);
      const pole = new THREE.Mesh(umbPoleGeo, gdWhiteMat);
      pole.position.y = 1.4;
      const top = new THREE.Mesh(umbTopGeo, (Math.floor(bx / 42) % 2 === 0) ? lonRedMat : cyanNeonMat);
      top.position.y = 2.75;
      top.castShadow = true;
      const lg1 = new THREE.Mesh(loungerGeo, gdWhiteMat);
      lg1.position.set(-1.1, 0.15, 0.4);
      const lg2 = new THREE.Mesh(loungerGeo, gdWhiteMat);
      lg2.position.set(1.1, 0.15, 0.4);
      ug.add(pole, top, lg1, lg2);
      group.add(ug);
    }
    [1865, 2245, 2595].forEach((lx) => {
      const lz = balticCoastZ(lx) + 52;
      const ly = freeRoamHeightAt(lx, lz);
      const lt = new THREE.Group();
      lt.position.set(lx, ly, lz);
      const legs = new THREE.Mesh(towerLegsGeo, pierMat);
      legs.position.y = 1.75;
      const cabin = new THREE.Mesh(towerDeckGeo, gdWhiteMat);
      cabin.position.y = 4.6;
      const roof = new THREE.Mesh(umbTopGeo, lonRedMat);
      roof.scale.set(1.4, 1.4, 1.4);
      roof.position.y = 6.5;
      lt.add(legs, cabin, roof);
      group.add(lt);
      colliders?.registerBox(lx, lz, 1.8, 1.8, 0, ly - 2, ly + 7);
    });

    // Gdańsk Welcome Gantry on Southern Expressway (2050, -3610)
    {
      const ggY = freeRoamHeightAt(2050, -3610);
      const gdSignCanvas = document.createElement('canvas');
      gdSignCanvas.width = 512;
      gdSignCanvas.height = 128;
      const gCtx = gdSignCanvas.getContext('2d')!;
      gCtx.fillStyle = '#0c1b2e';
      gCtx.fillRect(0, 0, 512, 128);
      gCtx.fillStyle = '#0ea5e9';
      gCtx.fillRect(0, 108, 512, 20);
      gCtx.fillStyle = '#fef08a';
      gCtx.font = '900 40px "Chakra Petch", sans-serif';
      gCtx.textAlign = 'center';
      gCtx.fillText('GDAŃSK · MORZE BAŁTYCKIE', 256, 76);
      const gdTex = new THREE.CanvasTexture(gdSignCanvas);
      gdTex.colorSpace = THREE.SRGBColorSpace;
      textures.push(gdTex);
      const gdFaceMat = new THREE.MeshBasicMaterial({ map: gdTex });
      materials.push(gdFaceMat);
      const gdGantry = new THREE.Group();
      gdGantry.position.set(2050, ggY, -3610);
      const gpGeo = new THREE.BoxGeometry(0.9, 8.2, 0.9);
      const gbGeo = new THREE.BoxGeometry(21, 2.4, 0.8);
      geometries.push(gpGeo, gbGeo);
      const gpL = new THREE.Mesh(gpGeo, stageMat);
      gpL.position.set(-10, 4.1, 0);
      const gpR = new THREE.Mesh(gpGeo, stageMat);
      gpR.position.set(10, 4.1, 0);
      const gdBan = new THREE.Mesh(gbGeo, [stageMat, stageMat, stageMat, stageMat, gdFaceMat, gdFaceMat]);
      gdBan.position.set(0, 7.2, 0);
      gdGantry.add(gpL, gpR, gdBan);
      group.add(gdGantry);
    }

    // ==================== 6j. 7 WIOSEK, OZDOBY PRZYDROŻNE & ZAGĘSZCZENIE TERENU ====================
    {
      const plasterWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.88 });
      const timberDarkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
      const tileRedMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.84 });
      const slateDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
      const brickWarmMat = new THREE.MeshStandardMaterial({ color: 0x993d2d, roughness: 0.89 });
      const adobeWallMat = new THREE.MeshStandardMaterial({ color: 0xd6b087, roughness: 0.93 });
      const hayMat = new THREE.MeshStandardMaterial({ color: 0xd9a841, roughness: 0.95 });
      const siloMetalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.32 });
      const stationCanopyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.25 });
      const stationAccentMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.65,
        roughness: 0.35,
      });
      const pvPanelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.72, roughness: 0.2 });
      const mossStoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95, flatShading: true });
      const tentOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.82 });
      const tentTealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.82 });
      const fireEmissiveMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf97316,
        emissiveIntensity: 2.2,
      });
      materials.push(
        plasterWhiteMat,
        timberDarkMat,
        tileRedMat,
        slateDarkMat,
        brickWarmMat,
        adobeWallMat,
        hayMat,
        siloMetalMat,
        stationCanopyMat,
        stationAccentMat,
        pvPanelMat,
        mossStoneMat,
        tentOrangeMat,
        tentTealMat,
        fireEmissiveMat
      );

      const cotBodyGeo = new THREE.BoxGeometry(8.4, 4.2, 6.4);
      const cotRoofGeo = new THREE.ConeGeometry(6.3, 3.6, 4);
      const barnBodyGeo = new THREE.BoxGeometry(13.5, 6.2, 9.2);
      const barnRoofGeo = new THREE.ConeGeometry(9.6, 4.4, 4);
      const siloGeo = new THREE.CylinderGeometry(2.6, 2.6, 11.5, 14);
      const siloDomeGeo = new THREE.SphereGeometry(2.6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const hayGeo = new THREE.CylinderGeometry(1.15, 1.15, 1.65, 12);
      hayGeo.rotateZ(Math.PI / 2);
      const fenceGeo = new THREE.BoxGeometry(5.6, 1.15, 0.26);
      const chapelSpireGeo = new THREE.ConeGeometry(2.1, 8.5, 4);
      const pvGeo = new THREE.BoxGeometry(4.4, 0.14, 2.6);
      const pvStandGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.6, 6);
      const monolithGeo = new THREE.BoxGeometry(1.6, 5.4, 1.1);
      const tentGeo = new THREE.ConeGeometry(2.3, 2.1, 4);
      geometries.push(
        cotBodyGeo,
        cotRoofGeo,
        barnBodyGeo,
        barnRoofGeo,
        siloGeo,
        siloDomeGeo,
        hayGeo,
        fenceGeo,
        chapelSpireGeo,
        pvGeo,
        pvStandGeo,
        monolithGeo,
        tentGeo
      );

      const buildVillageCluster = (
        cx: number,
        cz: number,
        style: 'kaszuby' | 'highland' | 'lublin' | 'ranch' | 'andean' | 'taiga' | 'sakura'
      ) => {
        const wallMat =
          style === 'highland'
            ? mossStoneMat
            : style === 'ranch' || style === 'andean'
              ? adobeWallMat
              : style === 'taiga' || style === 'sakura'
                ? timberDarkMat
                : plasterWhiteMat;
        const roofMat =
          style === 'kaszuby' || style === 'taiga' || style === 'sakura' ? slateDarkMat : tileRedMat;

        const cottageOffsets: [number, number, number][] = [
          [-24, -18, 0.25],
          [22, -20, -0.35],
          [-26, 20, 1.1],
          [26, 18, -0.8],
          [0, -34, 0.05],
          [-46, -4, 0.6],
          [44, -6, -0.5],
        ];
        cottageOffsets.forEach(([ox, oz, rot]) => {
          const hx = cx + ox;
          const hz = cz + oz;
          if (!isClearForBuilding(hx, hz, 8)) return;
          const hy = freeRoamHeightAt(hx, hz);
          const cg = new THREE.Group();
          cg.position.set(hx, hy, hz);
          cg.rotation.y = rot;
          const body = new THREE.Mesh(cotBodyGeo, wallMat);
          body.position.y = 2.1;
          body.castShadow = true;
          body.receiveShadow = true;
          const roof = new THREE.Mesh(cotRoofGeo, roofMat);
          roof.position.y = 5.95;
          roof.rotation.y = Math.PI / 4;
          roof.castShadow = true;
          cg.add(body, roof);
          group.add(cg);
          colliders?.registerBox(hx, hz, 8.8, 6.8, rot, hy, hy + 8.0);
        });

        // Village Barn or Shrine Centerpiece
        const bx = cx + 8;
        const bz = cz + 30;
        if (isClearForBuilding(bx, bz, 11)) {
          const by = freeRoamHeightAt(bx, bz);
          const bg = new THREE.Group();
          bg.position.set(bx, by, bz);
          bg.rotation.y = 0.4;
          const bMesh = new THREE.Mesh(barnBodyGeo, style === 'sakura' ? timberDarkMat : brickWarmMat);
          bMesh.position.y = 3.1;
          bMesh.castShadow = true;
          const bRoof = new THREE.Mesh(barnRoofGeo, roofMat);
          bRoof.position.y = 8.2;
          bRoof.rotation.y = Math.PI / 4;
          bg.add(bMesh, bRoof);
          if (style === 'highland' || style === 'kaszuby' || style === 'lublin') {
            const spire = new THREE.Mesh(chapelSpireGeo, slateDarkMat);
            spire.position.set(0, 12.2, 0);
            spire.rotation.y = Math.PI / 4;
            bg.add(spire);
          }
          group.add(bg);
          colliders?.registerBox(bx, bz, 14, 9.6, 0.4, by, by + 13);
        }

        // Grain Silos for Farming / Ranch Villages
        if (style === 'lublin' || style === 'kaszuby' || style === 'ranch') {
          [
            [-14, 34],
            [-21, 34],
          ].forEach(([sxo, szo]) => {
            const sx = cx + sxo;
            const sz = cz + szo;
            if (!isClearForBuilding(sx, sz, 5)) return;
            const sy = freeRoamHeightAt(sx, sz);
            const sg = new THREE.Group();
            sg.position.set(sx, sy, sz);
            const cyl = new THREE.Mesh(siloGeo, siloMetalMat);
            cyl.position.y = 5.75;
            cyl.castShadow = true;
            const dome = new THREE.Mesh(siloDomeGeo, siloMetalMat);
            dome.position.y = 11.5;
            sg.add(cyl, dome);
            group.add(sg);
            colliders?.registerCircle(sx, sz, 2.8, sy, sy + 14.5);
          });
        }

        // Hay Bales & Paddock Fences around Village Outskirts
        for (let h = 0; h < 6; h++) {
          const ang = (h / 6) * Math.PI * 2 + 0.3;
          const hx = cx + Math.cos(ang) * 38;
          const hz = cz + Math.sin(ang) * 38;
          if (!isClearForBuilding(hx, hz, 3)) continue;
          const hy = freeRoamHeightAt(hx, hz);
          const hay = new THREE.Mesh(hayGeo, hayMat);
          hay.position.set(hx, hy + 1.15, hz);
          hay.rotation.y = ang + 0.5;
          hay.castShadow = true;
          group.add(hay);
          colliders?.registerCircle(hx, hz, 1.35, hy, hy + 2.5);
        }
        for (let f = 0; f < 4; f++) {
          const fx = cx - 34 + f * 12;
          const fz = cz - 36;
          if (!isClearForBuilding(fx, fz, 3)) continue;
          const fy = freeRoamHeightAt(fx, fz);
          const fen = new THREE.Mesh(fenceGeo, timberDarkMat);
          fen.position.set(fx, fy + 0.58, fz);
          group.add(fen);
          colliders?.registerBox(fx, fz, 5.6, 0.5, 0, fy, fy + 1.3);
        }
      };

      buildVillageCluster(2550, -3150, 'kaszuby');
      buildVillageCluster(-320, -1420, 'highland');
      buildVillageCluster(2860, -1080, 'lublin');
      buildVillageCluster(-2420, 2240, 'ranch');
      buildVillageCluster(-280, 2480, 'andean');
      buildVillageCluster(3420, -1580, 'taiga');
      buildVillageCluster(-3340, -1180, 'sakura');

      // 5 Roadside Fuel & Service Stations along Expressways
      const canopyGeo = new THREE.BoxGeometry(16, 1.1, 10);
      const canopyTrimGeo = new THREE.BoxGeometry(16.2, 0.45, 10.2);
      const pillarGeo = new THREE.BoxGeometry(0.6, 5.4, 0.6);
      const pumpGeo = new THREE.BoxGeometry(1.1, 2.2, 0.7);
      const kioskGeo = new THREE.BoxGeometry(10, 4.0, 5.5);
      geometries.push(canopyGeo, canopyTrimGeo, pillarGeo, pumpGeo, kioskGeo);
      [
        [-1180, -240, 0],
        [920, -1350, 0.3],
        [2940, -545, 1.55],
        [-2960, 240, 0.4],
        [1840, -3490, -0.25],
      ].forEach(([sx, sz, rot]) => {
        if (!isClearForBuilding(sx, sz, 11)) return;
        const sy = freeRoamHeightAt(sx, sz);
        const stGrp = new THREE.Group();
        stGrp.position.set(sx, sy, sz);
        stGrp.rotation.y = rot;
        const roof = new THREE.Mesh(canopyGeo, stationCanopyMat);
        roof.position.set(0, 5.4, 0);
        const trim = new THREE.Mesh(canopyTrimGeo, stationAccentMat);
        trim.position.set(0, 5.9, 0);
        stGrp.add(roof, trim);
        [-6, 6].forEach((px) => {
          [-3.4, 3.4].forEach((pz) => {
            const pil = new THREE.Mesh(pillarGeo, stationCanopyMat);
            pil.position.set(px, 2.7, pz);
            stGrp.add(pil);
          });
        });
        [-3.2, 0, 3.2].forEach((px) => {
          const pump = new THREE.Mesh(pumpGeo, stationAccentMat);
          pump.position.set(px, 1.1, 0);
          stGrp.add(pump);
        });
        const kiosk = new THREE.Mesh(kioskGeo, plasterWhiteMat);
        kiosk.position.set(0, 2.0, -9.2);
        kiosk.castShadow = true;
        stGrp.add(kiosk);
        group.add(stGrp);
        colliders?.registerBox(sx, sz, 10.6, 6.2, rot, sy, sy + 5.0);
      });

      // Desert Solar Power Farm (-1680, 1220)
      const pvPanels: { x: number; y: number; z: number }[] = [];
      for (let gx = -5; gx <= 5; gx++) {
        for (let gz = -4; gz <= 4; gz++) {
          const px = -1680 + gx * 8.5;
          const pz = 1220 + gz * 6.5;
          if (!isClearForBuilding(px, pz, 4)) continue;
          pvPanels.push({ x: px, y: freeRoamHeightAt(px, pz), z: pz });
        }
      }
      if (pvPanels.length > 0) {
        const pvInst = new THREE.InstancedMesh(pvGeo, pvPanelMat, pvPanels.length);
        const pvStandInst = new THREE.InstancedMesh(pvStandGeo, siloMetalMat, pvPanels.length);
        pvPanels.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 1.55, p.z);
          dummy.rotation.set(0.45, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          pvInst.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(p.x, p.y + 0.8, p.z);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          pvStandInst.setMatrixAt(idx, dummy.matrix);
          colliders?.registerBox(p.x, p.z, 4.4, 2.4, 0, p.y, p.y + 2.4);
        });
        pvInst.computeBoundingSphere();
        pvStandInst.computeBoundingSphere();
        group.add(pvInst, pvStandInst);
      }

      // 2nd Coastal Wind Turbine Farm near Gdańsk North Hills
      const cWindMastGeo = new THREE.CylinderGeometry(1.1, 2.2, 62, 12);
      const cWindBladeGeo = new THREE.BoxGeometry(2.1, 28, 0.45);
      const cWindHubGeo = new THREE.SphereGeometry(2.1, 12, 10);
      geometries.push(cWindMastGeo, cWindBladeGeo, cWindHubGeo);
      [
        [1520, -3380],
        [1630, -3340],
        [1740, -3310],
      ].forEach(([wx, wz], idx) => {
        if (!isClearForBuilding(wx, wz, 6)) return;
        const wy = freeRoamHeightAt(wx, wz);
        const wg = new THREE.Group();
        wg.position.set(wx, wy, wz);
        const mast = new THREE.Mesh(cWindMastGeo, stationCanopyMat);
        mast.position.y = 31;
        mast.castShadow = true;
        const hub = new THREE.Group();
        hub.position.set(0, 62, 1.5);
        hub.add(new THREE.Mesh(cWindHubGeo, stationCanopyMat));
        for (let b = 0; b < 3; b++) {
          const bl = new THREE.Mesh(cWindBladeGeo, stationCanopyMat);
          const ang = (b / 3) * Math.PI * 2;
          bl.position.set(Math.sin(ang) * 14, Math.cos(ang) * 14, 0);
          bl.rotation.z = -ang;
          hub.add(bl);
        }
        spinAnimTargets.push({ obj: hub, axis: 'z', speed: 0.72 + idx * 0.1 });
        wg.add(mast, hub);
        group.add(wg);
        colliders?.registerCircle(wx, wz, 2.5, wy, wy + 65);
      });

      // Ancient Standing Stones Circle (680, -1180)
      for (let s = 0; s < 10; s++) {
        const ang = (s / 10) * Math.PI * 2;
        const sx = 680 + Math.cos(ang) * 18;
        const sz = -1180 + Math.sin(ang) * 18;
        if (!isClearForBuilding(sx, sz, 3)) continue;
        const sy = freeRoamHeightAt(sx, sz);
        const stone = new THREE.Mesh(monolithGeo, mossStoneMat);
        stone.position.set(sx, sy + 2.5, sz);
        stone.rotation.set((Math.random() - 0.5) * 0.12, ang, (Math.random() - 0.5) * 0.12);
        stone.castShadow = true;
        group.add(stone);
        colliders?.registerBox(sx, sz, 1.7, 1.2, ang, sy, sy + 5.2);
      }

      // Lakeside & Baltic Dunes Campsites
      [
        [840, -970],
        [2420, -3720],
      ].forEach(([cx, cz]) => {
        if (!isClearForBuilding(cx, cz, 8)) return;
        const cy = freeRoamHeightAt(cx, cz);
        const fire = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), fireEmissiveMat);
        geometries.push(fire.geometry);
        fire.position.set(cx, cy + 0.35, cz);
        group.add(fire);
        [
          [-4.8, -3.5, 0.6, tentOrangeMat],
          [5.2, -2.4, -0.5, tentTealMat],
          [-2.0, 5.4, 2.4, tentOrangeMat],
          [4.2, 4.8, -2.2, tentTealMat],
        ].forEach(([tx, tz, rot, mat]) => {
          const px = cx + (tx as number);
          const pz = cz + (tz as number);
          const py = freeRoamHeightAt(px, pz);
          const tent = new THREE.Mesh(tentGeo, mat as THREE.Material);
          tent.position.set(px, py + 1.0, pz);
          tent.rotation.y = (rot as number) + Math.PI / 4;
          tent.castShadow = true;
          group.add(tent);
          colliders?.registerCircle(px, pz, 2.0, py, py + 2.2);
        });
      });

      // Denser Biome Groves (Pine / Sakura / Taiga / Coastal) across Unused Terrain Sectors
      const extraTreePts: { x: number; y: number; z: number; scale: number; tint: THREE.Color }[] = [];
      for (let t = 0; t < 2400 && extraTreePts.length < 750; t++) {
        const tx = -4100 + Math.random() * 8200;
        const tz = -4200 + Math.random() * 8400;
        const bio = freeRoamBiomeAt(tx, tz);
        if (
          bio === 'desert' ||
          bio === 'volcano' ||
          bio === 'beach' ||
          bio === 'gdansk' ||
          bio === 'london' ||
          bio === 'los_angeles' ||
          bio === 'edinburgh' ||
          bio === 'lublin' ||
          bio === 'arequipa' ||
          bio === 'moscow' ||
          bio === 'tokyo' ||
          bio === 'mountain_city'
        ) {
          continue;
        }
        if (Math.hypot(tx, tz) < 110) continue;
        if (!isClearForBuilding(tx, tz, 6.5)) continue;
        const ty = freeRoamHeightAt(tx, tz);
        if (ty < 0.8) continue;
        const tint =
          bio === 'mountains'
            ? new THREE.Color(0.11, 0.28, 0.19)
            : bio === 'canyon'
              ? new THREE.Color(0.42, 0.45, 0.2)
              : bio === 'jungle'
                ? new THREE.Color(0.12, 0.42, 0.16)
                : new THREE.Color(0.18, 0.4, 0.2);
        extraTreePts.push({ x: tx, y: ty, z: tz, scale: 0.8 + Math.random() * 1.15, tint });
      }
      if (extraTreePts.length > 0) {
        const exTrunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 3.0, 6);
        const exCrownGeo = new THREE.ConeGeometry(2.5, 6.4, 7);
        const exTrunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.94 });
        const exCrownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
        geometries.push(exTrunkGeo, exCrownGeo);
        materials.push(exTrunkMat, exCrownMat);
        const exTrunks = new THREE.InstancedMesh(exTrunkGeo, exTrunkMat, extraTreePts.length);
        const exCrowns = new THREE.InstancedMesh(exCrownGeo, exCrownMat, extraTreePts.length);
        extraTreePts.forEach((tp, idx) => {
          dummy.rotation.set(0, Math.random() * Math.PI, 0);
          dummy.scale.set(tp.scale, tp.scale, tp.scale);
          dummy.position.set(tp.x, tp.y + 1.5 * tp.scale, tp.z);
          dummy.updateMatrix();
          exTrunks.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(tp.x, tp.y + 5.2 * tp.scale, tp.z);
          dummy.updateMatrix();
          exCrowns.setMatrixAt(idx, dummy.matrix);
          exCrowns.setColorAt(idx, tp.tint);
          colliders?.registerCircle(tp.x, tp.z, 0.6 * tp.scale, tp.y, tp.y + 7 * tp.scale);
        });
        exTrunks.computeBoundingSphere();
        exCrowns.computeBoundingSphere();
        group.add(exTrunks, exCrowns);
      }

      // Scattered Roadside Hay Bales & Wilderness Boulders
      const wildRocks: { x: number; y: number; z: number; s: number }[] = [];
      for (let r = 0; r < 600 && wildRocks.length < 220; r++) {
        const rx = -4100 + Math.random() * 8200;
        const rz = -4200 + Math.random() * 8400;
        const rBio = freeRoamBiomeAt(rx, rz);
        if (rBio === 'beach' || rBio === 'gdansk' || rBio === 'london' || rBio === 'los_angeles' || rBio === 'tokyo' || rBio === 'moscow') continue;
        if (Math.hypot(rx, rz) < 110) continue;
        if (!isClearForBuilding(rx, rz, 5)) continue;
        const ry = freeRoamHeightAt(rx, rz);
        if (ry < 0.4) continue;
        wildRocks.push({ x: rx, y: ry, z: rz, s: 1.0 + Math.random() * 2.4 });
      }
      if (wildRocks.length > 0) {
        const wRockGeo = new THREE.DodecahedronGeometry(1.4, 0);
        geometries.push(wRockGeo);
        const wRockInst = new THREE.InstancedMesh(wRockGeo, mossStoneMat, wildRocks.length);
        wildRocks.forEach((rk, idx) => {
          dummy.position.set(rk.x, rk.y + rk.s * 0.4, rk.z);
          dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
          dummy.scale.set(rk.s * 1.25, rk.s * 0.78, rk.s * 1.1);
          dummy.updateMatrix();
          wRockInst.setMatrixAt(idx, dummy.matrix);
          colliders?.registerCircle(rk.x, rk.z, rk.s * 1.1, rk.y, rk.y + rk.s * 1.4);
        });
        wRockInst.computeBoundingSphere();
        group.add(wRockInst);
      }
    }

    // ==================== 6k. MASSIVELY EXPANDED PROCEDURAL CITY DISTRICTS (11 METROPOLISES) ====================
    {
      interface DistrictBuilding {
        x: number;
        y: number;
        z: number;
        w: number;
        h: number;
        d: number;
        rot: number;
        tint: number;
        isTower: boolean;
      }
      const districtDefs: {
        cx: number;
        cz: number;
        rx: number;
        rz: number;
        count: number;
        palette: number[];
        minH: number;
        maxH: number;
        minW: number;
        maxW: number;
        towerChance: number;
        guardThames?: boolean;
        guardLagoon?: boolean;
        guardBaltic?: boolean;
      }[] = [
        { cx: HORIZON_LONDON_POS.x, cz: HORIZON_LONDON_POS.z, rx: 520, rz: 460, count: 44, palette: [0x64748b, 0x994b3c, 0xc2aa82, 0x334155], minH: 22, maxH: 96, minW: 18, maxW: 32, towerChance: 0.65, guardThames: true },
        { cx: HORIZON_MOSCOW_POS.x, cz: HORIZON_MOSCOW_POS.z, rx: 480, rz: 360, count: 42, palette: [0x992b24, 0xded5c3, 0x475569, 0x7dd3fc], minH: 24, maxH: 118, minW: 18, maxW: 30, towerChance: 0.6 },
        { cx: HORIZON_TOKYO_POS.x, cz: HORIZON_TOKYO_POS.z, rx: 480, rz: 420, count: 44, palette: [0x1e293b, 0x38bdf8, 0xf472b6, 0x0f172a], minH: 26, maxH: 128, minW: 16, maxW: 28, towerChance: 0.85 },
        { cx: HORIZON_LOS_ANGELES_POS.x, cz: HORIZON_LOS_ANGELES_POS.z, rx: 440, rz: 340, count: 38, palette: [0xd6cfc2, 0x94a3b8, 0x38bdf8, 0xf59e0b], minH: 18, maxH: 98, minW: 18, maxW: 30, towerChance: 0.62 },
        { cx: HORIZON_LUBLIN_POS.x, cz: HORIZON_LUBLIN_POS.z, rx: 380, rz: 300, count: 34, palette: [0xefe7d6, 0xb85b42, 0xe2c799, 0x94a3b8], minH: 13, maxH: 34, minW: 16, maxW: 26, towerChance: 0.25 },
        { cx: HORIZON_EDINBURGH_POS.x, cz: HORIZON_EDINBURGH_POS.z, rx: 240, rz: 240, count: 28, palette: [0x9c8c74, 0x7c746a, 0xb8a88f, 0x475569], minH: 14, maxH: 30, minW: 15, maxW: 25, towerChance: 0.2 },
        { cx: HORIZON_GDANSK_POS.x, cz: HORIZON_GDANSK_POS.z + 85, rx: 410, rz: 240, count: 34, palette: [0x9c3d28, 0xfef3c7, 0xfecaca, 0xbae6fd, 0xfed7aa], minH: 14, maxH: 34, minW: 12, maxW: 22, towerChance: 0.22, guardBaltic: true },
        { cx: HORIZON_SANDY_SHORES_POS.x, cz: HORIZON_SANDY_SHORES_POS.z, rx: 340, rz: 280, count: 26, palette: [0xd6b087, 0xc2956e, 0xe2c799, 0x9ca3af], minH: 7, maxH: 18, minW: 12, maxW: 22, towerChance: 0.08 },
        { cx: HORIZON_DZBENIN_POS.x, cz: HORIZON_DZBENIN_POS.z, rx: 280, rz: 250, count: 24, palette: [0xd9b88c, 0x8b5a2b, 0xc2a878, 0x6b7280], minH: 8, maxH: 20, minW: 12, maxW: 20, towerChance: 0.1, guardLagoon: true },
        { cx: HORIZON_AREQUIPA_POS.x, cz: HORIZON_AREQUIPA_POS.z, rx: 280, rz: 250, count: 28, palette: [0xf2ece1, 0xe4dac8, 0xd8cbb8, 0xc8b9a6], minH: 9, maxH: 22, minW: 13, maxW: 22, towerChance: 0.12 },
        { cx: HORIZON_MOUNTAIN_CITY_POS.x, cz: HORIZON_MOUNTAIN_CITY_POS.z, rx: 205, rz: 195, count: 20, palette: [0xf1ece1, 0x6d4226, 0x8b5a2b, 0x646b75], minH: 8, maxH: 18, minW: 12, maxW: 19, towerChance: 0.05 },
      ];

      let rngState = 48271;
      const nextRand = () => {
        rngState = (rngState * 16807) % 2147483647;
        return (rngState - 1) / 2147483646;
      };

      const stdBuildings: DistrictBuilding[] = [];
      const towerBuildings: DistrictBuilding[] = [];
      const placedXY: [number, number][] = [];

      districtDefs.forEach((d) => {
        let added = 0;
        for (let attempt = 0; attempt < d.count * 12 && added < d.count; attempt++) {
          const bx = d.cx + (nextRand() * 2 - 1) * d.rx;
          const bz = d.cz + (nextRand() * 2 - 1) * d.rz;
          if (d.guardThames && Math.abs(bz + 1840) < 62) continue;
          if (d.guardLagoon && Math.hypot(bx - 2660, bz - 1620) < 155) continue;
          if (d.guardBaltic && bz < -3990) continue;
          if (bx < -4040) continue;
          if (!isClearForBuilding(bx, bz, 15.5)) continue;

          let tooClose = false;
          for (let k = 0; k < placedXY.length; k++) {
            const dx = bx - placedXY[k][0];
            const dz = bz - placedXY[k][1];
            if (dx * dx + dz * dz < 26 * 26) {
              tooClose = true;
              break;
            }
          }
          if (tooClose) continue;

          const by = freeRoamHeightAt(bx, bz);
          if (by < -0.2) continue;

          const w = d.minW + nextRand() * (d.maxW - d.minW);
          const depth = d.minW + nextRand() * (d.maxW - d.minW);
          const h = d.minH + nextRand() * (d.maxH - d.minH);
          const rot = Math.floor(nextRand() * 4) * (Math.PI / 2);
          const tint = d.palette[Math.floor(nextRand() * d.palette.length)];
          const isTower = nextRand() < d.towerChance;

          const entry: DistrictBuilding = { x: bx, y: by, z: bz, w, h, d: depth, rot, tint, isTower };
          if (isTower) towerBuildings.push(entry);
          else stdBuildings.push(entry);
          placedXY.push([bx, bz]);
          added++;
        }
      });

      const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      geometries.push(unitBoxGeo);
      const col = new THREE.Color();

      if (stdBuildings.length > 0) {
        const stdInst = new THREE.InstancedMesh(unitBoxGeo, blockMat, stdBuildings.length);
        const stdRoofInst = new THREE.InstancedMesh(unitBoxGeo, darkSlateMat, stdBuildings.length);
        stdBuildings.forEach((b, idx) => {
          dummy.position.set(b.x, b.y + b.h * 0.5, b.z);
          dummy.rotation.set(0, b.rot, 0);
          dummy.scale.set(b.w, b.h, b.d);
          dummy.updateMatrix();
          stdInst.setMatrixAt(idx, dummy.matrix);
          col.setHex(b.tint);
          stdInst.setColorAt(idx, col);

          dummy.position.set(b.x, b.y + b.h + 0.45, b.z);
          dummy.scale.set(b.w + 0.7, 0.9, b.d + 0.7);
          dummy.updateMatrix();
          stdRoofInst.setMatrixAt(idx, dummy.matrix);

          colliders?.registerBox(b.x, b.z, b.w * 0.5, b.d * 0.5, b.rot, b.y - 2, b.y + b.h);
        });
        stdInst.castShadow = true;
        stdInst.receiveShadow = true;
        if (stdInst.instanceColor) stdInst.instanceColor.needsUpdate = true;
        stdInst.computeBoundingSphere();
        stdRoofInst.computeBoundingSphere();
        group.add(stdInst, stdRoofInst);
      }

      if (towerBuildings.length > 0) {
        const twrInst = new THREE.InstancedMesh(unitBoxGeo, lonTowerMat, towerBuildings.length);
        const twrRoofInst = new THREE.InstancedMesh(unitBoxGeo, darkSlateMat, towerBuildings.length);
        towerBuildings.forEach((b, idx) => {
          dummy.position.set(b.x, b.y + b.h * 0.5, b.z);
          dummy.rotation.set(0, b.rot, 0);
          dummy.scale.set(b.w, b.h, b.d);
          dummy.updateMatrix();
          twrInst.setMatrixAt(idx, dummy.matrix);
          col.setHex(b.tint);
          twrInst.setColorAt(idx, col);

          dummy.position.set(b.x, b.y + b.h + 0.55, b.z);
          dummy.scale.set(b.w + 0.6, 1.1, b.d + 0.6);
          dummy.updateMatrix();
          twrRoofInst.setMatrixAt(idx, dummy.matrix);

          colliders?.registerBox(b.x, b.z, b.w * 0.5, b.d * 0.5, b.rot, b.y - 2, b.y + b.h);
        });
        twrInst.castShadow = true;
        twrInst.receiveShadow = true;
        if (twrInst.instanceColor) twrInst.instanceColor.needsUpdate = true;
        twrInst.computeBoundingSphere();
        twrRoofInst.computeBoundingSphere();
        group.add(twrInst, twrRoofInst);
      }
    }

    // ==================== 6e. 10 HIDDEN HARD-TO-FIND EASTER EGGS (NO BEACON RINGS OR MAP PINS) ====================
    const eggGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.88,
      roughness: 0.18,
      emissive: 0xca8a04,
      emissiveIntensity: 0.35,
    });
    const eggChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.1 });
    materials.push(eggGoldMat, eggChromeMat);

    HORIZON_EASTER_EGGS.forEach((egg) => {
      const ey = freeRoamHeightAt(egg.x, egg.z);

      if (egg.id === 'ufo_sandy') {
        const ufoGrp = new THREE.Group();
        ufoGrp.position.set(egg.x, ey + 4.2, egg.z);
        ufoGrp.rotation.z = 0.24;
        const saucerGeo = new THREE.CylinderGeometry(4.2, 7.6, 1.6, 24);
        const domeGeo = new THREE.SphereGeometry(3.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
        geometries.push(saucerGeo, domeGeo);
        const saucer = new THREE.Mesh(saucerGeo, eggChromeMat);
        const dome = new THREE.Mesh(domeGeo, cyanNeonMat);
        dome.position.y = 0.7;
        ufoGrp.add(saucer, dome);
        group.add(ufoGrp);
        spinAnimTargets.push({ obj: ufoGrp, axis: 'y', speed: 0.7 });
      } else if (egg.id === 'monolith_desert') {
        const monoGeo = new THREE.BoxGeometry(2.2, 13.5, 0.85);
        const runeGeo = new THREE.BoxGeometry(0.26, 11.2, 0.95);
        geometries.push(monoGeo, runeGeo);
        const mono = new THREE.Mesh(monoGeo, eggChromeMat);
        mono.position.set(egg.x, ey + 6.75, egg.z);
        mono.rotation.y = 0.45;
        mono.castShadow = true;
        const rune = new THREE.Mesh(runeGeo, cyanNeonMat);
        rune.position.set(egg.x, ey + 6.75, egg.z);
        rune.rotation.y = 0.45;
        group.add(mono, rune);
        colliders?.registerBox(egg.x, egg.z, 1.3, 0.65, 0.45, ey - 2, ey + 15);
      } else if (egg.id === 'tdi_lublin') {
        const pedGeo = new THREE.BoxGeometry(4.6, 2.2, 4.6);
        const tdiSpinGrp = new THREE.Group();
        tdiSpinGrp.position.set(egg.x, ey + 5.0, egg.z);
        const snailGeo = new THREE.TorusGeometry(2.0, 0.78, 14, 28);
        const pipeGeo = new THREE.CylinderGeometry(0.7, 0.7, 3.4, 12);
        geometries.push(pedGeo, snailGeo, pipeGeo);
        const ped = new THREE.Mesh(pedGeo, stoneMat);
        ped.position.set(egg.x, ey + 1.1, egg.z);
        const snail = new THREE.Mesh(snailGeo, eggGoldMat);
        const pipe = new THREE.Mesh(pipeGeo, eggGoldMat);
        pipe.position.set(2.0, 1.0, 0);
        tdiSpinGrp.add(snail, pipe);
        group.add(ped, tdiSpinGrp);
        spinAnimTargets.push({ obj: tdiSpinGrp, axis: 'y', speed: 0.8 });
        colliders?.registerBox(egg.x, egg.z, 2.4, 2.4, 0, ey - 2, ey + 8);
      } else if (egg.id === 'la_pacific_idol') {
        const idolGrp = new THREE.Group();
        idolGrp.position.set(egg.x, ey, egg.z);
        const baseGeo = new THREE.CylinderGeometry(3.4, 4.2, 1.6, 12);
        const shaftGeo = new THREE.CylinderGeometry(1.4, 1.8, 7.5, 10);
        const starGeo = new THREE.OctahedronGeometry(2.4, 0);
        geometries.push(baseGeo, shaftGeo, starGeo);
        const base = new THREE.Mesh(baseGeo, stoneMat);
        base.position.y = 0.8;
        const shaft = new THREE.Mesh(shaftGeo, eggGoldMat);
        shaft.position.y = 5.3;
        const star = new THREE.Mesh(starGeo, goldNeonMat);
        star.position.y = 10.6;
        idolGrp.add(base, shaft, star);
        group.add(idolGrp);
        spinAnimTargets.push({ obj: star, axis: 'y', speed: 0.9 });
        colliders?.registerCircle(egg.x, egg.z, 3.8, ey - 2, ey + 12);
      } else if (egg.id === 'lake_secret_islet') {
        const cupGrp = new THREE.Group();
        cupGrp.position.set(egg.x, ey + 4.4, egg.z);
        const daisGeo = new THREE.CylinderGeometry(4.2, 5.2, 1.6, 16);
        const stemGeo = new THREE.CylinderGeometry(0.9, 1.5, 3.2, 12);
        const bowlGeo = new THREE.CylinderGeometry(3.2, 1.2, 3.8, 16);
        geometries.push(daisGeo, stemGeo, bowlGeo);
        const dais = new THREE.Mesh(daisGeo, stoneMat);
        dais.position.set(egg.x, ey + 0.8, egg.z);
        const stem = new THREE.Mesh(stemGeo, eggGoldMat);
        stem.position.y = -1.2;
        const bowl = new THREE.Mesh(bowlGeo, eggGoldMat);
        bowl.position.y = 1.6;
        cupGrp.add(stem, bowl);
        group.add(dais, cupGrp);
        spinAnimTargets.push({ obj: cupGrp, axis: 'y', speed: 0.7 });
        colliders?.registerCircle(egg.x, egg.z, 4.6, ey - 2, ey + 8);
      } else if (egg.id === 'volcano_crystal') {
        const crysGrp = new THREE.Group();
        crysGrp.position.set(egg.x, ey + 6.5, egg.z);
        const crysGeo = new THREE.OctahedronGeometry(3.8, 0);
        geometries.push(crysGeo);
        const crys = new THREE.Mesh(crysGeo, pinkNeonMat);
        crys.scale.set(0.75, 1.65, 0.75);
        crysGrp.add(crys);
        group.add(crysGrp);
        spinAnimTargets.push({ obj: crysGrp, axis: 'y', speed: 1.1 });
      } else if (egg.id === 'mountain_peak_axe') {
        const peakGrp = new THREE.Group();
        peakGrp.position.set(egg.x, ey, egg.z);
        const cairnGeo = new THREE.CylinderGeometry(2.2, 3.4, 2.2, 8);
        const poleGeo = new THREE.CylinderGeometry(0.24, 0.28, 9.5, 8);
        const pickGeo = new THREE.BoxGeometry(4.2, 0.65, 0.65);
        geometries.push(cairnGeo, poleGeo, pickGeo);
        const cairn = new THREE.Mesh(cairnGeo, mtnGraniteMat);
        cairn.position.y = 1.1;
        const pole = new THREE.Mesh(poleGeo, eggGoldMat);
        pole.position.y = 6.2;
        const pick = new THREE.Mesh(pickGeo, eggGoldMat);
        pick.position.y = 10.6;
        pick.rotation.z = 0.22;
        peakGrp.add(cairn, pole, pick);
        group.add(peakGrp);
        colliders?.registerCircle(egg.x, egg.z, 2.8, ey - 2, ey + 11);
      } else if (egg.id === 'canyon_totem') {
        const totGrp = new THREE.Group();
        totGrp.position.set(egg.x, ey, egg.z);
        const tBaseGeo = new THREE.BoxGeometry(3.8, 2.4, 3.8);
        const tColGeo = new THREE.CylinderGeometry(1.15, 1.35, 8.2, 8);
        const tWingGeo = new THREE.BoxGeometry(6.8, 1.1, 0.9);
        const tHeadGeo = new THREE.OctahedronGeometry(1.75, 0);
        geometries.push(tBaseGeo, tColGeo, tWingGeo, tHeadGeo);
        const tBase = new THREE.Mesh(tBaseGeo, stoneMat);
        tBase.position.y = 1.2;
        const tCol = new THREE.Mesh(tColGeo, eggGoldMat);
        tCol.position.y = 6.4;
        const tWing = new THREE.Mesh(tWingGeo, eggGoldMat);
        tWing.position.y = 8.4;
        const tHead = new THREE.Mesh(tHeadGeo, goldNeonMat);
        tHead.position.y = 11.4;
        totGrp.add(tBase, tCol, tWing, tHead);
        group.add(totGrp);
        colliders?.registerCircle(egg.x, egg.z, 2.4, ey - 2, ey + 12);
      } else if (egg.id === 'jungle_skull') {
        const skullGrp = new THREE.Group();
        skullGrp.position.set(egg.x, ey, egg.z);
        const altarGeo = new THREE.BoxGeometry(6.2, 2.6, 6.2);
        const craniumGeo = new THREE.SphereGeometry(2.3, 14, 12);
        const jawGeo = new THREE.BoxGeometry(2.4, 1.3, 2.4);
        geometries.push(altarGeo, craniumGeo, jawGeo);
        const altar = new THREE.Mesh(altarGeo, stoneMat);
        altar.position.y = 1.3;
        const cranium = new THREE.Mesh(craniumGeo, eggGoldMat);
        cranium.position.y = 5.4;
        const jaw = new THREE.Mesh(jawGeo, eggGoldMat);
        jaw.position.set(0, 3.8, 0.6);
        skullGrp.add(altar, cranium, jaw);
        group.add(skullGrp);
        spinAnimTargets.push({ obj: cranium, axis: 'y', speed: 0.65 });
        colliders?.registerBox(egg.x, egg.z, 3.2, 3.2, 0, ey - 2, ey + 8);
      } else if (egg.id === 'arctic_capsule') {
        const capGrp = new THREE.Group();
        capGrp.position.set(egg.x, ey, egg.z);
        const icePlinthGeo = new THREE.CylinderGeometry(4.0, 5.2, 2.2, 7);
        const podGeo = new THREE.CylinderGeometry(1.9, 1.9, 5.8, 12);
        const coreGeo = new THREE.OctahedronGeometry(2.2, 0);
        geometries.push(icePlinthGeo, podGeo, coreGeo);
        const icePlinth = new THREE.Mesh(icePlinthGeo, mtnSnowRoofMat);
        icePlinth.position.y = 1.1;
        const pod = new THREE.Mesh(podGeo, eggChromeMat);
        pod.position.y = 5.0;
        const core = new THREE.Mesh(coreGeo, cyanNeonMat);
        core.position.y = 9.4;
        capGrp.add(icePlinth, pod, core);
        group.add(capGrp);
        spinAnimTargets.push({ obj: core, axis: 'y', speed: 1.0 });
        colliders?.registerCircle(egg.x, egg.z, 4.4, ey - 2, ey + 11);
      }
    });

    // ==================== 7. BIOME FESTIVAL OUTPOSTS (TUNING & CAR SWAP IN EVERY TERRAIN) ====================
    const festPadGeo = new THREE.CircleGeometry(30, 32);
    festPadGeo.rotateX(-Math.PI / 2);
    const festRingGeo = new THREE.RingGeometry(15.5, 17.5, 36);
    festRingGeo.rotateX(-Math.PI / 2);
    const festBayGeo = new THREE.BoxGeometry(20, 6.2, 9.5);
    const festRoofNeonGeo = new THREE.BoxGeometry(20.6, 0.55, 10.1);
    const festArchPillarGeo = new THREE.BoxGeometry(0.85, 8.2, 0.85);
    const festArchTopGeo = new THREE.BoxGeometry(22, 1.25, 1.1);
    geometries.push(
      festPadGeo,
      festRingGeo,
      festBayGeo,
      festRoofNeonGeo,
      festArchPillarGeo,
      festArchTopGeo
    );

    HORIZON_FESTIVALS.forEach((f, idx) => {
      const fy = freeRoamHeightAt(f.x, f.z);
      // Glowing trigger ring at every Festival (including Hub) so players visually see where to press F
      const ring = new THREE.Mesh(festRingGeo, idx % 2 === 0 ? cyanNeonMat : pinkNeonMat);
      ring.position.set(f.x, fy + 0.08, f.z);
      group.add(ring);

      if (f.id === 'fest_highlands') return; // Hub already has its huge plaza & main stage

      const fGrp = new THREE.Group();
      fGrp.position.set(f.x, fy, f.z);
      fGrp.rotation.y = f.yaw;

      const pad = new THREE.Mesh(festPadGeo, plazaMat);
      pad.position.y = 0.035;
      pad.receiveShadow = true;

      // Festival Garage Bay / Service Pavilion offset cleanly behind trigger ring
      const bay = new THREE.Mesh(festBayGeo, stageMat);
      bay.position.set(0, 3.1, -21);
      bay.castShadow = true;
      const roofNeon = new THREE.Mesh(festRoofNeonGeo, idx % 2 === 0 ? pinkNeonMat : cyanNeonMat);
      roofNeon.position.set(0, 6.4, -21);

      // Horizon Welcome Archway
      const pL = new THREE.Mesh(festArchPillarGeo, stageMat);
      pL.position.set(-10.5, 4.1, -14);
      const pR = new THREE.Mesh(festArchPillarGeo, stageMat);
      pR.position.set(10.5, 4.1, -14);
      const topBar = new THREE.Mesh(festArchTopGeo, idx % 2 === 0 ? cyanNeonMat : goldNeonMat);
      topBar.position.set(0, 8.3, -14);

      fGrp.add(pad, bay, roofNeon, pL, pR, topBar);
      group.add(fGrp);
    });

    // ==================== 8. STREFA DRAGWAY (3.1 KM PRO DRAG STRIP + CHRISTMAS TREE) ====================
    const dragBaseY = freeRoamHeightAt(HORIZON_DRAG_POS.x, 0);
    const dragCenterZ = (HORIZON_DRAG_POS.startZ + HORIZON_DRAG_POS.endZ) * 0.5;
    const dragTotalLen = HORIZON_DRAG_POS.startZ - HORIZON_DRAG_POS.endZ + 60;
    const dragRoadCanvas = document.createElement('canvas');
    dragRoadCanvas.width = 512;
    dragRoadCanvas.height = 512;
    const dCtx = dragRoadCanvas.getContext('2d')!;
    dCtx.fillStyle = '#14171d';
    dCtx.fillRect(0, 0, 512, 512);
    // Dark rubberized VHT launch grooves for left & right drag lanes
    dCtx.fillStyle = 'rgba(4, 6, 9, 0.72)';
    dCtx.fillRect(72, 0, 128, 512);
    dCtx.fillRect(312, 0, 128, 512);
    // Outer white boundary lines + center yellow divider
    dCtx.fillStyle = '#f8fafc';
    dCtx.fillRect(10, 0, 8, 512);
    dCtx.fillRect(494, 0, 8, 512);
    dCtx.fillStyle = '#facc15';
    dCtx.fillRect(252, 0, 8, 512);
    const dragRoadTex = new THREE.CanvasTexture(dragRoadCanvas);
    dragRoadTex.colorSpace = THREE.SRGBColorSpace;
    dragRoadTex.wrapS = THREE.RepeatWrapping;
    dragRoadTex.wrapT = THREE.RepeatWrapping;
    dragRoadTex.repeat.set(1, 64);
    dragRoadTex.anisotropy = maxAnisotropy;
    textures.push(dragRoadTex);

    const dragStripMat = new THREE.MeshStandardMaterial({
      map: dragRoadTex,
      roughness: 0.62,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materials.push(dragStripMat);

    const dragStripGeo = new THREE.PlaneGeometry(HORIZON_DRAG_POS.halfWidth * 2, dragTotalLen);
    dragStripGeo.rotateX(-Math.PI / 2);
    geometries.push(dragStripGeo);
    const dragStripMesh = new THREE.Mesh(dragStripGeo, dragStripMat);
    dragStripMesh.position.set(HORIZON_DRAG_POS.x, dragBaseY + 0.04, dragCenterZ);
    dragStripMesh.receiveShadow = true;
    group.add(dragStripMesh);

    // Drag Start Staging Box & Finish Line Checkered Strips
    const dragStartPadGeo = new THREE.PlaneGeometry(HORIZON_DRAG_POS.halfWidth * 2, 4.5);
    dragStartPadGeo.rotateX(-Math.PI / 2);
    const dragGuardGeo = new THREE.BoxGeometry(0.65, 1.15, dragTotalLen);
    const dragStandGeo = new THREE.BoxGeometry(12, 7.5, 85);
    const dragTowerGeo = new THREE.BoxGeometry(10, 16, 12);
    geometries.push(dragStartPadGeo, dragGuardGeo, dragStandGeo, dragTowerGeo);

    const startLineBox = new THREE.Mesh(dragStartPadGeo, goldNeonMat);
    startLineBox.position.set(HORIZON_DRAG_POS.x, dragBaseY + 0.06, HORIZON_DRAG_POS.startZ);
    const finishLineBox = new THREE.Mesh(dragStartPadGeo, cyanNeonMat);
    finishLineBox.position.set(HORIZON_DRAG_POS.x, dragBaseY + 0.06, HORIZON_DRAG_POS.finishZ);
    group.add(startLineBox, finishLineBox);

    // Concrete Side Barriers flanking Dragway (with collider registration)
    [-HORIZON_DRAG_POS.halfWidth - 1.2, HORIZON_DRAG_POS.halfWidth + 1.2].forEach((offsetX) => {
      const gx = HORIZON_DRAG_POS.x + offsetX;
      const barrier = new THREE.Mesh(dragGuardGeo, curbMat);
      barrier.position.set(gx, dragBaseY + 0.58, dragCenterZ);
      barrier.castShadow = true;
      group.add(barrier);
      colliders?.registerBox(gx, dragCenterZ, 0.55, dragTotalLen * 0.5, 0, dragBaseY - 2, dragBaseY + 5);
    });

    // Spectator Grandstands & Race Control Timing Tower alongside Dragway
    [820, 420, -240, -1720].forEach((sz) => {
      const gx = HORIZON_DRAG_POS.x + 28;
      const stand = new THREE.Mesh(dragStandGeo, lonMatSlate);
      stand.position.set(gx, dragBaseY + 3.75, sz);
      stand.castShadow = true;
      group.add(stand);
      colliders?.registerBox(gx, sz, 6.2, 42.5, 0, dragBaseY - 2, dragBaseY + 12);
    });
    const timingTower = new THREE.Mesh(dragTowerGeo, stageMat);
    timingTower.position.set(HORIZON_DRAG_POS.x + 27, dragBaseY + 8, HORIZON_DRAG_POS.startZ - 26);
    timingTower.castShadow = true;
    const timingGlass = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.2, 12.4), lonMatGlass);
    geometries.push(timingGlass.geometry);
    timingGlass.position.set(HORIZON_DRAG_POS.x + 27, dragBaseY + 12.8, HORIZON_DRAG_POS.startZ - 26);
    group.add(timingTower, timingGlass);
    colliders?.registerBox(
      HORIZON_DRAG_POS.x + 27,
      HORIZON_DRAG_POS.startZ - 26,
      5.2,
      6.2,
      0,
      dragBaseY - 2,
      dragBaseY + 18
    );

    // 5 Overhead Drag Distance & Finish Gantries (Start, 402m, 804m, 1609m, Finish V-Max)
    const dGantryPillarGeo = new THREE.BoxGeometry(0.85, 8.6, 0.85);
    const dGantryBeamGeo = new THREE.BoxGeometry(HORIZON_DRAG_POS.halfWidth * 2 + 4.5, 1.6, 0.9);
    const dStripGeo = new THREE.BoxGeometry(HORIZON_DRAG_POS.halfWidth * 2 + 2.5, 0.38, 1.0);
    geometries.push(dGantryPillarGeo, dGantryBeamGeo, dStripGeo);

    [
      { z: HORIZON_DRAG_POS.startZ, accent: goldNeonMat },
      { z: HORIZON_DRAG_POS.startZ - 402, accent: cyanNeonMat },
      { z: HORIZON_DRAG_POS.startZ - 804, accent: cyanNeonMat },
      { z: HORIZON_DRAG_POS.startZ - 1609, accent: pinkNeonMat },
      { z: HORIZON_DRAG_POS.finishZ, accent: pitGreenMat },
    ].forEach((dg) => {
      const gg = new THREE.Group();
      gg.position.set(HORIZON_DRAG_POS.x, dragBaseY, dg.z);
      [-HORIZON_DRAG_POS.halfWidth - 2.0, HORIZON_DRAG_POS.halfWidth + 2.0].forEach((px) => {
        const p = new THREE.Mesh(dGantryPillarGeo, stageMat);
        p.position.set(px, 4.3, 0);
        gg.add(p);
        colliders?.registerCircle(HORIZON_DRAG_POS.x + px, dg.z, 0.7, dragBaseY - 2, dragBaseY + 10);
      });
      const beam = new THREE.Mesh(dGantryBeamGeo, stageMat);
      beam.position.set(0, 8.2, 0);
      const neon = new THREE.Mesh(dStripGeo, dg.accent);
      neon.position.set(0, 7.5, 0);
      gg.add(beam, neon);
      group.add(gg);
    });

    // Animated 3D Drag Christmas Tree right at Staging Line (z = 908, x = 2280)
    const treePostGeo = new THREE.CylinderGeometry(0.18, 0.24, 5.2, 8);
    const treeBulbGeo = new THREE.SphereGeometry(0.24, 10, 8);
    geometries.push(treePostGeo, treeBulbGeo);
    const cTreeGrp = new THREE.Group();
    cTreeGrp.position.set(HORIZON_DRAG_POS.x, dragBaseY, HORIZON_DRAG_POS.startZ - 12);
    const cPole = new THREE.Mesh(treePostGeo, stageMat);
    cPole.position.y = 2.6;
    cTreeGrp.add(cPole);
    for (let b = 0; b < 3; b++) {
      const ambMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.25,
      });
      materials.push(ambMat);
      const amb = new THREE.Mesh(treeBulbGeo, ambMat);
      amb.position.set(0, 4.2 - b * 0.58, 0.22);
      cTreeGrp.add(amb);
      dragTreeLamps.amber.push(amb);
    }
    const grnMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 0.25,
    });
    materials.push(grnMat);
    const grn = new THREE.Mesh(treeBulbGeo, grnMat);
    grn.position.set(0, 2.35, 0.22);
    cTreeGrp.add(grn);
    dragTreeLamps.green.push(grn);
    group.add(cTreeGrp);

    // Autumn Birch, Golden Oak & Highland Pine trees scattered naturally across Highland Zones
    const hTrees: { x: number; y: number; z: number; scale: number; tint: THREE.Color }[] = [];
    for (let i = 0; i < 1200; i++) {
      const rx = -3800 + Math.random() * 7600;
      const rz = -4100 + Math.random() * 7900;
      const b = freeRoamBiomeAt(rx, rz);
      if (b !== 'highlands') continue;
      if (Math.hypot(rx, rz) < 110) continue;
      if (rx >= -625 && rx <= -240 && rz >= -625 && rz <= -265) continue;
      if (!isClearForBuilding(rx, rz, 7.5)) continue;

      const ry = freeRoamHeightAt(rx, rz);
      const rKind = Math.random();
      const tint =
        rKind < 0.34
          ? new THREE.Color(0.76, 0.38, 0.12)
          : rKind < 0.62
            ? new THREE.Color(0.74, 0.62, 0.16)
            : new THREE.Color(0.16, 0.36, 0.17);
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
        colliders?.registerCircle(tp.x, tp.z, 0.65 * tp.scale, tp.y, tp.y + 8 * tp.scale);
      });
      cLower.castShadow = true;
      cUpper.castShadow = true;
      trunks.computeBoundingSphere();
      cLower.computeBoundingSphere();
      cUpper.computeBoundingSphere();
      group.add(trunks, cLower, cUpper);
    }

    // Perimeter Giant Mountain Ridge surrounding Ultra-Mega ~12-13 km World (Open northern Baltic horizon for Gdańsk)
    const mtnGeo = new THREE.ConeGeometry(290, 390, 6);
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x3b4840, roughness: 0.94, flatShading: true });
    geometries.push(mtnGeo);
    materials.push(mtnMat);
    const MTN_COUNT = 84;
    const validMtns: { mx: number; mz: number; hScale: number }[] = [];
    for (let i = 0; i < MTN_COUNT; i++) {
      const ang = (i / MTN_COUNT) * Math.PI * 2;
      const r = 6350 + (Math.random() - 0.5) * 350;
      const hScale = 0.9 + Math.random() * 1.25;
      const mx = Math.cos(ang) * r;
      const mz = Math.sin(ang) * r;
      // Keep the northern Baltic Sea horizon open for Gdańsk
      if (mz < -3700 && mx > 900 && mx < 3750) continue;
      validMtns.push({ mx, mz, hScale });
    }
    if (validMtns.length > 0) {
      const mountains = new THREE.InstancedMesh(mtnGeo, mtnMat, validMtns.length);
      validMtns.forEach((m, idx) => {
        dummy.position.set(m.mx, freeRoamHeightAt(m.mx, m.mz) + 95 * m.hScale, m.mz);
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.scale.set(1.0 + Math.random() * 0.7, m.hScale, 1.0 + Math.random() * 0.7);
        dummy.updateMatrix();
        mountains.setMatrixAt(idx, dummy.matrix);
        const tint = 0.76 + Math.random() * 0.3;
        const isWestDesert = m.mx < -1400 && m.mz > -400;
        mountains.setColorAt(
          idx,
          isWestDesert
            ? new THREE.Color(0.68 * tint, 0.36 * tint, 0.2 * tint)
            : new THREE.Color(0.28 * tint, 0.34 * tint, 0.31 * tint)
        );
      });
      mountains.computeBoundingSphere();
      group.add(mountains);
    }

    // Volumetric 3D Overhead Cloud Clusters drifting across the gigantic world
    const cloudPuffGeo = new THREE.DodecahedronGeometry(42, 1);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.98,
      metalness: 0.0,
      transparent: true,
      opacity: 0.78,
    });
    geometries.push(cloudPuffGeo);
    materials.push(cloudMat);
    for (let c = 0; c < 44; c++) {
      const cg = new THREE.Group();
      const cx0 = -5200 + Math.random() * 10400;
      const cz0 = -5000 + Math.random() * 10000;
      const cy0 = 330 + Math.random() * 165;
      cg.position.set(cx0, cy0, cz0);
      for (let p = 0; p < 4; p++) {
        const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
        puff.position.set((p - 1.5) * 42, (p % 2) * 14, (Math.random() - 0.5) * 28);
        puff.scale.set(1.4 + Math.random() * 0.7, 0.55 + Math.random() * 0.25, 1.1 + Math.random() * 0.5);
        cg.add(puff);
      }
      group.add(cg);
      cloudDriftTargets.push({ mesh: cg, minX: -5600, maxX: 5600, speed: 6.5 + (c % 5) * 2.2 });
    }

    // ==================== REGISTER SOLID WORLD COLLIDERS (ZERO CLIPPING) ====================
    if (colliders) {
      // Main Festival stage deck
      colliders.registerBox(-45, -96, 12.4, 5.4, 0, -5, 14);
      // Viaduct piers at (-250, -340) rot 0.42
      const vCos = Math.cos(0.42);
      const vSin = Math.sin(0.42);
      for (let p = -68; p <= 68; p += 17) {
        const px = -250 + p * vCos;
        const pz = -340 - p * vSin;
        const py = freeRoamHeightAt(px, pz);
        colliders.registerBox(px, pz, 2.7, 3.6, 0.42, py - 4, py + 24);
      }
      // Edinburgh Castle, Scott Monument, St Giles Cathedral & Highland Castle
      colliders.registerCircle(-502, -498, 25, edCastleY - 5, edCastleY + 34);
      colliders.registerBox(-382, -438, 5.4, 5.4, 0, scottY - 2, scottY + 36);
      colliders.registerBox(-460, -386, 12.2, 6.7, 0, kirkY - 2, kirkY + 28);
      colliders.registerBox(355, -25, 10.2, 10.2, 0, castleY - 4, castleY + 28);

      // Parked cars & perimeter curbs in Parking zones
      HORIZON_PARKING_ZONES.forEach((pz, pIdx) => {
        const py = freeRoamHeightAt(pz.x, pz.z);
        const stallCount = 8;
        const stallW = (pz.w * 0.9) / stallCount;
        for (let s = 0; s < stallCount; s++) {
          if ((s + pIdx) % 2 === 0) continue;
          const sx = pz.x - pz.w * 0.45 + (s + 0.5) * stallW;
          const rowZ = pz.z + (s % 3 === 0 ? pz.d * 0.36 : -pz.d * 0.36);
          colliders.registerBox(sx, rowZ, 1.0, 2.1, 0, py - 2, py + 3);
        }
      });

      // Residential Blocks & Suburban Houses
      blockSpecs.forEach((bs) => {
        if (!isClearForBuilding(bs.x, bs.z, 13)) return;
        const by = freeRoamHeightAt(bs.x, bs.z);
        colliders.registerBox(bs.x, bs.z, bs.w * 0.5, bs.d * 0.5, bs.rot, by - 2, by + bs.h + 2);
      });
      houseCoords.forEach(([hx, hz, rot]) => {
        if (!isClearForBuilding(hx, hz, 9)) return;
        const hy = freeRoamHeightAt(hx, hz);
        colliders.registerBox(hx, hz, 5.3, 4.4, rot, hy - 2, hy + 9);
      });

      // Wind Turbines
      [
        [-1460, -520],
        [-1520, -140],
        [-1490, 220],
        [-1420, 580],
      ].forEach(([wx, wz]) => {
        const wy = freeRoamHeightAt(wx, wz);
        colliders.registerCircle(wx, wz, 1.2, wy - 2, wy + 36);
      });

      // London Landmarks & Skyscrapers (Tower Bridge piers leave central x=1550 lane completely clear!)
      [-26, 26].forEach((tz) => {
        [-11.5, 11.5].forEach((tx) => {
          colliders.registerBox(1550 + tx, -1840 + tz, 4.9, 5.6, 0, lonBaseY - 4, lonBaseY + 54);
        });
      });
      colliders.registerBox(1465, -2060, 5.8, 5.8, 0, lonBaseY - 4, lonBaseY + 90);
      colliders.registerBox(1431, -2056, 29, 10.2, 0, lonBaseY - 4, lonBaseY + 22);
      colliders.registerCircle(1735, -2025, 16, lonBaseY - 4, lonBaseY + 170);
      colliders.registerBox(1325, -1935, 2.5, 8.5, 0, lonBaseY - 4, lonBaseY + 50);
      lonBuildings.forEach(([bx, bz, w, h, d]) => {
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, w * 0.5, d * 0.5, 0, by - 2, by + h + 2);
      });
      [
        [1495, -2142, Math.PI / 2],
        [1618, -2158, -Math.PI / 2],
        [1542, -2245, 0],
      ].forEach(([bx, bz, ry]) => {
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, 1.35, 4.95, ry, by - 2, by + 5);
      });
      [
        [1485, -2120],
        [1520, -2120],
        [1585, -2120],
        [1640, -2120],
      ].forEach(([px, pz]) => {
        const py = freeRoamHeightAt(px, pz);
        colliders.registerBox(px, pz, 0.65, 0.65, 0, py - 2, py + 4);
      });

      // Desert & Sandy Shores
      colliders.registerBox(HORIZON_AIRSTRIP_POS.x - 165, HORIZON_AIRSTRIP_POS.z - 42, 21, 18, 0, airBaseY - 2, airBaseY + 20);
      colliders.registerBox(-2075, 953, 8.2, 5.2, 0, ssBaseY - 2, ssBaseY + 8);
      colliders.registerBox(-2240, 975, 18, 6.2, 0, ssBaseY - 2, ssBaseY + 10);
      colliders.registerBox(-2252, 992, 6.2, 12.2, 0, ssBaseY - 2, ssBaseY + 10);
      [
        [-3.5, -3.5],
        [3.5, -3.5],
        [-3.5, 3.5],
        [3.5, 3.5],
      ].forEach(([lx, lz]) => {
        colliders.registerCircle(-2150 + lx, 1145 + lz, 0.75, ssBaseY - 2, ssBaseY + 22);
      });
      desertBuildings.forEach(([bx, bz, rot, kind]) => {
        const by = freeRoamHeightAt(bx, bz);
        if (kind === 'trailer') colliders.registerBox(bx, bz, 7.1, 2.4, rot, by - 2, by + 5);
        else if (kind === 'outpost') colliders.registerBox(bx, bz, 8.1, 7.1, rot, by - 2, by + 8);
        else colliders.registerBox(bx, bz, 5.3, 4.4, rot, by - 2, by + 7);
      });
      [
        [-2760, 720, 0.4],
        [-2450, 1680, -0.5],
        [-1820, 1420, 0.85],
      ].forEach(([ax, az, rot]) => {
        const ay = freeRoamHeightAt(ax, az);
        const cA = Math.cos(rot);
        const sA = Math.sin(rot);
        colliders.registerBox(ax - 10.5 * cA, az + 10.5 * sA, 3.6, 3.6, rot, ay - 2, ay + 22);
        colliders.registerBox(ax + 10.5 * cA, az - 10.5 * sA, 3.6, 3.6, rot, ay - 2, ay + 22);
      });
      cactiCoords.forEach((c) => {
        colliders.registerCircle(c.x, c.z, 0.55 * c.s, c.y, c.y + 5 * c.s);
      });

      // Jungle & Dzbenin
      colliders.registerBox(2385, 1140, 21, 21, 0, freeRoamHeightAt(2385, 1140) - 2, freeRoamHeightAt(2385, 1140) + 24);
      dzHutCoords.forEach(([hx, hz, rot]) => {
        const hy = freeRoamHeightAt(hx, hz);
        colliders.registerBox(hx, hz, 4.7, 3.9, rot, hy - 2, hy + 9);
      });
      colliders.registerCircle(HORIZON_DZBENIN_POS.x - 9, HORIZON_DZBENIN_POS.z, 0.7, dzBaseY - 2, dzBaseY + 10);
      colliders.registerCircle(HORIZON_DZBENIN_POS.x + 9, HORIZON_DZBENIN_POS.z, 0.7, dzBaseY - 2, dzBaseY + 10);

      // Canyon rocks & Arch piers
      for (let c = 0; c < 34; c++) {
        const t = 0.08 + (c / 34) * 0.84;
        const side = c % 2 === 0 ? 1 : -1;
        const cx = -1920 + 980 * t + side * (22 + (c % 3) * 10);
        const cz = 1800 + 270 * t + Math.sin(t * Math.PI * 2) * 38 + side * (56 + (c % 4) * 14);
        const cy = freeRoamHeightAt(cx, cz);
        colliders.registerCircle(cx, cz, 8.5, cy - 2, cy + 28);
      }
      [
        [-1690, 1892, 1.32],
        [-1360, 1945, 1.28],
      ].forEach(([ax, az, rot]) => {
        const ay = freeRoamHeightAt(ax, az);
        const cA = Math.cos(rot);
        const sA = Math.sin(rot);
        colliders.registerBox(ax - 14.5 * cA, az + 14.5 * sA, 3.6, 3.6, rot, ay - 2, ay + 24);
        colliders.registerBox(ax + 14.5 * cA, az - 14.5 * sA, 3.6, 3.6, rot, ay - 2, ay + 24);
      });

      // Arequipa Cathedral, Fountain, Portales & Colonial Houses
      colliders.registerCircle(HORIZON_AREQUIPA_POS.x, HORIZON_AREQUIPA_POS.z, 9.2, arBaseY - 2, arBaseY + 8);
      colliders.registerBox(HORIZON_AREQUIPA_POS.x, HORIZON_AREQUIPA_POS.z - 64, 29, 9.2, 0, arBaseY - 2, arBaseY + 42);
      [
        [HORIZON_AREQUIPA_POS.x - 66, HORIZON_AREQUIPA_POS.z, Math.PI / 2],
        [HORIZON_AREQUIPA_POS.x + 66, HORIZON_AREQUIPA_POS.z, Math.PI / 2],
        [HORIZON_AREQUIPA_POS.x - 36, HORIZON_AREQUIPA_POS.z + 52, 0],
        [HORIZON_AREQUIPA_POS.x + 36, HORIZON_AREQUIPA_POS.z + 52, 0],
      ].forEach(([px, pz, rot]) => {
        colliders.registerBox(px, pz, 18, 7.2, rot, arBaseY - 2, arBaseY + 12);
      });
      [
        [310, 2120, 0.2],
        [310, 2260, 0],
        [530, 2280, 0.3],
        [530, 2060, -0.2],
        [340, 2365, 0.1],
        [495, 2380, -0.15],
        [255, 2245, 1.57],
        [585, 2135, 1.57],
      ].forEach(([hx, hz, rot]) => {
        if (!isClearForBuilding(hx, hz, 9)) return;
        const hy = freeRoamHeightAt(hx, hz);
        colliders.registerBox(hx, hz, 8.1, 6.6, rot, hy - 2, hy + 10);
      });

      // Lublin Landmarks, Gate & Buildings
      colliders.registerBox(HORIZON_LUBLIN_POS.x + 88, HORIZON_LUBLIN_POS.z - 66, 22, 8.5, 0, lubBaseY - 2, lubBaseY + 20);
      colliders.registerBox(HORIZON_LUBLIN_POS.x + 104, HORIZON_LUBLIN_POS.z - 48, 8.5, 22, 0, lubBaseY - 2, lubBaseY + 20);
      colliders.registerCircle(HORIZON_LUBLIN_POS.x + 72, HORIZON_LUBLIN_POS.z - 46, 7.4, lubBaseY - 2, lubBaseY + 38);
      [-9.5, 9.5].forEach((gz) => {
        colliders.registerBox(HORIZON_LUBLIN_POS.x - 56, HORIZON_LUBLIN_POS.z + gz, 3.8, 4.9, 0, lubBaseY - 2, lubBaseY + 26);
      });
      lubBuildings.forEach(([bx, bz, w, h, d, rot]) => {
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, w * 0.5, d * 0.5, rot, by - 2, by + h + 2);
      });

      // Los Angeles Skyscrapers & Pier Stand
      colliders.registerCircle(-3620, 2860, 22, laBaseY - 2, laBaseY + 185);
      colliders.registerBox(-4165, 3045, 2.4, 2.4, 0, laBaseY - 2, laBaseY + 30);
      laBuildings.forEach(([bx, bz, w, h, d]) => {
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, w * 0.5, d * 0.5, 0, by - 2, by + h + 2);
      });

      // Mountains & Miasto w Górach Landmarks, Chalets, Gondola, Spruce Trunks & Granite Boulders
      colliders.registerBox(mtnHallX, mtnHallZ, 14.2, 9.2, 0, mtnHallY - 2, mtnHallY + 40);
      colliders.registerBox(gondolaStart.x, gondolaStart.z, 8.2, 7.2, 0, gondolaStart.y - 2, gondolaStart.y + 16);
      pylonSpecs.forEach(([px, pz]) => {
        const py = freeRoamHeightAt(px, pz);
        colliders.registerCircle(px, pz, 1.5, py - 2, py + 24);
      });
      mtnBuildings.forEach(([bx, bz, w, h, d, rot]) => {
        if (!isClearForBuilding(bx, bz, 9.5)) return;
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, w * 0.5 + 0.4, d * 0.5 + 0.4, rot, by - 2, by + h + 8);
      });
      mtnTrees.forEach((tp) => {
        colliders.registerCircle(tp.x, tp.z, 0.65 * tp.scale, tp.y - 1, tp.y + 8 * tp.scale);
      });
      mtnBoulderSpecs.forEach((rb) => {
        colliders.registerCircle(rb.x, rb.z, rb.r, rb.y - 2, rb.y + rb.sy * 2.8);
      });

      // Moscow Kremlin, Cathedral & Skyscrapers
      kremlinWallSegs.forEach((ws) => {
        colliders.registerBox(ws.x, ws.z, ws.w * 0.5, ws.d * 0.5, 0, mscBaseY - 2, mscBaseY + ws.h + 2);
      });
      colliders.registerBox(3494, -2702, 5.6, 5.6, 0, mscBaseY - 2, mscBaseY + 58);
      colliders.registerBox(3628, -2718, 14.2, 14.2, 0, mscBaseY - 2, mscBaseY + 44);
      mscTowers.forEach(([bx, bz, w, h, d], idx) => {
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, w * 0.5, d * 0.5, idx === 0 ? 0.25 : 0, by - 2, by + h + 2);
      });
      [-9.5, 9.5].forEach((oz) => {
        colliders.registerCircle(3320, -2650 + oz, 0.75, mscBaseY - 2, mscBaseY + 10);
      });

      // Tokyo Tower, Torii Gate Pillars (center open!), Pagoda, Skyscrapers & Sakura
      [
        [-10.5, -10.5],
        [10.5, -10.5],
        [-10.5, 10.5],
        [10.5, 10.5],
      ].forEach(([lx, lz]) => {
        colliders.registerBox(-3990 + lx, -1305 + lz, 2.9, 2.9, 0, tkyBaseY - 2, tkyBaseY + 55);
      });
      colliders.registerCircle(-4120 - 9.2, -1090, 1.2, tkyBaseY - 2, tkyBaseY + 14);
      colliders.registerCircle(-4120 + 9.2, -1090, 1.2, tkyBaseY - 2, tkyBaseY + 14);
      colliders.registerBox(-4265, -1295, 5.2, 5.2, 0, tkyBaseY - 2, tkyBaseY + 38);
      tkyBuildings.forEach(([bx, bz, w, h, d]) => {
        if (!isClearForBuilding(bx, bz, 16)) return;
        const by = freeRoamHeightAt(bx, bz);
        colliders.registerBox(bx, bz, w * 0.5, d * 0.5, 0, by - 2, by + h + 2);
      });
      sakuraCoords.forEach((sc) => {
        colliders.registerCircle(sc.x, sc.z, 0.65 * sc.s, sc.y - 1, sc.y + 8 * sc.s);
      });
      [-9.5, 9.5].forEach((oz) => {
        colliders.registerCircle(-4365, -1180 + oz, 0.75, tkyBaseY - 2, tkyBaseY + 10);
      });

      // Festival Service Bays & Welcome Arch Pillars (trigger ring in front stays open!)
      HORIZON_FESTIVALS.forEach((f) => {
        if (f.id === 'fest_highlands') return;
        const fy = freeRoamHeightAt(f.x, f.z);
        const sY = Math.sin(f.yaw);
        const cY = Math.cos(f.yaw);
        // local (0, -21) -> world (x - 21*sY, z - 21*cY)
        colliders.registerBox(f.x - 21 * sY, f.z - 21 * cY, 10.1, 4.8, f.yaw, fy - 2, fy + 8);
        // Arch pillars at local (±10.5, -14)
        [-10.5, 10.5].forEach((lx) => {
          colliders.registerCircle(
            f.x + lx * cY - 14 * sY,
            f.z - lx * sY - 14 * cY,
            0.7,
            fy - 2,
            fy + 9
          );
        });
      });
    }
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

    if (isBankedF1) {
      // Slope outer F1 embankment cleanly down to terrain + add Pit Lane, Garages, DRS Gantries & Grandstands
      const f1BermL = buildBermMesh(
        samples,
        def.barrierDist + 0.25,
        def.barrierDist + 9.0,
        0.02,
        -0.35,
        120,
        gravelMat,
        true
      );
      const f1BermR = buildBermMesh(
        samples,
        -def.barrierDist - 0.25,
        -def.barrierDist - 9.0,
        0.02,
        -0.35,
        120,
        gravelMat,
        true
      );
      geometries.push(f1BermL.geometry, f1BermR.geometry);
      group.add(f1BermL, f1BermR);

      // F1 Pit Lane Apron, Garages & Green Pit-Stop Repair Pad along Start/Finish Straight
      const f1PitMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.8 });
      const f1GarageMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.45 });
      const f1AccentMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.9 });
      const f1GreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.42 });
      const f1PitApronGeo = new THREE.PlaneGeometry(11, 220);
      f1PitApronGeo.rotateX(-Math.PI / 2);
      const f1GarageGeo = new THREE.BoxGeometry(10, 4.8, 175);
      const f1PitBoxGeo = new THREE.PlaneGeometry(5.6, 16);
      f1PitBoxGeo.rotateX(-Math.PI / 2);
      const f1StandGeo = new THREE.BoxGeometry(16, 8.5, 62);
      geometries.push(f1PitApronGeo, f1GarageGeo, f1PitBoxGeo, f1StandGeo);
      materials.push(f1PitMat, f1GarageMat, f1AccentMat, f1GreenMat);

      const pitApron = new THREE.Mesh(f1PitApronGeo, f1PitMat);
      pitApron.position.set(-14.8, 0.04, -85);
      const garages = new THREE.Mesh(f1GarageGeo, f1GarageMat);
      garages.position.set(-25.5, 2.4, -85);
      garages.castShadow = true;
      const garageRoofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 175), f1AccentMat);
      geometries.push(garageRoofStripe.geometry);
      garageRoofStripe.position.set(-20.4, 4.7, -85);
      const pitPad = new THREE.Mesh(f1PitBoxGeo, f1GreenMat);
      pitPad.position.set(F1_PIT_POS.x, 0.06, F1_PIT_POS.z);
      group.add(pitApron, garages, garageRoofStripe, pitPad);

      // F1 Grandstands along straight and banked corners
      const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
      materials.push(standMat);
      [
        { x: 24, z: -70, ry: 0 },
        { x: -120, z: -695, ry: 0.8 },
        { x: -575, z: 245, ry: 0.25 },
      ].forEach((gs) => {
        const stand = new THREE.Mesh(f1StandGeo, standMat);
        stand.position.set(gs.x, 4.25, gs.z);
        stand.rotation.y = gs.ry;
        stand.castShadow = true;
        group.add(stand);
      });

      // DRS Overhead Gantries
      const drsPillarGeo = new THREE.BoxGeometry(0.6, 7.0, 0.6);
      const drsBoardGeo = new THREE.BoxGeometry(def.roadHalfWidth * 2 + 2.4, 1.4, 0.5);
      geometries.push(drsPillarGeo, drsBoardGeo);
      [Math.floor(TRACK_SAMPLES * 0.06), Math.floor(TRACK_SAMPLES * 0.64)].forEach((sIdx) => {
        const sDrs = samples[sIdx];
        const dGrp = new THREE.Group();
        const lP = new THREE.Mesh(drsPillarGeo, f1GarageMat);
        lP.position.set(-def.roadHalfWidth - 1.1, 3.5, 0);
        const rP = lP.clone();
        rP.position.x = def.roadHalfWidth + 1.1;
        const bar = new THREE.Mesh(drsBoardGeo, f1AccentMat);
        bar.position.set(0, 6.4, 0);
        dGrp.add(lP, rP, bar);
        dGrp.position.copy(sDrs.pos);
        dGrp.lookAt(sDrs.pos.clone().add(sDrs.tangent));
        group.add(dGrp);
      });
    }

    if (!isRally) {
      const railMatricesSilver: THREE.Matrix4[] = [];
      const railMatricesRed: THREE.Matrix4[] = [];
      const postMatrices: THREE.Matrix4[] = [];

      for (const sideOffset of [def.barrierDist, -def.barrierDist]) {
        for (let i = 0; i < TRACK_SAMPLES; i += 2) {
          const s1 = samples[i];
          const s2 = samples[(i + 2) % TRACK_SAMPLES];
          const sinB1 = s1.bankAngle ? Math.sin(s1.bankAngle) : 0;
          const sinB2 = s2.bankAngle ? Math.sin(s2.bankAngle) : 0;
          p1.copy(s1.pos).addScaledVector(s1.normal, sideOffset);
          p1.y += sinB1 * sideOffset;
          p2.copy(s2.pos).addScaledVector(s2.normal, sideOffset);
          p2.y += sinB2 * sideOffset;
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

    if (isBaja) {
      // Baja Desert Oasis & Saguaro Cacti accent grove
      const oasisWaterGeo = new THREE.CircleGeometry(44, 32);
      oasisWaterGeo.rotateX(-Math.PI / 2);
      const oasisMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.14, metalness: 0.7 });
      const cacGeo = new THREE.CylinderGeometry(0.32, 0.38, 4.4, 7);
      const cacMat = new THREE.MeshStandardMaterial({ color: 0x3b7a3d, roughness: 0.86 });
      geometries.push(oasisWaterGeo, cacGeo);
      materials.push(oasisMat, cacMat);
      const oasis = new THREE.Mesh(oasisWaterGeo, oasisMat);
      oasis.position.set(-280, 0.04, 150);
      group.add(oasis);

      const bajaCactiMatrices: THREE.Matrix4[] = [];
      for (let i = 0; i < 110; i++) {
        const cx = minX - 80 + Math.random() * (maxX - minX + 160);
        const cz = minZ - 80 + Math.random() * (maxZ - minZ + 160);
        let minD = Infinity;
        for (let j = 0; j < TRACK_SAMPLES; j += 5) {
          const d = Math.hypot(cx - samples[j].pos.x, cz - samples[j].pos.z);
          if (d < minD) minD = d;
        }
        if (minD < def.barrierDist + 10) continue;
        const sc = 0.8 + Math.random() * 1.1;
        dummy.position.set(cx, 2.2 * sc, cz);
        dummy.rotation.set(0, Math.random() * Math.PI, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        bajaCactiMatrices.push(dummy.matrix.clone());
      }
      if (bajaCactiMatrices.length > 0) {
        const bajaCacti = new THREE.InstancedMesh(cacGeo, cacMat, bajaCactiMatrices.length);
        bajaCactiMatrices.forEach((m, idx) => bajaCacti.setMatrixAt(idx, m));
        bajaCacti.computeBoundingSphere();
        group.add(bajaCacti);
      }
    }

    // Distant mountain ridge ring around perimeter
    const mtnGeo = new THREE.ConeGeometry(78, 95, 6);
    const mtnMat = new THREE.MeshStandardMaterial({
      color: isBaja ? 0xa35131 : 0x35453d,
      roughness: 0.95,
      flatShading: true,
    });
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
      mountains.setColorAt(
        i,
        isBaja
          ? new THREE.Color(0.66 * tint, 0.35 * tint, 0.2 * tint)
          : new THREE.Color(0.24 * tint, 0.34 * tint, 0.28 * tint)
      );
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
  bCtx.fillStyle = isHorizon ? '#ec4899' : isBaja ? '#ea580c' : isRally ? '#1d4ed8' : '#e11d48';
  bCtx.fillRect(0, 110, 512, 18);
  bCtx.fillStyle = isHorizon ? '#22d3ee' : '#f5c400';
  bCtx.fillRect(0, 0, 512, 8);
  bCtx.fillStyle = '#ffffff';
  bCtx.font = 'italic 700 44px "Chakra Petch", sans-serif';
  bCtx.textAlign = 'center';
  const gantryLabel = isHorizon
    ? 'HORIZON ULTRA MEGA'
    : isBaja
      ? 'RED ROCK BAJA · OES'
      : isBankedF1
        ? 'APEX GP · F1 BANKED'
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

  const update =
    spinAnimTargets.length > 0 ||
    cloudDriftTargets.length > 0 ||
    ashDriftTargets.length > 0 ||
    dragTreeLamps.amber.length > 0 ||
    waterRippleTex !== null
      ? (dt: number) => {
          if (waterRippleTex) {
            waterRippleTex.offset.x = (waterRippleTex.offset.x + dt * 0.018) % 1;
            waterRippleTex.offset.y = (waterRippleTex.offset.y + dt * 0.012) % 1;
          }
          for (let i = 0; i < spinAnimTargets.length; i++) {
            const st = spinAnimTargets[i];
            st.obj.rotation[st.axis] += st.speed * dt;
          }
          for (let i = 0; i < cloudDriftTargets.length; i++) {
            const cd = cloudDriftTargets[i];
            cd.mesh.position.x += cd.speed * dt;
            if (cd.mesh.position.x > cd.maxX) {
              cd.mesh.position.x = cd.minX;
            }
          }
          for (let i = 0; i < ashDriftTargets.length; i++) {
            const ad = ashDriftTargets[i];
            ad.mesh.position.y += ad.speed * dt;
            ad.mesh.rotation.y += dt * 0.35;
            if (ad.mesh.position.y > ad.maxY) {
              ad.mesh.position.y = ad.baseY;
            }
          }
          if (dragTreeLamps.amber.length > 0) {
            dragTreeLamps.timer = (dragTreeLamps.timer + dt) % 4.0;
            const t = dragTreeLamps.timer;
            dragTreeLamps.amber.forEach((m, idx) => {
              const mat = m.material as THREE.MeshStandardMaterial;
              const on = t >= 0.6 + idx * 0.5 && t < 2.25;
              mat.emissiveIntensity = on ? 3.0 : 0.15;
            });
            dragTreeLamps.green.forEach((m) => {
              const mat = m.material as THREE.MeshStandardMaterial;
              mat.emissiveIntensity = t >= 2.2 && t < 3.6 ? 3.5 : 0.15;
            });
          }
        }
      : undefined;

  return {
    group,
    samples,
    roadHalfWidth: def.roadHalfWidth,
    barrierDist: def.barrierDist,
    colliders,
    update,
    minimapData: {
      trackId: def.id,
      points: minimapPoints,
      secondaryPoints,
      extraPaths: isHorizon ? extraPaths : undefined,
      hubPos: isHorizon ? HORIZON_HUB_POS : undefined,
      testZonePos: isHorizon ? HORIZON_TEST_POS : undefined,
      edinburghPos: isHorizon ? HORIZON_EDINBURGH_POS : undefined,
      londonPos: isHorizon ? HORIZON_LONDON_POS : undefined,
      lublinPos: isHorizon ? HORIZON_LUBLIN_POS : undefined,
      losAngelesPos: isHorizon ? HORIZON_LOS_ANGELES_POS : undefined,
      lakePos: isHorizon ? HORIZON_LAKE_POS : undefined,
      sandyShoresPos: isHorizon ? HORIZON_SANDY_SHORES_POS : undefined,
      dzbeninPos: isHorizon ? HORIZON_DZBENIN_POS : undefined,
      arequipaPos: isHorizon ? HORIZON_AREQUIPA_POS : undefined,
      volcanoPos: isHorizon ? HORIZON_VOLCANO_POS : undefined,
      canyonPos: isHorizon ? HORIZON_CANYON_POS : undefined,
      mountainsPos: isHorizon ? HORIZON_MOUNTAINS_POS : undefined,
      mountainCityPos: isHorizon ? HORIZON_MOUNTAIN_CITY_POS : undefined,
      moscowPos: isHorizon ? HORIZON_MOSCOW_POS : undefined,
      tokyoPos: isHorizon ? HORIZON_TOKYO_POS : undefined,
      gdanskPos: isHorizon ? HORIZON_GDANSK_POS : undefined,
      dragZonePos: isHorizon
        ? { x: HORIZON_DRAG_POS.x, startZ: HORIZON_DRAG_POS.startZ, finishZ: HORIZON_DRAG_POS.finishZ }
        : undefined,
      festivals: isHorizon
        ? HORIZON_FESTIVALS.map(({ id, label, biome, short, x, z }) => ({
            id,
            label,
            biome,
            short,
            x,
            z,
          }))
        : undefined,
      easterEggs: undefined,
      parkingZones: isHorizon ? HORIZON_PARKING_ZONES.map(({ x, z }) => ({ x, z })) : undefined,
      ramps: isHorizon ? minimapRamps : undefined,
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
