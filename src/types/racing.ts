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
  | 'f1'
  | 'charger_drag'
  | 'gtr_drag'
  | 'hyper2000'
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
  | 'trackhawk'
  | 'audi_r8_v10'
  | 'mclaren_765lt'
  | 'ferrari_812'
  | 'pagani_zonda'
  | 'porsche_918'
  | 'nissan_s13'
  | 'honda_s2000'
  | 'mazda_miata'
  | 'toyota_ae86'
  | 'bmw_m4_gt'
  | 'mustang_gtd'
  | 'charger_hellcat'
  | 'focus_rs_rx'
  | 'defender_dakar'
  | 'urus_performante';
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
  | 'v10'
  | 'v12'
  | 'rotary'
  | 'jet';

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
  charger_drag: {
    id: 'charger_drag',
    name: '1970 Dodge Charger R/T Pro Mod',
    subtitle: 'Strefa Drag Spec · 9.4L Hemi Blower · Wheelie Bar & Spadochrony',
    engineLabel: '9.4L V8 Hemi Blower',
    powerLabel: '1480 KM',
    basePowerHp: 1480,
    drivetrainLabel: 'RWD Drag Slicks',
    drivetrain: 'rwd',
    massKg: 1340,
    idleRpm: 1050,
    maxRpm: 8400,
    shiftUpRpm: 7950,
    shiftDownRpm: 3100,
    defaultMaxBoost: 2.3,
    wheelRadius: 0.42,
    baseTorque: 1620,
    finalDrive: 3.35,
    gearRatios: [-3.2, 3.35, 2.2, 1.52, 1.12, 0.88, 0.72],
    aeroDrag: 0.36,
    tireGrip: 1.48,
    engineType: 'v8sc',
  },
  gtr_drag: {
    id: 'gtr_drag',
    name: 'Nissan GT-R (R35) Alpha-20 Drag',
    subtitle: 'Billet VR38 Twin-Turbo · 2150 KM · Wydech z Maski & Spadochrony',
    engineLabel: '4.1L VR38 Billet TT',
    powerLabel: '2150 KM',
    basePowerHp: 2150,
    drivetrainLabel: 'AWD Drag Launch',
    drivetrain: 'awd',
    massKg: 1490,
    idleRpm: 1200,
    maxRpm: 9400,
    shiftUpRpm: 8950,
    shiftDownRpm: 3800,
    defaultMaxBoost: 2.4,
    wheelRadius: 0.38,
    baseTorque: 1980,
    finalDrive: 3.12,
    gearRatios: [-3.2, 3.45, 2.28, 1.58, 1.15, 0.88, 0.7],
    aeroDrag: 0.29,
    tireGrip: 1.56,
    engineType: 'rb26',
  },
  hyper2000: {
    id: 'hyper2000',
    name: 'Apex Hyperion-X 2000 (Mach 1.6)',
    subtitle: 'Hipersoniczny Bolide Jet · Podwójny Dopalacz · 2000+ km/h V-Max',
    engineLabel: 'Twin-Turbine Afterburner',
    powerLabel: '5600 KM',
    basePowerHp: 5600,
    drivetrainLabel: 'AWD LSR Jet',
    drivetrain: 'awd',
    massKg: 1120,
    idleRpm: 3200,
    maxRpm: 16800,
    shiftUpRpm: 16000,
    shiftDownRpm: 6800,
    defaultMaxBoost: 2.4,
    wheelRadius: 0.36,
    baseTorque: 11200,
    finalDrive: 2.15,
    gearRatios: [-3.1, 3.2, 2.15, 1.52, 1.12, 0.82, 0.42],
    aeroDrag: 0.013,
    tireGrip: 1.75,
    engineType: 'jet',
  },
  chiron_ss: {
    id: 'chiron_ss',
    name: 'Bugatti Chiron Super Sport 300+',
    subtitle: 'Longtail Rekordzista · 8.0L W16 Quad-Turbo · 490+ km/h V-Max',
    engineLabel: '8.0L W16 Quad-Turbo',
    powerLabel: '1600 KM',
    basePowerHp: 1600,
    drivetrainLabel: 'AWD Hypercar',
    drivetrain: 'awd',
    massKg: 1995,
    idleRpm: 850,
    maxRpm: 7200,
    shiftUpRpm: 6850,
    shiftDownRpm: 2800,
    defaultMaxBoost: 2.3,
    baseTorque: 1380,
    finalDrive: 2.85,
    gearRatios: [-3.2, 3.25, 2.18, 1.54, 1.15, 0.88, 0.68],
    aeroDrag: 0.22,
    tireGrip: 1.38,
    engineType: 'v12',
  },
  jesko: {
    id: 'jesko',
    name: 'Koenigsegg Jesko Absolut',
    subtitle: 'Szwedzki Pocisk · 5.0L V8 Twin-Turbo · Ultra-Niskie Opory Aero',
    engineLabel: '5.0L V8 Twin-Turbo',
    powerLabel: '1625 KM',
    basePowerHp: 1625,
    drivetrainLabel: 'RWD Megacar',
    drivetrain: 'rwd',
    massKg: 1390,
    idleRpm: 950,
    maxRpm: 8500,
    shiftUpRpm: 8100,
    shiftDownRpm: 3300,
    defaultMaxBoost: 2.3,
    baseTorque: 1240,
    finalDrive: 2.78,
    gearRatios: [-3.2, 3.3, 2.22, 1.58, 1.18, 0.9, 0.69],
    aeroDrag: 0.2,
    tireGrip: 1.34,
    engineType: 'v8tt',
  },
  svj: {
    id: 'svj',
    name: 'Lamborghini Aventador SVJ',
    subtitle: 'ALA 2.0 Aero · 6.5L V12 Wolnossący · Karbonowe Skrzydło',
    engineLabel: '6.5L V12 L539 NA',
    powerLabel: '770 KM',
    basePowerHp: 770,
    drivetrainLabel: 'AWD Haldex V12',
    drivetrain: 'awd',
    massKg: 1525,
    idleRpm: 1000,
    maxRpm: 8700,
    shiftUpRpm: 8300,
    shiftDownRpm: 3400,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 640,
    finalDrive: 3.45,
    gearRatios: [-3.2, 3.55, 2.38, 1.72, 1.32, 1.04, 0.82],
    aeroDrag: 0.31,
    tireGrip: 1.32,
    engineType: 'v12',
  },
  rx7: {
    id: 'rx7',
    name: 'Mazda RX-7 (FD3S) Spirit R',
    subtitle: 'Tokio Legenda Wankel · 1.3L 13B Twin-Rotor · 9200 RPM Drift',
    engineLabel: '1.3L 13B-REW Rotary',
    powerLabel: '360 KM',
    basePowerHp: 360,
    drivetrainLabel: 'RWD Rotary Twin-Turbo',
    drivetrain: 'rwd',
    massKg: 1260,
    idleRpm: 1100,
    maxRpm: 9200,
    shiftUpRpm: 8700,
    shiftDownRpm: 3600,
    defaultMaxBoost: 1.9,
    baseTorque: 335,
    finalDrive: 3.92,
    gearRatios: [-3.3, 3.62, 2.34, 1.66, 1.26, 1.0, 0.81],
    aeroDrag: 0.33,
    tireGrip: 1.03,
    engineType: 'rotary',
  },
  nsx: {
    id: 'nsx',
    name: '1992 Honda NSX-R (NA1)',
    subtitle: 'Złota Era JDM · 3.0L VTEC C30A NA · Zestrojone przez Sennę',
    engineLabel: '3.0L V6 VTEC NA',
    powerLabel: '290 KM',
    basePowerHp: 290,
    drivetrainLabel: 'RWD Mid-Engine',
    drivetrain: 'rwd',
    massKg: 1230,
    idleRpm: 950,
    maxRpm: 8300,
    shiftUpRpm: 7900,
    shiftDownRpm: 3200,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 305,
    finalDrive: 4.06,
    gearRatios: [-3.3, 3.58, 2.36, 1.68, 1.28, 1.0, 0.82],
    aeroDrag: 0.31,
    tireGrip: 1.12,
    engineType: 's14',
  },
  evo9: {
    id: 'evo9',
    name: 'Mitsubishi Lancer Evo IX MR',
    subtitle: 'Rajdowy Wojownik · 2.0L 4G63 MIVEC Turbo · Super AYC',
    engineLabel: '2.0L 4G63 Turbo',
    powerLabel: '390 KM',
    basePowerHp: 390,
    drivetrainLabel: 'AWD Super AYC',
    drivetrain: 'awd',
    massKg: 1410,
    idleRpm: 940,
    maxRpm: 8000,
    shiftUpRpm: 7550,
    shiftDownRpm: 3050,
    defaultMaxBoost: 2.1,
    baseTorque: 445,
    finalDrive: 4.15,
    gearRatios: [-3.35, 3.52, 2.34, 1.7, 1.3, 1.02, 0.82],
    aeroDrag: 0.39,
    tireGrip: 1.13,
    engineType: 'sr20',
  },
  z350: {
    id: 'z350',
    name: 'Nissan 350Z (Z33) Tokyo Drift',
    subtitle: 'Shibuya Widebody · 3.5L VQ35 Twin-Turbo · Szpera Drift',
    engineLabel: '3.5L VQ35 Twin-Turbo',
    powerLabel: '410 KM',
    basePowerHp: 410,
    drivetrainLabel: 'RWD Drift Spec',
    drivetrain: 'rwd',
    massKg: 1440,
    idleRpm: 920,
    maxRpm: 7800,
    shiftUpRpm: 7350,
    shiftDownRpm: 2950,
    defaultMaxBoost: 1.9,
    baseTorque: 420,
    finalDrive: 3.72,
    gearRatios: [-3.3, 3.6, 2.28, 1.6, 1.24, 1.0, 0.82],
    aeroDrag: 0.35,
    tireGrip: 1.01,
    engineType: 'rb26',
  },
  viper_acr: {
    id: 'viper_acr',
    name: '2017 Dodge Viper ACR Extreme',
    subtitle: 'Król Nürburgringu · 8.4L V10 NA · Ogromny Docisk Aero',
    engineLabel: '8.4L V10 NA',
    powerLabel: '655 KM',
    basePowerHp: 655,
    drivetrainLabel: 'RWD Track Monster',
    drivetrain: 'rwd',
    massKg: 1520,
    idleRpm: 820,
    maxRpm: 6800,
    shiftUpRpm: 6400,
    shiftDownRpm: 2500,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 760,
    finalDrive: 3.45,
    gearRatios: [-3.2, 3.4, 2.24, 1.62, 1.24, 1.0, 0.78],
    aeroDrag: 0.36,
    tireGrip: 1.36,
    engineType: 'v10',
  },
  gt500: {
    id: 'gt500',
    name: 'Ford Mustang Shelby GT500',
    subtitle: 'Amerykański Drapieżnik · 5.2L Predator V8 Kompresor · Line Lock',
    engineLabel: '5.2L V8 Predator SC',
    powerLabel: '770 KM',
    basePowerHp: 770,
    drivetrainLabel: 'RWD Muscle',
    drivetrain: 'rwd',
    massKg: 1890,
    idleRpm: 800,
    maxRpm: 7500,
    shiftUpRpm: 7100,
    shiftDownRpm: 2700,
    defaultMaxBoost: 1.9,
    baseTorque: 845,
    finalDrive: 3.55,
    gearRatios: [-3.25, 3.48, 2.26, 1.6, 1.22, 0.96, 0.76],
    aeroDrag: 0.35,
    tireGrip: 1.16,
    engineType: 'v8sc',
  },
  c8z: {
    id: 'c8z',
    name: 'Chevrolet Corvette Z06 (C8)',
    subtitle: 'Płaski Wał LT6 · 5.5L V8 NA 8600 RPM · Centralny Silnik',
    engineLabel: '5.5L LT6 Flat-Plane V8',
    powerLabel: '670 KM',
    basePowerHp: 670,
    drivetrainLabel: 'RWD Mid-Engine',
    drivetrain: 'rwd',
    massKg: 1560,
    idleRpm: 950,
    maxRpm: 8600,
    shiftUpRpm: 8200,
    shiftDownRpm: 3300,
    defaultMaxBoost: 0,
    naturallyAspirated: true,
    baseTorque: 575,
    finalDrive: 3.62,
    gearRatios: [-3.2, 3.62, 2.42, 1.74, 1.32, 1.04, 0.82],
    aeroDrag: 0.32,
    tireGrip: 1.28,
    engineType: 'v10',
  },
  amg_gt: {
    id: 'amg_gt',
    name: 'Mercedes-AMG GT Black Series',
    subtitle: 'Affalterbach GT3 · 4.0L V8 BiTurbo · Karbonowy Splitter',
    engineLabel: '4.0L V8 Flat-Plane BiTurbo',
    powerLabel: '730 KM',
    basePowerHp: 730,
    drivetrainLabel: 'RWD Track GT',
    drivetrain: 'rwd',
    massKg: 1540,
    idleRpm: 900,
    maxRpm: 7600,
    shiftUpRpm: 7200,
    shiftDownRpm: 2900,
    defaultMaxBoost: 2.0,
    baseTorque: 740,
    finalDrive: 3.38,
    gearRatios: [-3.2, 3.55, 2.36, 1.7, 1.3, 1.02, 0.8],
    aeroDrag: 0.33,
    tireGrip: 1.29,
    engineType: 'v8tt',
  },
  rs6: {
    id: 'rs6',
    name: 'Audi RS6 Avant Performance',
    subtitle: 'Król Autostrady i Moskwy · 4.0L V8 BiTurbo · Kombi 305+ km/h',
    engineLabel: '4.0L V8 TFSI BiTurbo',
    powerLabel: '630 KM',
    basePowerHp: 630,
    drivetrainLabel: 'AWD Quattro Sport',
    drivetrain: 'awd',
    massKg: 2075,
    idleRpm: 780,
    maxRpm: 7000,
    shiftUpRpm: 6600,
    shiftDownRpm: 2400,
    defaultMaxBoost: 2.0,
    baseTorque: 790,
    finalDrive: 3.22,
    gearRatios: [-3.3, 3.52, 2.28, 1.62, 1.24, 0.96, 0.76],
    aeroDrag: 0.31,
    tireGrip: 1.16,
    engineType: 'v8tt',
  },
  g63_4x4: {
    id: 'g63_4x4',
    name: 'Mercedes-AMG G 63 4x4²',
    subtitle: 'Mosty Portalowe · 4.0L V8 BiTurbo · Bestia w Góry i Przełaj',
    engineLabel: '4.0L V8 BiTurbo 4x4²',
    powerLabel: '680 KM',
    basePowerHp: 680,
    drivetrainLabel: 'AWD 4x4 Portal',
    drivetrain: 'awd',
    massKg: 2520,
    idleRpm: 780,
    maxRpm: 6800,
    shiftUpRpm: 6350,
    shiftDownRpm: 2300,
    defaultMaxBoost: 1.9,
    wheelRadius: 0.44,
    baseTorque: 860,
    finalDrive: 4.05,
    gearRatios: [-3.35, 3.5, 2.28, 1.64, 1.24, 0.98, 0.78],
    aeroDrag: 0.54,
    tireGrip: 1.14,
    engineType: 'v8tt',
  },
  niva_rally: {
    id: 'niva_rally',
    name: 'Łada Niva 4x4 Dakar (Moskwa Spec)',
    subtitle: 'Tajga & Przełaj · 2.0L Turbo Rajd · Klatka & Bagażnik Wyprawowy',
    engineLabel: '2.0L Turbo Dakar Spec',
    powerLabel: '320 KM',
    basePowerHp: 320,
    drivetrainLabel: 'AWD 4x4 Blokada',
    drivetrain: 'awd',
    massKg: 1280,
    idleRpm: 880,
    maxRpm: 7600,
    shiftUpRpm: 7100,
    shiftDownRpm: 2700,
    defaultMaxBoost: 2.0,
    wheelRadius: 0.38,
    baseTorque: 385,
    finalDrive: 4.25,
    gearRatios: [-3.4, 3.6, 2.38, 1.72, 1.3, 1.02, 0.82],
    aeroDrag: 0.45,
    tireGrip: 1.09,
    engineType: 'r5',
  },
  trackhawk: {
    id: 'trackhawk',
    name: 'Jeep Grand Cherokee Trackhawk',
    subtitle: 'SUV Hellcat · 6.2L V8 Kompresor · Launch Control AWD',
    engineLabel: '6.2L V8 Hellcat SC',
    powerLabel: '717 KM',
    basePowerHp: 717,
    drivetrainLabel: 'AWD Hellcat SUV',
    drivetrain: 'awd',
    massKg: 2390,
    idleRpm: 780,
    maxRpm: 6600,
    shiftUpRpm: 6200,
    shiftDownRpm: 2300,
    defaultMaxBoost: 1.9,
    wheelRadius: 0.38,
    baseTorque: 875,
    finalDrive: 3.7,
    gearRatios: [-3.35, 3.48, 2.26, 1.62, 1.24, 0.98, 0.78],
    aeroDrag: 0.44,
    tireGrip: 1.18,
    engineType: 'v8sc',
  },
  audi_r8_v10: {
    id: 'audi_r8_v10',
    name: 'Audi R8 V10 Performance',
    subtitle: '5.2L V10 Wolnossący · Quattro S tronic',
    engineLabel: '5.2L FSI V10 NA',
    powerLabel: '620 KM',
    basePowerHp: 620,
    drivetrainLabel: 'AWD Quattro',
    drivetrain: 'awd',
    massKg: 1595,
    idleRpm: 880,
    maxRpm: 8700,
    shiftUpRpm: 8300,
    shiftDownRpm: 3200,
    defaultMaxBoost: 0,
    wheelRadius: 0.34,
    baseTorque: 580,
    finalDrive: 4.15,
    gearRatios: [-3.4, 3.35, 2.24, 1.62, 1.24, 0.98, 0.8],
    aeroDrag: 0.34,
    tireGrip: 1.32,
    engineType: 'v10',
  },
  mclaren_765lt: {
    id: 'mclaren_765lt',
    name: 'McLaren 765LT',
    subtitle: 'Longtail · 4.0L V8 Twin-Turbo · Tytanowy Wydech',
    engineLabel: '4.0L V8 Twin-Turbo',
    powerLabel: '765 KM',
    basePowerHp: 765,
    drivetrainLabel: 'RWD Monocage II',
    drivetrain: 'rwd',
    massKg: 1339,
    idleRpm: 900,
    maxRpm: 8500,
    shiftUpRpm: 8100,
    shiftDownRpm: 3100,
    defaultMaxBoost: 1.95,
    wheelRadius: 0.34,
    baseTorque: 800,
    finalDrive: 3.65,
    gearRatios: [-3.35, 3.25, 2.18, 1.56, 1.19, 0.93, 0.74],
    aeroDrag: 0.31,
    tireGrip: 1.38,
    engineType: 'v8tt',
  },
  ferrari_812: {
    id: 'ferrari_812',
    name: 'Ferrari 812 Competizione',
    subtitle: '6.5L V12 9500 RPM · Front-Mid GT Torowy',
    engineLabel: '6.5L V12 NA',
    powerLabel: '830 KM',
    basePowerHp: 830,
    drivetrainLabel: 'RWD F1-DCT',
    drivetrain: 'rwd',
    massKg: 1487,
    idleRpm: 950,
    maxRpm: 9500,
    shiftUpRpm: 9100,
    shiftDownRpm: 3400,
    defaultMaxBoost: 0,
    wheelRadius: 0.35,
    baseTorque: 692,
    finalDrive: 3.9,
    gearRatios: [-3.4, 3.3, 2.22, 1.6, 1.21, 0.95, 0.76],
    aeroDrag: 0.33,
    tireGrip: 1.35,
    engineType: 'v12',
  },
  pagani_zonda: {
    id: 'pagani_zonda',
    name: 'Pagani Zonda R',
    subtitle: 'Karbonowy Hipersamochód Torowy · AMG 6.0L V12',
    engineLabel: '6.0L AMG V12 NA',
    powerLabel: '750 KM',
    basePowerHp: 750,
    drivetrainLabel: 'RWD Sekwencja',
    drivetrain: 'rwd',
    massKg: 1070,
    idleRpm: 1050,
    maxRpm: 9000,
    shiftUpRpm: 8650,
    shiftDownRpm: 3500,
    defaultMaxBoost: 0,
    wheelRadius: 0.34,
    baseTorque: 710,
    finalDrive: 3.85,
    gearRatios: [-3.4, 3.15, 2.15, 1.58, 1.21, 0.96, 0.77],
    aeroDrag: 0.36,
    tireGrip: 1.46,
    engineType: 'v12',
  },
  porsche_918: {
    id: 'porsche_918',
    name: 'Porsche 918 Spyder',
    subtitle: 'Weissach Pack · 4.6L V8 + Hybryda E-AWD',
    engineLabel: '4.6L V8 Hybrid',
    powerLabel: '887 KM',
    basePowerHp: 887,
    drivetrainLabel: 'AWD Hybryda',
    drivetrain: 'awd',
    massKg: 1634,
    idleRpm: 900,
    maxRpm: 9150,
    shiftUpRpm: 8800,
    shiftDownRpm: 3200,
    defaultMaxBoost: 1.2,
    wheelRadius: 0.34,
    baseTorque: 1280,
    finalDrive: 3.45,
    gearRatios: [-3.35, 3.22, 2.15, 1.54, 1.18, 0.92, 0.73],
    aeroDrag: 0.31,
    tireGrip: 1.4,
    engineType: 'v10',
  },
  nissan_s13: {
    id: 'nissan_s13',
    name: 'Nissan 240SX S13 Drift',
    subtitle: 'Rocket Bunny · SR20DET Big Turbo · Kąt Skrętu',
    engineLabel: '2.0L SR20DET Turbo',
    powerLabel: '420 KM',
    basePowerHp: 420,
    drivetrainLabel: 'RWD Drift',
    drivetrain: 'rwd',
    massKg: 1180,
    idleRpm: 850,
    maxRpm: 7900,
    shiftUpRpm: 7500,
    shiftDownRpm: 2800,
    defaultMaxBoost: 1.65,
    wheelRadius: 0.32,
    baseTorque: 495,
    finalDrive: 4.1,
    gearRatios: [-3.5, 3.45, 2.18, 1.54, 1.18, 0.94, 0.76],
    aeroDrag: 0.35,
    tireGrip: 1.06,
    engineType: 'sr20',
  },
  honda_s2000: {
    id: 'honda_s2000',
    name: 'Honda S2000 AP2',
    subtitle: 'VTEC 8500 RPM · Roadster 50:50 · Purysta',
    engineLabel: '2.2L F22C VTEC',
    powerLabel: '240 KM',
    basePowerHp: 240,
    drivetrainLabel: 'RWD Torsen',
    drivetrain: 'rwd',
    massKg: 1245,
    idleRpm: 900,
    maxRpm: 8500,
    shiftUpRpm: 8200,
    shiftDownRpm: 3600,
    defaultMaxBoost: 0,
    wheelRadius: 0.31,
    baseTorque: 220,
    finalDrive: 4.3,
    gearRatios: [-3.55, 3.4, 2.25, 1.64, 1.26, 1.0, 0.81],
    aeroDrag: 0.33,
    tireGrip: 1.18,
    engineType: 's14',
  },
  mazda_miata: {
    id: 'mazda_miata',
    name: 'Mazda MX-5 Miata ND',
    subtitle: 'Jinba Ittai · Lekki Roadster 1030 kg',
    engineLabel: '2.0L Skyactiv-G NA',
    powerLabel: '184 KM',
    basePowerHp: 184,
    drivetrainLabel: 'RWD Lekki',
    drivetrain: 'rwd',
    massKg: 1030,
    idleRpm: 800,
    maxRpm: 7600,
    shiftUpRpm: 7300,
    shiftDownRpm: 3100,
    defaultMaxBoost: 0,
    wheelRadius: 0.3,
    baseTorque: 205,
    finalDrive: 4.1,
    gearRatios: [-3.5, 3.45, 2.24, 1.62, 1.24, 0.99, 0.8],
    aeroDrag: 0.33,
    tireGrip: 1.16,
    engineType: 's14',
  },
  toyota_ae86: {
    id: 'toyota_ae86',
    name: 'Toyota Sprinter Trueno AE86',
    subtitle: '4A-GE 16V · Legenda Touge Akina · 940 kg',
    engineLabel: '1.6L 4A-GE NA',
    powerLabel: '175 KM',
    basePowerHp: 175,
    drivetrainLabel: 'RWD Touge',
    drivetrain: 'rwd',
    massKg: 940,
    idleRpm: 920,
    maxRpm: 8200,
    shiftUpRpm: 7850,
    shiftDownRpm: 3400,
    defaultMaxBoost: 0,
    wheelRadius: 0.29,
    baseTorque: 178,
    finalDrive: 4.5,
    gearRatios: [-3.6, 3.55, 2.28, 1.64, 1.25, 1.0, 0.82],
    aeroDrag: 0.34,
    tireGrip: 1.08,
    engineType: 's14',
  },
  bmw_m4_gt: {
    id: 'bmw_m4_gt',
    name: 'BMW M4 CSL (G82)',
    subtitle: '3.0L R6 Twin-Turbo S58 · Karbonowa Edycja',
    engineLabel: '3.0L S58 R6 Twin-Turbo',
    powerLabel: '550 KM',
    basePowerHp: 550,
    drivetrainLabel: 'RWD M-Diff',
    drivetrain: 'rwd',
    massKg: 1625,
    idleRpm: 800,
    maxRpm: 7400,
    shiftUpRpm: 7050,
    shiftDownRpm: 2600,
    defaultMaxBoost: 1.85,
    wheelRadius: 0.34,
    baseTorque: 650,
    finalDrive: 3.65,
    gearRatios: [-3.4, 3.35, 2.2, 1.58, 1.21, 0.96, 0.77],
    aeroDrag: 0.34,
    tireGrip: 1.26,
    engineType: '2jz',
  },
  mustang_gtd: {
    id: 'mustang_gtd',
    name: 'Ford Mustang GTD',
    subtitle: '5.2L V8 Kompresor · Karbonowe Widebody GT3',
    engineLabel: '5.2L Predator V8 SC',
    powerLabel: '815 KM',
    basePowerHp: 815,
    drivetrainLabel: 'RWD Transaxle',
    drivetrain: 'rwd',
    massKg: 1680,
    idleRpm: 820,
    maxRpm: 7650,
    shiftUpRpm: 7300,
    shiftDownRpm: 2700,
    defaultMaxBoost: 1.9,
    wheelRadius: 0.35,
    baseTorque: 900,
    finalDrive: 3.55,
    gearRatios: [-3.35, 3.3, 2.18, 1.56, 1.2, 0.95, 0.76],
    aeroDrag: 0.36,
    tireGrip: 1.34,
    engineType: 'v8sc',
  },
  charger_hellcat: {
    id: 'charger_hellcat',
    name: 'Dodge Charger SRT Hellcat Redeye',
    subtitle: '6.2L V8 HEMI Kompresor · Widebody Muscle',
    engineLabel: '6.2L HEMI V8 SC',
    powerLabel: '797 KM',
    basePowerHp: 797,
    drivetrainLabel: 'RWD Muscle',
    drivetrain: 'rwd',
    massKg: 2080,
    idleRpm: 760,
    maxRpm: 6700,
    shiftUpRpm: 6350,
    shiftDownRpm: 2300,
    defaultMaxBoost: 1.95,
    wheelRadius: 0.35,
    baseTorque: 959,
    finalDrive: 3.25,
    gearRatios: [-3.3, 3.45, 2.24, 1.6, 1.22, 0.96, 0.76],
    aeroDrag: 0.38,
    tireGrip: 1.14,
    engineType: 'v8sc',
  },
  focus_rs_rx: {
    id: 'focus_rs_rx',
    name: 'Ford Focus RS RX Hoonigan',
    subtitle: 'Rallycross 600 KM · 0-100 w 1.9 s · Szuter & Asfalt',
    engineLabel: '2.0L EcoBoost RX Turbo',
    powerLabel: '600 KM',
    basePowerHp: 600,
    drivetrainLabel: 'AWD Rallycross',
    drivetrain: 'awd',
    massKg: 1300,
    idleRpm: 1000,
    maxRpm: 8000,
    shiftUpRpm: 7600,
    shiftDownRpm: 2800,
    defaultMaxBoost: 2.35,
    wheelRadius: 0.34,
    baseTorque: 850,
    finalDrive: 4.35,
    gearRatios: [-3.5, 3.55, 2.32, 1.66, 1.26, 0.99, 0.79],
    aeroDrag: 0.4,
    tireGrip: 1.28,
    engineType: 'ej20',
  },
  defender_dakar: {
    id: 'defender_dakar',
    name: 'Land Rover Defender D7X Dakar',
    subtitle: '4.4L V8 Twin-Turbo · Rajd Terenowy 4x4',
    engineLabel: '4.4L V8 Twin-Turbo',
    powerLabel: '525 KM',
    basePowerHp: 525,
    drivetrainLabel: 'AWD Dakar 4x4',
    drivetrain: 'awd',
    massKg: 2240,
    idleRpm: 750,
    maxRpm: 6800,
    shiftUpRpm: 6400,
    shiftDownRpm: 2200,
    defaultMaxBoost: 1.7,
    wheelRadius: 0.42,
    baseTorque: 750,
    finalDrive: 4.1,
    gearRatios: [-3.5, 3.65, 2.38, 1.68, 1.26, 0.99, 0.8],
    aeroDrag: 0.48,
    tireGrip: 1.2,
    engineType: 'v8tt',
  },
  urus_performante: {
    id: 'urus_performante',
    name: 'Lamborghini Urus Performante',
    subtitle: '4.0L V8 Twin-Turbo · Super SUV Rally Mode',
    engineLabel: '4.0L V8 Twin-Turbo',
    powerLabel: '666 KM',
    basePowerHp: 666,
    drivetrainLabel: 'AWD Torsen',
    drivetrain: 'awd',
    massKg: 2150,
    idleRpm: 820,
    maxRpm: 7000,
    shiftUpRpm: 6650,
    shiftDownRpm: 2400,
    defaultMaxBoost: 1.85,
    wheelRadius: 0.39,
    baseTorque: 850,
    finalDrive: 3.7,
    gearRatios: [-3.35, 3.45, 2.25, 1.6, 1.22, 0.96, 0.77],
    aeroDrag: 0.41,
    tireGrip: 1.25,
    engineType: 'v8tt',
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
  charger_drag: makeDefaultTuning('slick', 'stock', 'sport'),
  gtr_drag: makeDefaultTuning('slick', 'huge', 'low'),
  hyper2000: makeDefaultTuning('slick', 'huge', 'low'),
  chiron_ss: makeDefaultTuning('slick', 'gt', 'low'),
  jesko: makeDefaultTuning('slick', 'huge', 'low'),
  svj: makeDefaultTuning('slick', 'huge', 'sport'),
  rx7: makeDefaultTuning('drift', 'gt', 'sport'),
  nsx: makeDefaultTuning('semislick', 'gt', 'sport'),
  evo9: makeDefaultTuning('rally', 'gt', 'stock'),
  z350: makeDefaultTuning('drift', 'huge', 'low'),
  viper_acr: makeDefaultTuning('slick', 'huge', 'sport'),
  gt500: makeDefaultTuning('semislick', 'gt', 'sport'),
  c8z: makeDefaultTuning('slick', 'gt', 'sport'),
  amg_gt: makeDefaultTuning('slick', 'huge', 'sport'),
  rs6: makeDefaultTuning('semislick', 'stock', 'sport'),
  g63_4x4: makeDefaultTuning('rally', 'stock', 'offroad'),
  niva_rally: makeDefaultTuning('rally', 'stock', 'offroad'),
  trackhawk: makeDefaultTuning('semislick', 'stock', 'stock'),
  audi_r8_v10: makeDefaultTuning('slick', 'gt', 'sport'),
  mclaren_765lt: makeDefaultTuning('slick', 'gt', 'low'),
  ferrari_812: makeDefaultTuning('slick', 'stock', 'sport'),
  pagani_zonda: makeDefaultTuning('slick', 'huge', 'low'),
  porsche_918: makeDefaultTuning('slick', 'gt', 'low'),
  nissan_s13: makeDefaultTuning('drift', 'huge', 'low'),
  honda_s2000: makeDefaultTuning('semislick', 'gt', 'sport'),
  mazda_miata: makeDefaultTuning('semislick', 'stock', 'sport'),
  toyota_ae86: makeDefaultTuning('drift', 'stock', 'sport'),
  bmw_m4_gt: makeDefaultTuning('slick', 'gt', 'sport'),
  mustang_gtd: makeDefaultTuning('slick', 'huge', 'sport'),
  charger_hellcat: makeDefaultTuning('semislick', 'stock', 'sport'),
  focus_rs_rx: makeDefaultTuning('rally', 'huge', 'offroad'),
  defender_dakar: makeDefaultTuning('rally', 'stock', 'offroad'),
  urus_performante: makeDefaultTuning('rally', 'gt', 'offroad'),
};

