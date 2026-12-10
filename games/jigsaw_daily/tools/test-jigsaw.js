/* Checks the picture maker and the jigsaw cuts: run `node tools/test-jigsaw.js`.
   - the same seed always makes the same picture and the same cut (so the Daily is the same for everyone)
   - every scene draws without errors
   - neighbouring pieces have matching edges (a tab on one side is a blank on the other)
   - every piece outline is a closed shape that stays near its cell */
const fs = require("fs"), vm = require("vm"), path = require("path");
const box = { window: {}, Math, console };
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/pictures.js"), "utf8"), box);
const X = box.window.Pictures;
let bad = 0; const fail = m => { bad++; console.log("FAIL", m); };
// a fake 2D context that records the path and swallows drawing calls
function rec() {
  const pts = []; let cur = [0, 0];
  return new Proxy({ pts }, { get(t, k) {
    if (k === "pts") return pts;
    if (k === "moveTo" || k === "lineTo") return (x, y) => { cur = [x, y]; pts.push(cur); };
    if (k === "bezierCurveTo") return (a, b, c, d, x, y) => { cur = [x, y]; pts.push([a, b], [c, d], cur); };
    if (k === "quadraticCurveTo") return (a, b, x, y) => { cur = [x, y]; pts.push([a, b], cur); };
    if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop() {} });
    return typeof t[k] !== "undefined" ? t[k] : () => {};
  }, set() { return true; } });
}
for (const sc of X.ORDER) for (let s = 1; s <= 40; s++) {
  const a = X.make(s * 7919, sc), b = X.make(s * 7919, sc);
  if (JSON.stringify(a.objs) !== JSON.stringify(b.objs)) fail(`${sc} seed ${s} not deterministic`);
  try { X.draw(rec(), a, 1); } catch (e) { fail(`${sc} seed ${s} draw: ${e.message}`); }
}
for (const [cols, rows] of [[4, 3], [6, 4], [8, 6]]) for (let s = 1; s <= 200; s++) {
  const c = X.cut(cols, rows, s);
  if (JSON.stringify(c) !== JSON.stringify(X.cut(cols, rows, s))) fail(`cut ${cols}x${rows} seed ${s} not deterministic`);
  const cw = X.W / cols, ch = X.H / rows;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const g = rec(); X.outline(g, c, q, r); const p = g.pts;
    const [f, l] = [p[0], p[p.length - 1]];
    if (Math.hypot(f[0] - l[0], f[1] - l[1]) > 1e-6) fail(`piece ${q},${r} (${cols}x${rows} seed ${s}) not closed`);
    for (const [x, y] of p) if (x < q * cw - cw * 0.4 || x > (q + 1) * cw + cw * 0.4 || y < r * ch - ch * 0.4 || y > (r + 1) * ch + ch * 0.4) { fail(`piece ${q},${r} (${cols}x${rows} seed ${s}) pokes too far`); break; }
  }
  // the shared edge drawn by two neighbours must be the same curve
  const edgePts = (q, r, side) => { const g = rec(); X.outline(g, c, q, r); return g.pts; };
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols - 1; q++) {
    const A = edgePts(q, r).map(([x, y]) => (x * 1e3 | 0) + "," + (y * 1e3 | 0)), B = new Set(edgePts(q + 1, r).map(([x, y]) => (x * 1e3 | 0) + "," + (y * 1e3 | 0)));
    if (A.filter(k => B.has(k)).length < 8) fail(`pieces ${q},${r} and ${q + 1},${r} don't share an edge (${cols}x${rows} seed ${s})`);
  }
  for (let r = 0; r < rows - 1; r++) for (let q = 0; q < cols; q++) {
    const A = edgePts(q, r).map(([x, y]) => (x * 1e3 | 0) + "," + (y * 1e3 | 0)), B = new Set(edgePts(q, r + 1).map(([x, y]) => (x * 1e3 | 0) + "," + (y * 1e3 | 0)));
    if (A.filter(k => B.has(k)).length < 8) fail(`pieces ${q},${r} and ${q},${r + 1} don't share an edge (${cols}x${rows} seed ${s})`);
  }
}
console.log(bad ? bad + " problems" : "all good");
process.exit(bad ? 1 : 0);
