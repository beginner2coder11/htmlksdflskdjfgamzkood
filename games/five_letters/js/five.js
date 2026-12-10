/* FIVE LETTERS — the word logic. score() marks a guess against the answer: 2 = right letter in the right
   spot, 1 = in the word but somewhere else, 0 = not in the word (a letter is only marked as many times as it
   is in the answer). The Daily goes through every answer in a fixed shuffled order (one per day, no repeats
   for ~3 years), the Journey has its own order, and new games pick at random, skipping recent answers. */
window.Five = (() => {
  const C = window.GAME_CONFIG, A = window.ANSWERS;
  const ANS = new Set(A.map(a => a.w)), G = window.GUESSES;
  const EXTRA = new Set(); for (let i = 0; i < G.length; i += 5) EXTRA.add(G.slice(i, i + 5));
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function order(seed) { const R = rng(seed), o = A.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
  const DAILY = order(20260101), JOURNEY = order(C.journey.seed);
  const valid = w => ANS.has(w) || EXTRA.has(w);
  function score(guess, ans) {
    const r = [0, 0, 0, 0, 0], left = {};
    for (let i = 0; i < 5; i++) { if (guess[i] === ans[i]) r[i] = 2; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
    for (let i = 0; i < 5; i++) if (r[i] !== 2 && left[guess[i]] > 0) { r[i] = 1; left[guess[i]]--; }
    return r;
  }
  // Hard size: letters already shown must be used again. Returns a message, or "" when the guess is fine.
  function strict(guess, rows) {
    const ord = ["1st", "2nd", "3rd", "4th", "5th"];
    for (const { w, s } of rows) {
      for (let i = 0; i < 5; i++) if (s[i] === 2 && guess[i] !== w[i]) return `The ${ord[i]} letter must be ${w[i]}`;
      const need = {}; for (let i = 0; i < 5; i++) if (s[i] > 0) need[w[i]] = (need[w[i]] || 0) + 1;
      for (const L in need) if (guess.split("").filter(x => x === L).length < need[L]) return `Your guess must contain ${L}`;
    }
    return "";
  }
  const dayIndex = key => { const [y, m, d] = key.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5); };
  const mod = (a, n) => ((a % n) + n) % n;
  const daily = key => A[DAILY[mod(dayIndex(key), A.length)]];
  const journey = n => A[JOURNEY[mod(n - 1, A.length)]];
  function random(seed, avoid = []) { const R = rng(seed), skip = new Set(avoid); for (let t = 0; t < 50; t++) { const a = A[Math.floor(R() * A.length)]; if (!skip.has(a.w)) return a; } return A[Math.floor(R() * A.length)]; }
  const meaning = w => (A.find(a => a.w === w) || {}).m || "";
  return { valid, score, strict, daily, journey, random, meaning, count: A.length };
})();