export type CarCategoryId = 'hyper' | 'jdm' | 'street' | 'offroad';

export interface CarBrandMeta {
  brand: string;
  model: string;
  category: CarCategoryId;
}

export const CAR_META_BY_ID: Record<CarId, CarBrandMeta> = {
  // Audi
  rs6: { brand: 'Audi', model: 'RS6 Avant Performance', category: 'street' },
  quattro: { brand: 'Audi', model: 'Sport Quattro S1', category: 'offroad' },
  audi_r8_v10: { brand: 'Audi', model: 'R8 V10 Performance', category: 'hyper' },
  // BMW
  m3e30: { brand: 'BMW', model: 'M3 Evo II (E30)', category: 'street' },
  bmw_m4_gt: { brand: 'BMW', model: 'M4 CSL (G82)', category: 'street' },
  // Porsche
  gt3rs: { brand: 'Porsche', model: '911 GT3 RS (992)', category: 'hyper' },
  dakar: { brand: 'Porsche', model: '911 Dakar', category: 'offroad' },
  porsche_918: { brand: 'Porsche', model: '918 Spyder', category: 'hyper' },
  // Nissan
  r34: { brand: 'Nissan', model: 'Skyline GT-R (R34)', category: 'jdm' },
  silvia: { brand: 'Nissan', model: 'Silvia S15 Spec-R', category: 'jdm' },
  z350: { brand: 'Nissan', model: '350Z Nismo Drift', category: 'jdm' },
  gtr_drag: { brand: 'Nissan', model: 'GT-R R35 Alpha Drag', category: 'hyper' },
  nissan_s13: { brand: 'Nissan', model: '240SX S13 Drift', category: 'jdm' },
  // Ford
  gt500: { brand: 'Ford', model: 'Mustang Shelby GT500', category: 'street' },
  mustang_gtd: { brand: 'Ford', model: 'Mustang GTD', category: 'street' },
  raptor: { brand: 'Ford', model: 'F-150 Raptor R', category: 'offroad' },
  focus_rs_rx: { brand: 'Ford', model: 'Focus RS RX Hoonigan', category: 'offroad' },
  // Ferrari
  f40: { brand: 'Ferrari', model: 'F40 Competizione', category: 'hyper' },
  ferrari_812: { brand: 'Ferrari', model: '812 Competizione', category: 'hyper' },
  // Lamborghini
  svj: { brand: 'Lamborghini', model: 'Aventador SVJ', category: 'hyper' },
  urus_performante: { brand: 'Lamborghini', model: 'Urus Performante', category: 'offroad' },
  // McLaren
  senna: { brand: 'McLaren', model: 'Senna GTR', category: 'hyper' },
  mclaren_765lt: { brand: 'McLaren', model: '765LT', category: 'hyper' },
  // Mercedes-AMG
  amg_gt: { brand: 'Mercedes-AMG', model: 'GT Black Series', category: 'hyper' },
  g63_4x4: { brand: 'Mercedes-AMG', model: 'G 63 4x4²', category: 'offroad' },
  // Dodge
  viper_acr: { brand: 'Dodge', model: 'Viper ACR Extreme', category: 'hyper' },
  charger_drag: { brand: 'Dodge', model: 'Charger R/T 1970 Drag', category: 'hyper' },
  charger_hellcat: { brand: 'Dodge', model: 'Charger SRT Hellcat', category: 'street' },
  // Toyota
  supra: { brand: 'Toyota', model: 'Supra MK4 RZ', category: 'jdm' },
  toyota_ae86: { brand: 'Toyota', model: 'Sprinter Trueno AE86', category: 'jdm' },
  // Honda
  nsx: { brand: 'Honda', model: 'NSX-R (NA2)', category: 'jdm' },
  honda_s2000: { brand: 'Honda', model: 'S2000 AP2', category: 'jdm' },
  // Mazda
  rx7: { brand: 'Mazda', model: 'RX-7 Spirit R', category: 'jdm' },
  mazda_miata: { brand: 'Mazda', model: 'MX-5 Miata ND', category: 'jdm' },
  // Pozostałe marki
  chiron_ss: { brand: 'Bugatti', model: 'Chiron Super Sport 300+', category: 'hyper' },
  jesko: { brand: 'Koenigsegg', model: 'Jesko Absolut', category: 'hyper' },
  pagani_zonda: { brand: 'Pagani', model: 'Zonda R', category: 'hyper' },
  c8z: { brand: 'Chevrolet', model: 'Corvette Z06 (C8)', category: 'hyper' },
  evo9: { brand: 'Mitsubishi', model: 'Lancer Evo IX MR', category: 'offroad' },
  subaru: { brand: 'Subaru', model: 'Impreza WRX STI', category: 'offroad' },
  lfa: { brand: 'Lexus', model: 'LFA Nürburgring', category: 'jdm' },
  alfa: { brand: 'Alfa Romeo', model: '155 V6 TI', category: 'street' },
  passat: { brand: 'Volkswagen', model: 'Passat B5 1.9 TDI', category: 'street' },
  abarth: { brand: 'Fiat', model: '595 Abarth Esseesse', category: 'street' },
  trackhawk: { brand: 'Jeep', model: 'Grand Cherokee Trackhawk', category: 'street' },
  defender_dakar: { brand: 'Land Rover', model: 'Defender D7X Dakar', category: 'offroad' },
  niva_rally: { brand: 'Łada', model: 'Niva 4x4 Dakar', category: 'offroad' },
  f1: { brand: 'Specjalne', model: 'F1 V6 Hybrid', category: 'hyper' },
  hyper2000: { brand: 'Specjalne', model: 'Hyperion 2000+ Jet', category: 'hyper' },
  monster: { brand: 'Specjalne', model: 'Monster Truck 4x4', category: 'offroad' },
};

