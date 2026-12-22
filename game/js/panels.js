// Zoom panels: clicking a part of the room opens it large, so every puzzle
// (book order, keypad, safe dials, symbol dials) is readable and clickable.
import { rr, text, drawStar, BOOKS, SYMBOLS, drawItemIcon } from './room-art.js';

export const PANEL = { x: 330, y: 104, w: 620, h: 486 };

function panelBase(ctx, title) {
  ctx.fillStyle = 'rgba(5,8,18,0.72)';
  ctx.fillRect(0, 58, 1280, 584);
  const { x, y, w, h } = PANEL;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2e3550');
  g.addColorStop(1, '#1d2338');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, title, x + w / 2, y + 38, 30, '#f2e4b8', 'center', 'bold');
  // close button
  ctx.fillStyle = '#5a2d2d';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e05858';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 19, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '✕', x + w - 34, y + 35, 18, '#f6ecd2', 'center', 'bold');
  text(ctx, 'Esc or ✕ to step back', x + w / 2, y + h - 24, 15, 'rgba(232,220,190,0.55)', 'center', 'italic');
}

export function closeButton() {
  return { x: PANEL.x + PANEL.w - 34, y: PANEL.y + 34, r: 24 };
}

function drawPaintingPanel(ctx) {
  panelBase(ctx, 'The painting — “Four stars, three moons”');
  const x = PANEL.x + 70, y = PANEL.y + 78, w = 480, h = 300;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1c2a52'); g.addColorStop(1, '#3a4470');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  for (let i = 0; i < 3; i++) {
    const mx = x + 110 + i * 130, my = y + 74;
    ctx.fillStyle = '#f2e4b8';
    ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22315e';
    ctx.beginPath(); ctx.arc(mx + 16, my - 10, 28, 0, Math.PI * 2); ctx.fill();
  }
  const starCols = ['#e05858', '#6ea8e0', '#6fc98a', '#f0c85a'];
  const names = ['red', 'blue', 'green', 'gold'];
  starCols.forEach((col, i) => {
    drawStar(ctx, x + 78 + i * 108, y + 178, 34, col);
    text(ctx, names[i], x + 78 + i * 108, y + 228, 19, col, 'center', 'bold');
  });
  ctx.fillStyle = '#16224a';
  ctx.fillRect(x, y + 248, w, 52);
  text(ctx, 'Four coloured stars in a row. Three moons above.', PANEL.x + PANEL.w / 2, PANEL.y + 420, 21, '#e8dcc0', 'center', 'italic');
}

export function bookRects() {
  return BOOKS.map((book, i) => ({
    id: book.id, x: PANEL.x + 96 + i * 112, y: PANEL.y + 110, w: 88, h: 250,
  }));
}

function drawBooksPanel(ctx, state) {
  panelBase(ctx, 'Four coloured books');
  bookRects().forEach((rect, i) => {
    const book = BOOKS[i];
    const pulled = state.bookSeq.includes(book.id) && !state.booksSolved;
    const lift = pulled ? -26 : 0;
    const g = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y);
    g.addColorStop(0, book.color); g.addColorStop(1, book.dark);
    ctx.fillStyle = g;
    rr(ctx, rect.x, rect.y + lift, rect.w, rect.h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    rr(ctx, rect.x, rect.y + lift, rect.w, rect.h, 6); ctx.stroke();
    ctx.fillStyle = '#f2e4b8';
    ctx.fillRect(rect.x + 12, rect.y + 26 + lift, rect.w - 24, 5);
    ctx.fillRect(rect.x + 12, rect.y + rect.h - 34 + lift, rect.w - 24, 5);
    ctx.save();
    ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2 + lift);
    ctx.rotate(-Math.PI / 2);
    text(ctx, book.label, 0, 0, 26, '#f6ecd2', 'center', 'bold');
    ctx.restore();
    if (pulled) {
      const order = state.bookSeq.indexOf(book.id) + 1;
      ctx.fillStyle = '#f2e4b8';
      ctx.beginPath(); ctx.arc(rect.x + rect.w / 2, rect.y - 34, 17, 0, Math.PI * 2); ctx.fill();
      text(ctx, String(order), rect.x + rect.w / 2, rect.y - 33, 19, '#3a2c1c', 'center', 'bold');
    }
  });
  const msg = state.booksSolved
    ? 'A compartment clicked open behind them. The brass key was inside.'
    : 'Pull them in the order something in this room remembers.';
  text(ctx, msg, PANEL.x + PANEL.w / 2, PANEL.y + 412, 21, '#e8dcc0', 'center', 'italic');
}

