/* MONEY SHOP — everything the voice says. Amounts are read with Shop.say (GAME_CONFIG.money words).
   Phrases.all() lists the lines for tools/voice-lines.js; Phrases.key(text) is a clip's file name. */
window.Phrases = (() => {
  const PRAISE = ["Yes!", "That's right!", "Well done!", "Super!", "You got it!"];
  const K = () => window.Shop, cap = t => t[0].toUpperCase() + t.slice(1) + "!";
  const P = {
    askCountText: () => "How much money is this?",
    askCount: () => "How much money is this?",
    askChangeText: q => `It costs ${K().fmt(q.price)}. You pay ${K().fmt(q.paid)}. How much change?`,
    askChange: q => [cap(q.item.n), `It costs ${K().say(q.price)}.`, `You pay ${K().say(q.paid)}.`, "How much change do you get?"],
    payText: q => `${q.item.n[0].toUpperCase() + q.item.n.slice(1)}: pay ${K().fmt(q.price)}`,
    askPay: q => [cap(q.item.n), `It costs ${K().say(q.price)}.`, `Pay ${K().say(q.price)}!`],
    wrongPay: (t, p, showTotal) => t > p ? ["That's too much!", "Tap a coin on the counter to take it back."]
      : t === 0 ? ["Tap the coins to put them on the counter."]
      : showTotal ? [`Not enough yet. Add ${K().say(p - t)} more.`] : ["Not enough yet. Count your coins again."],
    wrongPick: (q, c) => q.type === "count" ? ["Try again!", "Count the big coins first, then add the small ones."] : ["Try again!", "Count up from the price to what you paid."],
    right: (q, R) => {
      const pr = PRAISE[Math.floor((R ? R() : Math.random()) * PRAISE.length)];
      return q.type === "pay" ? `${pr} Here's your ${q.item.n}!` : q.type === "count" ? `${pr} That's ${K().say(q.answer)}!` : `${pr} Your change is ${K().say(q.answer)}!`;
    },
    all() {
      const C = window.GAME_CONFIG, S = K(), out = new Set(["Hello! This is how I sound.", P.askCount(), "Try again!", "That's too much!", "Tap a coin on the counter to take it back.", "Tap the coins to put them on the counter.",
        "Not enough yet. Count your coins again.", "Count the big coins first, then add the small ones.", "Count up from the price to what you paid.", "How much change do you get?", "Good job!", "Great counting!", "You're a super shopper!"]);
      if (S) {
        for (let v = 1; v <= 300; v++) { out.add(`That's ${S.say(v)}!`); out.add(`Pay ${S.say(v)}!`); out.add(`Not enough yet. Add ${S.say(v)} more.`); out.add(`You pay ${S.say(v)}.`); out.add(`Your change is ${S.say(v)}!`); out.add(`It costs ${S.say(v)}.`); }
        C.items.forEach(it => { out.add(`Here's your ${it.n}!`); out.add(cap(it.n)); });
      }
      return [...out];
    },
    key: t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "q"
  };
  return P;
})();
