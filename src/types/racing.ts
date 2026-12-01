import type * as THREE from 'three';

export type GearboxMode = 'auto' | 'manual';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type TrackId = 'fh4' | 'baja' | 'f1' | 'forest' | 'shuto' | 'rally' | 'ebisu' | 'xring' | 'alpine';
export type CarId =
  | 'gt3rs'
  | 'raptor'
  | 'monster'
  | 'r34'
  | 'dakar'
  | 'f40'
  | 'lfa'
  | 'supra'
  | 'm3e30'
  | 'quattro'
  | 'silvia'
  | 'subaru'
  | 'passat'
  | 'abarth'
  | 'alfa'
  | 'senna'
  | 'f1';
export type SessionMode = 'solo' | 'ai' | 'freeroam';

export type EngineSoundType =
  | 'r5'
  | 'tdi'
  | 'sr20'
  | 'ej20'
  | 'twin2'
  | 'alfa4'
  | 'v8tt'
  | 'v6f1'
  | 'v8sc'
  | '2jz'
  | 's14'
  | 'rb26'
  | 'boxer6'
  | 'v10';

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
  wheelRadius?: number;
  baseTorque: number;
  finalDrive: number;
  gearRatios: readonly number[];
  aeroDrag: number;
  tireGrip: number;
  engineType: EngineSoundType;
}

