/* MATH RACE — the questions. A level says what to ask:
     { op: "add" | "sub" | "mix" | "miss" | "mul" | "div", max: biggest number used (add / sub / miss),
       tables: [2, 5, 10] (mul / div), upto: biggest factor (default 10), q: questions in the race,
       pace: the rival's seconds per question, input: "choices" | "pad", n: how many answer choices }
   Maths.question(level, rng, recent) gives { text, answer, say, key } and never repeats a recent question.
   Maths.choices(question, level, rng) gives answer buttons: the answer plus close, believable wrong answers.
   Maths.level(spec) turns a Daily date, a Journey step or a Practice pick into a level (from GAME_CONFIG). */
window.Maths = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const int = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function words(n) { if (n < 20) return ONES[n]; if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""); const h = Math.floor(n / 100), r = n % 100; return ONES[h] + " hundred" + (r ? " and " + words(r) : ""); }

  function make(L, R) {
    let op = L.op;
    if (op === "mix") op = R() < 0.5 ? "add" : "sub";
    const max = L.max || 10, lo = max >= 10 ? 1 : 0;
    if (op === "add") { const s = int(R, Math.max(2, lo * 2), max), a = int(R, lo, s - lo); return { text: `${a} + ${s - a} = ?`, answer: s, say: `${words(a)} plus ${words(s - a)}`, key: `${a}+${s - a}` }; }
    if (op === "sub") { const a = int(R, Math.max(2, lo + 1), max), b = int(R, lo, a - lo); return { text: `${a} − ${b} = ?`, answer: a - b, say: `${words(a)} take away ${words(b)}`, key: `${a}-${b}` }; }
    if (op === "miss") {
      const c = int(R, 3, max), a = int(R, 1, c - 1);
      return R() < 0.5 ? { text: `${a} + ? = ${c}`, answer: c - a, say: `${words(a)} plus what makes ${words(c)}?`, key: `${a}+?=${c}` }
                       : { text: `${c} − ? = ${a}`, answer: c - a, say: `${words(c)} take away what leaves ${words(a)}?`, key: `${c}-?=${a}` };
    }
    const tables = L.tables || [2, 3, 4, 5, 6, 7, 8, 9, 10], t = tables[Math.floor(R() * tables.length)], f = int(R, 1, L.upto || 10);
    if (op === "mul") return R() < 0.5 ? { text: `${t} × ${f} = ?`, answer: t * f, say: `${words(t)} times ${words(f)}`, key: `${t}x${f}` } : { text: `${f} × ${t} = ?`, answer: t * f, say: `${words(f)} times ${words(t)}`, key: `${f}x${t}` };
    if (op === "div") return { text: `${t * f} ÷ ${t} = ?`, answer: f, say: `${words(t * f)} divided by ${words(t)}`, key: `${t * f}/${t}` };
    throw new Error("unknown op " + L.op);
  }
  function question(L, R, recent = []) {
    let q; for (let i = 0; i < 30; i++) { q = make(L, R); if (!recent.includes(q.key)) break; }
    return q;
  }
  // wrong answers a child might really give: one or two off, ten off, digits swapped, the neighbouring times-table fact
  function choices(q, L, R) {
    const n = L.n || 3, a = q.answer, top = Math.max(10, L.op === "mul" ? (Math.max(...(L.tables || [10])) * (L.upto || 10)) : L.op === "div" ? (L.upto || 10) : (L.max || 10));
    const cand = [a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a + 3];
    if (a > 9 && a % 11) cand.push(+String(a).split("").reverse().join(""));
    const m = q.key.match(/^(\d+)x(\d+)$/); if (m) { const x = +m[1], y = +m[2]; cand.push((x + 1) * y, (x - 1) * y, x * (y + 1), x * (y - 1), x + y); }
    const pool = [...new Set(cand)].filter(v => v >= 0 && v !== a && v <= top);
    const out = [a];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(R() * Math.min(pool.length, 4)), 1)[0]);
    while (out.length < n) { const v = int(R, 0, top); if (!out.includes(v)) out.push(v); }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  /* ---------- levels ---------- */
  const P = () => C.practice;
  function journeyLevel(n) {
    const bands = C.journey.bands; let b = bands[0], bi = 0;
    bands.forEach((x, i) => { if (n >= x.from) { b = x; bi = i; } });
    const to = (bands[bi + 1] ? bands[bi + 1].from : C.journey.count + 1) - 1, span = Math.max(1, to - b.from), u = (n - b.from) / span;
    const [p0, p1] = b.pace;
    return Object.assign({ q: C.raceLength, n: 3, input: "choices" }, b, { pace: +(p0 + (p1 - p0) * u).toFixed(2), name: b.name, band: bi });
  }
  function level(spec) {
    if (spec.mode === "journey") return journeyLevel(spec.n);
    const id = spec.mode === "daily" ? C.dailyByWeekday[new Date(spec.key + "T12:00:00").getDay()] : spec.id;
    const p = P().find(x => x.id === id) || P()[0];
    return Object.assign({ q: C.raceLength, n: 3, input: "choices", pace: 6 }, p, spec.mode === "daily" ? { pace: p.pace * 0.92 } : {});
  }
  const seedOf = spec => spec.mode === "daily" ? +spec.key.replace(/-/g, "") * 7 + 3 : spec.mode === "journey" ? 91000 + spec.n * 131 : spec.seed;
  return { rng, question, choices, level, journeyLevel, seedOf, words, make };
})();
