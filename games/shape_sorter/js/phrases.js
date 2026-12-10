/* SHAPE SORTER — everything the voice says. Shape, colour and size words come from GAME_CONFIG (shapeNames,
   colorNames, sizeNames), so another language only needs those and the lines below. Phrases.all() lists every
   line for tools/voice-lines.js (recording clips is optional); Phrases.key(text) is a clip's file name. */
window.Phrases = (() => {
  const C = window.GAME_CONFIG;
  const sh = s => C.shapeNames[s] || s, co = s => C.colorNames[s] || s, sz = s => C.sizeNames[s] || s;
  const PRAISE = ["Yes!", "Great job!", "Well done!", "You got it!", "Super!", "Wonderful!"];
  const a = w => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
  const focus = (type, p) => type === "color" ? co(p.color) : type === "size" ? sz(p.size) : sh(p.shape);
  const P = {
    intro(type, k) {
      return type === "holes" ? "Put each shape in its hole!" : type === "color" ? "Put each shape in the basket of the same colour!"
        : type === "shape" ? "Put each shape in its basket!" : k >= 3 ? "Sort them! Big, middle, and small!" : "Big ones in the big box. Small ones in the small box!";
    },
    focus,
    full(type, p) { return type === "size" ? `${a(sz(p.size))} ${sh(p.shape)}` : `${a(co(p.color))} ${sh(p.shape)}`; },
    right(type, p, R) { const w = PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)]; return `${w} ${focus(type, p)[0].toUpperCase() + focus(type, p).slice(1)}!`; },
    wrong(type, p) {
      return type === "holes" ? `Oops! That's not the ${sh(p.shape)} hole. Try another one!` : type === "color" ? `This one is ${co(p.color)}. Find the ${co(p.color)} basket!`
        : type === "shape" ? `This is ${a(sh(p.shape))}. Find the ${sh(p.shape)} basket!` : `This one is ${sz(p.size)}. Find the ${sz(p.size)} box!`;
    },
    help(type, p) { return type === "holes" ? `Where does the ${sh(p.shape)} go?` : type === "color" ? `Where does ${co(p.color)} go?` : type === "shape" ? `Where does the ${sh(p.shape)} go?` : `Where does the ${sz(p.size)} one go?`; },
    roundDone(last) { return last ? "Hooray! You sorted them all!" : "You did it! Here come some more!"; },
    all() {
      const out = new Set(["Hello! This is how I sound.", P.roundDone(true), P.roundDone(false)]);
      ["holes", "color", "shape", "size"].forEach(t => out.add(P.intro(t, 2))); out.add(P.intro("size", 3));
      C.shapeOrder.forEach(s => { out.add(sh(s)); ["holes", "shape"].forEach(t => { out.add(P.wrong(t, { shape: s })); out.add(P.help(t, { shape: s })); }); PRAISE.forEach(w => out.add(`${w} ${sh(s)[0].toUpperCase() + sh(s).slice(1)}!`)); });
      C.colorOrder.forEach(s => { out.add(co(s)); out.add(P.wrong("color", { color: s })); out.add(P.help("color", { color: s })); C.shapeOrder.forEach(x => out.add(P.full("color", { color: s, shape: x }))); });
      Object.keys(C.sizeNames).forEach(s => { out.add(sz(s)); out.add(P.wrong("size", { size: s })); out.add(P.help("size", { size: s })); C.shapeOrder.forEach(x => out.add(P.full("size", { size: s, shape: x }))); });
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  };
  return P;
})();
