// All music is synthesised live with the Web Audio API – no audio files,
// so there is nothing copyrighted in the project. ("Happy Birthday to You"
// is public domain.)

let ctx = null, master = null, musicBus = null, reverb = null, muted = false;

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
const M = { C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59, G2: 43, A2: 45, F2: 41, C2: 36 };

export function init() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);

  // simple generated reverb
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.6;
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  reverb.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  reverb.connect(wet).connect(master);

  musicBus = ctx.createGain();
  musicBus.connect(master);
  musicBus.connect(reverb);
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
  return muted;
}

// Music-box style bell
function bell(freq, when, dur = 1.4, vol = 0.22, dest = musicBus) {
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
  o1.type = "sine"; o1.frequency.value = freq;
  o2.type = "triangle"; o2.frequency.value = freq * 2.001;
  const g2 = ctx.createGain(); g2.gain.value = 0.18;
  o1.connect(g); o2.connect(g2).connect(g); g.connect(dest);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o1.start(when); o2.start(when); o1.stop(when + dur + 0.05); o2.stop(when + dur + 0.05);
}

// Soft pad chord
function pad(notes, when, dur, vol = 0.05, dest = musicBus) {
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; f.Q.value = 0.3;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + Math.min(1.2, dur * 0.35));
  g.gain.setValueAtTime(vol, when + dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.6);
  f.connect(g).connect(dest);
  for (const n of notes) for (const det of [-6, 6]) {
    const o = ctx.createOscillator();
    o.type = "sawtooth"; o.frequency.value = NOTE(n); o.detune.value = det;
    o.connect(f); o.start(when); o.stop(when + dur + 0.7);
  }
}

export function chime() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [M.C5, M.E5, M.G5, 84].forEach((n, i) => bell(NOTE(n), t + i * 0.08, 1.6, 0.14));
}

export function pop() {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(500, t);
  o.frequency.exponentialRampToValueAtTime(1100, t + 0.09);
  g.gain.setValueAtTime(0.2, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.2);
}

// Arrow release: a short filtered-noise swoosh
export function whoosh() {
  if (!ctx) return;
  const t = ctx.currentTime, len = 0.45;
  const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass"; f.Q.value = 1.2;
  f.frequency.setValueAtTime(600, t);
  f.frequency.exponentialRampToValueAtTime(3200, t + len);
  const g = ctx.createGain();
  g.gain.value = 0.5;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

// "Wah wah wah waaah" – the sad trombone for a No
export function sad() {
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.02;
  [[62, 0.32], [61, 0.32], [60, 0.32], [59, 1.1]].reduce((t, [n, d], i) => {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = NOTE(n - 12);
    if (i === 3) { // wobble on the last note
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 6; lg.gain.value = 5;
      lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + d);
    }
    f.type = "lowpass"; f.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.04);
    g.gain.setValueAtTime(0.16, t + d * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(f).connect(g).connect(master);
    o.start(t); o.stop(t + d + 0.05);
    return t + d;
  }, t0);
}

// Cartoon "boing" when the No button jumps away
export function boing() {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(180, t);
  o.frequency.exponentialRampToValueAtTime(620, t + 0.18);
  o.frequency.exponentialRampToValueAtTime(380, t + 0.32);
  g.gain.setValueAtTime(0.22, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.4);
}

// "Happy Birthday to You" (public domain), music box + pads
export function playBirthday() {
  if (!ctx) return 0;
  const b = 0.52; // seconds per beat
  const mel = [
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
    ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
  ];
  // [chord, beats] starting after the 1-beat pickup
  const C = ["C3", "E4", "G4"], G = ["G2", "D4", "F4"], F = ["F2", "F4", "A4"];
  const chords = [[C, 3], [G, 3], [G, 3], [C, 3], [C, 3], [F, 3], [C, 2], [G, 1], [C, 3]];
  const t0 = ctx.currentTime + 0.15;
  let t = t0;
  for (const [n, d] of mel) {
    bell(NOTE(M[n] + 12), t, Math.max(0.9, d * b * 1.8), 0.2);
    bell(NOTE(M[n]), t, Math.max(0.9, d * b * 1.6), 0.12);
    t += d * b;
  }
  let at = t0 + b;
  for (const [c, beats] of chords) {
    pad(c.map((x) => M[x]), at, beats * b, 0.035);
    bell(NOTE(M[c[0]]), at, 1.8, 0.12);
    at += beats * b;
  }
  return t - t0 + 1.5;
}

