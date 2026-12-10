/* NUMBER GARDEN — the board: a little garden. Three kinds of question:
     count: flowers, bees, apples, ladybugs or butterflies are in the garden. Tap each one to count it (it lights up
            and the voice says the number), then tap how many. A wrong number leads to counting together.
     plant: "Plant seven seeds!" Tap the soil to plant (tap a seed again to take it out), then tap ✓. When it's
            right, every seed blooms.
     match: a number on a garden sign; tap the group that has that many.
   For ages 3 to 5: big targets, the voice counts every tap, and nothing can be failed. */
window.Game = (() => {
  const C = window.GAME_CONFIG, K = window.Nums, PH = window.Phrases, NW = C.numberWords;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const qEl = document.getElementById("q"), ansEl = document.getElementById("ans");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 400, DPR = 1, fx = [], T = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const TAU = Math.PI * 2;
  const bugs = [0, 1].map(i => ({ ph: i * 2.1, sp: 0.35 + i * 0.12 }));

  /* ---------- a play ---------- */
  function start(sp) {
    const L = K.level(sp); R = K.rng(K.seedOf(sp));
    S = { spec: sp, L, qs: K.game(L, R), qi: 0, q: null, mistakes: 0, miss: 0, time: 0, done: false, lock: false, gen: (S ? S.gen : 0) + 1, objs: [], counted: [], plots: [], planted: [], bloom: 0, along: -1 };
    paused = false; fx = [];
    resize(); next();
  }
  function next() {
    const q = S.qs[S.qi]; S.q = q; S.miss = 0; S.lock = false; S.counted = []; S.planted = []; S.bloom = 0; S.along = -1;
    layout();
    ansEl.className = "ans"; ansEl.innerHTML = ""; qEl.className = "q";
    const hear = `<button class="hear" id="hear" aria-label="Hear it again">🔊</button>`;
    if (q.type === "count") {
      qEl.innerHTML = hear + `<span>${PH.askCountText(q)}</span>`;
      ansEl.classList.add("nums"); ansEl.innerHTML = q.choices.map((v, i) => `<button class="num" data-i="${i}">${v}</button>`).join("");
      ansEl.querySelectorAll(".num").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); pickNum(+b.dataset.i, b); }));
    } else if (q.type === "plant") {
      qEl.innerHTML = hear + `<span class="big">${q.n}</span><span>${PH.plantText(q)}</span>`;
      ansEl.classList.add("plantrow"); ansEl.innerHTML = `<button class="btn small" id="clr" aria-label="Take all seeds out">↺</button><button class="btn green" id="ok">✓</button>`;
      ansEl.querySelector("#ok").addEventListener("click", () => { Sound.unlock(); checkPlant(); });
      ansEl.querySelector("#clr").addEventListener("click", () => { if (S.lock) return; S.planted = []; Sound.play("tap"); });
    } else {
      qEl.innerHTML = hear + `<span class="big">${q.n}</span><span>${PH.matchText(q)}</span>`;
      ansEl.classList.add("groups"); ansEl.innerHTML = q.choices.map((v, i) => `<button class="grp" data-i="${i}"><canvas></canvas></button>`).join("");
      requestAnimationFrame(() => drawGroups());
      ansEl.querySelectorAll(".grp").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); pickGroup(+b.dataset.i, b); }));
    }
    qEl.querySelector("#hear").addEventListener("click", () => { Sound.unlock(); Sound.play("tap"); Voice.stop(); Sound.say(PH.ask(S.q)); });
    Voice.stop(); Sound.say(PH.ask(q));
    changed();
  }
  function changed() { on.change && on.change({ n: S.qi + 1, of: S.qs.length, mistakes: S.mistakes }); }

  // where things go: objects to count (scattered, or rows of five), or patches of soil
  function layout() {
    const q = S.q, x0 = W * 0.06, x1 = W * 0.94, y0 = H * 0.1, y1 = H * 0.9;
    S.objs = []; S.plots = [];
    if (q.type === "count") {
      const n = q.n;
      if (S.L.rows || n > 10) {
        const rows = Math.ceil(n / 5), cw = (x1 - x0) / 5, rh = Math.min((y1 - y0) / rows, cw * 1.2), top = (y0 + y1) / 2 - rows * rh / 2, s = Math.min(cw, rh) * 0.36;
        for (let i = 0; i < n; i++) S.objs.push({ x: x0 + cw * (i % 5 + 0.5), y: top + rh * (Math.floor(i / 5) + 0.5), s });
      } else {
        const asp = (x1 - x0) / (y1 - y0); let cols = Math.max(2, Math.round(Math.sqrt(n * asp * 1.4))), rows = Math.ceil(n * 1.4 / cols); if (cols * rows < n) rows = Math.ceil(n / cols);
        const cw = (x1 - x0) / cols, rh = (y1 - y0) / rows, s = Math.min(cw, rh) * 0.34, cells = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
        const rr = K.rng(K.seedOf(S.spec) + S.qi * 7 + 1);
        for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
        for (let i = 0; i < n; i++) { const [c, r] = cells[i]; S.objs.push({ x: x0 + cw * (c + 0.5) + (rr() - 0.5) * cw * 0.3, y: y0 + rh * (r + 0.5) + (rr() - 0.5) * rh * 0.3, s }); }
      }
    } else if (q.type === "plant") {
      const n = q.plots, cols = Math.max(2, Math.min(8, Math.round(Math.sqrt(n * (x1 - x0) / (y1 - y0 - H * 0.1))))), rows = Math.ceil(n / cols);
      const cw = (x1 - x0) / cols, top = y0 + H * 0.12, rh = (y1 - top) / rows;
      for (let i = 0; i < n; i++) S.plots.push({ x: x0 + cw * (i % cols + 0.5), y: top + rh * (Math.floor(i / cols) + 0.7), s: Math.min(cw, rh) * 0.38 });
    }
  }

  /* ---------- answering ---------- */
  function tapThing(i) {
    if (!S || S.lock || paused || S.done || S.q.type !== "count" || S.counted.includes(i) || !S.objs[i]) return;
    S.counted.push(i); Sound.play("pick"); Voice.stop(); Sound.say([NW[S.counted.length] || String(S.counted.length)]);
    burst(S.objs[i].x, S.objs[i].y, ["#ffe066", "#fff"], 6);
  }
  function tapPlot(i) {
    if (!S || S.lock || paused || S.done || S.q.type !== "plant" || !S.plots[i]) return;
    const k = S.planted.indexOf(i);
    if (k >= 0) { S.planted.splice(k, 1); Sound.play("tap"); } else { S.planted.push(i); Sound.play("pick"); }
    Voice.stop(); Sound.say([S.planted.length ? NW[S.planted.length] || String(S.planted.length) : PH.none()]);
  }
  async function pickNum(i, b) {
    if (!S || S.lock || paused || S.done) return;
    const q = S.q, v = q.choices[i];
    if (v === q.n) { b.classList.add("right"); right(); return; }
    b.classList.add("wrong"); b.disabled = true; S.mistakes++; S.miss++; changed();
    Sound.play("oops"); Voice.stop();
    // count together: every thing lights up as the voice counts
    const gen = S.gen; S.lock = true; S.counted = [];
    await Sound.say([PH.notThat(v), PH.together()]); if (!S || S.gen !== gen) return;
    await Voice.say(S.objs.map((o, k) => NW[k + 1] || String(k + 1)), k => { S.along = k; Sound.play("pick"); });
    if (!S || S.gen !== gen) return;
    S.along = -1; S.lock = false; S.counted = S.objs.map((o, k) => k);
    Sound.say([PH.howMany(q)]);
  }
  function pickGroup(i, b) {
    if (!S || S.lock || paused || S.done) return;
    const q = S.q, v = q.choices[i];
    if (v === q.n) { b.classList.add("right"); right(); return; }
    b.classList.add("wrong"); b.disabled = true; S.mistakes++; S.miss++; changed();
    Sound.play("oops"); Voice.stop(); Sound.say([PH.thatHas(v, q.thing), PH.findAgain(q)]);
  }
  function checkPlant() {
    if (!S || S.lock || paused || S.done || S.q.type !== "plant") return;
    const q = S.q, k = S.planted.length;
    if (k === q.n) { const b = document.getElementById("ok"); if (b) b.classList.add("ok"); right(); return; }
    S.mistakes++; S.miss++; changed();
    Sound.play("oops"); qEl.classList.remove("shake"); void qEl.offsetWidth; qEl.classList.add("shake");
    Voice.stop(); Sound.say(PH.wrongPlant(k, q.n));
  }
  async function right() {
    const gen = S.gen, q = S.q; S.lock = true; S.along = -1;
    Sound.play("found", Math.min(9, S.qi + 1)); burst(W / 2, H * 0.4, null, 26);
    Voice.stop(); await Sound.say(PH.right(q, R));
    await wait(500); if (!S || S.gen !== gen) return;
    while (paused) { await wait(200); if (!S || S.gen !== gen) return; }
    if (S.qi < S.qs.length - 1) { S.qi++; next(); } else finish();
  }
  function finish() {
    S.done = true; const m = S.mistakes, stars = m <= 1 ? 3 : m <= 3 ? 2 : 1;
    Sound.play("win"); for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (0.15 + 0.175 * k), H * 0.3, null, 24), k * 110);
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, questions: S.qs.length, time: S.time, kind: S.L.kind, name: S.L.name, numbers: S.qs.map(x => x.n) }), 700);
  }

  // tapping the garden: a thing to count, or a patch of soil
  cv.addEventListener("pointerdown", e => {
    if (!S || paused) return; Sound.unlock();
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (S.q.type === "count") { let best = -1, bd = Infinity; S.objs.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < o.s * 1.5 && d < bd) { bd = d; best = i; } }); if (best >= 0) { e.preventDefault(); tapThing(best); } }
    else if (S.q.type === "plant") { let best = -1, bd = Infinity; S.plots.forEach((o, i) => { const d = Math.hypot(o.x - x, (o.y - y) * 1.3); if (d < o.s * 1.6 && d < bd) { bd = d; best = i; } }); if (best >= 0) { e.preventDefault(); tapPlot(best); } }
  });

  /* ---------- drawing ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(160, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    if (S && S.q) { layout(); if (S.q.type === "match") drawGroups(); }
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });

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

  // one thing to count, centred at (x, y), about s across from the middle
  function thing(c, id, x, y, s, t, i) {
    if (id === "flower") return flower(c, x, y + s, s * 2, 1, theme.style, theme.colors[(i || 0) % theme.colors.length], t + (i || 0));
    if (id === "bee") return bee(c, x, y, s * 1.2, t * 30 + (i || 0));
    c.save(); c.translate(x, y);
    if (id === "apple") {
      c.fillStyle = "#e8344a"; c.beginPath(); c.arc(-s * 0.35, s * 0.05, s * 0.62, 0, TAU); c.arc(s * 0.35, s * 0.05, s * 0.62, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(-s * 0.45, -s * 0.2, s * 0.15, s * 0.25, -0.4, 0, TAU); c.fill();
      c.strokeStyle = "#6b4128"; c.lineWidth = s * 0.12; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -s * 0.45); c.lineTo(s * 0.08, -s * 0.85); c.stroke();
      c.fillStyle = "#4cbb5a"; c.beginPath(); c.ellipse(s * 0.32, -s * 0.72, s * 0.28, s * 0.13, -0.5, 0, TAU); c.fill();
    } else if (id === "ladybug") {
      c.fillStyle = "#2a2440"; c.beginPath(); c.arc(s * 0.72, 0, s * 0.32, 0, TAU); c.fill();
      c.fillStyle = "#ff3b3b"; c.beginPath(); c.ellipse(0, 0, s * 0.82, s * 0.68, 0, 0, TAU); c.fill();
      c.strokeStyle = "#2a2440"; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(s * 0.55, 0); c.lineTo(-s * 0.82, 0); c.stroke();
      c.fillStyle = "#2a2440"; [[-0.35, -0.32], [0.15, -0.36], [-0.4, 0.3], [0.12, 0.34], [-0.62, 0]].forEach(([a, b2]) => { c.beginPath(); c.arc(a * s, b2 * s, s * 0.13, 0, TAU); c.fill(); });
      c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 0.82, -s * 0.12, s * 0.07, 0, TAU); c.fill();
    } else {
      const f = 0.75 + 0.25 * Math.abs(Math.sin(t * 6 + (i || 0))), cols = ["#ff5ab0", "#9b5de5", "#3d8bff", "#ffb020"], col = cols[(i || 0) % cols.length];
      c.fillStyle = col; [-1, 1].forEach(sg => { c.beginPath(); c.ellipse(sg * s * 0.42 * f, -s * 0.25, s * 0.42 * f, s * 0.5, sg * 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sg * s * 0.32 * f, s * 0.35, s * 0.3 * f, s * 0.35, -sg * 0.4, 0, TAU); c.fill(); });
      c.fillStyle = "rgba(255,255,255,.45)"; [-1, 1].forEach(sg => { c.beginPath(); c.arc(sg * s * 0.45 * f, -s * 0.3, s * 0.12, 0, TAU); c.fill(); });
      c.fillStyle = "#2a2440"; c.beginPath(); c.ellipse(0, 0, s * 0.1, s * 0.55, 0, 0, TAU); c.fill();
      c.strokeStyle = "#2a2440"; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, -s * 0.5); c.lineTo(-s * 0.18, -s * 0.8); c.moveTo(0, -s * 0.5); c.lineTo(s * 0.18, -s * 0.8); c.stroke();
    }
    c.restore();
  }
  // a group of n things in rows of five (for the match buttons)
  function group(c, w, h, n, id, per) {
    per = per || 5; c.clearRect(0, 0, w, h);
    const cols = Math.min(per, n), rows = Math.ceil(n / per), cw = w / Math.max(cols, 3), rh = h / Math.max(rows, per > 5 ? 1 : 2), s = Math.min(cw, rh) * 0.34, x0 = w / 2 - cols * cw / 2, y0 = h / 2 - rows * rh / 2;
    for (let i = 0; i < n; i++) thing(c, id, x0 + cw * (i % per + 0.5), y0 + rh * (Math.floor(i / per) + 0.5) - (id === "flower" ? s * 0.6 : 0), s, 0, i);
  }
  function drawGroups() {
    if (!S || S.q.type !== "match") return;
    ansEl.querySelectorAll(".grp").forEach((b, i) => {
      const k = b.querySelector("canvas"), m = S.q.choices.length, stack = ansEl.clientWidth < 600, w = stack ? ansEl.clientWidth - 16 : Math.max(60, (ansEl.clientWidth - 12 * (m - 1)) / m - 14), h = stack ? Math.min(76, w / 4.2) * (S.q.choices[i] > 10 ? 1.6 : 1) : w / 1.15;
      k.width = Math.round(w * DPR); k.height = Math.round(h * DPR); k.style.width = w + "px"; k.style.height = h + "px";
      const g = k.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0); group(g, w, h, S.q.choices[i], S.q.thing.id, stack ? 10 : 5);
    });
  }

  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) { T += dt; if (!S.done) S.time += dt; if (S.lock && S.q && S.q.type === "plant") S.bloom = Math.min(1, S.bloom + dt * 1.2); }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function badge(x, y, v, col) {
    const r = 13; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#2a2440"; ctx.font = `900 ${v > 9 ? 13 : 15}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(v, x, y + 1);
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scene(ctx, W, H, theme, T);
    if (!S || !S.q) return;
    const q = S.q;
    if (q.type === "count") {
      S.objs.forEach((o, i) => {
        const k = S.counted.indexOf(i), lit = k >= 0 || S.along >= i;
        if (lit) { ctx.fillStyle = "rgba(255,230,102,.55)"; ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 1.25, 0, TAU); ctx.fill(); }
        thing(ctx, q.thing.id, o.x, o.y + Math.sin(T * 2 + i) * (q.thing.id === "bee" || q.thing.id === "butterfly" ? 3 : 0), o.s, T, i);
        if (lit) badge(o.x + o.s * 0.8, o.y - o.s * 0.9, k >= 0 ? k + 1 : i + 1, "#ffe066");
      });
    } else if (q.type === "plant") {
      if (S.plots.length) { const ys = S.plots.map(p => p.y), xs = S.plots.map(p => p.x), ps = S.plots[0].s, bx = Math.min(...xs) - ps * 1.6, by = Math.min(...ys) - ps * 1.5, bw = Math.max(...xs) - Math.min(...xs) + ps * 3.2, bh = Math.max(...ys) - Math.min(...ys) + ps * 2.4;
        ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.roundRect(bx + 3, by + 6, bw, bh, 22); ctx.fill();
        ctx.fillStyle = theme.dark ? "#5a3e2c" : "#b07a4f"; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 22); ctx.fill();
        ctx.strokeStyle = theme.dark ? "#3b2a20" : "#8a5a3b"; ctx.lineWidth = 8; ctx.stroke(); }
      S.plots.forEach((p, i) => {
        ctx.fillStyle = theme.dark ? "#3b2a20" : "#8a5a3b"; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s, p.s * 0.38, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + p.s * 0.08, p.s * 0.7, p.s * 0.2, 0, 0, TAU); ctx.fill();
        const k = S.planted.indexOf(i);
        if (k >= 0) {
          if (S.lock) flower(ctx, p.x, p.y, p.s * 2.4, 0.5 + 0.5 * S.bloom, theme.style, theme.colors[k % theme.colors.length], T + i);
          else { ctx.strokeStyle = "#3fa34d"; ctx.lineWidth = Math.max(2, p.s * 0.08); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - p.s * 0.6); ctx.stroke(); ctx.fillStyle = "#4cbb5a"; ctx.beginPath(); ctx.ellipse(p.x - p.s * 0.18, p.y - p.s * 0.6, p.s * 0.2, p.s * 0.1, -0.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(p.x + p.s * 0.18, p.y - p.s * 0.66, p.s * 0.2, p.s * 0.1, 0.5, 0, TAU); ctx.fill(); }
          badge(p.x + p.s * 0.8, p.y - p.s * 0.5, k + 1, "#ffe066");
        }
      });
    } else {
      // a wooden sign with the number
      const sw = Math.min(W * 0.5, H * 0.55), sh = sw * 0.75, sx = W / 2 - sw / 2, sy = H * 0.42 - sh / 2;
      ctx.fillStyle = "#8a5a3b"; ctx.fillRect(W / 2 - sw * 0.05, sy + sh * 0.8, sw * 0.1, H * 0.8 - sy - sh * 0.8);
      ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.roundRect(sx + 4, sy + 7, sw, sh, 18); ctx.fill();
      ctx.fillStyle = "#e0a96f"; ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 18); ctx.fill(); ctx.strokeStyle = "#b8804a"; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2a2440"; ctx.lineWidth = sh * 0.06; ctx.lineJoin = "round"; ctx.font = `900 ${sh * 0.72}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.strokeText(q.n, W / 2, sy + sh * 0.54); ctx.fillText(q.n, W / 2, sy + sh * 0.54);
    }
    bugs.forEach((b, k) => { if (q.type === "count" && q.thing.id === "bee") return; const x = (Math.sin(T * b.sp + b.ph) * 0.45 + 0.5) * W, y = H * (0.07 + 0.05 * k) + Math.sin(T * 3 + k) * 5; bee(ctx, x, y, 11, T * 30 + k); });
    const gap = 16, x0 = W / 2 - (S.qs.length - 1) * gap / 2;
    for (let i = 0; i < S.qs.length; i++) { ctx.fillStyle = i < S.qi || (i === S.qi && S.lock && S.along < 0) ? "#2fbf71" : i === S.qi ? "#ffc83d" : "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(x0 + i * gap, H - 10, 5, 0, TAU); ctx.fill(); }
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
    beeOn(c2, x, y, s) { bee(c2, x, y, s, 0.8); },
    thingOn(c2, id, x, y, s, i) { thing(c2, id, x, y, s, 0, i || 0); },
    gardenOn(c2, w, h, themeId) { const th = C.themes.find(t => t.id === themeId) || theme, old = theme; theme = th; scene(c2, w, h, th, 0); [0.25, 0.5, 0.75].forEach((f, i) => flower(c2, w * f, h * 0.8, h * 0.55, 1, th.style, th.colors[i % th.colors.length], 0)); theme = old; },
    // testing
    tapThing, tapPlot, checkPlant,
    answerRight() { if (!S || S.lock) return false; const q = S.q; if (q.type === "plant") { S.planted = []; for (let i = 0; i < q.n; i++) S.planted.push(i); checkPlant(); } else { const i = q.choices.indexOf(q.n), bs = ansEl.querySelectorAll(q.type === "count" ? ".num" : ".grp"); (q.type === "count" ? pickNum : pickGroup)(i, bs[i]); } return true; },
    answerWrong() { if (!S || S.lock) return false; const q = S.q; if (q.type === "plant") { S.planted = []; for (let i = 0; i <= q.n; i++) S.planted.push(i); checkPlant(); } else { const bs = ansEl.querySelectorAll(q.type === "count" ? ".num" : ".grp"), i = q.choices.findIndex((v, k) => v !== q.n && !bs[k].disabled); (q.type === "count" ? pickNum : pickGroup)(i, bs[i]); } return true; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
