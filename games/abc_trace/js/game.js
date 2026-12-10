/* ABC TRACE — the writing card and the picture panel, on one canvas. A round is one or two letters (the Letter of
   the Day and Journey letters do the capital, then the small letter) or one number. Each letter's strokes
   (js/letters.js) show as a grey path; the stroke to trace now glows, with a numbered green dot where it starts
   and arrows for its direction. The crayon line follows the finger as long as it stays near the path and keeps
   going forward. A finished letter is cheered and spoken: "A says ah. A is for apple!" (numbers count their
   pictures aloud). Stars are for neatness: how closely the finger stayed on the line. */
window.Game = (() => {
  const C = window.GAME_CONFIG, LT = window.Letters, PX = window.Pictures;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, theme = C.themes[0], paused = false;
  let W = 360, H = 600, DPR = 1, LY = null, G = null, fx = [], demo = null, nudge = 0, idle = 0, cheer = -1, lit = -1, track = false, wobble = 0;
  const TOL = () => C.tolerance || 17;
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const PH = window.Phrases;

  /* ---------- a round ---------- */
  function glyphsOf(sp) {
    if (sp.mode === "daily") { const [y, m, d] = sp.key.split("-").map(Number), i = Math.round(Date.UTC(y, m - 1, d) / 864e5) % 26; return [LT.UPPER[i], LT.LOWER[i]]; }
    if (sp.mode === "journey") return sp.n <= 26 ? [LT.UPPER[sp.n - 1], LT.LOWER[sp.n - 1]] : [LT.NUM[sp.n - 27]];
    return [sp.glyph];
  }
  function start(sp) {
    S = { spec: sp, glyphs: glyphsOf(sp), gi: 0, si: 0, p: 0, good: 0, total: 0, miss: 0, scores: [], time: 0, done: false, phase: "trace" };
    paused = false; fx = []; cheer = -1; track = false; begin();
  }
  function begin() {
    S.si = 0; S.p = 0; S.good = 0; S.total = 0; S.miss = 0; S.phase = "trace"; lit = -1; cheer = -1; idle = 0;
    G = LT.get(cur()); resize(); changed();
    Sound.say([intro()]);
    setTimeout(() => { if (S && S.phase === "trace" && S.si === 0 && S.p === 0 && !track) showMe(); }, 900);
  }
  const cur = () => S.glyphs[S.gi];
  const setOf = ch => LT.set(ch);
  function info(ch) {
    if (setOf(ch) === "num") { const n = +ch; return { word: C.numbers[n], pic: C.numberPics[n], n }; }
    const L = ch.toUpperCase(), [word, sound, pic] = C.letters[L]; return { L, word, sound, pic };
  }
  function intro() { return PH.intro(cur(), S.gi > 0); }
  function changed() { on.change && on.change({ gi: S.gi, total: S.glyphs.length, glyph: cur(), si: S.si, strokes: G.strokes.length, phase: S.phase, done: S.done }); }
  function snapshot() { return null; }

  /* ---------- layout ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(300, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    const m = 10, wide = W > H * 1.05;
    let card, panel;
    if (!wide) { const ch = Math.min(H * 0.68, (W - m * 2) * 1.25); card = { x: m, y: 4, w: W - m * 2, h: ch }; panel = { x: m, y: card.y + ch + 10, w: W - m * 2, h: H - (card.y + ch + 10) - 4 }; }
    else { const cw = Math.min(W * 0.6, (H - 8) * 0.95); card = { x: m, y: 4, w: cw, h: H - 8 }; panel = { x: card.x + cw + 12, y: 4, w: W - (card.x + cw + 12) - m, h: H - 8 }; }
    const k = Math.min(card.h * 0.9 / 166, card.w * 0.86 / 112);
    LY = { wide, card, panel, k, ox: card.x + card.w / 2, oy: card.y + card.h / 2 };
    if (S) try { render(); } catch (e) {}
  }
  addEventListener("resize", () => { if (S) resize(); });
  const scr = (x, y) => [LY.ox + (x - G.cx) * LY.k, LY.oy + (y - 69) * LY.k];
  const unit = (px, py) => [(px - LY.ox) / LY.k + G.cx, (py - LY.oy) / LY.k + 69];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const inBox = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

  /* ---------- input ---------- */
  let pid = null;
  function at(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener("pointerdown", e => {
    Sound.unlock(); e.preventDefault(); if (!S || paused) return;
    const q = at(e);
    if (inBox(q, LY.panel)) { sayWord(); return; }
    if (S.phase !== "trace") return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    const u = unit(q.x, q.y), st = G.strokes[S.si];
    demo = null; idle = 0;
    if (st.dot) { if (dist(u, st.dot) < TOL() * 1.4) { S.good++; S.total++; strokeDone(u); } else poke(); return; }
    if (dist(u, st.pts[S.p]) < TOL() * 1.35) { track = true; pid = e.pointerId; feed(u); } else poke();
  });
  cv.addEventListener("pointermove", e => {
    if (!track || e.pointerId !== pid) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (list.length ? list : [e])) { if (!track) break; const q = at(ev); feed(unit(q.x, q.y)); }
  });
  const lift = e => { if (e.pointerId === pid) { track = false; pid = null; } };
  cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift);
  // the finger is at u: move the crayon forward along the path as far as the finger has gone
  function feed(u) {
    if (!S || S.phase !== "trace") return;
    const st = G.strokes[S.si], pts = st.pts, n = pts.length, T = TOL();
    for (let it = 0; it < 40; it++) {
      let bj = S.p, bd = 1e9; for (let j = S.p; j <= Math.min(n - 1, S.p + 10); j++) { const d = dist(u, pts[j]); if (d < bd) { bd = d; bj = j; } }
      if (bj > S.p && bd < T) S.p = bj; else break;
    }
    let d0 = 1e9; for (let j = Math.max(0, S.p - 6); j <= Math.min(n - 1, S.p + 10); j++) d0 = Math.min(d0, dist(u, pts[j]));
    S.total++; if (d0 < T * 0.45) S.good++;
    idle = 0;
    if (S.p >= n - 2) { strokeDone(u); return; }
    if (d0 > T * 1.8) { track = false; S.miss++; wobble = 0.4; Sound.play("oops"); }
  }
  function poke() { nudge = 0.9; Sound.play("nudge"); }
  function strokeDone(u) {
    const st = G.strokes[S.si], end = st.dot || st.pts[st.pts.length - 1], [ex, ey] = scr(end[0], end[1]);
    sparkle(ex, ey, 10); Sound.play("stroke", S.si);
    S.si++; S.p = 0;
    if (S.si >= G.strokes.length) { track = false; glyphDone(); return; }
    // keep going without lifting when the next stroke starts right where the finger is
    const nx = G.strokes[S.si]; if (!(u && !nx.dot && dist(u, nx.pts[0]) < TOL())) track = false;
    changed();
  }
  function glyphDone() {
    const r = S.good / Math.max(1, S.total), stars = r >= 0.78 && S.miss <= 2 ? 3 : r >= 0.5 ? 2 : 1;
    S.scores.push(stars); S.phase = "cheer"; cheer = 0; changed();
    Sound.play("done"); sparkleGlyph();
    const ch = cur(), I = info(ch), praise = PH.PRAISE[Math.floor(Math.random() * PH.PRAISE.length)];
    let parts, each = null;
    if (setOf(ch) === "num") {
      parts = [praise, ...PH.number(ch)];
      lit = 0; each = i => { if (i >= 2 && I.n > 0 && i - 1 <= I.n) { lit = i - 1; Sound.play("count", i - 2); } };
    } else parts = [praise, PH.teach(ch)];
    const t0 = performance.now();
    Sound.say(parts, each).then(() => {
      if (!S || S.phase !== "cheer") return;
      lit = -1;
      const wait = Math.max(0, 900 - (performance.now() - t0));
      setTimeout(() => { if (!S || S.phase !== "cheer") return; if (S.gi < S.glyphs.length - 1) { S.gi++; begin(); } else finish(); }, wait);
    });
  }
  function finish() {
    S.done = true; S.phase = "end"; changed(); Sound.play("win"); burst();
    const avg = S.scores.reduce((a, b) => a + b, 0) / S.scores.length;
    setTimeout(() => on.win && on.win({ spec: S.spec, stars: Math.round(avg), scores: S.scores.slice(), glyphs: S.glyphs.slice(), time: Math.round(S.time) }), 1300);
  }
  function sayWord() {
    if (!S) return; const ch = cur(), I = info(ch); Sound.play("tap");
    Sound.say(setOf(ch) === "num" ? [PH.number(ch)[0]] : [PH.teach(ch)]);
    pop = 0;
  }
  let pop = -1;
  function showMe() { if (!S || S.phase !== "trace") return; demo = { t: 0 }; }
  function again() { if (!S || S.phase !== "trace") return; S.si = 0; S.p = 0; S.good = 0; S.total = 0; S.miss = 0; track = false; Sound.play("erase"); changed(); showMe(); }

  /* ---------- the clock ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S || !LY) return;
    const live = !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden;
    if (live) tick(dt);
    try { render(); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);
  function tick(dt) {
    if (!S.done) S.time += dt;
    if (demo) { demo.t += dt; if (demo.t > 2.2) demo = null; }
    if (nudge > 0) nudge -= dt; if (wobble > 0) wobble -= dt;
    if (cheer >= 0) cheer += dt; if (pop >= 0) { pop += dt; if (pop > 0.6) pop = -1; }
    if (S.phase === "trace" && !track && !demo) { idle += dt; if (idle > 7) { idle = 0; showMe(); } }
    fx.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; }); fx = fx.filter(p => p.t < p.life);
  }

  /* ---------- drawing ---------- */
  function path(pts, upto = pts.length - 1, from = 0) { ctx.beginPath(); for (let i = from; i <= upto; i++) { const [x, y] = scr(pts[i][0], pts[i][1]); i === from ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } }
  function crayon(pts, upto, w) {
    if (upto < 1) { const [x, y] = scr(pts[0][0], pts[0][1]); ctx.fillStyle = theme.crayon === "rainbow" ? "hsl(0,85%,55%)" : theme.crayon; ctx.beginPath(); ctx.arc(x, y, w / 2, 0, 7); ctx.fill(); return; }
    ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = w;
    if (theme.crayon === "rainbow") { for (let i = 1; i <= upto; i++) { ctx.strokeStyle = `hsl(${(i * 5) % 360},85%,55%)`; path(pts, i, i - 1); ctx.stroke(); } }
    else { ctx.strokeStyle = theme.crayon; path(pts, upto); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = w * 0.22; path(pts, upto); ctx.stroke();
  }
  function render() {
    const L = LY, k = L.k, c = L.card;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    // the writing card
    ctx.save(); ctx.shadowColor = "rgba(60,40,30,.18)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.fillStyle = theme.paper; ctx.beginPath(); ctx.roundRect(c.x, c.y, c.w, c.h, 22); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(c.x, c.y, c.w, c.h, 22); ctx.clip();
    const lineAt = (y, col, w, dash) => { const yy = scr(0, y)[1]; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(c.x, yy); ctx.lineTo(c.x + c.w, yy); ctx.stroke(); ctx.setLineDash([]); };
    lineAt(0, "#a9c8f5", 2); lineAt(50, "#a9c8f5", 2, [10, 8]); lineAt(100, "#ff9aa8", 2.5); lineAt(140, "#dfe8f6", 1.5);
    // wobble when the finger slipped off
    const wx = wobble > 0 ? Math.sin(wobble * 40) * 4 * wobble : 0; ctx.translate(wx, 0);
    const sc = cheer >= 0 && cheer < 0.6 ? 1 + 0.08 * Math.sin(cheer / 0.6 * Math.PI) : 1;
    ctx.translate(L.ox, L.oy); ctx.scale(sc, sc); ctx.translate(-L.ox, -L.oy);
    const strokes = G.strokes, si = S.phase === "trace" ? S.si : strokes.length, gw = 15 * k, cw = 12.5 * k;
    // grey guide for every stroke not yet traced
    strokes.forEach((st, i) => {
      if (i < si) return;
      const now = i === si && S.phase === "trace";
      if (st.dot) { const [x, y] = scr(st.dot[0], st.dot[1]); ctx.fillStyle = now ? "#ffe08a" : "#e4e0ee"; ctx.beginPath(); ctx.arc(x, y, gw * 0.62, 0, 7); ctx.fill(); return; }
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.strokeStyle = now ? "#ffe08a" : "#e9e5f2"; ctx.lineWidth = gw + (now ? 4 : 0); path(st.pts); ctx.stroke();
      ctx.strokeStyle = now ? "#f2b84b" : "#cfc8e0"; ctx.lineWidth = 2; ctx.setLineDash([6, 7]); path(st.pts); ctx.stroke(); ctx.setLineDash([]);
    });
    // what's been traced
    strokes.forEach((st, i) => {
      if (i < si) { if (st.dot) { const [x, y] = scr(st.dot[0], st.dot[1]); ctx.fillStyle = theme.crayon === "rainbow" ? "hsl(300,85%,55%)" : theme.crayon; ctx.beginPath(); ctx.arc(x, y, cw * 0.6, 0, 7); ctx.fill(); } else crayon(st.pts, st.pts.length - 1, cw); }
      else if (i === si && S.phase === "trace" && !st.dot && S.p > 0) crayon(st.pts, S.p, cw);
    });
    if (S.phase === "trace") {
      const st = strokes[si];
      // arrows along what's left of the stroke
      if (!st.dot) {
        ctx.strokeStyle = "#ff7a45"; ctx.lineWidth = Math.max(2, 2.6 * k * 0.9); ctx.lineCap = "round";
        for (let j = Math.max(S.p + 6, 8); j < st.pts.length - 3; j += 13) {
          const a = scr(...st.pts[j - 1]), b = scr(...st.pts[j + 1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), [x, y] = scr(...st.pts[j]), r = 4.5 * k;
          ctx.beginPath(); ctx.moveTo(x - Math.cos(an - 0.6) * r, y - Math.sin(an - 0.6) * r); ctx.lineTo(x, y); ctx.lineTo(x - Math.cos(an + 0.6) * r, y - Math.sin(an + 0.6) * r); ctx.stroke();
        }
      }
      // numbered dots: where the later strokes start (small), where this one starts (big, green, pulsing)
      strokes.forEach((s2, i) => { if (i <= si) return; const p0 = s2.dot || s2.pts[0], [x, y] = scr(p0[0], p0[1]); ctx.fillStyle = "#c9c2dc"; ctx.beginPath(); ctx.arc(x, y, 6.5 * k * 0.8, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.round(7.5 * k * 0.8)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(i + 1, x, y + 0.5); });
      const p0 = st.dot || st.pts[S.p], [x, y] = scr(p0[0], p0[1]);
      if (S.p === 0) {
        const pulse = 1 + 0.12 * Math.sin(performance.now() / 180) + (nudge > 0 ? 0.35 * Math.sin(nudge * 14) : 0), r = 9.5 * k * pulse;
        ctx.fillStyle = "rgba(47,191,113,.25)"; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, 7); ctx.fill();
        ctx.fillStyle = "#2fbf71"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.round(11 * k)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(si + 1, x, y + 1);
      } else {
        // the crayon tip
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, cw * 0.75, 0, 7); ctx.fill();
        ctx.fillStyle = theme.crayon === "rainbow" ? `hsl(${(S.p * 5) % 360},85%,55%)` : theme.crayon; ctx.beginPath(); ctx.arc(x, y, cw * 0.55, 0, 7); ctx.fill();
      }
      // the demo hand slides along the stroke
      if (demo && !st.dot) {
        const u = Math.min(1, Math.max(0, (demo.t - 0.2) / 1.5)), e = u * u * (3 - 2 * u), j = Math.min(st.pts.length - 1, Math.round(e * (st.pts.length - 1))), [hx, hy] = scr(...st.pts[j]);
        ctx.globalAlpha = Math.min(1, demo.t * 4, (2.2 - demo.t) * 3); ctx.strokeStyle = "rgba(47,191,113,.55)"; ctx.lineWidth = cw * 0.5; ctx.lineCap = "round"; path(st.pts, j); ctx.stroke();
        ctx.font = `${Math.round(34 * k * 0.9)}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText("👆", hx + 4, hy - 4 * k); ctx.globalAlpha = 1;
      } else if (demo && st.dot) { const [hx, hy] = scr(...st.dot); ctx.globalAlpha = Math.min(1, demo.t * 4, (2.2 - demo.t) * 3); ctx.font = `${Math.round(34 * k * 0.9)}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText("👆", hx + 4, hy - 4 * k + Math.abs(Math.sin(demo.t * 6)) * -10); ctx.globalAlpha = 1; }
    }
    ctx.restore();
    // round progress (Aa: two little dots)
    if (S.glyphs.length > 1) S.glyphs.forEach((g, i) => { const x = c.x + c.w - 22 - (S.glyphs.length - 1 - i) * 26, y = c.y + 20, done = i < S.gi || (i === S.gi && S.phase !== "trace"); ctx.fillStyle = done ? "#2fbf71" : i === S.gi ? "#ffc83d" : "#e4e0ee"; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `900 12px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(g, x, y + 1); });
    drawPanel();
    fx.forEach(p => { const a = Math.max(0, 1 - p.t / p.life); ctx.globalAlpha = a; ctx.fillStyle = p.c; if (p.star) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 4); starPath(p.s); ctx.fill(); ctx.restore(); } else ctx.fillRect(p.x, p.y, 6, 9); }); ctx.globalAlpha = 1;
  }
  function starPath(r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); }
  function drawPanel() {
    const p = LY.panel, ch = cur(), I = info(ch), isNum = setOf(ch) === "num";
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 20); ctx.fill();
    const big = cheer >= 0 && cheer < 0.7 ? 1 + 0.25 * Math.sin(cheer / 0.7 * Math.PI) : pop >= 0 ? 1 + 0.15 * Math.sin(pop / 0.6 * Math.PI) : 1;
    const side = p.w > p.h * 1.35; // picture beside the words, or above them
    let pic, txt;
    if (side) { const s = Math.min(p.h * 0.82, p.w * 0.42); pic = { x: p.x + p.w * 0.28, y: p.y + p.h / 2, s }; txt = { x: p.x + p.w * 0.68, y: p.y + p.h / 2, w: p.w * 0.55 }; }
    else { const s = Math.min(p.w * 0.72, p.h * 0.5); pic = { x: p.x + p.w / 2, y: p.y + p.h * 0.36, s }; txt = { x: p.x + p.w / 2, y: p.y + p.h * 0.78, w: p.w * 0.9 }; }
    if (isNum) { if (I.n === 0) PX.draw(ctx, I.pic, pic.x, pic.y, pic.s * big); else PX.count(ctx, I.pic, I.n, pic.x, pic.y, pic.s * 1.15 * big, pic.s * big, lit >= 0 ? lit : I.n); }
    else PX.draw(ctx, I.pic, pic.x, pic.y, pic.s * big);
    // the letter (both cases) or number, and the word with its first letter in colour
    const fs = Math.min(txt.w / 3, (side ? p.h : p.h * 0.44) * 0.36), hl = SET_COL[setOf(ch)];
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(fs)}px ${FONT}`; ctx.fillStyle = hl;
    const head = isNum ? ch : I.L + I.L.toLowerCase(); ctx.fillText(head, txt.x, txt.y - fs * 0.55);
    let wf = Math.round(fs * 0.62); ctx.font = `800 ${wf}px ${FONT}`; while (ctx.measureText(I.word).width > txt.w && wf > 10) { wf--; ctx.font = `800 ${wf}px ${FONT}`; }
    const ww = ctx.measureText(I.word).width, first = isNum ? "" : I.word[0], x0 = txt.x - ww / 2;
    ctx.textAlign = "left"; ctx.fillStyle = hl; ctx.fillText(first, x0, txt.y + fs * 0.45); ctx.fillStyle = "#2a2440"; ctx.fillText(I.word.slice(first.length), x0 + ctx.measureText(first).width, txt.y + fs * 0.45);
    // a little speaker: tap the panel to hear it again
    ctx.font = `${Math.round(Math.max(16, fs * 0.32))}px system-ui`; ctx.textAlign = "right"; ctx.textBaseline = "top"; ctx.globalAlpha = 0.75; ctx.fillText("🔊", p.x + p.w - 10, p.y + 8); ctx.globalAlpha = 1;
  }
  const SET_COL = { upper: "#ff7a45", lower: "#3d8bff", num: "#2fbf71" };
  function sparkle(x, y, n) { const cols = ["#ffd23f", "#ff7aa2", "#4fe08f", "#7cc4ff"]; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 140; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, c: cols[i % 4], t: 0, life: 0.8, star: true, s: 5 + Math.random() * 5 }); } }
  function sparkleGlyph() { G.strokes.forEach(st => { const pts = st.dot ? [st.dot] : st.pts; for (let j = 0; j < pts.length; j += 12) { const [x, y] = scr(...pts[j]); sparkle(x, y, 2); } }); }
  function burst() { const cols = ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < 110; i++) fx.push({ x: Math.random() * W, y: -10 - Math.random() * 60, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 200, g: 160, c: cols[i % 5], t: Math.random() * 0.3, life: 2.4 }); }

  return {
    on, start, snapshot, showMe, again, sayWord, resize,
    resume() {},
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; if (p) track = false; },
    // testing: trace the current stroke perfectly (as a finger following the line would), or get it in canvas points
    traceStroke() { if (!S || S.phase !== "trace") return false; const st = G.strokes[S.si]; if (st.dot) { S.good++; S.total++; strokeDone(null); return true; } track = true; for (const p of st.pts) { if (!track || S.phase !== "trace") break; feed(p); } track = false; return true; },
    traceGlyph() { const gi = S.gi; let n = 0; while (S && S.phase === "trace" && S.gi === gi && n++ < 10) this.traceStroke(); },
    strokeXY() { if (!S || S.phase !== "trace") return null; const st = G.strokes[S.si]; return (st.dot ? [st.dot] : st.pts).map(p => scr(p[0], p[1])); },
    get state() { return S; }, get layout() { return LY; }, get paused() { return paused; }
  };
})();
