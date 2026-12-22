// All room artwork is drawn with canvas shapes: one candle-lit clockmaker's
// study in a single frame, with the door, its three locks, the clue painting,
// the bookshelf, the stopped clock, the desk, the safe and the rug visible.

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || '') + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function drawWallAndFloor(ctx) {
  gradient(ctx, 0, 58, 1280, 502, [[0, '#2c3350'], [0.55, '#232942'], [1, '#1a1f36']]);
  // wallpaper diamonds, faint
  ctx.strokeStyle = 'rgba(190,175,130,0.07)';
  ctx.lineWidth = 1;
  for (let x = -40; x < 1320; x += 56) {
    for (let y = 70; y < 560; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x + 28, y);
      ctx.lineTo(x + 56, y + 28);
      ctx.lineTo(x + 28, y + 56);
      ctx.lineTo(x, y + 28);
      ctx.closePath();
      ctx.stroke();
    }
  }
  // wainscot
  gradient(ctx, 0, 470, 1280, 90, [[0, '#3a2c22'], [1, '#2a1f18']]);
  ctx.fillStyle = '#54402c';
  ctx.fillRect(0, 466, 1280, 6);
  for (let x = 24; x < 1280; x += 128) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 486, 96, 58);
  }
  // floorboards in perspective
  gradient(ctx, 0, 560, 1280, 82, [[0, '#4a3626'], [1, '#2e2117']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, 560);
    ctx.lineTo(640 + i * 118, 642);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 590); ctx.lineTo(1280, 590); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 618); ctx.lineTo(1280, 618); ctx.stroke();
}

function drawRug(ctx) {
  ctx.save();
  ctx.translate(640, 606);
  ctx.scale(1, 0.24);
  const rings = ['#5d2436', '#7a3049', '#3d2b52', '#8a6a3b'];
  rings.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 330 - i * 34, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  // sun, moon, star woven along the rug's near border: a clue in plain sight
  const glyphs = ['☀', '☾', '★', '☀', '☾', '★'];
  glyphs.forEach((g, i) => {
    text(ctx, g, 430 + i * 84, 632, 26, '#e8c87a', 'center');
  });
}

function drawWindow(ctx, time) {
  const x = 742, y = 96, w = 128, h = 196;
  ctx.fillStyle = '#141a30';
  rr(ctx, x, y, w, h, 60); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 60); ctx.clip();
  gradient(ctx, x, y, w, h, [[0, '#101735'], [1, '#26335f']]);
  // moon
  ctx.fillStyle = '#f2e4b8';
  ctx.beginPath(); ctx.arc(x + 88, y + 52, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#18224a';
  ctx.beginPath(); ctx.arc(x + 99, y + 45, 19, 0, Math.PI * 2); ctx.fill();
  // stars, one twinkles
  const stars = [[24, 40], [48, 84], [20, 128], [66, 132], [102, 112], [40, 166], [92, 168]];
  stars.forEach(([sx, sy], i) => {
    const a = 0.45 + 0.4 * Math.abs(Math.sin(time / 700 + i * 1.7));
    ctx.fillStyle = 'rgba(255,244,200,' + a.toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 2.2, 0, Math.PI * 2); ctx.fill();
  });
  // rooftops
  ctx.fillStyle = '#0b0f22';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 158); ctx.lineTo(x + 34, y + 136); ctx.lineTo(x + 62, y + 158);
  ctx.lineTo(x + 96, y + 140); ctx.lineTo(x + w, y + 160); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#54402c';
  ctx.lineWidth = 7;
  rr(ctx, x, y, w, h, 60); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 104); ctx.lineTo(x + w - 4, y + 104); ctx.stroke();
}

export const BOOKS = [
  { id: 'red', color: '#a63a3a', dark: '#7c2a2a', label: 'TIDES' },
  { id: 'blue', color: '#3a5a8c', dark: '#2a4266', label: 'STARS' },
  { id: 'green', color: '#3f7a4e', dark: '#2d5a39', label: 'HERBS' },
  { id: 'gold', color: '#c19a3f', dark: '#93742c', label: 'GEARS' },
];

