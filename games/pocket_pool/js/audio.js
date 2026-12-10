/* POCKET POOL — sound made in code (WebAudio): the tock of the cue (louder for harder shots), the click of ball on
   ball (by how hard they meet), the thud of a cushion, a ball dropping and rolling down a pocket, a buzz for a
   foul, bells on a clear, and a laid-back lounge loop. */
window.Sound = (() => {
  const P = window.GAME_CONFIG.storagePrefix;
  let a, out, mus, loopId = null, step = 0, sfx = true, music = true;
  try { sfx = localStorage.getItem(P + "sfx") !== "0"; music = localStorage.getItem(P + "music") !== "0"; } catch (e) {}
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  function up() {
    if (a) { if (a.state === "suspended") a.resume(); return true; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    a = new A(); out = a.createGain(); out.gain.value = 0.5; out.connect(a.destination);
    mus = a.createGain(); mus.gain.value = music ? 0.12 : 0; mus.connect(out); return true;
  }
  function tone(type, f0, f1, len, v, at = 0, dest) {
    const s = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + len);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    o.connect(g); g.connect(dest || out); o.start(s); o.stop(s + len + 0.03);
  }
  function noise(len, v, f, at = 0, type = "lowpass", q = 0.7) {
    const s = a.currentTime + at, c = Math.max(1, Math.floor(a.sampleRate * len)), b = a.createBuffer(1, c, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < c; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / c) ** 2;
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); src.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v;
    src.connect(fl); fl.connect(g); g.connect(out); src.start(s);
  }
  const bell = (n, v, at = 0, dest) => { tone("sine", hz(n), hz(n), 0.5, v, at, dest); tone("sine", hz(n + 19), hz(n + 19), 0.18, v * 0.25, at, dest); };
  const last = {}; const gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  const fx = {
    tap() { tone("sine", 700, 520, 0.05, 0.05); },
    select() { tone("sine", 900, 880, 0.03, 0.025); },
    cue(p = 0.5) { tone("triangle", 380, 240, 0.06, 0.05 + p * 0.1); noise(0.03, 0.06 + p * 0.08, 2200, 0, "bandpass", 1.5); },
    click(v = 0.5) { tone("sine", 2600 + v * 900, 1900, 0.025, 0.03 + v * 0.14); noise(0.015, 0.03 + v * 0.1, 5200, 0, "bandpass", 2); },
    cush(v = 0.5) { tone("sine", 140, 90, 0.08, 0.04 + v * 0.08); noise(0.05, 0.03 + v * 0.05, 500, 0, "lowpass"); },
    pot() { tone("sine", 220, 120, 0.12, 0.12); for (let i = 0; i < 5; i++) tone("sine", 300 - i * 30, 200 - i * 20, 0.06, 0.05 * (1 - i / 6), 0.08 + i * 0.07); bell(84, 0.04, 0.1); },
    scratch() { tone("sine", 200, 110, 0.15, 0.1); tone("square", 180, 160, 0.18, 0.03, 0.15); },
    foul() { tone("square", 196, 180, 0.16, 0.04); tone("square", 165, 150, 0.2, 0.035, 0.1); },
    hint() { bell(84, 0.07); bell(91, 0.05, 0.08); },
    coin() { bell(88, 0.08); bell(95, 0.08, 0.07); },
    buy() { [0, 7, 12].forEach((m, i) => bell(79 + m, 0.09, i * 0.06)); },
    win() { [0, 4, 7, 12, 16, 19, 24].forEach((m, i) => bell(67 + m, 0.11, i * 0.09)); },
    lose() { [7, 4, 0, -5].forEach((m, i) => tone("triangle", hz(62 + m), hz(62 + m) * 0.98, 0.32, 0.1, i * 0.17)); }
  };
  const PROG = [[62, 65, 69, 72], [67, 71, 74, 77], [60, 64, 67, 71], [57, 60, 64, 67]];
  const MEL = [74, null, null, 77, null, 76, null, 74, 72, null, null, null, 69, null, 71, null, 72, null, null, 76, null, 74, null, 72, 71, null, null, null, null, null, null, null];
  function tick() {
    if (!a || !music) return;
    const k = step % 32;
    if (k % 8 === 0) PROG[(step / 8 | 0) % 4].forEach((n, i) => tone("sine", hz(n - 12), hz(n - 12), 1.8, 0.06, i * 0.02, mus));
    if (k % 4 === 0) tone("sine", hz(36 + [0, 5, 7, 5][(step / 8 | 0) % 4]), 40, 0.18, 0.12, 0, mus);
    const n = MEL[k]; if (n && (step / 32 | 0) % 2 === 1) bell(n, 0.12, 0, mus);
    step++;
  }
  return {
    unlock() { if (up() && music && !loopId) loopId = setInterval(tick, 260); },
    play(k, arg) { if (!sfx || !a || !fx[k]) return; try { fx[k](arg); } catch (e) {} },
    get sfx() { return sfx; }, get music() { return music; },
    setSfx(v) { sfx = v; try { localStorage.setItem(P + "sfx", v ? "1" : "0"); } catch (e) {} },
    setMusic(v) { music = v; try { localStorage.setItem(P + "music", v ? "1" : "0"); } catch (e) {} if (mus) mus.gain.value = v ? 0.12 : 0; if (v) this.unlock(); }
  };
})();
