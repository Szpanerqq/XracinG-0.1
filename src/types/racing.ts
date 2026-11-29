import type * as THREE from 'three';

export type GearboxMode = 'auto' | 'manual';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type TrackId = 'fh4' | 'forest' | 'shuto' | 'rally' | 'ebisu' | 'xring' | 'alpine';
export type CarId = 'quattro' | 'silvia' | 'subaru' | 'passat' | 'abarth' | 'alfa' | 'senna';
export type SessionMode = 'solo' | 'ai' | 'freeroam';

export interface CarSpec {
  id: CarId;
  name: string;
  subtitle: string;
  engineLabel: string;
  powerLabel: string;
  basePowerHp: number;
  drivetrainLabel: string;
  drivetrain: 'awd' | 'rwd';
  massKg: number;
  idleRpm: number;
  maxRpm: number;
  shiftUpRpm: number;
  shiftDownRpm: number;
  defaultMaxBoost: number;
  naturallyAspirated?: boolean;
  baseTorque: number;
  finalDrive: number;
  gearRatios: readonly number[];
  aeroDrag: number;
  tireGrip: number;
  engineType: 'r5' | 'tdi' | 'sr20' | 'ej20' | 'twin2' | 'alfa4' | 'v8tt';
}

export const CARS: Record<CarId, CarSpec> = {
  quattro: {
    id: 'quattro',
    name: 'Audi Sport Quattro S1',
    subtitle: 'Group B Legend · 1985 Spec · AWD Quattro',
    engineLabel: '2.1L R5 Turbo',
    powerLabel: '540 KM',
    basePowerHp: 540,
    drivetrainLabel: 'AWD Quattro',
    drivetrain: 'awd',
    massKg: 1090,
    idleRpm: 950,
    maxRpm: 8400,
    shiftUpRpm: 7850,
    shiftDownRpm: 3300,
    defaultMaxBoost: 2.1,
    baseTorque: 365,
    finalDrive: 3.95,
    gearRatios: [-3.3, 3.45, 2.32, 1.66, 1.26, 0.98, 0.78],
    aeroDrag: 0.42,
    tireGrip: 1.06,
    engineType: 'r5',
  },
  silvia: {
    id: 'silvia',
    name: 'Nissan Silvia S15 Drift',
    subtitle: 'D1GP Drift Spec · SR20DET · Big GT Wing',
    engineLabel: '2.0L R4 Turbo',
    powerLabel: '440 KM',
    basePowerHp: 440,
    drivetrainLabel: 'RWD Szpera 2-Way',
    drivetrain: 'rwd',
    massKg: 1180,
    idleRpm: 1050,
    maxRpm: 8000,
    shiftUpRpm: 7550,
    shiftDownRpm: 3100,
    defaultMaxBoost: 1.9,
    baseTorque: 350,
    finalDrive: 4.12,
    gearRatios: [-3.3, 3.62, 2.24, 1.56, 1.22, 1.0, 0.82],
    aeroDrag: 0.37,
    tireGrip: 0.99,
    engineType: 'sr20',
  },
  subaru: {
    id: 'subaru',
    name: 'Subaru Impreza WRC 1998',
    subtitle: 'GC8 22B Rally · Boxer Turbo · Zawieszenie Terenowe',
    engineLabel: '2.0L Boxer EJ20',
    powerLabel: '380 KM',
    basePowerHp: 380,
    drivetrainLabel: 'AWD Symmetrical',
    drivetrain: 'awd',
    massKg: 1230,
    idleRpm: 920,
    maxRpm: 7900,
    shiftUpRpm: 7400,
    shiftDownRpm: 3000,
    defaultMaxBoost: 2.0,
    baseTorque: 390,
    finalDrive: 4.18,
    gearRatios: [-3.35, 3.55, 2.38, 1.72, 1.31, 1.02, 0.82],
    aeroDrag: 0.41,
    tireGrip: 1.09,
    engineType: 'ej20',
  },
  passat: {
    id: 'passat',
    name: 'VW Passat B5.5 1.9 TDI',
    subtitle: 'Autostrada Sleeper · Stage 2 · 4Motion',
    engineLabel: '1.9L TDI PD',
    powerLabel: '235 KM',
    basePowerHp: 235,
    drivetrainLabel: '4Motion AWD',
    drivetrain: 'awd',
    massKg: 1420,
    idleRpm: 820,
    maxRpm: 5200,
    shiftUpRpm: 4600,
    shiftDownRpm: 1900,
    defaultMaxBoost: 1.8,
    baseTorque: 455,
    finalDrive: 3.12,
    gearRatios: [-3.4, 3.58, 2.04, 1.32, 0.94, 0.73, 0.6],
    aeroDrag: 0.3,
    tireGrip: 0.98,
    engineType: 'tdi',
  },
  abarth: {
    id: 'abarth',
    name: '1968 Abarth 595 esseesse',
    subtitle: 'Włoska Legenda · 1968 Spec · Silnik z tyłu RWD',
    engineLabel: '0.7L Twin R2',
    powerLabel: '58 KM',
    basePowerHp: 58,
    drivetrainLabel: 'RWD Silnik Tył',
    drivetrain: 'rwd',
    massKg: 575,
    idleRpm: 1050,
    maxRpm: 6800,
    shiftUpRpm: 6400,
    shiftDownRpm: 2400,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 128,
    finalDrive: 4.45,
    gearRatios: [-3.4, 3.65, 2.35, 1.65, 1.24, 0.98, 0.8],
    aeroDrag: 0.38,
    tireGrip: 0.98,
    engineType: 'twin2',
  },
  alfa: {
    id: 'alfa',
    name: '1965 Alfa Romeo Giulia Sprint GTA',
    subtitle: 'Stradale Bertone · Twin-Cam 1.6 · Alleggerita',
    engineLabel: '1.6L Twin-Cam I4',
    powerLabel: '160 KM',
    basePowerHp: 160,
    drivetrainLabel: 'RWD Klasyk GT',
    drivetrain: 'rwd',
    massKg: 745,
    idleRpm: 1000,
    maxRpm: 7700,
    shiftUpRpm: 7250,
    shiftDownRpm: 2900,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 215,
    finalDrive: 4.25,
    gearRatios: [-3.35, 3.45, 2.24, 1.58, 1.22, 1.0, 0.84],
    aeroDrag: 0.34,
    tireGrip: 1.03,
    engineType: 'alfa4',
  },
  senna: {
    id: 'senna',
    name: '2018 McLaren Senna',
    subtitle: 'Track Hypercar · 4.0L V8 Twin-Turbo · Active Aero',
    engineLabel: '4.0L V8 Twin-Turbo',
    powerLabel: '800 KM',
    basePowerHp: 800,
    drivetrainLabel: 'RWD Hypercar',
    drivetrain: 'rwd',
    massKg: 1198,
    idleRpm: 950,
    maxRpm: 8600,
    shiftUpRpm: 8150,
    shiftDownRpm: 3400,
    defaultMaxBoost: 2.0,
    baseTorque: 525,
    finalDrive: 3.42,
    gearRatios: [-3.2, 3.65, 2.48, 1.82, 1.4, 1.12, 0.91],
    aeroDrag: 0.35,
    tireGrip: 1.22,
    engineType: 'v8tt',
  },
};