function drawBookshelf(ctx, state) {
  const x = 42, y = 104, w = 252, h = 452;
  gradient(ctx, x, y, w, h, [[0, '#4a3626'], [1, '#33251a']]);
  ctx.strokeStyle = '#20160f';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  const shelfRows = 4;
  for (let row = 0; row < shelfRows; row++) {
    const sy = y + 18 + row * 108;
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x + 12, sy, w - 24, 88);
    // ordinary books
    let bx = x + 20;
    const palette = ['#6b4a5a', '#4a5a6b', '#5a6b4a', '#7a6248', '#54486b', '#6b5448'];
    for (let i = 0; i < 7; i++) {
      const bw = 20 + ((row * 7 + i * 13) % 12);
      const bh = 62 + ((row * 11 + i * 7) % 18);
      if (row === 1 && i > 2) break; // room for the four coloured books
      ctx.fillStyle = palette[(row + i) % palette.length];
      ctx.fillRect(bx, sy + 88 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,235,190,0.5)';
      ctx.fillRect(bx + 3, sy + 88 - bh + 8, bw - 6, 3);
      bx += bw + 4;
    }
    if (row === 1) {
      // the four coloured books that answer the painting
      BOOKS.forEach((book, i) => {
        const px = x + 102 + i * 38;
        const pulled = state.bookSeq.includes(book.id) && !state.booksSolved;
        const lift = pulled ? -12 : 0;
        gradient(ctx, px, sy + 10 + lift, 32, 78, [[0, book.color], [1, book.dark]]);
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, sy + 10 + lift, 32, 78);
        ctx.fillStyle = '#f2e4b8';
        ctx.fillRect(px + 4, sy + 22 + lift, 24, 3);
        ctx.fillRect(px + 4, sy + 70 + lift, 24, 3);
        ctx.save();
        ctx.translate(px + 16, sy + 49 + lift);
        ctx.rotate(-Math.PI / 2);
        text(ctx, book.label, 0, 0, 11, '#f6ecd2', 'center', 'bold');
        ctx.restore();
      });
    }
    if (row === 3 && state.booksSolved) {
      // secret compartment, open and empty once the brass key is taken
      ctx.fillStyle = '#120c07';
      ctx.fillRect(x + 128, sy + 16, 104, 64);
      ctx.strokeStyle = '#c19a3f';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 128, sy + 16, 104, 64);
      text(ctx, 'empty', x + 180, sy + 48, 15, '#8a7a5a', 'center', 'italic');
    }
    ctx.fillStyle = '#54402c';
    ctx.fillRect(x + 8, sy + 88, w - 16, 8);
  }
  text(ctx, 'the shelf', x + w / 2, y + h + 16, 14, 'rgba(232,220,190,0.55)', 'center', 'italic');
}

