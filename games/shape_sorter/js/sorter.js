/* SHAPE SORTER — shapes, colours and rounds. A round is a set of targets and the pieces that go in them:
     holes:  a board with shape-shaped holes; each piece fits one hole (match the shape)
     color:  coloured baskets; sort pieces by colour (their shapes don't matter)
     shape:  baskets marked with a shape; sort pieces by shape (their colours don't matter)
     size:   a big box and a small box (and a middle one); sort pieces by size
   Sorter.round(level, rng) builds one: { type, targets: [{ shape | color | size }], pieces: [{ shape, color,
   size, to }] } where "to" is the index of the right target. Sorter.path(ctx, shape, r) traces a shape of
   radius r around (0, 0). Everything is plain data, so node can test it. */
window.Sorter = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pickN = (R, arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  const one = (R, arr) => arr[Math.floor(R() * arr.length)];
  const SIZES = { big: 1, middle: 0.74, small: 0.5 };
  // look-alike shapes never share a round (a toddler can't be expected to tell a circle from an oval at a glance)
  const LOOKALIKE = { circle: ["oval"], oval: ["circle"], square: ["rectangle", "diamond"], rectangle: ["square"], diamond: ["square"], pentagon: ["hexagon"], hexagon: ["pentagon"] };
  function pickShapes(R, shapes, n) {
    const out = []; for (const s of pickN(R, shapes, shapes.length)) { if (out.length === n) break; if (!out.some(o => (LOOKALIKE[o] || []).includes(s))) out.push(s); }
    return out.length === n ? out : pickN(R, shapes, n);
  }

  function round(L, R) {
    const shapes = L.shapes || C.shapeOrder.slice(0, 4), colors = L.colors || C.colorOrder.slice(0, 4), k = L.targets || 2;
    let targets = [], pieces = [];
    if (L.type === "holes") {
      targets = pickShapes(R, shapes, k).map(shape => ({ shape }));
      const cols = pickN(R, colors, Math.min(colors.length, k));
      pieces = targets.map((t, i) => ({ shape: t.shape, color: cols[i % cols.length], size: "big", to: i }));
    } else if (L.type === "color") {
      targets = pickN(R, colors, k).map(color => ({ color }));
      pieces = spread(R, k, L.pieces || k * 2).map(i => ({ shape: one(R, shapes), color: targets[i].color, size: "big", to: i }));
    } else if (L.type === "shape") {
      targets = pickShapes(R, shapes, k).map(shape => ({ shape }));
      pieces = spread(R, k, L.pieces || k * 2).map(i => ({ shape: targets[i].shape, color: one(R, colors), size: "big", to: i }));
    } else if (L.type === "size") {
      const ids = k >= 3 ? ["big", "middle", "small"] : ["big", "small"];
      targets = ids.map(size => ({ size }));
      pieces = spread(R, ids.length, L.pieces || ids.length * 2).map(i => ({ shape: one(R, shapes), color: one(R, colors), size: ids[i], to: i }));
    } else throw new Error("unknown round type " + L.type);
    // shuffle where the pieces start
    pieces = pickN(R, pieces, pieces.length);
    return { type: L.type, targets, pieces };
  }
  // n target indices, every target used at least once, the rest spread evenly
  function spread(R, k, n) { const out = []; for (let i = 0; i < n; i++) out.push(i % k); return pickN(R, out, n); }

  /* ---------- shapes ---------- */
  function poly(c, n, r, rot = -Math.PI / 2) { c.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }
  const PATH = {
    circle(c, r) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); },
    square(c, r) { const s = r * 0.86; c.beginPath(); c.roundRect(-s, -s, s * 2, s * 2, r * 0.12); },
    triangle(c, r) { c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.98, r * 0.72); c.lineTo(-r * 0.98, r * 0.72); c.closePath(); },
    rectangle(c, r) { c.beginPath(); c.roundRect(-r, -r * 0.58, r * 2, r * 1.16, r * 0.1); },
    star(c, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r * 1.02; c.lineTo(Math.cos(a) * q, Math.sin(a) * q + r * 0.06); } c.closePath(); },
    heart(c, r) { c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.25, r * 0.05, -r * 0.85, -r * 1.05, 0, -r * 0.42); c.bezierCurveTo(r * 0.85, -r * 1.05, r * 1.25, r * 0.05, 0, r * 0.9); c.closePath(); },
    oval(c, r) { c.beginPath(); c.ellipse(0, 0, r, r * 0.66, 0, 0, Math.PI * 2); },
    diamond(c, r) { c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, 0); c.lineTo(0, r); c.lineTo(-r * 0.72, 0); c.closePath(); },
    pentagon(c, r) { poly(c, 5, r * 0.98); },
    hexagon(c, r) { poly(c, 6, r * 0.95, 0); },
    moon(c, r) { c.beginPath(); c.arc(0, 0, r, Math.PI * 0.32, Math.PI * 1.68); c.arc(r * 0.55, 0, r * 0.82, Math.PI * 1.25, Math.PI * 0.75, true); c.closePath(); },
    cross(c, r) { const a = r * 0.34; c.beginPath(); c.moveTo(-a, -r); c.lineTo(a, -r); c.lineTo(a, -a); c.lineTo(r, -a); c.lineTo(r, a); c.lineTo(a, a); c.lineTo(a, r); c.lineTo(-a, r); c.lineTo(-a, a); c.lineTo(-r, a); c.lineTo(-r, -a); c.lineTo(-a, -a); c.closePath(); }
  };
  function path(c, shape, r) { (PATH[shape] || PATH.circle)(c, r); }
  const shapeName = s => (C.shapeNames && C.shapeNames[s]) || s;
  const colorName = s => (C.colorNames && C.colorNames[s]) || s;
  /* ---------- levels: a play is a few rounds ---------- */
  function resolve(e) {
    const take = (v, order, d) => typeof v === "number" ? order.slice(0, v) : Array.isArray(v) ? v : order.slice(0, d);
    return Object.assign({}, e, { shapes: take(e.shapes, C.shapeOrder, 4), colors: take(e.colors, C.colorOrder, 4) });
  }
  const byId = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const n = C.rounds || 3;
    if (sp.mode === "daily") {
      const rounds = C.dailyByWeekday[weekday(sp.key)].map(id => resolve(byId(id)));
      return { name: rounds.map(r => C.sizes[r.type].name).join(" · "), type: rounds[0].type, rounds };
    }
    if (sp.mode === "journey") {
      const b = band(sp.n), step = sp.n - b.from, e = resolve(b);
      // later levels in a band add a piece to sort (holes always have one piece per hole)
      if (e.type !== "holes" && step >= 2) e.pieces = (e.pieces || e.targets * 2) + 1;
      return { name: b.name, type: b.type, rounds: Array.from({ length: n }, () => e) };
    }
    const e = resolve(byId(sp.id));
    return { name: e.name, type: e.type, rounds: Array.from({ length: n }, () => e) };
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 7 + 5;
    if (sp.mode === "journey") return 52000 + sp.n * 97;
    return sp.seed >>> 0;
  }
  const journeyBand = band;
  return { rng, round, level, seedOf, journeyBand, path, SIZES, shapes: Object.keys(PATH), shapeName, colorName, pickN };
})();
