/* MEMORY MATCH — everything the voice says. Animal names and sounds come from GAME_CONFIG.animals.
   Phrases.all() lists every line for tools/voice-lines.js (recording clips is optional); Phrases.key(text)
   is a clip's file name. */
window.Phrases = (() => {
  const C = window.GAME_CONFIG;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const P = {
    name: a => cap(a.name),
    matched: a => [`A match! ${cap(a.name)}!`, a.sound],
    look: () => "Look carefully!",
    go: L => L.words ? "Find each animal and its name!" : L.group ? `Find the pairs of ${C.groups[L.group]}!` : "Find the pairs!",
    all() {
      const out = new Set(["Hello! This is how I sound.", P.look(), "Find the pairs!", "Find each animal and its name!", "Good job!", "Great memory!", "You're a memory star!"]);
      Object.values(C.groups).forEach(g => out.add(`Find the pairs of ${g}!`));
      C.animals.forEach(a => { out.add(P.name(a)); P.matched(a).forEach(x => out.add(x)); });
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