function drawPainting(ctx) {
  const x = 330, y = 100, w = 238, h = 188;
  gradient(ctx, x - 10, y - 10, w + 20, h + 20, [[0, '#8a6a3b'], [1, '#5d4726']]);
  gradient(ctx, x, y, w, h, [[0, '#1c2a52'], [0.7, '#2c3a66'], [1, '#3a4470']]);
  // three moons over a harbour
  for (let i = 0; i < 3; i++) {
    const mx = x + 52 + i * 66, my = y + 48;
    ctx.fillStyle = '#f2e4b8';
    ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22315e';
    ctx.beginPath(); ctx.arc(mx + 8, my - 5, 14, 0, Math.PI * 2); ctx.fill();
  }
  // four coloured stars, left to right: the book order, hidden in plain sight
  const starCols = ['#e05858', '#6ea8e0', '#6fc98a', '#f0c85a'];
  starCols.forEach((col, i) => {
    drawStar(ctx, x + 42 + i * 52, y + 104, 15, col);
  });
  // harbour water and a boat
  ctx.fillStyle = '#16224a';
  ctx.fillRect(x, y + 138, w, 50);
  ctx.strokeStyle = 'rgba(190,215,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 16 + i * 44, y + 152 + (i % 2) * 12);
    ctx.lineTo(x + 44 + i * 44, y + 152 + (i % 2) * 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#0e1430';
  ctx.beginPath();
  ctx.moveTo(x + 92, y + 146); ctx.lineTo(x + 150, y + 146);
  ctx.lineTo(x + 138, y + 160); ctx.lineTo(x + 104, y + 160);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0e1430';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 121, y + 146); ctx.lineTo(x + 121, y + 116); ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x + 124, y + 118); ctx.lineTo(x + 124, y + 144); ctx.lineTo(x + 144, y + 144);
  ctx.closePath(); ctx.fill();
  text(ctx, '“Four stars, three moons”', x + w / 2, y + h + 26, 15, 'rgba(232,220,190,0.7)', 'center', 'italic');
}

export function drawStar(ctx, cx, cy, r, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawClock(ctx, state, time) {
  const cx = 648, cy = 188, r = 74;
  // case
  gradient(ctx, cx - 58, cy + 40, 116, 196, [[0, '#4a3626'], [1, '#2e2117']]);
  ctx.strokeStyle = '#20160f';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 58, cy + 40, 116, 196);
  // pendulum, still: the clock stopped at 7:42
  ctx.strokeStyle = '#c19a3f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 56); ctx.lineTo(cx + 26, cy + 168); ctx.stroke();
  ctx.fillStyle = '#d9b45c';
  ctx.beginPath(); ctx.arc(cx + 29, cy + 180, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8823a';
  ctx.beginPath(); ctx.arc(cx + 29, cy + 180, 12, 0, Math.PI * 2); ctx.fill();
  if (state.clockOpen) {
    ctx.fillStyle = '#120c07';
    ctx.fillRect(cx - 44, cy + 120, 52, 62);
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 44, cy + 120, 52, 62);
    text(ctx, 'empty', cx - 18, cy + 151, 13, '#8a7a5a', 'center', 'italic');
  }
  // face
  ctx.fillStyle = '#54402c';
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = big ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (r - 16), cy - Math.cos(a) * (r - 16));
    ctx.lineTo(cx + Math.sin(a) * (r - 7), cy - Math.cos(a) * (r - 7));
    ctx.stroke();
  }
  text(ctx, 'XII', cx, cy - r + 30, 17, '#3a2c1c', 'center', 'bold');
  text(ctx, 'VI', cx, cy + r - 28, 17, '#3a2c1c', 'center', 'bold');
  // hands stopped at 7:42
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#241a10';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * 40, cy - Math.cos(hourA) * 40); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * 58, cy - Math.cos(minA) * 58); ctx.stroke();
  ctx.fillStyle = '#a63a3a';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,14,8,0.75)';
  rr(ctx, cx - 72, cy + 196, 104, 26, 6); ctx.fill();
  text(ctx, 'stopped 7:42', cx - 20, cy + 210, 14, '#f2e4b8', 'center', 'italic');
}

