/* SPELLING BEE GARDEN — everything the voice says. Words and sentences are in js/config.js; letter names in
   GAME_CONFIG.letterNames. Phrases.all() lists the lines for tools/voice-lines.js; Phrases.key(text) is a clip's
   file name. */
window.Phrases = (() => {
  const PRAISE = ["Well done!", "Super spelling!", "You got it!", "Brilliant!", "Great job!"];
  const L = ch => window.GAME_CONFIG.letterNames[ch];
  const P = {
    ask: x => [`${x.w}.`, x.s, `Spell ${x.w}.`],
    peek: x => ["Look at the word.", `${x.w}.`, x.s],
    nowSpell: x => [`Now spell ${x.w}!`],
    wrong: (ch, x, glow) => glow ? ["Look for the glowing bee."] : ["Not that one.", `Listen: ${x.w}.`],
    spellOut: (x, perfect, R) => [...x.w.split("").map(L), `${x.w}!`, perfect ? PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)] : "You did it!"],
    all() {
      const C = window.GAME_CONFIG, out = new Set(["Hello! This is how I sound.", "Look at the word.", "Not that one.", "Look for the glowing bee.", "You did it!", "Good job!", "Super spelling!", "You're a spelling champion!", ...PRAISE]);
      Object.values(C.letterNames).forEach(n => out.add(n));
      Object.values(C.lists).forEach(l => l.words.forEach(([w, s]) => { [`${w}.`, `${w}!`, s, `Spell ${w}.`, `Now spell ${w}!`, `Listen: ${w}.`].forEach(t => out.add(t)); }));
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
