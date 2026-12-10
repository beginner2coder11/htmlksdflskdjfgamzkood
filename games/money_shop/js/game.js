/* MONEY SHOP — the board. A market stall (striped awning, wooden counter). Three kinds of question:
     count:  coins lie on the counter; pick how much money it is
     pay:    a thing with a price tag ("🍎 12¢"); tap coins in the purse to put them on the counter (tap a coin on
             the counter to take it back), then tap Pay. Any coins that add up are right.
     change: you paid with a coin or note; pick how much change you get back
   A wrong answer gets a gentle hint from the voice; after two misses paying, the purse glows the next coin to
   add. A play is GAME_CONFIG.questionsPerGame questions; fewer oopses, more stars. */
window.Game = (() => {
  const C = window.GAME_CONFIG, K = window.Shop, PH = window.Phrases;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const qEl = document.getElementById("q"), ansEl = document.getElementById("ans");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 400, DPR = 1, fx = [], T = 0, hits = [];
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const EMO = `"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const TAU = Math.PI * 2;
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* ---------- a play ---------- */
  function start(sp) {
    const L = K.level(sp); R = K.rng(K.seedOf(sp));
    S = { spec: sp, L, qs: K.game(L, R), qi: 0, q: null, mistakes: 0, right: 0, time: 0, done: false, lock: false, gen: (S ? S.gen : 0) + 1, placed: [], miss: 0, pop: 0, bounce: 0 };
    paused = false; fx = [];
    resize(); next();
  }
  function next() {
    const q = S.qs[S.qi]; S.q = q; S.miss = 0; S.lock = false; S.placed = []; S.pop = 1; S.bounce = 0;
    ansEl.className = "ans"; ansEl.innerHTML = "";
    if (q.type === "pay") {
      ansEl.classList.add("purse");
      ansEl.innerHTML = `<div class="tray">${S.L.coins.map(v => coinBtn(v)).join("")}</div><div class="payrow"><button class="btn small" id="clr" aria-label="Take all back">↺</button><button class="btn green" id="pay">Pay</button></div>`;
      ansEl.querySelectorAll(".coin").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); add(+b.dataset.v); }));
      ansEl.querySelector("#pay").addEventListener("click", () => { Sound.unlock(); pay(); });
      ansEl.querySelector("#clr").addEventListener("click", () => { if (S.lock) return; S.placed = []; Sound.play("tap"); payText(); hint(); });
      payText(); Sound.say(PH.askPay(q));
    } else {
      qEl.className = "q"; qEl.innerHTML = q.type === "count" ? PH.askCountText() : PH.askChangeText(q);
      ansEl.classList.add("money", "ch" + q.choices.length);
      ansEl.innerHTML = q.choices.map((c, i) => `<button class="choice" data-i="${i}">${K.fmt(c)}</button>`).join("");
      ansEl.querySelectorAll(".choice").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); pick(+b.dataset.i, b); }));
      Sound.say(q.type === "count" ? [PH.askCount()] : PH.askChange(q));
    }
    changed();
  }
  function coinBtn(v) {
    const c = K.coin(v), d = Math.round(46 + c.size * 26);
    return `<button class="coin${c.bill ? " bill" : ""}" data-v="${v}" style="--c1:${c.c1};--c2:${c.c2};--ring:${c.ring};--d:${d}px" aria-label="${K.say(v)}">${K.fmt(v)}</button>`;
  }
  function payText() {
    const q = S.q, t = sum(S.placed);
    qEl.className = "q";
    qEl.innerHTML = `<span>${PH.payText(q)}</span>` + (S.L.total ? `<small class="tot ${t === q.price ? "ok" : t > q.price ? "over" : ""}">On the counter: ${K.fmt(t)}</small>` : "");
  }
  function changed() { on.change && on.change({ n: S.qi + 1, of: S.qs.length, mistakes: S.mistakes }); }

  function add(v) {
    if (!S || S.lock || paused || S.done || S.q.type !== "pay") return;
    if (S.placed.length >= 20) { Sound.play("nope"); return; }
    S.placed.push(v); S.placed.sort((a, b) => b - a); Sound.play("coin");
    payText(); hint(); burst(W / 2, H * 0.8, ["#ffd23f", "#ffe98a"], 5);
  }
  function takeBack(i) {
    if (!S || S.lock || paused || S.done || S.q.type !== "pay") return;
    S.placed.splice(i, 1); Sound.play("pick"); payText(); hint();
  }
  // after two misses, glow the next coin to add (or nothing when too much is on the counter)
  function hint() {
    ansEl.querySelectorAll(".coin").forEach(b => b.classList.remove("hint"));
    if (!S || S.miss < 2 || S.q.type !== "pay") return;
    const left = S.q.price - sum(S.placed); if (left <= 0) return;
    const g = K.greedy(left, S.L.coins); if (!g) return;
    const b = ansEl.querySelector(`.coin[data-v="${g[0]}"]`); if (b) b.classList.add("hint");
  }
  function pay() {
    if (!S || S.lock || paused || S.done || S.q.type !== "pay") return;
    const q = S.q, t = sum(S.placed);
    if (t === q.price) { right(); return; }
    S.mistakes++; S.miss++; Sound.play("oops"); qEl.classList.remove("shake"); void qEl.offsetWidth; qEl.classList.add("shake");
    Voice.stop(); Sound.say(PH.wrongPay(t, q.price, S.L.total)); hint(); changed();
  }
  function pick(i, b) {
    if (!S || S.lock || paused || S.done) return;
    const q = S.q, c = q.choices[i];
    if (c === q.answer) { b.classList.add("right"); right(); return; }
    b.classList.add("wrong"); b.disabled = true; S.mistakes++; S.miss++;
    Sound.play("oops"); Voice.stop(); Sound.say(PH.wrongPick(q, c)); changed();
  }
  async function right() {
    const gen = S.gen, q = S.q; S.lock = true; S.right++; S.bounce = 1;
    const b = document.getElementById("pay"); if (b) b.classList.add("ok");
    Sound.play("buy"); burst(W / 2, H * 0.35, null, 26);
    Voice.stop(); await Sound.say([PH.right(q, R)]);
    await wait(400); if (!S || S.gen !== gen) return;
    while (paused) { await wait(200); if (!S || S.gen !== gen) return; }
    if (S.qi < S.qs.length - 1) { S.qi++; next(); } else finish();
  }
  function finish() {
    S.done = true; const m = S.mistakes, stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    Sound.play("win"); for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (0.15 + 0.175 * k), H * 0.3, null, 24), k * 110);
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, questions: S.qs.length, time: S.time, kind: S.L.kind, name: S.L.name }), 700);
  }

  // tap a coin on the counter to take it back
  cv.addEventListener("pointerdown", e => {
    if (!S || S.q.type !== "pay") return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x - h.w / 2 && x <= h.x + h.w / 2 && y >= h.y - h.h / 2 && y <= h.y + h.h / 2) { e.preventDefault(); Sound.unlock(); takeBack(h.i); return; } }
  });

  /* ---------- drawing ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(200, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });

  // one coin or note centred at (x, y); r is a coin's radius (notes are wider)
  function coin(c, v, x, y, r, alpha) {
    const k = K.coin(v); if (!k) return;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, y);
    if (k.bill) {
      const w = r * 2.5, h = r * 1.3;
      c.fillStyle = "rgba(30,20,40,.2)"; c.beginPath(); c.roundRect(-w / 2 + 2, -h / 2 + 4, w, h, r * 0.15); c.fill();
      const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, k.c1); g.addColorStop(1, k.c2);
      c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r * 0.15); c.fill();
      c.strokeStyle = k.ring; c.lineWidth = r * 0.07; c.beginPath(); c.roundRect(-w / 2 + r * 0.14, -h / 2 + r * 0.14, w - r * 0.28, h - r * 0.28, r * 0.1); c.stroke();
      c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(0, 0, r * 0.42, r * 0.42, 0, 0, TAU); c.fill();
      c.fillStyle = k.ring; c.font = `900 ${r * 0.52}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(K.fmt(v), 0, r * 0.03);
    } else {
      const rr = r * k.size;
      c.fillStyle = "rgba(30,20,40,.22)"; c.beginPath(); c.arc(rr * 0.06, rr * 0.12, rr, 0, TAU); c.fill();
      c.fillStyle = k.ring; c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.fill();
      const g = c.createRadialGradient(-rr * 0.35, -rr * 0.4, rr * 0.1, 0, 0, rr); g.addColorStop(0, k.c1); g.addColorStop(1, k.c2);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, rr * 0.88, 0, TAU); c.fill();
      c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = rr * 0.05; c.beginPath(); c.arc(0, 0, rr * 0.74, 0, TAU); c.stroke();
      c.fillStyle = k.ring; c.font = `900 ${rr * (String(v).length > 1 ? 0.62 : 0.78)}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(K.fmt(v), 0, rr * 0.04);
    }
    c.restore();
  }
  const coinW = (v, r) => K.coin(v).bill ? r * 2.5 : r * 2 * K.coin(v).size;
  const coinH = (v, r) => K.coin(v).bill ? r * 1.3 : r * 2 * K.coin(v).size;
  // lay coins out in rows inside a box; returns positions, shrinking until they fit
  function layout(vals, bx, by, bw, bh, rMax) {
    for (let r = rMax; r > 8; r *= 0.9) {
      const gap = r * 0.25, rows = []; let row = [], w = 0;
      vals.forEach((v, i) => { const cw = coinW(v, r); if (row.length && w + gap + cw > bw) { rows.push({ row, w }); row = []; w = 0; } w += (row.length ? gap : 0) + cw; row.push({ v, i, cw }); });
      if (row.length) rows.push({ row, w });
      const rh = r * 2 + gap, total = rows.length * rh - gap;
      if (total > bh && r > 9) continue;
      const out = []; let y = by + (bh - total) / 2 + r;
      rows.forEach(({ row, w }) => { let x = bx + (bw - w) / 2; row.forEach(o => { out.push({ v: o.v, i: o.i, x: x + o.cw / 2, y, r, w: o.cw, h: coinH(o.v, r) }); x += o.cw + gap; }); y += rh; });
      return out;
    }
    return [];
  }
  function stall(c, w, h, th, counterTop) {
    c.fillStyle = th.bg; c.fillRect(0, 0, w, h);
    c.fillStyle = th.wall; c.beginPath(); c.roundRect(w * 0.04, h * 0.08, w * 0.92, h, 18); c.fill();
    // posts
    c.fillStyle = th.wood2; c.fillRect(w * 0.05, h * 0.1, w * 0.035, h); c.fillRect(w * 0.915, h * 0.1, w * 0.035, h);
    // awning
    const ah = Math.min(h * 0.14, 70), n = Math.max(6, Math.round(w / 60)), sw = w / n;
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? th.a2 : th.a1; c.fillRect(i * sw, 0, sw + 1, ah); c.beginPath(); c.arc(i * sw + sw / 2, ah, sw / 2, 0, Math.PI); c.fill(); }
    c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(0, ah - 4, w, 4);
    // counter
    c.fillStyle = th.wood2; c.fillRect(0, counterTop, w, h - counterTop);
    c.fillStyle = th.wood; c.beginPath(); c.roundRect(-10, counterTop - 12, w + 20, 22, 8); c.fill();
    c.fillStyle = "rgba(255,255,255,.12)"; for (let y = counterTop + 26; y < h; y += 26) c.fillRect(0, y, w, 2);
  }
  function tag(c, x, y, s, text) {
    c.save(); c.translate(x, y); c.rotate(0.12);
    c.strokeStyle = "#8a6a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(-s * 0.55, -s * 0.05); c.lineTo(-s * 1.0, -s * 0.35); c.stroke();
    c.fillStyle = "rgba(30,20,40,.18)"; c.beginPath(); c.roundRect(-s * 0.5 + 3, -s * 0.3 + 5, s * 1.3, s * 0.6, s * 0.12); c.fill();
    c.fillStyle = "#fffdf5"; c.beginPath(); c.roundRect(-s * 0.5, -s * 0.3, s * 1.3, s * 0.6, s * 0.12); c.fill();
    c.strokeStyle = "#ffc83d"; c.lineWidth = s * 0.04; c.stroke();
    c.fillStyle = "#e9d9c0"; c.beginPath(); c.arc(-s * 0.38, 0, s * 0.05, 0, TAU); c.fill();
    c.fillStyle = "#2a2440"; c.font = `900 ${s * (text.length > 4 ? 0.3 : 0.36)}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, s * 0.18, s * 0.02);
    c.restore();
  }

  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) { T += dt; if (!S.done) S.time += dt; S.pop = Math.max(0, S.pop - dt * 3); S.bounce = Math.max(0, S.bounce - dt * 1.5); }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); hits = [];
    const q = S && S.q, count = q && q.type === "count", top = count ? H * 0.42 : H * 0.58;
    stall(ctx, W, H, theme, top);
    if (!q) return;
    const ah = Math.min(H * 0.14, 70), midY = ah + (top - 12 - ah) / 2 + 6, s = Math.min(W * 0.26, (top - ah) * 0.72);
    const pop = 1 + Math.sin(S.pop * Math.PI) * 0.08, jump = Math.sin(S.bounce * Math.PI * 3) * S.bounce * s * 0.25;
    if (count) {
      ctx.fillStyle = "#000"; ctx.font = `${s * 0.8}px ${EMO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🐷", W * 0.38, midY - jump);
      tag(ctx, W * 0.64, midY, s * 0.75, S.lock ? K.fmt(q.answer) : "?");
    } else {
      ctx.save(); ctx.translate(W * 0.36, midY - jump); ctx.scale(pop, pop);
      ctx.fillStyle = "rgba(30,20,40,.12)"; ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.42, s * 0.08, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#000"; ctx.font = `${s * 0.78}px ${EMO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(q.item.e, 0, 0);
      ctx.restore();
      tag(ctx, W * 0.66, midY, s * 0.8, K.fmt(q.price));
    }
    // the counter
    const bx = W * 0.07, bw = W * 0.86, by = top + 10, bh = H - top - 30, rMax = Math.min(W, H) * 0.075;
    if (q.type === "count") layout(q.coins, bx, by, bw, bh, rMax * 1.5).forEach(p => coin(ctx, p.v, p.x, p.y, p.r));
    else if (q.type === "pay") {
      const ps = layout(S.placed, bx, by, bw, bh, rMax); ps.forEach(p => { coin(ctx, p.v, p.x, p.y, p.r); hits.push(p); });
      if (!S.placed.length) { ctx.fillStyle = theme.dark ? "rgba(255,255,255,.45)" : "rgba(255,255,255,.75)"; ctx.font = `800 ${Math.min(20, W * 0.045)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Tap coins to put them here", W / 2, by + bh / 2); }
    } else {
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.font = `800 ${Math.min(18, W * 0.042)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText("You pay:", W / 2, by - 2);
      layout(q.paidCoins, bx, by + 20, bw, bh - 20, rMax * 1.1).forEach(p => coin(ctx, p.v, p.x, p.y, p.r));
    }
    // progress dots
    const gap = 16, x0 = W / 2 - (S.qs.length - 1) * gap / 2;
    for (let i = 0; i < S.qs.length; i++) { ctx.fillStyle = i < S.qi || (i === S.qi && S.lock) ? "#2fbf71" : i === S.qi ? "#ffc83d" : "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.arc(x0 + i * gap, H - 10, 5, 0, TAU); ctx.fill(); }
    fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 8); ctx.fillRect(-4, -2.5, 8, 5); ctx.restore(); });
    ctx.globalAlpha = 1;
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 240; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, c: cols[i % cols.length], t: 0, life: 1.1 }); } }
  requestAnimationFrame(frame);

  return {
    on, start, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    stop() { if (S) S.gen++; S = null; },
    // drawing on other canvases (logo, shop)
    coinOn(c2, v, x, y, r) { coin(c2, v, x, y, r); },
    stallOn(c2, w, h, themeId, e) { const th = C.themes.find(t => t.id === themeId) || theme; stall(c2, w, h, th, h * 0.62); c2.fillStyle = "#000"; c2.font = `${h * 0.36}px ${EMO}`; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.fillText(e || "🍎", w / 2, h * 0.4); },
    // testing
    add, takeBack, pay,
    answerRight() { if (!S || S.lock) return false; const q = S.q; if (q.type === "pay") { S.placed = K.greedy(q.price, S.L.coins); pay(); } else { const i = q.choices.indexOf(q.answer); pick(i, ansEl.querySelectorAll(".choice")[i]); } return true; },
    answerWrong() { if (!S || S.lock) return false; const q = S.q; if (q.type === "pay") { S.placed = K.greedy(q.price, S.L.coins).slice(1); pay(); } else { const bs = ansEl.querySelectorAll(".choice"), i = q.choices.findIndex((c, k) => c !== q.answer && !bs[k].disabled); pick(i, bs[i]); } return true; },
    get hits() { return hits; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
