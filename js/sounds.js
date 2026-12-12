// Focus sounds and alarms, synthesised with the Web Audio API (no audio files: original, offline).

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// ---------------------------------------------------------------- noise buffers
const bufCache = {};
function noiseBuffer(kind) {
  if (bufCache[kind]) return bufCache[kind];
  const c = ac();
  const len = c.sampleRate * 6;
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") d[i] = w * 0.35;
      else if (kind === "pink") {
        // Paul Kellet's pink-noise filter
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09;
        b6 = w * 0.115926;
      } else { // brown
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.2;
      }
    }
    // crossfade the loop seam
    const f = Math.floor(c.sampleRate * 0.05);
    for (let i = 0; i < f; i++) { const t = i / f; d[i] = d[i] * t + d[len - f + i] * (1 - t); }
  }
  return (bufCache[kind] = buf);
}

// ---------------------------------------------------------------- focus sounds
export const FOCUS_SOUNDS = [
  ["none", "None"],
  ["tick-slow", "Ticking (slow)"],
  ["tick-fast", "Ticking (fast)"],
  ["white", "White noise"],
  ["pink", "Pink noise"],
  ["brown", "Brown noise"],
  ["rain", "Rain"],
  ["waves", "Ocean waves"],
  ["cafe", "Low hum (fan)"],
];

let current = null; // {stop(), setVolume(v)}

export function stopFocusSound() {
  if (current) { current.stop(); current = null; }
}

export function playFocusSound(kind, volume = 0.5) {
  stopFocusSound();
  if (!kind || kind === "none") return;
  const c = ac();
  const out = c.createGain();
  out.gain.value = 0;
  out.connect(c.destination);
  out.gain.linearRampToValueAtTime(volume, c.currentTime + 1.2); // fade in
  const nodes = [];
  let timer = null;

  const loopNoise = (k) => { const s = c.createBufferSource(); s.buffer = noiseBuffer(k); s.loop = true; nodes.push(s); return s; };

  if (kind === "white" || kind === "pink" || kind === "brown") {
    const s = loopNoise(kind);
    s.connect(out);
    s.start();
  } else if (kind === "rain") {
    const s = loopNoise("pink");
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 400;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6000;
    s.connect(hp).connect(lp).connect(out);
    s.start();
    // occasional soft drops
    const drop = () => {
      const t = c.currentTime;
      const o = c.createOscillator(); const g = c.createGain();
      o.frequency.setValueAtTime(1200 + Math.random() * 1800, t);
      o.frequency.exponentialRampToValueAtTime(300, t + 0.05);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.08);
    };
    timer = setInterval(() => { for (let i = 0; i < 3; i++) if (Math.random() < 0.5) setTimeout(drop, Math.random() * 250); }, 250);
  } else if (kind === "waves") {
    const s = loopNoise("brown");
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    const swell = c.createGain(); swell.gain.value = 0.55;
    const lfo = c.createOscillator(); lfo.frequency.value = 1 / 9; // a wave every ~9 s
    const lfoAmt = c.createGain(); lfoAmt.gain.value = 0.45;
    lfo.connect(lfoAmt).connect(swell.gain);
    s.connect(lp).connect(swell).connect(out);
    s.start(); lfo.start(); nodes.push(lfo);
  } else if (kind === "cafe") {
    const s = loopNoise("brown");
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 350;
    const hum = c.createOscillator(); hum.frequency.value = 110; const hg = c.createGain(); hg.gain.value = 0.02;
    s.connect(lp).connect(out); hum.connect(hg).connect(out);
    s.start(); hum.start(); nodes.push(hum);
  } else if (kind === "tick-slow" || kind === "tick-fast") {
    const period = kind === "tick-fast" ? 0.5 : 1.0;
    let next = c.currentTime + 0.1, tock = false;
    const click = (t, hi) => {
      const o = c.createOscillator(); const g = c.createGain(); const bp = c.createBiquadFilter();
      o.type = "square"; o.frequency.value = hi ? 2200 : 1700;
      bp.type = "bandpass"; bp.frequency.value = hi ? 3000 : 2400; bp.Q.value = 6;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(bp).connect(g).connect(out); o.start(t); o.stop(t + 0.04);
    };
    // look-ahead scheduler keeps the rhythm steady
    timer = setInterval(() => { while (next < c.currentTime + 0.3) { click(next, tock = !tock); next += period; } }, 100);
  }

  current = {
    stop() {
      clearInterval(timer);
      const t = c.currentTime;
      out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 0.4);
      setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch {} }); out.disconnect(); }, 500);
    },
    setVolume(v) { out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(v, c.currentTime, 0.1); },
  };
}
export function setFocusVolume(v) { current?.setVolume(v); }

// ---------------------------------------------------------------- alarms
export const ALARMS = [
  ["bell", "Bell"],
  ["chime", "Soft chime"],
  ["digital", "Digital beep"],
  ["kitchen", "Kitchen timer"],
  ["none", "None"],
];

function tone(c, dest, { f, t, dur, type = "sine", vol = 0.4 }) {
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
}

/** Play an alarm `repeat` times. Returns the total length in seconds. */
export function playAlarm(kind = "bell", volume = 0.6, repeat = 1) {
  if (kind === "none") return 0;
  const c = ac();
  const out = c.createGain(); out.gain.value = volume; out.connect(c.destination);
  let t = c.currentTime + 0.05;
  const one = {
    bell: () => { [523.25, 1046.5, 1567.98, 2093].forEach((f, i) => tone(c, out, { f, t, dur: 2.2 - i * 0.4, vol: 0.35 / (i + 1) })); return 2.2; },
    chime: () => { [659.25, 783.99, 1046.5].forEach((f, i) => tone(c, out, { f, t: t + i * 0.22, dur: 1.4, vol: 0.3 })); return 1.9; },
    digital: () => { for (let i = 0; i < 4; i++) tone(c, out, { f: 2000, t: t + i * 0.18, dur: 0.1, type: "square", vol: 0.12 }); return 0.9; },
    kitchen: () => { for (let i = 0; i < 14; i++) tone(c, out, { f: i % 2 ? 2900 : 3300, t: t + i * 0.07, dur: 0.06, type: "triangle", vol: 0.2 }); return 1.2; },
  }[kind] || (() => 0);
  let total = 0;
  for (let r = 0; r < Math.max(1, repeat); r++) { const d = one(); t += d + 0.25; total += d + 0.25; }
  setTimeout(() => out.disconnect(), (total + 1) * 1000);
  return total;
}

/** Must be called from a click once, so later timer-triggered sounds are allowed to play. */
export function unlockAudio() { try { ac(); } catch {} }
