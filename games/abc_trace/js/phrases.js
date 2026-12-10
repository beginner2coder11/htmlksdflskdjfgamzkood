/* ABC TRACE — everything the voice says, built in one place so the game and tools/voice-lines.js (the list of
   lines to record) always match. Each line is one whole sentence: a voice sounds far more natural reading a
   sentence than reading short fragments. Letters are spoken by name ("ay", "bee") so "A" and "I" aren't read
   as the words "a" and "I". Phrases.key(text) is the file name a recorded clip of that line uses. */
window.Phrases = (() => {
  const C = window.GAME_CONFIG;
  const PRAISE = ["Great job!", "Super!", "Well done!", "Amazing!", "You did it!", "Fantastic!", "Brilliant!", "Wow, beautiful!"];
  const set = ch => /[A-Z]/.test(ch) ? "upper" : /[a-z]/.test(ch) ? "lower" : "num";
  const name = ch => (C.letterNames || {})[ch.toUpperCase()] || ch.toUpperCase();
  function letter(ch) { const L = ch.toUpperCase(), [word, sound] = C.letters[L]; return { L, nm: name(L), word, sound }; }
  return {
    PRAISE,
    // "Let's trace a capital A!" (first letter of a round) or "Now the small a!" (the second)
    intro(ch, second) {
      const s = set(ch);
      if (s === "num") return `Let's trace the number ${C.numbers[+ch]}!`;
      const I = letter(ch), kind = s === "upper" ? "capital" : "small";
      return second ? `Now let's trace a ${kind} ${I.nm}!` : `Let's trace a ${kind} ${I.nm}!`;
    },
    // "A says ah. A is for apple!"
    teach(ch) { const I = letter(ch); return `${I.nm} says ${I.sound}. ${I.nm} is for ${I.word}!`; },
    // the number word, then each count on its own (so the pictures can light up one by one)
    number(ch) { const n = +ch, parts = [`${C.numbers[n]}!`]; for (let i = 1; i <= n; i++) parts.push(`${C.numbers[i]}${i === n ? "!" : ","}`); if (n === 0) parts.push("Zero means none at all. The nest is empty!"); return parts; },
    // all the lines the game can say (for recording clips)
    all() {
      const out = new Set(PRAISE);
      for (const L of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") { out.add(this.intro(L)); out.add(this.intro(L.toLowerCase(), true)); out.add(this.teach(L)); }
      for (let n = 0; n <= 9; n++) { out.add(this.intro(String(n))); this.number(String(n)).forEach(p => out.add(p)); }
      out.add("Hello! This is how I sound.");
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  };
})();
