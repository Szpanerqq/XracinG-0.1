import * as THREE from 'three';
import type { MinimapTrackData, TrackDefinition, TrackSample } from '../types/racing';

export interface BuiltTrack {
  group: THREE.Group;
  samples: TrackSample[];
  roadHalfWidth: number;
  barrierDist: number;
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
export const HORIZON_SANDY_SHORES_POS = { x: -2150, z: 1050 };
export const HORIZON_AIRSTRIP_POS = { x: -2620, z: 1480 };
export const HORIZON_DZBENIN_POS = { x: 2250, z: 1350 };
export const HORIZON_AREQUIPA_POS = { x: 420, z: 2220 };
export const HORIZON_VOLCANO_POS = { x: -1650, z: -1850 };
export const HORIZON_CANYON_POS = { x: -1450, z: 1920 };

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
  { id: 'fest_volcano', label: 'Horizon Wulkan Kaldera', biome: 'Wulkan', short: 'H6', x: -1165, z: -1680, yaw: -0.65 },
];

export const HORIZON_PARKING_ZONES = [
  { x: -330, z: -365, w: 84, d: 62, label: 'Parking Edynburg' },
  { x: -135, z: -85, w: 66, d: 52, label: 'Parking Festival' },
  { x: 1390, z: -2040, w: 94, d: 68, label: 'Parking Londyn' },
  { x: -2020, z: 1035, w: 72, d: 54, label: 'Parking Sandy Shores' },
  { x: 525, z: 2145, w: 68, d: 50, label: 'Parking Arequipa' },
];
export const F1_PIT_POS = { x: -12.6, z: -90 };

export type FreeRoamBiome =
  | 'highlands'
  | 'edinburgh'
  | 'london'
  | 'desert'
  | 'canyon'
  | 'jungle'
  | 'volcano'
  | 'arequipa';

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
  if (Math.hypot(x - HORIZON_VOLCANO_POS.x, z - HORIZON_VOLCANO_POS.z) < 670) {
    return 'volcano';
  }
  if (Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z) < 460) {
    return 'arequipa';
  }
  const can = canyonSpineMetrics(x, z);
  if (can.dist < 195) {
    return 'canyon';
  }
  if (Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z) < 920) {
    return 'london';
  }
  if (Math.hypot(x - HORIZON_EDINBURGH_POS.x, z - HORIZON_EDINBURGH_POS.z) < 420) {
    return 'edinburgh';
  }
  if (
    Math.hypot(x - -2450, z - 1150) < 1720 ||
    (x < -1250 && z > -420)
  ) {
    return 'desert';
  }
  if (
    Math.hypot(x - 2420, z - 1420) < 1680 ||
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
  { x: -1240, z: -1780, yaw: 0.9, halfW: 6.2, upLen: 32, downLen: 14, height: 4.2, label: 'Skok Podnóże Wulkanu' },
  { x: 325, z: 2040, yaw: 0.25, halfW: 6.0, upLen: 30, downLen: 14, height: 3.9, label: 'Skok Andy Arequipa' },
];

