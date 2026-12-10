/* MATH RACE — title (Daily Race, practice), play screen, sheets: practice list and times tables, Daily Race
   calendar + monthly trophies, journey, progress, garage shop, win (podium place), pause + settings (sound,
   voice, read questions aloud, music, voice picker), for grown-ups, daily gift. */
window.UI = (() => {
  const C = window.GAME_CONFIG, P = C.storagePrefix, SZ = C.sizes, JN = C.journey.count;
  const $ = s => document.querySelector(s);
  const wrap = $("#wrap"), sheet = $("#sheet");
  const fresh = () => ({ coins: 0, theme: C.themes[0].id, themes: [C.themes[0].id], daily: { last: "", streak: 0 }, solved: {}, dstreak: { last: "", n: 0, best: 0 }, trophies: [],
    journey: 1, jstars: {}, pstars: {}, stats: {}, wins: 0, firsts: 0, answers: 0, bestStreak: 0, read: true, howSeen: false, game: null });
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
  const starStr = n => "★".repeat(n) + "☆".repeat(3 - n);
  const adsOn = () => C.ads.enabled;
  const M = window.Maths, PR = C.practice;
  const levelOf = sp => M.level(sp);
  const dailyName = k => levelOf({ mode: "daily", key: k }).name;
  const PLACE = ["🥇", "🥈", "🥉"];
  function refresh() {
    document.querySelectorAll("[data-coins]").forEach(e => e.textContent = S.coins);
    $("#b-gift").hidden = !giftReady();
    const t = today(), d = new Date(), done = S.solved[t];
    $("#dc-mon").textContent = MON[d.getMonth()].toUpperCase(); $("#dc-day").textContent = d.getDate();
    $("#dc-sub").textContent = done ? `${dailyName(t)} · ${PLACE[done.place - 1] || ""} ${starStr(done.stars)}` : `Today: ${dailyName(t)} · tap to race`;
    $("#t-daily").classList.toggle("done", !!done);
    $("#dc-streak").textContent = "🔥 " + curStreak();
    $("#t-continue").hidden = true;
  }
  function curStreak() { const y = key(new Date(Date.now() - 864e5)); return S.dstreak.last === today() || S.dstreak.last === y ? S.dstreak.n : 0; }
  function addCoins(n) { S.coins += n; save(); refresh(); }
  function specName(sp) { return sp.mode === "daily" ? "Daily Race" : sp.mode === "journey" ? "Journey " + sp.n : levelOf(sp).name; }

  /* ---------- theme ---------- */
  function applyTheme() {
    const th = C.themes.find(t => t.id === S.theme) || C.themes[0], R = document.documentElement.style;
    Game.setTheme(th.id);
    R.setProperty("--bg", "#eaf6ff"); R.setProperty("--tx", "#2a2440"); R.setProperty("--tx2", "#6f6890");
    R.setProperty("--chip", "#ffffff"); R.setProperty("--sh", "rgba(60,40,30,.16)");
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = "#eaf6ff";
  }

  /* ---------- play screen ---------- */
  Game.on.change = s => {};

  function enter(sp) {
    const L = levelOf(sp);
    $("#p-title").textContent = sp.mode === "daily" ? "Daily Race" : sp.mode === "journey" ? "Journey " + sp.n : "Practice";
    $("#p-sub").textContent = (sp.mode === "daily" ? MON[fromKey(sp.key).getMonth()] + " " + fromKey(sp.key).getDate() + " · " : sp.mode === "journey" ? "Race " + sp.n + " of " + JN + " · " : "") + L.name;
    $("#tip").hidden = true;
    at("play"); requestAnimationFrame(() => Game.resize());
    if (S.wins === 0) setTimeout(() => tip("Answer fast! Every right answer zooms your car forward.", 3800), 3800);
  }
  function play(sp) {
    close(); Game.setRead(S.read); enter(sp); Game.start(sp);
    const st = stat(levelOf(sp).op); st.played++; save();
  }
  function cont() {}
  function playDaily(k) { play({ mode: "daily", key: k }); }
  function playJourney(n) { play({ mode: "journey", n }); }
  function playPractice(id) { play({ mode: "free", id, seed: (Date.now() % 1e9) + Math.floor(Math.random() * 1e5) }); }
  function playClassic() { playPractice(PR[0].id); }
  function home() { save(); close(); Game.pause(false); Voice.stop(); at("title"); refresh(); }
  const stat = d => (S.stats[d] = S.stats[d] || { played: 0, firsts: 0, right: 0, wrong: 0 });

  $("#p-back").onclick = () => { Sound.play("tap"); home(); };

  /* ---------- win ---------- */
  Game.on.win = r => {
    $("#tip").hidden = true;
    const sp = r.spec, L = levelOf(sp), st = stat(L.op), stars = r.stars;
    st.right += r.answered; st.wrong += r.mistakes; if (r.place === 1) { st.firsts++; S.firsts++; }
    S.answers += r.answered; S.bestStreak = Math.max(S.bestStreak, r.best);
    const pk = sp.mode === "free" ? sp.id : null; if (pk) S.pstars[pk] = Math.max(S.pstars[pk] || 0, stars);
    let reward = (SZ[L.op] || { coins: 10 }).coins + [10, 5, 0][r.place - 1] + (stars === 3 ? 5 : 0), extra = "";
    if (sp.mode === "daily") {
      reward += C.dailyBonus;
      const old = S.solved[sp.key]; if (!old || old.stars < stars || old.place > r.place) S.solved[sp.key] = { time: r.time, stars, place: Math.min(r.place, old ? old.place : 9) };
      if (sp.key === today()) { const y = key(new Date(Date.now() - 864e5)); if (S.dstreak.last !== today()) { S.dstreak.n = S.dstreak.last === y ? S.dstreak.n + 1 : 1; S.dstreak.last = today(); S.dstreak.best = Math.max(S.dstreak.best, S.dstreak.n); } }
      const mk = sp.key.slice(0, 7), dt = fromKey(sp.key), days = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
      let all = true; for (let i = 1; i <= days; i++) if (!S.solved[mk + "-" + String(i).padStart(2, "0")]) { all = false; break; }
      if (all && !S.trophies.includes(mk)) { S.trophies.push(mk); reward += C.monthTrophy; extra = `<p class="best">🏆 ${MON[dt.getMonth()]} trophy! +${C.monthTrophy}</p>`; }
    }
    if (sp.mode === "journey") { S.jstars[sp.n] = Math.max(S.jstars[sp.n] || 0, stars); if (sp.n >= S.journey) S.journey = Math.min(JN + 1, sp.n + 1); }
    S.coins += reward; S.wins++; save(); refresh();
    let doubled = false;
    const nextLbl = sp.mode === "journey" ? (sp.n < JN ? "Next race" : "Journey") : sp.mode === "daily" ? "Practice" : "Race again";
    const msg = r.place === 1 ? (r.mistakes === 0 ? "A perfect race!" : r.mistakes <= 2 ? "You won!" : "You won! Fewer mistakes for 3 stars.") : r.place === 2 ? "So close! Answer a bit faster to win." : "You finished! Keep practising to catch them.";
    open(`<div class="banner">${["WINNER!", "2ND PLACE!", "3RD PLACE!"][r.place - 1]}</div>
      <div class="place-badge">${PLACE[r.place - 1]}</div>
      <div class="stars"><i class="${stars >= 1 ? "on" : ""}">★</i><i class="${stars >= 2 ? "on" : ""}">★</i><i class="${stars >= 3 ? "on" : ""}">★</i></div>
      <p class="sub">${esc(msg)}</p>
      <div class="res-row"><div>${fmt(r.time)}<small>Time</small></div><div>${r.mistakes}<small>Mistakes</small></div><div>🔥 ${r.best}<small>Best streak</small></div></div>
      ${extra}${sp.mode === "daily" && sp.key === today() ? `<p class="sub">🔥 ${S.dstreak.n} day streak</p>` : ""}
      <div class="reward"><i class="coin"></i><span id="w-c">+${reward}</span></div>
      <div class="stack">${adsOn() ? `<button class="btn blue" id="w-dbl">Collect ×2 <span class="ad">AD</span></button>` : ""}
      <div class="row2"><button class="btn white" id="w-home">Home</button><button class="btn green" id="w-next">${nextLbl}</button></div></div>`, false);
    if (adsOn()) $("#w-dbl").onclick = async () => { if (doubled) return; const b = $("#w-dbl"); b.disabled = true; if (await Ads.showRewarded()) { doubled = true; addCoins(reward); $("#w-c").textContent = "+" + reward * 2; Sound.play("coin"); } else b.disabled = false; };
    const after = async fn => { Sound.play("tap"); close(); if (adsOn() && C.ads.interstitialEvery > 0 && S.wins % C.ads.interstitialEvery === 0) await Ads.showInterstitial(); fn(); };
    $("#w-home").onclick = () => after(home);
    $("#w-next").onclick = () => after(() => sp.mode === "journey" ? (sp.n < JN ? playJourney(sp.n + 1) : (home(), journey())) : sp.mode === "daily" ? (home(), newGame()) : (sp.id.startsWith("t") ? playTable(+sp.id.slice(1)) : playPractice(sp.id)));
  };

  /* ---------- pause / settings ---------- */
  const tg = (id, on, label) => `<button class="tg ${on ? "on" : ""}" id="${id}">${label}<i></i></button>`;
  const toggles = () => `<div class="toggles">${tg("tg-sfx", Sound.sfx, "Sound effects")}${tg("tg-voice", Sound.voice, "Voice")}${tg("tg-read", S.read, "Read questions aloud")}${tg("tg-mus", Sound.music, "Music")}</div>`;
  function bindToggles() {
    $("#tg-sfx").onclick = e => { Sound.setSfx(!Sound.sfx); e.currentTarget.classList.toggle("on", Sound.sfx); Sound.play("tap"); };
    $("#tg-voice").onclick = e => { Sound.setVoice(!Sound.voice); e.currentTarget.classList.toggle("on", Sound.voice); if (Sound.voice) Sound.say(["Hello! This is how I sound."]); };
    $("#tg-read").onclick = e => { S.read = !S.read; save(); Game.setRead(S.read); e.currentTarget.classList.toggle("on", S.read); Sound.play("tap"); };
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
    const list = Voice.list(), cur = Voice.pick(), sample = "Seven plus five? You won the race!";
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

  /* ---------- practice: pick a race, or one times table ---------- */
  function newGame() {
    Sound.play("tap");
    const rows = PR.filter(p => !p.hidden).map(p => `<button data-p="${p.id}"><i style="background:${SZ[p.op].color}">${SZ[p.op].name}</i>${esc(p.name)}<small>${S.pstars[p.id] ? "★".repeat(S.pstars[p.id]) : ""}</small></button>`).join("");
    const tabs = C.tables.map(t => `<button data-t="${t}">×${t}</button>`).join("");
    open(`<h2>Practice</h2><p class="sub">Pick a race</p><div class="plist">${rows}</div><p class="h3">One times table</p><div class="tables">${tabs}</div>`);
    sheet.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { Sound.unlock(); Sound.play("tap"); playPractice(b.dataset.p); });
    sheet.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { Sound.unlock(); Sound.play("tap"); playTable(+b.dataset.t); });
  }
  function playTable(t) {
    const id = "t" + t; if (!PR.find(p => p.id === id)) PR.push({ id, name: "× " + t + " table", op: "mul", tables: [t], pace: 6.5, n: 4, hidden: true });
    playPractice(id);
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
    open(`<h2>Daily Race</h2><p class="sub">🔥 ${curStreak()} day streak · best ${S.dstreak.best}</p>
      <div class="cal-head"><button id="c-prev" ${calM <= minM ? "disabled" : ""}>‹</button><b>${MON[mo]} ${y}</b><button id="c-next" ${isNow ? "disabled" : ""}>›</button></div>
      <div class="cal">${h}</div>
      <div class="trophy-row"><span class="tro ${tro ? "got" : ""}">🏆</span><span class="prog"><i style="width:${done / days * 100}%"></i></span><span>${done}/${days}</span></div>
      <p class="sub" style="margin-top:8px">A new race every day. Missed one? Tap the day to race it. Race every day of a month to win its trophy (+${C.monthTrophy} coins).</p>`);
    $("#c-prev").onclick = () => calendar(new Date(y, mo - 1, 1));
    $("#c-next").onclick = () => calendar(new Date(y, mo + 1, 1));
    sheet.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const k = b.dataset.k, sv = S.solved[k];
      Sound.play("tap"); if (sv) toast(`Done ${starStr(sv.stars)}. Race it again!`); playDaily(k);
    });
  }

  /* ---------- journey ---------- */
  function journey() {
    Sound.play("tap");
    let h = "";
    for (let i = 1; i <= JN; i++) {
      const done = i < S.journey, cur = i === S.journey, lock = i > S.journey;
      const L = M.journeyLevel(i), first = C.journey.bands.some(b => b.from === i);
      if (first) h += `<p class="h3 jband" style="grid-column:1/-1;color:${SZ[L.op].color}">${esc(L.name)}</p>`;
      h += `<button class="lv ${done ? "done" : cur ? "cur" : "lock"}" data-n="${i}" ${lock ? "disabled" : ""}><span class="band" style="background:${SZ[L.op].color}"></span>${lock ? "🔒" : i}${done ? `<small class="lvs">${"★".repeat(S.jstars[i] || 0)}</small>` : ""}</button>`;
    }
    open(`<h2>Journey</h2><p class="sub">Adding to dividing · ${Math.min(S.journey - 1, JN)} of ${JN} raced · ${Object.values(S.jstars).reduce((a, b) => a + b, 0)} ★</p><div class="grid jr">${h}</div>`);
    sheet.querySelectorAll(".lv:not(.lock)").forEach(b => b.onclick = () => { Sound.play("tap"); playJourney(+b.dataset.n); });
    const c = sheet.querySelector(".lv.cur"); if (c) c.scrollIntoView({ block: "center" });
  }

  /* ---------- progress ---------- */
  function stats() {
    Sound.play("tap");
    const rows = Object.entries(SZ).map(([id, d]) => { const s = S.stats[id] || { played: 0, firsts: 0, right: 0, wrong: 0 }, acc = s.right + s.wrong ? Math.round(s.right / (s.right + s.wrong) * 100) + "%" : "–"; return `<div class="st-row"><b style="color:${d.color}">${d.name}</b><span>${s.played}</span><span>${s.firsts}</span><span>${acc}</span></div>`; }).join("");
    open(`<h2>Progress</h2><div class="stats"><div class="st-row h"><span></span><span>Races</span><span>🥇</span><span>Right</span></div>${rows}</div>
      <div class="res-row" style="margin-top:12px"><div>${Object.keys(S.solved).length}<small>Daily Races</small></div><div>${curStreak()}<small>Streak</small></div><div>${S.trophies.length}<small>Trophies</small></div></div>
      <div class="res-row"><div>✅ ${S.answers}<small>Right answers</small></div><div>🔥 ${S.bestStreak}<small>Best streak</small></div><div>🥇 ${S.firsts}<small>Wins</small></div></div>`);
  }

  /* ---------- garage ---------- */
  function shop() {
    Sound.play("tap");
    open(`<h2>Garage</h2><p class="sub">Pick what you race in.</p><div class="items">${C.themes.map(th => { const own = S.themes.includes(th.id), on = S.theme === th.id;
      return `<button class="item ${on ? "on" : ""}" data-s="${th.id}"><canvas class="sw" data-k="${th.id}" width="240" height="160" style="width:100%;height:80px;background:linear-gradient(#bfe6ff 0 60%, #6b7080 60%);border-radius:12px"></canvas>${th.name}${on ? "<small>In use</small>" : own ? "<small>Owned</small>" : coin(th.price)}</button>`; }).join("")}</div>`);
    sheet.querySelectorAll("canvas[data-k]").forEach(cn => { const th = C.themes.find(t => t.id === cn.dataset.k), c2 = cn.getContext("2d"); Game.thumb(c2, th.kind, 120, 138, 150, th.color); });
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

  /* ---------- for grown-ups ---------- */
  function how() {
    Sound.play("tap");
    open(`<h2>For grown-ups</h2><div class="how">
      <div><b>1</b>Each race is ten sums. A right answer moves your child's car one step; three right in a row fires a turbo. Two rival cars drive at a steady pace.</div>
      <div><b>2</b>A wrong answer is greyed out and the car stalls for a moment, but the question stays until it's answered. Nobody gets stuck or loses: every race ends at the finish line.</div>
      <div><b>3</b>Stars: 3 for winning with at most two mistakes, 2 for winning or coming second, 1 for finishing.</div>
      <div><b>4</b>The Journey goes from adding to 5 up to dividing, getting a little faster as it goes. Practice any skill or a single times table. The Daily Race is new every day.</div>
      <div><b>5</b>Early races read the questions aloud. Switch reading, voice, sound and music in ⚙️.</div>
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
  return { play, playDaily, playJourney, playClassic, playPractice, playTable, cont, home, newGame, calendar, journey, stats, shop, gift, how, pause, close, toast, state: S, save, refresh };
})();
