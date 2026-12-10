/* MAHJONG BLOOM — game: picking tiles, pairs gliding together and bursting into petals, hints, shuffles,
   and all the drawing. The rules (js/rules.js) change instantly; every tile here has a shown state
   (selected lift, shake, clear animation, shuffle spin) that catches up. */
window.Game = (() => {
  const C = window.GAME_CONFIG, RU = window.Rules;
  const cv = document.getElementById("view"), ctx = cv.getContext("2d");
  const TAU = Math.PI * 2, EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  let DPR = 1, VW = 0, VH = 0, tw = 50, th = 62, dz = 4, x0 = 0, y0 = 0, u = 1;
  const on = {};
  let mode = "idle", L = null, st = null, vis = [], parts = [], texts = [], petals = [], t = 0, endT = 0, ending = null, combo = 0, comboT = 0;
  let sel = -1, hintIds = null, hintT = 0, styleId = C.tileStyles[0].id, sprites = {}, bg = null, set = C.sets[0], hand = null, elapsed = 0, attractI = 0, botT = 0, movesLeft = 0;

  const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mix = (a, b, q) => { const p = hex2(a), r = hex2(b); return `rgb(${p.map((v, i) => Math.round(v + (r[i] - v) * q)).join(",")})`; };
  const ease = x => x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  const back = x => { const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  function canvasOf(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function petal(g, x, y, s, rot, col) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.6, 0, s); g.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.9, -s * 0.6, 0, -s); g.fill(); g.restore(); }

  /* ---------- layout ---------- */
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
    cv.width = VW * DPR; cv.height = VH * DPR; cv.style.width = VW + "px"; cv.style.height = VH + "px";
    u = Math.min(VW / 400, VH / 820, 1.3);
    if (L) layout();
  }
  let minX = 0, minY = 0;
  function layout() {
    const maxZ = Math.max(...L.tiles.map(x => x.z)), top = 120, bottom = VH - 112;
    minX = Math.min(...L.tiles.map(x => x.x)); minY = Math.min(...L.tiles.map(x => x.y));
    const spanX = (Math.max(...L.tiles.map(x => x.x)) - minX) / 2 + 1, spanY = (Math.max(...L.tiles.map(x => x.y)) - minY) / 2 + 1;
    dz = Math.max(3, 5 * u);
    tw = Math.min((VW - 18 - maxZ * dz) / (spanX + 0.12), (bottom - top - maxZ * dz) / ((spanY + 0.12) * 1.26), 78 * u);
    th = tw * 1.26; dz = Math.min(dz, tw * 0.1);
    x0 = (VW - spanX * tw) / 2 + maxZ * dz / 2; y0 = top + (bottom - top - spanY * th) / 2 + maxZ * dz / 2;
    bake();
  }
  // centre of a tile's face on screen
  const boardXY = tl => [x0 + (tl.x - minX) / 2 * tw + tw / 2 - tl.z * dz, y0 + (tl.y - minY) / 2 * th + th / 2 - tl.z * dz];

  /* ---------- sprites ---------- */
  const depthOf = w => Math.max(3, w * 0.1);
  function bakeTile(kind, w, h, look) {
    const S = C.tileStyles.find(x => x.id === styleId) || C.tileStyles[0], depth = depthOf(w), r = w * 0.16;
    const c = canvasOf((w + depth + 4) * DPR, (h + depth + 4) * DPR), g = c.getContext("2d"); g.scale(DPR, DPR);
    // side (thickness), towards the bottom-right
    rr(g, 2 + depth, 2 + depth, w, h, r); g.fillStyle = mix(S.edge, "#000000", 0.12); g.fill();
    rr(g, 2 + depth * 0.5, 2 + depth * 0.5, w, h, r); g.fillStyle = S.edge; g.fill();
    // face
    rr(g, 2, 2, w, h, r); const fg = g.createLinearGradient(0, 2, w * 0.3, 2 + h); fg.addColorStop(0, S.face[0]); fg.addColorStop(1, S.face[1]); g.fillStyle = fg; g.fill();
    g.lineWidth = 1.2; g.strokeStyle = S.line; g.stroke();
    rr(g, 2 + w * 0.07, 2 + h * 0.055, w * 0.86, h * 0.89, r * 0.75); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.3; g.stroke();
    // picture
    g.font = `${Math.round(w * 0.64)}px ${EMOJI}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000";
    g.fillText(set.tiles[kind] || "?", 2 + w / 2, 2 + h * 0.53);
    if (look === "dim") { rr(g, 2, 2, w, h, r); g.fillStyle = "rgba(70,40,80,0.26)"; g.fill(); }
    if (look === "sel") { rr(g, 2, 2, w, h, r); g.fillStyle = "rgba(255,214,90,0.32)"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#ffb52e"; rr(g, 3, 3, w - 2, h - 2, r); g.stroke(); }
    return { c, w: w + depth + 4, h: h + depth + 4 };
  }
  function bake() {
    if (!L || !VW) return;
    sprites = { n: {}, dim: {}, sel: {} };
    const w = tw * 0.97, h = th * 0.97;
    for (let k = 0; k < L.kinds; k++) { sprites.n[k] = bakeTile(k, w, h); sprites.dim[k] = bakeTile(k, w, h, "dim"); sprites.sel[k] = bakeTile(k, w, h, "sel"); }
    bg = canvasOf(VW * DPR, VH * DPR); const g = bg.getContext("2d"); g.scale(DPR, DPR);
    const gr = g.createLinearGradient(0, 0, VW * 0.4, VH); gr.addColorStop(0, set.bg[0]); gr.addColorStop(1, set.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    let sd = (L.n || 7) * 31 + 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) { const x = rnd() * VW, y = rnd() * VH, r = (60 + rnd() * 110) * u, rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, "rgba(255,255,255,0.35)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    // faint blossoms in the corners
    g.globalAlpha = 0.16;
    for (let i = 0; i < 5; i++) { const cx = i % 2 ? VW - 30 * u - rnd() * 50 * u : 30 * u + rnd() * 50 * u, cy = 100 * u + rnd() * (VH - 200 * u), s = (14 + rnd() * 12) * u, rot = rnd() * TAU; for (let p = 0; p < 5; p++) petal(g, cx + Math.cos(rot + p * TAU / 5) * s, cy + Math.sin(rot + p * TAU / 5) * s, s * 0.9, rot + p * TAU / 5 + Math.PI / 2, "#ffffff"); }
    g.globalAlpha = 1;
    // drifting petals (drawn live)
    petals = Array.from({ length: 12 }, () => ({ x: rnd() * VW, y: rnd() * VH, s: (5 + rnd() * 5) * u, r: rnd() * TAU, vr: (rnd() - 0.5) * 1.2, vx: (8 + rnd() * 14) * u, vy: (14 + rnd() * 16) * u, ph: rnd() * TAU }));
  }

  /* ---------- level ---------- */
  function load(lv, opts = {}) {
    L = lv; set = C.sets.find(s => s.id === L.set) || C.sets[0]; st = RU.newState(L);
    vis = st.tiles.map(tl => ({ id: tl.id, k: tl.kind, clear: 0, gone: false, shakeT: 0, spin: 0, appear: 0, lift: 0 }));
    parts = []; texts = []; t = 0; endT = 0; ending = null; combo = 0; elapsed = 0; sel = -1; hintIds = null; attractI = 0;
    movesLeft = RU.moves(st).length;
    hand = L.n === 1 && !opts.bot ? { t: 0 } : null;
    layout();
  }

  /* ---------- actions ---------- */
  function tap(id) {
    if (mode !== "play" || id < 0 || !RU.alive(st, id) || vis[id].clear > 0) return false;
    if (!RU.isFree(st, id)) { vis[id].shakeT = 0.35; Sound.play("blocked"); if (sel >= 0) { sel = -1; } return false; }
    if (sel === id) { sel = -1; Sound.play("tap"); return true; }
    if (sel >= 0 && st.tiles[sel].kind === st.tiles[id].kind) return pair(sel, id);
    if (sel >= 0) vis[sel].shakeT = 0.2;
    sel = id; Sound.play("pick"); return true;
  }
  function pair(a, b) {
    const res = RU.match(st, a, b); if (!res) return false;
    sel = -1; hand = null; hintIds = null; movesLeft = res.moves;
    const A = vis[a], B = vis[b], [ax, ay] = boardXY(st.tiles[a]), [bx, by] = boardXY(st.tiles[b]);
    const mx = (ax + bx) / 2, my = Math.min(ay, by) - th * 0.3;
    // the two tiles glide side by side to the middle, touch and burst
    const left = ax <= bx ? a : b;
    for (const [v, side] of [[A, a === left ? -1 : 1], [B, b === left ? -1 : 1]]) { const [sx, sy] = boardXY(st.tiles[v.id]); v.clear = 0.0001; v.from = [sx, sy]; v.to = [mx + side * tw * 0.5, my]; v.mid = [mx, my]; }
    combo = comboT > 0 ? combo + 1 : 1; comboT = 3;
    Sound.play("match", combo);
    if (res.won) ending = "win"; else if (res.stuck) ending = "stuck";
    return true;
  }
  function undo() {
    if (mode !== "play" || ending === "win") return false;
    const h = RU.undo(st); if (!h) return false;
    for (const id of h) { const v = vis[id]; v.gone = false; v.clear = 0; v.appear = 0.3; v.k = st.tiles[id].kind; }
    sel = -1; hintIds = null; ending = null; movesLeft = RU.moves(st).length; Sound.play("undo"); return true;
  }
  function shuffle() {
    if ((mode !== "play" && mode !== "stuck") || ending === "win") return false;
    const ids = RU.shuffle(st); if (!ids) return false;
    for (const id of ids) vis[id].spin = 0.6;
    sel = -1; hintIds = null; ending = null; mode = "play"; movesLeft = RU.moves(st).length; Sound.play("shuffle"); return true;
  }
  function hint() {
    if (mode !== "play" || ending) return false;
    const p = RU.hint(st); if (!p) return false;
    hintIds = p; hintT = 4; sel = -1; Sound.play("hint"); return true;
  }

  /* ---------- update ---------- */
  function update(dt) {
    t += dt; comboT -= dt; hintT -= dt; if (hintT <= 0) hintIds = null;
    if (mode === "play") elapsed += dt;
    if (hand) hand.t += dt;
    let anim = false;
    for (const v of vis) {
      if (v.gone) continue;
      v.shakeT = Math.max(0, v.shakeT - dt); v.appear = Math.max(0, v.appear - dt);
      if (v.spin > 0) { v.spin = Math.max(0, v.spin - dt); if (v.spin < 0.3) v.k = st.tiles[v.id].kind; }
      const lift = v.id === sel ? 1 : 0; v.lift += (lift - v.lift) * Math.min(1, dt * 18);
      if (v.clear > 0) {
        anim = true; v.clear += dt;
        if (v.clear > 0.5) { v.clear = 0; v.gone = true; if (v.id === Math.max(...vis.filter(o => o.mid === v.mid).map(o => o.id))) burst(v.mid); }
      }
    }
    for (const q of parts) { q.t += dt; q.vy += (q.g || 0) * dt; q.vx *= 1 - (q.drag || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.r += q.vr * dt; }
    parts = parts.filter(q => q.t < q.life);
    for (const x of texts) x.t += dt; texts = texts.filter(x => x.t < 1.1);
    for (const p of petals) { p.x += (p.vx + Math.sin(t * 0.8 + p.ph) * 10 * u) * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.y > VH + 20) { p.y = -20; p.x = Math.random() * VW; } if (p.x > VW + 20) p.x = -20; }
    if (ending && !anim && (mode === "play" || mode === "attract")) {
      endT += dt;
      if (endT > 0.3) {
        if (mode === "attract") { attract(); return; }
        if (ending === "win") { mode = "won"; Sound.play("win"); bloom(); on.win && on.win(L, elapsed); }
        else { mode = "stuck"; Sound.play("lose"); on.stuck && on.stuck(L); }
        ending = null; endT = 0;
      }
    }
    if (mode === "attract" && !ending && !anim) { botT -= dt; if (botT <= 0) { botT = 0.75; const p = L.order[attractI++]; if (p) pair(p[0], p[1]); } }
  }
  const PCOL = ["#ff8fb3", "#ffd1e0", "#ffffff", "#ffc86b", "#c9b6ff", "#9ee6c4"];
  function burst([x, y]) {
    for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, sp = 90 + Math.random() * 220; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, t: 0, life: 0.9, s: (5 + Math.random() * 5) * u, col: PCOL[i % PCOL.length], g: 260, drag: 1.5, petal: true, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 10 }); }
    for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, sp = 60 + Math.random() * 120; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.5, s: (3 + Math.random() * 3) * u, col: "#fff6b0", g: 0, star: true }); }
    parts.push({ x, y, vx: 0, vy: 0, t: 0, life: 0.35, s: tw * 1.4, ring: true });
    const words = ["", "", "LOVELY!", "SWEET!", "BLOOMING!", "DREAMY!", "MAGICAL!"];
    if (combo >= 2) texts.push({ x, y: y - th * 0.5, s: words[Math.min(6, combo)], t: 0, big: true });
  }
  function bloom() { for (let i = 0; i < 110; i++) parts.push({ x: Math.random() * VW, y: -20 - Math.random() * 260, vx: (Math.random() - 0.5) * 120, vy: 90 + Math.random() * 140, t: 0, life: 3.4, s: (6 + Math.random() * 6) * u, col: PCOL[i % PCOL.length], g: 60, petal: true, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 6 }); }

  /* ---------- render ---------- */
  function drawTile(v, x, y, sc = 1, alpha = 1) {
    const tl = st.tiles[v.id], free = RU.isFree(st, v.id) || v.clear > 0;
    const hinted = hintIds && hintIds.includes(v.id);
    const sp = (v.id === sel || hinted && Math.sin(t * 8) > -0.2) ? sprites.sel[v.k] : free || mode === "attract" ? sprites.n[v.k] : sprites.dim[v.k];
    if (!sp) return;
    let sx = sc;
    if (v.shakeT > 0) x += Math.sin(v.shakeT * 60) * 3 * u;
    if (v.appear > 0) { const q = 1 - v.appear / 0.3; sc *= back(q); sx = sc; }
    if (v.spin > 0) sx *= Math.max(0.04, Math.abs(Math.cos((0.6 - v.spin) / 0.6 * Math.PI)));
    const w = tw * 0.97, h = th * 0.97;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y - v.lift * 5 * u); ctx.scale(sx, sc);
    if (v.lift > 0.05) { ctx.shadowColor = "rgba(90,40,70,0.35)"; ctx.shadowBlur = 12 * u * v.lift; ctx.shadowOffsetY = 6 * u * v.lift; }
    ctx.drawImage(sp.c, -w / 2 - 2, -h / 2 - 2, sp.w, sp.h);
    ctx.restore();
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.drawImage(bg, 0, 0, VW, VH);
    // petals drifting behind the board
    ctx.globalAlpha = 0.55; for (const p of petals) petal(ctx, p.x, p.y, p.s, p.r, "#ffffff"); ctx.globalAlpha = 1;
    // board: bottom layer first, then rows top→bottom, left→right (each tile's side hides under its neighbours)
    const board = vis.filter(v => !v.gone && v.clear <= 0).sort((a, b) => { const A = st.tiles[a.id], B = st.tiles[b.id]; return A.z - B.z || A.y - B.y || A.x - B.x; });
    // soft shadow under the bottom layer (live, so it leaves with the tiles)
    ctx.fillStyle = "rgba(120,60,100,0.13)";
    for (const v of board) { const tl = st.tiles[v.id]; if (tl.z) break; const [x, y] = boardXY(tl); rr(ctx, x - tw / 2 + 5 * u, y - th / 2 + 9 * u, tw, th, tw * 0.18); ctx.fill(); }
    const selV = [];
    for (const v of board) { if (v.id === sel && v.lift > 0.05) { selV.push(v); continue; } const [x, y] = boardXY(st.tiles[v.id]); drawTile(v, x, y); }
    for (const v of selV) { const [x, y] = boardXY(st.tiles[v.id]); drawTile(v, x, y); }
    // hinted pair: a soft pulsing glow
    if (hintIds) for (const id of hintIds) { if (!RU.alive(st, id)) continue; const [x, y] = boardXY(st.tiles[id]), a = 0.55 + 0.45 * Math.sin(t * 7);
      ctx.save(); ctx.shadowColor = "#ffd34d"; ctx.shadowBlur = 16 * u; ctx.strokeStyle = `rgba(255,190,60,${a})`; ctx.lineWidth = 4 * u; rr(ctx, x - tw * 0.5, y - th * 0.5, tw * 0.97, th * 0.97, tw * 0.16); ctx.stroke(); ctx.restore(); }
    // pairs being cleared: glide together, squash, fade
    for (const v of vis) if (!v.gone && v.clear > 0) {
      const e = Math.min(1, v.clear / 0.32), q = ease(e);
      const x = v.from[0] + (v.to[0] - v.from[0]) * q, y = v.from[1] + (v.to[1] - v.from[1]) * q - Math.sin(e * Math.PI) * 26 * u;
      const k = v.clear > 0.32 ? (v.clear - 0.32) / 0.18 : 0;
      drawTile(v, x + (v.mid[0] - x) * k * 0.6, y, (1 + Math.sin(e * Math.PI) * 0.12) * (1 - k * 0.5), 1 - k);
    }
    // particles + texts
    for (const q of parts) {
      const a = 1 - q.t / q.life; ctx.globalAlpha = Math.max(0, Math.min(1, a * 1.6));
      if (q.ring) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4 * u * a; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * (1 - a) * 0.6 + 4, 0, TAU); ctx.stroke(); }
      else if (q.petal) petal(ctx, q.x, q.y, q.s, q.r, q.col);
      else if (q.star) { ctx.fillStyle = q.col; ctx.save(); ctx.translate(q.x, q.y); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a2 = i / 10 * TAU, r = i % 2 ? q.s * 0.45 : q.s; ctx[i ? "lineTo" : "moveTo"](Math.cos(a2) * r, Math.sin(a2) * r); } ctx.fill(); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
    for (const x of texts) {
      const e = x.t / 1.1, sz = 28 * u * (x.t < 0.15 ? back(x.t / 0.15) : 1);
      ctx.globalAlpha = 1 - Math.max(0, e - 0.6) / 0.4; ctx.font = `900 ${Math.round(sz)}px ui-rounded, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 6 * u; ctx.lineJoin = "round"; ctx.strokeStyle = "#7a3f68"; ctx.strokeText(x.s, x.x, x.y - e * 36 * u); ctx.fillStyle = "#fff3f8"; ctx.fillText(x.s, x.x, x.y - e * 36 * u);
    }
    ctx.globalAlpha = 1;
    if (hand && mode === "play") {
      if (!hand.pair || !RU.alive(st, hand.pair[0]) || !RU.alive(st, hand.pair[1])) hand.pair = RU.hint(st);
      if (hand.pair) { const id = sel === hand.pair[0] ? hand.pair[1] : hand.pair[0], [x, y] = boardXY(st.tiles[id]); drawHand(x + tw * 0.15, y + th * 0.2 + Math.sin(t * 5) * 6 * u); }
    }
  }
  function drawHand(x, y) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4); const q = u * 1.1;
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#4a3550"; ctx.lineWidth = 3 * q; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-6 * q, 0); ctx.lineTo(-6 * q, -26 * q); ctx.quadraticCurveTo(0, -34 * q, 6 * q, -26 * q); ctx.lineTo(6 * q, -8 * q); ctx.lineTo(18 * q, -6 * q); ctx.quadraticCurveTo(26 * q, 0, 22 * q, 14 * q); ctx.lineTo(16 * q, 30 * q); ctx.lineTo(-8 * q, 30 * q); ctx.lineTo(-16 * q, 8 * q); ctx.quadraticCurveTo(-14 * q, 0, -6 * q, 4 * q); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }

  /* ---------- input: the topmost tile under the finger ---------- */
  function tileAt(px, py) {
    let best = null;
    for (const v of vis) {
      if (v.gone || v.clear > 0) continue;
      const tl = st.tiles[v.id], [x, y] = boardXY(tl);
      if (Math.abs(px - x) < tw * 0.5 && Math.abs(py - y) < th * 0.5 && (!best || tl.z > best.z)) best = { id: v.id, z: tl.z };
    }
    return best ? best.id : -1;
  }
  cv.addEventListener("pointerdown", e => { Sound.unlock(); if (mode !== "play") return; tap(tileAt(e.clientX, e.clientY)); });
  addEventListener("resize", resize);

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (mode !== "paused" && mode !== "idle") try { update(dt); } catch (e) { console.error(e); }
    if (L && VW) try { render(); } catch (e) { console.error(e); }
  }
  function start(n) { load(RU.level(n)); mode = "play"; }
  function startDaily(key) { load(RU.daily(key)); mode = "play"; }
  function attract() { load(RU.level(4 + Math.floor(Math.random() * 8)), { bot: true }); mode = "attract"; botT = 1.2; }
  function busy() { return vis.some(v => v.clear > 0 || v.spin > 0) || !!ending; }
  resize(); requestAnimationFrame(frame);

  return {
    on, start, startDaily, attract, tap, pair, undo, shuffle, hint,
    setStyle(id) { styleId = id; if (L) bake(); },
    pause(p) { if (p && mode === "play") mode = "paused"; else if (!p && mode === "paused") { mode = "play"; last = 0; } },
    step(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) update(dt); },
    busy, tileXY: id => boardXY(st.tiles[id]),
    get selected() { return sel; }, get moves() { return movesLeft; },
    get mode() { return mode; }, set mode(v) { mode = v; }, get level() { return L; }, get state() { return st; }, get elapsed() { return elapsed; }
  };
})();