function drawDesk(ctx, state, time) {
  const x = 322, y = 428, w = 300;
  // top
  gradient(ctx, x - 12, y, w + 24, 20, [[0, '#6b4e33'], [1, '#4a3626']]);
  // body and legs
  gradient(ctx, x, y + 20, w, 86, [[0, '#4a3626'], [1, '#33251a']]);
  ctx.fillStyle = '#2a1f18';
  ctx.fillRect(x + 10, y + 106, 16, 26);
  ctx.fillRect(x + w - 26, y + 106, 16, 26);
  // drawer
  const open = state.drawerOpen;
  ctx.fillStyle = open ? '#17100a' : '#3d2c1e';
  rr(ctx, x + 96, y + 34, 150, 58, 5); ctx.fill();
  ctx.strokeStyle = '#20160f';
  ctx.lineWidth = 3;
  rr(ctx, x + 96, y + 34, 150, 58, 5); ctx.stroke();
  if (open) {
    ctx.fillStyle = '#54402c';
    ctx.fillRect(x + 96, y + 78, 150, 26);
    text(ctx, state.inv.includes('screwdriver') ? 'a note remains' : 'a screwdriver + note',
      x + 171, y + 58, 15, '#e8dcc0', 'center', 'italic');
  } else {
    ctx.fillStyle = '#c19a3f';
    ctx.beginPath(); ctx.arc(x + 171, y + 63, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.fillRect(x + 169, y + 60, 4, 9);
    text(ctx, 'locked drawer', x + 171, y + 108, 13, 'rgba(232,220,190,0.55)', 'center', 'italic');
  }
  // papers, inkwell, magnifier
  ctx.save();
  ctx.translate(x + 52, y - 4); ctx.rotate(-0.06);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-34, -8, 68, 12);
  ctx.fillStyle = '#d9cba6'; ctx.fillRect(-30, -14, 60, 10);
  ctx.restore();
  ctx.fillStyle = '#1c2438';
  rr(ctx, x + 258, y - 16, 22, 16, 3); ctx.fill();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 238, y - 12, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 248, y - 2); ctx.lineTo(x + 262, y + 8); ctx.stroke();
  // one lit candle: the middle count of the safe code
  const cxp = x + 282, cyp = y;
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(cxp - 6, cyp - 34, 12, 34);
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(cxp - 14, cyp - 4, 28, 5);
  const flick = Math.sin(time / 90) * 2;
  const glow = ctx.createRadialGradient(cxp, cyp - 46, 2, cxp, cyp - 46, 74);
  glow.addColorStop(0, 'rgba(255,196,96,0.5)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cxp, cyp - 46, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(cxp + flick * 0.4, cyp - 46, 6, 12 + flick, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(cxp + flick * 0.4, cyp - 42, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSafe(ctx, state) {
  const x = 648, y = 438, w = 132, h = 112;
  gradient(ctx, x, y, w, h, [[0, '#3d4457'], [1, '#272d3d']]);
  ctx.strokeStyle = '#141926';
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,228,245,0.25)';
  ctx.lineWidth = 2;
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 6); ctx.stroke();
  if (state.safeOpen) {
    ctx.fillStyle = '#10141f';
    rr(ctx, x + 16, y + 16, w - 32, h - 32, 5); ctx.fill();
    text(ctx, state.inv.includes('ironkey') ? 'empty' : 'an iron key',
      x + w / 2, y + h / 2, 16, '#c9d4ea', 'center', 'italic');
  } else {
    // three dials showing the current combination attempt
    state.safeDials.forEach((d, i) => {
      const dx = x + 32 + i * 34, dy = y + 42;
      ctx.fillStyle = '#1a1f2e';
      ctx.beginPath(); ctx.arc(dx, dy, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a94ad';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(dx, dy, 15, 0, Math.PI * 2); ctx.stroke();
      text(ctx, String(d), dx, dy + 1, 19, '#f0e6c8', 'center', 'bold');
    });
    ctx.strokeStyle = '#8a94ad';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 82, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w / 2 - 13, y + 82); ctx.lineTo(x + w / 2 + 13, y + 82); ctx.stroke();
  }
  text(ctx, 'the safe', x + w / 2, y - 13, 14, 'rgba(232,220,190,0.65)', 'center', 'italic');
}

function drawPlant(ctx) {
  const x = 852, y = 560;
  ctx.fillStyle = '#7a4436';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 52); ctx.lineTo(x + 34, y - 52);
  ctx.lineTo(x + 24, y); ctx.lineTo(x - 24, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#93544a';
  ctx.fillRect(x - 38, y - 64, 76, 14);
  ctx.strokeStyle = '#3f7a4e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const leaves = [[-52, -128], [-26, -152], [0, -164], [28, -148], [54, -120], [-64, -96], [66, -92]];
  leaves.forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y - 60);
    ctx.quadraticCurveTo(x + dx * 0.4, y - 100, x + dx, y + dy + 60);
    ctx.stroke();
    ctx.fillStyle = '#4e9464';
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy + 58, 15, 7, Math.atan2(dy, dx), 0, Math.PI * 2);
    ctx.fill();
  });
}

export const SYMBOLS = ['☀', '☾', '★', '◆'];

