import * as THREE from 'three';
import {
  getTunedCarMetrics,
  type CarDamageReport,
  type CarSetup,
  type CarSpec,
  type CarTuning,
  type GearboxMode,
  type TrackSample,
} from '../types/racing';
import type { DriverInput } from './input';
import { freeRoamHeightAt, HORIZON_HUB_POS } from './tracks';

export const WHEEL_RADIUS = 0.34;

export interface CarPhysicsState {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  velY: number;
  airborne: boolean;
  landingImpact: number;
  pitchOffset: number;
  bounceJitter: number;
  rollJitter: number;
  wheelCompressions: [number, number, number, number];
  dirtLevel: number;
  health: number;
  wrecked: boolean;
  damage: CarDamageReport;
  distanceMeters: number;
  stageProgressPct: number;
  stageFinished: boolean;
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
    bounceJitter: 0,
    rollJitter: 0,
    wheelCompressions: [0, 0, 0, 0],
    dirtLevel: 0,
    health: 100,
    wrecked: false,
    damage: {
      overall: 100,
      front: 100,
      rear: 100,
      left: 100,
      right: 100,
      engine: 100,
      wheels: [100, 100, 100, 100],
    },
    distanceMeters: 0,
    stageProgressPct: 0,
    stageFinished: false,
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
  car.bounceJitter = 0;
  car.rollJitter = 0;
  car.wheelCompressions = [0, 0, 0, 0];
  car.dirtLevel = 0;
  car.health = 100;
  car.wrecked = false;
  car.damage = {
    overall: 100,
    front: 100,
    rear: 100,
    left: 100,
    right: 100,
    engine: 100,
    wheels: [100, 100, 100, 100],
  };
  car.distanceMeters = 0;
  car.stageProgressPct = 0;
  car.stageFinished = false;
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

export function applyCarDamage(
  car: CarPhysicsState,
  intensity: number,
  isLanding = false,
  hitDirX = 0,
  hitDirZ = 0
): void {
  if (car.wrecked) return;
  let baseDmg = 0;
  if (isLanding) {
    if (intensity > 10.5) {
      baseDmg = Math.min(22, (intensity - 10.5) * 1.35);
    }
  } else if (intensity > 2.2) {
    baseDmg = Math.min(34, (intensity - 2.2) * 1.2);
  }
  if (baseDmg <= 0) return;

  const d = car.damage;
  if (isLanding) {
    for (let i = 0; i < 4; i++) {
      d.wheels[i] = Math.max(0, d.wheels[i] - baseDmg * 1.25);
    }
    d.engine = Math.max(0, d.engine - baseDmg * 0.55);
    d.front = Math.max(0, d.front - baseDmg * 0.45);
    d.rear = Math.max(0, d.rear - baseDmg * 0.45);
  } else {
    // Convert world-space impact vector to car-local Forward/Right components
    const fwdX = -Math.sin(car.heading);
    const fwdZ = -Math.cos(car.heading);
    const rgtX = Math.cos(car.heading);
    const rgtZ = -Math.sin(car.heading);

    let dx = hitDirX;
    let dz = hitDirZ;
    const len = Math.hypot(dx, dz);
    if (len > 0.001) {
      dx /= len;
      dz /= len;
    } else if (car.vel.lengthSq() > 0.1) {
      const vLen = car.vel.length();
      dx = car.vel.x / vLen;
      dz = car.vel.z / vLen;
    } else {
      dx = fwdX;
      dz = fwdZ;
    }

    const hitFwd = dx * fwdX + dz * fwdZ; // +1 front, -1 rear
    const hitRight = dx * rgtX + dz * rgtZ; // +1 right, -1 left

    const frontW = Math.max(0.1, hitFwd > 0 ? hitFwd : 0);
    const rearW = Math.max(0.1, hitFwd < 0 ? -hitFwd : 0);
    const rightW = Math.max(0.12, hitRight > 0 ? hitRight : 0);
    const leftW = Math.max(0.12, hitRight < 0 ? -hitRight : 0);

    d.front = Math.max(0, d.front - baseDmg * (0.3 + frontW * 1.2));
    d.rear = Math.max(0, d.rear - baseDmg * (0.25 + rearW * 1.2));
    d.left = Math.max(0, d.left - baseDmg * (0.25 + leftW * 1.25));
    d.right = Math.max(0, d.right - baseDmg * (0.25 + rightW * 1.25));

    // Engine takes heavy damage on frontal hits, light on glancing blows
    const engineMult = 0.22 + frontW * 0.85;
    d.engine = Math.max(0, d.engine - baseDmg * engineMult);

    // Individual corners damage corresponding wheels/suspension
    d.wheels[0] = Math.max(0, d.wheels[0] - baseDmg * (0.18 + frontW * 0.65 + leftW * 0.78));
    d.wheels[1] = Math.max(0, d.wheels[1] - baseDmg * (0.18 + frontW * 0.65 + rightW * 0.78));
    d.wheels[2] = Math.max(0, d.wheels[2] - baseDmg * (0.18 + rearW * 0.65 + leftW * 0.78));
    d.wheels[3] = Math.max(0, d.wheels[3] - baseDmg * (0.18 + rearW * 0.65 + rightW * 0.78));
  }

  car.health = Math.max(0, car.health - baseDmg);
  if (d.engine <= 0 || car.health <= 0) {
    car.health = 0;
    d.engine = Math.min(d.engine, 0);
    car.wrecked = true;
    car.throttle = 0;
    car.turbo = 0;
    car.flameTimer = 0;
  }
  d.overall = Math.round(car.health);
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
  const targetThrottle = car.wrecked ? 0 : input.throttle;
  const targetBrake = car.wrecked ? Math.max(input.brake, 0.55) : input.brake;
  car.throttle += (targetThrottle - car.throttle) * Math.min(1, dt * pedalRate);
  car.brake += (targetBrake - car.brake) * Math.min(1, dt * (pedalRate + 2));
  car.handbrake = car.wrecked ? 1 : input.handbrake;

  const speed = car.vel.length();
  const isRwd = carSpec.drivetrain === 'rwd';
  const baseLock = isRwd ? 0.78 : isRally ? 0.64 : 0.58;
  const maxSteer = input.isAnalogSteer
    ? (baseLock + 0.02) / (1 + speed * (isRwd ? 0.011 : 0.015))
    : baseLock / (1 + speed * (isRwd ? 0.012 : 0.02));
  const alignmentPull =
    !car.wrecked
      ? ((100 - car.damage.wheels[0]) - (100 - car.damage.wheels[1])) * 0.00095
      : 0;
  const damagePull =
    car.health < 75 && !car.wrecked
      ? (1 - car.health / 75) * 0.04 * Math.sin(performance.now() * 0.003 + 0.7) + alignmentPull
      : alignmentPull;
  const targetSteer = car.wrecked ? car.steerAngle * 0.92 : input.steer * maxSteer + damagePull;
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

  // Interpolated terrain height along track tangent
  const dxTrack = car.pos.x - sample.pos.x;
  const dzTrack = car.pos.z - sample.pos.z;
  const segLen = Math.max(0.5, sNext.pos.distanceTo(sample.pos));
  const alongOffset = dxTrack * sample.tangent.x + dzTrack * sample.tangent.z;
  const frac = THREE.MathUtils.clamp(alongOffset / segLen, -0.5, 0.5);
  const groundY = isFreeRoam
    ? freeRoamHeightAt(car.pos.x, car.pos.z)
    : frac >= 0
      ? THREE.MathUtils.lerp(sample.pos.y, sNext.pos.y, frac)
      : THREE.MathUtils.lerp(sample.pos.y, sPrev.pos.y, -frac);

  // Checkpoints & Lap / Point-to-Point Stage Timing
  const t = sample.t;
  const now = performance.now();
  const elapsedLap = now - car.lapStartTime;

  if (isFreeRoam) {
    // Free Roam mode: accumulate traveled distance, no forced lap resets
    car.distanceMeters += speed * dt;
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

  // Surface detection
  const onHorizonHub =
    isFreeRoam &&
    Math.hypot(car.pos.x - HORIZON_HUB_POS.x, car.pos.z - HORIZON_HUB_POS.z) <= 65;
  const onHorizonRamp =
    isFreeRoam &&
    car.pos.x > -86 &&
    car.pos.x < -70 &&
    car.pos.z >= -106 &&
    car.pos.z <= -56;
  const onMainTrack =
    isHighway ||
    distFromCenter <= roadHalfWidth + 0.15 ||
    onHorizonHub ||
    onHorizonRamp;
  const onCurb =
    !isHighway &&
    !isRally &&
    !isFreeRoam &&
    !onMainTrack &&
    distFromCenter <= roadHalfWidth + 1.15;
  car.onAsphalt = isRally ? false : onMainTrack || onCurb;
  const inLochWater = isFreeRoam && groundY < -0.55;
  car.surfaceLabel = car.airborne
    ? 'W locie!'
    : isFreeRoam
      ? inLochWater
        ? 'Brzeg Jeziora'
        : onHorizonRamp
          ? 'Rampa Stunt'
          : onHorizonHub
            ? 'Horizon Festival'
            : onMainTrack
              ? 'Asfalt (Horizon)'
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

  const offroadSpecBonus = carSpec.id === 'subaru' || carSpec.id === 'quattro' ? 1.16 : 0.92;
  const surfaceGrip = isFreeRoam
    ? onMainTrack
      ? tuned.tireGrip
      : inLochWater
        ? 0.62
        : 0.82 * offroadSpecBonus
    : isRally
      ? (onMainTrack ? tuned.tireGrip * 0.86 : 0.68) * offroadSpecBonus
      : onMainTrack
        ? tuned.tireGrip
        : onCurb
          ? 0.94
          : 0.66;
  const surfaceDrag = isFreeRoam
    ? onMainTrack
      ? 0.0
      : inLochWater
        ? 1.75
        : 0.42
    : isRally
      ? (onMainTrack ? (carSpec.id === 'subaru' ? 0.18 : 0.45) : 1.1)
      : onMainTrack
        ? 0.0
        : onCurb
          ? 0.25
          : 1.55;
  car.offTrackSpeed = car.airborne ? 0 : !car.onAsphalt ? speed : 0;

  // Local car axes
  _forward.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
  _right.set(Math.cos(car.heading), 0, -Math.sin(car.heading));

  const vForward = car.vel.dot(_forward);
  const vRight = car.vel.dot(_right);

  // Terrain slope projected along car forward heading
  let slopeAlongCar = 0;
  if (isFreeRoam) {
    const hAhead = freeRoamHeightAt(car.pos.x + _forward.x * 0.65, car.pos.z + _forward.z * 0.65);
    const hBehind = freeRoamHeightAt(car.pos.x - _forward.x * 0.65, car.pos.z - _forward.z * 0.65);
    slopeAlongCar = THREE.MathUtils.clamp((hAhead - hBehind) / 1.3, -0.55, 0.55);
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
      if (prevAirborne && relImpact > 1.8) {
        car.landingImpact = Math.min(1.0, relImpact / 8.5);
        callbacks.onImpact(Math.min(18, relImpact * 1.4), true);
      }
    }
  }

  let activeThrottle = car.wrecked ? 0 : car.throttle;
  let activeBrake = car.wrecked ? Math.max(car.brake, 0.55) : car.brake;
  if (gearboxMode === 'auto' && !car.wrecked) {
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
  const wheelRpm = (Math.abs(vForward) / (2 * Math.PI * WHEEL_RADIUS)) * 60;
  let targetRpm = car.wrecked ? 0 : carSpec.idleRpm + wheelRpm * ratio;
  if (!car.wrecked && (Math.abs(vForward) < 4.8 || car.airborne) && activeThrottle > 0.1) {
    targetRpm = Math.max(
      targetRpm,
      carSpec.idleRpm + activeThrottle * (tuned.maxRpm * (car.airborne ? 0.78 : 0.52))
    );
  }
  targetRpm = car.wrecked ? 0 : Math.min(tuned.maxRpm, Math.max(carSpec.idleRpm, targetRpm));
  car.rpm += (targetRpm - car.rpm) * Math.min(1, dt * (car.wrecked ? 5 : 12));

  if (gearboxMode === 'auto' && car.gear >= 1 && !car.airborne && !car.wrecked) {
    if (car.rpm > tuned.shiftUpRpm && car.gear < 6 && activeThrottle > 0.3) {
      shiftCarGear(car, 1, callbacks);
    } else if (car.rpm < carSpec.shiftDownRpm && car.gear > 1) {
      shiftCarGear(car, -1, callbacks);
    }
  }

  // Turbo spool (NA cars stay at 0 BAR; V8TT/EJ20/SR20/TDI/R5 spool cleanly)
  const spoolFloor =
    carSpec.engineType === 'tdi'
      ? 1500
      : carSpec.engineType === 'v8tt'
        ? 2350
        : carSpec.engineType === 'ej20'
          ? 2450
          : carSpec.engineType === 'sr20'
            ? 2550
            : 2800;
  const spoolSpan =
    carSpec.engineType === 'tdi'
      ? 2100
      : carSpec.engineType === 'v8tt'
        ? 3600
        : carSpec.engineType === 'ej20'
          ? 3600
          : carSpec.engineType === 'sr20'
            ? 3800
            : 4400;
  const prevTurbo = car.turbo;
  const turboTarget =
    !car.wrecked && !carSpec.naturallyAspirated && activeThrottle > 0.2 && car.rpm > spoolFloor
      ? Math.min(
          setup.maxBoost,
          ((car.rpm - spoolFloor) / spoolSpan) * setup.maxBoost * activeThrottle
        )
      : 0;
  car.turbo += (turboTarget - car.turbo) * Math.min(1, dt * 5.0);
  if (!car.wrecked && prevTurbo > 0.85 && activeThrottle < 0.1 && car.throttle < 0.1) {
    callbacks.onBov();
    car.flameTimer = 0.14;
  }

  // Powertrain Torque Curve + mechanical wear from damage
  const rpmNorm = car.rpm / tuned.maxRpm;
  const torqueCurve =
    carSpec.engineType === 'tdi'
      ? 0.68 + 0.38 * Math.sin(Math.min(1, rpmNorm * 1.35) * Math.PI)
      : carSpec.naturallyAspirated
        ? 0.68 + 0.34 * Math.sin(Math.min(1, rpmNorm * 1.1) * Math.PI)
        : 0.45 + 0.55 * Math.sin(Math.min(1, rpmNorm * 1.15) * Math.PI);
  const boostFactor = 1.0 + car.turbo * 0.48;
  const healthTorqueMult = car.wrecked ? 0 : car.health < 75 ? 0.58 + 0.42 * (car.health / 75) : 1.0;
  const baseTorque = tuned.baseTorque * torqueCurve * boostFactor * healthTorqueMult;
  const driveDir = car.gear === 0 ? -1 : 1;
  const revLimiter = car.rpm >= tuned.maxRpm - 80 ? 0.15 : 1.0;
  const mass = tuned.massKg;

  const groundContact = car.airborne ? 0 : 1;
  const driveForce =
    car.wrecked
      ? 0
      : groundContact * activeThrottle * baseTorque * ratio * 0.86 * revLimiter * driveDir;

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

  // Lateral Tire Forces
  const stiffFactor = 0.85 + setup.suspensionStiffness * 0.15;
  const cornerStiffnessFront = (isRwd ? 10.4 : 9.6) * surfaceGrip * stiffFactor;
  const rearGripScale = (1 / Math.max(0.7, setup.rearSlipBias)) * tuned.rearGripMultiplier;
  const rwdPowerSlip =
    isRwd && activeThrottle > 0.22 && car.gear >= 1 && car.gear <= 4
      ? 1 - Math.min(0.46, activeThrottle * (0.2 + car.turbo * 0.14))
      : 1.0;
  const cornerStiffnessRear =
    (car.handbrake ? 1.85 : (isRwd ? 7.65 : 8.9) * rearGripScale * rwdPowerSlip) *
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

    const maxLat = mass * 9.81 * surfaceGrip * 1.14;
    const fFront = Math.max(
      -maxLat * 0.56,
      Math.min(maxLat * 0.56, -Math.sin(slipAngleFront) * mass * cornerStiffnessFront)
    );
    const fRear = Math.max(
      -maxLat * 0.56,
      Math.min(maxLat * 0.56, -Math.sin(slipAngleRear) * mass * cornerStiffnessRear)
    );

    latForce = fFront + fRear;
    const powerKick =
      isRwd && activeThrottle > 0.35 && Math.abs(car.steerAngle) > 0.08
        ? Math.sign(car.steerAngle) * activeThrottle * (1 + car.turbo * 0.4) * mass * 0.95
        : 0;
    yawTorque = fFront * 1.25 - fRear * 1.25 + powerKick;
    car.slip = Math.max(
      0,
      Math.abs(vRight) * (isRwd ? 0.24 : 0.18) + (car.handbrake && speed > 5 ? 1.3 : 0) - 0.3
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
  const ay = latForce / mass;
  car.gLong = ax / 9.81;
  car.gLat = ay / 9.81;

  _worldAccel.set(0, 0, 0).addScaledVector(_forward, ax).addScaledVector(_right, ay);
  car.vel.addScaledVector(_worldAccel, dt);
  car.pos.addScaledVector(car.vel, dt);

  car.angularVel += (yawTorque / (mass * 1.4)) * dt;
  car.angularVel *= Math.pow(car.airborne ? 0.65 : isRwd ? 0.045 : 0.08, dt);
  car.heading += car.angularVel * dt;

  // Suspension travel, gravel washboard chassis shake & pitch slope
  const targetPitchOffset = car.airborne
    ? THREE.MathUtils.clamp(Math.atan2(car.velY, Math.max(10, Math.abs(vForward))) * 0.72, -0.35, 0.42)
    : THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(slopeAlongCar, -0.45, 0.45)), -0.35, 0.35);
  car.pitchOffset += (targetPitchOffset - car.pitchOffset) * Math.min(1, dt * (car.airborne ? 5 : 14));

  const roughTerrain = !car.airborne && (isRally || !car.onAsphalt);
  const bumpIntensity = roughTerrain
    ? Math.min(1.0, speed / 24) * (isRally ? (onMainTrack ? 0.85 : 1.15) : 1.0)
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
  const travelLimit = carSpec.id === 'subaru' ? 0.095 : 0.065;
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
  const desiredHeading = Math.atan2(-sNext.tangent.x, -sNext.tangent.z);
  let diff = desiredHeading - ai.heading;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  ai.heading += diff * Math.min(1, dt * 6);
  ai.steerAngle = THREE.MathUtils.clamp(diff * 1.8, -0.45, 0.45);

  const accel = (ai.speed - prevSpeed) / Math.max(dt, 0.001);
  const slopePitch = Math.asin(THREE.MathUtils.clamp(sA.tangent.y, -0.45, 0.45));
  ai.pitch = THREE.MathUtils.clamp(-accel * 0.004 + slopePitch, -0.35, 0.35);
  ai.roll = THREE.MathUtils.clamp(diff * 0.16, -0.06, 0.06);
}