export type EngineStage = 1 | 2 | 3;
export type WeightStage = 0 | 1 | 2;
export type TireCompound = 'street' | 'semislick' | 'drift';
export type SpoilerSize = 'stock' | 'gt' | 'huge';
export type StanceLevel = 'stock' | 'sport' | 'low';
export type UnderglowColor = 'none' | 'red' | 'blue' | 'gold' | 'white';

export interface CarTuning {
  engineStage: EngineStage;
  weightStage: WeightStage;
  tireCompound: TireCompound;
  paintHex: string;
  rimHex: string;
  spoilerSize: SpoilerSize;
  stance: StanceLevel;
  underglow: UnderglowColor;
}

export const DEFAULT_TUNING_BY_CAR: Record<CarId, CarTuning> = {
  quattro: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'semislick',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'gt',
    stance: 'stock',
    underglow: 'none',
  },
  silvia: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'drift',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'huge',
    stance: 'sport',
    underglow: 'none',
  },
  subaru: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'semislick',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'gt',
    stance: 'stock',
    underglow: 'none',
  },
  passat: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'street',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'stock',
    stance: 'stock',
    underglow: 'none',
  },
  abarth: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'street',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'stock',
    stance: 'stock',
    underglow: 'none',
  },
  alfa: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'semislick',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'stock',
    stance: 'sport',
    underglow: 'none',
  },
  senna: {
    engineStage: 1,
    weightStage: 0,
    tireCompound: 'semislick',
    paintHex: 'factory',
    rimHex: 'factory',
    spoilerSize: 'huge',
    stance: 'sport',
    underglow: 'none',
  },
};

