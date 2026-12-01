import * as THREE from 'three';
import {
  getTunedCarMetrics,
  type CarSetup,
  type CarSpec,
  type CarTuning,
  type GearboxMode,
  type TrackSample,
} from '../types/racing';
import type { DriverInput } from './input';
import {
  freeRoamHeightAt,
  freeRoamSurfaceAt,
  HORIZON_PIT_POS,
  HORIZON_SPEED_TRAP,
} from './tracks';

export const WHEEL_RADIUS = 0.34;

export interface CarPhysicsState {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  velY: number;
  airborne: boolean;
  landingImpact: number;
  pitchOffset: number;
  bankRoll: number;
  bounceJitter: number;
  rollJitter: number;
  wheelCompressions: [number, number, number, number];
  dirtLevel: number;
  distanceMeters: number;
  stageProgressPct: number;
  stageFinished: boolean;
  lastJumpMeters: number;
  bestJumpMeters: number;
  speedTrapKmh: number;
  washedAt: number;
  jumpLaunchX: number;
  jumpLaunchZ: number;
  heading: number;
  angularVel: number;
  steerAngle: number;
  gear: number;
  rpm: number;
  turbo: number;
  throttle: number;
  brake: number;
  handbrake: number;
  gLat: number;
  gLong: number;
  slip: number;
  driftAngleDeg: number;
  offTrackSpeed: number;
  onAsphalt: boolean;
  surfaceLabel: string;
  flameTimer: number;
  closestIdx: number;
  lap: number;
  lapStartTime: number;
  lastLapTime: number | null;
  bestLapTime: number | null;
  deltaMs: number | null;
  checkpoints: [boolean, boolean, boolean];
  bestSectorTimes: [number | null, number | null, number | null];
  currentSectorRecorded: [boolean, boolean, boolean];
}

export interface AIRivalState {
  pos: THREE.Vector3;
  heading: number;
  sampleFloatIdx: number;
  speed: number;
  lap: number;
  steerAngle: number;
  pitch: number;
  roll: number;
}

export interface PhysicsCallbacks {
  onBov: () => void;
  onImpact: (
    intensity: number,
    isLanding?: boolean,
    hitDirX?: number,
    hitDirZ?: number
  ) => void;
}

export function createInitialCarState(idleRpm = 950): CarPhysicsState {
  return {
    pos: new THREE.Vector3(0, 0, 0),
    vel: new THREE.Vector3(0, 0, 0),
    velY: 0,
    airborne: false,
    landingImpact: 0,
    pitchOffset: 0,
    bankRoll: 0,
    bounceJitter: 0,
    rollJitter: 0,
    wheelCompressions: [0, 0, 0, 0],
    dirtLevel: 0,
    distanceMeters: 0,
    stageProgressPct: 0,
    stageFinished: false,
    lastJumpMeters: 0,
    bestJumpMeters: 0,
    speedTrapKmh: 0,
    washedAt: 0,
    jumpLaunchX: 0,
    jumpLaunchZ: 0,
    heading: 0,
    angularVel: 0,
    steerAngle: 0,
    gear: 1,
    rpm: idleRpm,
    turbo: 0,
    throttle: 0,
    brake: 0,
    handbrake: 0,
    gLat: 0,
    gLong: 0,
    slip: 0,
    driftAngleDeg: 0,
    offTrackSpeed: 0,
    onAsphalt: true,
    surfaceLabel: 'Asfalt',
    flameTimer: 0,
    closestIdx: 0,
    lap: 1,
    lapStartTime: performance.now(),
    lastLapTime: null,
    bestLapTime: null,
    deltaMs: null,
    checkpoints: [false, false, false],
    bestSectorTimes: [null, null, null],
    currentSectorRecorded: [false, false, false],
  };
}

export function createInitialAIState(): AIRivalState {
  return {
    pos: new THREE.Vector3(0, 0, 0),
    heading: 0,
    sampleFloatIdx: 3,
    speed: 0,
    lap: 1,
    steerAngle: 0,
    pitch: 0,
    roll: 0,
  };
}

export function resetCarsToStart(
  car: CarPhysicsState,
  ai: AIRivalState,
  samples: TrackSample[],
  withAI: boolean,
  idleRpm = 950
): void {
  const s0 = samples[0];
  car.pos.copy(s0.pos);
  if (withAI) {
    car.pos.addScaledVector(s0.normal, -2.5);
  }
  car.vel.set(0, 0, 0);
  car.velY = 0;
  car.airborne = false;
  car.landingImpact = 0;
  car.pitchOffset = 0;
  car.bankRoll = 0;
  car.bounceJitter = 0;
  car.rollJitter = 0;
  car.wheelCompressions = [0, 0, 0, 0];
  car.dirtLevel = 0;
  car.distanceMeters = 0;
  car.stageProgressPct = 0;
  car.stageFinished = false;
  car.lastJumpMeters = 0;
  car.bestJumpMeters = 0;
  car.speedTrapKmh = 0;
  car.washedAt = 0;
  car.jumpLaunchX = s0.pos.x;
  car.jumpLaunchZ = s0.pos.z;
  car.heading = Math.atan2(-s0.tangent.x, -s0.tangent.z);
  car.angularVel = 0;
  car.steerAngle = 0;
  car.gear = 1;
  car.rpm = idleRpm;
  car.turbo = 0;
  car.throttle = 0;
  car.brake = 0;
  car.handbrake = 0;
  car.gLat = 0;
  car.gLong = 0;
  car.slip = 0;
  car.driftAngleDeg = 0;
  car.offTrackSpeed = 0;
  car.onAsphalt = true;
  car.surfaceLabel = 'Asfalt';
  car.flameTimer = 0;
  car.closestIdx = 0;
  car.checkpoints = [false, false, false];
  car.currentSectorRecorded = [false, false, false];
  car.deltaMs = null;
  car.lapStartTime = performance.now();

  const sAI = samples[3];
  ai.sampleFloatIdx = 3;
  ai.pos.copy(sAI.pos).addScaledVector(sAI.normal, 2.5);
  ai.heading = Math.atan2(-sAI.tangent.x, -sAI.tangent.z);
  ai.speed = 0;
  ai.lap = 1;
  ai.steerAngle = 0;
  ai.pitch = 0;
  ai.roll = 0;
}

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _worldAccel = new THREE.Vector3();
const _toCar = new THREE.Vector3();