export interface ExtraRoadSplineData {
  kind: 'asphalt' | 'gravel';
  halfWidth: number;
  points: THREE.Vector3[];
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const EXTRA_ROAD_CONTROL_SPECS: {
  kind: 'asphalt' | 'gravel';
  halfWidth: number;
  controlPoints: [number, number, number][];
}[] = [
  // 1. Asphalt: North-South Grand Avenue through Festival Hub down to South Coast Ring
  {
    kind: 'asphalt',
    halfWidth: 6.6,
    controlPoints: [
      [-95, 0, -590],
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
    ],
  },
  // 5. Asphalt: Edinburgh Princes Street Axis
  {
    kind: 'asphalt',
    halfWidth: 6.0,
    controlPoints: [
      [-490, 0, -820],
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
      [980, 0, -2180],
      [1260, 0, -2150],
      [1550, 0, -2150],
      [1840, 0, -2150],
      [2120, 0, -2060],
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
    ],
  },
  // Gravel 1: Cairngorm Mountain Ridge -> Hub -> Proving Ground -> SE Coast Trail
  {
    kind: 'gravel',
    halfWidth: 5.0,
    controlPoints: [
      [-1240, 0, -820],
      [-960, 0, -640],
      [-670, 0, -460],
      [-380, 0, -220],
      [-120, 0, -75],
      [135, 0, 160],
      [385, 0, 360],
      [640, 0, 580],
      [960, 0, 820],
    ],
  },
  // Gravel 2: High Mountain North Moorland Rally Stage
  {
    kind: 'gravel',
    halfWidth: 5.0,
    controlPoints: [
      [-920, 0, -960],
      [-560, 0, -820],
      [-180, 0, -780],
      [260, 0, -720],
      [680, 0, -840],
      [980, 0, -540],
      [780, 0, -260],
      [360, 0, -420],
      [-120, 0, -490],
    ],
  },
  // Gravel 3: Desert Canyon & Red Rock Baja Trail around Sandy Shores
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [-1640, 0, 1560],
      [-2160, 0, 1940],
      [-2920, 0, 1820],
      [-3320, 0, 960],
      [-2880, 0, 180],
      [-2240, 0, 380],
      [-1780, 0, 620],
    ],
  },
  // Gravel 4: Dzbenin Jungle River & Temple Canopy Rally Stage
  {
    kind: 'gravel',
    halfWidth: 5.4,
    controlPoints: [
      [1520, 0, 1860],
      [2040, 0, 1740],
      [2720, 0, 1840],
      [3180, 0, 1180],
      [2920, 0, 480],
      [2180, 0, 620],
      [1820, 0, 1020],
    ],
  },
  // Gravel 5: Coast-to-Coast Southern Desert ↔ Jungle Dunes & Rainforest Trail
  {
    kind: 'gravel',
    halfWidth: 5.5,
    controlPoints: [
      [-1740, 0, 2180],
      [-860, 0, 2380],
      [180, 0, 2460],
      [1120, 0, 2180],
      [1820, 0, 1680],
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
  // 15. Asphalt: Volcano Base Festival -> Spiral Caldera Summit Climb
  {
    kind: 'asphalt',
    halfWidth: 6.2,
    controlPoints: [
      [-860, 0, -1420],
      [-1165, 0, -1680],
      [-1340, 0, -2120],
      [-1780, 0, -2200],
      [-2030, 0, -1870],
      [-1880, 0, -1530],
      [-1495, 0, -1565],
      [-1455, 0, -1965],
      [-1775, 0, -2035],
      [-1860, 0, -1730],
      [-1645, 0, -1635],
    ],
  },
  // Gravel 6: Red Rock Canyon Gorge Highway (Sandy Shores -> Canyon -> Arequipa Valley)
  {
    kind: 'gravel',
    halfWidth: 6.0,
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
];

let cachedExtraRoads: ExtraRoadSplineData[] | null = null;

export function getHorizonExtraRoads(): ExtraRoadSplineData[] {
  if (cachedExtraRoads) return cachedExtraRoads;
  cachedExtraRoads = EXTRA_ROAD_CONTROL_SPECS.map((spec) => {
    const vectors = spec.controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.5);
    const segs = 160;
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
    return {
      kind: spec.kind,
      halfWidth: spec.halfWidth,
      points: pts,
      minX: minX - spec.halfWidth - 4,
      maxX: maxX + spec.halfWidth + 4,
      minZ: minZ - spec.halfWidth - 4,
      maxZ: maxZ + spec.halfWidth + 4,
    };
  });
  return cachedExtraRoads;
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

export function freeRoamHeightAt(x: number, z: number): number {
  const hubDist = Math.hypot(x - HORIZON_HUB_POS.x, z - HORIZON_HUB_POS.z);
  const hubFlat = THREE.MathUtils.smoothstep(hubDist, 70, 145);

  const edinburghDist = Math.hypot(x - HORIZON_EDINBURGH_POS.x, z - HORIZON_EDINBURGH_POS.z);
  const edinburghFlat = THREE.MathUtils.smoothstep(edinburghDist, 130, 225);

  const londonDist = Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z);
  const londonFlat = THREE.MathUtils.smoothstep(londonDist, 390, 580);

  const sandyDist = Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z);
  const sandyFlat = THREE.MathUtils.smoothstep(sandyDist, 230, 360);

  const airstripDX = Math.abs(x - HORIZON_AIRSTRIP_POS.x);
  const airstripDZ = Math.abs(z - HORIZON_AIRSTRIP_POS.z);
  const airstripFlat = THREE.MathUtils.smoothstep(Math.max(airstripDX * 0.45, airstripDZ), 75, 165);

  const dzbeninDist = Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z);
  const dzbeninFlat = THREE.MathUtils.smoothstep(dzbeninDist, 195, 320);

  const arequipaDist = Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z);
  const arequipaFlat = THREE.MathUtils.smoothstep(arequipaDist, 185, 310);

  const festVolcDist = Math.hypot(x - -1165, z - -1680);
  const festVolcFlat = THREE.MathUtils.smoothstep(festVolcDist, 54, 115);

  const parkEdDist = Math.hypot(x - HORIZON_PARKING_ZONES[0].x, z - HORIZON_PARKING_ZONES[0].z);
  const parkFlat = THREE.MathUtils.smoothstep(parkEdDist, 52, 105);

  const testDist = Math.hypot(x - HORIZON_TEST_POS.x, z - HORIZON_TEST_POS.z);
  const testFlat = THREE.MathUtils.smoothstep(testDist, 165, 260);

  const dragDistX = Math.abs(x - HORIZON_SPEED_TRAP.x);
  const dragDistZ = z < 110 ? 110 - z : z > 930 ? z - 930 : 0;
  const dragDist = Math.hypot(dragDistX, dragDistZ);
  const dragFlat = THREE.MathUtils.smoothstep(dragDist, 24, 85);

  const flatMask =
    hubFlat *
    edinburghFlat *
    londonFlat *
    sandyFlat *
    airstripFlat *
    dzbeninFlat *
    arequipaFlat *
    festVolcFlat *
    parkFlat *
    testFlat *
    dragFlat;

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
  const desertInfluence = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - -2450, z - 1150), 950, 1850);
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

  // VOLCANO ("WULKAN") in NW Highlands (-1650, -1850): towering caldera cone + crater basin
  const volcDist = Math.hypot(x - HORIZON_VOLCANO_POS.x, z - HORIZON_VOLCANO_POS.z);
  const volcAngle = Math.atan2(z - HORIZON_VOLCANO_POS.z, x - HORIZON_VOLCANO_POS.x);
  const volcRidges = 1 + 0.045 * Math.sin(volcAngle * 7 + volcDist * 0.012);
  const coneRise = 98.0 * (1 - THREE.MathUtils.smoothstep(volcDist, 175, 575)) * volcRidges;
  const craterDip = -44.0 * (1 - THREE.MathUtils.smoothstep(volcDist, 88, 172));
  const volcanoHeight = coneRise + craterDip;

  // AREQUIPA ANDEAN FOOTHILLS (South-Central): dramatic terraced valley overlooking White City
  const andesInfluence =
    THREE.MathUtils.smoothstep(arequipaDist, 240, 360) *
    (1 - THREE.MathUtils.smoothstep(arequipaDist, 580, 920));
  const andesPeaks = andesInfluence * (14.0 + 7.5 * Math.sin(x * 0.011) * Math.cos(z * 0.012));

  // JUNGLE BIOME (East/South-East): emerald terraces & tropical river lagoon
  const jungleInfluence = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - 2420, z - 1420), 900, 1800);
  const jungleTerraces =
    jungleInfluence *
    (Math.sin(x * 0.011 + z * 0.009) * 5.4 + Math.cos(z * 0.015) * 2.8);
  const lagoonDist = Math.hypot(x - 2660, z - 1620);
  const lagoonDip = -3.8 * (1 - THREE.MathUtils.smoothstep(lagoonDist, 75, 155));

  // Scottish Loch east of Hub
  const lochDist = Math.hypot(x - 245, z - -105);
  const lochDip = -3.8 * (1 - THREE.MathUtils.smoothstep(lochDist, 72, 148));

  // London River Thames channel at z ~ -1840 (keeps Tower Bridge roadway at x=1515..1585 dry & level!)
  let thamesDip = 0;
  if (x > 960 && x < 2140 && Math.abs(z - -1840) < 62) {
    const bridgeRoadMask = THREE.MathUtils.smoothstep(Math.abs(x - 1550), 16, 44);
    const channelMask = 1 - THREE.MathUtils.smoothstep(Math.abs(z - -1840), 22, 58);
    thamesDip = -2.4 * channelMask * bridgeRoadMask;
  }

  // Ultra-distant outer perimeter mountains outside ~8.4 km playable world
  const radial = Math.hypot(x, z);
  const outerRise =
    radial > 4150
      ? Math.pow((radial - 4150) / 420, 1.45) *
        (28 + 10 * Math.sin(Math.atan2(z, x) * 5))
      : 0;

  let rampH = 0;
  for (let i = 0; i < HORIZON_RAMPS.length; i++) {
    const h = evalHorizonRampHeight(x, z, HORIZON_RAMPS[i]);
    if (h > rampH) rampH = h;
  }

  // Proving Ground 3D Washboard Test Lane
  let bumpH = 0;
  if (x >= 624 && x <= 652 && z >= 498 && z <= 618) {
    const edgeX = 1 - THREE.MathUtils.smoothstep(Math.abs(x - 638), 10, 14);
    const edgeZ =
      THREE.MathUtils.smoothstep(z, 498, 505) * (1 - THREE.MathUtils.smoothstep(z, 610, 618));
    bumpH = 0.16 * (0.5 - 0.5 * Math.cos((z - 500) * 0.85)) * edgeX * edgeZ;
  }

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
    flatMask;

  return Math.max(
    -13.5,
    terrainRelief + gorgeFloorDip + lochDip + lagoonDip + thamesDip + outerRise + rampH + bumpH
  );
}

