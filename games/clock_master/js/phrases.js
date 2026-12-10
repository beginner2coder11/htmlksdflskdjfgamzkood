/* CLOCK MASTER — everything the voice says. Times come from js/clock.js (GAME_CONFIG.words).
   Phrases.all() lists the fixed lines and every time for tools/voice-lines.js; Phrases.key(text) is a clip's
   file name. */
window.Phrases = (() => {
  const PRAISE = ["Yes!", "That's right!", "Well done!", "Super!", "You got it!"];
  const P = {
    askRead: () => "What time is it?",
    askDigitalText: () => "Which clock shows this time?",
    askDigital: w => `Find the clock that shows ${w}.`,
    showText: w => `Show ${w}`,
    askSet: (q, w) => q.routine ? [`${q.routine.t} is at ${w}.`, `Show ${w}!`] : [`Show ${w}!`],
    wrongRead: (hand, type) => [hand === "hour" ? "Look at the short hand. It shows the hour." : "Look at the long hand. It shows the minutes.", "Try again!"],
    wrongSet: (shown, hint, ghost) => [`That shows ${shown}.`, hint === "hour" ? "The long hand is right! Now move the short hand." : hint === "min" ? "The short hand is right! Now move the long hand." : "Try again!", ...(ghost ? ["Follow the faint hands."] : [])],
    right: (w, R) => `${PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)]} ${w}!`,
    all() {
      const K = window.Clock, out = new Set(["Hello! This is how I sound.", P.askRead(), "Try again!", "Follow the faint hands.", "Look at the short hand. It shows the hour.", "Look at the long hand. It shows the minutes.",
        "The long hand is right! Now move the short hand.", "The short hand is right! Now move the long hand.", "Good job!", "Great time telling!", "You're a Clock Master!"]);
      if (K) for (let h = 1; h <= 12; h++) for (let m = 0; m < 60; m += 5) { const w = K.words(h, m); out.add(w); out.add(`Show ${w}!`); out.add(`That shows ${w}.`); out.add(`Find the clock that shows ${w}.`); }
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
