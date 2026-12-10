/* MATH RACE — the race. A three-lane track (your vehicle in the near lane, two rivals above) runs from the start
   line to a chequered finish. After a 3-2-1 countdown the rivals drive at a steady pace; every right answer
   moves you one step (a race is GAME_CONFIG.raceLength steps), and a streak of right answers fires a turbo that
   adds an extra half step. A wrong answer greys that choice out and stalls your engine for a moment, but the
   question stays until it's answered, so nobody is ever stuck. You always finish; your place (1st, 2nd, 3rd)
   and your mistakes give the stars. Answers are big buttons, or a number pad for bigger numbers (keyboard too). */
window.Game = (() => {
  const C = window.GAME_CONFIG, M = window.Maths;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const qEl = document.getElementById("q"), ansEl = document.getElementById("ans");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, readAloud = true;
  let vctx = null, W = 360, H = 220, DPR = 1, fx = [], clouds = [], lock = false, typed = "", lastBeep = 4;
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;

  /* ---------- a race ---------- */
  function start(sp) {
    const L = M.level(sp); R = M.rng(M.seedOf(sp));
    S = { spec: sp, L, Q: L.q || C.raceLength, pos: 0, target: 0, correct: 0, bonus: 0, mistakes: 0, streak: 0, best: 0, q: null, recent: [], choices: [],
      rivals: C.rivals.map((r, i) => ({ name: r.name, color: r.color, pos: 0, f: i ? C.rivalSpread : 1, wob: i * 2.1 })),
      phase: "count", count: 3.6, order: [], time: 0, turbo: 0, stall: 0, done: false, answered: 0 };
    paused = false; fx = []; lock = false; typed = ""; lastBeep = 4;
    clouds = Array.from({ length: 5 }, (_, i) => ({ x: Math.random(), y: 0.05 + Math.random() * 0.12, s: 0.6 + Math.random() * 0.6, v: 0.004 + Math.random() * 0.006 }));
    qEl.textContent = "Get ready…"; qEl.className = "q ready"; ansEl.innerHTML = ""; ansEl.className = "ans";
    resize(); changed();
  }
  function changed() { on.change && on.change({ correct: S.correct, Q: S.Q, mistakes: S.mistakes, streak: S.streak, phase: S.phase }); }
  function next() {
    S.q = M.question(S.L, R, S.recent); S.recent.push(S.q.key); if (S.recent.length > 6) S.recent.shift();
    lock = false; typed = "";
    qEl.className = "q pop"; qEl.textContent = S.q.text; void qEl.offsetWidth; qEl.className = "q";
    if (S.L.input === "pad") pad(); else { S.choices = M.choices(S.q, S.L, R); buttons(); }
    if (readAloud && S.L.read) Sound.say([S.q.say + "?"]);
  }
  function buttons() {
    ansEl.className = "ans ch" + S.choices.length;
    ansEl.innerHTML = S.choices.map((v, i) => `<button class="choice" data-i="${i}">${v}</button>`).join("");
    ansEl.querySelectorAll(".choice").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); pickChoice(+b.dataset.i); }));
  }
  function pad() {
    ansEl.className = "ans pad";
    ansEl.innerHTML = `<div class="typed" id="typed"><span>?</span></div>` + [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"].map(k => `<button class="key ${k === "✓" ? "ok" : k === "⌫" ? "del" : ""}" data-k="${k}">${k}</button>`).join("");
    ansEl.querySelectorAll(".key").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); key(b.dataset.k); }));
  }
  function showTyped(cls = "") { const t = document.getElementById("typed"); if (t) { t.className = "typed " + cls; t.innerHTML = `<span>${typed || "?"}</span>`; } }
  function key(k) {
    if (!S || S.phase !== "race" || lock || paused) return;
    if (k === "⌫") { typed = typed.slice(0, -1); Sound.play("tap"); showTyped(); return; }
    if (k === "✓") { if (typed) check(+typed); return; }
    if (typed.length >= 3) return;
    typed += k; Sound.play("tap"); showTyped();
    // check by itself once enough digits are typed
    if (typed.length >= String(S.q.answer).length) check(+typed);
  }
  function check(v) {
    if (v === S.q.answer) { showTyped("right"); right(); }
    else { showTyped("wrong"); wrong(); lock = true; setTimeout(() => { lock = false; typed = ""; showTyped(); }, 450); }
  }
  function pickChoice(i) {
    if (!S || S.phase !== "race" || lock || paused) return;
    const b = ansEl.querySelector(`[data-i="${i}"]`); if (!b || b.disabled) return;
    if (S.choices[i] === S.q.answer) { b.classList.add("right"); right(); }
    else { b.classList.add("wrong"); b.disabled = true; wrong(); }
  }
  function right() {
    lock = true; S.correct++; S.answered++; S.streak++; S.best = Math.max(S.best, S.streak);
    const tb = C.turboEvery && S.streak % C.turboEvery === 0;
    if (tb) { S.bonus += 0.5; S.turbo = 1.3; Sound.play("turbo"); burstAt(carX(S.pos) - 30, laneY(2), ["#ffd23f", "#ff9a1f", "#ff5468"], 18); }
    else Sound.play("right", S.streak);
    S.target = Math.min(1, (S.correct + S.bonus) / S.Q);
    changed();
    if (S.target < 1) setTimeout(() => { if (S && S.phase === "race") next(); }, 420);
    else { qEl.textContent = "🏁"; setTimeout(() => { if (S.phase === "race") ansEl.innerHTML = ""; }, 300); }
  }
  function wrong() {
    S.mistakes++; S.streak = 0; S.stall = 0.7; Sound.play("wrong"); changed();
    qEl.classList.remove("shake"); void qEl.offsetWidth; qEl.classList.add("shake");
  }
  addEventListener("keydown", e => {
    if (!S || document.body.dataset.at !== "play" || !document.getElementById("wrap").hidden) return;
    if (S.L.input === "pad") { if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("⌫"); else if (e.key === "Enter") key("✓"); }
    else if (/^[1-4]$/.test(e.key)) pickChoice(+e.key - 1);
  });

  /* ---------- layout ---------- */
  let L = null;
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(150, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    const roadT = H * 0.34, roadB = H * 0.94, lh = (roadB - roadT) / 3;
    L = { roadT, roadB, lh, x0: Math.max(46, W * 0.1), x1: W - Math.max(40, W * 0.07), car: Math.min(lh * 1.6, W * 0.2, 140) };
    if (S) try { render(); } catch (e) {}
  }
  addEventListener("resize", () => { if (S) resize(); });
  const laneY = i => L.roadT + L.lh * (i + 0.78);
  const carX = p => L.x0 + (L.x1 - L.x0) * Math.min(1.08, p);

  /* ---------- the clock ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S || !L) return;
    const live = !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden;
    if (live) tick(dt);
    try { render(); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);
  function tick(dt) {
    clouds.forEach(c => { c.x += c.v * dt * (S.phase === "race" ? 3 : 1); if (c.x > 1.15) c.x = -0.15; });
    fx.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; }); fx = fx.filter(p => p.t < p.life);
    if (S.phase === "count") {
      S.count -= dt; const n = Math.ceil(S.count - 0.6);
      if (n < lastBeep && n >= 0) { lastBeep = n; Sound.play(n === 0 ? "go" : "beep"); }
      if (S.count <= 0.6) { S.phase = "race"; changed(); next(); }
      return;
    }
    S.time += dt;
    if (S.turbo > 0) S.turbo -= dt; if (S.stall > 0) S.stall -= dt;
    // you: glide toward the next step (faster in a turbo)
    const v = (S.turbo > 0 ? 0.42 : 0.22) * (S.stall > 0 ? 0.3 : 1);
    if (S.pos < S.target) S.pos = Math.min(S.target, S.pos + v * dt);
    if (S.turbo > 0 && Math.random() < 0.6) fx.push({ x: carX(S.pos) - L.car * 0.55, y: laneY(2) - L.car * 0.12 + (Math.random() - 0.5) * 8, vx: -120 - Math.random() * 80, vy: (Math.random() - 0.5) * 30, c: Math.random() < 0.5 ? "#ffd23f" : "#ff9a1f", t: 0, life: 0.35, r: 4 + Math.random() * 4 });
    // rivals: a steady pace with a little wobble so it looks like real driving
    S.rivals.forEach((r, i) => {
      if (r.pos >= 1 && S.order.includes(r.name)) { r.pos = Math.min(1.08, r.pos + dt * 0.05); return; }
      if (S.phase === "race" || S.phase === "done") r.pos += dt / (S.Q * S.L.pace * r.f) * (1 + 0.14 * Math.sin(S.time * 0.8 + r.wob));
      if (r.pos >= 1 && !S.order.includes(r.name)) { S.order.push(r.name); Sound.play("whoosh"); }
    });
    if (S.phase === "race" && S.pos >= 1 && !S.order.includes("you")) {
      S.order.push("you"); S.phase = "done"; S.done = true; changed();
      const place = S.order.indexOf("you") + 1;
      Sound.play(place === 1 ? "win" : "finish"); burstAt(carX(1), laneY(2) - 20, null, 80);
      if (readAloud) Sound.say([["You won the race!", "Second place! Well done!", "Third place! You finished!"][place - 1]]);
      qEl.textContent = ["1st place!", "2nd place!", "3rd place!"][place - 1]; qEl.className = "q place p" + place; ansEl.innerHTML = "";
      setTimeout(() => on.win && on.win(result(place)), 2000);
    }
    if (S.phase === "done") { S.pos = Math.min(1.08, S.pos + dt * 0.08); }
  }
  function result(place) {
    const stars = place === 1 ? (S.mistakes <= 2 ? 3 : 2) : place === 2 ? 2 : 1;
    return { spec: S.spec, place, stars, mistakes: S.mistakes, answered: S.answered, best: S.best, time: Math.round(S.time), name: S.L.name || "" };
  }

  /* ---------- drawing ---------- */
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // sky, clouds, hills
    let g = ctx.createLinearGradient(0, 0, 0, L.roadT); g.addColorStop(0, "#8fd3ff"); g.addColorStop(1, "#d8f1ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, L.roadT);
    clouds.forEach(c => { const x = c.x * W, y = c.y * H, r = 12 * c.s * (H / 220); ctx.fillStyle = "rgba(255,255,255,.95)"; [[0, 0, 1], [r, -r * 0.4, 1.2], [r * 2.1, 0, 0.9]].forEach(([dx, dy, k]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, r * k, 0, 7); ctx.fill(); }); });
    ctx.fillStyle = "#7fcf6a"; ctx.beginPath(); ctx.moveTo(0, L.roadT); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, L.roadT - 14 - Math.sin(x / 70) * 10 - Math.sin(x / 31) * 4); ctx.lineTo(W, L.roadT); ctx.fill();
    ctx.fillStyle = "#5cb85c"; ctx.fillRect(0, L.roadT - 6, W, 8);
    // trees along the back
    for (let x = 20; x < W; x += 74) { const y = L.roadT - 4; ctx.fillStyle = "#8b5a2b"; ctx.fillRect(x - 2, y - 12, 4, 12); ctx.fillStyle = "#2e9e4f"; ctx.beginPath(); ctx.arc(x, y - 18, 10, 0, 7); ctx.fill(); }
    // the road, lanes, start and finish
    ctx.fillStyle = "#5b5f6e"; ctx.fillRect(0, L.roadT, W, L.roadB - L.roadT);
    ctx.fillStyle = "#4fae4f"; ctx.fillRect(0, L.roadB, W, H - L.roadB);
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.5; ctx.setLineDash([18, 14]);
    for (let i = 1; i < 3; i++) { const y = L.roadT + L.lh * i; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.setLineDash([]);
    ctx.fillStyle = "#fff"; ctx.fillRect(L.x0 - 2, L.roadT, 4, L.roadB - L.roadT);
    const sq = Math.max(6, L.lh / 4); for (let y = L.roadT, r = 0; y < L.roadB; y += sq, r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (r + c) % 2 ? "#222" : "#fff"; ctx.fillRect(L.x1 + c * sq, y, sq, Math.min(sq, L.roadB - y)); }
    // finish flags
    const fx0 = L.x1 + sq; ctx.strokeStyle = "#333"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx0, L.roadT); ctx.lineTo(fx0, L.roadT - 34); ctx.stroke();
    const wv = Math.sin(performance.now() / 200) * 3; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = (r + c) % 2 ? "#222" : "#fff"; ctx.fillRect(fx0 + c * 5, L.roadT - 34 + r * 5 + (c * wv) / 4, 5, 5); }
    // step dots along your lane: one per right answer needed
    for (let i = 1; i <= S.Q; i++) { const x = L.x0 + (L.x1 - L.x0) * i / S.Q, y = L.roadB - 5; ctx.fillStyle = S.pos >= i / S.Q - 1e-6 ? "#ffd23f" : "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
    // rivals then you
    const t = performance.now() / 1000;
    S.rivals.forEach((r, i) => { drawVehicle("racer", carX(r.pos), laneY(i), L.car, r.color, t + i, S.phase !== "count", false); tag(r.name, carX(r.pos), laneY(i) - L.car * 0.5, "rgba(0,0,0,.45)"); });
    const shake = S.stall > 0 ? Math.sin(t * 60) * 2 : 0;
    drawVehicle(theme.kind, carX(S.pos) + shake, laneY(2), L.car, theme.color, t, S.phase !== "count", S.turbo > 0);
    tag("You", carX(S.pos), laneY(2) - L.car * (theme.kind === "bus" ? 0.6 : 0.52), "#ff7a45");
    if (S.stall > 0) for (let k = 0; k < 2; k++) { ctx.fillStyle = `rgba(120,120,120,${0.5 * S.stall})`; ctx.beginPath(); ctx.arc(carX(S.pos) - L.car * 0.5 - k * 10, laneY(2) - 10 - k * 6 - (0.7 - S.stall) * 20, 6 + k * 3, 0, 7); ctx.fill(); }
    fx.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c; if (p.r) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); } else ctx.fillRect(p.x, p.y, 5, 8); }); ctx.globalAlpha = 1;
    // streak / turbo badge
    if (S.phase === "race" && S.streak >= 2) { const txt = S.turbo > 0 ? "TURBO!" : `🔥 ${S.streak}`; ctx.font = `900 ${Math.round(Math.min(22, H * 0.1))}px ${FONT}`; ctx.textAlign = "right"; ctx.textBaseline = "top"; ctx.lineWidth = 4; ctx.strokeStyle = "#2a2440"; ctx.strokeText(txt, W - 10, 8); ctx.fillStyle = S.turbo > 0 ? "#ffd23f" : "#fff"; ctx.fillText(txt, W - 10, 8); }
    // countdown
    if (S.phase === "count") {
      const n = Math.ceil(S.count - 0.6), txt = n > 0 ? String(n) : "GO!", u = (S.count - 0.6) % 1, sc = 1 + (u > 0 ? u : 0) * 0.4;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(sc, sc); ctx.font = `900 ${Math.round(H * 0.42)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 10; ctx.strokeStyle = "#2a2440"; ctx.strokeText(txt, 0, 0); ctx.fillStyle = n > 0 ? "#fff" : "#2fbf71"; ctx.fillText(txt, 0, 0); ctx.restore();
    }
  }
  function tag(txt, x, y, bg) {
    ctx.font = `900 ${Math.round(Math.max(10, L.lh * 0.28))}px ${FONT}`; const w = ctx.measureText(txt).width + 10, h = Math.max(14, L.lh * 0.36);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, h / 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x, y - h / 2 + 1);
  }
  // a vehicle facing right, its wheels on the road at (x, y), s = its length
  function drawVehicle(kind, x, y, s, col, t, moving, boost) {
    const c = vctx || ctx, k = s / 100, INK = "#2a2440", spin = moving ? t * 14 : 0;
    c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = "round"; c.lineWidth = 3;
    const fillS = f => { c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.stroke(); };
    const wheel = (wx, r) => { c.beginPath(); c.arc(wx, -r, r, 0, 7); fillS("#2a2440"); c.beginPath(); c.arc(wx, -r, r * 0.45, 0, 7); c.fillStyle = "#c9cdd8"; c.fill(); c.strokeStyle = "#7a8090"; c.lineWidth = 2; c.beginPath(); c.moveTo(wx + Math.cos(spin) * r * 0.42, -r + Math.sin(spin) * r * 0.42); c.lineTo(wx - Math.cos(spin) * r * 0.42, -r - Math.sin(spin) * r * 0.42); c.stroke(); c.lineWidth = 3; };
    const flame = (fx0, fy, big) => { const L2 = big ? 34 + Math.random() * 10 : 12 + Math.random() * 5; c.beginPath(); c.moveTo(fx0, fy - 7); c.quadraticCurveTo(fx0 - L2 * 0.6, fy - 9, fx0 - L2, fy); c.quadraticCurveTo(fx0 - L2 * 0.6, fy + 9, fx0, fy + 7); c.closePath(); c.fillStyle = "#ff9a1f"; c.fill(); c.beginPath(); c.moveTo(fx0, fy - 4); c.quadraticCurveTo(fx0 - L2 * 0.35, fy - 4, fx0 - L2 * 0.55, fy); c.quadraticCurveTo(fx0 - L2 * 0.35, fy + 4, fx0, fy + 4); c.closePath(); c.fillStyle = "#ffe066"; c.fill(); };
    c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(0, 0, 46, 5, 0, 0, 7); c.fill();
    if (kind === "racer") {
      if (boost) flame(-48, -14, true);
      c.beginPath(); c.moveTo(-48, -10); c.lineTo(-46, -24); c.lineTo(-22, -26); c.quadraticCurveTo(-8, -40, 10, -30); c.lineTo(40, -22); c.quadraticCurveTo(50, -18, 50, -10); c.closePath(); fillS(col);
      c.beginPath(); c.moveTo(-6, -29); c.quadraticCurveTo(2, -37, 12, -29); c.closePath(); c.fillStyle = "#bfe6ff"; c.fill(); c.stroke();
      c.beginPath(); c.rect(-52, -34, 10, 6); fillS(col); c.beginPath(); c.moveTo(-46, -28); c.lineTo(-44, -24); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(-14, -18, 6, 0, 7); c.fill();
      wheel(-30, 10); wheel(32, 10);
    } else if (kind === "jeep") {
      if (boost) flame(-46, -18, true);
      c.beginPath(); c.roundRect(-44, -36, 88, 24, 5); fillS(col); c.beginPath(); c.moveTo(-20, -36); c.lineTo(-14, -52); c.lineTo(16, -52); c.lineTo(22, -36); c.closePath(); fillS(col);
      c.beginPath(); c.moveTo(-12, -38); c.lineTo(-8, -49); c.lineTo(14, -49); c.lineTo(18, -38); c.closePath(); c.fillStyle = "#bfe6ff"; c.fill(); c.stroke();
      c.beginPath(); c.arc(-48, -28, 9, 0, 7); fillS("#2a2440"); wheel(-26, 13); wheel(28, 13);
    } else if (kind === "bus") {
      if (boost) flame(-50, -20, true);
      c.beginPath(); c.roundRect(-50, -54, 100, 44, 8); fillS(col); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-42 + i * 20, -48, 15, 14, 3); c.fillStyle = "#bfe6ff"; c.fill(); c.stroke(); }
      c.beginPath(); c.roundRect(38, -48, 10, 22, 2); c.fillStyle = "#bfe6ff"; c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(-50, -26, 100, 3);
      wheel(-30, 10); wheel(30, 10);
    } else if (kind === "tractor") {
      if (boost) flame(-46, -20, true);
      c.beginPath(); c.roundRect(-10, -34, 52, 18, 4); fillS(col); c.beginPath(); c.roundRect(-30, -62, 30, 40, 4); fillS(col);
      c.beginPath(); c.roundRect(-25, -57, 20, 16, 3); c.fillStyle = "#bfe6ff"; c.fill(); c.stroke(); c.beginPath(); c.rect(26, -46, 5, 12); fillS("#555");
      wheel(-22, 20); wheel(32, 11);
    } else if (kind === "rocket") {
      const bob = Math.sin(t * 5) * 2; c.translate(0, -18 + bob);
      flame(-40, 0, boost);
      c.beginPath(); c.moveTo(-40, -12); c.lineTo(20, -12); c.quadraticCurveTo(48, -10, 54, 0); c.quadraticCurveTo(48, 10, 20, 12); c.lineTo(-40, 12); c.closePath(); fillS(col);
      c.beginPath(); c.moveTo(-40, -12); c.lineTo(-50, -26); c.lineTo(-28, -12); c.closePath(); fillS("#ff5468"); c.beginPath(); c.moveTo(-40, 12); c.lineTo(-50, 26); c.lineTo(-28, 12); c.closePath(); fillS("#ff5468");
      c.beginPath(); c.moveTo(34, -8); c.quadraticCurveTo(54, 0, 34, 8); c.closePath(); c.fillStyle = "#ff5468"; c.fill();
      c.beginPath(); c.arc(10, 0, 7, 0, 7); c.fillStyle = "#7cc4ff"; c.fill(); c.stroke();
    } else if (kind === "ufo") {
      const bob = Math.sin(t * 4) * 3; c.translate(0, -22 + bob); if (boost) flame(-46, 0, true);
      c.beginPath(); c.ellipse(0, -6, 18, 16, 0, Math.PI, 0); c.fillStyle = "rgba(170,230,255,.9)"; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, 2, 48, 12, 0, 0, 7); fillS(col);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-32 + i * 16, 4, 3.5, 0, 7); c.fillStyle = Math.floor(t * 6 + i) % 2 ? "#ffd23f" : "#fff"; c.fill(); }
      c.fillStyle = "rgba(255,255,170,.25)"; c.beginPath(); c.moveTo(-14, 12); c.lineTo(14, 12); c.lineTo(22, 22 - bob); c.lineTo(-22, 22 - bob); c.closePath(); c.fill();
    }
    c.restore();
  }
  function burstAt(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 260; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 380, c: cols[i % cols.length], t: 0, life: 1.4 }); } }

  return {
    on, start, resize,
    snapshot() { return null; }, resume() {},
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    setRead(v) { readAloud = v; },
    pause(p) { paused = p; },
    // draw a vehicle on another canvas (the garage shop)
    thumb(c2, kind, x, y, s, col) { vctx = c2; try { drawVehicle(kind, x, y, s, col, 0, false, false); } finally { vctx = null; } },
    // testing: answer the current question right (or wrong), skip the countdown
    answerRight() { if (!S || S.phase !== "race" || lock) return false; if (S.L.input === "pad") { String(S.q.answer).split("").forEach(d => key(d)); } else pickChoice(S.choices.indexOf(S.q.answer)); return true; },
    answerWrong() { if (!S || S.phase !== "race" || lock) return false; if (S.L.input === "pad") { const a = S.q.answer, w = String(a + 1).length === String(a).length ? a + 1 : a - 1; String(w).split("").forEach(d => key(d)); } else pickChoice(S.choices.findIndex(v => v !== S.q.answer)); return true; },
    go() { if (S && S.phase === "count") S.count = 0.61; },
    get state() { return S; }, get paused() { return paused; }, get locked() { return lock; }
  };
})();
