/* WORD BUILDER — the board. A picture card at the top (tap it to hear the word), a row of empty slots, one per
   sound, and letter tiles below (the word's own, plus a spare or two in later levels). Tap a tile to hear its
   sound; drag it to a slot. A right tile clicks in; a wrong one slides back and the voice says its sound. After
   two misses a slot shows the letter it needs, and after a quiet spell the voice sounds the word out and the
   next tile wiggles. When the word is built the tiles light up one by one as the voice blends it: "c… a… t…
   cat!". A play is GAME_CONFIG.wordsPerGame words; fewer misses give more stars. */
window.Game = (() => {
  const C = window.GAME_CONFIG, Wd = window.Words, PIC = window.Pictures, PH = window.Phrases;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 560, DPR = 1, fx = [], drag = null, T = 0, idle = 0, deco = [], lay = null;
  let c = ctx;
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const INK = "#2a2440";

  /* ---------- a play ---------- */
  function start(sp) {
    const L = Wd.level(sp); R = Wd.rng(Wd.seedOf(sp));
    S = { spec: sp, L, words: Wd.game(L, R), wi: 0, mistakes: 0, time: 0, done: false, w: null, built: 0 };
    paused = false; fx = []; drag = null;
    resize(); newWord();
  }
  function newWord() {
    const x = S.words[S.wi];
    const w = { word: x.word, slots: x.tiles.map(t => ({ t, tile: null, miss: 0, glow: 0 })), tiles: x.deck.map((t, i) => ({ t, state: "home", wig: 0, appear: 0.25 + i * 0.07, sc: 0 })), over: false, lit: -1, pop: 0, bounce: 0 };
    S.w = w; T = 0; idle = 0;
    layout(); w.tiles.forEach(t => { t.x = t.hx; t.y = t.hy; });
    Sound.play("pop");
    setTimeout(() => S && S.w === w && !paused && sayWord(), 300);
    changed();
  }
  const sayWord = () => { Voice.stop(); Sound.say([PH.word(S.w.word)]); };
  function changed() { on.change && on.change({ word: S.wi + 1, words: S.words.length }); }

  /* ---------- layout ---------- */
  function layout() {
    const w = S && S.w; if (!w) return;
    const n = w.slots.length, m = w.tiles.length, wide = W > H * 1.15;
    const cardH = Math.min(H * (wide ? 0.4 : 0.34), W * 0.62), cardW = Math.min(W * 0.8, cardH * 1.25);
    const card = { x: (W - cardW) / 2, y: H * 0.03, w: cardW, h: cardH };
    const s = Math.min(W * 0.9 / n * 0.84, H * 0.15, 118), gap = s * 0.16;
    const slotY = card.y + card.h + H * 0.05 + s / 2;
    w.slots.forEach((sl, i) => Object.assign(sl, { x: W / 2 + (i - (n - 1) / 2) * (s + gap), y: slotY, s }));
    // tiles: one row if they fit, else two
    const ts = Math.min(s * 0.96, W * 0.94 / Math.min(m, 6) * 0.84), perRow = Math.max(1, Math.floor(W * 0.94 / (ts * 1.16))), rows = Math.ceil(m / perRow);
    const trayY = slotY + s / 2 + H * 0.05, trayH = H - trayY - H * 0.05;
    const rowH = Math.min(trayH / rows, ts * 1.5);
    w.tiles.forEach((t, i) => {
      const r = Math.floor(i / perRow), inRow = Math.min(perRow, m - r * perRow), q = i - r * perRow;
      t.s = ts; t.hx = W / 2 + (q - (inRow - 1) / 2) * ts * 1.16; t.hy = trayY + trayH / 2 + (r - (rows - 1) / 2) * rowH;
      if (t.state === "home" && !(drag && drag.t === t)) { t.x = t.hx; t.y = t.hy; }
      if (t.state === "in") { t.x = t.slot.x; t.y = t.slot.y; t.s = t.slot.s; }
    });
    lay = { card, trayY, trayH };
  }

  /* ---------- input ---------- */
  function pt(e) { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  const inBox = (q, x, y, s, pad = 8) => Math.abs(q.x - x) < s / 2 + pad && Math.abs(q.y - y) < s / 2 + pad;
  cv.addEventListener("pointerdown", e => {
    if (!S || S.done || paused || drag || !S.w) return;
    Sound.unlock(); const q = pt(e), w = S.w; idle = 0;
    const k = lay.card; if (q.x > k.x && q.x < k.x + k.w && q.y > k.y && q.y < k.y + k.h) { w.pop = 1; Sound.play("tap"); sayWord(); return; }
    if (w.over) return;
    const placed = w.tiles.find(t => t.state === "in" && inBox(q, t.x, t.y, t.s, 0)); if (placed) { placed.wig = 1; Voice.stop(); Sound.say([Wd.sound(placed.t)]); return; }
    let t = null; for (let i = w.tiles.length - 1; i >= 0; i--) { const x = w.tiles[i]; if (x.state === "home" && inBox(q, x.x, x.y, x.s, 10)) { t = x; break; } }
    if (!t) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    drag = { t, id: e.pointerId, dx: t.x - q.x, dy: t.y - q.y, x0: q.x, y0: q.y, moved: false };
    t.state = "drag"; Sound.play("pick");
    w.tiles.splice(w.tiles.indexOf(t), 1); w.tiles.push(t);
    Voice.stop(); Sound.say([Wd.sound(t.t)]);
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const q = pt(e), t = drag.t; t.x = Math.max(t.s / 2, Math.min(W - t.s / 2, q.x + drag.dx)); t.y = Math.max(t.s / 2, Math.min(H - t.s / 2, q.y + drag.dy));
    if (!drag.moved && Math.hypot(q.x - drag.x0, q.y - drag.y0) > 8) drag.moved = true;
  });
  cv.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const t = drag.t, moved = drag.moved; drag = null; idle = 0;
    if (!moved) { t.state = "home"; t.wig = 1; return; }
    drop(t);
  });
  cv.addEventListener("pointercancel", e => { if (drag && e.pointerId === drag.id) { drag.t.state = "back"; drag = null; } });

  function slotUnder(t) {
    let best = null, bd = 1e9;
    S.w.slots.forEach(sl => { const d = Math.hypot(t.x - sl.x, t.y - sl.y); if (d < sl.s * 0.85 && d < bd) { bd = d; best = sl; } });
    return best;
  }
  function drop(t) {
    const w = S.w, sl = slotUnder(t);
    if (!sl || sl.tile) { t.state = "back"; Sound.play("back"); return; }
    if (sl.t === t.t) { place(t, sl); return; }
    // a different tile with the same letter can fill a slot it matches (e.g. the second g in "egg")
    t.state = "back"; sl.miss++; sl.shake = 1; S.mistakes++;
    Sound.play("oops"); Voice.stop();
    Sound.say(sl.miss >= 2 || S.L.hint ? PH.needs(t.t, sl.t) : PH.wrong(t.t));
  }
  function place(t, sl) {
    const w = S.w; sl.tile = t; t.slot = sl; t.state = "fly"; t.fx0 = t.x; t.fy0 = t.y; t.ft = 0; t.s0 = t.s;
    sl.glow = 0; S.built++;
  }
  function landed(t) {
    const w = S.w; t.state = "in"; t.x = t.slot.x; t.y = t.slot.y; t.s = t.slot.s; t.wig = 0.6;
    Sound.play("snap"); burst(t.x, t.y, ["#ffd23f", "#fff", Wd.isVowel(t.t) ? C.vowelColor : C.consonantColor], 10);
    if (w.slots.every(s => s.tile)) finishWord();
  }
  async function finishWord() {
    const w = S.w; w.over = true;
    Sound.play("found", 3);
    await new Promise(r => setTimeout(r, 350));
    if (S.w !== w) return;
    // blend: each tile lights as its sound is said, then the whole word
    const parts = w.slots.map(s => Wd.sound(s.t)).concat([PH.word(w.word) + "!"]);
    await Sound.say(parts, i => { if (S.w !== w) return; w.lit = i; if (i < w.slots.length) Sound.play("count", i); else { w.bounce = 1; Sound.play("done"); for (let k = 0; k < 4; k++) setTimeout(() => burst(W * (0.2 + 0.2 * k), H * 0.25, null, 22), k * 110); } });
    if (S.w !== w) return;
    if (w.lit < w.slots.length) { w.lit = w.slots.length; w.bounce = 1; Sound.play("done"); }
    await Sound.say([PH.praise(R)]);
    await new Promise(r => setTimeout(r, 500));
    if (!S || S.w !== w) return;
    while (paused) await new Promise(r => setTimeout(r, 200));
    if (S.wi < S.words.length - 1) { S.wi++; newWord(); } else finish();
  }
  function finish() {
    S.done = true; const m = S.mistakes, stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    Sound.play("win");
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, words: S.words.map(x => x.word), time: S.time, kind: S.L.kind, name: S.L.name }), 400);
  }

  /* ---------- loop ---------- */
  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) step(dt);
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function step(dt) {
    T += dt; if (!S.done) S.time += dt;
    const w = S.w; if (!w) return;
    w.pop = Math.max(0, w.pop - dt * 3); w.bounce = Math.max(0, w.bounce - dt * 1.6);
    w.tiles.forEach(t => {
      t.sc = Math.min(1, t.sc + (T > t.appear ? dt * 5 : 0)); t.wig = Math.max(0, t.wig - dt * 2.2);
      if (t.state === "back") { const k = Math.min(1, dt * 12); t.x += (t.hx - t.x) * k; t.y += (t.hy - t.y) * k; if (Math.hypot(t.hx - t.x, t.hy - t.y) < 1) { t.x = t.hx; t.y = t.hy; t.state = "home"; } }
      if (t.state === "fly") { t.ft += dt / 0.2; const e = Math.min(1, t.ft), s = 1 - (1 - e) ** 3; t.x = t.fx0 + (t.slot.x - t.fx0) * s; t.y = t.fy0 + (t.slot.y - t.fy0) * s; t.s = t.s0 + (t.slot.s - t.s0) * s; if (e >= 1) landed(t); }
    });
    w.slots.forEach(s => { s.shake = Math.max(0, (s.shake || 0) - dt * 3); s.glow = Math.max(0, s.glow - dt * 0.5); });
    // help after a quiet spell: sound the word out, glow the next slot, wiggle its tile
    if (!w.over && !drag) { idle += dt; if (idle > 10) { idle = 0; const sl = w.slots.find(s => !s.tile); if (sl) { sl.glow = 3; const t = w.tiles.find(t => t.state === "home" && t.t === sl.t); if (t) t.wig = 1; Sound.play("hint"); Voice.stop(); Sound.say(PH.help(w.word, w.slots.map(s => s.t))); } } }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
  }

  /* ---------- drawing ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(300, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    let a = 12345; const rr = () => (a = (a * 16807) % 2147483647) / 2147483647; deco = Array.from({ length: 60 }, () => ({ x: rr(), y: rr(), s: rr(), k: rr() }));
    layout();
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });

  function floor(w, h, th, cc) {
    cc.fillStyle = th.bg; cc.fillRect(0, 0, w, h);
    if (th.kind === "desk") { const ph = Math.max(34, h / 12); for (let y = 0, i = 0; y < h; y += ph, i++) { cc.fillStyle = i % 2 ? th.bg2 : th.bg; cc.fillRect(0, y, w, ph); cc.fillStyle = "rgba(120,80,40,.12)"; cc.fillRect(0, y + ph - 2, w, 2); } }
    else if (th.kind === "chalk") { cc.strokeStyle = "rgba(255,255,255,.08)"; cc.lineWidth = 18; cc.lineCap = "round"; deco.slice(0, 10).forEach(d => { cc.beginPath(); cc.moveTo(d.x * w, d.y * h); cc.lineTo(d.x * w + 60 + d.s * 80, d.y * h + 10 - d.k * 20); cc.stroke(); });
      cc.fillStyle = "rgba(255,255,255,.35)"; cc.font = `700 18px ${FONT}`; ["a", "b", "c", "+", "★"].forEach((s, i) => cc.fillText(s, deco[20 + i].x * w, deco[20 + i].y * h)); cc.fillStyle = "#8b5a3c"; cc.fillRect(0, h - 10, w, 10); }
    else if (th.kind === "garden") { deco.forEach((d, i) => { if (i % 3) return; const x = d.x * w, y = d.y * h; cc.fillStyle = ["#fff", "#ffd23f", "#ff7eb6"][i % 3]; for (let k = 0; k < 5; k++) { cc.beginPath(); cc.arc(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 3.5, 0, 7); cc.fill(); } cc.fillStyle = "#ffb020"; cc.beginPath(); cc.arc(x, y, 3, 0, 7); cc.fill(); }); }
    else if (th.kind === "sea") { deco.forEach((d, i) => { cc.strokeStyle = "rgba(255,255,255,.45)"; cc.lineWidth = 2; cc.beginPath(); cc.arc(d.x * w, ((d.y * h - T * 20 * (0.5 + d.s)) % h + h) % h, 3 + d.s * 6, 0, 7); cc.stroke(); }); cc.fillStyle = "#f7e3ac"; cc.fillRect(0, h - 14, w, 14); }
    else if (th.kind === "candy") { cc.fillStyle = th.bg2; for (let x = -h; x < w; x += 60) { cc.beginPath(); cc.moveTo(x, h); cc.lineTo(x + 30, h); cc.lineTo(x + 30 + h, 0); cc.lineTo(x + h, 0); cc.fill(); } }
    else if (th.kind === "space") { deco.forEach(d => { cc.fillStyle = `rgba(255,255,255,${0.35 + d.k * 0.6})`; cc.beginPath(); cc.arc(d.x * w, d.y * h, 0.8 + d.s * 1.8, 0, 7); cc.fill(); }); }
  }

  function tile(t, x, y, s, opts = {}) {
    c.save(); c.translate(x, y); if (t.wig) c.rotate(Math.sin(t.wig * 18) * t.wig * 0.16);
    const r = s * 0.2, lift = opts.lift || 0, lit = opts.lit;
    c.fillStyle = "rgba(30,20,40,.25)"; c.beginPath(); c.roundRect(-s / 2 + lift * 0.3, -s / 2 + lift + s * 0.06, s, s, r); c.fill();
    c.fillStyle = lit ? "#ffe066" : theme.tile; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, r); c.fill();
    c.strokeStyle = lit ? "#e0a800" : "rgba(42,36,64,.25)"; c.lineWidth = Math.max(2, s * 0.03); c.stroke();
    c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.roundRect(-s / 2 + s * 0.08, -s / 2 + s * 0.06, s * 0.84, s * 0.14, s * 0.07); c.fill();
    c.fillStyle = Wd.isVowel(t.t) ? C.vowelColor : C.consonantColor;
    c.font = `900 ${s * (t.t.length > 1 ? 0.5 : 0.62)}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t.t, 0, s * 0.03);
    c.restore();
  }
  function speaker(x, y, r) {
    c.fillStyle = "#3d8bff"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - r * 0.45, y - r * 0.2); c.lineTo(x - r * 0.2, y - r * 0.2); c.lineTo(x + r * 0.1, y - r * 0.45); c.lineTo(x + r * 0.1, y + r * 0.45); c.lineTo(x - r * 0.2, y + r * 0.2); c.lineTo(x - r * 0.45, y + r * 0.2); c.closePath(); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = r * 0.12; c.lineCap = "round"; [0.3, 0.52].forEach(k => { c.beginPath(); c.arc(x + r * 0.1, y, r * k, -0.8, 0.8); c.stroke(); });
  }
  function render() {
    c = ctx; c.setTransform(DPR, 0, 0, DPR, 0, 0);
    floor(W, H, theme, c);
    if (!S || !S.w || !lay) return;
    const w = S.w, k = lay.card;
    // picture card
    const sc = 1 + w.pop * 0.05 + Math.sin(w.bounce * Math.PI * 3) * w.bounce * 0.06;
    c.save(); c.translate(k.x + k.w / 2, k.y + k.h / 2); c.scale(sc, sc);
    c.fillStyle = "rgba(30,20,40,.18)"; c.beginPath(); c.roundRect(-k.w / 2 + 3, -k.h / 2 + 7, k.w, k.h, 26); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-k.w / 2, -k.h / 2, k.w, k.h, 26); c.fill();
    PIC.draw(c, w.word, 0, -k.h * 0.02, Math.min(k.w, k.h) * 0.82);
    speaker(k.w / 2 - k.h * 0.13, k.h / 2 - k.h * 0.13, k.h * 0.085);
    c.restore();
    // slots
    w.slots.forEach((sl, i) => {
      const sh = sl.shake ? Math.sin(sl.shake * 30) * sl.shake * 6 : 0, x = sl.x + sh, s = sl.s;
      if (sl.glow > 0) { c.save(); c.shadowColor = "#fff6a0"; c.shadowBlur = 24; c.fillStyle = `rgba(255,236,120,${Math.min(0.9, sl.glow)})`; c.beginPath(); c.roundRect(x - s / 2 - 6, sl.y - s / 2 - 6, s + 12, s + 12, s * 0.24); c.fill(); c.restore(); }
      c.fillStyle = theme.dark ? "rgba(0,0,0,.25)" : "rgba(42,36,64,.08)"; c.beginPath(); c.roundRect(x - s / 2, sl.y - s / 2, s, s, s * 0.2); c.fill();
      c.setLineDash([s * 0.1, s * 0.07]); c.strokeStyle = theme.dark ? "rgba(255,255,255,.6)" : "rgba(42,36,64,.35)"; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
      if (!sl.tile && (S.L.hint || sl.miss >= 2)) { c.fillStyle = theme.dark ? "rgba(255,255,255,.35)" : "rgba(42,36,64,.22)"; c.font = `900 ${s * (sl.t.length > 1 ? 0.5 : 0.62)}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sl.t, x, sl.y + s * 0.03); }
    });
    w.tiles.forEach(t => {
      if (t.state === "in") { const i = w.slots.indexOf(t.slot), lit = w.over && (w.lit === i || w.lit >= w.slots.length); tile(t, t.x, t.y - (w.lit === i ? t.s * 0.08 : 0), t.s, { lit }); return; }
      const s = t.state === "drag" ? t.s * 1.1 : t.sc < 1 ? t.s * (1 - (1 - t.sc) ** 2) : t.s;
      if (s > 1) tile(t, t.x, t.y, s, { lift: t.state === "drag" ? 10 : 0 });
    });
    // word dots
    const gap = 18, x0 = W / 2 - (S.words.length - 1) * gap / 2;
    for (let i = 0; i < S.words.length; i++) { c.fillStyle = i < S.wi || (i === S.wi && w.over) ? "#2fbf71" : i === S.wi ? "#ffc83d" : theme.dark ? "rgba(255,255,255,.3)" : "rgba(42,36,64,.18)"; c.beginPath(); c.arc(x0 + i * gap, H - 12, 6, 0, 7); c.fill(); }
    fx.forEach(f => { c.globalAlpha = Math.max(0, 1 - f.t / f.life); c.fillStyle = f.c; c.save(); c.translate(f.x, f.y); c.rotate(f.t * 8); c.fillRect(-4, -2.5, 8, 5); c.restore(); });
    c.globalAlpha = 1;
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 240; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, c: cols[i % cols.length], t: 0, life: 1.1 }); } }
  requestAnimationFrame(frame);

  return {
    on, start, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; if (p && drag) { drag.t.state = "back"; drag = null; } },
    // the shop: a little desk with two tiles on it
    thumb(c2, id, w, h) { const th = C.themes.find(t => t.id === id), old = theme; theme = th; c = c2; try { floor(w, h, th, c2); tile({ t: "c", wig: 0 }, w * 0.3, h * 0.5, h * 0.42); tile({ t: "a", wig: 0 }, w * 0.52, h * 0.5, h * 0.42); tile({ t: "t", wig: 0 }, w * 0.74, h * 0.5, h * 0.42); } finally { c = ctx; theme = old; } },
    tileOn(c2, t, x, y, s) { c = c2; try { tile({ t, wig: 0 }, x, y, s); } finally { c = ctx; } },
    // testing
    points() { const w = S && S.w; return w ? { word: w.word, over: w.over, slots: w.slots.map(s => ({ t: s.t, x: s.x, y: s.y, filled: !!s.tile })), tiles: w.tiles.map(t => ({ t: t.t, x: t.x, y: t.y, state: t.state })), card: lay.card } : null; },
    placeOne() { const w = S && S.w; if (!w || w.over) return false; const sl = w.slots.find(s => !s.tile); const t = w.tiles.find(t => t.state === "home" && t.t === sl.t); if (!t) return false; t.x = sl.x; t.y = sl.y; drop(t); return true; },
    dropWrong() { const w = S && S.w; if (!w || w.over) return false; const sl = w.slots.find(s => !s.tile); const t = w.tiles.find(t => t.state === "home" && t.t !== sl.t); if (!t) return false; t.x = sl.x; t.y = sl.y; drop(t); return true; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