// Gentle romantic loop for the gallery and the card
let ambientTimer = null, ambientBus = null;
export function startAmbient() {
  if (!ctx || ambientTimer) return;
  ambientBus = ctx.createGain();
  ambientBus.gain.setValueAtTime(0.0001, ctx.currentTime);
  ambientBus.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 2.5);
  ambientBus.connect(master);
  ambientBus.connect(reverb);

  // Cmaj9 – Am9 – Fmaj7 – G6
  const prog = [
    { bass: M.C3 - 12, pad: [M.E4, M.G4, M.B4, M.D5], arp: [M.C5, M.E5, M.G5, M.B4, M.D5] },
    { bass: M.A2 - 12, pad: [M.C4, M.E4, M.G4, M.B4], arp: [M.A4, M.C5, M.E5, M.B4, M.G5] },
    { bass: M.F2 - 12, pad: [M.A3, M.C4, M.E4, M.G4], arp: [M.F5, M.A4, M.C5, M.E5, M.G5] },
    { bass: M.G2 - 12, pad: [M.B3, M.D4, M.E4, M.G4], arp: [M.G4, M.B4, M.D5, M.E5, M.G5] },
  ];
  const bar = 4.8, step = bar / 8;
  let next = ctx.currentTime + 0.2, i = 0;
  const schedule = () => {
    while (next < ctx.currentTime + 1.2) {
      const c = prog[i % prog.length];
      pad(c.pad, next, bar, 0.022, ambientBus);
      bell(NOTE(c.bass + 12), next, 3.5, 0.1, ambientBus);
      for (let s = 0; s < 8; s++) {
        if (s === 0 || Math.random() < 0.62) {
          const n = c.arp[(s + i) % c.arp.length];
          bell(NOTE(n), next + s * step + Math.random() * 0.02, 2.2, 0.05 + Math.random() * 0.04, ambientBus);
        }
      }
      next += bar; i++;
    }
  };
  schedule();
  ambientTimer = setInterval(schedule, 300);
}

export function stopAmbient() {
  if (!ambientTimer) return;
  clearInterval(ambientTimer); ambientTimer = null;
  const bus = ambientBus;
  bus.gain.cancelScheduledValues(ctx.currentTime);
  bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.5);
  setTimeout(() => bus.disconnect(), 4000);
}

// ── Microphone blow detection ────────────────────────────────────
export async function startMic() {
  init();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const src = ctx.createMediaStreamSource(stream);
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  an.smoothingTimeConstant = 0.3;
  src.connect(an); // analysed only, never played back

  const time = new Float32Array(an.fftSize);
  const freq = new Uint8Array(an.frequencyBinCount);
  const binHz = ctx.sampleRate / an.fftSize;
  const lowBins = Math.max(4, Math.round(500 / binHz));

  let floor = 0.01, calib = 0, calibSum = 0, smooth = 0;
  const startedAt = performance.now();

  return {
    // 0 = silence … 1 = strong blow
    strength() {
      an.getFloatTimeDomainData(time);
      let sum = 0;
      for (let i = 0; i < time.length; i++) sum += time[i] * time[i];
      const rms = Math.sqrt(sum / time.length);

      // learn the room's background noise during the first ~0.8 s
      if (performance.now() - startedAt < 800) { calibSum += rms; calib++; floor = calibSum / calib; return 0; }

      an.getByteFrequencyData(freq);
      let low = 0;
      for (let i = 1; i < lowBins; i++) low += freq[i];
      low /= lowBins - 1;

      const threshold = Math.max(0.025, floor * 3);
      let s = Math.min(1, Math.max(0, (rms - threshold) / 0.14));
      // wind noise is heavy in the low frequencies; plain talking is weaker there
      s *= low > 150 ? 1 : low > 110 ? 0.7 : 0.35;
      smooth = smooth * 0.55 + s * 0.45;
      return smooth;
    },
    stop() { stream.getTracks().forEach((t) => t.stop()); src.disconnect(); },
  };
}
