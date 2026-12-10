/* MEMORY MATCH — the pictures (shared with ABC Trace and Word Builder, plus 12 new animals), drawn in code in a friendly sticker style (thick dark outline, flat
   colours). Pictures.draw(ctx, id, x, y, size) draws one centred at (x, y); each is designed in a 100-unit box
   (-50..50). Pictures.count(ctx, n, ...) lays out n small pictures for the numbers. */
window.Pictures = (() => {
  const INK = "#2a2440";
  let c = null;
  const P = () => c.beginPath();
  function fill(col, line = true) { c.fillStyle = col; c.fill(); if (line) { c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(); } }
  const circ = (x, y, r) => { P(); c.arc(x, y, r, 0, Math.PI * 2); };
  const ell = (x, y, rx, ry, rot = 0) => { P(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
  const rr = (x, y, w, h, r) => { P(); c.roundRect(x, y, w, h, r); };
  const poly = pts => { P(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const line = (x1, y1, x2, y2, w = 3.2, col = INK) => { P(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke(); };
  const eye = (x, y, r = 4) => { circ(x, y, r); c.fillStyle = INK; c.fill(); circ(x - r * 0.35, y - r * 0.35, r * 0.35); c.fillStyle = "#fff"; c.fill(); };
  const smile = (x, y, r) => { P(); c.arc(x, y, r, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = "round"; c.stroke(); };
  const star = (x, y, r, col) => { P(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); fill(col); };

  const D = {
    apple() { P(); c.moveTo(0, -24); c.bezierCurveTo(-18, -38, -46, -26, -40, 4); c.bezierCurveTo(-36, 30, -16, 44, 0, 36); c.bezierCurveTo(16, 44, 36, 30, 40, 4); c.bezierCurveTo(46, -26, 18, -38, 0, -24); fill("#ef3b3b");
      line(0, -24, 4, -42, 4); ell(16, -38, 12, 6, -0.5); fill("#3fbf5a"); ell(-18, -10, 6, 10, 0.4); fill("rgba(255,255,255,.45)", false); },
    ball() { circ(0, 0, 40); fill("#ffffff"); c.save(); circ(0, 0, 40); c.clip(); P(); c.moveTo(-40, -12); c.quadraticCurveTo(0, 8, 40, -12); c.lineTo(40, 14); c.quadraticCurveTo(0, 34, -40, 14); c.closePath(); c.fillStyle = "#3d8bff"; c.fill();
      P(); c.moveTo(-6, -40); c.quadraticCurveTo(14, 0, -6, 40); c.lineTo(10, 40); c.quadraticCurveTo(30, 0, 10, -40); c.closePath(); c.fillStyle = "#ff5468"; c.fill(); c.restore(); circ(0, 0, 40); fill("rgba(0,0,0,0)"); },
    cat() { poly([[-32, -18], [-26, -46], [-8, -30]]); fill("#ffa94d"); poly([[32, -18], [26, -46], [8, -30]]); fill("#ffa94d"); ell(0, 2, 38, 32); fill("#ffa94d");
      eye(-14, -4); eye(14, -4); poly([[-4, 6], [4, 6], [0, 11]]); fill("#ff7aa2"); smile(-5, 10, 5); smile(5, 10, 5);
      [[-1, 12], [-1, 18]].forEach(([s, y]) => { line(-18, y, -40, y - 4 + s, 2); line(18, y, 40, y - 4 + s, 2); }); },
    duck() { ell(-2, 18, 36, 22); fill("#ffd23f"); circ(12, -16, 20); fill("#ffd23f"); poly([[28, -16], [46, -10], [28, -6]]); fill("#ff8a2b"); eye(16, -20); P(); c.moveTo(-26, 12); c.quadraticCurveTo(-6, 4, 6, 22); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); },
    egg() { P(); c.moveTo(0, -42); c.bezierCurveTo(28, -42, 36, 10, 32, 18); c.bezierCurveTo(28, 40, -28, 40, -32, 18); c.bezierCurveTo(-36, 10, -28, -42, 0, -42); fill("#fff7e6"); ell(-12, -12, 6, 12, 0.3); fill("rgba(255,255,255,.9)", false); circ(10, 8, 3); fill("#f0d9b0", false); circ(-6, 20, 2.5); fill("#f0d9b0", false); },
    fish() { poly([[26, 0], [46, -20], [46, 20]]); fill("#ff8a2b"); ell(-4, 0, 34, 24); fill("#ffa94d"); eye(-20, -4); P(); c.arc(-4, 0, 14, -1, 1); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); poly([[-6, -22], [8, -36], [14, -20]]); fill("#ff8a2b"); },
    grapes() { line(0, -40, 4, -30, 4); ell(14, -38, 12, 6, -0.4); fill("#3fbf5a"); [[-14, -22], [0, -24], [14, -22], [-20, -6], [-6, -8], [8, -8], [20, -6], [-12, 8], [2, 8], [14, 8], [-4, 22], [8, 22], [2, 36]].forEach(([x, y]) => { circ(x, y, 9); fill("#8e5bd6"); }); },
    hat() { ell(0, 22, 46, 12); fill("#3d8bff"); P(); c.moveTo(-26, 22); c.lineTo(-22, -26); c.quadraticCurveTo(0, -36, 22, -26); c.lineTo(26, 22); c.closePath(); fill("#3d8bff"); rr(-24, 4, 48, 10, 2); fill("#ffd23f"); },
    icecream() { poly([[-22, -2], [22, -2], [0, 46]]); fill("#f0b46a"); line(-14, 10, 8, 30, 2); line(14, 10, -8, 30, 2); circ(-12, -14, 16); fill("#ff9ec4"); circ(12, -14, 16); fill("#fff3c4"); circ(0, -32, 16); fill("#8b5a3c"); circ(0, -48, 5); fill("#ef3b3b"); },
    jellyfish() { [-22, -8, 6, 20].forEach((x, i) => { P(); c.moveTo(x, 4); c.bezierCurveTo(x - 8, 18, x + 8, 30, x - 2, 46); c.strokeStyle = "#c06ad6"; c.lineWidth = 4; c.lineCap = "round"; c.stroke(); });
      P(); c.moveTo(-34, 6); c.bezierCurveTo(-36, -44, 36, -44, 34, 6); c.quadraticCurveTo(0, 14, -34, 6); fill("#e39cf0"); eye(-10, -10, 3.5); eye(10, -10, 3.5); smile(0, -4, 5); },
    kite() { c.translate(-6, -6); P(); c.moveTo(0, 26); c.bezierCurveTo(-8, 36, 22, 40, 16, 54); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
      [[2, 36, "#3d8bff"], [14, 48, "#3fbf5a"]].forEach(([x, y, col]) => { poly([[x, y], [x - 9, y - 6], [x - 9, y + 6]]); fill(col); poly([[x, y], [x + 9, y - 6], [x + 9, y + 6]]); fill(col); });
      const K = [[0, -46], [30, -8], [0, 26], [-30, -8]]; poly(K); fill("#ff5468"); c.save(); poly(K); c.clip(); c.fillStyle = "#ffd23f"; c.fillRect(0, -46, 30, 38); c.fillRect(-30, -8, 30, 36); c.restore();
      poly(K); fill("rgba(0,0,0,0)"); line(0, -46, 0, 26, 2); line(-30, -8, 30, -8, 2); },
    lion() { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; circ(Math.cos(a) * 30, Math.sin(a) * 30, 14); fill("#c9762c"); } circ(0, 0, 28); fill("#ffc24d"); eye(-10, -6); eye(10, -6); poly([[-5, 4], [5, 4], [0, 10]]); fill("#8b4a2a"); smile(-4, 10, 4); smile(4, 10, 4); },
    moon() { P(); c.arc(0, 0, 40, Math.PI * 0.35, Math.PI * 1.65); c.bezierCurveTo(-8, -26, -8, 26, 23, 33); c.closePath(); fill("#ffe066"); eye(-14, -6, 3.5); smile(-12, 4, 6); star(30, -26, 9, "#ffe066"); },
    nest() { circ(-12, -6, 12); fill("#e8f4ff"); circ(10, -8, 12); fill("#e8f4ff"); circ(0, -16, 12); fill("#e8f4ff"); P(); c.moveTo(-44, -4); c.quadraticCurveTo(0, 54, 44, -4); c.closePath(); fill("#a8743f"); for (let i = 0; i < 5; i++) line(-36 + i * 6, 2 + i * 4, 36 - i * 6, 2 + i * 4, 2, "#7a4f26"); },
    orange() { circ(0, 4, 38); fill("#ff9a1f"); ell(12, -36, 12, 6, -0.4); fill("#3fbf5a"); line(0, -34, 2, -40, 3); [[-12, -8], [10, 14], [-8, 20], [16, -8]].forEach(([x, y]) => { circ(x, y, 1.6); fill("#e07b10", false); }); ell(-16, -10, 6, 10, 0.4); fill("rgba(255,255,255,.4)", false); },
    pig() { circ(-24, -26, 10); fill("#ff9ec4"); circ(24, -26, 10); fill("#ff9ec4"); ell(0, 2, 38, 32); fill("#ffb3d1"); ell(0, 10, 13, 9); fill("#ff8fbc"); circ(-4, 10, 2.5); fill(INK, false); circ(4, 10, 2.5); fill(INK, false); eye(-14, -8); eye(14, -8); },
    quilt() { rr(-40, -40, 80, 80, 8); fill("#fff"); const cols = ["#ff5468", "#ffd23f", "#3d8bff", "#3fbf5a"]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = cols[(i + j * 2) % 4]; c.fillRect(-36 + i * 18, -36 + j * 18, 18, 18); }
      for (let i = 1; i < 4; i++) { line(-36 + i * 18, -36, -36 + i * 18, 36, 1.5, "rgba(255,255,255,.8)"); line(-36, -36 + i * 18, 36, -36 + i * 18, 1.5, "rgba(255,255,255,.8)"); } rr(-40, -40, 80, 80, 8); fill("rgba(0,0,0,0)"); },
    rainbow() { ["#ff5468", "#ff9a1f", "#ffd23f", "#3fbf5a", "#3d8bff", "#8e5bd6"].forEach((col, i) => { P(); c.arc(0, 26, 46 - i * 6, Math.PI, 0); c.strokeStyle = col; c.lineWidth = 6.5; c.stroke(); });
      [[-34, 26], [34, 26]].forEach(([x, y]) => { circ(x - 8, y, 8); fill("#fff"); circ(x + 8, y, 8); fill("#fff"); circ(x, y - 6, 9); fill("#fff"); }); },
    sun() { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 46, Math.sin(a) * 46, 5, "#ffb300"); } circ(0, 0, 28); fill("#ffd23f"); eye(-9, -4, 3.5); eye(9, -4, 3.5); smile(0, 4, 9); },
    tree() { rr(-8, 8, 16, 38, 3); fill("#9b6234"); circ(-18, -6, 20); fill("#3fbf5a"); circ(18, -6, 20); fill("#3fbf5a"); circ(0, -26, 22); fill("#3fbf5a"); circ(-10, -14, 3.5); fill("#ef3b3b", false); circ(14, -24, 3.5); fill("#ef3b3b", false); circ(10, 2, 3.5); fill("#ef3b3b", false); },
    umbrella() { line(0, -10, 0, 34, 4); P(); c.arc(-8, 34, 8, 0, Math.PI); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); P(); c.moveTo(-46, -4); c.quadraticCurveTo(-44, -46, 0, -46); c.quadraticCurveTo(44, -46, 46, -4); for (let k = 1; k <= 4; k++) { const x1 = 46 - 23 * k; c.quadraticCurveTo(x1 + 11.5, -16, x1, -4); } c.closePath(); fill("#8e5bd6"); P(); c.moveTo(0, -46); c.quadraticCurveTo(-12, -24, -15, -4); c.moveTo(0, -46); c.quadraticCurveTo(12, -24, 15, -4); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); },
    van() { rr(-46, -24, 92, 46, 10); fill("#3d8bff"); rr(-38, -16, 26, 16, 3); fill("#cfeaff"); rr(-6, -16, 26, 16, 3); fill("#cfeaff"); rr(26, -16, 14, 16, 3); fill("#cfeaff"); circ(-24, 24, 11); fill("#2a2440"); circ(24, 24, 11); fill("#2a2440"); circ(-24, 24, 4); fill("#ccc", false); circ(24, 24, 4); fill("#ccc", false); circ(42, 8, 3); fill("#ffd23f", false); },
    watermelon() { P(); c.moveTo(-44, -10); c.arc(0, -10, 44, 0, Math.PI, false); c.closePath(); c.save(); c.rotate(0); fill("#3fbf5a"); c.restore(); P(); c.moveTo(-37, -10); c.arc(0, -10, 37, 0, Math.PI, false); c.closePath(); fill("#ff5468", false); [[-18, 4], [0, 12], [18, 4], [-8, 0], [10, -2]].forEach(([x, y]) => { ell(x, y, 2.4, 4); fill(INK, false); }); },
    xylophone() { const cols = ["#ff5468", "#ff9a1f", "#ffd23f", "#3fbf5a", "#3d8bff", "#8e5bd6"]; line(-44, -12, 44, -20, 4); line(-44, 22, 44, 14, 4); cols.forEach((col, i) => { const h = 50 - i * 5; rr(-42 + i * 15, -h / 2 + 2 - i * 1.2, 12, h, 3); fill(col); }); line(16, -40, 34, -26, 3); circ(14, -42, 5); fill("#ff5468"); },
    yoyo() { P(); c.moveTo(0, -48); c.quadraticCurveTo(10, -30, 0, -8); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); circ(0, 12, 32); fill("#ff5468"); circ(0, 12, 20); fill("#ffd23f"); circ(0, 12, 6); fill("#fff"); },
    zebra() { ell(-20, -36, 7, 14, -0.4); fill("#fff"); ell(20, -36, 7, 14, 0.4); fill("#fff"); ell(-20, -34, 3, 8, -0.4); fill("#444", false); ell(20, -34, 3, 8, 0.4); fill("#444", false);
      poly([[-10, -44], [-6, -54], [-1, -44], [3, -55], [7, -44], [10, -50], [12, -38], [-12, -38]]); fill(INK);
      ell(0, -2, 27, 38); fill("#fff"); c.save(); ell(0, -2, 27, 38); c.clip(); c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = "round";
      [-30, -18, 4].forEach(y => { P(); c.moveTo(-30, y + 6); c.quadraticCurveTo(-14, y - 4, -6, y + 2); c.stroke(); P(); c.moveTo(30, y + 6); c.quadraticCurveTo(14, y - 4, 6, y + 2); c.stroke(); });
      P(); c.moveTo(-8, -38); c.lineTo(0, -26); c.lineTo(8, -38); c.stroke(); c.restore(); ell(0, -2, 27, 38); fill("rgba(0,0,0,0)");
      ell(0, 24, 20, 14); fill("#8d8a9e"); ell(-7, 24, 3, 4); fill(INK, false); ell(7, 24, 3, 4); fill(INK, false); eye(-12, -6); eye(12, -6); },
    star() { star(0, 0, 42, "#ffd23f"); eye(-10, -2, 3.5); eye(10, -2, 3.5); smile(0, 6, 6); },
    balloon() { P(); c.moveTo(0, 30); c.quadraticCurveTo(-8, 40, 2, 50); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); ell(0, -8, 30, 36); fill("#ff5468"); poly([[-5, 30], [5, 30], [0, 25]]); fill("#ff5468"); ell(-10, -20, 6, 11, 0.3); fill("rgba(255,255,255,.5)", false); }
  };

  /* ---------- more pictures for Word Builder ---------- */
  const SKIN = "#ffd2a8", strk = (w = 3.2, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke(); };
  Object.assign(D, {
    map() { poly([[-44, -30], [-14, -38], [14, -30], [44, -38], [44, 32], [14, 40], [-14, 32], [-44, 40]]); fill("#fff3c4");
      ell(-22, -8, 14, 12, 0.4); fill("#9be08f", false); ell(20, 16, 16, 10, -0.3); fill("#9be08f", false);
      line(-14, -38, -14, 32, 2, "rgba(42,36,64,.35)"); line(14, -30, 14, 40, 2, "rgba(42,36,64,.35)");
      c.setLineDash([5, 5]); P(); c.moveTo(-34, 24); c.bezierCurveTo(-20, -10, 0, 30, 22, -14); strk(3, "#ef3b3b"); c.setLineDash([]);
      line(18, -24, 30, -12, 4, "#ef3b3b"); line(30, -24, 18, -12, 4, "#ef3b3b"); },
    jam() { rr(-30, -36, 60, 16, 5); fill("#ffd23f"); rr(-28, -22, 56, 64, 12); fill("#e8445a"); rr(-20, 0, 40, 24, 5); fill("#fff");
      P(); c.moveTo(0, 6); c.bezierCurveTo(-10, 6, -8, 20, 0, 21); c.bezierCurveTo(8, 20, 10, 6, 0, 6); fill("#ef3b3b"); ell(0, 5, 6, 2.5); fill("#3fbf5a", false); ell(-16, -8, 4, 9); fill("rgba(255,255,255,.4)", false); },
    bag() { P(); c.arc(0, -14, 20, Math.PI, 0); strk(7); rr(-38, -16, 76, 58, 12); fill("#ff9a1f"); rr(-22, 6, 44, 24, 6); fill("#ffbd5c"); line(-10, 14, 10, 14, 3); },
    fan() { rr(-26, 38, 52, 10, 5); fill("#3d8bff"); rr(-4, 18, 8, 22, 2); fill("#9aa6b8"); circ(0, -10, 34); fill("#e6f4ff");
      for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -10); c.rotate(i * Math.PI * 2 / 3); ell(0, -15, 10, 15); fill("#3d8bff"); c.restore(); }
      circ(0, -10, 7); fill("#ffd23f"); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(Math.cos(a) * 8, -10 + Math.sin(a) * 8, Math.cos(a) * 33, -10 + Math.sin(a) * 33, 1.2, "rgba(42,36,64,.3)"); } circ(0, -10, 34); fill("rgba(0,0,0,0)"); },
    cap() { P(); c.moveTo(16, 10); c.quadraticCurveTo(46, 4, 50, 14); c.quadraticCurveTo(40, 22, 16, 18); c.closePath(); fill("#c82a3a");
      P(); c.moveTo(-32, 14); c.arc(0, 14, 32, Math.PI, 0); c.closePath(); fill("#ef3b3b"); line(0, -18, 0, 14, 2, "rgba(42,36,64,.4)"); circ(0, -18, 4); fill("#ffd23f"); rr(-32, 8, 64, 8, 3); fill("#c82a3a"); },
    pan() { rr(26, -4, 26, 10, 5); fill(INK); ell(-6, 2, 36, 26); fill("#4a4a5a"); ell(-6, 0, 28, 19); fill("#6b6b80", false); ell(-18, -8, 8, 4, -0.4); fill("rgba(255,255,255,.25)", false); },
    bed() { rr(-48, -26, 12, 62, 4); fill("#a0673a"); rr(40, -4, 10, 40, 4); fill("#a0673a"); rr(-40, 2, 84, 18, 5); fill("#fff"); ell(-26, -4, 12, 8); fill("#fff");
      rr(-14, -2, 58, 24, 7); fill("#3d8bff"); line(-2, 4, -2, 20, 2, "rgba(255,255,255,.6)"); line(20, 4, 20, 20, 2, "rgba(255,255,255,.6)"); },
    hen() { poly([[-28, 0], [-46, -18], [-40, 12]]); fill("#fff"); ell(-2, 10, 32, 24); fill("#fff"); [[16, -36], [23, -38], [30, -34]].forEach(([x, y]) => { circ(x, y, 5.5); fill("#ef3b3b"); });
      circ(22, -18, 14); fill("#fff"); poly([[34, -20], [46, -16], [34, -12]]); fill("#ff9a1f"); ell(34, -6, 3, 5); fill("#ef3b3b"); eye(24, -21, 3.2);
      P(); c.moveTo(-14, 6); c.quadraticCurveTo(0, 0, 10, 14); strk(3); line(-8, 34, -10, 46, 3, "#ff9a1f"); line(8, 34, 10, 46, 3, "#ff9a1f"); },
    pen() { c.save(); c.rotate(0.65); rr(-8, -46, 16, 70, 4); fill("#3d8bff"); rr(-8, -46, 16, 18, 4); fill("#2363d1"); rr(5, -42, 4, 24, 2); fill("#c9cdd8");
      poly([[-8, 24], [8, 24], [0, 44]]); fill("#f0d9b0"); poly([[-2.6, 38], [2.6, 38], [0, 44]]); fill(INK, false); c.restore(); },
    net() { line(36, 46, 12, 8, 7, "#a0673a"); c.save(); ell(-8, -14, 30, 24); c.clip(); c.fillStyle = "rgba(255,255,255,.7)"; c.fill();
      for (let k = -40; k < 40; k += 9) { line(k - 8, -40, k + 12, 12, 1.4, "rgba(42,36,64,.5)"); line(k + 8, -40, k - 12, 12, 1.4, "rgba(42,36,64,.5)"); } c.restore();
      ell(-8, -14, 30, 24); c.strokeStyle = "#ef3b3b"; c.lineWidth = 6; c.stroke(); },
    jet() { poly([[-6, -4], [16, -4], [-12, -40], [-24, -40]]); fill("#3d8bff"); poly([[-6, 4], [16, 4], [-12, 40], [-24, 40]]); fill("#3d8bff");
      poly([[-38, -2], [-28, -2], [-42, -20], [-50, -20]]); fill("#3d8bff"); P(); c.moveTo(-46, -8); c.lineTo(30, -8); c.quadraticCurveTo(50, -6, 50, 0); c.quadraticCurveTo(50, 6, 30, 8); c.lineTo(-46, 8); c.closePath(); fill("#eef4ff");
      [-24, -12, 0, 12].forEach(x => { circ(x, -1, 2.6); fill("#3d8bff", false); }); ell(38, -2, 6, 3); fill("#bfe0ff", false); },
    web() { const R = [10, 20, 30, 42]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(0, 0, Math.cos(a) * 46, Math.sin(a) * 46, 1.6); }
      R.forEach(r => { P(); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } strk(1.6); });
      line(24, -46, 24, 18, 1.4); circ(24, 24, 7); fill(INK); circ(22, 23, 1.6); fill("#fff", false); circ(26, 23, 1.6); fill("#fff", false); [-1, 1].forEach(s => { line(24 + s * 6, 21, 24 + s * 12, 16, 1.8); line(24 + s * 6, 26, 24 + s * 12, 30, 1.8); }); },
    leg() { rr(-12, -48, 24, 64, 11); fill(SKIN); rr(-13, 4, 26, 22, 4); fill("#ff5468"); line(-12, 11, 12, 11, 3, "#fff"); line(-12, 18, 12, 18, 3, "#fff");
      P(); c.moveTo(-14, 22); c.lineTo(14, 22); c.quadraticCurveTo(40, 24, 42, 36); c.lineTo(42, 42); c.lineTo(-14, 42); c.closePath(); fill("#3d8bff"); line(-14, 38, 42, 38, 2.4, "#fff"); },
    bin() { poly([[-28, -22], [28, -22], [22, 42], [-22, 42]]); fill("#3fbf5a"); [-12, 0, 12].forEach(x => line(x, -14, x * 0.85, 34, 2.4, "rgba(42,36,64,.35)"));
      rr(-34, -34, 68, 13, 5); fill("#2f9a48"); rr(-9, -43, 18, 10, 4); fill("#2f9a48"); },
    lip() { P(); c.moveTo(-42, 0); c.bezierCurveTo(-26, -26, -8, -22, 0, -12); c.bezierCurveTo(8, -22, 26, -26, 42, 0); c.quadraticCurveTo(0, 6, -42, 0); fill("#ff4d6d");
      P(); c.moveTo(-42, 0); c.quadraticCurveTo(0, 6, 42, 0); c.bezierCurveTo(30, 32, -30, 32, -42, 0); fill("#ff4d6d"); ell(-12, 14, 9, 3.5, -0.1); fill("rgba(255,255,255,.45)", false); },
    pin() { line(0, 4, 0, 46, 3.2, "#9aa0b0"); rr(-10, -12, 20, 18, 4); fill("#c82a3a"); ell(0, -26, 22, 13); fill("#ef3b3b"); ell(-8, -30, 6, 3); fill("rgba(255,255,255,.45)", false); },
    wig() { ell(0, 14, 22, 28); fill("#ece6f2"); rr(-10, 38, 20, 10, 3); fill("#c9bfd6");
      [[-26, 8], [-30, -8], [-24, -24], [-12, -34], [4, -36], [18, -30], [28, -16], [30, 2], [26, 16], [-26, 22]].forEach(([x, y]) => { circ(x, y, 12); fill("#ff5ab0"); }); circ(0, -18, 16); fill("#ff5ab0"); },
    zip() { rr(-30, -46, 26, 92, 4); fill("#3d8bff"); rr(4, -46, 26, 92, 4); fill("#3d8bff");
      for (let y = -42; y < 44; y += 8) { rr(-7, y, 8, 5, 1.5); fill("#c9cdd8", false); rr(-1, y + 4, 8, 5, 1.5); fill("#c9cdd8", false); }
      rr(-9, -8, 18, 18, 5); fill("#c9cdd8"); rr(-5, 8, 10, 22, 4); fill("#9aa0b0"); },
    six() { c.font = `900 104px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      c.lineWidth = 9; c.strokeStyle = INK; c.strokeText("6", 0, 4); c.fillStyle = "#8e5bd6"; c.fillText("6", 0, 4); },
    dog() { ell(-28, -4, 11, 24, 0.25); fill("#8b5a3c"); ell(28, -4, 11, 24, -0.25); fill("#8b5a3c"); ell(0, 4, 30, 30); fill("#c98b4f");
      ell(0, 18, 15, 11); fill("#f2d5ac"); ell(0, 11, 6, 4.5); fill(INK, false); eye(-12, -4); eye(12, -4); P(); c.moveTo(0, 15); c.lineTo(0, 20); strk(2.5); ell(0, 27, 5, 6); fill("#ff7aa2"); },
    pot() { [-1, 1].forEach(s => { P(); c.arc(s * 30, -40, 6, 0, 0); }); [[-12, -34], [0, -40], [12, -34]].forEach(([x, y]) => { P(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 6, x, y - 12); strk(2.5, "#9aa6b8"); });
      rr(-50, -6, 14, 8, 4); fill("#5c6578"); rr(36, -6, 14, 8, 4); fill("#5c6578"); rr(-36, -14, 72, 50, 10); fill("#9aa6b8"); rr(-42, -20, 84, 10, 5); fill("#7f8ba0"); ell(-18, 8, 5, 12); fill("rgba(255,255,255,.35)", false); },
    fox() { poly([[-40, -12], [-30, -46], [-10, -24], [10, -24], [30, -46], [40, -12], [0, 34]]); fill("#ff8a2b");
      poly([[-30, -38], [-26, -24], [-20, -28]]); fill("#7a3f10", false); poly([[30, -38], [26, -24], [20, -28]]); fill("#7a3f10", false);
      poly([[-38, -8], [-6, 12], [0, 34]]); fill("#fff"); poly([[38, -8], [6, 12], [0, 34]]); fill("#fff"); eye(-14, -6); eye(14, -6); circ(0, 30, 5); fill(INK, false); },
    box() { poly([[-36, -6], [20, -6], [20, 40], [-36, 40]]); fill("#d9a066"); poly([[-36, -6], [-18, -24], [38, -24], [20, -6]]); fill("#e8b87a"); poly([[20, -6], [38, -24], [38, 22], [20, 40]]); fill("#c08850");
      poly([[-14, -6], [4, -24], [14, -24], [-4, -6]]); fill("#f4dcae", false); rr(-18, 4, 20, 12, 2); fill("#fff7e6"); },
    log() { rr(-44, -18, 78, 38, 18); fill("#a0673a"); line(-30, -6, -6, -6, 2.4, "rgba(42,36,64,.4)"); line(-20, 8, 8, 8, 2.4, "rgba(42,36,64,.4)"); ell(34, 1, 13, 19); fill("#e8c08a"); ell(34, 1, 7, 11); fill("rgba(0,0,0,0)"); ell(34, 1, 2.5, 4); fill("rgba(0,0,0,0)");
      ell(-12, -24, 8, 4, -0.4); fill("#3fbf5a"); },
    mop() { line(0, -48, 0, 10, 6, "#c98b4f"); P(); c.moveTo(-18, 12); c.lineTo(18, 12); c.quadraticCurveTo(34, 30, 30, 46); c.lineTo(-30, 46); c.quadraticCurveTo(-34, 30, -18, 12); fill("#bfe6ff");
      [-20, -10, 0, 10, 20].forEach(x => line(x * 0.6, 18, x, 44, 2, "rgba(42,36,64,.35)")); rr(-18, 6, 36, 10, 3); fill("#3d8bff"); },
    bus() { rr(-48, -28, 96, 52, 10); fill("#ffc83d"); [-40, -20, 0].forEach(x => { rr(x, -20, 16, 15, 3); fill("#cfeaff"); }); rr(22, -20, 18, 34, 3); fill("#cfeaff"); line(-46, 2, 18, 2, 3); rr(40, -20, 6, 12, 2); fill("#cfeaff");
      circ(-26, 26, 11); fill(INK); circ(26, 26, 11); fill(INK); circ(-26, 26, 4); fill("#ccc", false); circ(26, 26, 4); fill("#ccc", false); circ(-44, 12, 3); fill("#ef3b3b", false); },
    cup() { ell(0, 34, 42, 8); fill("#fff"); P(); c.arc(30, 2, 12, -Math.PI / 2, Math.PI / 2); strk(7, INK); P(); c.arc(30, 2, 12, -Math.PI / 2, Math.PI / 2); strk(3, "#3d8bff");
      P(); c.moveTo(-32, -16); c.lineTo(32, -16); c.quadraticCurveTo(30, 30, 0, 30); c.quadraticCurveTo(-30, 30, -32, -16); fill("#3d8bff"); ell(0, -16, 32, 5); fill("#8b5a3c"); circ(-10, 6, 4); fill("#fff", false); circ(4, 12, 4); fill("#fff", false);
      [[-10, -26], [6, -28]].forEach(([x, y]) => { P(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 6, x, y - 14); strk(2.5, "#9aa6b8"); }); },
    bug() { line(-6, -34, -16, -46, 2.4); line(6, -34, 16, -46, 2.4); [-1, 1].forEach(s => [-6, 8, 22].forEach(y => line(s * 26, y, s * 40, y + 4, 3)));
      circ(0, 6, 32); fill("#ef3b3b"); P(); c.moveTo(-14, -24); c.arc(0, -24, 14, Math.PI, 0); c.closePath(); fill(INK); line(0, -24, 0, 38, 3);
      [[-14, -4], [-18, 16], [-6, 28], [14, -4], [18, 16], [6, 28]].forEach(([x, y]) => { circ(x, y, 5); fill(INK, false); }); circ(-5, -28, 2.6); fill("#fff", false); circ(5, -28, 2.6); fill("#fff", false); },
    mug() { P(); c.moveTo(24, -16); c.bezierCurveTo(48, -16, 48, 22, 24, 22); strk(11, INK); P(); c.moveTo(24, -16); c.bezierCurveTo(48, -16, 48, 22, 24, 22); strk(6, "#ff5468");
      rr(-30, -32, 56, 70, 9); fill("#ff5468"); P(); c.moveTo(-2, 0); c.bezierCurveTo(-16, -12, -16, 12, -2, 16); c.bezierCurveTo(12, 12, 12, -12, -2, 0); fill("#fff"); },
    nut() { rr(-3, -48, 6, 12, 3); fill("#8b5a3c"); P(); c.moveTo(-26, -6); c.bezierCurveTo(-30, 30, -6, 44, 0, 46); c.bezierCurveTo(6, 44, 30, 30, 26, -6); c.closePath(); fill("#d9a066");
      P(); c.moveTo(-32, -4); c.arc(0, -4, 32, Math.PI, 0); c.closePath(); fill("#8b5a3c"); for (let x = -24; x <= 24; x += 8) line(x, -30 + Math.abs(x) * 0.4, x + 6, -6, 1.4, "rgba(255,255,255,.3)"); ell(-10, 14, 4, 9); fill("rgba(255,255,255,.35)", false); },
    rug() { [-1, 1].forEach(s => { for (let y = -22; y <= 22; y += 6) line(s * 44, y, s * 50, y, 2.2); });
      rr(-44, -28, 88, 56, 6); fill("#ff7a45"); rr(-36, -20, 72, 40, 4); fill("#ffd23f"); poly([[0, -16], [20, 0], [0, 16], [-20, 0]]); fill("#3d8bff"); circ(0, 0, 4); fill("#fff", false); },
    frog() { circ(-17, -16, 13); fill("#3fbf5a"); circ(17, -16, 13); fill("#3fbf5a"); ell(-30, 34, 12, 6); fill("#3fbf5a"); ell(30, 34, 12, 6); fill("#3fbf5a");
      ell(0, 12, 38, 26); fill("#3fbf5a"); ell(0, 20, 22, 14); fill("#a8e6a0", false); circ(-17, -18, 7); fill("#fff"); circ(17, -18, 7); fill("#fff"); eye(-17, -18, 3.5); eye(17, -18, 3.5); P(); c.arc(0, -2, 18, 0.25, Math.PI - 0.25); strk(3); },
    crab() { [-1, 1].forEach(s => { [0, 10, 20].forEach(y => { P(); c.moveTo(s * 26, 10 + y * 0.6); c.quadraticCurveTo(s * 42, 8 + y, s * 44, 22 + y); strk(3.2); });
        line(s * 22, -2, s * 34, -18, 4); circ(s * 38, -26, 13); fill("#ff5a4a"); poly([[s * 36, -28], [s * 52, -40], [s * 50, -22]]); fill("#fff4f0", false);
        line(s * 9, -10, s * 12, -26, 2.6); circ(s * 12, -28, 5); fill("#fff"); circ(s * 12, -28, 2.4); fill(INK, false); });
      ell(0, 8, 30, 20); fill("#ff5a4a"); smile(0, 8, 8); },
    drum() { line(-34, -46, 4, -22, 4, "#a0673a"); line(34, -46, -4, -22, 4, "#a0673a"); circ(-34, -46, 4); fill("#fff7e6"); circ(34, -46, 4); fill("#fff7e6");
      P(); c.moveTo(-34, -12); c.lineTo(-34, 30); c.ellipse(0, 30, 34, 10, 0, Math.PI, 0, true); c.lineTo(34, -12); c.closePath(); fill("#ff5468");
      P(); for (let i = 0; i <= 6; i++) { const x = -34 + i * 68 / 6; c.lineTo(x, i % 2 ? 30 : -6); } strk(2.4, "#ffd23f"); ell(0, -12, 34, 10); fill("#fff7e6"); },
    flag() { rr(-34, 40, 18, 6, 3); fill("#8b5a3c"); line(-26, -44, -26, 42, 5, "#8b5a3c"); circ(-26, -46, 5); fill("#ffd23f");
      P(); c.moveTo(-24, -42); c.bezierCurveTo(-4, -50, 12, -34, 40, -42); c.lineTo(40, -2); c.bezierCurveTo(12, 6, -4, -10, -24, -2); c.closePath(); fill("#3d8bff"); star(8, -22, 10, "#fff"); },
    tent() { line(0, -40, 0, -50, 2.6); poly([[0, -50], [14, -46], [0, -42]]); fill("#ef3b3b"); line(-48, 38, 48, 38, 3, "#3fbf5a");
      poly([[-46, 36], [0, -40], [46, 36]]); fill("#ff9a1f"); poly([[-14, 36], [0, 2], [14, 36]]); fill("#7a3f10"); line(0, -40, 0, 2, 2.4, "rgba(42,36,64,.4)"); },
    hand() { [[-24, -34, 36], [-11, -44, 46], [2, -42, 44], [15, -34, 36]].forEach(([x, y, h]) => { rr(x, y, 11, h + 6, 5.5); fill(SKIN); });
      c.save(); c.translate(-24, 14); c.rotate(-0.9); rr(-5, -26, 11, 30, 5.5); fill(SKIN); c.restore(); rr(-25, -4, 51, 46, 16); fill(SKIN); P(); c.arc(-4, 22, 4, 0, 0); },
    lamp() { [-1, 1].forEach(s => line(s * 40, -24, s * 48, -26, 3, "#ffd23f")); line(0, -46, 0, -50, 3, "#ffd23f"); ell(0, 36, 26, 8); fill("#a0673a"); rr(-4, -8, 8, 42, 2); fill("#8b5a3c");
      poly([[-24, -40], [24, -40], [38, -6], [-38, -6]]); fill("#ffd23f"); line(-20, -30, 20, -30, 2.2, "rgba(255,255,255,.6)"); },
    ship() { P(); for (let x = -50; x <= 50; x += 10) c.lineTo(x, 38 + (x / 10 % 2 ? 4 : 0)); strk(3, "#3d8bff"); P(); c.moveTo(-8, -48); c.quadraticCurveTo(-18, -54, -10, -60); strk(3, "#c9cdd8");
      rr(-4, -42, 16, 26, 3); fill("#ffd23f"); rr(-4, -36, 16, 6, 0); fill("#ef3b3b", false); rr(-28, -18, 48, 22, 3); fill("#fff"); [-18, -6, 6].forEach(x => { circ(x, -7, 3.5); fill("#bfe0ff"); });
      poly([[-48, 2], [48, 2], [34, 32], [-36, 32]]); fill("#ef3b3b"); line(-44, 12, 44, 12, 3, "#fff"); },
    sock() { P(); c.moveTo(-16, -40); c.lineTo(14, -40); c.lineTo(14, 4); c.lineTo(32, 16); c.quadraticCurveTo(48, 26, 40, 40); c.quadraticCurveTo(34, 46, 20, 42); c.lineTo(-10, 26); c.quadraticCurveTo(-18, 20, -16, 6); c.closePath(); fill("#8e5bd6");
      line(-15, -18, 13, -18, 4, "#ffd23f"); line(-15, -6, 13, -6, 4, "#ffd23f"); rr(-18, -48, 34, 12, 4); fill("#fff"); },
    chick() { circ(0, 2, 30); fill("#ffd23f"); P(); c.moveTo(-4, -28); c.quadraticCurveTo(-2, -42, 6, -40); strk(3);
      ell(-24, 16, 8, 11, 0.5); fill("#ffc21a"); poly([[-6, 4], [6, 4], [0, 14]]); fill("#ff9a1f"); eye(-10, -6, 3.5); eye(10, -6, 3.5); ell(-18, 6, 4, 2.4); fill("rgba(255,120,140,.5)", false);
      poly([[-34, 14], [-24, 22], [-14, 14], [-4, 22], [6, 14], [16, 22], [26, 14], [34, 18], [30, 40], [-30, 40]]); fill("#fff7e6"); },
    bath() { [[-14, -22, 9], [2, -30, 12], [18, -20, 8], [-28, -16, 7], [30, -14, 6]].forEach(([x, y, r]) => { circ(x, y, r); fill("#e6f6ff"); });
      line(-42, -12, -42, -38, 5, "#9aa6b8"); line(-42, -38, -30, -38, 5, "#9aa6b8"); circ(-34, 40, 5); fill("#9aa6b8"); circ(34, 40, 5); fill("#9aa6b8");
      P(); c.moveTo(-44, -6); c.lineTo(44, -6); c.quadraticCurveTo(44, 36, 18, 36); c.lineTo(-18, 36); c.quadraticCurveTo(-44, 36, -44, -6); fill("#fff"); rr(-48, -12, 96, 9, 4); fill("#7fd0f0"); }
  });

  /* ---------- more animals for Memory Match ---------- */
  Object.assign(D, {
    cow() { ell(-34, -14, 12, 7, -0.3); fill("#fff"); ell(34, -14, 12, 7, 0.3); fill("#fff"); poly([[-18, -30], [-24, -44], [-12, -32]]); fill("#f2d5ac"); poly([[18, -30], [24, -44], [12, -32]]); fill("#f2d5ac");
      ell(0, -2, 28, 32); fill("#fff"); c.save(); ell(0, -2, 28, 32); c.clip(); ell(-20, -18, 12, 10); fill(INK, false); ell(18, 4, 10, 14); fill(INK, false); c.restore();
      ell(0, 20, 22, 14); fill("#ffb3c7"); ell(-7, 20, 3, 4); fill(INK, false); ell(7, 20, 3, 4); fill(INK, false); eye(-11, -6); eye(11, -6); },
    sheep() { [[-24, -20], [-8, -30], [10, -30], [26, -20], [32, -2], [26, 16], [-26, 16], [-32, -2], [0, 24], [-14, 26], [14, 26]].forEach(([x, y]) => { circ(x, y, 14); fill("#fff"); }); circ(0, -4, 22); fill("#fff", false);
      ell(-22, -2, 9, 5, 0.4); fill("#5b5570"); ell(22, -2, 9, 5, -0.4); fill("#5b5570"); ell(0, 4, 15, 20); fill("#5b5570"); circ(-6, 0, 3.2); fill("#fff", false); circ(6, 0, 3.2); fill("#fff", false); circ(-6, 0, 1.6); fill(INK, false); circ(6, 0, 1.6); fill(INK, false); smile(0, 10, 5); },
    owl() { poly([[-26, -30], [-20, -46], [-10, -32]]); fill("#8b5a3c"); poly([[26, -30], [20, -46], [10, -32]]); fill("#8b5a3c"); ell(0, 6, 32, 40); fill("#a0673a"); ell(0, 18, 20, 24); fill("#f2d5ac", false);
      ell(-28, 12, 8, 18, 0.2); fill("#8b5a3c"); ell(28, 12, 8, 18, -0.2); fill("#8b5a3c"); circ(-13, -12, 12); fill("#fff"); circ(13, -12, 12); fill("#fff"); eye(-13, -12, 6); eye(13, -12, 6); poly([[-5, -2], [5, -2], [0, 8]]); fill("#ff9a1f");
      line(-8, 46, -8, 40, 3, "#ff9a1f"); line(8, 46, 8, 40, 3, "#ff9a1f"); },
    bear() { circ(-26, -26, 12); fill("#9b6234"); circ(26, -26, 12); fill("#9b6234"); circ(-26, -26, 5); fill("#d9a066", false); circ(26, -26, 5); fill("#d9a066", false); circ(0, 2, 34); fill("#9b6234");
      ell(0, 16, 15, 12); fill("#e8c08a"); ell(0, 10, 6, 4.5); fill(INK, false); eye(-13, -6); eye(13, -6); P(); c.moveTo(0, 14); c.lineTo(0, 19); strk(2.5); smile(-4, 18, 4); smile(4, 18, 4); },
    bunny() { ell(-12, -28, 9, 22, -0.15); fill("#f4f0f8"); ell(12, -28, 9, 22, 0.15); fill("#f4f0f8"); ell(-12, -28, 4, 15, -0.15); fill("#ffb3c7", false); ell(12, -28, 4, 15, 0.15); fill("#ffb3c7", false);
      circ(0, 14, 28); fill("#f4f0f8"); eye(-10, 8); eye(10, 8); poly([[-4, 16], [4, 16], [0, 21]]); fill("#ff7aa2"); rr(-5, 22, 10, 9, 2); fill("#fff"); line(0, 22, 0, 31, 1.5);
      [-1, 1].forEach(s => { line(s * 10, 19, s * 30, 15, 1.6); line(s * 10, 22, s * 30, 24, 1.6); }); },
    mouse() { circ(-24, -18, 17); fill("#a9a4b8"); circ(24, -18, 17); fill("#a9a4b8"); circ(-24, -18, 10); fill("#ffb3c7", false); circ(24, -18, 10); fill("#ffb3c7", false);
      ell(0, 10, 26, 24); fill("#a9a4b8"); eye(-10, 4); eye(10, 4); circ(0, 18, 4.5); fill("#ff7aa2"); [-1, 1].forEach(s => { line(s * 8, 18, s * 32, 12, 1.6); line(s * 8, 21, s * 32, 24, 1.6); }); },
    penguin() { ell(-12, 44, 10, 5); fill("#ff9a1f"); ell(12, 44, 10, 5); fill("#ff9a1f"); ell(-30, 8, 8, 20, 0.35); fill("#2f3550"); ell(30, 8, 8, 20, -0.35); fill("#2f3550");
      ell(0, 4, 28, 40); fill("#2f3550"); P(); c.moveTo(0, -20); c.bezierCurveTo(-26, -20, -22, 42, 0, 42); c.bezierCurveTo(22, 42, 26, -20, 0, -20); fill("#fff", false); circ(-9, -20, 6); fill("#fff", false); circ(9, -20, 6); fill("#fff", false);
      eye(-9, -20, 3.5); eye(9, -20, 3.5); poly([[-6, -12], [6, -12], [0, -4]]); fill("#ff9a1f"); },
    turtle() { [[-26, 22], [-8, 26], [10, 26], [26, 22]].forEach(([x, y]) => { ell(x, y, 8, 10); fill("#7bd36a"); }); circ(36, 2, 13); fill("#7bd36a"); eye(40, -2, 3); smile(38, 4, 4);
      P(); c.moveTo(-40, 16); c.bezierCurveTo(-40, -40, 34, -40, 34, 16); c.closePath(); fill("#3fa34d"); [[-14, -8], [8, -8], [-26, 8], [-2, 8], [20, 8]].forEach(([x, y]) => { P(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); } c.closePath(); fill("#8fd47c"); }); line(-40, 16, 34, 16, 3.2); },
    elephant() { ell(-30, -2, 20, 26, -0.15); fill("#a9b4c8"); ell(30, -2, 20, 26, 0.15); fill("#a9b4c8"); ell(-30, -2, 12, 17, -0.15); fill("#ffc4d4", false); ell(30, -2, 12, 17, 0.15); fill("#ffc4d4", false);
      circ(0, -6, 26); fill("#a9b4c8"); P(); c.moveTo(-9, 4); c.bezierCurveTo(-10, 30, -2, 42, 12, 40); c.lineTo(12, 30); c.bezierCurveTo(6, 32, 6, 22, 9, 4); c.closePath(); fill("#a9b4c8");
      poly([[-14, 10], [-22, 20], [-16, 10]]); fill("#fff"); poly([[14, 10], [22, 20], [16, 10]]); fill("#fff"); eye(-10, -10); eye(10, -10); },
    monkey() { circ(-30, -2, 11); fill("#9b6234"); circ(30, -2, 11); fill("#9b6234"); circ(-30, -2, 6); fill("#f2d5ac", false); circ(30, -2, 6); fill("#f2d5ac", false); circ(0, -2, 30); fill("#9b6234");
      P(); c.moveTo(0, -12); c.arc(-9, -8, 10, -0.5, Math.PI + 1.2, true); c.lineTo(-18, 14); c.bezierCurveTo(-18, 34, 18, 34, 18, 14); c.arc(9, -8, 10, -1.9, Math.PI + 0.5, false); c.closePath(); fill("#f2d5ac");
      eye(-9, -8); eye(9, -8); circ(-3, 10, 1.8); fill(INK, false); circ(3, 10, 1.8); fill(INK, false); smile(0, 14, 9); },
    bee() { ell(-12, -22, 13, 17, -0.4); fill("rgba(200,235,255,.9)"); ell(12, -22, 13, 17, 0.4); fill("rgba(200,235,255,.9)"); poly([[34, 6], [46, 8], [34, 12]]); fill(INK);
      ell(0, 8, 34, 24); fill("#ffd23f"); c.save(); ell(0, 8, 34, 24); c.clip(); [-8, 8, 24].forEach(x => { c.fillStyle = INK; c.fillRect(x - 4, -20, 8, 60); }); c.restore(); ell(0, 8, 34, 24); fill("rgba(0,0,0,0)");
      circ(-24, 4, 5); fill("#fff"); circ(-24, 4, 2.6); fill(INK, false); smile(-22, 10, 5); line(-26, -14, -34, -28, 2.4); line(-20, -14, -22, -30, 2.4); },
    whale() { [[-4, -34], [4, -40], [12, -34]].forEach(([x, y], i) => { circ(x, y, 4); fill("#9fdcff"); }); line(4, -30, 4, -20, 3, "#9fdcff");
      P(); c.moveTo(-44, 10); c.bezierCurveTo(-46, -24, 24, -28, 34, 0); c.bezierCurveTo(38, 6, 40, 4, 42, -10); c.lineTo(50, -16); c.lineTo(48, 4); c.lineTo(50, 22); c.lineTo(42, 16); c.bezierCurveTo(34, 30, -40, 40, -44, 10); fill("#3d8bff");
      P(); c.moveTo(-42, 14); c.bezierCurveTo(-30, 30, 10, 30, 30, 14); c.bezierCurveTo(10, 22, -20, 22, -42, 14); fill("#cfeaff", false); eye(-22, -2); smile(-28, 6, 6); }
  });
  function draw(ctx, id, x, y, size) { if (!D[id]) return; c = ctx; c.save(); c.translate(x, y); c.scale(size / 100, size / 100); c.lineJoin = "round"; D[id](); c.restore(); }
  // n pictures in neat rows inside a w × h box centred at (x, y); lit = how many have been counted (glow)
  function count(ctx, id, n, x, y, w, h, lit = n) {
    if (n === 0) return;
    const cols = n <= 3 ? n : n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5, rows = Math.ceil(n / cols), s = Math.min(w / cols, h / rows) * 0.9;
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), q = i - r * cols;
      const px = x + (q - (inRow - 1) / 2) * s / 0.9, py = y + (r - (rows - 1) / 2) * s / 0.9;
      ctx.save(); ctx.globalAlpha = i < lit ? 1 : 0.35; draw(ctx, id, px, py, s * (i === lit - 1 ? 1.08 : 1)); ctx.restore();
    }
  }
  return { draw, count, ids: Object.keys(D) };
})();