function drawDoor(ctx, state, time) {
  const x = 918, y = 92, w = 238, h = 468;
  // frame and the light beyond
  ctx.fillStyle = '#20160f';
  ctx.fillRect(x - 14, y - 14, w + 28, h + 14);
  if (state.doorOpen) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#f7e3ac');
    g.addColorStop(0.6, '#e8b96a');
    g.addColorStop(1, '#c98d43');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    // dawn rooftops beyond
    ctx.fillStyle = 'rgba(120,72,40,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 330); ctx.lineTo(x + 60, y + 292); ctx.lineTo(x + 118, y + 330);
    ctx.lineTo(x + 176, y + 300); ctx.lineTo(x + w, y + 336); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff7dd';
    ctx.beginPath(); ctx.arc(x + 172, y + 96, 34, 0, Math.PI * 2); ctx.fill();
    // the door itself, swung toward the viewer on the left hinge
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(0.34, 0.05, 0, 1, 0, 0);
    gradient(ctx, 0, 0, w, h, [[0, '#5d4230'], [1, '#3d2c1e']]);
    ctx.strokeStyle = '#241a10';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 24, w - 36, 180);
    ctx.strokeRect(18, 232, w - 36, 200);
    ctx.restore();
    return;
  }
  gradient(ctx, x, y, w, h, [[0, '#5d4230'], [0.5, '#4e3828'], [1, '#3d2c1e']]);
  // planks and panels
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y); ctx.lineTo(x + (w / 5) * i, y + h); ctx.stroke();
  }
  ctx.strokeStyle = '#2a1c11';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 22, y + 26, w - 44, 150);
  ctx.strokeRect(x + 22, y + 300, w - 44, 138);
  // iron bands
  ctx.fillStyle = '#23272f';
  ctx.fillRect(x, y + 196, w, 16);
  ctx.fillRect(x, y + 452, w, 16);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#4a505c';
    ctx.beginPath(); ctx.arc(x + 24 + i * 38, y + 204, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 24 + i * 38, y + 460, 4, 0, Math.PI * 2); ctx.fill();
  }
  drawKeypadLock(ctx, state, x, y);
  drawChainLock(ctx, state, x, y);
  drawSymbolDialLock(ctx, state, x, y);
  // handle
  ctx.strokeStyle = '#c19a3f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + w - 40, y + 262, 17, Math.PI * 0.15, Math.PI * 1.15); ctx.stroke();
  ctx.fillStyle = '#d9b45c';
  ctx.beginPath(); ctx.arc(x + w - 40, y + 244, 9, 0, Math.PI * 2); ctx.fill();
}

function lockBadge(ctx, x, y, open, label) {
  ctx.fillStyle = open ? '#2d5a39' : '#5a2d2d';
  rr(ctx, x - 34, y - 13, 68, 26, 13); ctx.fill();
  ctx.strokeStyle = open ? '#6fc98a' : '#e05858';
  ctx.lineWidth = 2;
  rr(ctx, x - 34, y - 13, 68, 26, 13); ctx.stroke();
  text(ctx, open ? 'OPEN' : label, x, y + 1, 14, '#f6ecd2', 'center', 'bold');
}

function drawKeypadLock(ctx, state, x, y) {
  const px = x + 34, py = y + 52;
  gradient(ctx, px, py, 86, 118, [[0, '#2c3242'], [1, '#1a1f2e']]);
  ctx.strokeStyle = '#0e1220';
  ctx.lineWidth = 3;
  rr(ctx, px, py, 86, 118, 8); ctx.stroke();
  // display
  ctx.fillStyle = state.locks.keypad ? '#1d3a24' : '#101820';
  rr(ctx, px + 10, py + 10, 66, 26, 4); ctx.fill();
  const shown = state.locks.keypad ? '7 4 2 ✓' : (state.keypadEntry.split('').join(' ') || '· · ·');
  text(ctx, shown, px + 43, py + 24, 17, state.locks.keypad ? '#8fe6a8' : '#9fd8e8', 'center', 'bold');
  // keys
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = px + 12 + c * 22, ky = py + 46 + r * 22;
      ctx.fillStyle = '#39415a';
      rr(ctx, kx, ky, 18, 18, 4); ctx.fill();
      text(ctx, String(r * 3 + c + 1), kx + 9, ky + 10, 12, '#dfe6f5', 'center', 'bold');
    }
  }
  lockBadge(ctx, px + 43, py + 138, state.locks.keypad, 'LOCK 1');
}