export function shiftCarGear(
  car: CarPhysicsState,
  dir: number,
  callbacks: PhysicsCallbacks
): void {
  const prevGear = car.gear;
  car.gear = Math.max(0, Math.min(6, car.gear + dir));
  if (car.gear !== prevGear && car.turbo > 0.35) {
    callbacks.onBov();
    car.flameTimer = 0.16;
  }
}

export function stepPlayerPhysics(
  car: CarPhysicsState,
  input: DriverInput,
  carSpec: CarSpec,
  gearboxMode: GearboxMode,
  setup: CarSetup,
  tuning: CarTuning,
  samples: TrackSample[],
  roadHalfWidth: number,
  barrierDist: number,
  isHighway: boolean,
  isRally: boolean,
  isPointToPoint: boolean,
  isFreeRoam: boolean,
  dt: number,
  callbacks: PhysicsCallbacks
): void {
  const tuned = getTunedCarMetrics(carSpec, tuning);
  const pedalRate = input.isAnalogSteer ? 20 : 13;
  car.throttle += (input.throttle - car.throttle) * Math.min(1, dt * pedalRate);
  car.brake += (input.brake - car.brake) * Math.min(1, dt * (pedalRate + 2));
  car.handbrake = input.handbrake;

  const speed = car.vel.length();
  const isRwd = carSpec.drivetrain === 'rwd';
  const baseLock = isRwd ? 0.78 : isRally ? 0.64 : 0.58;
  const maxSteer = input.isAnalogSteer
    ? (baseLock + 0.02) / (1 + speed * (isRwd ? 0.011 : 0.015))
    : baseLock / (1 + speed * (isRwd ? 0.012 : 0.02));
  const targetSteer = input.steer * maxSteer;
  const steerRate = input.isAnalogSteer ? 28 : isRwd ? 11.5 : 9.5;
  car.steerAngle += (targetSteer - car.steerAngle) * Math.min(1, dt * steerRate);

  // Locate closest sample on track (XZ plane)
  let bestDistSq = Infinity;
  let bestIdx = car.closestIdx;
  const count = samples.length;
  for (let offset = -45; offset <= 45; offset++) {
    const rawIdx = car.closestIdx + offset;
    if (isPointToPoint && (rawIdx < 0 || rawIdx >= count)) continue;
    const idx = isPointToPoint ? rawIdx : (rawIdx + count) % count;
    const s = samples[idx];
    const dx = car.pos.x - s.pos.x;
    const dz = car.pos.z - s.pos.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = idx;
    }
  }
  if (bestDistSq > 500) {
    for (let i = 0; i < count; i++) {
      const s = samples[i];
      const dx = car.pos.x - s.pos.x;
      const dz = car.pos.z - s.pos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
  }

  car.closestIdx = bestIdx;
  const sample = samples[bestIdx];
  const sPrev = samples[isPointToPoint ? Math.max(0, bestIdx - 1) : (bestIdx - 1 + count) % count];
  const sNext = samples[isPointToPoint ? Math.min(count - 1, bestIdx + 1) : (bestIdx + 1) % count];
  const distFromCenter = Math.sqrt(bestDistSq);

  // Local car axes (computed upfront so banking & terrain slopes use exact frame alignment)
  _forward.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
  _right.set(Math.cos(car.heading), 0, -Math.sin(car.heading));

  // Interpolated terrain height & track banking along tangent + lateral offset
  const dxTrack = car.pos.x - sample.pos.x;
  const dzTrack = car.pos.z - sample.pos.z;
  const segLen = Math.max(0.5, sNext.pos.distanceTo(sample.pos));
  const alongOffset = dxTrack * sample.tangent.x + dzTrack * sample.tangent.z;
  const frac = THREE.MathUtils.clamp(alongOffset / segLen, -0.5, 0.5);
  const sideDistRaw = dxTrack * sample.normal.x + dzTrack * sample.normal.z;
  const hasBank = !isFreeRoam && sample.bankAngle !== undefined;
  const bankAngle = hasBank
    ? frac >= 0
      ? THREE.MathUtils.lerp(sample.bankAngle ?? 0, sNext.bankAngle ?? 0, frac)
      : THREE.MathUtils.lerp(sample.bankAngle ?? 0, sPrev.bankAngle ?? 0, -frac)
    : 0;
  const rightDotNormal = _right.x * sample.normal.x + _right.z * sample.normal.z;
  car.bankRoll = hasBank ? bankAngle * rightDotNormal : 0;

  const baseTrackY =
    frac >= 0
      ? THREE.MathUtils.lerp(sample.pos.y, sNext.pos.y, frac)
      : THREE.MathUtils.lerp(sample.pos.y, sPrev.pos.y, -frac);
  const groundY = isFreeRoam
    ? freeRoamHeightAt(car.pos.x, car.pos.z)
    : baseTrackY + Math.sin(bankAngle) * sideDistRaw;

  // Checkpoints & Lap / Point-to-Point Stage Timing
  const t = sample.t;
  const now = performance.now();
  const elapsedLap = now - car.lapStartTime;

  if (isFreeRoam) {
    // Free Roam mode: accumulate traveled distance, no forced lap resets
    car.distanceMeters += speed * dt;

    // Speed Trap Radar check in Proving Ground drag strip
    if (
      Math.abs(car.pos.x - HORIZON_SPEED_TRAP.x) <= HORIZON_SPEED_TRAP.halfWidth &&
      Math.abs(car.pos.z - HORIZON_SPEED_TRAP.z) <= 16
    ) {
      const kmh = Math.round(speed * 3.6);
      if (kmh > car.speedTrapKmh) {
        car.speedTrapKmh = kmh;
      }
    }
  } else if (isPointToPoint) {
    const finishIdx = Math.max(10, count - 16);
    car.stageProgressPct = THREE.MathUtils.clamp((bestIdx / finishIdx) * 100, 0, 100);
    if (!car.stageFinished && bestIdx >= finishIdx) {
      car.stageFinished = true;
      car.stageProgressPct = 100;
      car.lastLapTime = elapsedLap;
      if (car.bestLapTime === null || elapsedLap < car.bestLapTime) {
        car.bestLapTime = elapsedLap;
      }
    }
  } else {
    if (t > 0.22 && t < 0.3) {
      car.checkpoints[0] = true;
      if (!car.currentSectorRecorded[0]) {
        car.currentSectorRecorded[0] = true;
        if (car.bestSectorTimes[0] !== null) {
          car.deltaMs = elapsedLap - car.bestSectorTimes[0];
        }
        if (car.bestSectorTimes[0] === null || elapsedLap < car.bestSectorTimes[0]) {
          car.bestSectorTimes[0] = elapsedLap;
        }
      }
    }
    if (t > 0.48 && t < 0.56) {
      car.checkpoints[1] = true;
      if (!car.currentSectorRecorded[1]) {
        car.currentSectorRecorded[1] = true;
        if (car.bestSectorTimes[1] !== null) {
          car.deltaMs = elapsedLap - car.bestSectorTimes[1];
        }
        if (car.bestSectorTimes[1] === null || elapsedLap < car.bestSectorTimes[1]) {
          car.bestSectorTimes[1] = elapsedLap;
        }
      }
    }
    if (t > 0.72 && t < 0.8) {
      car.checkpoints[2] = true;
      if (!car.currentSectorRecorded[2]) {
        car.currentSectorRecorded[2] = true;
        if (car.bestSectorTimes[2] !== null) {
          car.deltaMs = elapsedLap - car.bestSectorTimes[2];
        }
        if (car.bestSectorTimes[2] === null || elapsedLap < car.bestSectorTimes[2]) {
          car.bestSectorTimes[2] = elapsedLap;
        }
      }
    }

    if (t < 0.04 && car.checkpoints[0] && car.checkpoints[1] && car.checkpoints[2]) {
      car.lastLapTime = elapsedLap;
      if (car.bestLapTime !== null) {
        car.deltaMs = elapsedLap - car.bestLapTime;
      }
      if (car.bestLapTime === null || elapsedLap < car.bestLapTime) {
        car.bestLapTime = elapsedLap;
      }
      car.lapStartTime = now;
      car.lap++;
      car.checkpoints = [false, false, false];
      car.currentSectorRecorded = [false, false, false];
    }
  }

  // Car Wash zone (FH4 Proving Ground green bay washes off mud & sand)
  if (
    isFreeRoam &&
    Math.hypot(car.pos.x - HORIZON_PIT_POS.x, car.pos.z - HORIZON_PIT_POS.z) <= 13 &&
    speed < 20 &&
    car.dirtLevel > 0.02 &&
    now - car.washedAt > 3500
  ) {
    car.dirtLevel = 0;
    car.washedAt = now;
  }

  // Surface detection (includes London, Sandy Shores, Dzbenin, Arequipa, Canyon, Volcano, Festivals, Desert, Jungle, Edinburgh, Parking, gravel loops, ramps & Proving Ground)
  const frSurface = isFreeRoam ? freeRoamSurfaceAt(car.pos.x, car.pos.z) : 'offroad';
  const onHorizonHub = isFreeRoam && frSurface === 'hub';
  const onHorizonFestival = isFreeRoam && frSurface === 'festival';
  const onHorizonTestPad = isFreeRoam && frSurface === 'testpad';
  const onHorizonRamp = isFreeRoam && frSurface === 'ramp';
  const onHorizonGravel = isFreeRoam && frSurface === 'gravel';
  const onHorizonEdinburgh = isFreeRoam && frSurface === 'edinburgh';
  const onHorizonParking = isFreeRoam && frSurface === 'parking';
  const onHorizonLondon = isFreeRoam && frSurface === 'london';
  const onHorizonSandyShores = isFreeRoam && frSurface === 'sandy_shores';
  const onHorizonDzbenin = isFreeRoam && frSurface === 'dzbenin';
  const onHorizonArequipa = isFreeRoam && frSurface === 'arequipa';
  const onHorizonCanyon = isFreeRoam && frSurface === 'canyon';
  const onHorizonVolcano = isFreeRoam && frSurface === 'volcano';
  const onHorizonDesert = isFreeRoam && frSurface === 'desert';
  const onHorizonJungle = isFreeRoam && frSurface === 'jungle';
  const onTestWashboard =
    isFreeRoam &&
    car.pos.x >= 624 &&
    car.pos.x <= 652 &&
    car.pos.z >= 498 &&
    car.pos.z <= 618;
  const onMainTrack =
    isHighway ||
    (isFreeRoam
      ? frSurface === 'asphalt' ||
        onHorizonHub ||
        onHorizonFestival ||
        onHorizonTestPad ||
        onHorizonRamp ||
        onHorizonEdinburgh ||
        onHorizonParking ||
        onHorizonLondon ||
        onHorizonSandyShores ||
        onHorizonDzbenin ||
        onHorizonArequipa ||
        distFromCenter <= roadHalfWidth + 0.15
      : distFromCenter <= roadHalfWidth + 0.15);
  const onCurb =
    !isHighway &&
    !isRally &&
    !isFreeRoam &&
    !onMainTrack &&
    distFromCenter <= roadHalfWidth + 1.15;
  car.onAsphalt = isRally
    ? false
    : isFreeRoam && (onHorizonGravel || onHorizonCanyon)
      ? false
      : onMainTrack || onCurb || onHorizonVolcano;
  const inLochWater = isFreeRoam && frSurface === 'water';
  car.surfaceLabel = car.airborne
    ? 'W locie!'
    : isFreeRoam
      ? inLochWater
        ? 'Brzeg Jeziora'
        : onHorizonRamp
          ? 'Rampa Stunt'
          : onHorizonTestPad
            ? 'Strefa Testów'
            : onHorizonParking
              ? 'Parking'
              : onHorizonFestival
                ? 'Festiwal Horizon'
                : onHorizonLondon
                  ? 'Londyn · Asfalt'
                  : onHorizonEdinburgh
                    ? 'Edynburg (Bruk)'
                    : onHorizonSandyShores
                      ? 'Sandy Shores'
                      : onHorizonDzbenin
                        ? 'Dzbenin · Wioska'
                        : onHorizonArequipa
                          ? 'Arequipa · Białe Miasto'
                          : onHorizonVolcano
                            ? 'Wulkan · Kaldera'
                            : onHorizonCanyon
                              ? 'Kanion · Czerwone Skały'
                              : onHorizonHub
                                ? 'Horizon Festival'
                                : onHorizonGravel
                                  ? 'Szuter (Horizon)'
                                  : onMainTrack
                                    ? 'Asfalt (Horizon)'
                                    : onHorizonDesert
                                      ? 'Pustynia · Piasek / Wydmy'
                                      : onHorizonJungle
                                        ? 'Dżungla · Tropiki'
                                        : 'Wrzosowisko / Teren'
      : isHighway
        ? 'Autostrada'
        : isRally
          ? onMainTrack
            ? 'Szuter (OES)'
            : 'Pobocze / Piasek'
          : onMainTrack
            ? 'Asfalt'
            : onCurb
              ? 'Tarki'
              : 'Szuter / Pobocze';

  const isMonster = carSpec.id === 'monster';
  const isRaptor = carSpec.id === 'raptor';
  const isDakar = carSpec.id === 'dakar';
  const offroadSpecBonus = isMonster
    ? 1.32
    : isRaptor
      ? 1.28
      : isDakar
        ? 1.24
        : carSpec.id === 'subaru' || carSpec.id === 'quattro'
          ? 1.18
          : 0.94;
  const downforceGripBoost =
    carSpec.id === 'f1'
      ? 1 + Math.min(0.68, speed * speed * 0.00011)
      : carSpec.id === 'gt3rs'
        ? 1 + Math.min(0.32, speed * speed * 0.000052)
        : carSpec.id === 'senna' || carSpec.id === 'lfa'
          ? 1 + Math.min(0.18, speed * speed * 0.00003)
          : 1.0;
  const bankGripBoost = hasBank ? 1 + Math.abs(Math.sin(bankAngle)) * 0.28 : 1.0;

  const baseSurfaceGrip = isFreeRoam
    ? onHorizonGravel
      ? tuned.tireGrip * 0.9 * offroadSpecBonus * tuned.offroadGripMultiplier
      : onHorizonCanyon
        ? 0.86 * offroadSpecBonus * tuned.offroadGripMultiplier
        : onHorizonVolcano
          ? Math.max(tuned.tireGrip * 0.96, 0.96 * offroadSpecBonus)
          : onMainTrack
            ? tuned.tireGrip
            : inLochWater
              ? (isMonster || isRaptor ? 0.92 : 0.62) * tuned.offroadGripMultiplier
              : onHorizonDesert
                ? 0.78 * offroadSpecBonus * tuned.offroadGripMultiplier
                : onHorizonJungle
                  ? 0.81 * offroadSpecBonus * tuned.offroadGripMultiplier
                  : 0.84 * offroadSpecBonus * tuned.offroadGripMultiplier
    : isRally
      ? (onMainTrack ? tuned.tireGrip * 0.88 : 0.68) * offroadSpecBonus * tuned.offroadGripMultiplier
      : onMainTrack
        ? tuned.tireGrip
        : onCurb
          ? 0.94
          : (isMonster || isRaptor ? 0.92 : 0.66) * tuned.offroadGripMultiplier;
  const surfaceGrip = baseSurfaceGrip * downforceGripBoost * bankGripBoost;

  const rawSurfaceDrag = isFreeRoam
    ? onHorizonGravel || onHorizonCanyon
      ? isMonster || isRaptor
        ? 0.06
        : isDakar || carSpec.id === 'subaru' || carSpec.id === 'quattro'
          ? 0.12
          : 0.26
      : onMainTrack || onHorizonVolcano
        ? 0.0
        : inLochWater
          ? isMonster || isRaptor
            ? 0.45
            : 1.75
          : onHorizonDesert
            ? isMonster || isRaptor
              ? 0.14
              : isDakar
                ? 0.2
                : 0.44
            : onHorizonJungle
              ? isMonster || isRaptor
                ? 0.15
                : isDakar
                  ? 0.22
                  : 0.42
              : isMonster || isRaptor
                ? 0.12
                : isDakar
                  ? 0.16
                  : 0.36
    : isRally
      ? (onMainTrack ? (isMonster || isRaptor ? 0.08 : isDakar || carSpec.id === 'subaru' ? 0.16 : 0.45) : isMonster || isRaptor ? 0.25 : 1.1)
      : onMainTrack
        ? 0.0
        : onCurb
          ? 0.25
          : isMonster || isRaptor
            ? 0.2
            : 1.55;
  const surfaceDrag = car.onAsphalt ? rawSurfaceDrag : rawSurfaceDrag * tuned.offroadDragMultiplier;
  car.offTrackSpeed = car.airborne ? 0 : !car.onAsphalt ? speed : 0;

  const vForward = car.vel.dot(_forward);
  const vRight = car.vel.dot(_right);

  // Terrain slope projected along car forward heading
  let slopeAlongCar = 0;
  if (isFreeRoam) {
    const hAhead = freeRoamHeightAt(car.pos.x + _forward.x * 0.65, car.pos.z + _forward.z * 0.65);
    const hBehind = freeRoamHeightAt(car.pos.x - _forward.x * 0.65, car.pos.z - _forward.z * 0.65);
    slopeAlongCar = THREE.MathUtils.clamp((hAhead - hBehind) / 1.3, -0.58, 0.58);
  } else {
    const trackForwardAlign =
      sample.tangent.x * _forward.x + sample.tangent.z * _forward.z;
    slopeAlongCar = sample.tangent.y * trackForwardAlign;
  }
  const desiredGroundVelY = vForward * slopeAlongCar;

  // Vertical jump, gravity & landing physics
  car.landingImpact = Math.max(0, car.landingImpact - dt * 2.8);
  const prevAirborne = car.airborne;
  if (!car.airborne) {
    // Launch off ramp crest if upward vertical velocity exceeds downslope ground drop
    if ((isRally || isFreeRoam) && car.velY - desiredGroundVelY > 1.35 && speed > 11) {
      car.airborne = true;
      car.jumpLaunchX = car.pos.x;
      car.jumpLaunchZ = car.pos.z;
    } else {
      car.pos.y = groundY;
      car.velY = desiredGroundVelY;
    }
  }

  if (car.airborne) {
    car.velY -= 12.8 * dt;
    car.pos.y += car.velY * dt;
    if (car.pos.y <= groundY) {
      const relImpact = Math.max(0, desiredGroundVelY - car.velY);
      car.pos.y = groundY;
      car.velY = desiredGroundVelY;
      car.airborne = false;
      if (prevAirborne) {
        const jumpDist = Math.round(
          Math.hypot(car.pos.x - car.jumpLaunchX, car.pos.z - car.jumpLaunchZ)
        );
        if (jumpDist >= 8) {
          car.lastJumpMeters = jumpDist;
          if (jumpDist > car.bestJumpMeters) {
            car.bestJumpMeters = jumpDist;
          }
        }
        if (relImpact > 1.8) {
          car.landingImpact = Math.min(1.0, relImpact / 8.5);
          callbacks.onImpact(Math.min(20, relImpact * 1.4), true);
        }
      }
    }
  }

  let activeThrottle = car.throttle;
  let activeBrake = car.brake;
  if (gearboxMode === 'auto') {
    if (car.gear === 0) {
      activeThrottle = car.brake;
      activeBrake = car.throttle;
      if (car.throttle > 0.1 && vForward > -0.5) car.gear = 1;
    } else if (car.brake > 0.5 && vForward < 0.8) {
      car.gear = 0;
    }
  }

  // Engine RPM & Gear Ratio from CarSpec + Setup + Tuning
  const ratio =
    Math.abs(carSpec.gearRatios[car.gear]) * carSpec.finalDrive * setup.finalDriveScale;
  const wheelRad = carSpec.wheelRadius ?? WHEEL_RADIUS;
  const wheelRpm = (Math.abs(vForward) / (2 * Math.PI * wheelRad)) * 60;
  let targetRpm = carSpec.idleRpm + wheelRpm * ratio;
  if ((Math.abs(vForward) < 4.8 || car.airborne) && activeThrottle > 0.1) {
    targetRpm = Math.max(
      targetRpm,
      carSpec.idleRpm + activeThrottle * (tuned.maxRpm * (car.airborne ? 0.78 : 0.52))
    );
  }
  targetRpm = Math.min(tuned.maxRpm, Math.max(carSpec.idleRpm, targetRpm));
  car.rpm += (targetRpm - car.rpm) * Math.min(1, dt * 12);

  if (gearboxMode === 'auto' && car.gear >= 1 && !car.airborne) {
    if (car.rpm > tuned.shiftUpRpm && car.gear < 6 && activeThrottle > 0.3) {
      shiftCarGear(car, 1, callbacks);
    } else if (car.rpm < carSpec.shiftDownRpm && car.gear > 1) {
      shiftCarGear(car, -1, callbacks);
    }
  }

  // Turbo / Supercharger / Hybrid MGU-H spool (respects forcedInduction swap + engineSwap)
  const engType = tuned.effectiveEngineType;
  const isSupercharged =
    tuning.forcedInduction === 'supercharger' ||
    (tuning.forcedInduction === 'stock' && engType === 'v8sc');
  const isTwinTurbo =
    tuning.forcedInduction === 'twinturbo' ||
    (tuning.forcedInduction === 'stock' && (engType === 'v8tt' || engType === 'rb26' || engType === 'boxer6'));

  const spoolFloor = isSupercharged
    ? 1100
    : isTwinTurbo
      ? 2100
      : engType === 'tdi'
        ? 1500
        : engType === 'ej20'
          ? 2450
          : engType === 'sr20' || engType === '2jz'
            ? 2550
            : engType === 'v6f1'
              ? 4200
              : 2650;
  const spoolSpan = isSupercharged
    ? 3800
    : isTwinTurbo
      ? 3400
      : engType === 'tdi'
        ? 2100
        : engType === 'ej20'
          ? 3600
          : engType === 'sr20' || engType === '2jz'
            ? 3800
            : engType === 'v6f1'
              ? 6500
              : 4000;
  const prevTurbo = car.turbo;
  const turboTarget =
    !tuned.naturallyAspirated && activeThrottle > 0.18 && car.rpm > spoolFloor
      ? Math.min(
          setup.maxBoost,
          ((car.rpm - spoolFloor) / spoolSpan) * setup.maxBoost * activeThrottle
        )
      : 0;
  car.turbo += (turboTarget - car.turbo) * Math.min(1, dt * (isSupercharged ? 10.0 : 5.2));
  if (
    (prevTurbo > 0.82 && activeThrottle < 0.1 && car.throttle < 0.1) ||
    (tuning.exhaustType === 'titanium' &&
      activeThrottle < 0.08 &&
      car.rpm > tuned.maxRpm * 0.65 &&
      car.flameTimer <= 0 &&
      Math.random() < dt * 3.5)
  ) {
    if (prevTurbo > 0.82) callbacks.onBov();
    car.flameTimer = tuning.exhaustType === 'titanium' ? 0.22 : 0.14;
  }

  // Powertrain Torque Curve
  const rpmNorm = car.rpm / tuned.maxRpm;
  const torqueCurve =
    engType === 'v8sc'
      ? 0.78 + 0.28 * Math.sin(Math.min(1, rpmNorm * 1.18) * Math.PI)
      : engType === 'tdi'
        ? 0.68 + 0.38 * Math.sin(Math.min(1, rpmNorm * 1.35) * Math.PI)
        : engType === '2jz' || engType === 'rb26'
          ? 0.56 + 0.46 * Math.sin(Math.min(1, rpmNorm * 1.14) * Math.PI)
          : engType === 'boxer6'
            ? 0.72 + 0.34 * Math.sin(Math.min(1, rpmNorm * 1.12) * Math.PI)
            : engType === 'v10'
              ? 0.64 + 0.44 * Math.sin(Math.min(1, rpmNorm * 1.06) * Math.PI)
              : engType === 's14'
                ? 0.7 + 0.34 * Math.sin(Math.min(1, rpmNorm * 1.08) * Math.PI)
                : engType === 'v6f1'
                  ? 0.62 + 0.44 * Math.sin(Math.min(1, rpmNorm * 1.08) * Math.PI)
                  : tuned.naturallyAspirated
                    ? 0.68 + 0.34 * Math.sin(Math.min(1, rpmNorm * 1.1) * Math.PI)
                    : 0.48 + 0.52 * Math.sin(Math.min(1, rpmNorm * 1.15) * Math.PI);
  const boostFactor = 1.0 + car.turbo * 0.48;
  const baseTorque = tuned.baseTorque * torqueCurve * boostFactor;
  const driveDir = car.gear === 0 ? -1 : 1;
  const revLimiter = car.rpm >= tuned.maxRpm - 80 ? 0.15 : 1.0;
  const mass = tuned.massKg;

  const groundContact = car.airborne ? 0 : 1;
  const driveForce =
    groundContact * activeThrottle * baseTorque * ratio * 0.86 * revLimiter * driveDir;

  // Braking & gravity slope assist
  const biasStability = 1.0 - Math.abs(setup.brakeBias - 60) * 0.004;
  const brakeForce =
    groundContact && Math.abs(vForward) > 0.2
      ? -Math.sign(vForward) * activeBrake * (mass * 14.4) * biasStability
      : 0;
  const handbrakeDrag =
    groundContact && car.handbrake ? -Math.sign(vForward) * (mass * 5.9) : 0;
  const slopeGravityForce = groundContact ? -mass * 9.81 * slopeAlongCar * 0.55 : 0;

  // Aero & Rolling resistance
  const aeroDrag = -tuned.aeroDrag * vForward * Math.abs(vForward);
  const rollingRes = groundContact ? -vForward * (18 + surfaceDrag * 65) : -vForward * 6;
  const longForce =
    driveForce + brakeForce + handbrakeDrag + slopeGravityForce + aeroDrag + rollingRes;

  // Lateral Tire Forces — Balanced grip so normal steering tracks cleanly; pull Handbrake to break rear traction & drift
  const stiffFactor = 0.85 + setup.suspensionStiffness * 0.15;
  const cornerStiffnessFront = (isRwd ? 9.8 : 9.4) * surfaceGrip * stiffFactor;
  const rearGripScale = (1 / Math.max(0.75, setup.rearSlipBias)) * tuned.rearGripMultiplier;
  const handbrakeActive = car.handbrake > 0.05;
  const alreadySliding = Math.abs(vRight) > 3.2 && speed > 6.5;
  const driftHoldSlip =
    !handbrakeActive && alreadySliding && activeThrottle > 0.25
      ? 1 -
        Math.min(
          tuning.tireCompound === 'drift' ? 0.44 : 0.34,
          (Math.abs(vRight) - 3.0) * 0.068 * activeThrottle * (1 + car.turbo * 0.15)
        )
      : 1.0;
  const cornerStiffnessRear =
    (handbrakeActive
      ? tuning.tireCompound === 'drift'
        ? 1.3
        : 1.5
      : (isRwd ? 10.75 : 10.6) * rearGripScale * driftHoldSlip) *
    surfaceGrip *
    stiffFactor;

  let latForce = 0;
  let yawTorque = 0;

  if (!car.airborne && speed > 0.4) {
    const steerSign = Math.sign(vForward || 1);
    const slipAngleFront =
      Math.atan2(vRight + car.angularVel * 1.15, Math.abs(vForward) + 1.5) -
      car.steerAngle * steerSign;
    const slipAngleRear = Math.atan2(
      vRight - car.angularVel * 1.15,
      Math.abs(vForward) + 1.5
    );

    const maxLat = mass * 9.81 * surfaceGrip * 1.18;
    const fFront = Math.max(
      -maxLat * 0.56,
      Math.min(maxLat * 0.56, -Math.sin(slipAngleFront) * mass * cornerStiffnessFront)
    );
    const fRear = Math.max(
      -maxLat * 0.56,
      Math.min(maxLat * 0.56, -Math.sin(slipAngleRear) * mass * cornerStiffnessRear)
    );

    latForce = fFront + fRear;
    // Handbrake initiates rear swing cleanly into the turn instead of passive steering oversteer
    const handbrakeKick =
      handbrakeActive && Math.abs(car.steerAngle) > 0.03 && speed > 4.5
        ? Math.sign(car.steerAngle) * Math.min(1.0, speed / 12) * mass * 2.25
        : 0;
    yawTorque = fFront * 1.25 - fRear * 1.25 + handbrakeKick;

    const lateralSlide = Math.max(0, Math.abs(vRight) - 2.6);
    car.slip = Math.max(
      0,
      lateralSlide * (isRwd ? 0.25 : 0.2) + (handbrakeActive && speed > 5 ? 1.25 : 0)
    );
    car.driftAngleDeg =
      speed > 3.5
        ? Math.round(Math.abs(Math.atan2(vRight, Math.max(1.5, Math.abs(vForward))) * (180 / Math.PI)))
        : 0;
  } else {
    car.slip = 0;
    car.driftAngleDeg = car.airborne ? car.driftAngleDeg : 0;
    if (!car.airborne && activeThrottle < 0.05) {
      car.vel.multiplyScalar(0.85);
      car.angularVel *= 0.8;
    }
  }

  const ax = longForce / mass;
  const bankGravityForce =
    groundContact && hasBank ? -mass * 9.81 * Math.sin(bankAngle) * rightDotNormal : 0;
  const ay = (latForce + bankGravityForce) / mass;
  car.gLong = ax / 9.81;
  car.gLat = latForce / mass / 9.81;

  _worldAccel.set(0, 0, 0).addScaledVector(_forward, ax).addScaledVector(_right, ay);
  car.vel.addScaledVector(_worldAccel, dt);
  car.pos.addScaledVector(car.vel, dt);

  car.angularVel += (yawTorque / (mass * 1.4)) * dt;
  car.angularVel *= Math.pow(car.airborne ? 0.65 : handbrakeActive ? 0.14 : 0.02, dt);
  car.heading += car.angularVel * dt;

  // Suspension travel, gravel/washboard chassis shake & pitch slope
  const targetPitchOffset = car.airborne
    ? THREE.MathUtils.clamp(Math.atan2(car.velY, Math.max(10, Math.abs(vForward))) * 0.72, -0.35, 0.42)
    : THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(slopeAlongCar, -0.45, 0.45)), -0.35, 0.35);
  car.pitchOffset += (targetPitchOffset - car.pitchOffset) * Math.min(1, dt * (car.airborne ? 5 : 14));

  const roughTerrain = !car.airborne && (isRally || !car.onAsphalt || onTestWashboard);
  const bumpIntensity = roughTerrain
    ? Math.min(1.0, speed / 24) * (onTestWashboard ? 1.25 : isRally ? (onMainTrack ? 0.85 : 1.15) : 1.0)
    : 0;

  const phaseA = now * 0.032 + car.pos.x * 0.45 + car.pos.z * 0.37;
  const phaseB = now * 0.047 - car.pos.x * 0.31 + car.pos.z * 0.52;
  const targetBounce = roughTerrain
    ? (Math.sin(phaseA) * 0.022 + Math.cos(phaseB * 1.3) * 0.014) * bumpIntensity -
      car.landingImpact * 0.075
    : -car.landingImpact * 0.055;
  const targetRollJitter = roughTerrain
    ? (Math.sin(phaseB * 1.15) * 0.022 + Math.cos(phaseA * 1.6) * 0.012) * bumpIntensity
    : 0;

  car.bounceJitter += (targetBounce - car.bounceJitter) * Math.min(1, dt * 24);
  car.rollJitter += (targetRollJitter - car.rollJitter) * Math.min(1, dt * 22);

  // Per-wheel vertical travel: FL(0), FR(1), RL(2), RR(3)
  const squatLong = THREE.MathUtils.clamp(car.gLong * 0.026, -0.045, 0.045);
  const rollWeight = THREE.MathUtils.clamp(car.gLat * 0.035, -0.055, 0.055);
  const travelLimit =
    (isMonster ? 0.165 : isRaptor ? 0.145 : isDakar ? 0.125 : carSpec.id === 'subaru' ? 0.095 : 0.065) +
    tuned.suspensionTravelBonus;
  const wheelTargets: [number, number, number, number] = car.airborne
    ? [-travelLimit, -travelLimit, -travelLimit * 1.05, -travelLimit * 1.05]
    : [
        THREE.MathUtils.clamp(
          -squatLong - rollWeight - car.landingImpact * 0.065 + Math.sin(phaseA) * 0.032 * bumpIntensity,
          -travelLimit,
          travelLimit
        ),
        THREE.MathUtils.clamp(
          -squatLong + rollWeight - car.landingImpact * 0.065 + Math.cos(phaseB) * 0.032 * bumpIntensity,
          -travelLimit,
          travelLimit
        ),
        THREE.MathUtils.clamp(
          squatLong - rollWeight - car.landingImpact * 0.07 + Math.sin(phaseB + 1.4) * 0.034 * bumpIntensity,
          -travelLimit,
          travelLimit
        ),
        THREE.MathUtils.clamp(
          squatLong + rollWeight - car.landingImpact * 0.07 + Math.cos(phaseA + 2.1) * 0.034 * bumpIntensity,
          -travelLimit,
          travelLimit
        ),
      ];
  for (let w = 0; w < 4; w++) {
    car.wheelCompressions[w] +=
      (wheelTargets[w] - car.wheelCompressions[w]) * Math.min(1, dt * 22);
  }

  // Dynamic mud / sand accumulation on dirt & gravel
  if (!car.airborne && (isRally || !car.onAsphalt) && speed > 3.5) {
    const gainRate = (isRally ? 0.028 : 0.04) * Math.min(1.6, speed / 18) * (1 + car.slip * 0.35);
    car.dirtLevel = Math.min(1, car.dirtLevel + gainRate * dt);
  } else if (!isRally && car.onAsphalt && speed > 18) {
    car.dirtLevel = Math.max(0, car.dirtLevel - 0.005 * dt);
  }

  // Barrier Collision (Free Roam uses open-world outer boundary instead of tight track walls)
  if (isFreeRoam) {
    const worldMax = barrierDist;
    if (Math.abs(car.pos.x) > worldMax) {
      const signX = Math.sign(car.pos.x);
      car.pos.x = signX * worldMax;
      if (car.vel.x * signX > 0) {
        callbacks.onImpact(Math.abs(car.vel.x), false, signX, 0);
        car.vel.x *= -0.45;
      }
    }
    if (Math.abs(car.pos.z) > worldMax) {
      const signZ = Math.sign(car.pos.z);
      car.pos.z = signZ * worldMax;
      if (car.vel.z * signZ > 0) {
        callbacks.onImpact(Math.abs(car.vel.z), false, 0, signZ);
        car.vel.z *= -0.45;
      }
    }
  } else {
    _toCar.subVectors(car.pos, sample.pos);
    const sideDist = _toCar.dot(sample.normal);
    const maxAllow = barrierDist - 1.12;
    if (Math.abs(sideDist) > maxAllow) {
      const sign = Math.sign(sideDist);
      car.pos.x = sample.pos.x + sample.normal.x * sign * maxAllow;
      car.pos.z = sample.pos.z + sample.normal.z * sign * maxAllow;
      const velNormal = car.vel.dot(sample.normal);
      if (velNormal * sign > 0) {
        const scrapeSpeed = Math.min(5.0, speed * 0.09);
        const impactForce = Math.abs(velNormal) + (Math.abs(velNormal) > 0.85 ? scrapeSpeed : 0);
        callbacks.onImpact(
          impactForce,
          false,
          sample.normal.x * sign,
          sample.normal.z * sign
        );
        car.vel.addScaledVector(sample.normal, -velNormal * 1.22);
        car.vel.multiplyScalar(0.76);
      }
    }
  }

  // Point-to-point stage start/end road stop barriers
  if (isPointToPoint) {
    if (bestIdx === 0 && alongOffset < -2.5) {
      car.pos.x -= sample.tangent.x * (alongOffset + 2.5);
      car.pos.z -= sample.tangent.z * (alongOffset + 2.5);
      const vt = car.vel.dot(sample.tangent);
      if (vt < 0) {
        callbacks.onImpact(Math.abs(vt), false, -sample.tangent.x, -sample.tangent.z);
        car.vel.addScaledVector(sample.tangent, -vt * 1.2);
      }
    } else if (bestIdx === count - 1 && alongOffset > 2.0) {
      car.pos.x -= sample.tangent.x * (alongOffset - 2.0);
      car.pos.z -= sample.tangent.z * (alongOffset - 2.0);
      const vt = car.vel.dot(sample.tangent);
      if (vt > 0) {
        callbacks.onImpact(Math.abs(vt), false, sample.tangent.x, sample.tangent.z);
        car.vel.addScaledVector(sample.tangent, -vt * 1.2);
        car.vel.multiplyScalar(0.75);
      }
    }
  }
}