export const CARS: Record<CarId, CarSpec> = {
  gt3rs: {
    id: 'gt3rs',
    name: '2023 Porsche 911 GT3 RS (992)',
    subtitle: 'Weissach Aero · 4.0L Boxer-6 NA · DRS Łabędzi Spojler',
    engineLabel: '4.0L Boxer-6 NA',
    powerLabel: '525 KM',
    basePowerHp: 525,
    drivetrainLabel: 'RWD Track Aero',
    drivetrain: 'rwd',
    massKg: 1450,
    idleRpm: 1000,
    maxRpm: 9000,
    shiftUpRpm: 8600,
    shiftDownRpm: 3400,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 470,
    finalDrive: 3.68,
    gearRatios: [-3.25, 3.62, 2.44, 1.78, 1.35, 1.06, 0.85],
    aeroDrag: 0.34,
    tireGrip: 1.25,
    engineType: 'boxer6',
  },
  raptor: {
    id: 'raptor',
    name: 'Ford F-150 Raptor R Baja',
    subtitle: 'Desert Trophy · 5.2L V8 Supercharged · Zawieszenie Fox Live',
    engineLabel: '5.2L V8 Predator SC',
    powerLabel: '720 KM',
    basePowerHp: 720,
    drivetrainLabel: 'AWD 4x4 Baja',
    drivetrain: 'awd',
    massKg: 2490,
    idleRpm: 780,
    maxRpm: 7000,
    shiftUpRpm: 6550,
    shiftDownRpm: 2400,
    defaultMaxBoost: 1.9,
    wheelRadius: 0.46,
    baseTorque: 868,
    finalDrive: 4.1,
    gearRatios: [-3.35, 3.48, 2.26, 1.62, 1.24, 0.98, 0.78],
    aeroDrag: 0.5,
    tireGrip: 1.15,
    engineType: 'v8sc',
  },
  r34: {
    id: 'r34',
    name: 'Nissan Skyline GT-R (R34) V-Spec',
    subtitle: 'Godzilla JDM · 2.6L RB26DETT Twin-Turbo · ATTESA AWD',
    engineLabel: '2.6L RB26DETT R6',
    powerLabel: '380 KM',
    basePowerHp: 380,
    drivetrainLabel: 'AWD ATTESA E-TS',
    drivetrain: 'awd',
    massKg: 1540,
    idleRpm: 920,
    maxRpm: 8500,
    shiftUpRpm: 8000,
    shiftDownRpm: 3200,
    defaultMaxBoost: 2.0,
    baseTorque: 420,
    finalDrive: 3.55,
    gearRatios: [-3.3, 3.62, 2.34, 1.68, 1.28, 1.0, 0.81],
    aeroDrag: 0.34,
    tireGrip: 1.12,
    engineType: 'rb26',
  },
  dakar: {
    id: 'dakar',
    name: 'Porsche 911 (992) Dakar',
    subtitle: 'Rally-Raid Ikona · 3.0L Boxer-6 TT · Bagażnik & LED Bar',
    engineLabel: '3.0L Boxer-6 Twin-Turbo',
    powerLabel: '480 KM',
    basePowerHp: 480,
    drivetrainLabel: 'AWD Rally-Raid',
    drivetrain: 'awd',
    massKg: 1605,
    idleRpm: 880,
    maxRpm: 7800,
    shiftUpRpm: 7350,
    shiftDownRpm: 2800,
    defaultMaxBoost: 2.0,
    wheelRadius: 0.39,
    baseTorque: 560,
    finalDrive: 3.72,
    gearRatios: [-3.35, 3.58, 2.36, 1.72, 1.3, 1.02, 0.82],
    aeroDrag: 0.4,
    tireGrip: 1.13,
    engineType: 'boxer6',
  },
  monster: {
    id: 'monster',
    name: 'Horizon Crusher Monster Truck',
    subtitle: '4x4 Bigfoot · Opony 54" · Skok zawieszenia Off-Road',
    engineLabel: '7.0L V8 Supercharged',
    powerLabel: '1150 KM',
    basePowerHp: 1150,
    drivetrainLabel: 'AWD 4x4 Teren',
    drivetrain: 'awd',
    massKg: 2650,
    idleRpm: 800,
    maxRpm: 7000,
    shiftUpRpm: 6500,
    shiftDownRpm: 2500,
    defaultMaxBoost: 1.9,
    wheelRadius: 0.64,
    baseTorque: 1240,
    finalDrive: 4.65,
    gearRatios: [-3.4, 3.35, 2.24, 1.6, 1.22, 0.96, 0.76],
    aeroDrag: 0.64,
    tireGrip: 1.15,
    engineType: 'v8sc',
  },
  f40: {
    id: 'f40',
    name: '1987 Ferrari F40',
    subtitle: 'Pininfarina Ikona · 2.9L V8 Twin-Turbo · Kevlar & Carbon',
    engineLabel: '2.9L V8 Twin-Turbo',
    powerLabel: '478 KM',
    basePowerHp: 478,
    drivetrainLabel: 'RWD Supercar',
    drivetrain: 'rwd',
    massKg: 1100,
    idleRpm: 980,
    maxRpm: 8000,
    shiftUpRpm: 7550,
    shiftDownRpm: 3150,
    defaultMaxBoost: 1.9,
    baseTorque: 425,
    finalDrive: 3.55,
    gearRatios: [-3.2, 3.5, 2.38, 1.76, 1.35, 1.08, 0.86],
    aeroDrag: 0.34,
    tireGrip: 1.14,
    engineType: 'v8tt',
  },
  lfa: {
    id: 'lfa',
    name: '2012 Lexus LFA Nürburgring',
    subtitle: 'Anioł Formuły 1 · 4.8L 1LR-GUE V10 NA · Karbonowy Monokok',
    engineLabel: '4.8L V10 NA',
    powerLabel: '571 KM',
    basePowerHp: 571,
    drivetrainLabel: 'RWD Transaxle',
    drivetrain: 'rwd',
    massKg: 1480,
    idleRpm: 1050,
    maxRpm: 9500,
    shiftUpRpm: 9050,
    shiftDownRpm: 3600,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 445,
    finalDrive: 3.58,
    gearRatios: [-3.25, 3.68, 2.46, 1.78, 1.36, 1.06, 0.84],
    aeroDrag: 0.33,
    tireGrip: 1.16,
    engineType: 'v10',
  },
  supra: {
    id: 'supra',
    name: 'Toyota Supra MK4 (A80)',
    subtitle: 'JZA80 Legenda JDM · 3.0L 2JZ-GTE · Big Single/Twin Turbo',
    engineLabel: '3.0L 2JZ-GTE R6',
    powerLabel: '520 KM',
    basePowerHp: 520,
    drivetrainLabel: 'RWD Szpera Torsen',
    drivetrain: 'rwd',
    massKg: 1460,
    idleRpm: 900,
    maxRpm: 8200,
    shiftUpRpm: 7750,
    shiftDownRpm: 3100,
    defaultMaxBoost: 2.1,
    baseTorque: 465,
    finalDrive: 3.48,
    gearRatios: [-3.3, 3.65, 2.32, 1.65, 1.26, 1.0, 0.8],
    aeroDrag: 0.35,
    tireGrip: 1.07,
    engineType: '2jz',
  },
  m3e30: {
    id: 'm3e30',
    name: 'BMW M3 (E30) Sport Evolution',
    subtitle: 'DTM Homologacja · 2.5L S14 Wolnossący · Szerokie Błotniki',
    engineLabel: '2.5L S14 R4 NA',
    powerLabel: '238 KM',
    basePowerHp: 238,
    drivetrainLabel: 'RWD DTM Klasyk',
    drivetrain: 'rwd',
    massKg: 1200,
    idleRpm: 960,
    maxRpm: 7900,
    shiftUpRpm: 7450,
    shiftDownRpm: 2950,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 270,
    finalDrive: 4.1,
    gearRatios: [-3.3, 3.55, 2.32, 1.65, 1.26, 1.0, 0.82],
    aeroDrag: 0.36,
    tireGrip: 1.06,
    engineType: 's14',
  },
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
  f1: {
    id: 'f1',
    name: 'Apex GP-01 Formula 1',
    subtitle: 'F1 Ground Effect · 1.6L V6 Hybrid · DRS & Docisk Aero',
    engineLabel: '1.6L V6 Hybrid',
    powerLabel: '980 KM',
    basePowerHp: 980,
    drivetrainLabel: 'RWD F1 Aero',
    drivetrain: 'rwd',
    massKg: 798,
    idleRpm: 3800,
    maxRpm: 13500,
    shiftUpRpm: 12550,
    shiftDownRpm: 7200,
    defaultMaxBoost: 2.3,
    baseTorque: 485,
    finalDrive: 3.15,
    gearRatios: [-3.1, 3.35, 2.35, 1.75, 1.36, 1.09, 0.89],
    aeroDrag: 0.31,
    tireGrip: 1.56,
    engineType: 'v6f1',
  },
};