export const PAINT_SWATCHES: { id: string; label: string; hex: string }[] = [
  { id: 'factory', label: 'Fabryczny', hex: 'factory' },
  { id: 'blue', label: 'Bayside Blue', hex: '#164fd6' },
  { id: 'red', label: 'Czerwień Torowa', hex: '#c81e2b' },
  { id: 'white', label: 'Biała Perła', hex: '#e5e9f0' },
  { id: 'graphite', label: 'Grafit Metalik', hex: '#2f3746' },
  { id: 'black', label: 'Obsydian', hex: '#14171f' },
  { id: 'gold', label: 'Złoty Rajdowy', hex: '#d4940a' },
  { id: 'emerald', label: 'British Green', hex: '#14533c' },
];

export const RIM_SWATCHES: { id: string; label: string; hex: string }[] = [
  { id: 'factory', label: 'Fabryczne', hex: 'factory' },
  { id: 'gold', label: 'Złote JDM', hex: '#d9a00a' },
  { id: 'bronze', label: 'Brązowe TE37', hex: '#8b5e34' },
  { id: 'white', label: 'Białe Rally', hex: '#e5e7eb' },
  { id: 'silver', label: 'Chrom', hex: '#cbd5e1' },
  { id: 'gunmetal', label: 'Grafit', hex: '#334155' },
  { id: 'black', label: 'Czarny Mat', hex: '#18181b' },
];

export interface TunedCarMetrics {
  powerHp: number;
  massKg: number;
  maxRpm: number;
  shiftUpRpm: number;
  baseTorque: number;
  maxBoostLimit: number;
  tireGrip: number;
  rearGripMultiplier: number;
  aeroDrag: number;
}

export function getTunedCarMetrics(spec: CarSpec, tuning: CarTuning): TunedCarMetrics {
  const powerMult = tuning.engineStage === 3 ? 1.32 : tuning.engineStage === 2 ? 1.15 : 1.0;
  const rpmBonus =
    tuning.engineStage === 3
      ? spec.engineType === 'tdi'
        ? 400
        : 600
      : tuning.engineStage === 2
        ? spec.engineType === 'tdi'
          ? 200
          : 300
        : 0;
  const boostCap = spec.naturallyAspirated
    ? 0
    : tuning.engineStage === 3
      ? 2.4
      : tuning.engineStage === 2
        ? Math.min(2.4, Number((spec.defaultMaxBoost + 0.2).toFixed(1)))
        : Math.max(2.2, spec.defaultMaxBoost);

  const weightReduction =
    spec.massKg < 850
      ? tuning.weightStage === 2
        ? 65
        : tuning.weightStage === 1
          ? 35
          : 0
      : tuning.weightStage === 2
        ? 150
        : tuning.weightStage === 1
          ? 80
          : 0;

  const compoundGripMult =
    tuning.tireCompound === 'semislick' ? 1.1 : tuning.tireCompound === 'drift' ? 0.96 : 1.0;
  const rearGripMultiplier =
    tuning.tireCompound === 'semislick' ? 1.06 : tuning.tireCompound === 'drift' ? 0.84 : 1.0;

  const spoilerGripBonus =
    tuning.spoilerSize === 'huge' ? 0.05 : tuning.spoilerSize === 'gt' ? 0.025 : 0;
  const spoilerDragDelta =
    tuning.spoilerSize === 'huge' ? 0.03 : tuning.spoilerSize === 'gt' ? 0.01 : -0.015;
  const stanceGripBonus = tuning.stance === 'low' ? 0.03 : tuning.stance === 'sport' ? 0.015 : 0;

  return {
    powerHp: Math.round(spec.basePowerHp * powerMult),
    massKg: Math.max(460, spec.massKg - weightReduction),
    maxRpm: spec.maxRpm + rpmBonus,
    shiftUpRpm: spec.shiftUpRpm + rpmBonus,
    baseTorque: Math.round(spec.baseTorque * powerMult),
    maxBoostLimit: boostCap,
    tireGrip: spec.tireGrip * compoundGripMult + spoilerGripBonus + stanceGripBonus,
    rearGripMultiplier,
    aeroDrag: Math.max(0.24, spec.aeroDrag + spoilerDragDelta),
  };
}

export interface CarSetup {
  /** Max turbo boost in BAR (1.5 - 2.4) */
  maxBoost: number;
  /** Front brake bias percentage (50 - 72) */
  brakeBias: number;
  /** Suspension stiffness multiplier (0.7 - 1.4) */
  suspensionStiffness: number;
  /** Rear differential slip / drift bias (0.6 - 1.4) */
  rearSlipBias: number;
  /** Final drive ratio multiplier (0.88 - 1.12) */
  finalDriveScale: number;
}