function drawClockPanel(ctx, state) {
  panelBase(ctx, 'The stopped clock');
  const cx = PANEL.x + 200, cy = PANEL.y + 240, r = 132;
  ctx.fillStyle = '#54402c';
  ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (r - 26), cy - Math.cos(a) * (r - 26));
    ctx.lineTo(cx + Math.sin(a) * (r - 12), cy - Math.cos(a) * (r - 12));
    ctx.stroke();
    text(ctx, String(i === 0 ? 12 : i), cx + Math.sin(a) * (r - 48), cy - Math.cos(a) * (r - 48),
      24, '#3a2c1c', 'center', 'bold');
  }
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#241a10';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * 72, cy - Math.cos(hourA) * 72); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * 104, cy - Math.cos(minA) * 104); ctx.stroke();
  ctx.fillStyle = '#a63a3a';
  ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
  const tx = PANEL.x + 410;
  text(ctx, 'It stopped at', tx, PANEL.y + 150, 24, '#e8dcc0', 'center');
  text(ctx, '7 : 42', tx, PANEL.y + 196, 52, '#f2e4b8', 'center', 'bold');
  const lines = state.clockOpen
    ? ['The back panel hangs open.', 'The winding key was hidden', 'behind the pendulum.']
    : ['Dust on the glass, none on', 'the hands. Someone stopped', 'it on purpose, at leaving time.',
       '', 'Four small screws hold', 'the back panel shut.'];
  lines.forEach((line, i) => {
    text(ctx, line, tx, PANEL.y + 258 + i * 30, 20, '#c9d4ea', 'center', 'italic');
  });
}

function drawDrawerPanel(ctx, state) {
  panelBase(ctx, state.drawerOpen ? 'The open drawer' : 'The locked drawer');
  const x = PANEL.x + 90, y = PANEL.y + 120, w = 440, h = 220;
  ctx.fillStyle = '#3d2c1e';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#20160f';
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  if (!state.drawerOpen) {
    ctx.fillStyle = '#c19a3f';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 96, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 88, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 5, y + 88, 10, 30);
    text(ctx, 'A small brass lock. A small brass key would fit.', PANEL.x + PANEL.w / 2, y + 168, 21, '#e8dcc0', 'center', 'italic');
    return;
  }
  ctx.fillStyle = '#17100a';
  rr(ctx, x + 22, y + 22, w - 44, h - 44, 8); ctx.fill();
  if (!state.inv.includes('screwdriver')) {
    drawItemIcon(ctx, 'screwdriver', x + 130, y + 92, 1.7);
    text(ctx, 'screwdriver', x + 130, y + 140, 19, '#e8dcc0', 'center');
  }
  drawItemIcon(ctx, 'note', x + 310, y + 92, 1.5);
  text(ctx, 'a folded note', x + 310, y + 140, 19, '#e8dcc0', 'center');
  text(ctx, 'Click the drawer again to take what is inside.', PANEL.x + PANEL.w / 2, PANEL.y + 412, 21, '#e8dcc0', 'center', 'italic');
}

function drawNotePanel(ctx) {
  panelBase(ctx, 'The folded note');
  const x = PANEL.x + 110, y = PANEL.y + 92, w = 400, h = 300;
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#b8a67e';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
  const lines = [
    'If you are reading this,',
    'the door has three opinions.',
    '',
    'Count what watches:',
    'the moons, the flame, the shelves.',
    '',
    'And I stopped the clock',
    'when I left. The door',
    'remembers that time.',
    '',
    '— M.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 42 + i * 26, 21, '#4a3a26', 'center', i === 10 ? 'italic' : '');
  });
}

export function keypadButtons() {
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  return labels.map((label, i) => ({
    label,
    x: PANEL.x + 196 + (i % 3) * 82,
    y: PANEL.y + 196 + Math.floor(i / 3) * 66,
    w: 70, h: 56,
  }));
}

