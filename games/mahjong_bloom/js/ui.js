/* MAHJONG BLOOM — title, HUD (tiles left, matches open, clock), boosters, win (stars) / no-matches sheets,
   level grid, daily puzzle, shop, daily gift */
window.UI = (() => {
  const C = window.GAME_CONFIG, P = C.storagePrefix, N = C.levels.count, KEYS = ["hint", "shuffle", "undo"];
  const $ = s => document.querySelector(s);
  const wrap = $("#wrap"), sheet = $("#sheet");
  const fresh = () => ({ level: 1, coins: 0, stars: {}, boost: { hint: C.boosters.hint.start, shuffle: C.boosters.shuffle.start, undo: C.boosters.undo.start }, style: C.tileStyles[0].id, styles: [C.tileStyles[0].id], daily: { last: "", streak: 0 }, puzzle: { last: "", count: 0 }, wins: 0, howSeen: false });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(P + "save") || "{}"); S = Object.assign(fresh(), s); S.boost = Object.assign(fresh().boost, s.boost || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(P + "save", JSON.stringify(S)); } catch (e) {} };
  let cur = 1, daily = null;

  /* ---------- helpers ---------- */
  const at = s => { document.body.dataset.at = s; };
  function open(html, x = true) { sheet.innerHTML = (x ? `<button class="x" data-close aria-label="Close">✕</button>` : "") + html; wrap.hidden = false; sheet.querySelectorAll("[data-close]").forEach(b => b.onclick = () => { Sound.play("tap"); close(); }); }
  function close() { wrap.hidden = true; sheet.innerHTML = ""; if (document.body.dataset.at === "play" && Game.mode === "paused") Game.pause(false); }
  let toastT = 0;
  function toast(s) { const t = $("#toast"); t.textContent = s; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1700); }
  const coin = n => `<span class="price"><i class="coin"></i>${n}</span>`;
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function refresh() {
    document.querySelectorAll("[data-coins]").forEach(e => e.textContent = S.coins);
    $("#h-coins").textContent = S.coins;
    $("#t-play-l").textContent = S.level > N ? "Replay" : "Level " + S.level;
    $("#b-gift").hidden = !giftReady();
    $("#b-daily").hidden = S.puzzle.last === today();
    for (const k of KEYS) { const e = $("#n-" + k); e.textContent = S.boost[k] || "+"; e.classList.toggle("plus", !S.boost[k]); }
  }
  function addCoins(n) { S.coins += n; save(); refresh(); }
  // goal bar: tiles left, matches open now, clock (polled; cheap)
  setInterval(() => {
    if (document.body.dataset.at !== "play" || !Game.state) return;
    const st = Game.state, total = st.tiles.length, left = st.B.left, e = Math.floor(Game.elapsed), m = Game.moves;
    $("#g-left").textContent = left + " left"; $("#g-fill").style.width = ((total - left) / total * 100) + "%"; $("#g-time").textContent = Math.floor(e / 60) + ":" + String(e % 60).padStart(2, "0");
    const mv = $("#g-moves"); mv.textContent = m + (m === 1 ? " match" : " matches"); mv.classList.toggle("low", m <= 1 && left > 0);
  }, 200);

  /* ---------- play ---------- */
  function play(n) {
    close(); cur = Math.max(1, Math.min(N, n)); daily = null;
    at("play");
    Game.start(cur);
    $("#h-lvl-n").textContent = "Level " + cur; $("#h-hard").hidden = !Rules.isHard(cur);
    refresh();
    if (Rules.isHard(cur)) toast("HARD LEVEL · double coins!");
    if (cur === 1 && !S.howSeen) { S.howSeen = true; save(); setTimeout(how, 400); }
  }
  function playDaily() {
    close(); daily = today(); at("play");
    Game.startDaily(daily);
    $("#h-lvl-n").textContent = "Daily ✿"; $("#h-hard").hidden = true;
    refresh(); toast(S.puzzle.last === daily ? "Today's puzzle, again!" : "Daily puzzle · +" + C.dailyPuzzle.coins + " bonus coins");
  }
  const restart = () => daily ? playDaily() : play(cur);
  function home() { close(); at("title"); Game.attract(); refresh(); }

  Game.on.win = (l, secs) => {
    const par = l.tiles.length * C.parSeconds, stars = secs <= par ? 3 : secs <= par * 2 ? 2 : 1;
    let reward = (l.hard ? C.coins.hard : C.coins.win) + stars * C.coins.perStar;
    const isDaily = !!l.daily, firstDaily = isDaily && S.puzzle.last !== l.daily;
    if (firstDaily) { reward += C.dailyPuzzle.coins; S.puzzle = { last: l.daily, count: S.puzzle.count + 1 }; }
    S.coins += reward; S.wins++;
    if (!isDaily) { S.stars[l.n] = Math.max(S.stars[l.n] || 0, stars); if (l.n >= S.level) S.level = l.n + 1; }
    save(); refresh();
    const last = !isDaily && l.n >= N; let doubled = false; const m = Math.floor(secs / 60), sec = Math.floor(secs % 60), pm = Math.floor(par / 60), ps = Math.floor(par % 60);
    setTimeout(() => {
      if (Game.level !== l || Game.mode !== "won" || document.body.dataset.at !== "play") return;   // player already moved on
      open(`<div class="banner">${isDaily ? "DAILY BLOOM!" : last ? "ALL CLEAR!" : "LEVEL " + l.n + " DONE!"}</div>
        <div class="stars"><i class="${stars >= 1 ? "on" : ""}">★</i><i class="${stars >= 2 ? "on" : ""}">★</i><i class="${stars >= 3 ? "on" : ""}">★</i></div>
        <p class="sub">Cleared in ${m}:${String(sec).padStart(2, "0")}${stars < 3 ? ` · ★★★ under ${pm}:${String(ps).padStart(2, "0")}` : " · in full bloom!"}${firstDaily ? `<br>Daily bonus +${C.dailyPuzzle.coins} · ${S.puzzle.count} solved` : ""}</p>
        <div class="reward"><i class="coin"></i><span id="w-c">+${reward}</span></div>
        <div class="stack"><button class="btn blue" id="w-dbl">Collect ×2 <span class="ad">AD</span></button>
        <button class="btn green" id="w-next">${isDaily ? "Home" : last ? "Level list" : "Next level"}</button></div>`, false);
      $("#w-dbl").onclick = async () => { if (doubled) return; const b = $("#w-dbl"); b.disabled = true; if (await Ads.showRewarded()) { doubled = true; addCoins(reward); $("#w-c").textContent = "+" + reward * 2; Sound.play("coin"); } else b.disabled = false; };
      $("#w-next").onclick = async () => { Sound.play("tap"); close(); if (C.ads.interstitialEvery > 0 && S.wins % C.ads.interstitialEvery === 0) await Ads.showInterstitial(); isDaily ? home() : last ? levels() : play(l.n + 1); };
    }, 1100);
  };
  // no free pair left: shuffle (booster, ad or coins), undo, or start over
  Game.on.stuck = () => {
    const price = C.boosters.shuffle.price, have = S.boost.shuffle, canUndo = Game.state.hist.length > 0;
    open(`<div class="banner lose">NO MATCHES!</div>
      <div class="big-ico">🥀</div>
      <p class="sub">No free tiles make a pair. Shuffle the tiles left into a fresh, solvable board?</p>
      <div class="stack">${have ? `<button class="btn green" id="s-use">Shuffle · ${have} left</button>` : `<button class="btn blue" id="s-ad">Shuffle free <span class="ad">AD</span></button>
      <button class="btn white" id="s-coin" ${S.coins < price ? "disabled" : ""}>Shuffle · ${coin(price)}</button>`}
      <div class="row2"><button class="btn white" id="s-undo" ${canUndo ? "" : "disabled"}>Undo</button><button class="btn white" id="s-retry">Restart</button></div></div>`, false);
    const go = () => { close(); if (!Game.shuffle()) { toast("These tiles can't pair up any more"); setTimeout(Game.on.stuck, 900); return false; } return true; };
    if (have) $("#s-use").onclick = () => { if (go()) { S.boost.shuffle--; save(); refresh(); } };
    else {
      $("#s-ad").onclick = async () => { const b = $("#s-ad"); b.disabled = true; if (await Ads.showRewarded()) go(); else b.disabled = false; };
      $("#s-coin").onclick = () => { if (S.coins < price) return; S.coins -= price; save(); refresh(); Sound.play("buy"); go(); };
    }
    $("#s-undo").onclick = () => { Sound.play("tap"); close(); Game.mode = "play"; Game.undo(); };
    $("#s-retry").onclick = () => { Sound.play("tap"); restart(); };
  };

  /* ---------- boosters ---------- */
  const ICON = { hint: "💡", shuffle: "🔀", undo: "↩️" }, WHAT = { hint: "Lights up a pair you can match that keeps the board solvable.", shuffle: "Re-deals the tiles that are left into a fresh board that can still be cleared.", undo: "Puts your last pair back." };
  const use = { hint: () => Game.hint(), shuffle: () => Game.shuffle(), undo: () => Game.undo() };
  for (const k of KEYS) $("#b-" + k).onclick = () => {
    if (Game.mode !== "play") return; Sound.play("tap");
    if (!S.boost[k]) return buyBooster(k);
    if (use[k]()) { S.boost[k]--; save(); refresh(); } else toast(k === "undo" ? "Nothing to undo" : k === "hint" ? "No pair to show — try Shuffle" : "Can't shuffle these tiles");
  };
  function buyBooster(k) {
    const b = C.boosters[k];
    Game.pause(true);
    open(`<h2>${b.name}</h2><div class="big-ico">${ICON[k]}</div>
      <p class="sub">${WHAT[k]}</p>
      <div class="stack"><button class="btn blue" id="bb-ad">Get 1 free <span class="ad">AD</span></button>
      <button class="btn white" id="bb-coin" ${S.coins < b.price ? "disabled" : ""}>Buy 3 · ${coin(b.price)}</button></div>`);
    $("#bb-ad").onclick = async () => { const x = $("#bb-ad"); x.disabled = true; if (await Ads.showRewarded()) { S.boost[k]++; save(); refresh(); toast("+1 " + b.name); close(); } else x.disabled = false; };
    $("#bb-coin").onclick = () => { if (S.coins < b.price) return; S.coins -= b.price; S.boost[k] += 3; save(); refresh(); Sound.play("buy"); toast("+3 " + b.name); close(); };
  }

  /* ---------- pause / settings ---------- */
  const toggles = () => `<div class="toggles"><button class="tg ${Sound.sfx ? "on" : ""}" id="tg-sfx">Sound effects<i></i></button><button class="tg ${Sound.music ? "on" : ""}" id="tg-mus">Music<i></i></button></div>`;
  function bindToggles() {
    $("#tg-sfx").onclick = e => { Sound.setSfx(!Sound.sfx); e.currentTarget.classList.toggle("on", Sound.sfx); Sound.play("tap"); };
    $("#tg-mus").onclick = e => { Sound.setMusic(!Sound.music); e.currentTarget.classList.toggle("on", Sound.music); };
  }
  function pause() {
    if (Game.mode !== "play") return;
    Game.pause(true); Sound.play("tap");
    open(`<h2>Paused</h2>${toggles()}<div class="stack"><button class="btn green" id="p-go">Resume</button><div class="row2"><button class="btn white" id="p-re">Restart</button><button class="btn white" id="p-home">Home</button></div></div>`, false);
    bindToggles();
    $("#p-go").onclick = () => { Sound.play("tap"); close(); };
    $("#p-re").onclick = () => { Sound.play("tap"); restart(); };
    $("#p-home").onclick = () => { Sound.play("tap"); home(); };
  }
  $("#h-pause").onclick = pause;
  $("#t-sound").onclick = () => { Sound.unlock(); Sound.play("tap"); open(`<h2>Settings</h2>${toggles()}<div class="stack"><button class="btn white" id="s-how">How to play</button></div>`); bindToggles(); $("#s-how").onclick = how; };
  addEventListener("keydown", e => { if ((e.key === "Escape" || e.key === "p") && wrap.hidden) pause(); if (e.key === "Enter" && document.body.dataset.at === "title" && wrap.hidden) play(Math.min(S.level, N)); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && Game.mode === "play" && wrap.hidden) pause(); });

  /* ---------- levels ---------- */
  function levels() {
    Sound.play("tap");
    let h = "";
    for (let i = 1; i <= N; i++) {
      const done = i < S.level, curL = i === S.level, lock = i > S.level;
      h += `<button class="lv ${done ? "done" : curL ? "cur" : "lock"} ${Rules.isHard(i) ? "h" : ""}" data-n="${i}" ${lock ? "disabled" : ""}>${lock ? "🔒" : i}${done ? `<small class="lvs">${"★".repeat(S.stars[i] || 0)}</small>` : ""}</button>`;
    }
    open(`<h2>Levels</h2><p class="sub">${Math.min(S.level - 1, N)} of ${N} cleared</p><div class="grid">${h}</div>`);
    sheet.querySelectorAll(".lv:not(.lock)").forEach(b => b.onclick = () => { Sound.play("tap"); play(+b.dataset.n); });
    const c = sheet.querySelector(".lv.cur"); if (c) c.scrollIntoView({ block: "center" });
  }

  /* ---------- daily puzzle ---------- */
  function dailySheet() {
    Sound.unlock(); Sound.play("tap");
    const done = S.puzzle.last === today(), d = new Date();
    open(`<h2>Daily puzzle</h2><div class="big-ico">🌸</div>
      <p class="sub">${d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}<br>A new board every day${done ? " · solved today!" : ` · +${C.dailyPuzzle.coins} bonus coins`}</p>
      <p class="sub">${S.puzzle.count} daily puzzle${S.puzzle.count === 1 ? "" : "s"} solved</p>
      <div class="stack"><button class="btn green" id="d-go">${done ? "Play again" : "Play today's puzzle"}</button></div>`);
    $("#d-go").onclick = () => { Sound.play("tap"); playDaily(); };
  }

  /* ---------- shop ---------- */
  function shop(tab = "tiles") {
    Sound.play("tap");
    let body = "";
    if (tab === "tiles") body = `<div class="items">${C.tileStyles.map(t => { const own = S.styles.includes(t.id), on = S.style === t.id;
      return `<button class="item ${on ? "on" : ""}" data-s="${t.id}"><div class="sw" style="background:#fdf0f5;display:grid;place-items:center"><i style="font-style:normal;font-size:30px;width:46px;height:58px;display:grid;place-items:center;border-radius:9px;background:linear-gradient(160deg,${t.face[0]},${t.face[1]});box-shadow:4px 5px 0 ${t.edge},inset 0 0 0 1.5px ${t.line}">🌸</i></div>${t.name}${on ? "<small>In use</small>" : own ? "<small>Owned</small>" : coin(t.price)}</button>`; }).join("")}</div>`;
    if (tab === "boost") body = `<div class="bst">${Object.entries(C.boosters).map(([k, b]) => `<div class="item"><span>${ICON[k]} ${b.name}<br><small>You have ${S.boost[k]}</small></span><button class="btn small" data-k="${k}" ${S.coins < b.price ? "disabled" : ""}>3 for ${b.price}</button></div>`).join("")}</div>`;
    open(`<h2>Shop</h2><div class="tabs" style="grid-template-columns:1fr 1fr"><button data-t="tiles" class="${tab === "tiles" ? "on" : ""}">Tiles</button><button data-t="boost" class="${tab === "boost" ? "on" : ""}">Boosters</button></div>${body}`);
    sheet.querySelectorAll("[data-t]").forEach(b => b.onclick = () => shop(b.dataset.t));
    sheet.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
      const id = b.dataset.s, it = C.tileStyles.find(x => x.id === id);
      if (!S.styles.includes(id)) { if (S.coins < it.price) return toast(`Need ${it.price - S.coins} more coins`); S.coins -= it.price; S.styles.push(id); Sound.play("buy"); } else Sound.play("tap");
      S.style = id; save(); refresh(); Game.setStyle(id); shop("tiles");
    });
    sheet.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k, p = C.boosters[k].price; if (S.coins < p) return; S.coins -= p; S.boost[k] += 3; save(); refresh(); Sound.play("buy"); shop("boost"); });
  }

  /* ---------- daily gift ---------- */
  const giftReady = () => S.daily.last !== today();
  function gift() {
    Sound.unlock(); Sound.play("tap");
    const y = new Date(Date.now() - 864e5), yest = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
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
      <div><b>1</b>Tap two tiles with the same picture to match them. Matched pairs bloom away.</div>
      <div><b>2</b>Only free tiles can be picked: nothing on top, and the left or right side open. Covered tiles look darker.</div>
      <div><b>3</b>Clear every tile to finish the board. Fast clears earn more stars.</div>
      <div><b>4</b>Stuck? 💡 shows a good pair, 🔀 re-deals the tiles left, ↩️ undoes a pair.</div>
    </div><div class="stack"><button class="btn green" data-close>Let's bloom!</button></div>`);
  }

  /* ---------- title ---------- */
  $("#tagline").textContent = C.tagline;
  $("#t-play").onclick = () => { Sound.unlock(); Sound.play("tap"); play(Math.min(S.level, N)); };
  $("#t-levels").onclick = () => { Sound.unlock(); levels(); };
  $("#t-daily").onclick = dailySheet;
  $("#t-shop").onclick = () => { Sound.unlock(); shop(); };
  $("#t-how").onclick = () => { Sound.unlock(); how(); };
  $("#t-gift").onclick = gift;
  wrap.addEventListener("pointerdown", e => { if (e.target === wrap && sheet.querySelector("[data-close]")) close(); });

  Game.setStyle(S.style);
  home();
  return { play, playDaily, home, levels, shop, gift, how, pause, close, toast, dailySheet, state: S, save, refresh };
})();
