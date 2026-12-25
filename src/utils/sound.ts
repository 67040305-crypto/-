// Pure Web Audio API synthesized sound effects — zero external files required.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(value: boolean): void {
    this.enabled = value;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.12,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.playTone(520, 0.07, 'triangle', 0.08, 0, 380);
  }

  public coin(): void {
    this.playTone(988, 0.09, 'sine', 0.1, 0);
    this.playTone(1319, 0.2, 'sine', 0.11, 0.065);
  }

  public correct(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 0.24, 'triangle', 0.14, 0.14);
  }

  public wrong(): void {
    this.playTone(260, 0.16, 'sawtooth', 0.06, 0, 210);
    this.playTone(195, 0.22, 'sawtooth', 0.055, 0.1, 150);
  }

  public hint(): void {
    this.playTone(660, 0.12, 'sine', 0.08, 0);
    this.playTone(880, 0.16, 'sine', 0.08, 0.08);
    this.playTone(1109, 0.22, 'sine', 0.07, 0.15);
  }

  public keyUnlock(): void {
    this.playTone(440, 0.1, 'triangle', 0.11, 0);
    this.playTone(659, 0.12, 'triangle', 0.11, 0.09);
    this.playTone(1174, 0.3, 'sine', 0.12, 0.18);
  }

  public stageClear(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.42 : 0.16, 'triangle', 0.13, idx * 0.09);
    });
  }

  public chestOpen(): void {
    // Rich golden victory chord sequence
    const seq: Array<[number, number, number]> = [
      [392.0, 0.16, 0],
      [523.25, 0.16, 0.11],
      [659.25, 0.16, 0.22],
      [783.99, 0.24, 0.33],
      [523.25, 0.7, 0.48],
      [659.25, 0.7, 0.48],
      [783.99, 0.7, 0.48],
      [1046.5, 0.85, 0.52],
    ];
    seq.forEach(([freq, dur, delay]) => {
      this.playTone(freq, dur, delay >= 0.48 ? 'triangle' : 'sine', 0.11, delay);
    });
  }
}

export const soundEngine = new SoundEngine();
