/* SPOT THE DIFFERENCE — the board: two pictures (stacked on a phone, side by side on a wide screen). Tap a
   difference in either picture and it is circled in both. A wrong tap shows a small ✗ and counts as a miss.
   A hint makes one difference pulse; "Find one" circles one for an ad. The pictures are drawn once into
   off-screen canvases (js/scenes.js); rings, misses and the win sparkle are drawn on top every frame. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Scenes;
  const cvA = document.getElementById("picA"), cvB = document.getElementById("picB"), cA = cvA.getContext("2d"), cB = cvB.getContext("2d");
  const on = {};
  let DPR = 1, PW = 360, SC = 0.9, theme = C.themes[0];
  let S = null, P = null, imgA = null, imgB = null;
  let anim = { rings: {}, misses: [], win: null, t: 0, shake: null }, paused = false;

  /* ---------- puzzle ---------- */
  function load(spec) { P = spec.mode === "daily" ? X.daily(spec.key) : spec.mode === "journey" ? X.journey(spec.n) : X.make(spec.size, spec.seed); resize(); }
  function start(spec) { load(spec); S = { spec, found: [], hinted: null, time: 0, hintsLeft: C.hints, hints: 0, reveals: 0, misses: 0, done: false }; fresh(); }
  function resume(saved) { load(saved.spec); S = Object.assign({ hinted: null, reveals: 0 }, saved, { done: false }); fresh(); }
  function fresh() { anim = { rings: {}, misses: [], win: null, t: 0, shake: null }; S.found.forEach(i => anim.rings[i] = { t: 9 }); paused = false; changed(); }
  function snapshot() { return { spec: S.spec, found: S.found.slice(), hinted: S.hinted, time: S.time, hintsLeft: S.hintsLeft, hints: S.hints, reveals: S.reveals, misses: S.misses }; }
  function changed() { on.change && on.change({ found: S.found.length, total: P.diffs.length, hintsLeft: S.hintsLeft, misses: S.misses, name: P.name }); }

  /* ---------- layout: draw each picture once into an off-screen canvas ---------- */
  function resize() {
    const wrap = cvA.parentElement, box = wrap.getBoundingClientRect(), gap = 10, ar = X.H / X.W;
    const wide = box.width > box.height * 1.05;
    PW = wide ? Math.min((box.width - gap) / 2, box.height / ar) : Math.min(box.width, (box.height - gap) / 2 / ar);
    PW = Math.floor(Math.max(160, Math.min(PW, 640)));
    wrap.classList.toggle("wide", wide);
    DPR = Math.min(3, window.devicePixelRatio || 1); SC = PW / X.W;
    for (const cv of [cvA, cvB]) { cv.width = PW * DPR; cv.height = Math.round(PW * ar) * DPR; cv.style.width = PW + "px"; cv.style.height = Math.round(PW * ar) + "px"; }
    if (P) { imgA = bake("A"); imgB = bake("B"); }
  }
  function bake(which) {
    const o = document.createElement("canvas"); o.width = cvA.width; o.height = cvA.height;
    X.draw(o.getContext("2d"), P, which, SC * DPR); return o;
  }
  addEventListener("resize", () => { if (P) resize(); });

  /* ---------- taps ---------- */
  function tap(x, y, which) {
    if (!S || S.done || paused) return;
    let best = -1, bd = 1e9;
    P.diffs.forEach((d, i) => { if (S.found.includes(i)) return; const dist = Math.hypot(d.x - x, d.y - y); if (dist <= d.r * 1.15 + 4 && dist < bd) { bd = dist; best = i; } });
    if (best >= 0) return find(best);
    if (P.diffs.some((d, i) => S.found.includes(i) && Math.hypot(d.x - x, d.y - y) <= d.r)) { Sound.play("tap"); return; }   // tapped one already found
    S.misses++; anim.misses.push({ x, y, which, t: 0 }); anim.shake = { which, t: 0 }; Sound.play("miss");
    if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
    changed();
    if (C.missLimit && S.misses >= C.missLimit) lose();
  }
  function find(i, revealed) {
    S.found.push(i); if (S.hinted === i) S.hinted = null; if (revealed) S.reveals++;
    anim.rings[i] = { t: 0 }; Sound.play("found", S.found.length);
    if (S.found.length === P.diffs.length) return win();
    changed();
  }
  function hint() {
    if (!S || S.done || paused) return null;
    if (S.hinted != null && !S.found.includes(S.hinted)) return { already: true };
    if (S.hintsLeft <= 0) return { empty: true };
    const i = P.diffs.findIndex((d, k) => !S.found.includes(k)); if (i < 0) return null;
    S.hintsLeft--; S.hints++; S.hinted = i; anim.hintT = 0; Sound.play("hint"); changed();
    return { i };
  }
  function reveal() {
    if (!S || S.done || paused) return false;
    const i = S.hinted != null && !S.found.includes(S.hinted) ? S.hinted : P.diffs.findIndex((d, k) => !S.found.includes(k));
    if (i < 0) return false; find(i, true); return true;
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function result() { return { spec: S.spec, time: Math.round(S.time), hints: S.hints, reveals: S.reveals, misses: S.misses, total: P.diffs.length, name: P.name, win: S.done }; }
  function win() { S.done = true; S.hinted = null; changed(); anim.win = { t: 0 }; setTimeout(() => Sound.play("win"), 250); setTimeout(() => on.win && on.win(result()), 1500); }
  function lose() { S.done = true; changed(); setTimeout(() => on.lose && on.lose(result()), 500); }
  function revive() { if (!S) return; S.done = false; S.misses = 0; changed(); }

  for (const [cv, which] of [[cvA, "A"], [cvB, "B"]]) cv.addEventListener("pointerdown", e => {
    Sound.unlock(); e.preventDefault();
    const b = cv.getBoundingClientRect(); tap((e.clientX - b.left) / SC, (e.clientY - b.top) / SC, which);
  });

  /* ---------- drawing ---------- */
  const easeBack = x => { const c = 2.2; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  function renderOne(c, img, which, dt) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    let sx = 0; if (anim.shake && anim.shake.which === which) sx = Math.sin(anim.shake.t * 60) * 5 * Math.max(0, 1 - anim.shake.t / 0.3) * DPR;
    if (paused) { c.fillStyle = theme.dark ? "#222b47" : "#e9e4f2"; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.fillStyle = theme.note; c.font = `800 ${Math.round(PW * 0.07 * DPR)}px system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Paused", c.canvas.width / 2, c.canvas.height / 2); return; }
    if (img) c.drawImage(img, sx, 0);
    c.setTransform(SC * DPR, 0, 0, SC * DPR, sx, 0);
    // found rings
    for (const i of S.found) {
      const d = P.diffs[i], r = anim.rings[i] || { t: 9 }, k = Math.min(1, r.t / 0.4), rr = d.r * (k < 1 ? easeBack(k) : 1) + 3;
      c.lineWidth = 4 / SC * 0.9; c.strokeStyle = "#ffffff"; c.beginPath(); c.arc(d.x, d.y, rr + 1.5, 0, 7); c.stroke();
      c.lineWidth = 3.2 / SC * 0.9; c.strokeStyle = theme.ring; c.beginPath(); c.arc(d.x, d.y, rr, 0, 7); c.stroke();
    }
    // hint: a pulsing dashed circle
    if (S.hinted != null && !S.found.includes(S.hinted)) {
      const d = P.diffs[S.hinted], p = 1 + 0.12 * Math.sin(anim.t * 6);
      c.setLineDash([8, 6]); c.lineWidth = 3 / SC * 0.9; c.strokeStyle = "#ffc83d"; c.beginPath(); c.arc(d.x, d.y, (d.r + 10) * p, 0, 7); c.stroke(); c.setLineDash([]);
    }
    // misses: a red ✗ that fades
    for (const m of anim.misses) {
      if (m.which !== which) continue; const a = Math.max(0, 1 - m.t / 0.8), r = 9;
      c.globalAlpha = a; c.strokeStyle = "#ff5468"; c.lineWidth = 4 / SC * 0.8; c.lineCap = "round";
      c.beginPath(); c.moveTo(m.x - r, m.y - r); c.lineTo(m.x + r, m.y + r); c.moveTo(m.x + r, m.y - r); c.lineTo(m.x - r, m.y + r); c.stroke(); c.globalAlpha = 1;
    }
    // win: sparkles around every ring
    if (anim.win) { const w = anim.win; P.diffs.forEach((d, i) => { const k = (w.t - i * 0.08) / 0.7; if (k <= 0 || k >= 1) return; for (let s = 0; s < 8; s++) { const a = s / 8 * 6.283 + i, rr = d.r + 6 + k * 24; c.globalAlpha = 1 - k; c.fillStyle = ["#ffc83d", "#ff7a45", "#2fbf71", "#3d8bff"][s % 4]; c.beginPath(); c.arc(d.x + Math.cos(a) * rr, d.y + Math.sin(a) * rr, 3.2, 0, 7); c.fill(); } }); c.globalAlpha = 1; }
  }
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S) return;
    if (!S.done && !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden) S.time += dt;
    anim.t += dt; for (const k in anim.rings) anim.rings[k].t += dt;
    anim.misses.forEach(m => m.t += dt); anim.misses = anim.misses.filter(m => m.t < 0.8);
    if (anim.shake) { anim.shake.t += dt; if (anim.shake.t > 0.3) anim.shake = null; }
    if (anim.win) anim.win.t += dt;
    try { renderOne(cA, imgA, "A", dt); renderOne(cB, imgB, "B", dt); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);

  return {
    on, start, resume, tap, hint, reveal, addHints, revive, resize, snapshot,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    ping() { if (S) changed(); },
    get state() { return S; }, get puzzle() { return P; }, get paused() { return paused; },
    // screen position of a difference in picture A or B (for tests)
    diffXY(i, which = "B") { const d = P.diffs[i], b = (which === "A" ? cvA : cvB).getBoundingClientRect(); return [b.left + d.x * SC, b.top + d.y * SC]; }
  };
})();
