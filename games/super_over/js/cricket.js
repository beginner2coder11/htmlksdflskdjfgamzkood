/* SUPER OVER CRICKET — the match logic (no drawing): bowling a ball, what a swing does, and the fielders.
   Field coordinates are metres: the batter stands at (0, 0), the bowler's end is at y = 20, x > 0 is the off
   side (right on screen), z is height. The boundary is a circle of radius 66 around the middle of the pitch.
   bowl() makes one delivery; play() turns a swing (or no swing) into what happens: a miss, bowled, caught,
   or runs, with the ball's whole path and where the fielders run, so the game can simply play it back. */
window.Cricket = (() => {
  const C = window.GAME_CONFIG;
  const RB = 66, CX = 0, CY = 10, D2R = Math.PI / 180;
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const outside = (x, y) => Math.hypot(x - CX, y - CY) > RB;
  const polar = (deg, r) => ({ x: Math.sin(deg * D2R) * r, y: Math.cos(deg * D2R) * r });

  /* ---------- fields: 9 fielders (angle from straight, + = off side; distance from the batter) ---------- */
  const PLANS = {
    // ring fielders save singles; deep fielders guard the rope
    balanced: [[25, 26], [-25, 26], [70, 27], [-70, 28], [105, 24], [-110, 26], [18, 62], [-30, 61], [-140, 45]],
    attack:   [[28, 24], [-28, 25], [60, 26], [-65, 25], [95, 22], [-100, 24], [130, 18], [-20, 60], [45, 58]],
    death:    [[30, 27], [-30, 27], [75, 30], [-80, 56], [110, 52], [-120, 54], [5, 66], [-40, 62], [45, 60]]
  };
  function field(plan, R) { return PLANS[plan].map(([a, r]) => polar(a + (R() - 0.5) * 10, r + (R() - 0.5) * 6)); }

  /* ---------- a delivery ---------- */
  // rules = a size from config; style = "pace" | "swing" | "spin"
  function bowl(rules, style, R) {
    const v = rules.variety, roll = R();
    let kind = "good";
    if (roll < v.yorker) kind = "yorker"; else if (roll < v.yorker + v.short) kind = "short"; else if (roll < v.yorker + v.short + 0.3) kind = "full";
    const L = { yorker: [0.8, 1.5, 0.12], full: [2, 3.5, 0.42], good: [4.5, 6.5, 0.75], short: [8, 10, 1.45] }[kind];
    const yb = lerp(L[0], L[1], R()), zArr = L[2] * (0.9 + R() * 0.2);
    let t2 = rules.speed * (0.94 + R() * 0.12), slower = false;
    if (R() < v.slower) { t2 *= 1.33; slower = true; }
    const x1 = lerp(-0.45, 0.65, R());                   // where it reaches the batter (stumps at x = 0)
    let xb = x1, swing = 0;
    if (style === "spin") { t2 *= 1.22; xb = x1 - (R() < 0.5 ? 1 : -1) * (0.25 + R() * 0.3) * v.swing; }
    else if (style === "swing") swing = (R() < 0.5 ? 1 : -1) * (0.3 + R() * 0.4) * v.swing;
    else xb = x1 + (R() - 0.5) * 0.15;
    const xr = clamp(xb - swing * 0.8 + (R() - 0.5) * 0.3, -1.2, 1.2);
    const t1 = t2 * (19 - yb) / (19 - 0.3) * 0.98;
    const label = slower ? "Slower ball" : { yorker: "Yorker", short: "Bouncer", full: "Full", good: "Good length" }[kind];
    return { kind, slower, style, xr, xb, yb, x1, zArr, swing, t1, t2, label, hitsStumps: Math.abs(x1) < 0.15 && zArr < 0.72 };
  }
  // the ball's position at time t after release (it carries on to the keeper if not hit)
  function at(d, t) {
    if (t <= d.t1) { const u = t / d.t1; return { x: lerp(d.xr, d.xb, u) + d.swing * Math.sin(Math.PI * u) * 0.5, y: lerp(19, d.yb, u), z: 2.1 * (1 - u) + 0.35 * Math.sin(Math.PI * u) * (1 - u) }; }
    if (t <= d.t2) { const u = (t - d.t1) / (d.t2 - d.t1); return { x: lerp(d.xb, d.x1, u), y: lerp(d.yb, 0.3, u), z: d.zArr * (1 - (1 - u) * (1 - u)) }; }
    const u = (t - d.t2) / (d.t2 * 0.2); return { x: d.x1 + (d.x1 - d.xb) * 0.15 * u, y: lerp(0.3, -3.6, Math.min(1, u)), z: Math.max(0.3, d.zArr * (1 - 0.3 * u)) };
  }

  /* ---------- a swing ---------- */
  // dt = swing time minus the moment the ball reaches the bat (seconds, negative = early), or null for no swing
  function play(d, dt, loft, rules, fielders, R) {
    const res = { path: [], chase: null, runs: 0, out: false, how: "", text: "", quality: 0 };
    if (dt === null || Math.abs(dt) > rules.edge) {
      if (d.hitsStumps) Object.assign(res, { out: true, how: "Bowled", text: "BOWLED!" });
      else Object.assign(res, { text: dt === null ? "Left alone" : "Missed!" });
      res.miss = true; return res;
    }
    const pos0 = at(d, d.t2), start = { x: pos0.x * 0.6, y: 0.6, z: Math.max(0.4, pos0.z) };
    let angle, q, edge = false;
    if (Math.abs(dt) > rules.good) {               // an edge: off the side of the bat, fine behind the wicket
      edge = true; q = 0.15; angle = (dt < 0 ? -1 : 1) * (145 + R() * 25);
      if (loft || R() < rules.edgeCatch) {
        const kp = { x: d.x1 * 0.5 + (dt < 0 ? -0.8 : 0.9), y: -3.4 };
        res.path = arc(start, { x: kp.x, y: kp.y }, 0.38, 1.3);
        Object.assign(res, { out: true, how: "Caught behind", text: "CAUGHT BEHIND!", catchBy: -1, catchAt: kp, edge: true });
        return res;
      }
    } else {
      const dn = dt / rules.good; q = Math.abs(dt) <= rules.perfect ? 1 : 1 - Math.abs(dn) * 0.85;
      angle = dn * 72 + clamp(d.x1 * 22, -12, 18) + (R() - 0.5) * 12;
      if (d.kind === "short" && dn < 0) angle -= 15;      // early on a short ball: a pull to leg
    }
    res.quality = q; res.perfect = q === 1;
    const dir = { x: Math.sin(angle * D2R), y: Math.cos(angle * D2R) };
    const yorker = d.kind === "yorker" ? 0.62 : 1;
    if (loft && !edge) {
      const carry = (28 + Math.pow(q, 1.4) * 60 + R() * 8) * (d.kind === "short" ? 1.08 : 1) * yorker;
      const L = { x: start.x + dir.x * carry, y: start.y + dir.y * carry }, T = 1.15 + carry / 52, peak = 6 + carry * 0.25;
      if (outside(L.x, L.y)) { res.path = arc(start, L, T, peak); return Object.assign(res, { runs: 6, six: true, text: "SIX!" }); }
      // can a fielder get under it?
      let best = -1, bt = 1e9;
      fielders.forEach((f, i) => { const need = Math.hypot(f.x - L.x, f.y - L.y) - 1.8, t = 0.35 + Math.max(0, need) / rules.fieldSpeed; if (t <= T && t < bt) { bt = t; best = i; } });
      res.path = arc(start, L, T, peak);
      if (best >= 0) {
        res.chase = { i: best, to: L, t: T };
        if (R() < rules.catchP) return Object.assign(res, { out: true, how: "Caught", text: "CAUGHT!", catchBy: best, catchAt: L });
        res.dropped = true;
        return roll(res, L, dir, 3, T, fielders, rules, R, "DROPPED!");
      }
      return roll(res, L, dir, 9 + q * 6, T, fielders, rules, R);
    }
    const v0 = (edge ? 12 + R() * 6 : 12 + q * 21 + R() * 3) * yorker;
    res.path = [{ t: 0, ...start }];
    return roll(res, start, dir, v0, 0, fielders, rules, R);
  }
  // a high ball from a to b taking T seconds and peaking at height h
  function arc(a, b, T, h) {
    const out = []; for (let i = 0; i <= 30; i++) { const u = i / 30; out.push({ t: u * T, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z || 1, 0, u) + 4 * h * u * (1 - u) }); }
    return out;
  }
  // the ball running along the ground from p in direction dir, slowing down; a fielder stops it, or it reaches the rope
  function roll(res, p, dir, v0, t0, fielders, rules, R, text) {
    const dec = 4.2, stopT = v0 / dec, ts = [];
    let hitBy = -1, hitT = 0, hitP = null, four = false;
    for (let t = 0.05; t <= stopT + 0.001; t += 0.05) {
      const s = v0 * t - 0.5 * dec * t * t, x = p.x + dir.x * s, y = p.y + dir.y * s;
      ts.push({ t: t0 + t, x, y, z: 0 });
      if (outside(x, y)) { four = true; break; }
      // a fielder gets there in time (after a short reaction)
      for (let i = 0; i < fielders.length; i++) {
        if (res.catchBy === i) continue;
        const f = fielders[i], need = Math.hypot(f.x - x, f.y - y) - 1.4;
        if (0.3 + Math.max(0, need) / rules.fieldSpeed <= t0 + t) { hitBy = i; hitT = t0 + t; hitP = { x, y }; break; }
      }
      if (hitBy >= 0) break;
    }
    res.path.push(...ts);
    if (four) return Object.assign(res, { runs: 4, four: true, text: text ? text + " FOUR!" : "FOUR!", chase: res.chase || nearest(fielders, ts[ts.length - 1], t0 + stopT) });
    const end = ts[ts.length - 1] || { x: p.x, y: p.y, t: t0 };
    let tf = hitT, fi = hitBy;
    if (hitBy < 0) { const n = nearest(fielders, end, end.t); fi = n.i; tf = Math.max(end.t, 0.3 + Math.max(0, Math.hypot(fielders[fi].x - end.x, fielders[fi].y - end.y) - 1.4) / rules.fieldSpeed); hitP = end; }
    const throwT = Math.hypot(hitP.x - CX, hitP.y - CY) / 26 + 0.5, total = tf + throwT;
    const runs = Math.max(0, Math.min(3, Math.floor((total - 0.4) / 2.7)));
    res.chase = { i: fi, to: hitP, t: tf };
    return Object.assign(res, { runs, text: text || (runs === 0 ? "No run" : runs === 1 ? "1 RUN" : runs + " RUNS") });
  }
  function nearest(fielders, p, t) { let bi = 0, bd = 1e9; fielders.forEach((f, i) => { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < bd) { bd = d; bi = i; } }); return { i: bi, to: { x: p.x, y: p.y }, t }; }

  /* ---------- a match: the chase ---------- */
  const STYLES = ["pace", "swing", "spin"];
  const PLAN_BY = { easy: ["balanced", "attack"], medium: ["balanced", "attack", "death"], hard: ["death", "balanced", "death"] };
  function chase(size, seed) {
    const R = rng(seed), r = C.sizes[size];
    const target = r.targets[0] + Math.floor(R() * (r.targets[1] - r.targets[0] + 1));
    return { size, seed, target, balls: C.balls, wickets: C.wickets, style: STYLES[Math.floor(R() * 3)], plan: PLAN_BY[size][Math.floor(R() * PLAN_BY[size].length)] };
  }
  function daily(key) { const [y, m, d] = key.split("-").map(Number), wd = new Date(y, m - 1, d).getDay(); return chase(C.dailyByWeekday[wd], y * 10000 + m * 100 + d); }
  function journey(n) {
    let s = C.journey.bands[0][1], from = 1, to = C.journey.count;
    C.journey.bands.forEach(([f, id], i) => { if (n >= f) { s = id; from = f; to = (C.journey.bands[i + 1] || [C.journey.count + 1])[0] - 1; } });
    const m = chase(s, 7000 + n * 131), r = C.sizes[s], k = (n - from) / Math.max(1, to - from);
    m.target = Math.round(lerp(r.targets[0], r.targets[1], k));     // targets climb through each band
    return m;
  }
  return { rng, bowl, at, play, field, chase, daily, journey, RB, CX, CY, PLANS };
})();
