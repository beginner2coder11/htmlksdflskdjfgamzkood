/* SPOT THE DIFFERENCE — the pictures and the difference maker. Everything is drawn in code.
   A picture is a scene (background) plus objects (trees, boats, cats, rockets…). Each object kind knows its
   size, the colours it may have, whether it can be mirrored and whether it has a small "detail" that can be
   taken away (apples on a tree, a chimney on a house). make() builds one scene, then changes some objects
   in one of the two pictures: removes or adds one, recolours, resizes, mirrors, moves it or takes away a
   detail. Objects never overlap, so every difference is in plain sight. The same seed = the same puzzle.
   All coordinates are in a 400×300 picture. */
window.Scenes = (() => {
  const C = window.GAME_CONFIG;
  const W = 400, H = 300;

  /* ---------- drawing helpers ---------- */
  const TAU = Math.PI * 2;
  function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function rrect(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); }
  function poly(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
  function line(c, x1, y1, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function star(c, x, y, r1, r2, n, col, rot = -Math.PI / 2) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); }
  const OUT = "rgba(40,30,50,.18)";
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(Math.min(255, Math.max(0, r * f))); g = Math.round(Math.min(255, Math.max(0, g * f))); b = Math.round(Math.min(255, Math.max(0, b * f))); return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };

  /* ---------- object kinds: r = size (radius), pal = colours, flip = can be mirrored, det = has a removable detail.
     draw(c, o) draws around (0,0) in a box of about ±r; o.c = colour, o.d = detail shown ---------- */
  const K = {
    tree: { r: 38, pal: ["#4caf50", "#7cc242", "#2e8b57", "#9ccc65"], det: 1, draw(c, o) { rect(c, -5, 8, 10, 30, "#8d5a3b"); circ(c, -14, 6, 17, shade(o.c, .9)); circ(c, 14, 6, 17, shade(o.c, .9)); circ(c, 0, -10, 24, o.c); if (o.d) { circ(c, -10, -8, 4, "#e53935"); circ(c, 9, -16, 4, "#e53935"); circ(c, 12, 4, 4, "#e53935"); } } },
    pine: { r: 38, pal: ["#2e7d32", "#43a047", "#1b5e20", "#5d9c59"], det: 1, draw(c, o) { rect(c, -4, 26, 8, 12, "#7b4a2e"); poly(c, [0, -38, -18, -8, 18, -8], o.c); poly(c, [0, -24, -24, 10, 24, 10], shade(o.c, .92)); poly(c, [0, -8, -30, 28, 30, 28], o.c); if (o.d) star(c, 0, -38, 8, 3.5, 5, "#ffd54f"); } },
    flower: { r: 15, pal: ["#ff6f91", "#ffb300", "#ab47bc", "#ef5350", "#42a5f5", "#ffffff"], det: 1, draw(c, o) { line(c, 0, 15, 0, -2, 2.5, "#43a047"); if (o.d) ell(c, 5, 7, 5, 2.5, "#66bb6a", -.5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(c, Math.cos(a) * 6, -6 + Math.sin(a) * 6, 5, o.c); } circ(c, 0, -6, 4, "#ffd54f"); } },
    bush: { r: 22, pal: ["#66bb6a", "#43a047", "#8bc34a", "#2e7d32"], det: 1, draw(c, o) { circ(c, -11, 6, 12, shade(o.c, .9)); circ(c, 11, 6, 12, shade(o.c, .9)); circ(c, 0, -3, 15, o.c); if (o.d) { circ(c, -6, -4, 3, "#d81b60"); circ(c, 6, 3, 3, "#d81b60"); circ(c, -1, 8, 3, "#d81b60"); } } },
    cloud: { r: 30, pal: ["#ffffff", "#e3f2fd", "#ffe0ec"], flip: 1, draw(c, o) { circ(c, -14, 4, 13, o.c); circ(c, 2, -5, 16, o.c); circ(c, 18, 4, 11, o.c); rrect(c, -26, 3, 52, 13, 6, o.c); } },
    sun: { r: 22, pal: ["#ffca28", "#ff9800", "#ffeb3b"], det: 1, draw(c, o) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(c, Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 22, Math.sin(a) * 22, 3, o.c); } circ(c, 0, 0, 13, o.c); if (o.d) { circ(c, -4, -2, 1.6, "#5d4037"); circ(c, 4, -2, 1.6, "#5d4037"); c.strokeStyle = "#5d4037"; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 2, 5, .3, Math.PI - .3); c.stroke(); } } },
    butterfly: { r: 12, pal: ["#ff7043", "#ab47bc", "#29b6f6", "#ec407a", "#ffca28"], det: 1, draw(c, o) { ell(c, -7, -4, 7, 6, o.c, -.4); ell(c, 7, -4, 7, 6, o.c, .4); ell(c, -5, 5, 5, 4, shade(o.c, .85)); ell(c, 5, 5, 5, 4, shade(o.c, .85)); rrect(c, -1.5, -8, 3, 16, 1.5, "#3e2723"); if (o.d) { circ(c, -7, -4, 2, "#fff"); circ(c, 7, -4, 2, "#fff"); } } },
    bird: { r: 11, pal: ["#42a5f5", "#ef5350", "#ffca28", "#8d6e63", "#66bb6a"], flip: 1, det: 1, draw(c, o) { ell(c, 0, 0, 10, 8, o.c); ell(c, -2, 1, 6, 4, shade(o.c, .82), -.3); poly(c, [9, -2, 15, 0, 9, 2], "#ff9800"); circ(c, 5, -3, 1.6, "#222"); if (o.d) poly(c, [-9, -2, -15, -6, -14, 2], shade(o.c, .82)); } },
    fence: { r: 32, pal: ["#d7a86e", "#ffffff", "#a1887f"], det: 1, draw(c, o) { for (let i = 0; i < 4; i++) { const x = -28 + i * 17; poly(c, [x, 14, x, -10, x + 4, -15, x + 8, -10, x + 8, 14], o.c); } rect(c, -30, -4, 60, 4, shade(o.c, .85)); if (o.d) rect(c, -30, 6, 60, 4, shade(o.c, .85)); } },
    mushroom: { r: 14, pal: ["#e53935", "#8d6e63", "#ff9800", "#7e57c2"], det: 1, draw(c, o) { rrect(c, -4, 0, 8, 13, 3, "#fff3e0"); c.fillStyle = o.c; c.beginPath(); c.arc(0, 2, 14, Math.PI, 0); c.closePath(); c.fill(); if (o.d) { circ(c, -6, -4, 2.2, "#fff"); circ(c, 3, -8, 2.2, "#fff"); circ(c, 7, -2, 1.8, "#fff"); } } },
    house: { r: 36, pal: ["#ffcc80", "#90caf9", "#f48fb1", "#c5e1a5", "#fff59d"], flip: 1, det: 1, draw(c, o) { if (o.d) rect(c, 12, -30, 8, 16, "#8d6e63"); rect(c, -26, -6, 52, 40, o.c); poly(c, [-32, -4, 0, -32, 32, -4], "#c0504d"); rect(c, -16, 12, 12, 22, "#795548"); rect(c, 4, 6, 14, 12, "#e3f2fd"); line(c, 11, 6, 11, 18, 1.5, "#fff"); } },
    rock: { r: 15, pal: ["#9e9e9e", "#8d8d8d", "#a1887f", "#b0bec5"], flip: 1, det: 1, draw(c, o) { ell(c, 0, 4, 15, 10, o.c); ell(c, -4, 0, 9, 7, shade(o.c, 1.1)); if (o.d) ell(c, 6, -2, 6, 3, "#7cb342"); } },
    umbrella: { r: 32, pal: ["#ef5350", "#42a5f5", "#ffca28", "#ab47bc", "#26a69a"], flip: 1, det: 1, draw(c, o) { line(c, 4, -14, -4, 30, 3, "#6d4c41"); c.save(); c.rotate(.18); c.fillStyle = o.c; c.beginPath(); c.arc(0, -6, 30, Math.PI, 0); c.closePath(); c.fill(); if (o.d) { c.fillStyle = "#fff"; for (const a of [-1, 1]) { c.beginPath(); c.moveTo(0, -6); c.arc(0, -6, 30, Math.PI * 1.5 + a * .22 - .1, Math.PI * 1.5 + a * .22 + .1); c.closePath(); c.fill(); } } c.restore(); } },
    ball: { r: 11, pal: ["#ef5350", "#42a5f5", "#ffca28", "#66bb6a", "#ab47bc"], det: 1, draw(c, o) { circ(c, 0, 0, 11, o.c); c.save(); c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.clip(); rect(c, -12, -3, 24, 6, "#fff"); c.restore(); if (o.d) star(c, 0, 0, 3.5, 1.5, 5, o.c); } },
    shell: { r: 11, pal: ["#ffab91", "#f8bbd0", "#ffe0b2", "#d1c4e9"], flip: 1, det: 1, draw(c, o) { c.fillStyle = o.c; c.beginPath(); c.moveTo(0, 9); c.arc(0, 1, 11, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); rect(c, -3, 7, 6, 4, shade(o.c, .85)); if (o.d) for (let i = -2; i <= 2; i++) line(c, 0, 8, i * 4.5, -7, 1.2, shade(o.c, .75)); } },
    starfish: { r: 13, pal: ["#ff7043", "#ffb300", "#ec407a", "#ab47bc"], det: 1, draw(c, o) { star(c, 0, 0, 13, 6, 5, o.c); if (o.d) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * TAU; circ(c, Math.cos(a) * 7, Math.sin(a) * 7, 1.6, "#fff"); } } },
    crab: { r: 16, pal: ["#e53935", "#ff7043", "#8e24aa", "#1e88e5"], det: 1, draw(c, o) { for (const s of [-1, 1]) { line(c, s * 8, 4, s * 14, 10, 2, o.c); line(c, s * 10, -2, s * 16, -8, 2.5, o.c); circ(c, s * 16, -10, 4, o.c); } ell(c, 0, 2, 11, 8, o.c); if (o.d) { line(c, -3, -5, -3, -10, 1.5, "#333"); line(c, 3, -5, 3, -10, 1.5, "#333"); } circ(c, -3, -10, 2, "#fff"); circ(c, 3, -10, 2, "#fff"); } },
    boat: { r: 32, pal: ["#ef5350", "#1e88e5", "#fdd835", "#43a047"], flip: 1, det: 1, draw(c, o) { poly(c, [-28, 12, 28, 12, 20, 24, -20, 24], o.c); line(c, 0, 12, 0, -28, 2.5, "#6d4c41"); poly(c, [2, -26, 2, 8, 24, 8], "#fff"); poly(c, [-2, -20, -2, 8, -18, 8], "#f5f5f5"); if (o.d) poly(c, [0, -28, -12, -25, 0, -22], "#e53935"); } },
    palm: { r: 44, pal: ["#43a047", "#2e7d32", "#7cb342"], flip: 1, det: 1, draw(c, o) { c.strokeStyle = "#8d6e63"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(-4, 44); c.quadraticCurveTo(-8, 10, 6, -26); c.stroke(); for (const a of [-2.7, -2.1, -1.3, -.6, 0]) ell(c, 6 + Math.cos(a) * 16, -26 + Math.sin(a) * 9, 18, 5, o.c, a); if (o.d) { circ(c, 2, -22, 4, "#6d4c41"); circ(c, 10, -21, 4, "#6d4c41"); } } },
    castle: { r: 26, pal: ["#f2d08b", "#e8c37a", "#ffe0a3"], det: 1, draw(c, o) { rect(c, -24, 2, 48, 22, o.c); rect(c, -22, -14, 12, 18, shade(o.c, .95)); rect(c, 10, -14, 12, 18, shade(o.c, .95)); rect(c, -6, -22, 12, 26, o.c); for (const x of [-22, -18, -14, 10, 14, 18]) rect(c, x, -18, 3, 4, shade(o.c, .95)); rrect(c, -4, 12, 8, 12, 4, shade(o.c, .7)); if (o.d) { line(c, 0, -22, 0, -36, 1.5, "#6d4c41"); poly(c, [0, -36, 10, -33, 0, -30], "#e53935"); } } },
    window: { r: 32, pal: ["#ef9a9a", "#90caf9", "#a5d6a7", "#ffe082", "#ce93d8"], det: 1, draw(c, o) { rect(c, -26, -26, 52, 52, "#fff"); rect(c, -22, -22, 44, 44, "#b3e5fc"); circ(c, 8, -8, 6, "#fff59d"); rect(c, -1.5, -22, 3, 44, "#fff"); rect(c, -22, -1.5, 44, 3, "#fff"); if (o.d) { poly(c, [-30, -30, -12, -30, -24, 30, -30, 30], o.c); poly(c, [30, -30, 12, -30, 24, 30, 30, 30], o.c); } else rect(c, -30, -32, 60, 6, o.c); } },
    picture: { r: 22, pal: ["#8d6e63", "#ffb300", "#5c6bc0", "#e57373"], det: 1, draw(c, o) { rect(c, -22, -17, 44, 34, o.c); rect(c, -17, -12, 34, 24, "#e3f2fd"); poly(c, [-17, 12, -4, -4, 6, 6, 10, 0, 17, 12], "#66bb6a"); if (o.d) circ(c, 9, -5, 4, "#ffca28"); } },
    clock: { r: 17, pal: ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28"], det: 1, draw(c, o) { circ(c, 0, 0, 17, o.c); circ(c, 0, 0, 13, "#fff"); line(c, 0, 0, 0, -9, 2.2, "#333"); o.d ? line(c, 0, 0, 7, 0, 2.2, "#333") : line(c, 0, 0, -6, 5, 2.2, "#333"); circ(c, 0, 0, 1.8, "#333"); } },
    books: { r: 24, pal: ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28", "#ab47bc"], det: 1, draw(c, o) { rect(c, -26, 18, 52, 5, "#8d6e63"); const cols = [o.c, "#7e57c2", "#26a69a", "#ffa726"]; cols.forEach((col, i) => rect(c, -22 + i * 10, -10 + (i % 2) * 4, 9, 28 - (i % 2) * 4, col)); if (o.d) { c.save(); c.translate(19, 18); c.rotate(-.35); rect(c, 0, -24, 8, 24, "#ec407a"); c.restore(); } } },
    plant: { r: 24, pal: ["#e57373", "#ffb74d", "#64b5f6", "#ba68c8", "#f5f5f5"], det: 1, draw(c, o) { for (const a of [-.7, -.25, .25, .7]) ell(c, Math.sin(a) * 12, -6 - Math.cos(a) * 6, 5, 13, "#43a047", a); poly(c, [-13, 6, 13, 6, 10, 24, -10, 24], o.c); rect(c, -14, 4, 28, 5, shade(o.c, .85)); if (o.d) { circ(c, 0, -20, 5, "#ff4081"); circ(c, 0, -20, 2, "#ffeb3b"); } } },
    cat: { r: 20, pal: ["#ff9800", "#757575", "#fafafa", "#5d4037", "#212121"], flip: 1, det: 1, draw(c, o) { c.strokeStyle = o.c; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-12, 12); c.quadraticCurveTo(-24, 4, -18, -8); c.stroke(); ell(c, -2, 8, 13, 10, o.c); circ(c, 8, -6, 9, o.c); poly(c, [2, -12, 4, -20, 8, -14], o.c); poly(c, [10, -14, 14, -20, 15, -11], o.c); circ(c, 6, -7, 1.4, "#222"); circ(c, 11, -7, 1.4, "#222"); if (o.d) rect(c, 1, 1, 14, 3, "#e53935"); } },
    lamp: { r: 32, pal: ["#ffca28", "#ef5350", "#4db6ac", "#9575cd"], det: 1, draw(c, o) { ell(c, 0, 30, 10, 3, "#5d4037"); line(c, 0, 30, 0, -10, 3, "#5d4037"); poly(c, [-14, -6, 14, -6, 8, -30, -8, -30], o.c); if (o.d) { line(c, 6, -6, 6, 6, 1.2, "#5d4037"); circ(c, 6, 7, 2, "#5d4037"); } } },
    blocks: { r: 18, pal: ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28"], det: 1, draw(c, o) { rect(c, -18, 2, 16, 16, o.c); rect(c, 2, 2, 16, 16, "#7e57c2"); if (o.d) rect(c, -8, -14, 16, 16, "#26a69a"); c.fillStyle = "#fff"; c.font = "bold 11px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("A", -10, 10); c.fillText("B", 10, 10); } },
    fish: { r: 15, pal: ["#ff9800", "#ffeb3b", "#ef5350", "#ab47bc", "#26c6da"], flip: 1, det: 1, draw(c, o) { poly(c, [-10, 0, -20, -9, -20, 9], shade(o.c, .85)); ell(c, 0, 0, 14, 9, o.c); circ(c, 7, -2, 2, "#fff"); circ(c, 7.5, -2, 1, "#222"); if (o.d) rect(c, -3, -8, 4, 16, "#fff"); } },
    bubble: { r: 8, pal: ["#e1f5fe"], draw(c, o) { c.strokeStyle = o.c; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.stroke(); circ(c, -2, -2, 2, o.c); } },
    jelly: { r: 20, pal: ["#f48fb1", "#ce93d8", "#80deea", "#ffcc80"], det: 1, draw(c, o) { for (let i = -2; i <= 2; i++) { c.strokeStyle = o.c; c.lineWidth = 2; c.beginPath(); c.moveTo(i * 5, 0); c.quadraticCurveTo(i * 5 + 4, 10, i * 5, 20); c.stroke(); } c.fillStyle = o.c; c.beginPath(); c.arc(0, 2, 16, Math.PI, 0); c.closePath(); c.fill(); if (o.d) { circ(c, -6, -5, 2.5, "#fff"); circ(c, 5, -8, 2, "#fff"); } } },
    seaweed: { r: 28, pal: ["#43a047", "#2e7d32", "#7cb342", "#00897b"], flip: 1, det: 1, draw(c, o) { const n = o.d ? 3 : 2; for (let i = 0; i < n; i++) { const x = -8 + i * 8; c.strokeStyle = shade(o.c, 1 - i * .08); c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, 28); c.bezierCurveTo(x - 10, 10, x + 10, -6, x - 2, -26 + i * 6); c.stroke(); } } },
    coral: { r: 22, pal: ["#ff7043", "#ec407a", "#ab47bc", "#ffb74d"], flip: 1, det: 1, draw(c, o) { const br = [[0, 22, 0, -6], [0, 4, -12, -12], [0, 0, 10, -18], [-12, -12, -16, -22], [10, -18, 16, -10]]; if (o.d) br.push([-6, -6, -2, -22]); br.forEach(([a, b, x, y]) => line(c, a, b, x, y, 6, o.c)); } },
    chest: { r: 20, pal: ["#8d6e63", "#6d4c41", "#a1887f"], det: 1, draw(c, o) { if (o.d) { circ(c, -6, -10, 4, "#ffd54f"); circ(c, 3, -12, 4, "#ffca28"); circ(c, 9, -9, 4, "#ffd54f"); } rect(c, -18, -6, 36, 22, o.c); rrect(c, -18, -14, 36, 10, 5, shade(o.c, 1.15)); rect(c, -3, -4, 6, 7, "#ffca28"); } },
    building: { r: 48, pal: ["#5c6bc0", "#8d6e63", "#78909c", "#ad5c7a", "#4db6ac"], det: 1, draw(c, o) { rect(c, -22, -40, 44, 88, o.c); for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) rect(c, -16 + k * 12, -32 + r * 13, 8, 8, (r * 3 + k + (o.seed || 0)) % 4 ? "#ffe082" : shade(o.c, .7)); if (o.d) { line(c, 0, -40, 0, -54, 2, "#90a4ae"); circ(c, 0, -55, 2.5, "#ef5350"); } } },
    moon: { r: 18, pal: ["#fff59d", "#fffde7", "#ffe082"], flip: 1, draw(c, o) { c.save(); c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.arc(7, -5, 14, 0, TAU, true); c.fillStyle = o.c; c.fill("evenodd"); c.restore(); } },
    star: { r: 11, pal: ["#fff176", "#ffffff", "#ffcc80", "#80deea"], draw(c, o) { star(c, 0, 0, 11, 4.5, 5, o.c); } },
    car: { r: 26, pal: ["#ef5350", "#42a5f5", "#ffca28", "#66bb6a", "#ab47bc"], flip: 1, det: 1, draw(c, o) { rrect(c, -26, -2, 52, 16, 6, o.c); rrect(c, -14, -14, 26, 14, 6, shade(o.c, .9)); rect(c, -10, -11, 8, 9, "#b3e5fc"); rect(c, 1, -11, 8, 9, "#b3e5fc"); circ(c, -14, 14, 6, "#333"); circ(c, 14, 14, 6, "#333"); circ(c, -14, 14, 2.5, "#bbb"); circ(c, 14, 14, 2.5, "#bbb"); if (o.d) circ(c, 24, 3, 3, "#fff59d"); } },
    lamppost: { r: 36, pal: ["#ffe082", "#fff59d", "#ffab91"], draw(c, o) { rect(c, -2, -24, 4, 60, "#37474f"); ell(c, 0, 36, 8, 3, "#37474f"); circ(c, 0, -28, 14, "rgba(255,240,170,.25)"); rrect(c, -7, -36, 14, 14, 4, o.c); } },
    planet: { r: 24, pal: ["#ff8a65", "#4fc3f7", "#ba68c8", "#81c784", "#ffd54f"], det: 1, draw(c, o) { circ(c, 0, 0, 16, o.c); ell(c, -4, -5, 6, 4, shade(o.c, 1.15)); if (o.d) { c.strokeStyle = "#fff59d"; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 25, 7, -.3, 0, TAU); c.stroke(); } } },
    rocket: { r: 30, pal: ["#ef5350", "#42a5f5", "#ab47bc", "#ffa726"], det: 1, draw(c, o) { if (o.d) poly(c, [-6, 20, 6, 20, 0, 34], "#ffca28"); poly(c, [-9, 4, -18, 20, -9, 18], o.c); poly(c, [9, 4, 18, 20, 9, 18], o.c); rrect(c, -9, -16, 18, 36, 8, "#eceff1"); poly(c, [-9, -14, 0, -30, 9, -14], o.c); circ(c, 0, -2, 5, "#4fc3f7"); } },
    ufo: { r: 24, pal: ["#9ccc65", "#ba68c8", "#4dd0e1", "#ff8a65"], det: 1, draw(c, o) { ell(c, 0, -6, 11, 10, "rgba(200,240,255,.9)"); ell(c, 0, 4, 24, 8, o.c); if (o.d) for (const x of [-14, 0, 14]) circ(c, x, 5, 2.5, "#fff59d"); } },
    comet: { r: 22, pal: ["#80deea", "#fff59d", "#f48fb1"], flip: 1, draw(c, o) { c.save(); c.globalAlpha = .55; poly(c, [6, -6, -24, -16, 6, 6], o.c); c.restore(); circ(c, 8, 0, 8, o.c); } },
    snowman: { r: 34, pal: ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28"], det: 1, draw(c, o) { circ(c, 0, 20, 14, "#fff"); circ(c, 0, -2, 11, "#fff"); circ(c, 0, -18, 8, "#fff"); rect(c, -9, -6, 18, 4, o.c); rect(c, -6, -34, 12, 9, "#333"); rect(c, -9, -26, 18, 3, "#333"); poly(c, [0, -18, 7, -16, 0, -15], "#ff9800"); if (o.d) { circ(c, 0, 14, 1.8, "#333"); circ(c, 0, 21, 1.8, "#333"); circ(c, 0, 28, 1.8, "#333"); } } },
    penguin: { r: 18, pal: ["#ef5350", "#42a5f5", "#66bb6a", "#ffca28"], flip: 1, det: 1, draw(c, o) { ell(c, 0, 4, 12, 15, "#263238"); ell(c, 2, 7, 7, 11, "#fff"); circ(c, 2, -10, 8, "#263238"); circ(c, 5, -11, 1.6, "#fff"); poly(c, [8, -9, 13, -8, 8, -6], "#ff9800"); rect(c, -7, -4, 15, 3, o.c); if (o.d) poly(c, [-6, -3, -10, 6, -3, 2], o.c); } },
    sheep: { r: 20, pal: ["#ffffff", "#eeeeee", "#fff8e1"], flip: 1, det: 1, draw(c, o) { line(c, -8, 8, -8, 18, 3, "#333"); line(c, 6, 8, 6, 18, 3, "#333"); for (const [x, y] of [[-10, 0], [0, -4], [8, 0], [-4, 6], [6, 6]]) circ(c, x, y, 8, o.c); ell(c, 15, -4, 6, 7, "#37474f"); if (o.d) circ(c, 12, 4, 3, "#ffca28"); } },
    cow: { r: 26, pal: ["#5d4037", "#212121", "#a1887f"], flip: 1, det: 1, draw(c, o) { for (const x of [-14, -6, 8, 14]) line(c, x, 8, x, 22, 3.5, "#fafafa"); rrect(c, -20, -8, 38, 20, 9, "#fafafa"); ell(c, -8, -2, 6, 5, o.c); ell(c, 8, 4, 5, 4, o.c); rrect(c, 14, -18, 14, 14, 6, "#fafafa"); ell(c, 22, -7, 6, 4, "#f8bbd0"); circ(c, 19, -13, 1.5, "#222"); if (o.d) circ(c, 16, 0, 3, "#ffca28"); } },
    barn: { r: 40, pal: ["#c62828", "#d84315", "#6d4c41"], flip: 1, det: 1, draw(c, o) { rect(c, -30, -8, 60, 46, o.c); poly(c, [-36, -6, -20, -30, 20, -30, 36, -6], shade(o.c, .75)); rect(c, -10, 12, 20, 26, "#fff"); line(c, -10, 12, 10, 38, 2, o.c); line(c, 10, 12, -10, 38, 2, o.c); if (o.d) { rect(c, -6, -20, 12, 10, "#fff"); rect(c, -4, -18, 8, 6, "#ffd54f"); } } },
    hay: { r: 15, pal: ["#ffd54f", "#ffca28", "#e6c15a"], det: 1, draw(c, o) { rrect(c, -16, -10, 32, 22, 5, o.c); if (o.d) { line(c, -6, -10, -6, 12, 1.5, shade(o.c, .7)); line(c, 6, -10, 6, 12, 1.5, shade(o.c, .7)); } } },
    chicken: { r: 13, pal: ["#ffffff", "#ffcc80", "#8d6e63"], flip: 1, det: 1, draw(c, o) { ell(c, -2, 3, 11, 9, o.c); circ(c, 7, -5, 6, o.c); poly(c, [12, -5, 16, -4, 12, -2], "#ff9800"); circ(c, 8, -6, 1.2, "#222"); if (o.d) { circ(c, 6, -11, 2.5, "#e53935"); circ(c, 9, -11, 2.5, "#e53935"); } line(c, -2, 11, -2, 14, 1.5, "#ff9800"); line(c, 3, 11, 3, 14, 1.5, "#ff9800"); } }
  };

  /* ---------- scenes: background + where each kind of object goes ---------- */
  function sky(c, a, b, y1 = H) { const g = c.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, y1); }
  const SCENES = {
    garden: { name: "Garden", zones: [{ y: [30, 85], n: [3, 4], kinds: ["cloud", "sun", "bird", "butterfly"] }, { y: [185, 262], n: [10, 13], kinds: ["tree", "flower", "flower", "bush", "mushroom", "house", "rock", "fence", "butterfly"] }],
      bg(c, p) { sky(c, "#9fd8ff", "#e6f6ff", 170); for (const h of p.hills) ell(c, h[0], 175, h[1], 40, "#9ed48a"); rect(c, 0, 165, W, H, "#7cc46a"); rect(c, 0, 235, W, H, "#72ba60"); } },
    beach: { name: "Beach", zones: [{ y: [28, 80], n: [3, 4], kinds: ["sun", "cloud", "bird", "bird"] }, { y: [128, 134], n: [1, 2], kinds: ["boat"] }, { y: [195, 268], n: [9, 12], kinds: ["umbrella", "ball", "shell", "starfish", "crab", "castle", "palm", "shell"] }],
      bg(c, p) { sky(c, "#8fd3ff", "#d9f3ff", 120); rect(c, 0, 118, W, 50, "#3fa7e0"); rect(c, 0, 118, W, 6, "#7cc8f0"); for (const x of p.waves) ell(c, x, 166, 26, 5, "#e8f6ff"); rect(c, 0, 166, W, H, "#f4dca0"); rect(c, 0, 250, W, H, "#ecd08d"); } },
    room: { name: "Cozy Room", zones: [{ y: [55, 150], n: [5, 6], kinds: ["window", "picture", "clock", "books", "picture"] }, { y: [228, 268], n: [6, 8], kinds: ["plant", "cat", "ball", "lamp", "blocks", "plant"] }],
      bg(c, p) { rect(c, 0, 0, W, H, p.wall); for (let x = 0; x < W; x += 26) rect(c, x, 0, 13, 205, "rgba(255,255,255,.18)"); rect(c, 0, 200, W, H, "#c9a27a"); rect(c, 0, 198, W, 6, "#a87f58"); for (let y = 220; y < H; y += 22) rect(c, 0, y, W, 2, "rgba(0,0,0,.08)"); } },
    sea: { name: "Under the Sea", zones: [{ y: [35, 190], n: [8, 10], kinds: ["fish", "fish", "jelly", "bubble", "fish"] }, { y: [232, 266], n: [6, 8], kinds: ["seaweed", "coral", "starfish", "shell", "crab", "rock", "chest"] }],
      bg(c, p) { sky(c, "#5fd0f7", "#1a6fc4"); for (const x of p.rays) { c.save(); c.globalAlpha = .12; poly(c, [x, 0, x + 30, 0, x - 40, 260, x - 90, 260], "#ffffff"); c.restore(); } rect(c, 0, 258, W, H, "#e8d29a"); ell(c, 120, 260, 140, 10, "#e8d29a"); ell(c, 330, 262, 120, 9, "#e8d29a"); } },
    town: { name: "Night Town", zones: [{ y: [25, 80], n: [5, 6], kinds: ["moon", "star", "star", "cloud", "star"] }, { y: [190, 202], n: [5, 6], kinds: ["building", "building", "tree"] }, { y: [255, 268], n: [3, 4], kinds: ["car", "lamppost", "car"] }],
      bg(c, p) { sky(c, "#14213f", "#3c4f80", 250); for (const s of p.dots) circ(c, s[0], s[1], 1, "rgba(255,255,255,.6)"); rect(c, 0, 248, W, H, "#2d3142"); rect(c, 0, 278, W, 3, "#f5f5f5"); } },
    space: { name: "Outer Space", zones: [{ y: [30, 270], n: [12, 14], kinds: ["planet", "planet", "rocket", "ufo", "comet", "star", "star", "moon"] }],
      bg(c, p) { sky(c, "#0b1030", "#232a5c"); for (const s of p.dots) circ(c, s[0], s[1], s[2], "rgba(255,255,255,.7)"); } },
    farm: { name: "Farm", zones: [{ y: [28, 80], n: [3, 4], kinds: ["sun", "cloud", "bird", "cloud"] }, { y: [190, 266], n: [10, 12], kinds: ["barn", "cow", "sheep", "hay", "chicken", "fence", "tree", "chicken", "flower"] }],
      bg(c, p) { sky(c, "#a7dcff", "#eaf7ff", 160); for (const h of p.hills) ell(c, h[0], 165, h[1], 30, "#b5d98a"); rect(c, 0, 158, W, H, "#8bc86a"); for (let y = 175; y < H; y += 26) rect(c, 0, y, W, 9, "rgba(255,255,255,.07)"); } },
    snow: { name: "Snow Day", zones: [{ y: [28, 85], n: [3, 4], kinds: ["cloud", "sun", "bird", "cloud"] }, { y: [190, 266], n: [9, 12], kinds: ["snowman", "pine", "pine", "house", "penguin", "rock", "fence", "penguin"] }],
      bg(c, p) { sky(c, "#bcdcf5", "#eef6ff", 175); for (const h of p.hills) ell(c, h[0], 180, h[1], 34, "#e3eef9"); rect(c, 0, 172, W, H, "#ffffff"); for (const s of p.dots) circ(c, s[0], s[1] * .6, 1.6, "#fff"); rect(c, 0, 240, W, H, "#f1f6fc"); } }
  };

  /* ---------- making a puzzle ---------- */
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (a, R) => a[Math.floor(R() * a.length)];
  const rad = o => K[o.k].r * o.s;
  const clear = (list, o, pad = 3, skip) => list.every(q => q === skip || q.id === (skip && skip.id) || Math.hypot(q.x - o.x, q.y - o.y) >= rad(q) + rad(o) + pad);
  const inside = o => o.x - rad(o) > 2 && o.x + rad(o) < W - 2 && o.y - rad(o) > 2 && o.y + rad(o) < H - 2;
  function newObj(R, kind, zone, sz, id) { const k = K[kind]; return { id, k: kind, s: (0.85 + R() * 0.3) * (sz.scale || 1), c: pick(k.pal, R), d: k.det ? R() < 0.75 : false, f: k.flip ? R() < 0.5 : false, x: 0, y: zone.y[0] + R() * (zone.y[1] - zone.y[0]), seed: Math.floor(R() * 4) }; }
  function place(list, o, R, zone, tries = 60) { for (let t = 0; t < tries; t++) { o.x = rad(o) + 4 + R() * (W - 2 * rad(o) - 8); o.y = zone.y[0] + R() * (zone.y[1] - zone.y[0]); if (inside(o) && clear(list, o, 6)) return true; } return false; }
  function build(sizeId, R, sceneId) {
    const sz = C.sizes[sizeId], sc = SCENES[sceneId], objs = []; let id = 0;
    const ONCE = ["sun", "moon"], once = k => ONCE.includes(k) && objs.some(o => o.k === k);
    for (const z of sc.zones) { const n = z.n[0] + Math.floor(R() * (z.n[1] - z.n[0] + 1)) + (sz.extra || 0); for (let i = 0; i < n; i++) { const kind = pick(z.kinds, R); if (once(kind)) continue; const o = newObj(R, kind, z, sz, id++); if (place(objs, o, R, z)) objs.push(o); } }
    const p = { hills: [[R() * W, 90 + R() * 60], [R() * W, 80 + R() * 70], [R() * W, 70 + R() * 60]], waves: [R() * W, R() * W, R() * W, R() * W], wall: pick(["#f6e3c8", "#e3eef9", "#f3e1ec", "#e6f2e0"], R), rays: [R() * W, R() * W, R() * W],
      dots: Array.from({ length: 50 }, () => [R() * W, R() * H, 0.6 + R() * 1.2]) };
    const A = objs.map(o => ({ ...o })), B = objs.map(o => ({ ...o })), diffs = [];
    const types = Object.entries(sz.types);
    const pickType = () => { let t = R() * types.reduce((a, [, v]) => a + v, 0); for (const [k, v] of types) { t -= v; if (t <= 0) return k; } return "remove"; };
    const far = (x, y, r) => diffs.every(d => Math.hypot(d.x - x, d.y - y) > d.r + Math.max(r, sz.hitMin) + 6);
    const used = new Set();
    for (let t = 0; t < 400 && diffs.length < sz.diffs; t++) {
      const type = pickType(), side = R() < 0.5 ? A : B, other = side === A ? B : A;
      if (type === "add") {
        const zone = pick(sc.zones, R), kind = pick(zone.kinds, R); if (once(kind)) continue;
        const o = newObj(R, kind, zone, sz, id++);
        if (rad(o) < sz.minR) continue;
        if (!place(objs.concat(side), o, R, zone, 40) || !far(o.x, o.y, rad(o))) continue;
        side.push(o); diffs.push({ x: o.x, y: o.y, r: Math.max(rad(o), sz.hitMin), type }); continue;
      }
      const base = pick(objs, R); if (used.has(base.id) || rad(base) < sz.minR || !far(base.x, base.y, rad(base))) continue;
      const k = K[base.k], o = side.find(q => q.id === base.id);
      let r = rad(base), cx = base.x, cy = base.y;
      if (type === "remove") { side.splice(side.indexOf(o), 1); }
      else if (type === "color") { const pal = k.pal.filter(c => c !== o.c); if (!pal.length) continue; o.c = pick(pal, R); }
      else if (type === "flip") { if (!k.flip) continue; o.f = !o.f; }
      else if (type === "detail") { if (!k.det) continue; o.d = !o.d; }
      else if (type === "size") { const f = R() < 0.5 ? 0.68 : 1.32, n = { ...o, s: o.s * f }; if (!inside(n) || !clear(other, n, 4, o) || !clear(side, n, 4, o)) continue; o.s = n.s; r = Math.max(r, rad(n)); }
      else if (type === "move") { const dx = (R() < 0.5 ? -1 : 1) * (r * 0.9 + 10), n = { ...o, x: o.x + dx }; if (!inside(n) || !clear(side, n, 4, o) || !clear(other, n, 4, o)) continue; o.x = n.x; cx = base.x + dx / 2; r = r + Math.abs(dx) / 2; if (!far(cx, cy, r)) { o.x = base.x; continue; } }
      if (!far(cx, cy, r)) { Object.assign(o, base); continue; }
      used.add(base.id); diffs.push({ x: cx, y: cy, r: Math.max(r, sz.hitMin), type });
    }
    if (diffs.length < sz.diffs) return null;
    return { size: sizeId, scene: sceneId, name: sc.name, p, A, B, diffs };
  }
  const ORDER = Object.keys(SCENES);
  const cache = {};
  function make(sizeId, seed, sceneId) {
    const id = sizeId + ":" + seed; if (cache[id]) return cache[id];
    const R = rng(seed); sceneId = sceneId || pick(ORDER, R);
    for (let a = 0; a < 30; a++) { const P = build(sizeId, R, sceneId); if (P) return (cache[id] = P); }
    throw new Error("no puzzle " + id);
  }
  function daily(key) { const [y, m, d] = key.split("-").map(Number), day = Math.round(Date.UTC(y, m - 1, d) / 864e5); return make(C.dailyByWeekday[new Date(y, m - 1, d).getDay()], +key.replace(/-/g, ""), ORDER[day % ORDER.length]); }
  function journey(n) { let s = C.journey.bands[0][1]; for (const [from, id] of C.journey.bands) if (n >= from) s = id; return make(s, C.journey.seed * 1000 + n, ORDER[(n - 1) % ORDER.length]); }

  /* ---------- drawing a picture ---------- */
  function draw(c, P, which, scale) {
    c.save(); c.scale(scale, scale);
    SCENES[P.scene].bg(c, P.p);
    const list = (which === "B" ? P.B : P.A).slice().sort((a, b) => (a.y + rad(a)) - (b.y + rad(b)));
    for (const o of list) { c.save(); c.translate(o.x, o.y); c.scale(o.s * (o.f ? -1 : 1), o.s); K[o.k].draw(c, o); c.restore(); }
    c.restore();
  }
  return { make, daily, journey, draw, W, H, KINDS: K, SCENES };
})();
