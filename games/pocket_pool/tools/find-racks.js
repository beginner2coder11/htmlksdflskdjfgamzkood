/* Builds js/racks.js: for each size, layouts the computer player has cleared under the game's own physics, with
   its shot count (par). node tools/find-racks.js [count per size, default 300]  (about 2 minutes) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/pool.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Pool: P, GAME_CONFIG: C } = ctx.window, N = +process.argv[2] || 300, out = {};
for (const size of Object.keys(C.sizes)) {
  const r = C.sizes[size], list = []; let seed = 1;
  while (list.length < N) {
    const s = P.layout(r, size.length * 100003 + seed++);
    // keep it only if the packed (rounded) layout is still cleared, since that's what the game loads
    const packed = P.pack(s), par = P.solve(P.unpack(packed), r);
    if (!isFinite(par)) continue;
    list.push([par, packed]);
    if (list.length % 50 === 0) console.log(size, list.length);
  }
  out[size] = list;
}
fs.writeFileSync(path.join(root, "js/racks.js"), "/* POCKET POOL — layouts the computer has cleared: [par, [[x, y] in mm for the cue ball then balls 1…]]. Made by tools/find-racks.js. */\nwindow.RACKS = " + JSON.stringify(out) + ";\n");
console.log("wrote js/racks.js");
