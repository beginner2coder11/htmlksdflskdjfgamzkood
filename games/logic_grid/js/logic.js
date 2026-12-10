/* LOGIC GRID — the puzzle maker and the logic solver.
   A puzzle = people (names) + other categories (pets, drinks, an ordered one like age or time…), a hidden
   answer (who has what) and a list of clues. Clues are picked from true statements about the answer, one at a
   time, until the solver can work out everything by logic alone; then every clue that isn't needed is
   dropped. The solver only uses steps a person can follow (a clue rules something out, "only one option
   left", "nobody else can have it"), so a solved puzzle has exactly one answer and needs no guessing.
   The same solver, run step by step, powers the hints. The same seed always makes the same puzzle. */
window.Logic = (() => {
  const C = window.GAME_CONFIG;

  /* ---------- people and categories (add your own: emoji, name, and how to say it) ---------- */
  const NAMES = ["Ava", "Ben", "Cleo", "Dev", "Eli", "Finn", "Gia", "Hana", "Ivy", "Jack", "Kai", "Leo", "Mia", "Noah", "Omar", "Pia", "Ravi", "Sara", "Tom", "Uma", "Zoe", "Nina", "Theo", "Lily"];
  // is / neg: "Ava ___", np: how to name the person ("the cat owner"). {x} = the item
  const PLAIN = [
    { id: "pet", name: "Pet", is: "has a {x}", neg: "doesn't have a {x}", np: "the {x} owner",
      items: [["🐶", "dog"], ["🐱", "cat"], ["🐰", "rabbit"], ["🐢", "turtle"], ["🦜", "parrot"], ["🐹", "hamster"], ["🐠", "goldfish"]] },
    { id: "drink", name: "Drink", is: "drinks {x}", neg: "doesn't drink {x}", np: "the {x} drinker",
      items: [["☕", "coffee"], ["🍵", "tea"], ["🧃", "juice"], ["🥛", "milk"], ["🍋", "lemonade"], ["🍫", "cocoa"]] },
    { id: "hobby", name: "Hobby", is: "is the {x}", neg: "isn't the {x}", np: "the {x}",
      items: [["🎨", "painter"], ["🌱", "gardener"], ["🧁", "baker"], ["🚴", "cyclist"], ["🎤", "singer"], ["🧶", "knitter"], ["📷", "photographer"]] },
    { id: "colour", name: "Colour", is: "wears {x}", neg: "doesn't wear {x}", np: "the person in {x}",
      items: [["🔴", "red"], ["🔵", "blue"], ["🟢", "green"], ["🟡", "yellow"], ["🟣", "purple"], ["🟠", "orange"]] },
    { id: "fruit", name: "Fruit", is: "grows {x}", neg: "doesn't grow {x}", np: "the person who grows {x}",
      items: [["🍎", "apples"], ["🍌", "bananas"], ["🍒", "cherries"], ["🍇", "grapes"], ["🍑", "peaches"], ["🍐", "pears"], ["🍋", "lemons"]] },
    { id: "ride", name: "Travel", is: "travels by {x}", neg: "doesn't travel by {x}", np: "the person who travels by {x}",
      items: [["🚲", "bike"], ["🚌", "bus"], ["🚗", "car"], ["🚆", "train"], ["🛴", "scooter"], ["⛵", "boat"]] },
    { id: "music", name: "Instrument", is: "plays the {x}", neg: "doesn't play the {x}", np: "the {x} player",
      items: [["🎹", "piano"], ["🎸", "guitar"], ["🎻", "violin"], ["🥁", "drums"], ["🎺", "trumpet"], ["🎷", "saxophone"]] },
    { id: "flower", name: "Flowers", is: "planted {x}", neg: "didn't plant {x}", np: "the person who planted {x}",
      items: [["🌹", "roses"], ["🌷", "tulips"], ["🌻", "sunflowers"], ["🌼", "daisies"], ["🌺", "hibiscus"], ["🌵", "cacti"]] },
    { id: "treat", name: "Treat", is: "brought {x}", neg: "didn't bring {x}", np: "the person who brought {x}",
      items: [["🍰", "cake"], ["🍪", "cookies"], ["🍩", "donuts"], ["🧁", "cupcakes"], ["🥧", "pie"], ["🍦", "ice cream"]] }
  ];
  // ordered categories: values go up by "step"; more / less / by(d) compare two people
  const ORD = [
    { id: "age", name: "Age", make(R) { const st = [1, 2, 5][Math.floor(R() * 3)], b = [20, 25, 30, 40][Math.floor(R() * 4)]; return { step: st, val: i => b + i * st }; },
      label: v => String(v), is: "is {x}", neg: "isn't {x}", np: "the {x}-year-old", more: "is older than", less: "is younger than",
      by: (d, st) => `is ${d * st} year${d * st > 1 ? "s" : ""} older than` },
    { id: "time", name: "Time", make(R) { const b = 8 + Math.floor(R() * 3); return { step: 1, val: i => b + i }; },
      label: v => v < 12 ? v + "am" : v === 12 ? "12pm" : (v - 12) + "pm", is: "arrived at {x}", neg: "didn't arrive at {x}", np: "the {x} arrival", more: "arrived later than", less: "arrived earlier than",
      by: d => `arrived ${d} hour${d > 1 ? "s" : ""} after` },
    { id: "floor", name: "Floor", make() { return { step: 1, val: i => i + 1 }; },
      label: v => v + (["th", "st", "nd", "rd"][v] || "th"), is: "lives on the {x} floor", neg: "doesn't live on the {x} floor", np: "the person on the {x} floor", more: "lives higher up than", less: "lives lower down than",
      by: d => `lives ${d} floor${d > 1 ? "s" : ""} above` },
    { id: "price", name: "Price", make(R) { const st = [1, 2, 5][Math.floor(R() * 3)], b = [2, 3, 5][Math.floor(R() * 3)]; return { step: st, val: i => b + i * st }; },
      label: v => "$" + v, is: "paid {x}", neg: "didn't pay {x}", np: "the person who paid {x}", more: "paid more than", less: "paid less than",
      by: (d, st) => `paid $${d * st} more than` }
  ];

  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, R) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pop = x => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
  const bitsOf = x => { const o = []; for (let i = 0; x; i++, x >>= 1) if (x & 1) o.push(i); return o; };

  /* ---------- words ---------- */
  const fill = (t, x) => t.replace("{x}", x);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function np(P, e) { const c = P.cats[e.c]; return e.c === 0 ? c.items[e.i].name : fill(c.np, c.items[e.i].name); }
  function is(P, e) { const c = P.cats[e.c]; return e.c === 0 ? "is " + c.items[e.i].name : fill(c.is, c.items[e.i].name); }
  function neg(P, e) { const c = P.cats[e.c]; return e.c === 0 ? "isn't " + c.items[e.i].name : fill(c.neg, c.items[e.i].name); }
  function text(P, cl) {
    let [a, b, d] = cl.e; const O = P.cats[P.O];
    if ((cl.type === "same" || cl.type === "diff") && b.c === 0 && a.c !== 0) [a, b] = [b, a];   // "Ava has a cat", not "The cat owner is Ava"
    switch (cl.type) {
      case "same": return `${cap(np(P, a))} ${is(P, b)}.`;
      case "diff": return `${cap(np(P, a))} ${neg(P, b)}.`;
      case "order": return `${cap(np(P, a))} ${cl.less ? O.less : O.more} ${np(P, b)}.`;
      case "exact": return `${cap(np(P, a))} ${O.by(cl.d, O.step)} ${np(P, b)}.`;
      case "either": return `${cap(np(P, a))} is either ${np(P, b)} or ${np(P, d)}.`;
      case "allDiff": return `${cap(np(P, a))}, ${np(P, b)} and ${np(P, d)} are three different people.`;
    }
  }

  /* ---------- solver ----------
     D[p][c] = bitmask of the items person p could still have in category c. Steps (for hints) are
     { p, c, x, yes, why } where why = { clue: k } | { taken: q } | { only: true } | { hidden: true }. */
  function solve(P, clues, record) {
    const { k, m } = P, FULL = (1 << m) - 1, D = [], steps = [];
    for (let p = 0; p < m; p++) { D[p] = [1 << p]; for (let c = 1; c < k; c++) D[p][c] = FULL; }
    let changed = false, bad = false;
    function remove(p, c, x, why) {
      if (!(D[p][c] & (1 << x))) return;
      D[p][c] &= ~(1 << x); changed = true;
      if (record) steps.push({ p, c, x, yes: false, why });
      if (!D[p][c]) bad = true;
      else if (pop(D[p][c]) === 1 && record) steps.push({ p, c, x: bitsOf(D[p][c])[0], yes: true, why: { only: true } });
    }
    function singles() {
      for (let c = 1; c < k; c++) {
        for (let p = 0; p < m; p++) if (pop(D[p][c]) === 1) { const x = bitsOf(D[p][c])[0]; for (let q = 0; q < m; q++) if (q !== p) remove(q, c, x, { taken: p }); }
        for (let x = 0; x < m; x++) {
          const h = []; for (let p = 0; p < m; p++) if (D[p][c] & (1 << x)) h.push(p);
          if (!h.length) bad = true;
          else if (h.length === 1 && D[h[0]][c] !== 1 << x) { const p = h[0]; if (record) steps.push({ p, c, x, yes: true, why: { hidden: true } }); D[p][c] = 1 << x; changed = true; }
        }
      }
    }
    function useClue(cl, ci) {
      const E = cl.e, n = E.length, O = P.O;
      const cand = E.map(e => { const o = []; for (let p = 0; p < m; p++) if (D[p][e.c] & (1 << e.i)) o.push(p); return o; });
      const sup = E.map(() => 0), vs = [new Array(m).fill(0), new Array(m).fill(0)], a = [];
      const ord = cl.type === "order" || cl.type === "exact";
      (function go(r) {
        if (r === n) {
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (E[i].c === E[j].c && (E[i].i !== E[j].i) === (a[i] === a[j])) return;
          let ok = false;
          switch (cl.type) {
            case "same": ok = a[0] === a[1]; break;
            case "diff": ok = a[0] !== a[1]; break;
            case "either": ok = (a[0] === a[1]) !== (a[0] === a[2]); break;
            case "allDiff": ok = a[0] !== a[1] && a[0] !== a[2] && a[1] !== a[2]; break;
          }
          if (ord) {
            if (a[0] === a[1]) return;
            for (const v0 of bitsOf(D[a[0]][O])) for (const v1 of bitsOf(D[a[1]][O])) {
              if (v0 === v1) continue;
              if (cl.type === "order" ? (cl.less ? v0 < v1 : v0 > v1) : v0 - v1 === cl.d) { ok = true; vs[0][a[0]] |= 1 << v0; vs[1][a[1]] |= 1 << v1; }
            }
          }
          if (ok) for (let i = 0; i < n; i++) sup[i] |= 1 << a[i];
          return;
        }
        for (const p of cand[r]) { a[r] = p; go(r + 1); }
      })(0);
      for (let r = 0; r < n; r++) for (const p of cand[r]) if (!(sup[r] & (1 << p))) { if (E[r].c === 0) { bad = true; return; } remove(p, E[r].c, E[r].i, { clue: ci }); }
      if (ord) for (let r = 0; r < 2; r++) { const who = bitsOf(sup[r]); if (who.length === 1) for (const v of bitsOf(D[who[0]][O])) if (!(vs[r][who[0]] & (1 << v))) remove(who[0], O, v, { clue: ci }); }
    }
    for (let guard = 0; guard < 500 && !bad; guard++) {
      changed = false; singles(); if (bad) break; if (changed) continue;
      for (let i = 0; i < clues.length && !changed && !bad; i++) useClue(clues[i], i);
      if (!changed) break;
    }
    let left = 0; for (let p = 0; p < m; p++) for (let c = 1; c < k; c++) left += pop(D[p][c]);
    return { solved: !bad && left === m * (k - 1), bad, left, D, steps };
  }

  /* ---------- making a puzzle ---------- */
  function pickType(w, R) { let t = R() * Object.values(w).reduce((a, b) => a + b, 0); for (const [k, v] of Object.entries(w)) { t -= v; if (t <= 0) return k; } return "diff"; }
  function randomClue(P, R, type) {
    const { k, m, sol, O } = P;
    const ent = (p, c) => ({ c, i: c === 0 ? p : sol[c][p] });
    const cat = (not = []) => { const ok = []; for (let c = 0; c < k; c++) if (!not.includes(c)) ok.push(c); return ok[Math.floor(R() * ok.length)]; };
    const person = (not = []) => { const ok = []; for (let p = 0; p < m; p++) if (!not.includes(p)) ok.push(p); return ok[Math.floor(R() * ok.length)]; };
    const val = p => sol[O][p];
    if (type === "same") { const p = person(), c1 = cat(), c2 = cat([c1]); return { type, e: [ent(p, c1), ent(p, c2)] }; }
    if (type === "diff") { const p = person(), q = person([p]), c1 = cat(), c2 = cat([c1]); return { type, e: [ent(p, c1), ent(q, c2)] }; }
    if (type === "order" || type === "exact") {
      const p = person(), q = person([p]), c1 = cat([O]), c2 = cat([O]);
      if (type === "exact") { const [hi, lo] = val(p) > val(q) ? [p, q] : [q, p]; return { type, e: [ent(hi, c1), ent(lo, c2)], d: val(hi) - val(lo) }; }
      return { type, e: [ent(p, c1), ent(q, c2)], less: val(p) < val(q) };
    }
    if (type === "either") { const p = person(), q = person([p]), c1 = cat(), c2 = cat([c1]), c3 = R() < 0.6 ? c2 : cat([c1]); const two = R() < 0.5 ? [ent(p, c2), ent(q, c3)] : [ent(q, c3), ent(p, c2)]; return { type, e: [ent(p, c1), ...two] }; }
    if (type === "allDiff") { const p = person(), q = person([p]), r = person([p, q]), c1 = cat(), c2 = cat([c1]), c3 = cat([c1, c2].length < k ? [c1, c2] : [c1]); return { type, e: [ent(p, c1), ent(q, c2), ent(r, c3)] }; }
  }
  const keyOf = cl => cl.type + (cl.less ? "<" : "") + (cl.d || "") + ":" + cl.e.map(e => e.c + "." + e.i).join(",");
  function build(sizeId, R) {
    const sz = C.sizes[sizeId], k = sz.cats, m = sz.items;
    const names = shuffle(NAMES, R).slice(0, m).sort();
    const oc = ORD[Math.floor(R() * ORD.length)], o = oc.make(R);
    const ordCat = Object.assign({}, oc, { kind: "ord", step: o.step, items: Array.from({ length: m }, (_, i) => { const v = o.val(i); return { emoji: "", label: oc.label(v), name: oc.label(v) }; }) });
    const plain = shuffle(PLAIN, R).slice(0, k - 2).map(c => Object.assign({}, c, { kind: "plain", items: shuffle(c.items, R).slice(0, m).map(([emoji, name]) => ({ emoji, label: emoji, name })) }));
    const rest = shuffle([ordCat, ...plain], R);
    const cats = [{ id: "name", name: "Name", kind: "name", items: names.map(n => ({ emoji: "", label: n, name: n })) }, ...rest];
    const P = { k, m, size: sizeId, cats, O: cats.indexOf(ordCat), sol: [] };
    P.sol[0] = Array.from({ length: m }, (_, p) => p);
    for (let c = 1; c < k; c++) P.sol[c] = shuffle(Array.from({ length: m }, (_, i) => i), R);
    // add clues that help until the solver can finish
    const seen = new Set(), maxSame = sz.maxSame ?? 99; let clues = [], left = solve(P, []).left, done = false;
    for (let t = 0; t < 900 && !done; t++) {
      const cl = randomClue(P, R, pickType(sz.clues, R)), key = keyOf(cl);
      if (seen.has(key)) continue; seen.add(key);
      if (cl.type === "same" && clues.filter(x => x.type === "same").length >= maxSame) continue;
      const r = solve(P, [...clues, cl]); if (r.bad) continue;
      if (r.left < left) { clues.push(cl); left = r.left; done = r.solved; }
    }
    if (!done) return null;
    // drop every clue the puzzle doesn't need
    for (const cl of shuffle(clues, R)) { const rest = clues.filter(x => x !== cl); if (solve(P, rest).solved) clues = rest; }
    P.clues = shuffle(clues, R).map(cl => Object.assign(cl, { text: text(P, cl) }));
    return P;
  }
  const cache = {};
  function make(sizeId, seed) {
    const id = sizeId + ":" + seed; if (cache[id]) return cache[id];
    const R = rng(seed);
    for (let a = 0; a < 40; a++) { const P = build(sizeId, R); if (P) return (cache[id] = P); }
    throw new Error("no puzzle " + id);
  }
  function daily(key) { const [y, m, d] = key.split("-").map(Number); return make(C.dailyByWeekday[new Date(y, m - 1, d).getDay()], +key.replace(/-/g, "")); }
  function journey(n) { let s = C.journey.bands[0][1]; for (const [from, id] of C.journey.bands) if (n >= from) s = id; return make(s, C.journey.seed * 1000 + n); }

  // a sentence for a hint step
  function explain(P, s) {
    const who = P.cats[0].items[s.p].name, e = { c: s.c, i: s.x };
    if (s.why.clue != null) return `Clue ${s.why.clue + 1}: ${who} ${neg(P, e)}.`;
    if (s.why.taken != null) return `${P.cats[0].items[s.why.taken].name} ${is(P, e)}, so ${who} ${neg(P, e)}.`;
    if (s.why.only) return `${who} ${is(P, e)}: it's the only option left.`;
    return `${who} ${is(P, e)}: nobody else can.`;
  }
  return { make, daily, journey, solve, explain, text, NAMES, PLAIN, ORD };
})();
