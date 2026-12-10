/* WORLD EXPLORER — places and questions. Places.at(lon, lat) says which place a map point is: a continent (inside
   its outline), an island, or an ocean (Places.ocean). Places.level(spec), Places.game(level, rng) →
   questions { type: find | name | animal, id (the answer), animal, choices (name) }. Plain data, so node can test
   it. */
window.Places = (() => {
  const C = window.GAME_CONFIG, Wd = window.WORLD;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const byId = id => C.places.find(p => p.id === id);
  function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function segDist(x, y, [x1, y1], [x2, y2]) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)) : 0; return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); }
  // distance in degrees from a point to a continent's coast (0 inside)
  function dist(id, lon, lat) {
    let best = Infinity;
    for (const P of Wd.continents[id]) { if (inPoly(lon, lat, P)) return 0; for (let i = 0; i < P.length; i++) best = Math.min(best, segDist(lon, lat, P[i], P[(i + 1) % P.length])); }
    return best;
  }
  function ocean(lon, lat) {
    if (lat >= 66) return "arctic";
    if (lat <= -58) return "southern";
    if (lon >= 20 && lat < 31 && (lon < 100 || (lon < 115 && lat < -6) || (lon < 147 && lat < -28))) return "indian";
    if (lon >= 20 && lat >= 31) return lon < 60 ? "atlantic" : lon >= 100 ? "pacific" : null;
    if (lon >= -70 && lon < 20) return "atlantic";
    if (lon >= -100 && lon < -70 && lat >= 17) return "atlantic";
    if (lon >= -85 && lon < -70 && lat >= 9) return "atlantic";
    return "pacific";
  }
  // what is at this point? { id, kind } — continent, island (no id in places) or ocean
  function at(lon, lat) {
    for (const id in Wd.continents) for (const P of Wd.continents[id]) if (inPoly(lon, lat, P)) return { id, kind: "continent" };
    for (const s of Wd.islands) if (inPoly(lon, lat, s.poly)) return { id: s.id, kind: "island", name: s.name };
    const o = ocean(lon, lat); return o ? { id: o, kind: "ocean" } : { id: null, kind: "lake" };
  }

  const prac = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const e = sp.mode === "daily" ? prac(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : prac(sp.id);
    return Object.assign({ choices: 3 }, e);
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 23 + 5;
    if (sp.mode === "journey") return 88000 + sp.n * 149;
    return sp.seed >>> 0;
  }
  function game(L, R) {
    const pool = C.places.filter(p => L.kinds.includes(p.kind)), pets = C.animals.filter(a => L.kinds.includes(byId(a.home).kind));
    let bag = [], petBag = [], last = null; const qs = [];
    const draw = () => { if (!bag.length) bag = shuffle(R, pool); let p = bag.pop(); if (p.id === last && bag.length) { bag.unshift(p); p = bag.pop(); } return p; };
    const drawPet = () => { if (!petBag.length) petBag = shuffle(R, pets); let k = petBag.length - 1; while (k > 0 && petBag[k].home === last) k--; if (petBag[k].home === last) { petBag = shuffle(R, pets); k = petBag.findIndex(x => x.home !== last); } return petBag.splice(k, 1)[0]; };
    for (let i = 0; i < C.questionsPerGame; i++) {
      const type = L.modes[i % L.modes.length];
      if (type === "animal") { const a = drawPet(); qs.push({ type, id: a.home, animal: a }); last = a.home; continue; }
      const p = draw(), q = { type, id: p.id }; last = p.id;
      if (type === "name") { const same = shuffle(R, C.places.filter(x => x.kind === p.kind && x.id !== p.id)).slice(0, L.choices - 1); q.choices = shuffle(R, same.map(x => x.id).concat([p.id])); }
      qs.push(q);
    }
    return qs;
  }
  return { rng, byId, inPoly, dist, ocean, at, level, seedOf, game, journeyBand: band };
})();
