/* MEMORY MATCH — the board. Cards lie face down in a grid sized to fit the screen. Tap one and it flips; the
   voice names the animal. Tap a second: the same animal makes a pair, which bounces, sparkles and stays up while
   the voice says the animal's sound ("Cow! Moo!"); different animals turn back over after a moment (or at once,
   when a third card is tapped). Easy boards show every card for a few seconds first. In word boards one card of
   each pair is the animal's written name. Fewer misses give more stars, and nothing can be failed.
   The cards are buttons (crisp, accessible, a real 3D flip); a canvas behind them draws the meadow and confetti. */
window.Game = (() => {
  const C = window.GAME_CONFIG, M = window.Match, PIC = window.Pictures, PH = window.Phrases, A = C.animals;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement, box = document.getElementById("cards");
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 560, DPR = 1, fx = [], deco = [], T = 0, backT = 0;
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const INK = "#2a2440";
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- a board ---------- */
  function start(sp) {
    const L = M.level(sp); R = M.rng(M.seedOf(sp));
    S = { spec: sp, L, cards: M.deal(L, R).map(c => Object.assign(c, { up: false, matched: false })), open: [], misses: 0, streak: 0, found: 0, time: 0, done: false, lock: true, gen: (S ? S.gen : 0) + 1 };
    paused = false; fx = []; clearTimeout(backT);
    build(); resize(); changed();
    peek(S.gen);
  }
  async function peek(gen) {
    const L = S.L;
    await wait(350); if (!S || S.gen !== gen) return;
    if (L.peek) {
      Sound.say([PH.look()]);
      S.cards.forEach((c, i) => setTimeout(() => S.gen === gen && show(c, true), i * 40));
      await wait(L.peek * 1000 + S.cards.length * 40); if (!S || S.gen !== gen) return;
      while (paused) { await wait(200); if (!S || S.gen !== gen) return; }
      S.cards.forEach(c => show(c, false)); Sound.play("whoosh");
      await wait(450); if (!S || S.gen !== gen) return;
    }
    S.lock = false; Sound.say([PH.go(L)]);
  }
  function changed() { on.change && on.change({ found: S.found, pairs: S.L.pairs, misses: S.misses }); }

  function build() {
    box.innerHTML = "";
    S.cards.forEach((c, i) => {
      const b = document.createElement("button"); b.className = "mc"; b.setAttribute("aria-label", "card " + (i + 1));
      b.innerHTML = `<span class="in"><span class="f back"></span><span class="f face"><canvas></canvas></span></span>`;
      b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); tap(i); });
      box.appendChild(b); c.el = b; c.cv = b.querySelector("canvas");
    });
    paintBacks();
  }
  function paintBacks() { box.style.setProperty("--back", theme.back); box.style.setProperty("--mark", `"${theme.mark}"`); }
  function show(c, up) { c.up = up; c.el.classList.toggle("up", up); if (up) c.el.setAttribute("aria-label", A[c.a].name + (c.face === "word" ? " (word)" : "")); }

  function tap(i) {
    if (!S || S.done || paused) return;
    const c = S.cards[i];
    if (c.matched) { wiggle(c); Voice.stop(); Sound.say(PH.matched(A[c.a])); return; }
    if (S.lock || c.up) return;
    // two different cards still showing: turn them back now
    if (S.open.length === 2) { clearTimeout(backT); S.open.forEach(x => show(x, false)); S.open = []; }
    show(c, true); S.open.push(c); Sound.play("flip");
    Voice.stop(); Sound.say([PH.name(A[c.a])]);
    if (S.open.length === 2) {
      const [x, y] = S.open;
      if (x.a === y.a) {
        S.open = []; x.matched = y.matched = true; S.found++; S.streak++;
        setTimeout(() => {
          [x, y].forEach(k => { k.el.classList.add("matched"); const r = k.el.getBoundingClientRect(), b = cv.getBoundingClientRect(); burst(r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, null, 14); });
          Sound.play("found", Math.min(9, S.streak + 1)); Voice.stop(); const said = Sound.say(PH.matched(A[x.a]));
          changed();
          if (S.found === S.L.pairs) finish(said);
        }, 380);
      } else {
        S.misses++; S.streak = 0; changed();
        setTimeout(() => S && Sound.play("nope"), 350);
        backT = setTimeout(() => { if (!S || S.open.length !== 2) return; S.open.forEach(k => show(k, false)); S.open = []; }, 1300);
      }
    }
  }
  function wiggle(c) { c.el.classList.remove("wig"); void c.el.offsetWidth; c.el.classList.add("wig"); }
  async function finish(said) {
    S.done = true; const gen = S.gen;
    await said; await wait(300); if (!S || S.gen !== gen) return;
    Sound.play("win"); for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (0.15 + 0.175 * k), H * 0.3, null, 26), k * 120);
    const p = S.L.pairs, m = S.misses, stars = m <= p ? 3 : m <= p * 2 + 1 ? 2 : 1;
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, misses: m, pairs: p, time: S.time, kind: S.L.kind, name: S.L.name, animals: [...new Set(S.cards.map(c => A[c.a].name))] }), 900);
  }

  /* ---------- layout ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(300, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    let a = 777; const rr = () => (a = (a * 16807) % 2147483647) / 2147483647; deco = Array.from({ length: 40 }, () => ({ x: rr(), y: rr(), s: rr(), k: rr() }));
    if (!S) return;
    const n = S.cards.length, gap = Math.max(6, Math.min(W, H) * 0.018), pad = Math.max(10, W * 0.03);
    const g = M.grid(n, W - pad * 2, H - pad * 2 - 18, gap), gw = g.cols * g.cw + (g.cols - 1) * gap, gh = g.rows * g.ch + (g.rows - 1) * gap;
    const x0 = (W - gw) / 2, y0 = (H - 18 - gh) / 2;
    S.cards.forEach((c, i) => {
      const r = Math.floor(i / g.cols), inRow = Math.min(g.cols, n - r * g.cols), q = i - r * g.cols, off = (g.cols - inRow) * (g.cw + gap) / 2;
      Object.assign(c.el.style, { left: x0 + off + q * (g.cw + gap) + "px", top: y0 + r * (g.ch + gap) + "px", width: g.cw + "px", height: g.ch + "px", fontSize: g.cw * 0.2 + "px" });
      face(c, g.cw, g.ch);
    });
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });
  function face(c, w, h) {
    const k = c.cv; k.width = Math.round(w * DPR); k.height = Math.round(h * DPR); k.style.width = w + "px"; k.style.height = h + "px";
    const g = k.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, w, h);
    const an = A[c.a];
    if (c.face === "pic") PIC.draw(g, an.id, w / 2, h / 2, Math.min(w, h) * 0.8);
    else {
      let fs = w * 0.34; g.font = `900 ${fs}px ${FONT}`; const tw = g.measureText(an.name).width; if (tw > w * 0.86) { fs *= w * 0.86 / tw; g.font = `900 ${fs}px ${FONT}`; }
      g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(an.name, w / 2, h / 2);
      g.fillStyle = "#ff7a45"; g.beginPath(); g.roundRect(w * 0.3, h / 2 + fs * 0.62, w * 0.4, Math.max(3, fs * 0.1), 3); g.fill();
    }
  }

  /* ---------- the meadow behind, and confetti ---------- */
  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) { T += dt; if (!S.done && !S.lock) S.time += dt; }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function meadow(c2, w, h) {
    const g = c2.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#c9f0b4"); g.addColorStop(1, "#98d475"); c2.fillStyle = g; c2.fillRect(0, 0, w, h);
    deco.forEach((d, i) => { const x = d.x * w, y = d.y * h; if (i % 3 === 0) { c2.fillStyle = ["#fff", "#ffd23f", "#ff9ec4"][i % 3 === 0 ? (i / 3) % 3 | 0 : 0]; for (let k = 0; k < 5; k++) { c2.beginPath(); c2.arc(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 3.4, 0, 7); c2.fill(); } c2.fillStyle = "#ffb020"; c2.beginPath(); c2.arc(x, y, 3, 0, 7); c2.fill(); }
      else { c2.strokeStyle = "rgba(40,120,40,.3)"; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(x, y); c2.lineTo(x - 3, y - 9); c2.moveTo(x + 4, y); c2.lineTo(x + 6, y - 8); c2.stroke(); } });
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); meadow(ctx, W, H);
    if (S) { const n = S.L.pairs, gap = 16, x0 = W / 2 - (n - 1) * gap / 2; for (let i = 0; i < n; i++) { ctx.fillStyle = i < S.found ? "#2fbf71" : "rgba(42,36,64,.2)"; ctx.beginPath(); ctx.arc(x0 + i * gap, H - 11, 5.5, 0, 7); ctx.fill(); } }
    fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 8); ctx.fillRect(-4, -2.5, 8, 5); ctx.restore(); });
    ctx.globalAlpha = 1;
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 240; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, c: cols[i % cols.length], t: 0, life: 1.1 }); } }
  requestAnimationFrame(frame);

  return {
    on, start, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; paintBacks(); },
    pause(p) { paused = p; },
    stop() { if (S) S.gen++; S = null; box.innerHTML = ""; clearTimeout(backT); },
    // a picture on another canvas (the logo)
    pic(c2, id, x, y, s) { PIC.draw(c2, id, x, y, s); },
    // testing: flip card i; find a matching pair; make a miss
    flip(i) { tap(i); },
    solveOne() { if (!S || S.lock) return false; const left = S.cards.filter(c => !c.matched); if (!left.length) return false; const a = left[0].a, two = S.cards.map((c, i) => c.a === a && !c.matched ? i : -1).filter(i => i >= 0); two.forEach(i => tap(i)); return true; },
    missOne() { if (!S || S.lock) return false; const left = S.cards.map((c, i) => c.matched ? -1 : i).filter(i => i >= 0); const i = left[0], j = left.find(k => S.cards[k].a !== S.cards[i].a); if (j === undefined) return false; tap(i); tap(j); return true; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