export type EngineStage = 1 | 2 | 3;
export type WeightStage = 0 | 1 | 2;
export type TireCompound = 'street' | 'slick' | 'semislick' | 'rally' | 'drift';
export type SpoilerSize = 'stock' | 'gt' | 'huge';
export type StanceLevel = 'stock' | 'sport' | 'low' | 'offroad';
export type UnderglowColor = 'none' | 'red' | 'blue' | 'gold' | 'white';
export type EngineSwap = 'stock' | '2jz_swap' | 'v8_swap' | 'v10_swap';
export type ExhaustType = 'stock' | 'sport' | 'titanium';
export type ForcedInductionType = 'stock' | 'turbo' | 'twinturbo' | 'supercharger';

export interface CarTuning {
  engineStage: EngineStage;
  engineSwap: EngineSwap;
  exhaustType: ExhaustType;
  forcedInduction: ForcedInductionType;
  weightStage: WeightStage;
  tireCompound: TireCompound;
  paintHex: string;
  rimHex: string;
  spoilerSize: SpoilerSize;
  stance: StanceLevel;
  underglow: UnderglowColor;
}

const makeDefaultTuning = (
  tireCompound: TireCompound,
  spoilerSize: SpoilerSize,
  stance: StanceLevel
): CarTuning => ({
  engineStage: 1,
  engineSwap: 'stock',
  exhaustType: 'stock',
  forcedInduction: 'stock',
  weightStage: 0,
  tireCompound,
  paintHex: 'factory',
  rimHex: 'factory',
  spoilerSize,
  stance,
  underglow: 'none',
});

export const DEFAULT_TUNING_BY_CAR: Record<CarId, CarTuning> = {
  gt3rs: makeDefaultTuning('slick', 'huge', 'sport'),
  raptor: makeDefaultTuning('rally', 'stock', 'offroad'),
  monster: makeDefaultTuning('rally', 'stock', 'offroad'),
  r34: makeDefaultTuning('semislick', 'gt', 'sport'),
  dakar: makeDefaultTuning('rally', 'gt', 'offroad'),
  f40: makeDefaultTuning('semislick', 'gt', 'sport'),
  lfa: makeDefaultTuning('semislick', 'gt', 'sport'),
  supra: makeDefaultTuning('semislick', 'gt', 'sport'),
  m3e30: makeDefaultTuning('semislick', 'gt', 'sport'),
  quattro: makeDefaultTuning('rally', 'gt', 'stock'),
  silvia: makeDefaultTuning('drift', 'huge', 'sport'),
  subaru: makeDefaultTuning('rally', 'gt', 'offroad'),
  passat: makeDefaultTuning('street', 'stock', 'stock'),
  abarth: makeDefaultTuning('street', 'stock', 'stock'),
  alfa: makeDefaultTuning('semislick', 'stock', 'sport'),
  senna: makeDefaultTuning('slick', 'huge', 'sport'),
  f1: makeDefaultTuning('slick', 'huge', 'low'),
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
  naturallyAspirated: boolean;
  effectiveEngineType: EngineSoundType;
  effectiveEngineLabel: string;
  tireGrip: number;
  rearGripMultiplier: number;
  offroadGripMultiplier: number;
  offroadDragMultiplier: number;
  suspensionTravelBonus: number;
  exhaustFlameScale: number;
  aeroDrag: number;
}

