/**
 * Procedural Web Audio synthesizer for the 2.1L 5-cylinder turbo Audi Sport Quattro S1.
 * Includes R5 warble harmonics, dynamic intake filter, turbo spool whistle,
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
    this.masterGain.gain.value = soundEnabled ? 0.34 : 0;
    this.masterGain.connect(this.ctx.destination);

    // Dynamic lowpass filter for 5-cylinder intake & exhaust growl
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 520;
    this.engineFilter.Q.value = 2.6;
    this.engineFilter.connect(this.masterGain);

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.24;
    this.engineGain.connect(this.engineFilter);

    // 5-cylinder 4-stroke harmonic stack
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

    // Turbo spool whistle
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
    engineType: 'r5' | 'tdi' | 'sr20' | 'ej20' | 'twin2' | 'alfa4' | 'v8tt' = 'r5'
  ): void {
    if (!this.initialized || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    this.masterGain.gain.setTargetAtTime(active && soundEnabled ? 0.34 : 0, now, 0.05);

    const isTdi = engineType === 'tdi';
    const isSr20 = engineType === 'sr20';
    const isEj20 = engineType === 'ej20';
    const isTwin2 = engineType === 'twin2';
    const isAlfa4 = engineType === 'alfa4';
    const isV8tt = engineType === 'v8tt';
    // Firing frequencies: Twin2=1.0, TDI=1.85, EJ20=1.92, SR20=2.0, Alfa4=2.08, R5=2.5, V8TT=3.45
    const firingMult = isTwin2
      ? 1.08
      : isTdi
        ? 1.85
        : isEj20
          ? 1.92
          : isSr20
            ? 2.0
            : isAlfa4
              ? 2.08
              : isV8tt
                ? 3.45
                : 2.5;
    const baseFreq = Math.max(20, (rpm / 60) * firingMult);
    this.osc1?.frequency.setTargetAtTime(baseFreq, now, 0.02);
    this.osc2?.frequency.setTargetAtTime(
      baseFreq *
        (isTwin2
          ? 1.5
          : isTdi
            ? 1.33
            : isEj20
              ? 1.25
              : isV8tt
                ? 1.5
                : isAlfa4
                  ? 1.5
                  : isSr20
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
        : isAlfa4
          ? 7700
          : isEj20
            ? 7900
            : isSr20
              ? 8000
              : isV8tt
                ? 8600
                : 8400;
    const filterCutoff = isTdi
      ? 260 + throttle * 320 + (rpm / maxRpm) * 380
      : isTwin2
        ? 290 + throttle * 410 + (rpm / maxRpm) * 430
        : isAlfa4
          ? 420 + throttle * 610 + (rpm / maxRpm) * 680
          : isV8tt
            ? 490 + throttle * 680 + (rpm / maxRpm) * 760
            : isSr20
              ? 440 + throttle * 580 + (rpm / maxRpm) * 620
              : isEj20
                ? 340 + throttle * 460 + (rpm / maxRpm) * 500
                : 380 + throttle * 480 + (rpm / maxRpm) * 520;
    this.engineFilter?.frequency.setTargetAtTime(filterCutoff, now, 0.03);

    const vol = 0.18 + throttle * 0.28 + (rpm / maxRpm) * 0.16;
    this.engineGain?.gain.setTargetAtTime(vol, now, 0.03);

    this.turboOsc?.frequency.setTargetAtTime(
      (isV8tt ? 2100 : isTdi ? 1750 : isSr20 ? 1850 : isEj20 ? 1680 : 1550) + turboBar * 1950,
      now,
      0.05
    );
    this.turboGain?.gain.setTargetAtTime(
      Math.max(0, turboBar * (isV8tt ? 0.055 : isSr20 ? 0.052 : 0.046)),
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
    g.gain.setValueAtTime(0.085, now);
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
    const amp = Math.min(0.45, Math.max(0.08, intensity * 0.03));
    g.gain.setValueAtTime(amp, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}