function drawKeypadPanel(ctx, state) {
  panelBase(ctx, 'Lock 1 — the keypad');
  const x = PANEL.x + 176, y = PANEL.y + 76, w = 268, h = 386;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2c3242'); g.addColorStop(1, '#1a1f2e');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#0e1220';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = state.locks.keypad ? '#1d3a24' : '#101820';
  rr(ctx, x + 24, y + 22, w - 48, 62, 8); ctx.fill();
  const shown = state.locks.keypad ? '7 4 2  ✓ OPEN'
    : (state.keypadEntry.split('').join('  ') || '·  ·  ·');
  text(ctx, shown, x + w / 2, y + 54, 34, state.locks.keypad ? '#8fe6a8' : '#9fd8e8', 'center', 'bold');
  keypadButtons().forEach((b) => {
    ctx.fillStyle = b.label === '↵' ? '#2d5a39' : b.label === 'C' ? '#5a2d2d' : '#39415a';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 27, '#f0e6c8', 'center', 'bold');
  });
}

export function dialButtons(kind) {
  // kind 'safe' numbers 0-9, kind 'symbol' cycles four glyphs; ▲▼ per dial
  const baseX = kind === 'safe' ? PANEL.x + 150 : PANEL.x + 150;
  const buttons = [];
  for (let i = 0; i < 3; i++) {
    const cx = baseX + i * 160;
    buttons.push({ dial: i, dir: 1, x: cx - 34, y: PANEL.y + 128, w: 68, h: 44 });
    buttons.push({ dial: i, dir: -1, x: cx - 34, y: PANEL.y + 330, w: 68, h: 44 });
    buttons.push({ dial: i, dir: 1, circle: true, x: cx, y: PANEL.y + 250, r: 62 });
  }
  return buttons;
}

function drawDialPanel(ctx, state, kind) {
  const isSafe = kind === 'safe';
  panelBase(ctx, isSafe ? 'The safe — three dials' : 'Lock 3 — sun, moon, star');
  dialButtons(kind).forEach((b) => {
    if (b.circle) return;
    ctx.fillStyle = '#39415a';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    text(ctx, b.dir > 0 ? '▲' : '▼', b.x + b.w / 2, b.y + b.h / 2 + 1, 22, '#f0e6c8', 'center', 'bold');
  });
  for (let i = 0; i < 3; i++) {
    const cx = PANEL.x + 150 + i * 160, cy = PANEL.y + 250;
    ctx.fillStyle = isSafe ? '#1a1f2e' : '#f2e8d0';
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isSafe ? '#8a94ad' : '#8a6a3b';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
    // tick marks around the dial
    const ticks = isSafe ? 10 : 4;
    for (let t = 0; t < ticks; t++) {
      const a = (t / ticks) * Math.PI * 2;
      ctx.strokeStyle = isSafe ? '#5a6478' : '#b8a67e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * 50, cy - Math.cos(a) * 50);
      ctx.lineTo(cx + Math.sin(a) * 58, cy - Math.cos(a) * 58);
      ctx.stroke();
    }
    const value = isSafe ? String(state.safeDials[i]) : SYMBOLS[state.symbolDials[i]];
    text(ctx, value, cx, cy + 3, isSafe ? 58 : 54, isSafe ? '#f0e6c8' : '#3a2c1c', 'center', 'bold');
  }
  const msg = isSafe
    ? (state.safeOpen ? 'Open. The iron key was inside.' : 'Moons, flame, shelves. Then click the handle below.')
    : (state.locks.dial ? 'The deadbolt slides back with a deep clunk.'
      : 'Leave as the rug remembers. Then pull the bolt.');
  text(ctx, msg, PANEL.x + PANEL.w / 2, PANEL.y + 392, 20, '#e8dcc0', 'center', 'italic');
  // action button
  const b = actionButton();
  ctx.fillStyle = '#2d5a39';
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = '#6fc98a';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
  text(ctx, isSafe ? 'Turn the handle' : 'Pull the bolt', b.x + b.w / 2, b.y + b.h / 2 + 1, 21, '#f6ecd2', 'center', 'bold');
}

export function actionButton() {
  return { x: PANEL.x + PANEL.w / 2 - 110, y: PANEL.y + 410, w: 220, h: 42 };
}

export function drawPanel(ctx, state) {
  if (!state.panel) return;
  if (state.panel === 'painting') drawPaintingPanel(ctx);
  else if (state.panel === 'books') drawBooksPanel(ctx, state);
  else if (state.panel === 'clock') drawClockPanel(ctx, state);
  else if (state.panel === 'drawer') drawDrawerPanel(ctx, state);
  else if (state.panel === 'note') drawNotePanel(ctx);
  else if (state.panel === 'keypad') drawKeypadPanel(ctx, state);
  else if (state.panel === 'safe') drawDialPanel(ctx, state, 'safe');
  else if (state.panel === 'dial') drawDialPanel(ctx, state, 'symbol');
}
