// enumerates symmetric grid shapes (rows built from allowed row patterns) whose words are all 3-5 letters,
// then keeps the ones that fill reliably from the word list.  node tools/find-shapes.js 6
const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = { window: { GAME_CONFIG: {} }, console, Math }; vm.createContext(ctx);
for (const f of ["js/words.js", "js/cross.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx);
const X = ctx.window.Cross, n = +process.argv[2], maxBlack = Math.floor(n * n * 0.34);
const okRuns = s => s.split("#").every(r => r === "" || (r.length >= 3 && r.length <= 5));
const pats = []; for (let m = 0; m < 1 << n; m++) { const s = Array.from({ length: n }, (_, i) => m >> i & 1 ? "#" : ".").join(""); if (s.includes(".") && okRuns(s)) pats.push(s); }
const rev = s => s.split("").reverse().join("");
const half = Math.floor(n / 2), mids = n % 2 ? pats.filter(p => rev(p) === p) : [""];
const out = [];
function connected(rows) { const b = rows.join(""), w = [...b].map((x, i) => x === "." ? i : -1).filter(i => i >= 0), seen = new Set([w[0]]), st = [w[0]];
  while (st.length) { const i = st.pop(), r = Math.floor(i / n), c = i % n; for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const rr = r + dr, cc = c + dc, j = rr * n + cc; if (rr >= 0 && rr < n && cc >= 0 && cc < n && b[j] === "." && !seen.has(j)) { seen.add(j); st.push(j); } } }
  return seen.size === w.length; }
function rec(top) {
  if (top.length === half) {
    for (const m of mids) {
      const rows = [...top, ...(m ? [m] : []), ...top.slice().reverse().map(rev)];
      const blacks = rows.join("").split("#").length - 1; if (blacks > maxBlack) continue;
      let ok = true; for (let c = 0; c < n && ok; c++) ok = okRuns(rows.map(r => r[c]).join(""));
      if (ok && connected(rows)) out.push(rows.join("|"));
    }
    return;
  }
  for (const p of pats) rec([...top, p]);
}
rec([]);
console.error(out.length, "valid shapes; testing fills…");
const good = [];
for (const sh of out) {
  const g = new Set(); let ok = 0, t0 = Date.now();
  for (let s = 0; s < 24; s++) { let a = s * 7919 + 3; const R = () => (a = (a * 16807) % 2147483647) / 2147483647; const f = X.fill(sh, R, 150000); if (f) { ok++; g.add(f.grid.join("")); } if (s === 3 && ok === 0) break; }
  const ms = (Date.now() - t0) / 24;
  if (ok >= 22 && g.size >= 18) { good.push(sh); console.log(JSON.stringify(sh), ok + "/24 filled", g.size + " distinct", ms.toFixed(0) + "ms", (sh.split("#").length - 1) + " blacks"); }
}
console.error(good.length, "good");