export type FreeRoamSurfaceKind =
  | 'testpad'
  | 'hub'
  | 'festival'
  | 'edinburgh'
  | 'london'
  | 'sandy_shores'
  | 'dzbenin'
  | 'arequipa'
  | 'canyon'
  | 'volcano'
  | 'desert'
  | 'jungle'
  | 'parking'
  | 'ramp'
  | 'asphalt'
  | 'gravel'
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

  if (x >= -520 && x <= -355 && z >= -515 && z <= -350) {
    return 'edinburgh';
  }

  if (
    Math.abs(x - HORIZON_AIRSTRIP_POS.x) <= 210 &&
    Math.abs(z - HORIZON_AIRSTRIP_POS.z) <= 28
  ) {
    return 'testpad';
  }

  // Proving Ground apron & Drag Strip
  if (
    (x >= 505 && x <= 740 && z >= 420 && z <= 730) ||
    (Math.abs(x - HORIZON_SPEED_TRAP.x) <= 13.5 && z >= 120 && z <= 920)
  ) {
    return 'testpad';
  }

  const roads = getHorizonExtraRoads();
  let onGravel = false;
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
          if (b === 'london') return 'london';
          if (b === 'arequipa') return 'arequipa';
          if (b === 'volcano') return 'volcano';
          if (Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z) < 250) {
            return 'sandy_shores';
          }
          if (Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z) < 220) {
            return 'dzbenin';
          }
          return 'asphalt';
        }
        onGravel = true;
        break;
      }
    }
  }
  if (onGravel) {
    if (freeRoamBiomeAt(x, z) === 'canyon') return 'canyon';
    return 'gravel';
  }

  if (
    Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z) <= 265 &&
    Math.abs(z - -1840) > 36
  ) {
    return 'london';
  }
  if (Math.hypot(x - HORIZON_SANDY_SHORES_POS.x, z - HORIZON_SANDY_SHORES_POS.z) <= 135) {
    return 'sandy_shores';
  }
  if (Math.hypot(x - HORIZON_DZBENIN_POS.x, z - HORIZON_DZBENIN_POS.z) <= 115) {
    return 'dzbenin';
  }
  if (Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z) <= 145) {
    return 'arequipa';
  }

  if (
    (Math.hypot(x - 245, z - -105) < 130 && freeRoamHeightAt(x, z) < -0.55) ||
    (Math.hypot(x - 2660, z - 1620) < 135 && freeRoamHeightAt(x, z) < -0.55) ||
    (x > 960 && x < 2140 && Math.abs(z - -1840) < 34 && Math.abs(x - 1550) > 16)
  ) {
    return 'water';
  }

  const biome = freeRoamBiomeAt(x, z);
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
const _mcArequipaValley = new THREE.Color(0x79844c);
const _mcArequipaWhite = new THREE.Color(0xe6dfd3);
const _mcVolcanoBasalt = new THREE.Color(0x383331);
const _mcVolcanoAsh = new THREE.Color(0x524943);
const _mcVolcanoLava = new THREE.Color(0xff4d00);
const _mcWaterLoch = new THREE.Color(0x165e75);
const _mcWaterLagoon = new THREE.Color(0x0d9488);
const _mcTemp = new THREE.Color();

