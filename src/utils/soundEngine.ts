// Native Web Audio API procedural soundscape (zero external MP3 dependencies)
// OFF by default; cleanly initializes on user gesture.

class ActiveTheorySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) {
        this.enabled = false;
        return false;
      }
      this.startDrone(ctx);
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.18, ctx.currentTime, 0.25);
      this.playChime(523.25, 0.14);
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private startDrone(ctx: AudioContext): void {
    if (this.droneOscA || !this.masterGain) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 210;
    filter.Q.value = 2.2;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.22;

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 55; // Deep A1 fundamental

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 82.41; // E2 fifth harmonic

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.masterGain);

    oscA.start();
    oscB.start();

    this.droneOscA = oscA;
    this.droneOscB = oscB;
    this.droneFilter = filter;
  }

  public setEnvironmentTone(envId: 1 | 2 | 3): void {
    if (!this.enabled || !this.ctx || !this.droneFilter || !this.droneOscB) return;
    const now = this.ctx.currentTime;
    const targetFreq = envId === 1 ? 210 : envId === 2 ? 275 : 340;
    const harmonic = envId === 1 ? 82.41 : envId === 2 ? 98.0 : 110.0;
    this.droneFilter.frequency.setTargetAtTime(targetFreq, now, 0.35);
    this.droneOscB.frequency.setTargetAtTime(harmonic, now, 0.35);
    this.playChime(envId === 1 ? 440 : envId === 2 ? 587.33 : 659.25, 0.16);
  }

  public playHover(): void {
    if (!this.enabled) return;
    this.playChime(660, 0.045, 0.055);
  }

  public playClick(): void {
    if (!this.enabled) return;
    this.playChime(493.88, 0.09, 0.09);
  }

  public playTransition(): void {
    if (!this.enabled) return;
    this.playChime(392.0, 0.12, 0.18);
    window.setTimeout(() => {
      if (this.enabled) this.playChime(587.33, 0.09, 0.22);
    }, 65);
  }

  private playChime(freq: number, volume = 0.09, duration = 0.14): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public dispose(): void {
    try {
      this.droneOscA?.stop();
      this.droneOscB?.stop();
      void this.ctx?.close();
    } catch {
      // ignore teardown errors
    }
    this.droneOscA = null;
    this.droneOscB = null;
    this.droneFilter = null;
    this.masterGain = null;
    this.ctx = null;
    this.enabled = false;
  }
}

export const soundEngine = new ActiveTheorySoundEngine();
