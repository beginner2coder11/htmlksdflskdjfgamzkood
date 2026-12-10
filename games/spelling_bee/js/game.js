/* SPELLING BEE GARDEN — the board. On top, a little garden: one patch of soil per word, and a flower blooms in it
   when the word is spelled (a butterfly visits if there were no oopses). Below: the slots for the word, a 🔊 button
   to hear it again, and the letter bees. Tap the bee with the next letter and it flies into its slot (the voice
   says the letter's name). A wrong bee wiggles and buzzes back; after two misses on one letter, the right bee
   glows. Easy levels show the word for a moment first ("look, cover, spell"). When the word is done the voice
   spells it out as each letter lights up. */
window.Game = (() => {
  const C = window.GAME_CONFIG, K = window.Spell, PH = window.Phrases;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const qEl = document.getElementById("q"), ansEl = document.getElementById("ans");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 200, DPR = 1, fx = [], T = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const TAU = Math.PI * 2;
  const bugs = [0, 1, 2].map(i => ({ ph: i * 2.1, sp: 0.35 + i * 0.12 }));

  /* ---------- a play ---------- */
  function start(sp) {
    const L = K.level(sp); R = K.rng(K.seedOf(sp));
    S = { spec: sp, L, words: K.game(L, R), qi: 0, cur: null, pos: 0, miss: 0, mistakes: 0, wordMiss: 0, time: 0, done: false, lock: true, gen: (S ? S.gen : 0) + 1, flowers: [], spelled: [] };
    paused = false; fx = [];
    resize(); next();
  }
  async function next() {
    const gen = S.gen, x = S.words[S.qi]; S.cur = x; S.pos = 0; S.miss = 0; S.wordMiss = 0; S.lock = true;
    qEl.className = "q spell";
    qEl.innerHTML = `<button class="hear" id="hear" aria-label="Hear the word again">🔊</button><div class="slots">${x.w.split("").map(ch => `<span class="slot peek">${ch}</span>`).join("")}</div>`;
    qEl.querySelector("#hear").addEventListener("click", () => { Sound.unlock(); Sound.play("tap"); Voice.stop(); Sound.say(PH.ask(x)); });
    ansEl.className = "ans hive";
    ansEl.innerHTML = x.tiles.map((t, i) => `<button class="bee" data-i="${i}" style="animation-delay:${(-R() * 2).toFixed(2)}s"><i></i><b>${t.ch}</b></button>`).join("");
    ansEl.querySelectorAll(".bee").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); tap(+b.dataset.i, b); }));
    changed();
    const slots = [...qEl.querySelectorAll(".slot")];
    if (S.L.peek) {
      Voice.stop(); await Sound.say(PH.peek(x)); if (!S || S.gen !== gen) return;
      await wait(S.L.peek * 700); if (!S || S.gen !== gen) return;
      slots.forEach(s => { s.classList.add("cover"); }); await wait(350); if (!S || S.gen !== gen) return;
      slots.forEach(s => { s.classList.remove("peek", "cover"); s.textContent = ""; });
      S.lock = false; slots[0].classList.add("next"); await Sound.say(PH.nowSpell(x));
    } else {
      slots.forEach(s => { s.classList.remove("peek"); s.textContent = ""; });
      S.lock = false; slots[0].classList.add("next"); Voice.stop(); Sound.say(PH.ask(x));
    }
  }
  function changed() { on.change && on.change({ n: S.qi + 1, of: S.words.length, mistakes: S.mistakes }); }

  function tap(i, b) {
    if (!S || S.lock || paused || S.done || b.classList.contains("used")) return;
    const x = S.cur, want = x.w[S.pos], t = x.tiles[i];
    if (t.ch === want) { place(i, b); return; }
    S.mistakes++; S.miss++; S.wordMiss++;
    b.classList.remove("nope"); void b.offsetWidth; b.classList.add("nope"); Sound.play("nope");
    Voice.stop(); Sound.say(PH.wrong(t.ch, x, S.miss >= 2));
    if (S.miss >= 2) glow();
    changed();
  }
  function glow() {
    ansEl.querySelectorAll(".bee").forEach(b => b.classList.remove("hint"));
    if (!S || S.lock) return;
    const want = S.cur.w[S.pos], b = [...ansEl.querySelectorAll(".bee")].find(e => !e.classList.contains("used") && S.cur.tiles[+e.dataset.i].ch === want);
    if (b) b.classList.add("hint");
  }
  function place(i, b) {
    const x = S.cur, slots = [...qEl.querySelectorAll(".slot")], slot = slots[S.pos], ch = x.tiles[i].ch;
    b.classList.add("used"); b.classList.remove("hint");
    // the bee flies to its slot
    const a = b.getBoundingClientRect(), z = slot.getBoundingClientRect(), fly = document.createElement("div");
    fly.className = "flybee"; fly.innerHTML = `<i></i><b>${ch}</b>`;
    fly.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.appendChild(fly);
    requestAnimationFrame(() => { fly.style.transform = `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height / 2 - a.top - a.height / 2}px) scale(.8)`; fly.style.opacity = ".2"; });
    setTimeout(() => fly.remove(), 380);
    setTimeout(() => { slot.textContent = ch; slot.classList.add("fill"); }, 300);
    slot.classList.remove("next"); S.pos++; S.miss = 0;
    Sound.play("pick"); Voice.stop(); Sound.say([C.letterNames[ch]]);
    if (S.pos >= x.w.length) done(); else slots[S.pos].classList.add("next");
  }
  async function done() {
    const gen = S.gen, x = S.cur, perfect = S.wordMiss === 0; S.lock = true;
    S.flowers.push({ t: 0, perfect, i: S.qi }); S.spelled.push(x.w);
    await wait(420); if (!S || S.gen !== gen) return;
    const slots = [...qEl.querySelectorAll(".slot")];
    Sound.play("found", Math.min(9, S.qi + 1));
    const p = plot(S.qi); burst(p.x, p.y - 30, null, perfect ? 26 : 14);
    Voice.stop();
    await Voice.say(PH.spellOut(x, perfect, R), k => { slots.forEach(s => s.classList.remove("lit")); if (k < x.w.length) slots[k].classList.add("lit"); else slots.forEach(s => s.classList.add("lit")); });
    if (!S || S.gen !== gen) return;
    await wait(350);
    while (paused) { await wait(200); if (!S || S.gen !== gen) return; }
    if (S.qi < S.words.length - 1) { S.qi++; next(); } else finish();
  }
  function finish() {
    S.done = true; const m = S.mistakes, stars = m <= 1 ? 3 : m <= 4 ? 2 : 1;
    Sound.play("win"); for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (0.15 + 0.175 * k), H * 0.3, null, 24), k * 110);
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, questions: S.words.length, words: S.spelled.slice(), time: S.time, kind: S.L.kind, name: S.L.name }), 700);
  }

  /* ---------- the garden ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(120, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });
  const ground = () => H * 0.8;
  function plot(i) { const n = S ? S.words.length : 6, gap = W / (n + 1); return { x: gap * (i + 1), y: ground() }; }

  function bee(c, x, y, s, flap) {
    c.save(); c.translate(x, y);
    c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-s * 0.2, -s * 0.55, s * 0.32, s * 0.5 * (0.6 + 0.4 * Math.abs(Math.sin(flap))), -0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(s * 0.25, -s * 0.55, s * 0.3, s * 0.46 * (0.6 + 0.4 * Math.abs(Math.cos(flap))), 0.4, 0, TAU); c.fill();
    c.fillStyle = "#ffc83d"; c.beginPath(); c.ellipse(0, 0, s * 0.62, s * 0.44, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(0, 0, s * 0.62, s * 0.44, 0, 0, TAU); c.clip(); c.fillStyle = "#2a2440"; [-0.18, 0.18].forEach(dx => c.fillRect((dx - 0.08) * s, -s, s * 0.16, s * 2)); c.restore();
    c.fillStyle = "#2a2440"; c.beginPath(); c.arc(s * 0.42, -s * 0.08, s * 0.07, 0, TAU); c.fill();
    c.strokeStyle = "#2a2440"; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(-s * 0.62, 0); c.lineTo(-s * 0.8, s * 0.05); c.stroke();
    c.restore();
  }
  // a flower growing from (x, gy): g 0..1 (stem rises, then the head opens)
  function flower(c, x, gy, h, g, style, col, sway) {
    const top = gy - h * Math.min(1, g / 0.6), lean = Math.sin(sway) * h * 0.04;
    c.strokeStyle = "#3fa34d"; c.lineWidth = Math.max(3, h * 0.05); c.lineCap = "round";
    c.beginPath(); c.moveTo(x, gy); c.quadraticCurveTo(x - h * 0.06, (gy + top) / 2, x + lean, top); c.stroke();
    if (g > 0.35) { const ly = gy - h * 0.3, lg = Math.min(1, (g - 0.35) / 0.3); c.fillStyle = "#4cbb5a"; c.beginPath(); c.ellipse(x + h * 0.1 * lg, ly, h * 0.13 * lg, h * 0.05 * lg, -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - h * 0.1 * lg, ly - h * 0.1, h * 0.12 * lg, h * 0.045 * lg, 0.5, 0, TAU); c.fill(); }
    if (g <= 0.6) { if (g > 0.4) { c.fillStyle = "#4cbb5a"; c.beginPath(); c.ellipse(x + lean, top, h * 0.06, h * 0.09, 0, 0, TAU); c.fill(); } return; }
    const o = Math.min(1, (g - 0.6) / 0.4), r = h * 0.24 * (0.4 + 0.6 * o), hx = x + lean, hy = top;
    c.save(); c.translate(hx, hy);
    if (style === "tulip") {
      c.fillStyle = col; [-1, 0, 1].forEach(k => { c.beginPath(); c.ellipse(k * r * 0.42, -r * 0.2, r * 0.42, r * 0.85, k * 0.25 * o, 0, TAU); c.fill(); });
      c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(-r * 0.2, -r * 0.4, r * 0.12, r * 0.4, 0, 0, TAU); c.fill();
    } else if (style === "rose") {
      for (let k = 3; k >= 0; k--) { c.fillStyle = k % 2 ? col : shade(col, -0.15); c.beginPath(); c.arc(Math.sin(k * 2) * r * 0.08, Math.cos(k * 2) * r * 0.08, r * (0.35 + k * 0.22), 0, TAU); c.fill(); c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r * (0.3 + k * 0.2), k, k + 3.6); c.stroke(); }
    } else {
      const n = style === "daisy" ? 12 : style === "sunflower" ? 16 : style === "poppy" ? 5 : 6, pl = style === "poppy" ? 0.6 : 0.95, pw = style === "daisy" ? 0.22 : style === "sunflower" ? 0.2 : style === "poppy" ? 0.55 : 0.28;
      c.fillStyle = col; c.strokeStyle = "rgba(0,0,0,.1)"; c.lineWidth = 1;
      for (let k = 0; k < n; k++) { c.save(); c.rotate(k / n * TAU + sway * 0.1); c.beginPath(); c.ellipse(0, -r * pl * 0.55 * (0.5 + 0.5 * o) - r * 0.2, r * pw, r * pl * 0.6, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = style === "sunflower" ? "#7a4a1c" : style === "poppy" ? "#2a2440" : style === "lily" ? "#ffe066" : "#ffc83d";
      c.beginPath(); c.arc(0, 0, r * (style === "sunflower" ? 0.42 : 0.26), 0, TAU); c.fill();
      if (style === "sunflower") { c.fillStyle = "rgba(255,255,255,.18)"; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(Math.cos(k * 2.4) * r * 0.25, Math.sin(k * 2.4) * r * 0.25, r * 0.04, 0, TAU); c.fill(); } }
    }
    c.restore();
  }
  function shade(hex, a) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + 255 * a))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  function scene(c, w, h, th, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.sky1); g.addColorStop(1, th.sky2); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (th.dark) { c.fillStyle = "#fff"; for (let k = 0; k < 30; k++) { c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + k); c.fillRect((k * 97) % w, (k * 53) % (h * 0.6), 2, 2); } c.globalAlpha = 1; c.fillStyle = "#fff6c8"; c.beginPath(); c.arc(w * 0.85, h * 0.2, h * 0.09, 0, TAU); c.fill(); }
    else { c.fillStyle = "#ffe066"; c.beginPath(); c.arc(w * 0.88, h * 0.18, h * 0.09, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; [[0.18, 0.18], [0.5, 0.12]].forEach(([cx, cy], k) => { const x = ((cx * w + t * 8 * (k + 1)) % (w + 120)) - 60; c.beginPath(); c.arc(x, cy * h, h * 0.05, 0, TAU); c.arc(x + h * 0.06, cy * h - h * 0.02, h * 0.06, 0, TAU); c.arc(x + h * 0.12, cy * h, h * 0.045, 0, TAU); c.fill(); }); }
    const gy = h * 0.8;
    c.fillStyle = th.dark ? "#2f5a3a" : "#8fd46a"; c.beginPath(); c.moveTo(0, gy - h * 0.06); c.quadraticCurveTo(w * 0.3, gy - h * 0.16, w * 0.55, gy - h * 0.05); c.quadraticCurveTo(w * 0.8, gy + h * 0.02, w, gy - h * 0.08); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = th.dark ? "#244a2e" : "#6cc04a"; c.fillRect(0, gy, w, h - gy);
  }

  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) { T += dt; if (!S.done) S.time += dt; S.flowers.forEach(f => f.t = Math.min(1, f.t + dt * 0.9)); }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scene(ctx, W, H, theme, T);
    if (!S) return;
    const n = S.words.length, fh = Math.min(H * 0.6, W / (n + 1) * 2.4);
    for (let i = 0; i < n; i++) {
      const p = plot(i), f = S.flowers.find(x => x.i === i);
      ctx.fillStyle = theme.dark ? "#3b2a20" : "#8a5a3b"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, fh * 0.22, fh * 0.07, 0, 0, TAU); ctx.fill();
      if (i === S.qi && !f && !S.done) { ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, fh * 0.28, fh * 0.11, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      if (f) {
        flower(ctx, p.x, p.y, fh * (f.perfect ? 1 : 0.85), f.t, theme.style, theme.colors[i % theme.colors.length], T * 1.5 + i);
        if (f.perfect && f.t >= 1) { const bx = p.x + Math.sin(T * 2 + i) * fh * 0.3, by = p.y - fh * 1.05 + Math.cos(T * 3 + i) * fh * 0.08, wv = Math.abs(Math.sin(T * 12 + i)); ctx.fillStyle = ["#ff5ab0", "#9b5de5", "#3d8bff"][i % 3]; [-1, 1].forEach(sg => { ctx.beginPath(); ctx.ellipse(bx + sg * fh * 0.06 * wv, by, fh * 0.07 * wv + 1, fh * 0.09, sg * 0.3, 0, TAU); ctx.fill(); }); ctx.fillStyle = "#2a2440"; ctx.fillRect(bx - 1, by - fh * 0.06, 2, fh * 0.12); }
      }
    }
    bugs.forEach((b, k) => { const x = (Math.sin(T * b.sp + b.ph) * 0.45 + 0.5) * W, y = H * (0.25 + 0.12 * k) + Math.sin(T * 3 + k) * 8; bee(ctx, x, y, Math.max(10, Math.min(22, H * 0.05)), T * 30 + k); });
    fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 8); ctx.fillRect(-4, -2.5, 8, 5); ctx.restore(); });
    ctx.globalAlpha = 1;
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 220; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, c: cols[i % cols.length], t: 0, life: 1.1 }); } }
  requestAnimationFrame(frame);

  return {
    on, start, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    stop() { if (S) S.gen++; S = null; },
    // drawing on other canvases (logo, shop, icon)
    beeOn(c2, x, y, s) { bee(c2, x, y, s, 0.8); },
    flowerOn(c2, x, gy, h, themeId, i) { const th = C.themes.find(t => t.id === themeId) || theme; flower(c2, x, gy, h, 1, th.style, th.colors[(i || 0) % th.colors.length], 0); },
    gardenOn(c2, w, h, themeId) { const th = C.themes.find(t => t.id === themeId) || theme; scene(c2, w, h, th, 0); [0.25, 0.5, 0.75].forEach((f, i) => flower(c2, w * f, h * 0.8, h * 0.55, 1, th.style, th.colors[i % th.colors.length], 0)); },
    // testing
    tapLetter(ch) { if (!S || S.lock) return false; const bs = [...ansEl.querySelectorAll(".bee")], b = bs.find(e => !e.classList.contains("used") && S.cur.tiles[+e.dataset.i].ch === ch); if (!b) return false; tap(+b.dataset.i, b); return true; },
    answerRight() { if (!S || S.lock) return false; const w = S.cur.w; for (let k = S.pos; k < w.length; k++) this.tapLetter(w[k]); return true; },
    answerWrong() { if (!S || S.lock) return false; const want = S.cur.w[S.pos], b = [...ansEl.querySelectorAll(".bee")].find(e => !e.classList.contains("used") && S.cur.tiles[+e.dataset.i].ch !== want); if (b) tap(+b.dataset.i, b); return true; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