export const CAR_BRAND_ORDER: string[] = [
  'Audi',
  'BMW',
  'Porsche',
  'Nissan',
  'Ford',
  'Ferrari',
  'Lamborghini',
  'McLaren',
  'Mercedes-AMG',
  'Dodge',
  'Toyota',
  'Honda',
  'Mazda',
  'Bugatti',
  'Koenigsegg',
  'Pagani',
  'Chevrolet',
  'Mitsubishi',
  'Subaru',
  'Lexus',
  'Alfa Romeo',
  'Volkswagen',
  'Fiat',
  'Jeep',
  'Land Rover',
  'Łada',
  'Specjalne',
];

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
    aeroDrag:
      spec.aeroDrag < 0.1
        ? Math.max(0.01, spec.aeroDrag + spoilerDragDelta * 0.15 + stanceDragDelta * 0.2)
        : Math.max(0.24, spec.aeroDrag + spoilerDragDelta + stanceDragDelta),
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
    name: 'Forza Horizon · ULTRA MEGA Świat',
    subtitle: 'Moskwa · Tokio · Londyn · Los Angeles · Lublin · Edynburg · Góry · Arequipa · Dzbenin · Sandy Shores · Wulkan · Wielkie Jezioro',
    lengthLabel: 'Otwarty Świat · 340+ km dróg',
    surfaceLabel: 'Ultra Mega Free Roam · 12 Biomów · 12 Festiwali · Asfalt / Rajd / Przełaj',
    environment: 'horizon',
    isFreeRoam: true,
    roadHalfWidth: 8.0,
    barrierDist: 7200,
    controlPoints: [
      [0, 0, 0],
      [0, 0, -420],
      [-280, 0, -900],
      [-920, 0, -1550],
      [-620, 0, -3280],
      [580, 0, -4120],
      [1980, 0, -3560],
      [2920, 0, -2420],
      [3920, 0, -1240],
      [4680, 0, -80],
      [4540, 0, 1340],
      [3720, 0, 2680],
      [2380, 0, 3180],
      [1120, 0, 3860],
      [-420, 0, 4050],
      [-1960, 0, 3580],
      [-3180, 0, 2520],
      [-4180, 0, 1460],
      [-4820, 0, 180],
      [-4380, 0, -1480],
      [-3520, 0, -2960],
      [-2240, 0, -1280],
      [-1460, 0, -180],
      [-480, 0, 320],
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
  dragStatus: 'idle' | 'staging' | 'running' | 'finished';
  dragZeroToHundredMs: number | null;
  dragQuarterMs: number | null;
  dragHalfMs: number | null;
  dragMileMs: number | null;
  dragRunMs: number;
  dragVmaxKmh: number;
  discoveredEggsCount: number;
  totalEggsCount: number;
  newlyDiscoveredEgg: string | null;
}

export interface MinimapExtraPath {
  kind: 'asphalt' | 'gravel' | 'crosscountry';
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

export interface MinimapEasterEggPin {
  id: string;
  label: string;
  hint: string;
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
  lublinPos?: { x: number; z: number };
  losAngelesPos?: { x: number; z: number };
  moscowPos?: { x: number; z: number };
  tokyoPos?: { x: number; z: number };
  gdanskPos?: { x: number; z: number };
  lakePos?: { x: number; z: number; r: number };
  sandyShoresPos?: { x: number; z: number };
  dzbeninPos?: { x: number; z: number };
  arequipaPos?: { x: number; z: number };
  volcanoPos?: { x: number; z: number };
  canyonPos?: { x: number; z: number };
  mountainsPos?: { x: number; z: number };
  mountainCityPos?: { x: number; z: number };
  dragZonePos?: { x: number; startZ: number; finishZ: number };
  festivals?: MinimapFestivalPin[];
  easterEggs?: MinimapEasterEggPin[];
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