export function stepAIRival(
  ai: AIRivalState,
  samples: TrackSample[],
  isHighway: boolean,
  isPointToPoint: boolean,
  dt: number
): void {
  const count = samples.length;
  const curIdx = isPointToPoint
    ? Math.min(count - 1, Math.floor(ai.sampleFloatIdx))
    : Math.floor(ai.sampleFloatIdx) % count;
  const nextIdx = isPointToPoint ? Math.min(count - 1, curIdx + 8) : (curIdx + 8) % count;
  const farIdx = isPointToPoint ? Math.min(count - 1, curIdx + 18) : (curIdx + 18) % count;

  const sCur = samples[curIdx];
  const sNext = samples[nextIdx];
  const sFar = samples[farIdx];

  const curvature = 1 - sCur.tangent.dot(sFar.tangent);
  const topSpeed = isHighway ? 68 : 50;
  const minSpeed = isHighway ? 36 : 19;
  let targetSpeed = THREE.MathUtils.clamp(topSpeed - curvature * 135, minSpeed, topSpeed);
  if (isPointToPoint && curIdx >= count - 16) {
    targetSpeed = 0;
  }
  const prevSpeed = ai.speed;
  ai.speed += (targetSpeed - ai.speed) * Math.min(1, dt * 1.8);

  const segNextIdx = isPointToPoint ? Math.min(count - 1, curIdx + 1) : (curIdx + 1) % count;
  const segLen = sCur.pos.distanceTo(samples[segNextIdx].pos) || 1;
  const prevFloat = ai.sampleFloatIdx;
  if (isPointToPoint) {
    ai.sampleFloatIdx = Math.min(count - 6, ai.sampleFloatIdx + (ai.speed * dt) / segLen);
  } else {
    ai.sampleFloatIdx = (ai.sampleFloatIdx + (ai.speed * dt) / segLen) % count;
    if (ai.sampleFloatIdx < prevFloat) {
      ai.lap++;
    }
  }

  const idxA = isPointToPoint ? Math.min(count - 1, Math.floor(ai.sampleFloatIdx)) : Math.floor(ai.sampleFloatIdx) % count;
  const idxB = isPointToPoint ? Math.min(count - 1, idxA + 1) : (idxA + 1) % count;
  const alpha = ai.sampleFloatIdx - Math.floor(ai.sampleFloatIdx);

  const sA = samples[idxA];
  const sB = samples[idxB];

  ai.pos.lerpVectors(sA.pos, sB.pos, alpha).addScaledVector(sA.normal, 2.5);
  const aiBank = THREE.MathUtils.lerp(sA.bankAngle ?? 0, sB.bankAngle ?? 0, alpha);
  if (aiBank !== 0) {
    ai.pos.y += Math.sin(aiBank) * 2.5;
  }
  const desiredHeading = Math.atan2(-sNext.tangent.x, -sNext.tangent.z);
  let diff = desiredHeading - ai.heading;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  ai.heading += diff * Math.min(1, dt * 6);
  ai.steerAngle = THREE.MathUtils.clamp(diff * 1.8, -0.45, 0.45);

  const accel = (ai.speed - prevSpeed) / Math.max(dt, 0.001);
  const slopePitch = Math.asin(THREE.MathUtils.clamp(sA.tangent.y, -0.45, 0.45));
  ai.pitch = THREE.MathUtils.clamp(-accel * 0.004 + slopePitch, -0.35, 0.35);
  ai.roll = -aiBank + THREE.MathUtils.clamp(diff * 0.16, -0.06, 0.06);
}
