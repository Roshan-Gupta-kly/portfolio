"use client";

/**
 * Procedural Web Audio API sound effects engine for the 3D Iron Man-style
 * robot assembly sequence. Balanced at an audible, comfortable master volume
 * (never harsh or startling). Zero external audio files required.
 */
class AssemblyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        // Audible, balanced level — clear without being harsh or loud
        this.masterGain.gain.value = 0.42;

        // Soft limiter/compressor so overlapping armor locks stay crisp and clean
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.14;

        this.masterGain.connect(compressor);
        compressor.connect(this.ctx.destination);

        // Reusable 1s white noise buffer for air whooshes, latches & pneumatic hisses
        const length = Math.floor(this.ctx.sampleRate * 1.0);
        this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }

      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }

      if (!this.unlocked) {
        this.unlocked = true;
        const resumeOnInteract = () => {
          if (this.ctx && this.ctx.state === "suspended") {
            void this.ctx.resume().catch(() => {});
          }
        };
        window.addEventListener("pointerdown", resumeOnInteract, { once: true, passive: true });
        window.addEventListener("keydown", resumeOnInteract, { once: true, passive: true });
      }

      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  /** Soft low servo/HUD wake-up swell as assembly begins */
  public playBootHum(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(62, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.55);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  /** Filtered air-rush whoosh as a heavy armor part flies toward the frame */
  public playWhoosh(pitch = 1): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.9;
    filter.frequency.setValueAtTime(280 * pitch, now);
    filter.frequency.exponentialRampToValueAtTime(980 * pitch, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(340 * pitch, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.31);
  }

  /**
   * Realistic layered mechanical lock:
   * 1. Low metallic body thunk (weight-scaled)
   * 2. Sharp mechanical latch click transient
   * 3. Brief subtle titanium ring overtone
   * 4. Optional short pneumatic air hiss for heavy joints
   */
  public playMechanicalLock(weight: "light" | "medium" | "heavy" = "medium", pneumatic = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const wScale = weight === "heavy" ? 1.0 : weight === "medium" ? 0.76 : 0.52;
    const baseFreq = weight === "heavy" ? 88 : weight === "medium" ? 125 : 175;

    // 1. Metallic body thunk
    const thunk = ctx.createOscillator();
    const thunkGain = ctx.createGain();
    thunk.type = "triangle";
    thunk.frequency.setValueAtTime(baseFreq * 1.45, now);
    thunk.frequency.exponentialRampToValueAtTime(baseFreq * 0.42, now + 0.12);

    thunkGain.gain.setValueAtTime(0.0001, now);
    thunkGain.gain.linearRampToValueAtTime(0.42 * wScale, now + 0.004);
    thunkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    thunk.connect(thunkGain);
    thunkGain.connect(this.masterGain);
    thunk.start(now);
    thunk.stop(now + 0.16);

    // 2. Crisp latch snap (filtered noise transient)
    const snap = ctx.createBufferSource();
    snap.buffer = this.noiseBuffer;

    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = "bandpass";
    snapFilter.frequency.setValueAtTime(weight === "heavy" ? 1800 : 2700, now);
    snapFilter.Q.value = 2.4;

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(0.28 * wScale, now + 0.003);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(this.masterGain);
    snap.start(now);
    snap.stop(now + 0.065);

    // 3. Subtle metallic ring partial
    const ring = ctx.createOscillator();
    const ringGain = ctx.createGain();
    ring.type = "sine";
    const ringFreq = weight === "heavy" ? 410 : weight === "medium" ? 640 : 920;
    ring.frequency.setValueAtTime(ringFreq, now);
    ring.frequency.exponentialRampToValueAtTime(ringFreq * 0.92, now + 0.11);

    ringGain.gain.setValueAtTime(0.0001, now);
    ringGain.gain.linearRampToValueAtTime(0.08 * wScale, now + 0.003);
    ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    ring.connect(ringGain);
    ringGain.connect(this.masterGain);
    ring.start(now);
    ring.stop(now + 0.13);

    // 4. Optional short pneumatic pressure hiss
    if (pneumatic) {
      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;

      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = "highpass";
      hissFilter.frequency.setValueAtTime(3400, now + 0.02);

      const hissGain = ctx.createGain();
      hissGain.gain.setValueAtTime(0.0001, now + 0.02);
      hissGain.gain.linearRampToValueAtTime(0.065 * wScale, now + 0.045);
      hissGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

      hiss.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(this.masterGain);
      hiss.start(now + 0.02);
      hiss.stop(now + 0.21);
    }
  }

  /** Subtle quick servo twist-lock sound for wrists & chest reactor rotation */
  public playServoLock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);

    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.1);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);

    // Follow with a crisp light latch click
    window.setTimeout(() => {
      this.playMechanicalLock("light", false);
    }, 95);
  }

  /** Cinematic chest reactor & V-visor power-up harmonic surge */
  public playReactorIgnite(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Warm rising energy core sweep
    const core = ctx.createOscillator();
    const coreGain = ctx.createGain();
    core.type = "sine";
    core.frequency.setValueAtTime(110, now);
    core.frequency.exponentialRampToValueAtTime(440, now + 0.28);
    core.frequency.exponentialRampToValueAtTime(220, now + 0.85);

    coreGain.gain.setValueAtTime(0.0001, now);
    coreGain.gain.linearRampToValueAtTime(0.24, now + 0.18);
    coreGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

    core.connect(coreGain);
    coreGain.connect(this.masterGain);
    core.start(now);
    core.stop(now + 0.95);

    // Shimmering high harmonic lock chord (A4 + E5)
    [440, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + 0.8);

      gain.gain.setValueAtTime(0.0001, now + 0.16);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.1 : 0.075, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.88);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + 0.16);
      osc.stop(now + 0.92);
    });
  }
}

export const assemblyAudio = new AssemblyAudioEngine();