export function getTunedCarMetrics(spec: CarSpec, tuning: CarTuning): TunedCarMetrics {
  const stageMult = tuning.engineStage === 3 ? 1.32 : tuning.engineStage === 2 ? 1.15 : 1.0;

  // Engine Swap overrides base engine characteristics when non-stock
  let swapPower = spec.basePowerHp;
  let swapTorque = spec.baseTorque;
  let swapMaxRpm = spec.maxRpm;
  let swapShiftUpRpm = spec.shiftUpRpm;
  let swapMassDelta = 0;
  let effectiveEngineType: EngineSoundType = spec.engineType;
  let effectiveEngineLabel = spec.engineLabel;
  let swapNA = Boolean(spec.naturallyAspirated);

  if (tuning.engineSwap === '2jz_swap') {
    swapPower = Math.max(Math.round(spec.basePowerHp * 1.12), 540);
    swapTorque = Math.max(Math.round(spec.baseTorque * 1.1), 515);
    swapMaxRpm = Math.max(spec.maxRpm, 8300);
    swapShiftUpRpm = swapMaxRpm - 450;
    swapMassDelta = 25;
    effectiveEngineType = '2jz';
    effectiveEngineLabel = '3.0L 2JZ-GTE R6 (Swap)';
    swapNA = false;
  } else if (tuning.engineSwap === 'v8_swap') {
    swapPower = Math.max(Math.round(spec.basePowerHp * 1.18), 650);
    swapTorque = Math.max(Math.round(spec.baseTorque * 1.2), 740);
    swapMaxRpm = 7400;
    swapShiftUpRpm = 6950;
    swapMassDelta = 45;
    effectiveEngineType = 'v8sc';
    effectiveEngineLabel = '6.2L V8 Muscle (Swap)';
    swapNA = Boolean(spec.naturallyAspirated) && tuning.forcedInduction === 'stock';
  } else if (tuning.engineSwap === 'v10_swap') {
    swapPower = Math.max(Math.round(spec.basePowerHp * 1.24), 720);
    swapTorque = Math.max(Math.round(spec.baseTorque * 1.12), 590);
    swapMaxRpm = 9200;
    swapShiftUpRpm = 8750;
    swapMassDelta = 35;
    effectiveEngineType = 'v10';
    effectiveEngineLabel = '5.2L V10 Race (Swap)';
    swapNA = tuning.forcedInduction === 'stock';
  }

  // Exhaust upgrade
  const exhaustMult =
    tuning.exhaustType === 'titanium' ? 1.08 : tuning.exhaustType === 'sport' ? 1.04 : 1.0;
  const exhaustMassDelta = tuning.exhaustType === 'titanium' ? -12 : tuning.exhaustType === 'sport' ? -4 : 0;
  const exhaustFlameScale =
    tuning.exhaustType === 'titanium' ? 1.65 : tuning.exhaustType === 'sport' ? 1.25 : 1.0;

  // Forced Induction / Compressor Swap
  const fiMult =
    tuning.forcedInduction === 'twinturbo'
      ? 1.16
      : tuning.forcedInduction === 'supercharger'
        ? 1.14
        : tuning.forcedInduction === 'turbo'
          ? 1.12
          : 1.0;
  const fiMassDelta =
    tuning.forcedInduction === 'twinturbo'
      ? 22
      : tuning.forcedInduction === 'supercharger'
        ? 26
        : tuning.forcedInduction === 'turbo'
          ? 15
          : 0;

  const isNA = tuning.forcedInduction === 'stock' ? swapNA : false;
  const totalPowerMult = stageMult * exhaustMult * fiMult;

  const rpmBonus =
    tuning.engineStage === 3
      ? effectiveEngineType === 'tdi'
        ? 400
        : 600
      : tuning.engineStage === 2
        ? effectiveEngineType === 'tdi'
          ? 200
          : 300
        : 0;

  const baseBoostRef = Math.max(1.8, spec.defaultMaxBoost || 1.9);
  const fiBoostCap =
    tuning.forcedInduction === 'twinturbo'
      ? 2.4
      : tuning.forcedInduction === 'supercharger'
        ? 2.1
        : tuning.forcedInduction === 'turbo'
          ? 2.3
          : baseBoostRef;
  const boostCap = isNA
    ? 0
    : tuning.engineStage === 3
      ? 2.4
      : tuning.engineStage === 2
        ? Math.min(2.4, Number((fiBoostCap + 0.2).toFixed(1)))
        : Math.max(2.1, fiBoostCap);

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
    tuning.tireCompound === 'slick'
      ? 1.19
      : tuning.tireCompound === 'semislick'
        ? 1.1
        : tuning.tireCompound === 'rally'
          ? 0.96
          : tuning.tireCompound === 'drift'
            ? 0.96
            : 1.0;
  const rearGripMultiplier =
    tuning.tireCompound === 'slick'
      ? 1.1
      : tuning.tireCompound === 'semislick'
        ? 1.06
        : tuning.tireCompound === 'rally'
          ? 1.03
          : tuning.tireCompound === 'drift'
            ? 0.86
            : 1.0;
  const offroadTireMult =
    tuning.tireCompound === 'rally'
      ? 1.32
      : tuning.tireCompound === 'slick'
        ? 0.7
        : tuning.tireCompound === 'semislick'
          ? 0.92
          : tuning.tireCompound === 'drift'
            ? 0.88
            : 1.0;
  const offroadTireDrag =
    tuning.tireCompound === 'rally'
      ? 0.54
      : tuning.tireCompound === 'slick'
        ? 1.38
        : tuning.tireCompound === 'semislick'
          ? 1.12
          : 1.0;

  const spoilerGripBonus =
    tuning.spoilerSize === 'huge' ? 0.05 : tuning.spoilerSize === 'gt' ? 0.025 : 0;
  const spoilerDragDelta =
    tuning.spoilerSize === 'huge' ? 0.03 : tuning.spoilerSize === 'gt' ? 0.01 : -0.015;
  const stanceGripBonus =
    tuning.stance === 'low'
      ? 0.03
      : tuning.stance === 'sport'
        ? 0.015
        : tuning.stance === 'offroad'
          ? -0.02
          : 0;
  const stanceDragDelta = tuning.stance === 'offroad' ? 0.025 : 0;
  const stanceOffroadMult = tuning.stance === 'offroad' ? 1.1 : 1.0;
  const stanceOffroadDrag = tuning.stance === 'offroad' ? 0.68 : 1.0;
  const suspensionTravelBonus = tuning.stance === 'offroad' ? 0.055 : 0;

  return {
    powerHp: Math.round(swapPower * totalPowerMult),
    massKg: Math.max(460, spec.massKg - weightReduction + swapMassDelta + exhaustMassDelta + fiMassDelta),
    maxRpm: swapMaxRpm + rpmBonus,
    shiftUpRpm: swapShiftUpRpm + rpmBonus,
    baseTorque: Math.round(swapTorque * totalPowerMult),
    maxBoostLimit: boostCap,
    naturallyAspirated: isNA,
    effectiveEngineType,
    effectiveEngineLabel,
    tireGrip: spec.tireGrip * compoundGripMult + spoilerGripBonus + stanceGripBonus,
    rearGripMultiplier,
    offroadGripMultiplier: offroadTireMult * stanceOffroadMult,
    offroadDragMultiplier: offroadTireDrag * stanceOffroadDrag,
    suspensionTravelBonus,
    exhaustFlameScale,
    aeroDrag: Math.max(0.24, spec.aeroDrag + spoilerDragDelta + stanceDragDelta),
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
  bankAngle?: number;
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
  hasBanking?: boolean;
  roadHalfWidth: number;
  barrierDist: number;
  controlPoints: [number, number, number][];
}

export const TRACKS: Record<TrackId, TrackDefinition> = {
  fh4: {
    id: 'fh4',
    name: 'Forza Horizon 4 · ULTRA MEGA Świat',
    subtitle: 'Edynburg · Londyn · Sandy Shores · Kanion · Dzbenin · Arequipa · Wulkan + Traffic',
    lengthLabel: 'Otwarty Świat · 86 km dróg',
    surfaceLabel: 'Ultra Free Roam · 7 Biomów · 6 Festiwali + Traffic',
    environment: 'horizon',
    isFreeRoam: true,
    roadHalfWidth: 8.0,
    barrierDist: 5600,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -420],
      [-280, 0, -900],
      [-860, 0, -1420],
      [-420, 0, -2380],
      [620, 0, -2780],
      [1550, 0, -2350],
      [1980, 0, -1720],
      [2560, 0, -960],
      [3180, 0, -120],
      [3380, 0, 920],
      [2860, 0, 1860],
      [2250, 0, 1380],
      [1650, 0, 2320],
      [520, 0, 2860],
      [-680, 0, 2680],
      [-1760, 0, 2240],
      [-2150, 0, 1080],
      [-3180, 0, 1360],
      [-3480, 0, 220],
      [-2880, 0, -980],
      [-1860, 0, -680],
      [-1260, 0, 180],
      [-440, 0, 320],
      [12, 0, 240],
    ],
  },
  baja: {
    id: 'baja',
    name: 'Red Rock Baja · Pustynia & Oaza',
    subtitle: 'Wydmy · Kanion · Oaza z Palmami · Szybkie Hopki Trophy Truck',
    lengthLabel: '4.40 km',
    surfaceLabel: 'Piasek Pustynny · Kanion Baja',
    environment: 'rally',
    roadHalfWidth: 7.4,
    barrierDist: 12.2,
    controlPoints: [
      [0, 0, 0],
      [0, 0.3, -240],
      [-115, 1.8, -480],
      [-340, 1.0, -560],
      [-580, 2.8, -360],
      [-640, 0.9, -60],
      [-480, 1.9, 195],
      [-590, 0.6, 460],
      [-370, 2.5, 680],
      [-70, 1.2, 620],
      [175, 1.7, 410],
      [115, 0.7, 175],
    ],
  },
  f1: {
    id: 'f1',
    name: 'Apex Horizon GP · Tor F1',
    subtitle: 'Nachylone łuki (Banking 20°) · Strefy DRS · Aleja Pit Lane',
    lengthLabel: '4.15 km',
    surfaceLabel: 'Tor Formuły 1 · Nachylone zakręty',
    environment: 'circuit',
    hasBanking: true,
    roadHalfWidth: 9.2,
    barrierDist: 14.8,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -340],
      [-45, 0, -560],
      [-210, 0, -680],
      [-430, 0, -610],
      [-520, 0, -410],
      [-370, 0, -275],
      [-295, 0, -135],
      [-470, 0, 35],
      [-540, 0, 250],
      [-370, 0, 440],
      [-95, 0, 455],
      [145, 0, 315],
      [120, 0, 145],
      [18, 0, 95],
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
  lastJumpMeters: number;
  bestJumpMeters: number;
  speedTrapKmh: number;
  washFlash: boolean;
  nearbyFestival: { id: string; label: string; biome: string } | null;
}

export interface MinimapExtraPath {
  kind: 'asphalt' | 'gravel';
  points: { x: number; z: number }[];
}

export interface MinimapFestivalPin {
  id: string;
  label: string;
  biome: string;
  short: string;
  x: number;
  z: number;
}

export interface MinimapTrackData {
  trackId: TrackId;
  points: { x: number; z: number }[];
  secondaryPoints?: { x: number; z: number }[];
  extraPaths?: MinimapExtraPath[];
  hubPos?: { x: number; z: number };
  edinburghPos?: { x: number; z: number };
  londonPos?: { x: number; z: number };
  sandyShoresPos?: { x: number; z: number };
  dzbeninPos?: { x: number; z: number };
  arequipaPos?: { x: number; z: number };
  volcanoPos?: { x: number; z: number };
  canyonPos?: { x: number; z: number };
  festivals?: MinimapFestivalPin[];
  parkingZones?: { x: number; z: number }[];
  testZonePos?: { x: number; z: number };
  ramps?: { x: number; z: number }[];
  startLine: { x1: number; z1: number; x2: number; z2: number };
  finishLine?: { x1: number; z1: number; x2: number; z2: number };
  isPointToPoint?: boolean;
  isFreeRoam?: boolean;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}
