/* ABC TRACE — a picture for every letter, drawn in code in a friendly sticker style (thick dark outline, flat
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
