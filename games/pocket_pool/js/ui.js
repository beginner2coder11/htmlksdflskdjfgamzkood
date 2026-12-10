/* POCKET POOL — title (Daily card, continue, new game), play screen (shots, balls, power bar, hint, aim nudges, undo),
   sheets: size picker, daily calendar + monthly trophies, journey, stats, tables shop, win, out of shots (+2 shots),
   pause + settings, how to play, daily gift. */
window.UI = (() => {
  const C = window.GAME_CONFIG, P = C.storagePrefix, SZ = C.sizes, JN = C.journey.count;
  const $ = s => document.querySelector(s);
  const wrap = $("#wrap"), sheet = $("#sheet");
  const fresh = () => ({ coins: 0, theme: C.themes[0].id, themes: [C.themes[0].id], daily: { last: "", streak: 0 }, solved: {}, dstreak: { last: "", n: 0, best: 0 }, trophies: [],
    journey: 1, jstars: {}, stats: {}, wins: 0, potted: 0, recent: [], howSeen: false, game: null });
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
  const szName = id => SZ[id].name + " " + SZ[id].label;
  function refresh() {
    document.querySelectorAll("[data-coins]").forEach(e => e.textContent = S.coins);
    $("#b-gift").hidden = !giftReady();
    const t = today(), d = new Date(), done = S.solved[t];
    $("#dc-mon").textContent = MON[d.getMonth()].toUpperCase(); $("#dc-day").textContent = d.getDate();
    $("#dc-sub").textContent = done ? `Cleared in ${done.shots} shot${done.shots === 1 ? "" : "s"} ✓` : `${szName(dailySize(t))} · tap to play`;
    $("#t-daily").classList.toggle("done", !!done);
    $("#dc-streak").textContent = "🔥 " + curStreak();
    const g = S.game; $("#t-continue").hidden = !g;
    if (g) $("#t-cont-sub").textContent = `${specName(g.spec)} · ${g.live.filter((v, i) => i && v).length} balls left`;
  }
  function curStreak() { const y = key(new Date(Date.now() - 864e5)); return S.dstreak.last === today() || S.dstreak.last === y ? S.dstreak.n : 0; }
  function addCoins(n) { S.coins += n; save(); refresh(); }
  function specName(sp) { return sp.mode === "daily" ? "Daily " + MON[fromKey(sp.key).getMonth()] + " " + fromKey(sp.key).getDate() : sp.mode === "journey" ? "Journey " + sp.n : szName(sp.size); }

  /* ---------- theme ---------- */
  function applyTheme() {
    const th = C.themes.find(t => t.id === S.theme) || C.themes[0], R = document.documentElement.style;
    Game.setTheme(th.id);
    R.setProperty("--bg", th.bg); R.setProperty("--felt", th.bg); R.setProperty("--felt2", th.bg); R.setProperty("--tx", "#ffffff"); R.setProperty("--tx2", "rgba(255,255,255,.8)");
    R.setProperty("--chip", "#ffffff"); R.setProperty("--sh", "rgba(0,0,0,.3)");
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = th.bg;
  }

  /* ---------- play screen ---------- */
  const BALLC = ["#fff", "#f6c40f", "#1f5fd1", "#e0312b", "#6a2bb5", "#f07c13", "#13914a", "#8a1c22", "#1b1b1b", "#f6c40f"];
  const chip = (id, cls = "") => `<i class="${cls}" style="background:${id === 9 ? "linear-gradient(#fbfbf5 22%,#f6c40f 22% 78%,#fbfbf5 78%)" : BALLC[id]}"><b>${id}</b></i>`;
  Game.on.change = s => {
    $("#sb-shots").textContent = s.shotsLeft;
    $("#sb-par").textContent = `shot${s.shotsLeft === 1 ? "" : "s"} left · par ${s.par}`;
    $("#sb-need").textContent = s.left === 0 ? "Cleared!" : s.next ? `Hit the ${s.next} first` : `${s.left} ball${s.left === 1 ? "" : "s"} to go`;
    $("#sb-need").style.color = s.shotsLeft <= 1 && s.left ? "#ff6b7d" : "";
    $("#sb-balls").innerHTML = s.balls.map(b => chip(b.id, !b.on ? "gone" : b.id === s.next ? "next" : "")).join("");
    const hb = $("#t-hint-b"); hb.textContent = s.hintsLeft > 0 ? s.hintsLeft : "AD"; hb.classList.toggle("ad", s.hintsLeft <= 0);
    const ub = $("#t-undo-b"); ub.textContent = s.undosLeft > 0 ? s.undosLeft : "AD"; ub.classList.toggle("ad", s.undosLeft <= 0);
    $("#t-undo").disabled = !s.canUndo;
    $("#power").classList.toggle("off", s.phase !== "aim");
    if (s.phase !== "aim") { $("#pw-fill").style.width = "0"; }
    saveSoon();
  };
  let saveT = 0;
  function saveSoon() { clearTimeout(saveT); saveT = setTimeout(() => { const g = Game.state; if (g && !g.done && Game.phase === "aim" && document.body.dataset.at === "play") { S.game = Game.snapshot(); save(); } }, 400); }
  setInterval(saveSoon, 5000);
  // the power bar: press, drag right, let go to shoot (drag back to the start to cancel)
  (() => {
    const bar = $("#power"), fill = $("#pw-fill"); let x0 = null;
    const set = e => { const r = bar.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - x0) / (r.width * 0.85))); Game.setPower(p); fill.style.width = p * 100 + "%"; $("#pw-text").textContent = p < 0.02 ? "Drag → for power" : Math.round(p * 100) + "%"; };
    bar.addEventListener("pointerdown", e => { Sound.unlock(); if (Game.phase !== "aim" || !Game.state || Game.state.done) return; e.preventDefault(); bar.setPointerCapture(e.pointerId); x0 = Math.min(e.clientX, bar.getBoundingClientRect().left + 30); set(e); });
    bar.addEventListener("pointermove", e => { if (x0 !== null) set(e); });
    const up = e => { if (x0 === null) return; x0 = null; fill.style.width = "0"; $("#pw-text").textContent = "Drag here → for power, let go to shoot"; $("#pw-mark").hidden = true; if (!Game.shoot()) Game.setPower(0); };
    bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", () => { x0 = null; fill.style.width = "0"; Game.setPower(0); });
    setInterval(() => { if (x0 === null && Game.power > 0) fill.style.width = Game.power * 100 + "%"; }, 50);
  })();
  // hold-to-repeat fine aim
  for (const [id, d] of [["#t-left", -1], ["#t-right", 1]]) {
    let iv = 0, n = 0; const b = $(id);
    const go = () => { Game.nudge(d * (n++ > 12 ? 0.012 : 0.0025) * (Game.upright ? 1 : 1)); };
    b.addEventListener("pointerdown", e => { e.preventDefault(); Sound.unlock(); n = 0; go(); clearInterval(iv); iv = setInterval(go, 60); });
    const stop = () => clearInterval(iv); b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
  }

  function enter(sp) {
    $("#p-title").textContent = sp.mode === "daily" ? "Daily Table" : sp.mode === "journey" ? "Journey " + sp.n : SZ[sp.size].name + " table";
    $("#p-sub").textContent = sp.mode === "daily" ? MON[fromKey(sp.key).getMonth()] + " " + fromKey(sp.key).getDate() + ", " + fromKey(sp.key).getFullYear() : sp.mode === "journey" ? "Level " + sp.n + " of " + JN : SZ[sp.size].label;
    $("#tip").hidden = true; $("#pw-mark").hidden = true;
    at("play"); requestAnimationFrame(() => Game.resize());
  }
  function intro() { const g = Game.state; if (!g) return; tip(S.wins === 0 ? "Drag on the table to aim. Pull the power bar to shoot." : `Clear the table in ${g.limit} shots. Par is ${g.par}.`, 2800); }
  function play(sp) {
    close(); enter(sp); Game.start(sp);
    const st = stat(sp.size); st.played++; S.game = Game.snapshot(); save();
    if (!S.howSeen) { S.howSeen = true; save(); setTimeout(how, 300); } else setTimeout(intro, 300);
  }
  function cont() { const g = S.game; if (!g) return; close(); enter(g.spec); Game.resume(g); }
  function playDaily(k) { play({ mode: "daily", key: k, size: dailySize(k) }); }
  function playJourney(n) { play({ mode: "journey", n, size: journeySize(n) }); }
  // a new table: a random layout from the list, skipping ones played lately
  function playClassic(size) {
    const n = window.RACKS[size].length, seen = new Set(S.recent.filter(x => x[0] === size[0]).map(x => +x.slice(1)));
    let i = Math.floor(Math.random() * n); for (let t = 0; t < 30 && seen.has(i); t++) i = Math.floor(Math.random() * n);
    S.recent.push(size[0] + i); if (S.recent.length > 150) S.recent.shift();
    play({ mode: "classic", size, rack: i });
  }
  function home() { if (Game.state && !Game.state.done && document.body.dataset.at === "play" && Game.phase === "aim") S.game = Game.snapshot(); save(); close(); Game.pause(false); at("title"); refresh(); }
  const stat = d => (S.stats[d] = S.stats[d] || { played: 0, won: 0, best: 0, pars: 0 });

  // tools
  $("#t-hint").onclick = async () => {
    Sound.unlock();
    let r = Game.hint(); if (!r) return;
    if (r.empty) { const b = $("#t-hint"); b.disabled = true; Game.pause(true); const ok = await Ads.showRewarded(); Game.pause(false); b.disabled = false; if (!ok) return; Game.addHints(1); r = Game.hint(); }
    if (!r || r.none) return;
    const mk = $("#pw-mark"); mk.style.left = (r.power * 85) + "%"; mk.hidden = false;
    tip(r.sure ? "Aim set! Pull the power bar to the white mark." : "No easy pot here. Play it safe: aim set, use a soft shot.", 2600);
  };
  $("#t-undo").onclick = async () => {
    Sound.unlock();
    let r = Game.undo();
    if (r.empty) { const b = $("#t-undo"); b.disabled = true; Game.pause(true); const ok = await Ads.showRewarded(); Game.pause(false); b.disabled = false; if (!ok) return; Game.addUndos(1); r = Game.undo(); }
  };
  $("#p-back").onclick = () => { Sound.play("tap"); home(); };
  Game.on.note = m => tip(m, 1800);

  /* ---------- out of shots ---------- */
  Game.on.lose = r => {
    $("#tip").hidden = true; S.game = null; save(); refresh();
    const sp = r.spec;
    open(`<div class="banner lose">OUT OF SHOTS!</div>
      <p class="sub">${r.left} ball${r.left === 1 ? "" : "s"} left on the table. Every table can be cleared in ${r.par} shots!</p>
      <div class="stack">${r.adShots ? "" : `<button class="btn blue" id="l-more">+${C.extraShots} shots <span class="ad">AD</span></button>`}
      <div class="row2"><button class="btn white" id="l-home">Home</button><button class="btn green" id="l-re">Try again</button></div></div>`, false);
    if (!r.adShots) $("#l-more").onclick = async () => { const b = $("#l-more"); b.disabled = true; if (await Ads.showRewarded()) { close(); Game.addShots(C.extraShots); tip(`+${C.extraShots} shots. Finish it!`, 2000); } else b.disabled = false; };
    $("#l-home").onclick = () => { Sound.play("tap"); home(); };
    $("#l-re").onclick = () => { Sound.play("tap"); play(sp); };
  };

  /* ---------- win ---------- */
  Game.on.win = r => {
    $("#tip").hidden = true;
    const sp = r.spec, d = SZ[sp.size], st = stat(sp.size);
    st.won++; S.potted += r.total; if (r.used <= r.par) st.pars++;
    if (!st.best || r.used < st.best) { st.best = r.used; r.best = true; }
    const slack = SZ[sp.size].slack, stars = r.adShots ? 1 : r.used <= r.par && r.hints === 0 ? 3 : r.used <= r.par ? 2 : r.used <= r.par + Math.ceil(slack / 2) ? 2 : 1;
    let reward = d.coins + Math.max(0, r.shotsLeft) * 5, extra = "";
    if (sp.mode === "daily") {
      reward += C.dailyBonus;
      if (!S.solved[sp.key]) S.solved[sp.key] = { shots: r.used, stars };
      if (sp.key === today()) { const y = key(new Date(Date.now() - 864e5)); if (S.dstreak.last !== today()) { S.dstreak.n = S.dstreak.last === y ? S.dstreak.n + 1 : 1; S.dstreak.last = today(); S.dstreak.best = Math.max(S.dstreak.best, S.dstreak.n); } }
      const mk = sp.key.slice(0, 7), dt = fromKey(sp.key), days = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
      let all = true; for (let i = 1; i <= days; i++) if (!S.solved[mk + "-" + String(i).padStart(2, "0")]) { all = false; break; }
      if (all && !S.trophies.includes(mk)) { S.trophies.push(mk); reward += C.monthTrophy; extra = `<p class="best">🏆 ${MON[dt.getMonth()]} trophy! +${C.monthTrophy}</p>`; }
    }
    if (sp.mode === "journey") { S.jstars[sp.n] = Math.max(S.jstars[sp.n] || 0, stars); if (sp.n >= S.journey) S.journey = Math.min(JN + 1, sp.n + 1); }
    S.coins += reward; S.wins++; S.game = null; save(); refresh();
    let doubled = false;
    const nextLbl = sp.mode === "journey" ? (sp.n < JN ? "Level " + (sp.n + 1) : "Journey") : sp.mode === "daily" ? "Calendar" : "Play again";
    open(`<div class="banner">${sp.mode === "daily" ? "DAILY CLEARED!" : r.used <= r.par ? "PAR OR BETTER!" : "TABLE CLEARED!"}</div>
      <div class="stars"><i class="${stars >= 1 ? "on" : ""}">★</i><i class="${stars >= 2 ? "on" : ""}">★</i><i class="${stars >= 3 ? "on" : ""}">★</i></div>
      <div class="res-row"><div>${r.used}<small>${r.used <= r.par ? "Shots · par " + r.par + " ✓" : "Shots · par " + r.par}</small></div><div>${r.fouls}<small>Fouls</small></div><div>${fmt(r.time)}<small>Time</small></div></div>
      ${extra}${sp.mode === "daily" && sp.key === today() ? `<p class="sub">🔥 ${S.dstreak.n} day streak</p>` : ""}
      <div class="reward"><i class="coin"></i><span id="w-c">+${reward}</span></div>
      <div class="stack"><button class="btn blue" id="w-dbl">Collect ×2 <span class="ad">AD</span></button>
      <div class="row2"><button class="btn white" id="w-home">Home</button><button class="btn green" id="w-next">${nextLbl}</button></div></div>`, false);
    $("#w-dbl").onclick = async () => { if (doubled) return; const b = $("#w-dbl"); b.disabled = true; if (await Ads.showRewarded()) { doubled = true; addCoins(reward); $("#w-c").textContent = "+" + reward * 2; Sound.play("coin"); } else b.disabled = false; };
    const after = async fn => { Sound.play("tap"); close(); if (C.ads.interstitialEvery > 0 && S.wins % C.ads.interstitialEvery === 0) await Ads.showInterstitial(); fn(); };
    $("#w-home").onclick = () => after(home);
    $("#w-next").onclick = () => after(() => sp.mode === "journey" ? (sp.n < JN ? playJourney(sp.n + 1) : (home(), journey())) : sp.mode === "daily" ? (home(), calendar()) : playClassic(sp.size));
  };

  /* ---------- pause / settings ---------- */
  const tg = (id, on, label) => `<button class="tg ${on ? "on" : ""}" id="${id}">${label}<i></i></button>`;
  const toggles = () => `<div class="toggles">${tg("tg-sfx", Sound.sfx, "Sound effects")}${tg("tg-mus", Sound.music, "Music")}</div>`;
  function bindToggles() {
    $("#tg-sfx").onclick = e => { Sound.setSfx(!Sound.sfx); e.currentTarget.classList.toggle("on", Sound.sfx); Sound.play("tap"); };
    $("#tg-mus").onclick = e => { Sound.setMusic(!Sound.music); e.currentTarget.classList.toggle("on", Sound.music); };
  }
  function pause() {
    if (document.body.dataset.at !== "play" || !Game.state || Game.state.done) return;
    Game.pause(true); Sound.play("tap");
    open(`<h2>Paused</h2><p class="sub">${Game.state.shotsLeft} shots left · ${specName(Game.state.spec)}</p>${toggles()}<div class="stack"><button class="btn green" id="p-go">Resume</button><div class="row2"><button class="btn white" id="p-re">Restart</button><button class="btn white" id="p-home">Home</button></div></div>`, false);
    bindToggles();
    $("#p-go").onclick = () => { Sound.play("tap"); close(); };
    $("#p-re").onclick = () => { Sound.play("tap"); const sp = Game.state.spec; S.game = null; Game.pause(false); play(sp); };
    $("#p-home").onclick = () => { Sound.play("tap"); Game.pause(false); home(); };
  }
  $("#p-pause").onclick = pause;
  $("#t-set").onclick = () => { Sound.unlock(); Sound.play("tap"); open(`<h2>Settings</h2>${toggles()}<div class="stack"><button class="btn white" id="s-how">How to play</button></div>`); bindToggles(); $("#s-how").onclick = how; };
  addEventListener("keydown", e => { if (e.key === "Escape" && wrap.hidden) pause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && document.body.dataset.at === "play" && wrap.hidden) pause(); if (document.hidden) saveSoon(); });

  /* ---------- new game: size ---------- */
  function newGame() {
    Sound.play("tap");
    open(`<h2>New Table</h2><p class="sub">Pick a size</p><div class="diffs">${Object.entries(SZ).map(([id, d]) => { const st = S.stats[id]; return `<button class="diff" data-d="${id}"><span><i style="background:${d.color}"></i>${d.name} <small>${d.label}</small></span><small>${st && st.won ? st.won + " won" : coin(d.coins)}</small></button>`; }).join("")}</div>`);
    sheet.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { Sound.play("tap"); S.game = null; playClassic(b.dataset.d); });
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
    open(`<h2>Daily Table</h2><p class="sub">🔥 ${curStreak()} day streak · best ${S.dstreak.best}</p>
      <div class="cal-head"><button id="c-prev" ${calM <= minM ? "disabled" : ""}>‹</button><b>${MON[mo]} ${y}</b><button id="c-next" ${isNow ? "disabled" : ""}>›</button></div>
      <div class="cal">${h}</div>
      <div class="trophy-row"><span class="tro ${tro ? "got" : ""}">🏆</span><span class="prog"><i style="width:${done / days * 100}%"></i></span><span>${done}/${days}</span></div>
      <p class="sub" style="margin-top:8px">Past days stay playable. Win every day of a month to win its trophy (+${C.monthTrophy} coins).</p>`);
    $("#c-prev").onclick = () => calendar(new Date(y, mo - 1, 1));
    $("#c-next").onclick = () => calendar(new Date(y, mo + 1, 1));
    sheet.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const k = b.dataset.k, sv = S.solved[k];
      if (S.game && S.game.spec.mode === "daily" && S.game.spec.key === k) return cont();
      Sound.play("tap"); if (sv) toast(`Cleared in ${sv.shots}. Playing it again!`); playDaily(k);
    });
  }

  /* ---------- journey ---------- */
  function journey() {
    Sound.play("tap");
    let h = "";
    for (let i = 1; i <= JN; i++) {
      const done = i < S.journey, cur = i === S.journey, lock = i > S.journey;
      h += `<button class="lv ${done ? "done" : cur ? "cur" : "lock"}" data-n="${i}" ${lock ? "disabled" : ""}><span class="band" style="background:${SZ[journeySize(i)].color}"></span>${lock ? "🔒" : i}${done ? `<small class="lvs">${"★".repeat(S.jstars[i] || 0)}</small>` : ""}</button>`;
    }
    open(`<h2>Journey</h2><p class="sub">${Math.min(S.journey - 1, JN)} of ${JN} won · ${Object.values(S.jstars).reduce((a, b) => a + b, 0)} ★</p><div class="grid jr">${h}</div>`);
    sheet.querySelectorAll(".lv:not(.lock)").forEach(b => b.onclick = () => { Sound.play("tap"); const n = +b.dataset.n; if (S.game && S.game.spec.mode === "journey" && S.game.spec.n === n) return cont(); playJourney(n); });
    const c = sheet.querySelector(".lv.cur"); if (c) c.scrollIntoView({ block: "center" });
  }

  /* ---------- stats ---------- */
  function stats() {
    Sound.play("tap");
    const rows = Object.entries(SZ).map(([id, d]) => { const s = S.stats[id] || { played: 0, won: 0, best: 0, pars: 0 }; return `<div class="st-row"><b style="color:${d.color}">${d.name}</b><span>${s.won}/${s.played}</span><span>${s.pars}</span><span>${s.best || "–"}</span></div>`; }).join("");
    open(`<h2>Statistics</h2><div class="stats"><div class="st-row h"><span></span><span>Cleared</span><span>At par</span><span>Fewest</span></div>${rows}</div>
      <div class="res-row" style="margin-top:12px"><div>${Object.keys(S.solved).length}<small>Dailies</small></div><div>${curStreak()}<small>Streak</small></div><div>${S.trophies.length}<small>Trophies</small></div></div>
      <div class="res-row" style="grid-template-columns:1fr 1fr"><div>🎱 ${S.potted}<small>Balls potted</small></div><div>${S.wins}<small>Tables cleared</small></div></div>`);
  }

  /* ---------- themes shop ---------- */
  const mini = th => `<div class="mini-table" style="background:${th.felt};border-color:${th.rail}"></div>`;
  function shop() {
    Sound.play("tap");
    open(`<h2>Tables</h2><p class="sub">Cloth, rails and the room.</p><div class="items">${C.themes.map(th => { const own = S.themes.includes(th.id), on = S.theme === th.id;
      return `<button class="item ${on ? "on" : ""}" data-s="${th.id}"><div class="sw" style="background:${th.bg};display:grid;place-items:center;height:96px">${mini(th)}</div>${th.name}${on ? "<small>In use</small>" : own ? "<small>Owned</small>" : coin(th.price)}</button>`; }).join("")}</div>`);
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
      <div class="stack">${giftReady() ? `<button class="btn green" id="g-get">Collect ${C.daily[streak]}</button><button class="btn blue" id="g-x2">Collect ×2 <span class="ad">AD</span></button>` : `<p class="sub">Next gift tomorrow!</p>`}</div>`);
    const claim = mult => { const n = C.daily[streak] * mult; S.daily = { last: today(), streak: streak + 1 }; addCoins(n); Sound.play("coin"); toast(`+${n} coins`); close(); };
    if (giftReady()) { $("#g-get").onclick = () => claim(1); $("#g-x2").onclick = async () => { const b = $("#g-x2"); b.disabled = true; if (await Ads.showRewarded()) claim(2); else b.disabled = false; }; }
  }

  /* ---------- how to play ---------- */
  function how() {
    Sound.play("tap");
    open(`<h2>How to play</h2><div class="how">
      <div><b>1</b>Pot every ball before your shots run out. Every table can be cleared in its par.</div>
      <div><b>2</b>Drag on the table to aim (↺ ↻ fine-tune it). Pull the power bar to the right and let go to shoot.</div>
      <div><b>3</b>Potting the cue ball costs a shot. On Hard you must hit the lowest number first, or it's a foul.</div>
      <div><b>4</b>💡 Hint sets up a good shot; ↩️ takes a shot back. Clear it in par without hints for ★★★!</div>
    </div><div class="stack"><button class="btn green" data-close id="h-go">Let's play</button></div>`);
    $("#h-go").addEventListener("click", () => { if (document.body.dataset.at === "play") setTimeout(intro, 200); });
  }

  /* ---------- title ---------- */
  $("#tagline").textContent = C.tagline;
  $("#t-daily").onclick = () => { Sound.unlock(); const t = today(); if (S.game && S.game.spec.mode === "daily" && S.game.spec.key === t) return cont(); if (S.solved[t]) return calendar(); playDaily(t); };
  $("#t-continue").onclick = () => { Sound.unlock(); Sound.play("tap"); cont(); };
  $("#t-new").onclick = () => { Sound.unlock(); newGame(); };
  $("#t-journey").onclick = () => { Sound.unlock(); journey(); };
  $("#t-cal").onclick = () => { Sound.unlock(); calendar(); };
  $("#t-shop").onclick = () => { Sound.unlock(); shop(); };
  $("#t-stats").onclick = () => { Sound.unlock(); stats(); };
  $("#t-gift").onclick = gift;
  wrap.addEventListener("pointerdown", e => { if (e.target === wrap && sheet.querySelector("[data-close]")) close(); });

  applyTheme(); at("title"); refresh();
  return { play, playDaily, playJourney, playClassic, cont, home, newGame, calendar, journey, stats, shop, gift, how, pause, close, toast, state: S, save, refresh };
})();
