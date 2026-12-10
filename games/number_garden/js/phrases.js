/* NUMBER GARDEN — everything the voice says. Number words and things are in js/config.js.
   Phrases.all() lists the lines for tools/voice-lines.js; Phrases.key(text) is a clip's file name. */
window.Phrases = (() => {
  const PRAISE = ["Yes!", "Well done!", "Super counting!", "You got it!", "Hooray!"];
  const C = () => window.GAME_CONFIG, N = v => C().numberWords[v] || String(v);
  const P = {
    askCountText: q => `How many ${q.thing.many}?`,
    plantText: q => q.n === 1 ? "seed" : "seeds",
    matchText: q => q.n === 1 ? q.thing.one : q.thing.many,
    ask: q => q.type === "count" ? [`How many ${q.thing.many}?`, "Tap each one to count."] : q.type === "plant" ? [`Plant ${N(q.n)} ${q.n === 1 ? "seed" : "seeds"}!`] : [`Find ${N(q.n)} ${q.n === 1 ? q.thing.one : q.thing.many}!`],
    howMany: q => `How many ${q.thing.many}?`,
    none: () => "No seeds yet.",
    notThat: v => `Not ${N(v)}.`,
    together: () => "Let's count together!",
    thatHas: (v, t) => `That's ${N(v)} ${v === 1 ? t.one : t.many}.`,
    findAgain: q => `Find ${N(q.n)}!`,
    wrongPlant: (k, n) => k === 0 ? ["Tap the soil to plant a seed."] : k > n ? [`That's ${N(k)}.`, "Too many! Tap a seed to take it out."] : [`That's ${N(k)}.`, "Plant some more!"],
    right: (q, R) => {
      const pr = PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)];
      if (q.type === "plant") return [`${pr} ${N(q.n)} ${q.n === 1 ? "flower" : "flowers"}!`];
      return [`${pr} ${N(q.n)} ${q.n === 1 ? q.thing.one : q.thing.many}!`];
    },
    all() {
      const out = new Set(["Hello! This is how I sound.", "Tap each one to count.", "No seeds yet.", "Let's count together!", "Tap the soil to plant a seed.", "Too many! Tap a seed to take it out.", "Plant some more!", "Good job!", "Super counting!", "You're a number star!"]);
      for (let v = 1; v <= 20; v++) { out.add(N(v)); out.add(`Not ${N(v)}.`); out.add(`That's ${N(v)}.`); out.add(`Find ${N(v)}!`); out.add(`Plant ${N(v)} ${v === 1 ? "seed" : "seeds"}!`); PRAISE.forEach(pr => out.add(`${pr} ${N(v)} ${v === 1 ? "flower" : "flowers"}!`)); }
      C().things.forEach(t => { out.add(`How many ${t.many}?`); for (let v = 1; v <= 20; v++) { const w = v === 1 ? t.one : t.many; out.add(`Find ${N(v)} ${w}!`); out.add(`That's ${N(v)} ${w}.`); PRAISE.forEach(pr => out.add(`${pr} ${N(v)} ${w}!`)); } });
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