function drawChainLock(ctx, state, x, y) {
  const cy = y + 204;
  if (!state.locks.chain) {
    // chain across the iron band with a padlock
    ctx.strokeStyle = '#8a94ad';
    ctx.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const lx = x + 26 + i * 23;
      const sag = Math.sin((i / 8) * Math.PI) * 16;
      ctx.beginPath();
      ctx.ellipse(lx, cy + sag, 11, 7, (i % 2 ? 0.5 : -0.5), 0, Math.PI * 2);
      ctx.stroke();
    }
    const px = x + 104, py = cy + 18;
    ctx.strokeStyle = '#c9d4ea';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(px + 22, py, 17, Math.PI, 0); ctx.stroke();
    gradient(ctx, px, py, 44, 40, [[0, '#d9b45c'], [1, '#a8823a']]);
    rr(ctx, px, py, 44, 40, 6); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(px + 22, py + 16, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px + 19, py + 16, 6, 12);
  } else {
    text(ctx, 'chain on the floor', x + 119, cy + 34, 14, 'rgba(232,220,190,0.6)', 'center', 'italic');
  }
  lockBadge(ctx, x + 58, cy + 48, state.locks.chain, 'LOCK 2');
}

function drawSymbolDialLock(ctx, state, x, y) {
  const px = x + 52, py = y + 318;
  gradient(ctx, px, py, 134, 76, [[0, '#2c3242'], [1, '#1a1f2e']]);
  ctx.strokeStyle = '#0e1220';
  ctx.lineWidth = 3;
  rr(ctx, px, py, 134, 76, 9); ctx.stroke();
  state.symbolDials.forEach((s, i) => {
    const dx = px + 28 + i * 39, dy = py + 34;
    ctx.fillStyle = '#f2e8d0';
    ctx.beginPath(); ctx.arc(dx, dy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(dx, dy, 17, 0, Math.PI * 2); ctx.stroke();
    text(ctx, SYMBOLS[s], dx, dy + 2, 21, '#3a2c1c', 'center', 'bold');
    text(ctx, '▲', dx, dy - 25, 10, '#c19a3f', 'center');
  });
  lockBadge(ctx, px + 67, py + 96, state.locks.dial, 'LOCK 3');
}

export const ITEMS = {
  brasskey: { name: 'Brass key', hint: 'small, warm, newly found' },
  screwdriver: { name: 'Screwdriver', hint: 'flat head, well used' },
  note: { name: 'Note', hint: '“Count what watches…”' },
  windingkey: { name: 'Winding key', hint: 'from inside the clock' },
  ironkey: { name: 'Iron key', hint: 'heavy, for a padlock' },
};

export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (id === 'brasskey' || id === 'ironkey') {
    const col = id === 'brasskey' ? '#d9b45c' : '#aeb8cc';
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-16, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
  } else if (id === 'screwdriver') {
    ctx.strokeStyle = '#c9d4ea';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(28, 0); ctx.stroke();
    ctx.fillStyle = '#a63a3a';
    rr(ctx, -30, -8, 28, 16, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-26, -5, 20, 3);
  } else if (id === 'note') {
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, -20, -24, 40, 48, 3); ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    rr(ctx, -20, -24, 40, 48, 3); ctx.stroke();
    ctx.strokeStyle = '#5a4a36';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-13, -12 + i * 10);
      ctx.lineTo(13 - (i % 2) * 7, -12 + i * 10);
      ctx.stroke();
    }
  } else if (id === 'windingkey') {
    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(-14, 0, 13, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.strokeRect(18, -7, 11, 14);
  }
  ctx.restore();
}

export function drawRoom(ctx, state, time) {
  drawWallAndFloor(ctx);
  drawWindow(ctx, time);
  drawBookshelf(ctx, state);
  drawPainting(ctx);
  drawClock(ctx, state, time);
  drawDesk(ctx, state, time);
  drawSafe(ctx, state);
  drawPlant(ctx);
  drawRug(ctx);
  drawDoor(ctx, state, time);
  // candle-warm vignette
  const v = ctx.createRadialGradient(640, 350, 320, 640, 350, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,16,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 58, 1280, 584);
}
