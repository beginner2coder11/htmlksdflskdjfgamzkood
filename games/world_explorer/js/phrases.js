/* WORLD EXPLORER — everything the voice says. Place names and facts are in js/config.js.
   Phrases.all() lists the lines for tools/voice-lines.js; Phrases.key(text) is a clip's file name. */
window.Phrases = (() => {
  const PRAISE = ["Yes!", "That's right!", "Well done!", "Super!", "You found it!"];
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const P = {
    askFindText: p => `Find ${p.name}`,
    askFind: p => `Where is ${p.say}?`,
    askNameText: () => "What is this place called?",
    askName: () => "What is this place called?",
    askAnimalText: a => `Where do ${a.pl} live?`,
    askAnimal: a => `Where do ${a.pl} live?`,
    wrongTap: (thatSay, q, glow, spin) => {
      const p = window.Places.byId(q.id), out = [`That's ${thatSay}.`];
      if (spin && !glow) out.push("Drag the map to look around.");
      if (glow) out.push("Look for the glow!");
      out.push(q.type === "animal" ? `Where do ${q.animal.pl} live?` : `Find ${p.say}!`);
      return out;
    },
    wrongName: p => [`Not ${p.say}.`, "Try again!"],
    right: (q, p, first, R) => {
      const pr = PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)];
      const out = [q.type === "animal" ? `${pr} ${cap(q.animal.pl)} live in ${p.say}!` : `${pr} That's ${p.say}!`];
      if (first) out.push(p.fact);
      return out;
    },
    all() {
      const C = window.GAME_CONFIG, out = new Set(["Hello! This is how I sound.", P.askName(), "Try again!", "Drag the map to look around.", "Look for the glow!", "That's a lake.", "That's New Zealand.", "Good job!", "Great exploring!", "You're a world explorer!"]);
      C.places.forEach(p => { out.add(P.askFind(p)); out.add(`Find ${p.say}!`); out.add(`That's ${p.say}.`); out.add(`Not ${p.say}.`); out.add(p.fact); PRAISE.forEach(pr => out.add(`${pr} That's ${p.say}!`)); });
      C.animals.forEach(a => { const p = C.places.find(x => x.id === a.home); out.add(P.askAnimal(a)); PRAISE.forEach(pr => out.add(`${pr} ${cap(a.pl)} live in ${p.say}!`)); });
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