export const DEFAULT_CAR_SETUP: CarSetup = {
  maxBoost: 2.1,
  brakeBias: 60,
  suspensionStiffness: 1.0,
  rearSlipBias: 1.0,
  finalDriveScale: 1.0,
};

export interface GameConfig {
  carId: CarId;
  trackId: TrackId;
  timeOfDay: TimeOfDay;
  gearboxMode: GearboxMode;
  soundEnabled: boolean;
  sessionMode: SessionMode;
  headlightsOn: boolean;
  setup: CarSetup;
  tuning: CarTuning;
}

export interface TrackSample {
  t: number;
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface TrackDefinition {
  id: TrackId;
  name: string;
  subtitle: string;
  lengthLabel: string;
  surfaceLabel: string;
  environment: 'circuit' | 'highway' | 'drift' | 'rally' | 'horizon';
  isPointToPoint?: boolean;
  isFreeRoam?: boolean;
  roadHalfWidth: number;
  barrierDist: number;
  controlPoints: [number, number, number][];
}

export const TRACKS: Record<TrackId, TrackDefinition> = {
  fh4: {
    id: 'fh4',
    name: 'Forza Horizon 4 · Wielka Brytania',
    subtitle: 'Tryb Jazda dowolna (Free Roam) · Otwarty świat + Traffic',
    lengthLabel: 'Otwarty Świat · 5.4 km dróg',
    surfaceLabel: 'Jazda dowolna · Szkocja + Traffic',
    environment: 'horizon',
    isFreeRoam: true,
    roadHalfWidth: 7.4,
    barrierDist: 1120,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -180],
      [-110, 0, -340],
      [-310, 0, -430],
      [-510, 0, -350],
      [-590, 0, -140],
      [-520, 0, 120],
      [-360, 0, 340],
      [-120, 0, 460],
      [190, 0, 440],
      [440, 0, 310],
      [560, 0, 60],
      [520, 0, -210],
      [350, 0, -380],
      [145, 0, -290],
      [70, 0, -120],
      [35, 0, 95],
    ],
  },
  forest: {
    id: 'forest',
    name: 'Leśny OES Szuter',
    subtitle: 'Długi odcinek A→B przez gęsty las · Skoki i szuter',
    lengthLabel: '6.50 km',
    surfaceLabel: 'Szuter leśny · Odcinek A→B',
    environment: 'rally',
    isPointToPoint: true,
    roadHalfWidth: 6.0,
    barrierDist: 10.0,
    controlPoints: [
      [0, 0, 0],
      [0, 0.2, -220],
      [-55, 0.8, -460],
      [45, 1.4, -710],
      [190, 0.6, -930],
      [110, 1.8, -1180],
      [-80, 1.0, -1410],
      [-260, 0.4, -1620],
      [-190, 1.6, -1870],
      [20, 2.2, -2080],
      [250, 0.9, -2260],
      [430, 1.5, -2490],
      [340, 2.4, -2760],
      [120, 1.1, -2960],
      [-140, 0.6, -3130],
      [-370, 1.8, -3340],
      [-450, 0.8, -3610],
      [-280, 2.1, -3860],
      [-30, 1.2, -4050],
      [220, 0.7, -4240],
      [390, 1.9, -4490],
      [280, 1.0, -4760],
      [40, 2.2, -4960],
      [-190, 0.9, -5180],
      [-260, 1.4, -5450],
      [-110, 0.6, -5710],
      [45, 0.2, -5970],
      [60, 0, -6220],
    ],
  },
  shuto: {
    id: 'shuto',
    name: 'Shuto Revival Project',
    subtitle: 'C1 Inner Loop · Ruch uliczny (Traffic) · 3 pasy',
    lengthLabel: '5.80 km',
    surfaceLabel: 'Autostrada miejska Tokyo + Traffic',
    environment: 'highway',
    roadHalfWidth: 10.5,
    barrierDist: 11.4,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -420],
      [-75, 0, -680],
      [-280, 0, -820],
      [-560, 0, -760],
      [-720, 0, -520],
      [-640, 0, -240],
      [-780, 0, 40],
      [-660, 0, 320],
      [-360, 0, 440],
      [-110, 0, 310],
      [25, 0, 170],
    ],
  },
  rally: {
    id: 'rally',
    name: 'Rally OES Szuter',
    subtitle: 'Odcinek terenowy · Wyboje · 3 duże skoki (Hopki)',
    lengthLabel: '2.85 km',
    surfaceLabel: 'Szuter · Piasek · Teren 3D',
    environment: 'rally',
    roadHalfWidth: 6.4,
    barrierDist: 10.6,
    controlPoints: [
      [0, 0, 0],
      [0, 0.4, -140],
      [-35, 1.2, -280],
      [-125, 0.6, -370],
      [-255, 2.2, -330],
      [-320, 0.8, -200],
      [-240, 1.5, -80],
      [-340, 0.5, 55],
      [-280, 2.4, 210],
      [-150, 0.9, 270],
      [-20, 1.4, 210],
      [45, 0.4, 115],
    ],
  },
  ebisu: {
    id: 'ebisu',
    name: 'Ebisu Drift Park',
    subtitle: 'Szerokie łuki · Strefy Clipping · Przekładki S-Turn',
    lengthLabel: '2.10 km',
    surfaceLabel: 'Tor Driftowy · Park Matsuri',
    environment: 'drift',
    roadHalfWidth: 9.2,
    barrierDist: 12.6,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -145],
      [62, 0, -225],
      [165, 0, -210],
      [215, 0, -110],
      [145, 0, -45],
      [95, 0, 20],
      [175, 0, 95],
      [125, 0, 195],
      [10, 0, 170],
      [-70, 0, 95],
      [-15, 0, 60],
    ],
  },
  xring: {
    id: 'xring',
    name: 'X-Ring Circuit',
    subtitle: 'Asfalt · Tarki · Szuter pobocza',
    lengthLabel: '1.85 km',
    surfaceLabel: 'Tor asfaltowy / Pętla GP',
    environment: 'circuit',
    roadHalfWidth: 7.5,
    barrierDist: 12.2,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -140],
      [-45, 0, -210],
      [-140, 0, -220],
      [-210, 0, -150],
      [-170, 0, -60],
      [-240, 0, 30],
      [-190, 0, 140],
      [-85, 0, 180],
      [10, 0, 125],
    ],
  },
  alpine: {
    id: 'alpine',
    name: 'Alpine Passo Loop',
    subtitle: 'Szybkie łuki · Nawroty · Techniczna szykana',
    lengthLabel: '2.40 km',
    surfaceLabel: 'Odcinek górski Group B',
    environment: 'circuit',
    roadHalfWidth: 6.8,
    barrierDist: 11.4,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -175],
      [65, 0, -245],
      [165, 0, -225],
      [200, 0, -120],
      [115, 0, -55],
      [185, 0, 40],
      [155, 0, 155],
      [45, 0, 195],
      [-65, 0, 150],
      [-25, 0, 75],
    ],
  },
};

