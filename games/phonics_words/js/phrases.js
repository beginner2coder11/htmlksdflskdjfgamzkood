/* WORD BUILDER — everything the voice says. Letter sounds come from GAME_CONFIG.sounds. Phrases.all() lists
   every line for tools/voice-lines.js (recording clips is optional but gives the clearest sounds);
   Phrases.key(text) is a clip's file name. */
window.Phrases = (() => {
  const C = window.GAME_CONFIG, snd = t => C.sounds[t] || t;
  const PRAISE = ["Great reading!", "You built it!", "Well done!", "Super sounding out!", "Brilliant!"];
  const P = {
    word: w => w,
    wrong: have => [snd(have), "Try another one!"],
    needs: (have, need) => [snd(have) + "?", "This one needs", snd(need)],
    help: (word, tiles) => ["Listen.", ...tiles.map(snd), word],
    praise: R => PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)],
    all() {
      const out = new Set(["Hello! This is how I sound.", "Try another one!", "This one needs", "Listen.", ...PRAISE, "Good job!", "Great reading!", "You're a word builder!"]);
      Object.values(C.sounds).forEach(s => { out.add(s); out.add(s + "?"); });
      Object.values(C.words).flat().forEach(w => { out.add(w); out.add(w + "!"); });
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
