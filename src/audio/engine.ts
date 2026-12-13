/**
 * Synthesised sound design for the prototype. Everything is generated with the
 * Web Audio API — no copyrighted material. The "final song" is a clearly
 * labelled placeholder score; the licensed track is dropped in later.
 */

export interface Volumes {
  master: number;
  music: number;
  sfx: number;
  ambient: number;
  muted: boolean;
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// D minor / F major colour — warm, a little unresolved
const PENTA = [62, 65, 67, 69, 72, 74, 77, 79, 81];

class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private ambBus!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private analyser!: AnalyserNode;
  private buf = new Uint8Array(256);
  private vols: Volumes = { master: 0.8, music: 0.8, sfx: 0.8, ambient: 0.7, muted: false };
  private ambientNodes: { stop: () => void } | null = null;
  private ambTimer: number | null = null;
  private ambFilter: BiquadFilterNode | null = null;
  private enabled = true;
  private noiseBuf: AudioBuffer | null = null;

  /** Must be called from a user gesture. */
  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.master.connect(this.analyser);
    this.analyser.connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.ambBus = ctx.createGain();
    [this.musicBus, this.sfxBus, this.ambBus].forEach((b) => b.connect(this.master));
    // reverb
    this.reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 3.2;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.reverb.buffer = ir;
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.38;
    this.reverbSend.connect(this.reverb);
    this.reverb.connect(this.master);
    // noise
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    this.applyVolumes();
    if (ctx.state === "suspended") void ctx.resume();
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    this.applyVolumes();
  }

  setVolumes(v: Volumes) {
    this.vols = v;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const m = this.vols.muted || !this.enabled ? 0 : this.vols.master;
    this.master.gain.setTargetAtTime(m, t, 0.08);
    this.musicBus.gain.setTargetAtTime(this.vols.music, t, 0.08);
    this.sfxBus.gain.setTargetAtTime(this.vols.sfx, t, 0.08);
    this.ambBus.gain.setTargetAtTime(this.vols.ambient, t, 0.08);
  }

  get ready() {
    return !!this.ctx && this.enabled;
  }

  /** 0..1 live loudness for sound-reactive visuals */
  level(): number {
    if (!this.ctx) return 0;
    this.analyser.getByteTimeDomainData(this.buf);
    let s = 0;
    for (let i = 0; i < this.buf.length; i++) {
      const v = (this.buf[i] - 128) / 128;
      s += v * v;
    }
    return Math.min(1, Math.sqrt(s / this.buf.length) * 5);
  }

  // ---------- building blocks ----------
  private pluck(freq: number, when: number, dur: number, gain: number, bus: GainNode, wet = 0.6, type: OscillatorType = "triangle") {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o2.type = "sine";
    o.frequency.value = freq;
    o2.frequency.value = freq * 2.0;
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(bus);
    const w = ctx.createGain();
    w.gain.value = wet;
    g.connect(w).connect(this.reverbSend);
    o.start(when);
    o2.start(when);
    o.stop(when + dur + 0.1);
    o2.stop(when + dur + 0.1);
  }

  private pad(freq: number, when: number, dur: number, gain: number, bus: GainNode, attack = 2, detune = 6) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1100;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gain, when + attack);
    g.gain.linearRampToValueAtTime(0.0001, when + dur);
    [-detune, detune].forEach((d) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = d;
      o.connect(f);
      o.start(when);
      o.stop(when + dur + 0.2);
    });
    f.connect(g);
    g.connect(bus);
    const w = ctx.createGain();
    w.gain.value = 0.5;
    g.connect(w).connect(this.reverbSend);
  }

  private noise(when: number, dur: number, gain: number, freq: number, q = 1, type: BiquadFilterType = "bandpass", bus?: GainNode) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f).connect(g).connect(bus ?? this.sfxBus);
    s.start(when);
    s.stop(when + dur + 0.1);
  }

  // ---------- ambience ----------
  startAmbient(mood: "dark" | "warm" | "bright" = "dark") {
    if (!this.ready || this.ambientNodes) {
      this.setMood(mood);
      return;
    }
    const ctx = this.ctx!;
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 420;
    filt.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 5);
    filt.connect(g).connect(this.ambBus);
    const wet = ctx.createGain();
    wet.gain.value = 0.6;
    g.connect(wet).connect(this.reverbSend);
    const oscs: OscillatorNode[] = [];
    [38, 45, 50, 53, 57, 62].forEach((n, i) => {
      [-7, 7].forEach((d) => {
        const o = ctx.createOscillator();
        o.type = i < 2 ? "sine" : "sawtooth";
        o.frequency.value = midi(n);
        o.detune.value = d;
        const og = ctx.createGain();
        og.gain.value = i < 2 ? 0.5 : 0.12;
        o.connect(og).connect(filt);
        o.start();
        oscs.push(o);
      });
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lg = ctx.createGain();
    lg.gain.value = 160;
    lfo.connect(lg).connect(filt.frequency);
    lfo.start();
    // room tone
    const ns = ctx.createBufferSource();
    ns.buffer = this.noiseBuf;
    ns.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = "lowpass";
    nf.frequency.value = 260;
    const ng = ctx.createGain();
    ng.gain.value = 0.05;
    ns.connect(nf).connect(ng).connect(this.ambBus);
    ns.start();
    this.ambFilter = filt;
    this.ambientNodes = {
      stop: () => {
        const t = ctx.currentTime;
        g.gain.cancelScheduledValues(t);
        g.gain.setTargetAtTime(0.0001, t, 0.6);
        window.setTimeout(() => {
          oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } });
          try { lfo.stop(); ns.stop(); } catch { /* noop */ }
        }, 3000);
      },
    };
    this.setMood(mood);
    const sparkle = () => {
      if (this.ctx && this.enabled && this.ambientNodes) {
        const n = PENTA[Math.floor(Math.random() * PENTA.length)];
        this.pluck(midi(n + (Math.random() > 0.7 ? 12 : 0)), this.ctx.currentTime + 0.05, 3.2, 0.05, this.ambBus, 1.2, "sine");
      }
      this.ambTimer = window.setTimeout(sparkle, 3500 + Math.random() * 6000);
    };
    this.ambTimer = window.setTimeout(sparkle, 2500);
  }

  setMood(mood: "dark" | "warm" | "bright") {
    if (!this.ctx || !this.ambFilter) return;
    const f = mood === "dark" ? 380 : mood === "warm" ? 640 : 980;
    this.ambFilter.frequency.setTargetAtTime(f, this.ctx.currentTime, 1.5);
  }

  stopAmbient() {
    this.ambientNodes?.stop();
    this.ambientNodes = null;
    if (this.ambTimer) window.clearTimeout(this.ambTimer);
    this.ambTimer = null;
  }

  // ---------- one shots ----------
  tick() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.pluck(1400, t, 0.12, 0.05, this.sfxBus, 0.2, "sine");
  }

  chime(i: number) {
    if (!this.ready) return;
    const n = PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length] + 12;
    this.pluck(midi(n), this.ctx!.currentTime, 3.4, 0.16, this.sfxBus, 1.1, "sine");
  }

  bell() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    [1, 2.01, 2.76, 4.07, 5.4].forEach((m, i) => {
      for (let k = 0; k < 6; k++) this.pluck(880 * m * 0.5, t + k * 0.17, 1.4 / (i + 1) + 0.3, 0.1 / (i + 1.4), this.sfxBus, 0.3, "sine");
    });
  }

  door() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.noise(t, 0.5, 0.18, 220, 0.8, "lowpass");
    this.noise(t + 0.45, 0.8, 0.07, 3200, 0.7, "highpass");
    this.pluck(90, t + 0.02, 0.4, 0.22, this.sfxBus, 0.1, "sine");
  }

  whoosh() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.noise(t, 1.1, 0.12, 900, 0.6, "bandpass");
  }

  heartbeat(count = 4, gap = 0.82) {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    for (let i = 0; i < count; i++) {
      this.pluck(52, t + i * gap, 0.35, 0.42, this.sfxBus, 0.1, "sine");
      this.pluck(46, t + i * gap + 0.19, 0.3, 0.3, this.sfxBus, 0.1, "sine");
    }
  }

  giggle() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    [0, 2, 0, 3, 1, 4, 2].forEach((s, i) => {
      this.pluck(midi(81 + s * 2), t + i * 0.09, 0.14, 0.06, this.sfxBus, 0.25, "sine");
    });
  }

  chirp() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.pluck(midi(84), t, 0.16, 0.07, this.sfxBus, 0.3, "sine");
    this.pluck(midi(88), t + 0.09, 0.2, 0.07, this.sfxBus, 0.3, "sine");
  }

  shutter() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    this.noise(t, 0.06, 0.2, 2600, 1.2, "highpass");
    this.noise(t + 0.09, 0.08, 0.15, 1800, 1.2, "highpass");
  }

  // ---------- long cues ----------
  /** Chords + arpeggio; returns stopper. */
  private progression(opts: {
    chords: number[][];
    bar: number;
    bars: number;
    arp?: boolean;
    arpStep?: number;
    gain?: number;
    melody?: number[];
    swell?: boolean;
  }) {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + 0.1;
    const { chords, bar, bars } = opts;
    const gain = opts.gain ?? 0.07;
    for (let b = 0; b < bars; b++) {
      const ch = chords[b % chords.length];
      const when = t0 + b * bar;
      const lvl = opts.swell ? 0.45 + 0.55 * (b / Math.max(1, bars - 1)) : 1;
      ch.forEach((n) => this.pad(midi(n), when, bar * 1.25, gain * lvl, this.musicBus, bar * 0.45));
      this.pad(midi(ch[0] - 12), when, bar * 1.2, gain * 1.4 * lvl, this.musicBus, bar * 0.3, 3);
      if (opts.arp) {
        const step = opts.arpStep ?? bar / 8;
        const count = Math.floor(bar / step);
        for (let i = 0; i < count; i++) {
          const n = ch[i % ch.length] + 12 + (i % 7 === 0 ? 12 : 0);
          this.pluck(midi(n), when + i * step, 1.6, 0.075 * lvl + 0.02, this.musicBus, 0.8);
        }
      }
      if (opts.melody && b >= 1) {
        const m = opts.melody[(b - 1) % opts.melody.length];
        this.pluck(midi(m), when + bar * 0.02, 2.8, 0.13, this.musicBus, 1.0, "sine");
        this.pluck(midi(m + 2 > 90 ? m : m), when + bar * 0.5, 2.2, 0.1, this.musicBus, 1.0, "sine");
      }
    }
    return () => {
      const t = ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(t);
      this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, t);
      this.musicBus.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      window.setTimeout(() => this.applyVolumes(), 1600);
    };
  }

  /** ~36s music-driven reveal. Dm – Bb – F – C progression that blooms. */
  reveal(): () => void {
    if (!this.ready) return () => {};
    return this.progression({
      chords: [[50, 57, 62, 65], [46, 58, 62, 65], [53, 60, 65, 69], [48, 60, 64, 67]],
      bar: 4.5,
      bars: 8,
      arp: true,
      arpStep: 0.5625,
      gain: 0.05,
      swell: true,
      melody: [81, 79, 77, 74, 81, 84, 81],
    });
  }

  /** Placeholder for the licensed final song. */
  placeholderSong(): () => void {
    if (!this.ready) return () => {};
    return this.progression({
      chords: [[50, 57, 62, 65], [46, 57, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64]],
      bar: 5,
      bars: 16,
      arp: true,
      arpStep: 0.625,
      gain: 0.045,
      melody: [81, 77, 79, 74, 77, 72, 74, 69],
    });
  }

  private fireNodes: { stop: () => void } | null = null;
  fire(on: boolean) {
    if (!this.ready) return;
    const ctx = this.ctx!;
    if (!on) {
      this.fireNodes?.stop();
      this.fireNodes = null;
      return;
    }
    if (this.fireNodes) return;
    const ns = ctx.createBufferSource();
    ns.buffer = this.noiseBuf;
    ns.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 520;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 4);
    ns.connect(lp).connect(g).connect(this.sfxBus);
    ns.start();
    const timer = window.setInterval(() => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.noise(t, 0.04 + Math.random() * 0.05, 0.12 + Math.random() * 0.12, 1800 + Math.random() * 3000, 2, "bandpass");
    }, 120);
    this.fireNodes = {
      stop: () => {
        window.clearInterval(timer);
        g.gain.setTargetAtTime(0.0001, ctx.currentTime, 1.2);
        window.setTimeout(() => { try { ns.stop(); } catch { /* noop */ } }, 6000);
      },
    };
  }

  fadeMusic(toZero = true, seconds = 2) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setTargetAtTime(toZero ? 0.0001 : this.vols.music, t, seconds / 3);
  }
}

export const audio = new AudioEngine();
