/* POCKET POOL — the table, its physics, layouts and a computer player (no drawing).
   The table is L × T metres with (0, 0) at the top-left cushion. Ball 0 is the cue ball. step() moves everything
   by dt with rolling friction, ball-to-ball and cushion bounces, pocket jaws and pockets. shoot() strikes the cue
   ball; simulate() plays a shot out to rest on a copy and reports what happened. best() is the computer's choice
   of shot (ghost-ball aiming, then tried for real), used for hints and to check every layout can be cleared. */
window.Pool = (() => {
  const L = 2.24, T = 1.12, R = 0.0286, DEC = 0.62, DRAG = 0.1, E_BALL = 0.95, E_CUSH = 0.78;
  const VMIN = 0.35, VMAX = 5.6, DT = 1 / 480;
  const CM = 0.105, MM = 0.06;                                   // pocket mouth: corners (along each cushion), middles (half width)
  const POCKETS = [[-0.014, -0.014, 0.072], [L / 2, -0.034, 0.064], [L + 0.014, -0.014, 0.072], [-0.014, T + 0.014, 0.072], [L / 2, T + 0.034, 0.064], [L + 0.014, T + 0.014, 0.072]];
  // where to aim a ball into each pocket (just inside the mouth)
  const AIMS = [[0.035, 0.035], [L / 2, 0.005], [L - 0.035, 0.035], [0.035, T - 0.035], [L / 2, T - 0.005], [L - 0.035, T - 0.035]];
  const JAWS = [[CM, 0], [0, CM], [L - CM, 0], [L, CM], [0, T - CM], [CM, T], [L, T - CM], [L - CM, T], [L / 2 - MM, 0], [L / 2 + MM, 0], [L / 2 - MM, T], [L / 2 + MM, T]];
  const HEAD = [L * 0.25, T / 2];
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const copy = s => ({ balls: s.balls.map(b => ({ ...b })) });
  const speed = p => VMIN + Math.max(0, Math.min(1, p)) * (VMAX - VMIN);

  /* ---------- physics ---------- */
  function shoot(s, angle, power) { const c = s.balls[0]; const v = speed(power); c.vx = Math.cos(angle) * v; c.vy = Math.sin(angle) * v; s.ev = { first: -1, potted: [], cush: 0, hits: 0 }; }
  const moving = s => s.balls.some(b => b.on && (b.vx || b.vy));
  // one tick; returns events for sound: [{t:"ball"|"cush"|"pot", v, id}]
  function step(s, dt = DT, out) {
    const B = s.balls, ev = s.ev || (s.ev = { first: -1, potted: [], cush: 0, hits: 0 });
    for (const b of B) {
      if (!b.on || (!b.vx && !b.vy)) continue;
      const v = Math.hypot(b.vx, b.vy), nv = v - (DEC + DRAG * v) * dt;
      if (nv <= 0.004) { b.vx = b.vy = 0; continue; }
      b.vx *= nv / v; b.vy *= nv / v; b.x += b.vx * dt; b.y += b.vy * dt;
      b.roll = (b.roll || 0) + nv * dt / R;
    }
    // balls
    for (let i = 0; i < B.length; i++) {
      const a = B[i]; if (!a.on) continue;
      for (let j = i + 1; j < B.length; j++) {
        const b = B[j]; if (!b.on) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= 4 * R * R || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, over = 2 * R - d;
        a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel <= 0) continue;
        const k = rel * (1 + E_BALL) / 2;
        a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny;
        if (a.id === 0 && ev.first < 0) ev.first = b.id; else if (b.id === 0 && ev.first < 0) ev.first = a.id;
        ev.hits++; out && out.push({ t: "ball", v: rel });
      }
    }
    for (const b of B) {
      if (!b.on) continue;
      // cushions, except across a pocket mouth
      if (b.x < R && !(b.y < CM || b.y > T - CM)) { b.x = R; if (b.vx < 0) { out && out.push({ t: "cush", v: -b.vx }); b.vx = -b.vx * E_CUSH; b.vy *= 0.97; ev.cush++; } }
      if (b.x > L - R && !(b.y < CM || b.y > T - CM)) { b.x = L - R; if (b.vx > 0) { out && out.push({ t: "cush", v: b.vx }); b.vx = -b.vx * E_CUSH; b.vy *= 0.97; ev.cush++; } }
      const mouth = b.x < CM || b.x > L - CM || Math.abs(b.x - L / 2) < MM;
      if (b.y < R && !mouth) { b.y = R; if (b.vy < 0) { out && out.push({ t: "cush", v: -b.vy }); b.vy = -b.vy * E_CUSH; b.vx *= 0.97; ev.cush++; } }
      if (b.y > T - R && !mouth) { b.y = T - R; if (b.vy > 0) { out && out.push({ t: "cush", v: b.vy }); b.vy = -b.vy * E_CUSH; b.vx *= 0.97; ev.cush++; } }
      // the points of the pocket jaws
      for (const [jx, jy] of JAWS) {
        const dx = b.x - jx, dy = b.y - jy, d2 = dx * dx + dy * dy;
        if (d2 >= R * R || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = jx + nx * R; b.y = jy + ny * R;
        const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= (1 + E_CUSH) * vn * nx; b.vy -= (1 + E_CUSH) * vn * ny; out && out.push({ t: "cush", v: -vn }); }
      }
      // pockets
      for (let p = 0; p < 6; p++) {
        const [px, py, pr] = POCKETS[p];
        if (Math.hypot(b.x - px, b.y - py) < pr || b.x < -0.05 || b.x > L + 0.05 || b.y < -0.05 || b.y > T + 0.05) {
          b.on = false; b.vx = b.vy = 0; b.pocket = p; ev.potted.push(b.id); out && out.push({ t: "pot", id: b.id, p }); break;
        }
      }
    }
  }
  // play a shot out on a copy: { state, potted, scratch, first, ticks }
  function simulate(s0, angle, power, limit = 480 * 25) {
    const s = copy(s0); shoot(s, angle, power); let n = 0;
    while (moving(s) && n++ < limit) step(s);
    return { state: s, potted: s.ev.potted.filter(i => i > 0), scratch: s.ev.potted.includes(0), first: s.ev.first, cush: s.ev.cush };
  }
  // after a scratch: the cue ball goes back on the head spot (or the nearest free place)
  function respot(s) {
    const c = s.balls[0]; c.vx = c.vy = 0; c.on = true; delete c.pocket;
    for (let r = 0; r < 0.5; r += 0.02) for (let a = 0; a < 6.28; a += 0.5) {
      const x = HEAD[0] + Math.cos(a) * r, y = HEAD[1] + Math.sin(a) * r;
      if (x < R * 2 || x > L - R * 2 || y < R * 2 || y > T - R * 2) continue;
      if (s.balls.every(b => b.id === 0 || !b.on || Math.hypot(b.x - x, b.y - y) > 2.3 * R)) { c.x = x; c.y = y; return; }
    }
  }

  /* ---------- rules ---------- */
  const lowest = s => { let m = 99; for (const b of s.balls) if (b.id && b.on && b.id < m) m = b.id; return m; };
  const left = s => s.balls.filter(b => b.id && b.on).length;
  // what a finished shot means: { foul, why, potted }
  function judge(before, res, rules) {
    let foul = false, why = "";
    if (res.scratch) { foul = true; why = "Scratch! The cue ball went in."; }
    else if (rules.order && res.first !== lowest(before)) { foul = true; why = res.first < 0 ? "Foul: no ball hit." : `Foul: hit the ${lowest(before)} first.`; }
    return { foul, why, potted: res.potted };
  }

  /* ---------- layouts ---------- */
  function layout(rules, seed) {
    const Rr = rng(seed), balls = [{ id: 0, x: 0, y: 0, vx: 0, vy: 0, on: true }];
    const okP = (x, y) => POCKETS.every(([px, py]) => Math.hypot(x - px, y - py) > rules.pocketGap) && balls.every(b => Math.hypot(b.x - x, b.y - y) > 3.2 * R);
    let t = 0;
    for (let id = 1; id <= rules.balls; id++) {
      let x, y;
      do { x = 0.2 + Rr() * (L - 0.32); y = 0.07 + Rr() * (T - 0.14); t++; } while (!okP(x, y) && t < 5000);
      balls.push({ id, x, y, vx: 0, vy: 0, on: true });
    }
    let cx, cy;
    do { cx = 0.12 + Rr() * (L * 0.3); cy = 0.12 + Rr() * (T - 0.24); t++; } while (!balls.slice(1).every(b => Math.hypot(b.x - cx, b.y - cy) > 0.16) && t < 9000);
    balls[0].x = cx; balls[0].y = cy;
    return { balls };
  }
  const pack = s => s.balls.map(b => [Math.round(b.x * 1000), Math.round(b.y * 1000)]);
  const unpack = a => ({ balls: a.map(([x, y], id) => ({ id, x: x / 1000, y: y / 1000, vx: 0, vy: 0, on: true })) });

  /* ---------- the computer player ---------- */
  function clear(s, x1, y1, x2, y2, skip, gap = 2 * R) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    for (const b of s.balls) {
      if (!b.on || skip.includes(b.id)) continue;
      const u = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / l2)), px = x1 + dx * u, py = y1 + dy * u;
      if (Math.hypot(b.x - px, b.y - py) < gap - 0.002) return false;
    }
    return true;
  }
  // straight-in pots the cue ball can make from here (no simulation): [{ angle, power, id, p, cut }]
  function candidates(s, rules) {
    const c = s.balls[0], out = [], lo = lowest(s);
    for (const b of s.balls) {
      if (!b.id || !b.on || (rules.order && b.id !== lo)) continue;
      for (let p = 0; p < 6; p++) {
        const [ax, ay] = AIMS[p], dx = ax - b.x, dy = ay - b.y, d2 = Math.hypot(dx, dy), ux = dx / d2, uy = dy / d2;
        // the middle pockets only take balls coming in fairly square
        if ((p === 1 || p === 4) && Math.abs(uy) < 0.45) continue;
        const gx = b.x - ux * 2 * R, gy = b.y - uy * 2 * R;
        if (gx < R || gx > L - R || gy < R || gy > T - R) continue;
        const cx = gx - c.x, cy = gy - c.y, d1 = Math.hypot(cx, cy); if (d1 < 0.001) continue;
        const cos = (cx * ux + cy * uy) / d1; if (cos < 0.3) continue;
        if (!clear(s, c.x, c.y, gx, gy, [0, b.id]) || !clear(s, b.x, b.y, ax, ay, [b.id])) continue;
        const need = Math.sqrt(2 * (DEC + 0.25) * (d2 + 0.12)) / cos, v0 = Math.sqrt(need * need + 2 * (DEC + 0.25) * d1) * 1.12;
        out.push({ angle: Math.atan2(cy, cx), power: (v0 - VMIN) / (VMAX - VMIN), id: b.id, p, cut: cos, d: d1 + d2 });
      }
    }
    return out.sort((a, b) => b.cut * 2 - b.d * 0.3 - (a.cut * 2 - a.d * 0.3));
  }
  // the best shot found by trying the likeliest pots for real: { angle, power, pots, sure }
  function best(s, rules, tries = 10) {
    const cand = candidates(s, rules).slice(0, tries);
    let top = null;
    for (const c of cand) for (const m of [1, 1.35, 0.8, 1.8]) {
      const pw = Math.min(1, Math.max(0.02, c.power * m)), r = simulate(s, c.angle, pw), j = judge(s, r, rules);
      if (j.foul || !r.potted.length) continue;
      const next = left(r.state) ? candidates(r.state, rules).length : 99;
      const score = r.potted.length * 10 + Math.min(6, next) - pw * 2;
      if (!top || score > top.score) top = { angle: c.angle, power: pw, pots: r.potted.length, score, sure: true };
      break;
    }
    if (top) return top;
    // nothing pots: hit the (lowest) ball softly so the turn is at least legal
    const c = s.balls[0], lo = lowest(s), tgt = s.balls.find(b => b.on && b.id && (!rules.order || b.id === lo));
    if (!tgt) return null;
    return { angle: Math.atan2(tgt.y - c.y, tgt.x - c.x), power: 0.35, pots: 0, sure: false };
  }
  // how many shots the computer needs to clear a layout (Infinity if it can't within max)
  function solve(s0, rules, max = 30) {
    let s = copy(s0), shots = 0;
    while (left(s) && shots < max) {
      const b = best(s, rules); if (!b) return Infinity;
      const r = simulate(s, b.angle, b.power); shots++;
      const j = judge(s, r, rules); s = r.state; s.ev = null;
      if (j.foul) { shots++; if (r.scratch) respot(s); }
    }
    return left(s) ? Infinity : shots;
  }
  return { L, T, R, POCKETS, JAWS, HEAD, VMIN, VMAX, DT, rng, copy, speed, shoot, step, moving, simulate, respot, lowest, left, judge, layout, pack, unpack, candidates, best, solve };
})();
