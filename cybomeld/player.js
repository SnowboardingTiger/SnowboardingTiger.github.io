/* Plays Lose Control and lets the lattice hear it. The song loads when somebody presses play, never before. */

/** button: gets the words Play and Pause. onchange: called when the song starts, stops or moves on. */
export function makePlayer(src, button, { title = "Lose Control", onchange = () => {} } = {}) {
  const song = new Audio(); song.preload = "none"; song.loop = false; let ctx = null, ears, low, bells, wet, wanted = false; const t0 = performance.now() / 1000, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const label = () => { const on = !song.paused; if (button) { button.textContent = wanted && song.readyState < 3 && on ? "Loading…" : on ? "Pause" : "Play"; button.setAttribute("aria-label", `${on ? "Pause" : "Play"} ${title} by Cybomeld`); } onchange(api); };
  function wake() { // sound may only start after a press
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination);
    ears = ctx.createAnalyser(); ears.fftSize = 1024; ears.smoothingTimeConstant = 0.55; low = new Uint8Array(ears.frequencyBinCount); ctx.createMediaElementSource(song).connect(ears); ears.connect(out);
    bells = ctx.createGain(); bells.gain.value = 0.55; const press = ctx.createDynamicsCompressor(); press.threshold.value = -20; press.ratio.value = 5; bells.connect(press).connect(ctx.destination);
    const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let v = 0; for (let i = 0; i < len; i++) { v += (Math.random() * 2 - 1 - v) * 0.2; d[i] = v * (1 - i / len) ** 3.2; } } wet = ctx.createConvolver(); wet.buffer = ir; const g = ctx.createGain(); g.gain.value = 0.9; wet.connect(g).connect(bells);
  }
  const api = {
    song, bpm: 175,
    /** Seconds into the song. While it is silent the beat goes on by itself, at half speed. */
    get time() { return song.paused || !song.currentTime ? (reduce ? 0 : (performance.now() / 1000 - t0) * 0.5) : song.currentTime - Math.min(0.12, ctx?.outputLatency || 0); },
    get playing() { return !song.paused; },
    toggle() { if (!song.src) song.src = src; if (!ctx) wake(); ctx.resume(); if (song.paused) { wanted = true; song.play().catch(() => { wanted = false; label(); }); } else { wanted = false; song.pause(); } label(); },
    seek(s) { if (!song.src) { song.src = src; song.preload = "metadata"; song.load(); } const go = () => { song.currentTime = Math.min(s, (song.duration || 1e9) - 0.2); onchange(api); }; if (song.readyState > 0) go(); else song.addEventListener("loadedmetadata", go, { once: true }); },
    /** How loud the bass and the bright sounds are right now, 0 to 1. Nothing while it is paused. */
    listen() { if (!ctx || song.paused) return null; ears.getByteFrequencyData(low); const mean = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += low[i]; return s / (b - a) / 255; }; return { low: mean(1, 4), high: mean(40, 170) }; },
    /** A soft bell in key. Silent until the visitor has started some sound, or taps. */
    bell(f, delay = 0, vel = 0.15, pan = 0) {
      if (!ctx) { if (vel < 0.2) return; wake(); } ctx.resume(); const at = ctx.currentTime + 0.004 + delay, g = ctx.createGain(), lp = ctx.createBiquadFilter(), pn = ctx.createStereoPanner(); lp.type = "lowpass"; lp.frequency.setValueAtTime(Math.min(5200, f * 5 + 500), at); lp.frequency.exponentialRampToValueAtTime(f * 1.6 + 120, at + 0.8); pn.pan.value = Math.min(0.8, Math.max(-0.8, pan));
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vel, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.5);
      for (const [type, m, a] of [["triangle", 1, 1], ["sine", 2.001, 0.32], ["sine", 0.5, 0.35]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = type; o.frequency.value = f * m; q.gain.value = a; o.connect(q).connect(lp); o.start(at); o.stop(at + 1.6); }
      lp.connect(g).connect(pn); pn.connect(bells); pn.connect(wet);
    },
  };
  for (const e of ["play", "pause", "playing", "waiting", "ended", "timeupdate", "loadedmetadata"]) song.addEventListener(e, label); button?.addEventListener("click", api.toggle); label();
  addEventListener("pagehide", () => song.pause());
  if ("mediaSession" in navigator) song.addEventListener("play", () => (navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "Cybomeld" }))); // what a phone shows on its lock screen
  return api;
}