export const CAMERA_MODES = [
  'Pościg (Chase)',
  'Bliski Pościg (Action)',
  'Maska (Hood)',
  'Kokpit (Driver)',
  'Zderzak (Bumper)',
] as const;

export interface CarDamageReport {
  overall: number;
  front: number;
  rear: number;
  left: number;
  right: number;
  engine: number;
  wheels: [number, number, number, number];
}

export interface TelemetryData {
  carId: CarId;
  speedKmh: number;
  gear: number;
  rpm: number;
  maxRpm: number;
  turboBar: number;
  maxBoost: number;
  throttle: number;
  brake: number;
  handbrake: number;
  gLat: number;
  gLong: number;
  driftAngleDeg: number;
  dirtLevel: number;
  airborne: boolean;
  health: number;
  wrecked: boolean;
  damage: CarDamageReport;
  surface: string;
  isPointToPoint: boolean;
  isFreeRoam: boolean;
  distanceKm: number;
  stageProgressPct: number;
  stageFinished: boolean;
  lap: number;
  currentLapMs: number;
  lastLapMs: number | null;
  bestLapMs: number | null;
  deltaMs: number | null;
  cameraMode: number;
  gearboxMode: GearboxMode;
  headlightsOn: boolean;
  playerPos: { x: number; z: number };
  playerHeading: number;
  aiPos: { x: number; z: number } | null;
  positionInRace: number;
}

export interface MinimapTrackData {
  points: { x: number; z: number }[];
  secondaryPoints?: { x: number; z: number }[];
  hubPos?: { x: number; z: number };
  startLine: { x1: number; z1: number; x2: number; z2: number };
  finishLine?: { x1: number; z1: number; x2: number; z2: number };
  isPointToPoint?: boolean;
  isFreeRoam?: boolean;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}
