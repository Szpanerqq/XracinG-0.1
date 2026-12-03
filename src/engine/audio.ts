import type {
  EngineSoundType,
  ExhaustType,
  ForcedInductionType,
} from '../types/racing';

/**
 * Procedural Web Audio synthesizer for multi-cylinder engines.
 * Supports firing harmonics, dynamic intake/exhaust filter, turbo & supercharger whine,
 * wastegate BOV flutter, tire squeal, off-track gravel rumble, and barrier impacts.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private initialized = false;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private turboOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private turboGain: GainNode | null = null;
  private skidGain: GainNode | null = null;
  private gravelGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private lastImpactTime = 0;

  init(soundEnabled: boolean): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (this.initialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = soundEnabled ? 0.14 : 0;
    this.masterGain.connect(this.ctx.destination);

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 520;
    this.engineFilter.Q.value = 2.6;
    this.engineFilter.connect(this.masterGain);

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.24;
    this.engineGain.connect(this.engineFilter);

    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.connect(this.engineGain);

    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'triangle';
    this.osc2.connect(this.engineGain);

    this.subOsc = this.ctx.createOscillator();
    this.subOsc.type = 'square';
    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.32;
    this.subOsc.connect(subGain);
    subGain.connect(this.engineGain);

    // Turbo / Supercharger whistle
    this.turboOsc = this.ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.value = 0;
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(this.masterGain);

    // Shared procedural noise buffer for tire squeal & gravel rumble
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Tire squeal (bandpass around 1150 Hz)
    const skidNoise = this.ctx.createBufferSource();
    skidNoise.buffer = noiseBuffer;
    skidNoise.loop = true;

    const skidFilter = this.ctx.createBiquadFilter();
    skidFilter.type = 'bandpass';
    skidFilter.frequency.value = 1150;
    skidFilter.Q.value = 4.2;

    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.value = 0;
    skidNoise.connect(skidFilter);
    skidFilter.connect(this.skidGain);
    this.skidGain.connect(this.masterGain);

    // Off-track gravel/grass rumble (lowpass around 240 Hz)
    const gravelNoise = this.ctx.createBufferSource();
    gravelNoise.buffer = noiseBuffer;
    gravelNoise.loop = true;

    const gravelFilter = this.ctx.createBiquadFilter();
    gravelFilter.type = 'lowpass';
    gravelFilter.frequency.value = 260;

    this.gravelGain = this.ctx.createGain();
    this.gravelGain.gain.value = 0;
    gravelNoise.connect(gravelFilter);
    gravelFilter.connect(this.gravelGain);
    this.gravelGain.connect(this.masterGain);

    this.osc1.start();
    this.osc2.start();
    this.subOsc.start();
    this.turboOsc.start();
    skidNoise.start();
    gravelNoise.start();

    this.initialized = true;
  }

  update(
    active: boolean,
    soundEnabled: boolean,
    rpm: number,
    throttle: number,
    turboBar: number,
    slipAmount: number,
    offTrackSpeed: number,
    engineType: EngineSoundType = 'r5',
    exhaustType: ExhaustType = 'stock',
    forcedInduction: ForcedInductionType = 'stock'
  ): void {
    if (!this.initialized || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    this.masterGain.gain.setTargetAtTime(active && soundEnabled ? 0.14 : 0, now, 0.05);

    const isTdi = engineType === 'tdi';
    const isSr20 = engineType === 'sr20';
    const isEj20 = engineType === 'ej20';
    const isTwin2 = engineType === 'twin2';
    const isAlfa4 = engineType === 'alfa4';
    const isV8tt = engineType === 'v8tt';
    const isV6F1 = engineType === 'v6f1';
    const isV8sc = engineType === 'v8sc';
    const is2jz = engineType === '2jz';
    const isS14 = engineType === 's14';
    const isRb26 = engineType === 'rb26';
    const isBoxer6 = engineType === 'boxer6';
    const isV10 = engineType === 'v10';
    const isV12 = engineType === 'v12';
    const isRotary = engineType === 'rotary';
    const isJet = engineType === 'jet';

    const firingMult = isTwin2
      ? 1.08
      : isTdi
        ? 1.85
        : isEj20
          ? 1.92
          : isSr20
            ? 2.0
            : isS14
              ? 2.02
              : isAlfa4
                ? 2.08
                : isBoxer6
                  ? 2.85
                  : is2jz || isV6F1
                    ? 3.0
                    : isRb26
                      ? 3.12
                      : isV8sc
                        ? 3.2
                        : isV8tt
                          ? 3.45
                          : isRotary
                            ? 3.72
                            : isV10
                              ? 4.25
                              : isV12
                                ? 4.42
                                : isJet
                                  ? 4.6
                                  : 2.5;
    const baseFreq = Math.max(20, (rpm / 60) * firingMult);
    this.osc1?.frequency.setTargetAtTime(baseFreq, now, 0.02);
    this.osc2?.frequency.setTargetAtTime(
      baseFreq *
        (isTwin2
          ? 1.5
          : isTdi
            ? 1.33
            : isEj20 || isV8sc || isBoxer6
              ? 1.25
              : isV8tt || isAlfa4 || isV6F1 || is2jz || isRb26 || isV10 || isV12 || isJet
                ? 1.5
                : isSr20 || isS14 || isRotary
                  ? 2.0
                  : 1.5),
      now,
      0.02
    );
    this.subOsc?.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.02);

    const maxRpm = isTdi
      ? 5200
      : isTwin2
        ? 6800
        : isV8sc
          ? 7400
          : isAlfa4
            ? 7700
            : isBoxer6
              ? 7800
              : isEj20 || isS14
                ? 7900
                : isSr20
                  ? 8000
                  : is2jz
                    ? 8300
                    : isRb26
                      ? 8500
                      : isV8tt
                        ? 8600
                        : isV12
                          ? 8700
                          : isV10 || isRotary
                            ? 9200
                            : isV6F1
                              ? 13500
                              : isJet
                                ? 16800
                                : 8400;
    const baseCutoff = isTdi
      ? 260 + throttle * 320 + (rpm / maxRpm) * 380
      : isTwin2
        ? 290 + throttle * 410 + (rpm / maxRpm) * 430
        : isV8sc
          ? 300 + throttle * 440 + (rpm / maxRpm) * 460
          : isJet
            ? 820 + throttle * 1180 + (rpm / maxRpm) * 1450
            : isV12
              ? 600 + throttle * 820 + (rpm / maxRpm) * 1020
              : isV10 || isRotary
                ? 560 + throttle * 780 + (rpm / maxRpm) * 960
                : isS14
                  ? 460 + throttle * 640 + (rpm / maxRpm) * 720
                  : isAlfa4
                    ? 420 + throttle * 610 + (rpm / maxRpm) * 680
                    : isV6F1
                      ? 640 + throttle * 860 + (rpm / maxRpm) * 1120
                      : isV8tt
                        ? 490 + throttle * 680 + (rpm / maxRpm) * 760
                        : is2jz || isRb26
                          ? 450 + throttle * 610 + (rpm / maxRpm) * 700
                          : isBoxer6
                            ? 390 + throttle * 540 + (rpm / maxRpm) * 620
                            : isSr20
                              ? 440 + throttle * 580 + (rpm / maxRpm) * 620
                              : isEj20
                                ? 340 + throttle * 460 + (rpm / maxRpm) * 500
                                : 380 + throttle * 480 + (rpm / maxRpm) * 520;
    const exhaustCutoffMult =
      exhaustType === 'titanium' ? 1.42 : exhaustType === 'sport' ? 1.18 : 1.0;
    this.engineFilter?.frequency.setTargetAtTime(baseCutoff * exhaustCutoffMult, now, 0.03);

    const exhaustVolMult = exhaustType === 'titanium' ? 1.24 : exhaustType === 'sport' ? 1.1 : 1.0;
    const vol = (0.18 + throttle * 0.28 + (rpm / maxRpm) * 0.16) * exhaustVolMult;
    this.engineGain?.gain.setTargetAtTime(Math.min(0.68, vol), now, 0.03);

    const isSupercharger =
      forcedInduction === 'supercharger' ||
      (forcedInduction === 'stock' && isV8sc);
    const boostBaseFreq = isSupercharger
      ? 2350 + (rpm / maxRpm) * 1200
      : isJet
        ? 3150 + (rpm / maxRpm) * 1650
        : isV6F1
          ? 2650
          : isV12
            ? 2250
            : isV8tt || isRotary
              ? 2100
              : is2jz || isRb26
                ? 1980
                : isBoxer6
                  ? 1880
                  : isTdi
                    ? 1750
                    : isSr20
                      ? 1850
                      : isEj20
                        ? 1680
                        : 1620;
    this.turboOsc?.frequency.setTargetAtTime(
      boostBaseFreq + turboBar * (isSupercharger ? 2450 : isJet ? 2800 : 1950),
      now,
      0.05
    );
    const hasFi =
      forcedInduction !== 'stock' || (!isS14 && !isTwin2 && !isAlfa4 && !isV10);
    this.turboGain?.gain.setTargetAtTime(
      !hasFi || turboBar <= 0.01
        ? 0
        : Math.max(
            0,
            turboBar *
              (isSupercharger
                ? 0.068
                : isJet
                  ? 0.075
                  : isV6F1 || isV12
                    ? 0.062
                    : isV8tt || isRb26 || isRotary
                      ? 0.056
                      : is2jz
                        ? 0.054
                        : isSr20
                          ? 0.052
                          : 0.048)
          ),
      now,
      0.05
    );

    const skid = Math.min(0.32, Math.max(0, slipAmount * 0.24));
    this.skidGain?.gain.setTargetAtTime(skid, now, 0.04);

    const gravel = Math.min(0.28, Math.max(0, offTrackSpeed * 0.012));
    this.gravelGain?.gain.setTargetAtTime(gravel, now, 0.05);
  }

  playBOV(active: boolean, soundEnabled: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !active || !soundEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    // Signature Group B wastegate chatter / BOV chirp
    osc.frequency.setValueAtTime(2600, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.05);
    osc.frequency.setValueAtTime(2100, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.18);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playImpact(intensity: number, active: boolean, soundEnabled: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || !active || !soundEnabled) return;
    const now = this.ctx.currentTime;
    if (now - this.lastImpactTime < 0.18) return;
    this.lastImpactTime = now;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.16);
    const amp = Math.min(0.25, Math.max(0.05, intensity * 0.02));
    g.gain.setValueAtTime(amp, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playEasterEggChime(soundEnabled: boolean): void {
    if (!this.initialized || !this.ctx || !soundEnabled) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.09, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}
