/* WORLD EXPLORER — the board: a world map drawn in code. Three kinds of question:
     find:   "Where is Africa?" — tap the place on the map
     name:   a place glows — pick its name from the buttons
     animal: "Where do kangaroos live?" — tap the place; the animal's sticker stays on the map
   On a narrow screen the map is bigger than the screen: drag it sideways to spin the world (it wraps round like a
   globe). A wrong tap flashes the place that was tapped and says its name; after two misses the right place
   glows and the map spins to it. Each place found stamps the passport. */
window.Game = (() => {
  const C = window.GAME_CONFIG, K = window.Places, Wd = window.WORLD, PH = window.Phrases;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const qEl = document.getElementById("q"), ansEl = document.getElementById("ans");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 400, DPR = 1, fx = [], T = 0;
  let k = 2, ox = 0, oy = 0, panTo = null, drag = null, spun = false;
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const EMO = `"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const TAU = Math.PI * 2, SPAN = Wd.top - Wd.bottom;

  /* ---------- a play ---------- */
  function start(sp) {
    const L = K.level(sp); R = K.rng(K.seedOf(sp));
    S = { spec: sp, L, qs: K.game(L, R), qi: 0, q: null, mistakes: 0, right: 0, time: 0, done: false, lock: false, gen: (S ? S.gen : 0) + 1, miss: 0, flash: null, glow: false, stickers: [], found: [], said: {}, pop: 0 };
    paused = false; fx = []; drag = null; panTo = null;
    resize(); centerOn(20); next();
  }
  function next() {
    const q = S.qs[S.qi]; S.q = q; S.miss = 0; S.lock = false; S.flash = null; S.glow = q.type === "name"; S.pop = 1;
    const p = K.byId(q.id);
    ansEl.className = "ans"; ansEl.innerHTML = ""; qEl.className = "q";
    if (q.type === "name") {
      qEl.textContent = PH.askNameText();
      ansEl.classList.add("names", "ch" + q.choices.length);
      ansEl.innerHTML = q.choices.map((id, i) => `<button class="choice" data-i="${i}">${K.byId(id).name}</button>`).join("");
      ansEl.querySelectorAll(".choice").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); pick(+b.dataset.i, b); }));
      if (!visible(p)) spinTo(p);
      Sound.say([PH.askName()]);
    } else if (q.type === "animal") {
      qEl.innerHTML = `<span class="em">${q.animal.e}</span><span>${PH.askAnimalText(q.animal)}</span>`;
      Sound.say([PH.askAnimal(q.animal)]);
    } else {
      qEl.innerHTML = `<span>${PH.askFindText(p)}</span>`;
      Sound.say([PH.askFind(p)]);
    }
    changed();
  }
  function changed() { on.change && on.change({ n: S.qi + 1, of: S.qs.length, mistakes: S.mistakes }); }

  // a tap on the map at screen point (x, y)
  function tap(x, y) {
    if (!S || S.lock || paused || S.done || S.q.type === "name") return;
    const { lon, lat } = toGeo(x, y); if (lat > Wd.top || lat < Wd.bottom) return;
    const q = S.q, target = K.byId(q.id);
    let hit = K.at(lon, lat);
    // a near miss on the target continent counts (little fingers)
    if (target.kind === "continent" && hit.id !== q.id && K.dist(q.id, lon, lat) * k < 16) hit = { id: q.id, kind: "continent" };
    if (hit.id === q.id) { right(); return; }
    S.mistakes++; S.miss++;
    const name = hit.kind === "island" ? hit.name : hit.id ? K.byId(hit.id).name : "a lake";
    S.flash = { id: hit.kind === "island" ? null : hit.id, name, t: 1.6, x, y };
    if (S.miss >= 2) { S.glow = true; if (!visible(target)) spinTo(target); }
    Sound.play("oops"); Voice.stop();
    Sound.say(PH.wrongTap(hit.kind === "island" ? hit.name : hit.id ? K.byId(hit.id).say : "a lake", q, S.miss >= 2, scrollable() && !visible(target)));
    changed();
  }
  function pick(i, b) {
    if (!S || S.lock || paused || S.done) return;
    const q = S.q, id = q.choices[i];
    if (id === q.id) { b.classList.add("right"); right(); return; }
    b.classList.add("wrong"); b.disabled = true; S.mistakes++; S.miss++;
    Sound.play("oops"); Voice.stop(); Sound.say(PH.wrongName(K.byId(id))); changed();
  }
  async function right() {
    const gen = S.gen, q = S.q, p = K.byId(q.id); S.lock = true; S.right++; S.glow = true; S.flash = null;
    if (q.type === "animal") S.stickers.push(q.animal);
    const first = !S.said[p.id]; S.said[p.id] = 1; if (!S.found.includes(p.id)) S.found.push(p.id);
    const sp = screenOf(p.at); Sound.play("found", Math.min(9, S.right)); burst(sp.x, sp.y, null, 26);
    Voice.stop(); await Sound.say(PH.right(q, p, first, R));
    await wait(350); if (!S || S.gen !== gen) return;
    while (paused) { await wait(200); if (!S || S.gen !== gen) return; }
    if (S.qi < S.qs.length - 1) { S.qi++; next(); } else finish();
  }
  function finish() {
    S.done = true; const m = S.mistakes, stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    Sound.play("win"); for (let i = 0; i < 5; i++) setTimeout(() => burst(W * (0.15 + 0.175 * i), H * 0.3, null, 24), i * 110);
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, questions: S.qs.length, time: S.time, kind: S.L.kind, name: S.L.name, found: S.found.slice(), animals: S.stickers.map(a => a.n) }), 700);
  }

  /* ---------- the map: size, spinning, tapping ---------- */
  const scrollable = () => 360 * k > W + 1;
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(200, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    const old = ox !== undefined && k ? centerLon() : 20;
    k = W >= H ? Math.min(W / 360, H * 0.94 / SPAN) : Math.min(H * 0.94 / SPAN, Math.max(W / 360, W / 120)); oy = (H - SPAN * k) / 2;
    if (!scrollable()) ox = (W - 360 * k) / 2; else centerOn(old);
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });
  const wrapX = () => { if (scrollable()) { const m = 360 * k; ox = ((ox % m) + m) % m - m; } };
  function centerOn(lon) { if (!scrollable()) { ox = (W - 360 * k) / 2; return; } ox = W / 2 - (lon + 180) * k; wrapX(); }
  function centerLon() { return ((((W / 2 - ox) / k) % 360) + 360) % 360 - 180; }
  function toGeo(x, y) { let lon = ((((x - ox) / k) % 360) + 360) % 360 - 180; return { lon, lat: Wd.top - (y - oy) / k }; }
  // the screen point of a place nearest the middle of the screen
  function screenOf([lon, lat]) { let x = ox + (lon + 180) * k; if (scrollable()) { const m = 360 * k; while (x < W / 2 - m / 2) x += m; while (x > W / 2 + m / 2) x -= m; } return { x, y: oy + (Wd.top - lat) * k }; }
  const visible = p => { const s = screenOf(p.at); return s.x > W * 0.15 && s.x < W * 0.85; };
  function spinTo(p) { if (!scrollable()) return; const s = screenOf(p.at); panTo = { from: ox, to: ox + (W / 2 - s.x), t: 0 }; }

  cv.addEventListener("pointerdown", e => {
    if (!S || paused) return; Sound.unlock();
    const b = cv.getBoundingClientRect(); drag = { id: e.pointerId, x0: e.clientX, ox0: ox, moved: false, bx: b.left, by: b.top };
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    e.preventDefault();
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) > 9) drag.moved = true;
    if (drag.moved && scrollable()) { ox = drag.ox0 + dx; panTo = null; spun = true; }
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; wrapX();
    if (!d.moved) tap(e.clientX - d.bx, e.clientY - d.by);
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", () => { drag = null; wrapX(); });

  /* ---------- drawing ---------- */
  function shape(c, P, dx, kk, ty) { c.moveTo(dx + (P[0][0] + 180) * kk, ty + (Wd.top - P[0][1]) * kk); for (let i = 1; i < P.length; i++) c.lineTo(dx + (P[i][0] + 180) * kk, ty + (Wd.top - P[i][1]) * kk); c.closePath(); }
  function landColor(th, id) { return th.land ? (id === "antarctica" ? "#f4f8ff" : th.land) : K.byId(id).color; }
  // the whole map onto a canvas: origin (x0, y0), scale kk; copies = x offsets to repeat it at
  function drawMap(c, th, x0, y0, kk, copies, o = {}) {
    for (const dx0 of copies) {
      const dx = x0 + dx0;
      c.strokeStyle = th.grid; c.lineWidth = 1;
      for (let lon = -150; lon < 180; lon += 30) { c.beginPath(); c.moveTo(dx + (lon + 180) * kk, y0); c.lineTo(dx + (lon + 180) * kk, y0 + SPAN * kk); c.stroke(); }
      for (let lat = -60; lat <= 60; lat += 30) { c.beginPath(); c.moveTo(dx, y0 + (Wd.top - lat) * kk); c.lineTo(dx + 360 * kk, y0 + (Wd.top - lat) * kk); c.stroke(); }
      for (const s of Wd.islands) { c.beginPath(); shape(c, s.poly, dx, kk, y0); c.fillStyle = th.dark ? "#8a93b8" : "#cfd6e6"; c.fill(); c.strokeStyle = th.edge; c.lineWidth = 1; c.stroke(); }
      for (const id in Wd.continents) {
        c.beginPath(); Wd.continents[id].forEach(P => shape(c, P, dx, kk, y0));
        c.fillStyle = landColor(th, id); c.fill();
        if (o.hi && o.hi[id]) { c.fillStyle = o.hi[id]; c.fill(); }
        c.strokeStyle = o.ring && o.ring[id] ? o.ring[id] : th.edge; c.lineWidth = o.ring && o.ring[id] ? Math.max(3, kk * 1.4) : Math.max(1, kk * 0.4); c.lineJoin = "round"; c.stroke();
      }
    }
  }
  function pill(text, x, y, bg, fg, size) {
    ctx.font = `900 ${size}px ${FONT}`; const w = ctx.measureText(text).width + size * 1.1, h = size * 1.7;
    x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x));
    ctx.fillStyle = "rgba(30,20,40,.25)"; ctx.beginPath(); ctx.roundRect(x - w / 2 + 2, y - h / 2 + 3, w, h, h / 2); ctx.fill();
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y + 1);
  }

  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) {
      T += dt; if (!S.done) S.time += dt; S.pop = Math.max(0, S.pop - dt * 3);
      if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
      if (panTo && !drag) { panTo.t = Math.min(1, panTo.t + dt * 1.6); const e = 1 - Math.pow(1 - panTo.t, 3); ox = panTo.from + (panTo.to - panTo.from) * e; if (panTo.t >= 1) { panTo = null; wrapX(); } }
    }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, theme.sea1); g.addColorStop(1, theme.sea2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const m = 360 * k, copies = scrollable() ? [-m, 0, m] : [0];
    const hi = {}, ring = {}, pulse = 0.5 + 0.5 * Math.sin(T * 6);
    const q = S && S.q, target = q && K.byId(q.id);
    if (S && S.flash && S.flash.id && K.byId(S.flash.id) && K.byId(S.flash.id).kind === "continent") { hi[S.flash.id] = "rgba(255,84,104,.45)"; ring[S.flash.id] = "#ff5468"; }
    if (S && S.glow && target && target.kind === "continent") { hi[target.id] = S.lock ? "rgba(47,191,113,.45)" : `rgba(255,224,102,${0.35 + 0.35 * pulse})`; ring[target.id] = S.lock ? "#2fbf71" : "#ffd23f"; }
    drawMap(ctx, theme, ox, oy, k, copies, { hi, ring });
    if (!S || !q) return;
    // oceans: a glowing ring where the name goes
    const oceanMark = (p, col, rr) => { const s = screenOf(p.at); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -T * 30; ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, TAU); ctx.stroke(); ctx.setLineDash([]); };
    if (S.glow && target.kind === "ocean") oceanMark(target, S.lock ? "#2fbf71" : "#ffd23f", Math.min(W, H) * (0.1 + 0.015 * pulse));
    if (S.flash && S.flash.id && K.byId(S.flash.id) && K.byId(S.flash.id).kind === "ocean") oceanMark(K.byId(S.flash.id), "#ff5468", Math.min(W, H) * 0.09);
    // a bouncing arrow over the glowing place
    if (S.glow && !S.lock) { const s = screenOf(target.at), z = Math.max(16, k * 7), by = s.y - z * 1.2 - Math.abs(Math.sin(T * 5)) * z * 0.6;
      ctx.fillStyle = "#ff5468"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, by + z); ctx.lineTo(s.x - z * 0.7, by); ctx.lineTo(s.x - z * 0.28, by); ctx.lineTo(s.x - z * 0.28, by - z * 0.8); ctx.lineTo(s.x + z * 0.28, by - z * 0.8); ctx.lineTo(s.x + z * 0.28, by); ctx.lineTo(s.x + z * 0.7, by); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    // animal stickers
    S.stickers.forEach(a => { const s = screenOf(a.at), sz = Math.max(22, k * 9); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(s.x, s.y, sz * 0.62, 0, TAU); ctx.fill(); ctx.fillStyle = "#000"; ctx.font = `${sz}px ${EMO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(a.e, s.x, s.y + sz * 0.05); });
    // names
    const fs = Math.max(13, Math.min(20, k * 6));
    if (S.lock) { const s = screenOf(target.at); pill(target.name, s.x, s.y, "#2fbf71", "#fff", fs); }
    if (S.flash) pill(S.flash.name, S.flash.x, Math.max(fs * 1.5, S.flash.y - fs * 1.6), "#ff5468", "#fff", fs);
    // spin hint
    if (scrollable() && !spun && !S.lock) { ctx.globalAlpha = 0.85; pill("⟵  drag to spin the world  ⟶", W / 2, H - 22, theme.dark ? "#2a3470" : "#ffffff", theme.dark ? "#fff" : "#2a2440", 13); ctx.globalAlpha = 1; }
    // progress
    const gap = 16, x0 = W / 2 - (S.qs.length - 1) * gap / 2, yd = scrollable() && !spun && !S.lock ? H - 46 : H - 10;
    for (let i = 0; i < S.qs.length; i++) { ctx.fillStyle = i < S.qi || (i === S.qi && S.lock) ? "#2fbf71" : i === S.qi ? "#ffc83d" : "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(x0 + i * gap, yd, 5, 0, TAU); ctx.fill(); }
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
    // the map on another canvas (shop): fills w × h
    mapOn(c2, w, h, themeId) { const th = C.themes.find(t => t.id === themeId) || theme, kk = Math.min(w / 360, h / SPAN), gg = c2.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, th.sea1); gg.addColorStop(1, th.sea2); c2.fillStyle = gg; c2.fillRect(0, 0, w, h); drawMap(c2, th, (w - 360 * kk) / 2, (h - SPAN * kk) / 2, kk, [0]); },
    // a round globe centred on a longitude (logo, icon)
    globeOn(c2, x, y, r, lon, themeId) {
      const th = C.themes.find(t => t.id === themeId) || C.themes[0], kk = r * 2 / 150, m = 360 * kk;
      c2.save(); c2.beginPath(); c2.arc(x, y, r, 0, TAU); c2.clip();
      const gg = c2.createLinearGradient(0, y - r, 0, y + r); gg.addColorStop(0, th.sea1); gg.addColorStop(1, th.sea2); c2.fillStyle = gg; c2.fillRect(x - r, y - r, r * 2, r * 2);
      const x0 = x - (lon + 180) * kk, y0 = y - (Wd.top - 10) * kk; drawMap(c2, th, x0, y0, kk, [-m, 0, m]);
      const sh = c2.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); sh.addColorStop(0, "rgba(255,255,255,.35)"); sh.addColorStop(0.6, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(0,20,60,.35)"); c2.fillStyle = sh; c2.fillRect(x - r, y - r, r * 2, r * 2);
      c2.restore(); c2.strokeStyle = "#fff"; c2.lineWidth = r * 0.06; c2.beginPath(); c2.arc(x, y, r, 0, TAU); c2.stroke();
    },
    // testing
    tapAt(lon, lat) { const s = screenOf([lon, lat]); tap(s.x, s.y); return s; },
    screenOf, toGeo,
    answerRight() { if (!S || S.lock) return false; const q = S.q, p = K.byId(q.id); if (q.type === "name") { const i = q.choices.indexOf(q.id); pick(i, ansEl.querySelectorAll(".choice")[i]); } else { centerOn(p.at[0]); const s = screenOf(p.at); tap(s.x, s.y); } return true; },
    answerWrong() { if (!S || S.lock) return false; const q = S.q; if (q.type === "name") { const bs = ansEl.querySelectorAll(".choice"), i = q.choices.findIndex((c, j) => c !== q.id && !bs[j].disabled); pick(i, bs[i]); } else { const o = C.places.find(p => p.id !== q.id && p.kind === K.byId(q.id).kind); centerOn(o.at[0]); const s = screenOf(o.at); tap(s.x, s.y); } return true; },
    get view() { return { k, ox, oy, W, H, scrollable: scrollable() }; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