export function freeRoamMapColorAt(
  x: number,
  z: number,
  includeWater = true
): [number, number, number] {
  const vy = freeRoamHeightAt(x, z);

  if (includeWater) {
    const lochD = Math.hypot(x - 245, z - -105);
    if (lochD < 120 && vy < -0.5) {
      return [
        Math.round(_mcWaterLoch.r * 255),
        Math.round(_mcWaterLoch.g * 255),
        Math.round(_mcWaterLoch.b * 255),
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

  const desertW = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - -2450, z - 1150), 920, 1780);
  const jungleW = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - 2420, z - 1420), 860, 1720);
  const londonW = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z), 420, 880);
  const volcDist = Math.hypot(x - HORIZON_VOLCANO_POS.x, z - HORIZON_VOLCANO_POS.z);
  const volcW = 1 - THREE.MathUtils.smoothstep(volcDist, 450, 680);
  const areqDist = Math.hypot(x - HORIZON_AREQUIPA_POS.x, z - HORIZON_AREQUIPA_POS.z);
  const areqW = 1 - THREE.MathUtils.smoothstep(areqDist, 320, 560);
  const can = canyonSpineMetrics(x, z);
  const canyonW =
    (1 - THREE.MathUtils.smoothstep(can.dist, 120, 210)) *
    THREE.MathUtils.smoothstep(can.t, 0.02, 0.14) *
    (1 - THREE.MathUtils.smoothstep(can.t, 0.86, 0.98));

  const heatherMask = THREE.MathUtils.clamp(0.5 + 0.5 * Math.sin(x * 0.012 + z * 0.009), 0, 1);
  const autumnMask = THREE.MathUtils.clamp(0.5 + 0.5 * Math.cos(x * 0.01 - z * 0.014), 0, 1);

  _mcTemp.copy(_mcMeadow);
  if (vy < -0.35) {
    _mcTemp.lerp(_mcShore, THREE.MathUtils.clamp((-0.35 - vy) / 1.5, 0, 1));
  } else {
    _mcTemp.lerp(_mcAutumn, autumnMask * 0.42);
    if (vy > 3.0) {
      _mcTemp.lerp(_mcHeather, heatherMask * THREE.MathUtils.clamp((vy - 3.0) / 10.0, 0, 0.72));
    }
  }

  if (londonW > 0.01) {
    _mcTemp.lerp(_mcLondonGreen, londonW * 0.85);
    if (includeWater) {
      const lonCore = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - HORIZON_LONDON_POS.x, z - HORIZON_LONDON_POS.z), 210, 360);
      _mcTemp.lerp(_mcLondonUrban, lonCore * 0.78);
    }
  }
  if (desertW > 0.01) {
    _mcTemp.lerp(_mcSand, desertW);
    if (vy > 8.5) {
      _mcTemp.lerp(_mcRedRock, desertW * THREE.MathUtils.clamp((vy - 8.5) / 12.0, 0, 0.92));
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
      const whiteCityMask = 1 - THREE.MathUtils.smoothstep(areqDist, 110, 185);
      _mcTemp.lerp(_mcArequipaWhite, whiteCityMask * 0.92);
    }
  }
  if (jungleW > 0.01) {
    _mcTemp.lerp(_mcJungle, jungleW);
    _mcTemp.lerp(_mcJungleMoss, jungleW * autumnMask * 0.48);
  }
  if (volcW > 0.01) {
    _mcTemp.lerp(_mcVolcanoBasalt, volcW * 0.95);
    _mcTemp.lerp(_mcVolcanoAsh, volcW * autumnMask * 0.42);
    if (volcDist < 142 && includeWater) {
      const lavaGlow = 1 - THREE.MathUtils.smoothstep(volcDist, 65, 138);
      _mcTemp.lerp(_mcVolcanoLava, lavaGlow);
    }
  }
  if (vy > 19.0 && desertW < 0.3 && volcW < 0.25 && canyonW < 0.25) {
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

  const groundSize = isForest ? 8400 : isHorizon ? 12800 : isHighway ? 3600 : 2600;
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
    // Displaced multi-biome ultra-mega terrain: Highlands + London + Desert/Canyon + Jungle + Volcano + Arequipa
    const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize, 320, 320);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = freeRoamHeightAt(vx, vz);
      posAttr.setY(i, vy);
      const [r, g, b] = freeRoamMapColorAt(vx, vz, false);
      colors[i * 3] = r / 255;
      colors[i * 3 + 1] = g / 255;
      colors[i * 3 + 2] = b / 255;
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
  const extraPaths: { kind: 'asphalt' | 'gravel'; points: { x: number; z: number }[] }[] = [];
  const minimapRamps: { x: number; z: number }[] = [];
  const spinAnimTargets: { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }[] = [];
  const cloudDriftTargets: { mesh: THREE.Object3D; minX: number; maxX: number; speed: number }[] = [];
  const ashDriftTargets: { mesh: THREE.Object3D; baseY: number; maxY: number; speed: number; phase: number }[] = [];

  if (isHorizon) {
    // Forza Horizon 4 Britain XL: Main Ring + Interconnected Asphalt Streets + Highland Gravel Network + 5 Ramps + Strefa Testów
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
    const roadMesh = buildRibbonMesh(samples, 0, def.roadHalfWidth, 0.06, 290, horizonRoadMat, true);
    geometries.push(roadMesh.geometry);
    group.add(roadMesh);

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

    // Build all shared extra asphalt & gravel roads from HORIZON extra network
    const extraRoads = getHorizonExtraRoads();
    extraRoads.forEach((rd) => {
      const roadSamples: TrackSample[] = [];
      const count = rd.points.length;
      for (let i = 0; i < count; i++) {
        const p = rd.points[i].clone();
        p.y = freeRoamHeightAt(p.x, p.z);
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
      const rMesh = buildRibbonMesh(
        roadSamples,
        0,
        rd.halfWidth,
        rd.kind === 'asphalt' ? 0.052 : 0.044,
        rd.kind === 'asphalt' ? 95 : 80,
        rd.kind === 'asphalt' ? horizonRoadMat : dirtRoadMat,
        false
      );
      geometries.push(rMesh.geometry);
      group.add(rMesh);

      const sampledPts = roadSamples
        .filter((_, idx) => idx % 4 === 0 || idx === count - 1)
        .map((s) => ({ x: s.pos.x, z: s.pos.z }));
      extraPaths.push({ kind: rd.kind, points: sampledPts });
      if (!secondaryPoints && rd.kind === 'gravel') {
        secondaryPoints = sampledPts;
      }
    });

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
    const edPlazaGeo = new THREE.PlaneGeometry(165, 165);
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
      if (Math.hypot(bx - HORIZON_HUB_POS.x, bz - HORIZON_HUB_POS.z) < 76) return false;
      if (bx >= 490 && bx <= 765 && bz >= 400 && bz <= 755) return false;
      if (Math.abs(bx - HORIZON_SPEED_TRAP.x) < 28 && bz >= 100 && bz <= 945) return false;
      if (Math.hypot(bx - 245, bz - -105) < 130) return false;
      for (let i = 0; i < HORIZON_PARKING_ZONES.length; i++) {
        const p = HORIZON_PARKING_ZONES[i];
        if (Math.abs(bx - p.x) < p.w * 0.5 + 10 && Math.abs(bz - p.z) < p.d * 0.5 + 10) return false;
      }
      for (let i = 0; i < HORIZON_RAMPS.length; i++) {
        if (Math.hypot(bx - HORIZON_RAMPS[i].x, bz - HORIZON_RAMPS[i].z) < 28) return false;
      }
      for (let j = 0; j < TRACK_SAMPLES; j += 4) {
        if (Math.hypot(bx - samples[j].pos.x, bz - samples[j].pos.z) < def.roadHalfWidth + minRoadClearance) {
          return false;
        }
      }
      for (let rIdx = 0; rIdx < extraRoads.length; rIdx++) {
        const rd = extraRoads[rIdx];
        if (bx < rd.minX - 18 || bx > rd.maxX + 18 || bz < rd.minZ - 18 || bz > rd.maxZ + 18) continue;
        for (let j = 0; j < rd.points.length; j += 2) {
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
    const lonPlazaGeo = new THREE.PlaneGeometry(490, 260);
    lonPlazaGeo.rotateX(-Math.PI / 2);
    geometries.push(thamesGeo, lonPlazaGeo);

    const thamesWater = new THREE.Mesh(thamesGeo, thamesWaterMat);
    thamesWater.position.set(1550, -0.85, -1840);
    const lonPlaza = new THREE.Mesh(lonPlazaGeo, blockMat);
    lonPlaza.position.set(1550, lonBaseY + 0.022, -2140);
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
    for (let i = 0; i < 950; i++) {
      const rx = 1200 + Math.random() * 2550;
      const rz = 250 + Math.random() * 2350;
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
      });
      jCanopies.castShadow = true;
      jTrunks.computeBoundingSphere();
      jCanopies.computeBoundingSphere();
      group.add(jTrunks, jCanopies);
    }

    // ==================== 4. VOLCANO ("WULKAN KALDERA") NW BIOME ====================
    const magmaMat = new THREE.MeshStandardMaterial({
      color: 0xff4500,
      emissive: 0xff5500,
      emissiveIntensity: 2.35,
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
      opacity: 0.55,
      roughness: 0.98,
    });
    materials.push(magmaMat, basaltRockMat, volcanicAshMat);

    // Molten Lava Lake inside Caldera Crater
    const lavaGeo = new THREE.CircleGeometry(118, 36);
    lavaGeo.rotateX(-Math.PI / 2);
    geometries.push(lavaGeo);
    const lavaPool = new THREE.Mesh(lavaGeo, magmaMat);
    lavaPool.position.set(HORIZON_VOLCANO_POS.x, 56.5, HORIZON_VOLCANO_POS.z);
    group.add(lavaPool);

    // Volcanic Basalt Spires around Crater Rim
    const spireGeo = new THREE.ConeGeometry(8.5, 22, 6);
    geometries.push(spireGeo);
    const volcSpires = new THREE.InstancedMesh(spireGeo, basaltRockMat, 22);
    for (let s = 0; s < 22; s++) {
      const ang = (s / 22) * Math.PI * 2;
      const rad = 166 + (s % 3) * 14;
      const vx = HORIZON_VOLCANO_POS.x + Math.cos(ang) * rad;
      const vz = HORIZON_VOLCANO_POS.z + Math.sin(ang) * rad;
      dummy.position.set(vx, freeRoamHeightAt(vx, vz) + 6, vz);
      dummy.rotation.set(0, s * 0.7, (s % 2 === 0 ? 1 : -1) * 0.14);
      dummy.scale.set(0.8 + (s % 3) * 0.3, 0.7 + (s % 4) * 0.25, 0.8 + (s % 2) * 0.3);
      dummy.updateMatrix();
      volcSpires.setMatrixAt(s, dummy.matrix);
    }
    volcSpires.computeBoundingSphere();
    group.add(volcSpires);

    // Rising Volcanic Ash & Ember Plume Clouds above Caldera
    const ashPuffGeo = new THREE.DodecahedronGeometry(22, 1);
    geometries.push(ashPuffGeo);
    for (let p = 0; p < 12; p++) {
      const ash = new THREE.Mesh(ashPuffGeo, volcanicAshMat);
      const startY = 85 + (p / 12) * 170;
      ash.position.set(
        HORIZON_VOLCANO_POS.x + (Math.random() - 0.5) * 65,
        startY,
        HORIZON_VOLCANO_POS.z + (Math.random() - 0.5) * 65
      );
      ash.scale.set(1.2 + Math.random() * 0.9, 0.7 + Math.random() * 0.4, 1.2 + Math.random() * 0.9);
      group.add(ash);
      ashDriftTargets.push({
        mesh: ash,
        baseY: 75,
        maxY: 270,
        speed: 14 + (p % 4) * 3.5,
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
    const arPlazaGeo = new THREE.PlaneGeometry(148, 148);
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

    // Autumn Birch, Golden Oak & Highland Pine trees scattered naturally across Highland Zones
    const hTrees: { x: number; y: number; z: number; scale: number; tint: THREE.Color }[] = [];
    for (let i = 0; i < 950; i++) {
      const rx = -2100 + Math.random() * 4400;
      const rz = -2350 + Math.random() * 4850;
      const b = freeRoamBiomeAt(rx, rz);
      if (b !== 'highlands') continue;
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
      });
      cLower.castShadow = true;
      cUpper.castShadow = true;
      trunks.computeBoundingSphere();
      cLower.computeBoundingSphere();
      cUpper.computeBoundingSphere();
      group.add(trunks, cLower, cUpper);
    }

    // Perimeter Giant Mountain Ridge surrounding Ultra-Mega 8.4 km World
    const mtnGeo = new THREE.ConeGeometry(240, 320, 6);
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x3b4840, roughness: 0.94, flatShading: true });
    geometries.push(mtnGeo);
    materials.push(mtnMat);
    const MTN_COUNT = 72;
    const mountains = new THREE.InstancedMesh(mtnGeo, mtnMat, MTN_COUNT);
    for (let i = 0; i < MTN_COUNT; i++) {
      const ang = (i / MTN_COUNT) * Math.PI * 2;
      const r = 4550 + (Math.random() - 0.5) * 280;
      const hScale = 0.85 + Math.random() * 1.2;
      const mx = Math.cos(ang) * r;
      const mz = Math.sin(ang) * r;
      dummy.position.set(mx, freeRoamHeightAt(mx, mz) + 85 * hScale, mz);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.scale.set(1.0 + Math.random() * 0.7, hScale, 1.0 + Math.random() * 0.7);
      dummy.updateMatrix();
      mountains.setMatrixAt(i, dummy.matrix);
      const tint = 0.76 + Math.random() * 0.3;
      const isWestDesert = mx < -1400 && mz > -400;
      mountains.setColorAt(
        i,
        isWestDesert
          ? new THREE.Color(0.68 * tint, 0.36 * tint, 0.2 * tint)
          : new THREE.Color(0.28 * tint, 0.34 * tint, 0.31 * tint)
      );
    }
    mountains.computeBoundingSphere();
    group.add(mountains);

    // Volumetric 3D Overhead Cloud Clusters drifting across the gigantic world
    const cloudPuffGeo = new THREE.DodecahedronGeometry(38, 1);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.98,
      metalness: 0.0,
      transparent: true,
      opacity: 0.78,
    });
    geometries.push(cloudPuffGeo);
    materials.push(cloudMat);
    for (let c = 0; c < 36; c++) {
      const cg = new THREE.Group();
      const cx0 = -3800 + Math.random() * 7600;
      const cz0 = -3600 + Math.random() * 7200;
      const cy0 = 290 + Math.random() * 140;
      cg.position.set(cx0, cy0, cz0);
      for (let p = 0; p < 4; p++) {
        const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
        puff.position.set((p - 1.5) * 42, (p % 2) * 14, (Math.random() - 0.5) * 28);
        puff.scale.set(1.4 + Math.random() * 0.7, 0.55 + Math.random() * 0.25, 1.1 + Math.random() * 0.5);
        cg.add(puff);
      }
      group.add(cg);
      cloudDriftTargets.push({ mesh: cg, minX: -4600, maxX: 4600, speed: 5.5 + (c % 5) * 2.2 });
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

      const bajaCacti = new THREE.InstancedMesh(cacGeo, cacMat, 110);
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
        bajaCacti.setMatrixAt(i, dummy.matrix);
      }
      bajaCacti.computeBoundingSphere();
      group.add(bajaCacti);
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
    spinAnimTargets.length > 0 || cloudDriftTargets.length > 0 || ashDriftTargets.length > 0
      ? (dt: number) => {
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
        }
      : undefined;

  return {
    group,
    samples,
    roadHalfWidth: def.roadHalfWidth,
    barrierDist: def.barrierDist,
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
      sandyShoresPos: isHorizon ? HORIZON_SANDY_SHORES_POS : undefined,
      dzbeninPos: isHorizon ? HORIZON_DZBENIN_POS : undefined,
      arequipaPos: isHorizon ? HORIZON_AREQUIPA_POS : undefined,
      volcanoPos: isHorizon ? HORIZON_VOLCANO_POS : undefined,
      canyonPos: isHorizon ? HORIZON_CANYON_POS : undefined,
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
