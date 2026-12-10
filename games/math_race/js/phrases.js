/* MATH RACE — the fixed lines the voice says (questions are read from js/maths.js as they come). Kept here so
   tools/voice-lines.js can list them for recording. Phrases.key(text) is a recorded clip's file name. */
window.Phrases = (() => ({
  all() { return ["You won the race!", "Second place! Well done!", "Third place! You finished!", "Hello! This is how I sound.", "seven plus five?"]; },
  key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}))();
