/* ABC TRACE — title (Letter of the Day, practice), play screen (hear it / show me / start over), sheets: letter
   picker, Letter of the Day calendar + monthly trophies, journey, stats, crayon shop, win, pause + settings
   (sound, voice, music), how to play (for grown-ups), daily gift. */
window.UI = (() => {
  const C = window.GAME_CONFIG, P = C.storagePrefix, SZ = C.sizes, JN = C.journey.count;
  const $ = s => document.querySelector(s);
  const wrap = $("#wrap"), sheet = $("#sheet");
  const fresh = () => ({ coins: 0, theme: C.themes[0].id, themes: [C.themes[0].id], daily: { last: "", streak: 0 }, solved: {}, dstreak: { last: "", n: 0, best: 0 }, trophies: [],
    journey: 1, jstars: {}, gstars: {}, stats: {}, wins: 0, traced: 0, howSeen: false, game: null });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(P + "save") || "{}"); S = Object.assign(fresh(), s); } catch (e) {}
  const save = () => { try { localStorage.setItem(P + "save", JSON.stringify(S)); } catch (e) {} };

  /* ---------- helpers ---------- */
  const at = s => { document.body.dataset.at = s; };
  function open(html, x = true) { sheet.innerHTML = (x ? `<button class="x" data-close aria-label="Close">✕</button>` : "") + html; wrap.hidden = false; sheet.querySelectorAll("[data-close]").forEach(b => b.onclick = () => { Sound.play("tap"); close(); }); }
  function close() { wrap.hidden = true; sheet.innerHTML = ""; if (document.body.dataset.at === "play" && Game.paused && !(Game.state && Game.state.done)) Game.pause(false); }
  let toastT = 0;
  function toast(s) { const t = $("#toast"); t.textContent = s; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1800); }
  let tipT = 0;
  function tip(s, ms = 3000) { const t = $("#tip"); t.textContent = s; t.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => t.hidden = true, ms); }
  const coin = n => `<span class="price"><i class="coin"></i>${n}</span>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
  const key = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => key(new Date());
  const fromKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dailySize = k => C.dailyByWeekday[fromKey(k).getDay()];
  const journeySize = n => { let d = C.journey.bands[0][1]; for (const [from, id] of C.journey.bands) if (n >= from) d = id; return d; };
  const szName = id => SZ[id].label;
  const LT = window.Letters, SETS = { upper: LT.UPPER, lower: LT.LOWER, num: LT.NUM };
  const glyphsOf = sp => sp.mode === "daily" ? (() => { const d = fromKey(sp.key), i = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % 26; return [LT.UPPER[i], LT.LOWER[i]]; })() : sp.mode === "journey" ? (sp.n <= 26 ? [LT.UPPER[sp.n - 1], LT.LOWER[sp.n - 1]] : [LT.NUM[sp.n - 27]]) : [sp.glyph];
  const starStr = n => "★".repeat(n) + "☆".repeat(3 - n);
  const adsOn = () => C.ads.enabled;
  function refresh() {
    document.querySelectorAll("[data-coins]").forEach(e => e.textContent = S.coins);
    $("#b-gift").hidden = !giftReady();
    const t = today(), d = new Date(), done = S.solved[t];
    $("#dc-mon").textContent = MON[d.getMonth()].toUpperCase(); $("#dc-day").textContent = d.getDate();
    const dg = glyphsOf({ mode: "daily", key: t }).join(""); $("#dc-sub").textContent = done ? `${dg} done ${starStr(done.stars)}` : `Today: ${dg} · tap to play`;
    $("#t-daily").classList.toggle("done", !!done);
    $("#dc-streak").textContent = "🔥 " + curStreak();
    $("#t-continue").hidden = true;
  }
  function curStreak() { const y = key(new Date(Date.now() - 864e5)); return S.dstreak.last === today() || S.dstreak.last === y ? S.dstreak.n : 0; }
  function addCoins(n) { S.coins += n; save(); refresh(); }
  function specName(sp) { return sp.mode === "daily" ? "Letter of the Day" : sp.mode === "journey" ? "Journey " + sp.n : "Practice " + sp.glyph; }

  /* ---------- theme ---------- */
  function applyTheme() {
    const th = C.themes.find(t => t.id === S.theme) || C.themes[0], R = document.documentElement.style;
    Game.setTheme(th.id);
    R.setProperty("--bg", th.bg); R.setProperty("--tx", "#2a2440"); R.setProperty("--tx2", "#6f6890");
    R.setProperty("--chip", "#ffffff"); R.setProperty("--sh", "rgba(60,40,30,.16)");
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = th.bg;
  }

  /* ---------- play screen ---------- */
  Game.on.change = s => {};

  function enter(sp) {
    const g = glyphsOf(sp);
    $("#p-title").textContent = sp.mode === "daily" ? "Letter of the Day" : sp.mode === "journey" ? "Journey " + sp.n : "Practice";
    $("#p-sub").textContent = sp.mode === "daily" ? MON[fromKey(sp.key).getMonth()] + " " + fromKey(sp.key).getDate() + " · " + g.join(" ") : sp.mode === "journey" ? "Step " + sp.n + " of " + JN + " · " + g.join(" ") : SZ[sp.size].label;
    $("#tip").hidden = true;
    at("play"); requestAnimationFrame(() => Game.resize());
    if (S.wins === 0) setTimeout(() => tip("Put your finger on the green dot and follow the arrows!", 3800), 1200);
  }
  function play(sp) {
    close(); enter(sp); Game.start(sp);
    const st = stat(sp.size); st.played++; save();
    if (!S.howSeen) { S.howSeen = true; save(); }
  }
  function cont() {}
  function playDaily(k) { play({ mode: "daily", key: k, size: "upper" }); }
  function playJourney(n) { play({ mode: "journey", n, size: n <= 26 ? "upper" : "num" }); }
  function playGlyph(ch) { play({ mode: "free", glyph: ch, size: LT.set(ch) }); }
  function playClassic(size) { const L = SETS[size || "upper"]; playGlyph(L[Math.floor(Math.random() * L.length)]); }
  function home() { save(); close(); Game.pause(false); Voice.stop(); at("title"); refresh(); }
  const stat = d => (S.stats[d] = S.stats[d] || { played: 0, won: 0, best: 0, total: 0 });

  // tools
  $("#t-hear").onclick = () => { Sound.unlock(); Game.sayWord(); };
  $("#t-show").onclick = () => { Sound.unlock(); Sound.play("tap"); Game.showMe(); };
  $("#t-again").onclick = () => { Sound.unlock(); Game.again(); };
  $("#p-back").onclick = () => { Sound.play("tap"); home(); };

  /* ---------- win ---------- */
  Game.on.win = r => {
    $("#tip").hidden = true;
    const sp = r.spec, st = stat(sp.size), stars = r.stars;
    st.won++; S.traced += r.glyphs.length;
    r.glyphs.forEach((g, i) => { const k = g; S.gstars[k] = Math.max(S.gstars[k] || 0, r.scores[i]); });
    let reward = r.glyphs.reduce((a, g) => a + SZ[LT.set(g)].coins, 0) + (stars === 3 ? 5 : 0), extra = "";
    if (sp.mode === "daily") {
      reward += C.dailyBonus;
      if (!S.solved[sp.key] || S.solved[sp.key].stars < stars) S.solved[sp.key] = { time: r.time, stars };
      if (sp.key === today()) { const y = key(new Date(Date.now() - 864e5)); if (S.dstreak.last !== today()) { S.dstreak.n = S.dstreak.last === y ? S.dstreak.n + 1 : 1; S.dstreak.last = today(); S.dstreak.best = Math.max(S.dstreak.best, S.dstreak.n); } }
      const mk = sp.key.slice(0, 7), dt = fromKey(sp.key), days = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
      let all = true; for (let i = 1; i <= days; i++) if (!S.solved[mk + "-" + String(i).padStart(2, "0")]) { all = false; break; }
      if (all && !S.trophies.includes(mk)) { S.trophies.push(mk); reward += C.monthTrophy; extra = `<p class="best">🏆 ${MON[dt.getMonth()]} trophy! +${C.monthTrophy}</p>`; }
    }
    if (sp.mode === "journey") { S.jstars[sp.n] = Math.max(S.jstars[sp.n] || 0, stars); if (sp.n >= S.journey) S.journey = Math.min(JN + 1, sp.n + 1); }
    S.coins += reward; S.wins++; save(); refresh();
    let doubled = false;
    const nextGlyph = sp.mode === "free" ? (() => { const L = SETS[sp.size], i = L.indexOf(sp.glyph); return L[(i + 1) % L.length]; })() : null;
    const nextLbl = sp.mode === "journey" ? (sp.n < JN ? "Next: " + glyphsOf({ mode: "journey", n: sp.n + 1 }).join("") : "Journey") : sp.mode === "daily" ? "Practice" : "Next: " + nextGlyph;
    const big = r.glyphs.map(g => `<b style="color:${SZ[LT.set(g)].color}">${g}</b>`).join("");
    open(`<div class="banner">${["GOOD TRY!", "WELL DONE!", "SUPER STAR!"][stars - 1]}</div>
      <div class="stars"><i class="${stars >= 1 ? "on" : ""}">★</i><i class="${stars >= 2 ? "on" : ""}">★</i><i class="${stars >= 3 ? "on" : ""}">★</i></div>
      <p class="win-glyphs">${big}</p>
      <p class="sub">${stars === 3 ? "Beautiful tracing!" : stars === 2 ? "Nice! Stay on the line for 3 stars." : "Keep practising, you'll get it!"}</p>
      ${extra}${sp.mode === "daily" && sp.key === today() ? `<p class="sub">🔥 ${S.dstreak.n} day streak</p>` : ""}
      <div class="reward"><i class="coin"></i><span id="w-c">+${reward}</span></div>
      <div class="stack">${adsOn() ? `<button class="btn blue" id="w-dbl">Collect ×2 <span class="ad">AD</span></button>` : ""}
      <div class="row2"><button class="btn white" id="w-re">Again</button><button class="btn green" id="w-next">${nextLbl}</button></div>
      <button class="btn white" id="w-home">Home</button></div>`, false);
    if (adsOn()) $("#w-dbl").onclick = async () => { if (doubled) return; const b = $("#w-dbl"); b.disabled = true; if (await Ads.showRewarded()) { doubled = true; addCoins(reward); $("#w-c").textContent = "+" + reward * 2; Sound.play("coin"); } else b.disabled = false; };
    const after = async fn => { Sound.play("tap"); close(); if (adsOn() && C.ads.interstitialEvery > 0 && S.wins % C.ads.interstitialEvery === 0) await Ads.showInterstitial(); fn(); };
    $("#w-home").onclick = () => after(home);
    $("#w-re").onclick = () => after(() => play(sp));
    $("#w-next").onclick = () => after(() => sp.mode === "journey" ? (sp.n < JN ? playJourney(sp.n + 1) : (home(), journey())) : sp.mode === "daily" ? (home(), newGame()) : playGlyph(nextGlyph));
  };

  /* ---------- pause / settings ---------- */
  const tg = (id, on, label) => `<button class="tg ${on ? "on" : ""}" id="${id}">${label}<i></i></button>`;
  const toggles = () => `<div class="toggles">${tg("tg-sfx", Sound.sfx, "Sound effects")}${tg("tg-voice", Sound.voice, "Voice")}${tg("tg-mus", Sound.music, "Music")}</div>`;
  function bindToggles() {
    $("#tg-sfx").onclick = e => { Sound.setSfx(!Sound.sfx); e.currentTarget.classList.toggle("on", Sound.sfx); Sound.play("tap"); };
    $("#tg-voice").onclick = e => { Sound.setVoice(!Sound.voice); e.currentTarget.classList.toggle("on", Sound.voice); if (Sound.voice) Sound.say(["Hello! This is how I sound."]); };
    $("#tg-mus").onclick = e => { Sound.setMusic(!Sound.music); e.currentTarget.classList.toggle("on", Sound.music); };
  }
  function pause() {
    if (document.body.dataset.at !== "play" || !Game.state || Game.state.done) return;
    Game.pause(true); Sound.play("tap");
    Voice.stop();
    open(`<h2>Paused</h2><p class="sub">${specName(Game.state.spec)}</p>${toggles()}<div class="stack"><button class="btn green" id="p-go">Resume</button><div class="row2"><button class="btn white" id="p-re">Restart</button><button class="btn white" id="p-home">Home</button></div></div>`, false);
    bindToggles();
    $("#p-go").onclick = () => { Sound.play("tap"); close(); };
    $("#p-re").onclick = () => { Sound.play("tap"); const sp = Game.state.spec; S.game = null; Game.pause(false); play(sp); };
    $("#p-home").onclick = () => { Sound.play("tap"); Game.pause(false); home(); };
  }
  $("#p-pause").onclick = pause;
  function settings() { Sound.unlock(); Sound.play("tap"); const v = Voice.pick(); open(`<h2>Settings</h2>${toggles()}<div class="stack"><button class="btn white" id="s-voice">Voice: ${v ? esc(v.name.replace(/\s*\(.*\)/, "")) : "device"} ›</button><button class="btn white" id="s-how">For grown-ups</button></div>`); bindToggles(); $("#s-how").onclick = how; $("#s-voice").onclick = voices; }
  $("#t-set").onclick = settings;
  /* ---------- voice picker (for grown-ups) ---------- */
  function voices() {
    Sound.play("tap");
    const list = Voice.list(), cur = Voice.pick(), sample = Phrases.teach("A");
    const rows = list.map((v, i) => `<button class="vrow ${cur && v.name === cur.name ? "on" : ""}" data-v="${i}"><span><b>${esc(v.name)}</b><small>${esc(v.lang)}${i === 0 ? " · best match" : ""}${v.localService === false ? " · needs internet" : ""}</small></span><i>▶</i></button>`).join("");
    open(`<h2>Voice</h2><p class="sub">Tap a voice to hear it and choose it.</p>
      <div class="tabs" id="v-speed"><button data-sp="0.8" class="${Voice.speed < 0.95 ? "on" : ""}">Slower</button><button data-sp="1" class="${Voice.speed >= 0.95 ? "on" : ""}">Normal</button></div>
      <div class="vlist">${rows || `<p class="sub">This device has no voices for ${esc(navigator.language || "English")}. Install one in the device's text-to-speech settings.</p>`}</div>
      <p class="sub" style="margin-top:10px">The most natural voices are often a free download: on iPhone and iPad, Settings › Accessibility › Spoken Content › Voices (pick an "Enhanced" or "Premium" voice); on Android, Settings › Text-to-speech (Speech Services by Google, with a high-quality voice).</p>
      <div class="stack"><button class="btn green" id="v-ok">Done</button></div>`);
    const paint = () => sheet.querySelectorAll("#v-speed [data-sp]").forEach(b => { const on = +b.dataset.sp === Voice.speed || (+b.dataset.sp === 1 && Voice.speed >= 0.95); b.classList.toggle("on", on); b.style.background = on ? "var(--blue)" : ""; });
    paint();
    sheet.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { const v = list[+b.dataset.v]; Voice.choose(v.name); sheet.querySelectorAll(".vrow").forEach(x => x.classList.toggle("on", x === b)); Sound.say([sample]); });
    sheet.querySelectorAll("[data-sp]").forEach(b => b.onclick = () => { Voice.setSpeed(+b.dataset.sp); paint(); Sound.say([sample]); });
    $("#v-ok").onclick = () => { Voice.stop(); settings(); };
  }
  addEventListener("keydown", e => { if (e.key === "Escape" && wrap.hidden) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && document.body.dataset.at === "play" && wrap.hidden) pause(); if (document.hidden) save(); });

  /* ---------- practice: pick any letter or number ---------- */
  let tab = "upper";
  function newGame(t) {
    Sound.play("tap"); tab = t || tab;
    const tabs = Object.entries(SZ).map(([id, d]) => `<button data-t="${id}" class="${id === tab ? "on" : ""}" style="${id === tab ? "background:" + d.color : ""}">${d.name}</button>`).join("");
    const cells = SETS[tab].map(g => `<button data-g="${g}" style="color:${SZ[tab].color}">${g}<small>${S.gstars[g] ? "★".repeat(S.gstars[g]) : ""}</small></button>`).join("");
    open(`<h2>Practice</h2><p class="sub">Pick a letter to trace</p><div class="tabs">${tabs}</div><div class="glyphs">${cells}</div>`);
    sheet.querySelectorAll("[data-t]").forEach(b => b.onclick = () => newGame(b.dataset.t));
    sheet.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { Sound.unlock(); Sound.play("tap"); playGlyph(b.dataset.g); });
  }

  /* ---------- daily calendar ---------- */
  let calM = null;
  function calendar(m) {
    Sound.play("tap");
    const now = new Date(); calM = m || calM || new Date(now.getFullYear(), now.getMonth(), 1);
    const y = calM.getFullYear(), mo = calM.getMonth(), days = new Date(y, mo + 1, 0).getDate(), first = new Date(y, mo, 1).getDay(), mk = y + "-" + String(mo + 1).padStart(2, "0");
    let h = ["S", "M", "T", "W", "T", "F", "S"].map(w => `<span class="wd">${w}</span>`).join("") + "<span></span>".repeat(first), done = 0;
    for (let d = 1; d <= days; d++) {
      const k = mk + "-" + String(d).padStart(2, "0"), fut = fromKey(k) > now, sv = S.solved[k]; if (sv) done++;
      h += `<button class="${sv ? "done" : ""} ${k === today() ? "today" : ""}" data-k="${k}" ${fut ? "disabled" : ""}>${d}</button>`;
    }
    const isNow = y === now.getFullYear() && mo === now.getMonth(), minM = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const tro = S.trophies.includes(mk);
    open(`<h2>Letter of the Day</h2><p class="sub">🔥 ${curStreak()} day streak · best ${S.dstreak.best}</p>
      <div class="cal-head"><button id="c-prev" ${calM <= minM ? "disabled" : ""}>‹</button><b>${MON[mo]} ${y}</b><button id="c-next" ${isNow ? "disabled" : ""}>›</button></div>
      <div class="cal">${h}</div>
      <div class="trophy-row"><span class="tro ${tro ? "got" : ""}">🏆</span><span class="prog"><i style="width:${done / days * 100}%"></i></span><span>${done}/${days}</span></div>
      <p class="sub" style="margin-top:8px">Missed a day? Tap it to trace that letter. Do every day of a month to win its trophy (+${C.monthTrophy} coins).</p>`);
    $("#c-prev").onclick = () => calendar(new Date(y, mo - 1, 1));
    $("#c-next").onclick = () => calendar(new Date(y, mo + 1, 1));
    sheet.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const k = b.dataset.k, sv = S.solved[k];
      Sound.play("tap"); if (sv) toast(`Done ${starStr(sv.stars)}. Trace it again!`); playDaily(k);
    });
  }

  /* ---------- journey ---------- */
  function journey() {
    Sound.play("tap");
    let h = "";
    for (let i = 1; i <= JN; i++) {
      const done = i < S.journey, cur = i === S.journey, lock = i > S.journey;
      h += `<button class="lv ${done ? "done" : cur ? "cur" : "lock"}" data-n="${i}" ${lock ? "disabled" : ""}><span class="band" style="background:${SZ[journeySize(i)].color}"></span>${glyphsOf({ mode: "journey", n: i }).join("")}${done ? `<small class="lvs">${"★".repeat(S.jstars[i] || 0)}</small>` : ""}</button>`;
    }
    open(`<h2>Journey</h2><p class="sub">Aa to Zz, then 0 to 9 · ${Math.min(S.journey - 1, JN)} of ${JN} done · ${Object.values(S.jstars).reduce((a, b) => a + b, 0)} ★</p><div class="grid jr">${h}</div>`);
    sheet.querySelectorAll(".lv:not(.lock)").forEach(b => b.onclick = () => { Sound.play("tap"); playJourney(+b.dataset.n); });
    const c = sheet.querySelector(".lv.cur"); if (c) c.scrollIntoView({ block: "center" });
  }

  /* ---------- stats ---------- */
  function stats() {
    Sound.play("tap");
    const rows = Object.entries(SZ).map(([id, d]) => { const L = SETS[id], got = L.filter(g => S.gstars[g]).length, three = L.filter(g => S.gstars[g] === 3).length; return `<div class="st-row"><b style="color:${d.color}">${d.name}</b><span>${got}/${L.length}</span><span>${three}</span><span>${(S.stats[id] || { won: 0 }).won}</span></div>`; }).join("");
    open(`<h2>Progress</h2><div class="stats"><div class="st-row h"><span></span><span>Traced</span><span>★★★</span><span>Rounds</span></div>${rows}</div>
      <div class="res-row" style="margin-top:12px"><div>${Object.keys(S.solved).length}<small>Letters of the Day</small></div><div>${curStreak()}<small>Streak</small></div><div>${S.trophies.length}<small>Trophies</small></div></div>
      <div class="res-row" style="grid-template-columns:1fr"><div>✏️ ${S.traced}<small>Letters traced</small></div></div>`);
  }

  /* ---------- crayon shop ---------- */
  const crayonCol = th => th.crayon === "rainbow" ? "linear-gradient(90deg,#ef3b3b,#ff9a1f,#ffd23f,#1fa65a,#2a6fe0,#8e3bd6)" : th.crayon;
  const mini = th => `<div class="mini-cr" style="background:${crayonCol(th)};border-right-color:${th.crayon === "rainbow" ? "#ef3b3b" : th.crayon};color:${th.crayon === "rainbow" ? "#ef3b3b" : th.crayon}"></div>`;
  function shop() {
    Sound.play("tap");
    open(`<h2>Crayons</h2><p class="sub">Pick the colour you write with.</p><div class="items">${C.themes.map(th => { const own = S.themes.includes(th.id), on = S.theme === th.id;
      return `<button class="item ${on ? "on" : ""}" data-s="${th.id}"><div class="sw" style="background:${th.bg};display:grid;place-items:center;height:80px">${mini(th)}</div>${th.name}${on ? "<small>In use</small>" : own ? "<small>Owned</small>" : coin(th.price)}</button>`; }).join("")}</div>`);
    sheet.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
      const id = b.dataset.s, it = C.themes.find(x => x.id === id);
      if (!S.themes.includes(id)) { if (S.coins < it.price) return toast(`Need ${it.price - S.coins} more coins`); S.coins -= it.price; S.themes.push(id); Sound.play("buy"); } else Sound.play("tap");
      S.theme = id; save(); refresh(); applyTheme(); shop();
    });
  }

  /* ---------- daily gift ---------- */
  const giftReady = () => S.daily.last !== today();
  function gift() {
    Sound.unlock(); Sound.play("tap");
    const yest = key(new Date(Date.now() - 864e5));
    const streak = giftReady() ? (S.daily.last === yest ? S.daily.streak % 7 : 0) : (S.daily.streak - 1 + 7) % 7;
    const days = C.daily.map((c, i) => `<div class="day ${i < streak ? "got" : i === streak && giftReady() ? "now" : ""}">Day ${i + 1}<i class="coin"></i><b>${c}</b></div>`).join("");
    open(`<h2>Daily gift</h2><p class="sub">Come back every day for bigger gifts.</p><div class="days">${days}</div>
      <div class="stack">${giftReady() ? `<button class="btn green" id="g-get">Collect ${C.daily[streak]}</button>${adsOn() ? `<button class="btn blue" id="g-x2">Collect ×2 <span class="ad">AD</span></button>` : ""}` : `<p class="sub">Next gift tomorrow!</p>`}</div>`);
    const claim = mult => { const n = C.daily[streak] * mult; S.daily = { last: today(), streak: streak + 1 }; addCoins(n); Sound.play("coin"); toast(`+${n} coins`); close(); };
    if (giftReady()) { $("#g-get").onclick = () => claim(1); if (adsOn()) $("#g-x2").onclick = async () => { const b = $("#g-x2"); b.disabled = true; if (await Ads.showRewarded()) claim(2); else b.disabled = false; }; }
  }

  /* ---------- how to play (for grown-ups) ---------- */
  function how() {
    Sound.play("tap");
    open(`<h2>For grown-ups</h2><div class="how">
      <div><b>1</b>Your child puts a finger on the green dot and follows the arrows. The crayon only moves forward along the line, so letters are learned in the right stroke order and direction.</div>
      <div><b>2</b>When a letter is done, it's spoken with its sound and a word: "A says ah. A is for apple!" Tap the picture or 🔊 to hear it again. Numbers count their pictures aloud.</div>
      <div><b>3</b>👆 Show me plays the stroke again; 🔄 Start over clears the letter. Stars are for neatness, never for speed.</div>
      <div><b>4</b>Letter of the Day: a big and small letter every day. Journey: Aa to Zz, then 0 to 9. Practice: any letter or number.</div>
      <div><b>5</b>The voice uses your device's speech settings. Sound, voice and music can be switched off in ⚙️.</div>
    </div><div class="stack"><button class="btn green" data-close>OK</button></div>`);
  }

  /* ---------- title ---------- */
  $("#tagline").textContent = C.tagline;
  $("#t-daily").onclick = () => { Sound.unlock(); Sound.play("tap"); playDaily(today()); };
  $("#t-continue").onclick = () => { Sound.unlock(); Sound.play("tap"); cont(); };
  $("#t-new").onclick = () => { Sound.unlock(); newGame(); };
  $("#t-journey").onclick = () => { Sound.unlock(); journey(); };
  $("#t-cal").onclick = () => { Sound.unlock(); calendar(); };
  $("#t-shop").onclick = () => { Sound.unlock(); shop(); };
  $("#t-stats").onclick = () => { Sound.unlock(); stats(); };
  $("#t-gift").onclick = gift;
  wrap.addEventListener("pointerdown", e => { if (e.target === wrap && sheet.querySelector("[data-close]")) close(); });

  applyTheme(); at("title"); refresh();
  return { play, playDaily, playJourney, playClassic, playGlyph, cont, home, newGame, calendar, journey, stats, shop, gift, how, pause, close, toast, state: S, save, refresh };
})();
