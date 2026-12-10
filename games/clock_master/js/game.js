/* CLOCK MASTER — the board. A big friendly clock (short red hour hand, long blue minute hand) and, below it, the
   question and answers. Three kinds of question:
     read:    the clock shows a time; pick the right words (or digital time) from big buttons
     set:     the voice asks for a time ("Bedtime is at 8 o'clock. Show 8 o'clock!"); drag the hands, tap Check.
              The hands are geared like a real clock: wind the minute hand past 12 and the hour moves on.
     digital: a digital time is shown; pick the clock face that matches
   A wrong answer is greyed out and the voice says which hand to look at; after two misses on a set question,
   faint hands show where to go. A play is GAME_CONFIG.questionsPerGame questions; fewer misses, more stars. */
window.Game = (() => {
  const C = window.GAME_CONFIG, K = window.Clock, PH = window.Phrases;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const qEl = document.getElementById("q"), ansEl = document.getElementById("ans");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 400, DPR = 1, fx = [], T = 0, drag = null, lay = { cx: 180, cy: 200, r: 150 };
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const TAU = Math.PI * 2;

  /* ---------- a play ---------- */
  function start(sp) {
    const L = K.level(sp); R = K.rng(K.seedOf(sp));
    S = { spec: sp, L, qs: K.game(L, R), qi: 0, q: null, mistakes: 0, right: 0, time: 0, done: false, lock: false, gen: (S ? S.gen : 0) + 1, set: { h: 12, m: 0 }, miss: 0, glow: null, glowT: 0, pop: 0 };
    paused = false; fx = []; drag = null;
    resize(); next();
  }
  function next() {
    const q = S.qs[S.qi]; S.q = q; S.miss = 0; S.lock = false; S.glow = null; S.pop = 1; S.set = { h: 12, m: 0 };
    const L = S.L, w = K.words(q.h, q.m);
    qEl.className = "q " + q.type; ansEl.className = "ans"; ansEl.innerHTML = "";
    if (q.type === "read") {
      qEl.textContent = PH.askRead();
      ansEl.classList.add("wordy", "ch" + q.choices.length);
      ansEl.innerHTML = q.choices.map((c, i) => `<button class="choice" data-i="${i}">${K.label(L, c.h, c.m)}${L.show === "both" ? `<small>${K.digital(c.h, c.m)}</small>` : ""}</button>`).join("");
      Sound.say([PH.askRead()]);
    } else if (q.type === "digital") {
      qEl.textContent = PH.askDigitalText();
      ansEl.classList.add("clocks");
      ansEl.innerHTML = q.choices.map((c, i) => `<button class="choice clk" data-i="${i}"><canvas></canvas></button>`).join("");
      requestAnimationFrame(() => ansEl.querySelectorAll(".clk").forEach((b, i) => miniClock(b.querySelector("canvas"), q.choices[i])));
      Sound.say([PH.askDigital(w)]);
    } else {
      qEl.innerHTML = (q.routine ? `<span class="rt">${q.routine.e}</span>` : "") + `<span>${PH.showText(w)}</span>`;
      ansEl.classList.add("check");
      ansEl.innerHTML = `<button class="btn green big" id="chk">Check ✓</button>`;
      ansEl.querySelector("#chk").addEventListener("click", () => { Sound.unlock(); check(); });
      Sound.say(PH.askSet(q, w));
    }
    ansEl.querySelectorAll(".choice").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); pick(+b.dataset.i, b); }));
    changed();
  }
  function changed() { on.change && on.change({ n: S.qi + 1, of: S.qs.length, mistakes: S.mistakes }); }

  function pick(i, b) {
    if (!S || S.lock || paused || S.done) return;
    const q = S.q, c = q.choices[i];
    if (K.same(c, q)) { b.classList.add("right"); right(); return; }
    b.classList.add("wrong"); b.disabled = true; S.mistakes++; S.miss++;
    // which hand gives it away?
    const hand = c.m !== q.m ? "min" : "hour";
    S.glow = q.type === "read" ? hand : null; S.glowT = 2.2;
    Sound.play("oops"); Voice.stop(); Sound.say(PH.wrongRead(hand, q.type));
    changed();
  }
  function check() {
    if (!S || S.lock || paused || S.done || S.q.type !== "set") return;
    const q = S.q, s = S.set;
    if (s.h === q.h && s.m === q.m) { const b = document.getElementById("chk"); if (b) b.classList.add("ok"); right(); return; }
    S.mistakes++; S.miss++; Sound.play("oops"); qEl.classList.remove("shake"); void qEl.offsetWidth; qEl.classList.add("shake");
    const hint = s.m === q.m ? "hour" : s.h === q.h || S.L.steps.length === 1 ? "min" : null;
    Voice.stop(); Sound.say(PH.wrongSet(K.words(s.h, s.m), hint, S.miss >= 2));
    changed();
  }
  async function right() {
    const gen = S.gen, q = S.q; S.lock = true; S.right++; S.glow = null;
    if (q.type === "set") S.set = { h: q.h, m: q.m };
    Sound.play("found", Math.min(9, S.right)); burst(lay.cx, lay.cy - lay.r * 0.2, null, 22);
    Voice.stop(); await Sound.say([PH.right(K.words(q.h, q.m), R)]);
    await wait(450); if (!S || S.gen !== gen) return;
    while (paused) { await wait(200); if (!S || S.gen !== gen) return; }
    if (S.qi < S.qs.length - 1) { S.qi++; next(); } else finish();
  }
  function finish() {
    S.done = true; const m = S.mistakes, stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    Sound.play("win"); for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (0.15 + 0.175 * k), H * 0.3, null, 24), k * 110);
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, questions: S.qs.length, time: S.time, kind: S.L.kind, name: S.L.name }), 700);
  }

  /* ---------- dragging the hands (set questions) ---------- */
  function pt(e) { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  const angOf = q => { let a = Math.atan2(q.x - lay.cx, -(q.y - lay.cy)); return a < 0 ? a + TAU : a; };
  const angDiff = (a, b) => { const d = Math.abs(a - b) % TAU; return Math.min(d, TAU - d); };
  const minStep = () => { const s = S.L.steps; if (s.length === 1) return 60; let g = 60; for (let i = 1; i < s.length; i++) g = Math.min(g, s[i] - s[i - 1]); return g; };
  cv.addEventListener("pointerdown", e => {
    if (!S || S.done || paused || S.lock || S.q.type !== "set") return;
    Sound.unlock(); const q = pt(e), d = Math.hypot(q.x - lay.cx, q.y - lay.cy); if (d > lay.r * 1.15) return;
    const a = angOf(q), A = K.angles(S.set.h, S.set.m), lockMin = minStep() >= 60;
    // the hand nearest the finger (inside the hour hand's reach, the hour hand wins ties)
    let hand = angDiff(a, A.hour) < angDiff(a, A.min) ? "hour" : "min";
    if (angDiff(a, A.hour) < 0.5 && d < lay.r * 0.55) hand = "hour";
    if (lockMin) hand = "hour";
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    drag = { id: e.pointerId, hand }; Sound.play("pick"); move(q);
  });
  cv.addEventListener("pointermove", e => { if (drag && e.pointerId === drag.id) move(pt(e)); });
  const end = e => { if (drag && e.pointerId === drag.id) { drag = null; Sound.play("tick"); Voice.stop(); Sound.say([K.words(S.set.h, S.set.m)]); } };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  function move(q) {
    const a = angOf(q), s = S.set;
    if (drag.hand === "min") {
      const st = minStep(); let m = Math.round(a / TAU * 60 / st) * st % 60; if (!S.L.steps.includes(m)) return;
      if (m !== s.m) {
        if (s.m >= 45 && m <= 15 && m < s.m) s.h = K.nextH(s.h);          // wound forward past 12
        else if (s.m <= 15 && m >= 45 && m > s.m) s.h = K.wrapH(s.h - 1);  // wound back past 12
        s.m = m; Sound.play("tick");
      }
    } else {
      let h = Math.round(a / TAU * 12 - s.m / 60); h = K.wrapH(h === 0 ? 12 : h);
      if (h !== s.h) { s.h = h; Sound.play("tick"); }
    }
  }

  /* ---------- drawing ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(200, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    lay = { cx: W / 2, cy: H / 2 - 4, r: Math.min(W * 0.44, H * 0.44) };
    if (S && S.q && S.q.type === "digital") ansEl.querySelectorAll(".clk").forEach((bt, i) => miniClock(bt.querySelector("canvas"), S.q.choices[i]));
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });

  function hand(c, a, len, w, col, glow) {
    c.save(); c.rotate(a);
    if (glow) { c.shadowColor = "#ffe066"; c.shadowBlur = w * 3; }
    c.fillStyle = col; c.strokeStyle = "rgba(30,20,40,.35)"; c.lineWidth = Math.max(1.5, w * 0.12);
    c.beginPath(); c.moveTo(-w / 2, w * 0.9); c.lineTo(-w / 2, -len + w * 1.1); c.lineTo(0, -len); c.lineTo(w / 2, -len + w * 1.1); c.lineTo(w / 2, w * 0.9); c.arc(0, w * 0.9, w / 2, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  // a clock face centred at (x, y), radius r, showing h:m
  function face(c, x, y, r, h, m, o = {}) {
    const th = o.theme || theme;
    c.save(); c.translate(x, y);
    c.fillStyle = "rgba(30,20,40,.18)"; c.beginPath(); c.arc(r * 0.03, r * 0.06, r * 1.05, 0, TAU); c.fill();
    c.fillStyle = th.rim; c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.fill();
    c.fillStyle = th.face; c.beginPath(); c.arc(0, 0, r * 0.92, 0, TAU); c.fill();
    if (o.halves) {
      c.fillStyle = th.dark ? "rgba(255,200,61,.12)" : "rgba(61,139,255,.09)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.92, -Math.PI / 2, Math.PI / 2); c.fill();
      c.fillStyle = th.dark ? "rgba(255,120,80,.12)" : "rgba(255,122,69,.09)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.92, Math.PI / 2, Math.PI * 1.5); c.fill();
      c.font = `800 ${r * 0.1}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = th.dark ? "rgba(255,255,255,.55)" : "rgba(42,36,64,.4)";
      c.fillText("past", r * 0.3, r * 0.14); c.fillText("to", -r * 0.3, r * 0.14);
    }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; c.strokeStyle = th.num; c.globalAlpha = big ? 0.75 : 0.3; c.lineWidth = big ? r * 0.025 : r * 0.012; c.beginPath(); c.moveTo(Math.sin(a) * r * 0.86, -Math.cos(a) * r * 0.86); c.lineTo(Math.sin(a) * r * (big ? 0.78 : 0.82), -Math.cos(a) * r * (big ? 0.78 : 0.82)); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = th.num; c.font = `900 ${r * 0.19}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; c.fillText(i, Math.sin(a) * r * 0.64, -Math.cos(a) * r * 0.64 + r * 0.01); }
    if (o.ghost) { const G = K.angles(o.ghost.h, o.ghost.m); c.globalAlpha = 0.25; hand(c, G.hour, r * 0.48, r * 0.1, th.hour); hand(c, G.min, r * 0.76, r * 0.07, th.min); c.globalAlpha = 1; }
    const A = K.angles(h, m);
    hand(c, A.hour, r * 0.48, r * 0.1, th.hour, o.glow === "hour");
    hand(c, A.min, r * 0.76, r * 0.07, th.min, o.glow === "min");
    c.fillStyle = th.rim; c.beginPath(); c.arc(0, 0, r * 0.07, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, r * 0.03, 0, TAU); c.fill();
    c.restore();
  }
  function miniClock(k, t) {
    const n = ansEl.querySelectorAll(".clk").length || 3, s = Math.max(60, Math.min(170, (ansEl.clientWidth - 10 * (n - 1)) / n - 14));
    k.width = Math.round(s * DPR); k.height = Math.round(s * DPR); k.style.width = s + "px"; k.style.height = s + "px";
    const g = k.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, s, s); face(g, s / 2, s / 2, s * 0.44, t.h, t.m);
  }

  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) { T += dt; if (!S.done) S.time += dt; S.glowT = Math.max(0, S.glowT - dt); if (!S.glowT) S.glow = null; S.pop = Math.max(0, S.pop - dt * 3); }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, W, H);
    if (!S || !S.q) return;
    const q = S.q, sc = 1 + Math.sin(S.pop * Math.PI) * 0.03;
    ctx.save(); ctx.translate(lay.cx, lay.cy); ctx.scale(sc, sc); ctx.translate(-lay.cx, -lay.cy);
    if (q.type === "digital") {
      // a digital clock
      const w = Math.min(W * 0.8, lay.r * 2.2), h = w * 0.42, x = lay.cx - w / 2, y = lay.cy - h / 2;
      ctx.fillStyle = "rgba(30,20,40,.2)"; ctx.beginPath(); ctx.roundRect(x + 4, y + 8, w, h, 26); ctx.fill();
      ctx.fillStyle = theme.rim; ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.fill();
      ctx.fillStyle = "#1a2a22"; ctx.beginPath(); ctx.roundRect(x + w * 0.05, y + h * 0.12, w * 0.9, h * 0.76, 16); ctx.fill();
      ctx.fillStyle = "#7dffa8"; ctx.shadowColor = "#7dffa8"; ctx.shadowBlur = 14; ctx.font = `900 ${h * 0.56}px ui-monospace, "SF Mono", Menlo, monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(K.digital(q.h, q.m), lay.cx, lay.cy + h * 0.02); ctx.shadowBlur = 0;
    } else {
      const showH = q.type === "set" ? S.set.h : q.h, showM = q.type === "set" ? S.set.m : q.m;
      face(ctx, lay.cx, lay.cy, lay.r, showH, showM, { halves: S.L.halves, glow: S.glow || (drag ? drag.hand : null), ghost: q.type === "set" && S.miss >= 2 ? q : null });
    }
    ctx.restore();
    const gap = 16, x0 = W / 2 - (S.qs.length - 1) * gap / 2;
    for (let i = 0; i < S.qs.length; i++) { ctx.fillStyle = i < S.qi || (i === S.qi && S.lock) ? "#2fbf71" : i === S.qi ? "#ffc83d" : theme.dark ? "rgba(255,255,255,.3)" : "rgba(42,36,64,.18)"; ctx.beginPath(); ctx.arc(x0 + i * gap, H - 10, 5, 0, TAU); ctx.fill(); }
    fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 8); ctx.fillRect(-4, -2.5, 8, 5); ctx.restore(); });
    ctx.globalAlpha = 1;
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 240; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, c: cols[i % cols.length], t: 0, life: 1.1 }); } }
  requestAnimationFrame(frame);

  return {
    on, start, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; if (p) drag = null; },
    stop() { if (S) S.gen++; S = null; },
    // a clock on another canvas (logo, shop)
    clockOn(c2, x, y, r, h, m, themeId) { face(c2, x, y, r, h, m, { theme: C.themes.find(t => t.id === themeId) || theme }); },
    // testing
    answerRight() { if (!S || S.lock) return false; const q = S.q; if (q.type === "set") { S.set = { h: q.h, m: q.m }; check(); } else { const i = q.choices.findIndex(c => K.same(c, q)); pick(i, ansEl.querySelectorAll(".choice")[i]); } return true; },
    answerWrong() { if (!S || S.lock) return false; const q = S.q; if (q.type === "set") { S.set = { h: K.nextH(q.h), m: q.m }; check(); } else { const i = q.choices.findIndex((c, k) => !K.same(c, q) && !ansEl.querySelectorAll(".choice")[k].disabled); pick(i, ansEl.querySelectorAll(".choice")[i]); } return true; },
    handPoint(h, m) { const A = K.angles(h, m); return { hour: { x: lay.cx + Math.sin(A.hour) * lay.r * 0.4, y: lay.cy - Math.cos(A.hour) * lay.r * 0.4 }, min: { x: lay.cx + Math.sin(A.min) * lay.r * 0.7, y: lay.cy - Math.cos(A.min) * lay.r * 0.7 }, c: lay }; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
