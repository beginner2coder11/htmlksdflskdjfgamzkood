/* MONEY SHOP — money and questions. Shop.fmt(45) → "45¢", Shop.fmt(125) → "$1.25"; Shop.say(125) →
   "1 dollar and 25 cents". Shop.level(spec), Shop.game(level, rng) → questions:
     count:  { type, coins: [values], answer, choices }
     pay:    { type, item, price }          (answer = price; any coins adding up to it are right)
     change: { type, item, price, paid, paidCoins, answer, choices }
   Wrong choices are real slips: one coin more or less, every coin counted as 1, the price instead of the change.
   Plain data, so node can test it. */
window.Shop = (() => {
  const C = window.GAME_CONFIG, M = C.money;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const one = (R, a) => a[Math.floor(R() * a.length)];
  const fmt = v => v < M.per ? v + M.small : M.sym + (v / M.per).toFixed(2).replace(/\.00$/, "");
  function say(v) {
    const b = Math.floor(v / M.per), s = v % M.per, sm = s + " " + (s === 1 ? M.one : M.many);
    if (!b) return sm; const bg = b + " " + (b === 1 ? M.bigOne : M.bigMany);
    return s ? bg + " " + M.and + " " + sm : bg;
  }
  const coin = v => C.coins.find(c => c.v === v);
  // fewest coins for v using the given values (greedy; fine for real coin sets, checked by the test)
  function greedy(v, vals) { const out = []; vals.slice().sort((a, b) => b - a).forEach(c => { while (v >= c) { out.push(c); v -= c; } }); return v ? null : out; }

  const byId = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const e = sp.mode === "daily" ? byId(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : byId(sp.id);
    return Object.assign({ choices: 3, step: 1, total: true }, e);
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 19 + 3;
    if (sp.mode === "journey") return 77000 + sp.n * 131;
    return sp.seed >>> 0;
  }
  function price(L, R, lo) { const s = L.step, a = Math.ceil((lo || Math.min(2, L.max)) / s), b = Math.floor(L.max / s); return (a + Math.floor(R() * (b - a + 1))) * s; }
  function choicesFor(L, R, ans, extra) {
    const out = [], add = x => { if (x > 0 && x !== ans && !out.includes(x) && x <= Math.max(L.max * 1.5, ans + 50)) out.push(x); };
    (extra || []).forEach(add);
    const small = Math.min(...L.coins.filter(c => c < M.per).concat([L.step]));
    [small, -small, 5, -5, 10, -10, L.step * 2, -L.step * 2, 25, -25, 1, -1].forEach(d => add(ans + d));
    while (out.length < L.choices - 1) add(ans + (Math.floor(R() * 9) - 4) * L.step || ans + 11);
    return shuffle(R, shuffle(R, out.slice(0, Math.max(L.choices + 1, 4))).slice(0, L.choices - 1).concat([ans]));
  }
  function question(L, R, type, recent) {
    let q;
    for (let k = 0; k < 20; k++) {
      if (type === "count") {
        const coins = [], cap = L.coins.includes(1) && L.coins.length === 1 ? L.max : 8, target = price(L, R);
        let left = target; const vals = L.coins.slice().sort((a, b) => b - a);
        // build the amount with a mix of coins, not always the fewest
        while (left > 0 && coins.length < cap) { const ok = vals.filter(v => v <= left); const v = R() < 0.65 ? ok[0] : one(R, ok); coins.push(v); left -= v; }
        if (left > 0) continue;
        if (coins.length < 2 && target > 1) continue;
        coins.sort((a, b) => b - a);
        const ans = target, extra = [coins.length, ans + coins[coins.length - 1], ans - coins[coins.length - 1], ans + coins[0], ans - coins[0]];
        q = { type, coins, answer: ans, choices: choicesFor(L, R, ans, extra.filter(x => x !== ans)) };
      } else if (type === "pay") {
        const p = price(L, R); if (!greedy(p, L.coins)) continue;
        q = { type, item: one(R, C.items), price: p, answer: p };
      } else {
        const p = price(L, R, 5), opts = [10, 25, 50, 100, 200, 500].filter(x => x > p && x - p <= Math.max(50, L.max)), paid = opts.length ? opts[0] : p + 10;
        const paidCoins = greedy(paid, C.coins.map(c => c.v)), ans = paid - p;
        q = { type, item: one(R, C.items), price: p, paid, paidCoins, answer: ans, choices: choicesFor(L, R, ans, [p, ans + L.step, ans - L.step, ans + 10, ans - 10].filter(x => x !== ans)) };
      }
      if (!recent.some(r => r.answer === q.answer && r.type === q.type)) break;
    }
    return q;
  }
  function game(L, R) {
    const qs = [], recent = [];
    for (let i = 0; i < C.questionsPerGame; i++) { const q = question(L, R, L.modes[i % L.modes.length], recent); qs.push(q); recent.push(q); if (recent.length > 4) recent.shift(); }
    return qs;
  }
  return { rng, fmt, say, coin, greedy, level, seedOf, game, journeyBand: band };
})();
