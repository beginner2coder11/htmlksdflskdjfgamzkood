/* ABC TRACE — the voice. Two ways to speak, tried in order:
   1. Recorded clips (most natural): when GAME_CONFIG.voiceClips.enabled, each line plays
      assets/voice/<Phrases.key(line)>.mp3 if that file exists. A missing clip falls back to 2 for that line.
   2. The device's own text-to-speech (speechSynthesis, offline on phones). Voices are ranked so the most natural
      one is picked: "Natural", "Neural", "Premium", "Enhanced" and Google voices first, well-known good voices
      next, and novelty voices (Zarvox, Bubbles, Trinoids …) and old robotic ones never. A grown-up can pick
      another voice in Settings; it's remembered.
   Voice.say(parts, each) speaks the parts one after another; each(i) runs as part i starts. */
window.Voice = (() => {
  const C = window.GAME_CONFIG, P = C.storagePrefix, SS = window.speechSynthesis, UT = window.SpeechSynthesisUtterance;
  let chosen = null, speed = 1;
  try { chosen = localStorage.getItem(P + "voiceName"); speed = +(localStorage.getItem(P + "voiceSpeed") || 1); } catch (e) {}
  // macOS / iOS novelty and effects voices, and the old "Eloquence" voices: robotic, never pick these
  const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|hysterical|pipe organ|deranged|princess|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
  const GREAT = /natural|neural|premium|enhanced|wavenet|studio|online/i;
  const GOOD = /^(google|microsoft (aria|jenny|sonia|libby|natasha|ava|emma|michelle|ana)|ava|allison|susan|zoe|serena|samantha|karen|moira|tessa|kate|siri|nicky|joelle|evan|nathan|daniel|aaron)/i;
  const FEMALE = /female|woman|aria|jenny|sonia|libby|ava|allison|susan|zoe|serena|samantha|karen|moira|tessa|kate|nicky|joelle|emma|michelle|natasha|ana|victoria|fiona|veena|female/i;
  function langWanted() { return (C.voiceLang || navigator.language || "en-US"); }
  function score(v) {
    const want = langWanted(), base = want.slice(0, 2).toLowerCase(), lang = (v.lang || "").replace("_", "-");
    if (!lang.toLowerCase().startsWith(base)) return -1e9;
    let s = 0;
    if (NOVELTY.test(v.name)) s -= 1000;
    if (GREAT.test(v.name)) s += 60;
    if (/google/i.test(v.name)) s += 45;
    if (GOOD.test(v.name)) s += 20;
    if (FEMALE.test(v.name)) s += 6;                     // a softer voice suits young children (change in Settings)
    if (lang.toLowerCase() === want.toLowerCase()) s += 10; else if (/en-(us|gb)/i.test(lang)) s += 4;
    if (/compact/i.test(v.name)) s -= 15;
    if (v.default) s += 2;
    return s;
  }
  const all = () => (SS ? SS.getVoices() : []);
  function ranked() { return all().map(v => ({ v, s: score(v) })).filter(x => x.s > -500).sort((a, b) => b.s - a.s).map(x => x.v); }
  function pick() { const r = ranked().filter(v => !bad.has(v.name)); return (chosen && r.find(v => v.name === chosen)) || r[0] || null; }
  if (SS && SS.addEventListener) SS.addEventListener("voiceschanged", () => {});
  const bad = new Set();

  /* ---------- recorded clips ---------- */
  const clipOK = {};
  function clip(text) {
    return new Promise(res => {
      const VC = C.voiceClips || {}; if (!VC.enabled) return res(false);
      const k = window.Phrases.key(text); if (clipOK[k] === false) return res(false);
      const a = new Audio((VC.path || "assets/voice/") + k + "." + (VC.ext || "mp3")); let done = false;
      const fin = ok => { if (!done) { done = true; res(ok); } };
      a.onerror = () => { clipOK[k] = false; fin(false); };
      a.onended = () => fin(true);
      a.play().then(() => { clipOK[k] = true; }).catch(() => fin(false));
    });
  }

  /* ---------- text-to-speech ---------- */
  function tts(text) {
    return new Promise(res => {
      if (!SS || !UT) return res(false);
      const v = pick(), u = new UT(text); let done = false;
      const fin = ok => { if (!done) { done = true; res(ok); } };
      if (v) { u.voice = v; u.lang = v.lang; }
      // natural delivery: barely slower than normal, natural pitch (a raised pitch sounds more synthetic)
      u.rate = 0.92 * speed; u.pitch = 1.0; u.volume = 1;
      u.onend = () => fin(true);
      u.onerror = e => { if (v && e.error !== "interrupted" && e.error !== "canceled") { bad.add(v.name); } fin(false); };
      SS.speak(u);
      setTimeout(() => fin(true), 2500 + text.length * 120); // never hang on a voice that stays silent
    });
  }
  let token = 0;
  async function say(parts, each, on = true) {
    const my = ++token;
    try { SS && SS.cancel(); } catch (e) {}
    if (!on) { for (let i = 0; i < parts.length; i++) { if (my !== token) return; each && each(i); await new Promise(r => setTimeout(r, 450)); } return; }
    for (let i = 0; i < parts.length; i++) {
      if (my !== token) return;            // a newer say() took over
      each && each(i);
      if (await clip(parts[i])) continue;
      if (my !== token) return;
      const ok = await tts(parts[i]);
      if (!ok && my === token) await new Promise(r => setTimeout(r, 500));
    }
  }
  function stop() { token++; try { SS && SS.cancel(); } catch (e) {} }
  return {
    say, stop, ranked, pick,
    get chosen() { return chosen; }, get speed() { return speed; },
    choose(name) { chosen = name; try { localStorage.setItem(P + "voiceName", name || ""); } catch (e) {} },
    setSpeed(s) { speed = s; try { localStorage.setItem(P + "voiceSpeed", String(s)); } catch (e) {} },
    // the voices worth offering a grown-up, best first
    list(max = 12) { return ranked().filter(v => !bad.has(v.name)).slice(0, max); },
    score
  };
})();
