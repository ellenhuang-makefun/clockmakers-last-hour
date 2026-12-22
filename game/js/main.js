// The Clockmaker's Last Hour: a one-room escape game.
// Chain: painting stars -> book order -> brass key -> drawer -> screwdriver
// and note -> clock back -> winding key; note counts -> safe dials -> iron
// key -> chain; stopped clock -> keypad; rug glyphs -> symbol deadbolt.
import { drawRoom, rr, text, ITEMS, drawItemIcon } from './room-art.js';
import { drawPanel, closeButton, bookRects, keypadButtons, dialButtons, actionButton, PANEL } from './panels.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const BOOK_ORDER = ['red', 'blue', 'green', 'gold'];
const KEYPAD_CODE = '742';
const SAFE_CODE = [3, 1, 4];
const SYMBOL_CODE = [0, 1, 2]; // sun, moon, star

function freshState() {
  return {
    screen: 'title',
    panel: null,
    inv: [],
    selected: null,
    locks: { keypad: false, chain: false, dial: false },
    booksSolved: false,
    bookSeq: [],
    drawerOpen: false,
    clockOpen: false,
    safeOpen: false,
    doorOpen: false,
    keypadEntry: '',
    safeDials: [0, 0, 0],
    symbolDials: [3, 3, 3],
    dialFocus: 0,
    message: 'The door has three opinions. The room remembers how to answer them.',
    messageAt: performance.now(),
    startedAt: null,
    finishedAt: null,
    lastProgressAt: performance.now(),
    clicks: 0,
    hintsUsed: 0,
    hover: null,
  };
}

let state = freshState();

function say(message) {
  state.message = message;
  state.messageAt = performance.now();
}

function progress(message) {
  say(message);
  state.lastProgressAt = performance.now();
}

function addItem(id) {
  if (!state.inv.includes(id)) state.inv.push(id);
}

function locksOpen() {
  return [state.locks.keypad, state.locks.chain, state.locks.dial].filter(Boolean).length;
}

function objective() {
  if (state.doorOpen) return 'You are out. Dawn, at last.';
  if (locksOpen() === 3) return 'All three locks are open. Click the door.';
  if (!state.booksSolved) return 'Find a way into the locked drawer.';
  if (!state.drawerOpen) return 'Use the brass key on the desk drawer.';
  if (!state.clockOpen) return 'The note counts what watches. The clock hides something.';
  if (!state.safeOpen) return 'Open the safe. Free the chain. Answer the keypad.';
  if (!state.locks.chain) return 'The iron key fits the padlock chain.';
  if (!state.locks.keypad) return 'The door remembers the leaving time.';
  return 'Leave as the rug remembers: sun, moon, star.';
}

const HINTS = [
  () => !state.booksSolved && 'The painting lists four colours in a row. The shelf has four coloured books.',
  () => !state.drawerOpen && 'Select the brass key, then click the desk drawer.',
  () => !state.clockOpen && 'A screwdriver opens clock backs. Click the clock, then click it again.',
  () => !state.safeOpen && 'Count: three moons in the painting, one candle flame, four shelf rows.',
  () => !state.locks.chain && 'The iron key from the safe opens the padlock chain on the door.',
  () => !state.locks.keypad && 'The clock stopped at 7:42. Three digits, in that order.',
  () => !state.locks.dial && 'The rug border repeats sun, moon, star. The winding key frees the dials.',
  () => locksOpen() === 3 && 'Every lock is open. Click the door itself.',
];

function useHint() {
  const ready = performance.now() - state.lastProgressAt > 40000;
  if (!ready && state.screen === 'game') {
    say('Give the room a little longer. A hint comes once you have stalled.');
    sfx.click();
    return;
  }
  for (const hint of HINTS) {
    const line = hint();
    if (line) {
      state.hintsUsed++;
      state.lastProgressAt = performance.now();
      say('Hint: ' + line);
      sfx.page();
      return;
    }
  }
}

// ---- puzzle actions -------------------------------------------------------

function pullBook(id) {
  if (state.booksSolved) {
    say('The compartment behind the books is empty now.');
    return;
  }
  if (state.bookSeq.includes(id)) {
    say('That book is already pulled. The shelf is listening for the rest.');
    sfx.click();
    return;
  }
  state.bookSeq.push(id);
  sfx.page();
  const correctSoFar = state.bookSeq.every((b, i) => b === BOOK_ORDER[i]);
  if (!correctSoFar) {
    state.bookSeq = [];
    sfx.thunk();
    say('A dull thunk. The books slide back. Wrong order — something in the room lists it.');
    return;
  }
  if (state.bookSeq.length === BOOK_ORDER.length) {
    state.booksSolved = true;
    addItem('brasskey');
    sfx.unlock();
    progress('Red, blue, green, gold — a compartment clicks open. You take the brass key.');
  } else {
    say('The ' + id + ' book stays pulled. ' + (4 - state.bookSeq.length) + ' to go.');
  }
}

function openDrawer() {
  if (state.drawerOpen) {
    state.panel = 'drawer';
    return;
  }
  if (!state.inv.includes('brasskey')) {
    sfx.thunk();
    say('Locked. A small brass lock, waiting for a small brass key.');
    state.panel = 'drawer';
    return;
  }
  state.drawerOpen = true;
  addItem('screwdriver');
  addItem('note');
  state.selected = null;
  sfx.unlock();
  progress('The brass key turns. Inside: a screwdriver and a folded note. Both are yours.');
  state.panel = 'drawer';
}

function workOnClock() {
  if (!state.clockOpen && state.inv.includes('screwdriver')) {
    state.clockOpen = true;
    addItem('windingkey');
    sfx.unlock();
    progress('Four screws out. Behind the pendulum: a winding key, hidden by the clockmaker.');
    return;
  }
  if (state.clockOpen) {
    say('The clock back hangs open and empty. It still says 7:42.');
  } else {
    say('Stopped at 7:42. Four small screws hold the back panel shut.');
  }
}

function pressKeypad(label) {
  if (state.locks.keypad) {
    say('Lock 1 is already open. It remembers 7:42 fondly.');
    return;
  }
  if (label === 'C') {
    state.keypadEntry = '';
    sfx.click();
    return;
  }
  if (label === '↵') {
    submitKeypad();
    return;
  }
  if (state.keypadEntry.length >= 3) state.keypadEntry = '';
  state.keypadEntry += label;
  sfx.beep();
  if (state.keypadEntry.length === 3) submitKeypad();
}

function submitKeypad() {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    sfx.unlock();
    progress('7-4-2. Lock 1 opens with a satisfied chirp. ' + locksOpen() + ' of 3.');
    state.panel = null;
    checkDoorReady();
  } else if (state.keypadEntry.length > 0) {
    sfx.denied();
    say('Denied. Three digits — the room already told you the time.');
    state.keypadEntry = '';
  }
}

function turnDial(kind, dial, dir) {
  if (kind === 'symbol' && !state.inv.includes('windingkey')) {
    sfx.thunk();
    say('The symbol dials will not turn. A square socket beside them wants a winding key.');
    return;
  }
  if (kind === 'safe') {
    if (state.safeOpen) { say('The safe is open and empty.'); return; }
    state.safeDials[dial] = (state.safeDials[dial] + dir + 10) % 10;
  } else {
    if (state.locks.dial) { say('Lock 3 is open. The deadbolt rests.'); return; }
    state.symbolDials[dial] = (state.symbolDials[dial] + dir + 4) % 4;
  }
  state.dialFocus = dial;
  sfx.dialTick();
}

function pullAction(kind) {
  if (kind === 'safe') {
    if (state.safeOpen) { say('Open, and empty. The iron key is yours.'); return; }
    if (state.safeDials.join(',') === SAFE_CODE.join(',')) {
      state.safeOpen = true;
      addItem('ironkey');
      sfx.unlock();
      progress('3-1-4: moons, flame, shelves. The safe opens. You take the iron key.');
      state.panel = null;
    } else {
      sfx.thunk();
      say('The handle refuses. Count what watches: moons, flame, shelves.');
    }
    return;
  }
  if (state.locks.dial) { say('Lock 3 is open.'); return; }
  if (!state.inv.includes('windingkey')) {
    sfx.thunk();
    say('The bolt will not move. The dials need their winding key first.');
    return;
  }
  if (state.symbolDials.join(',') === SYMBOL_CODE.join(',')) {
    state.locks.dial = true;
    sfx.chain();
    setTimeout(() => sfx.unlock(), 220);
    progress('Sun, moon, star. Lock 3 slides back with a deep clunk. ' + locksOpen() + ' of 3.');
    state.panel = null;
    checkDoorReady();
  } else {
    sfx.denied();
    say('The bolt grinds and stays. Leave as the rug remembers.');
  }
}

function unlockChain() {
  if (state.locks.chain) {
    say('The chain lies on the floor, defeated.');
    return;
  }
  if (!state.inv.includes('ironkey')) {
    sfx.chain();
    say('A heavy padlock chain. It wants a heavy iron key.');
    return;
  }
  state.locks.chain = true;
  state.selected = null;
  sfx.chain();
  setTimeout(() => sfx.unlock(), 300);
  progress('The iron key turns. Lock 2 falls away in a clatter of chain. ' + locksOpen() + ' of 3.');
  checkDoorReady();
}

function checkDoorReady() {
  if (locksOpen() === 3 && !state.doorOpen) {
    setTimeout(() => say('All three locks are open. The door is only a door now. Click it.'), 600);
  }
}

function openDoor() {
  if (locksOpen() < 3) {
    sfx.thunk();
    say('The door holds. ' + (3 - locksOpen()) + ' lock' + (3 - locksOpen() === 1 ? '' : 's') + ' still argue' + (3 - locksOpen() === 1 ? 's' : '') + '.');
    return;
  }
  state.doorOpen = true;
  state.finishedAt = performance.now();
  sfx.creak();
  setTimeout(() => sfx.win(), 500);
  setTimeout(() => { state.screen = 'win'; }, 1400);
  progress('Dawn. Rooftops. You are out of the clockmaker’s last hour.');
}

// ---- HUD, inventory, screens ----------------------------------------------

function formatTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function drawHud(now) {
  const g = ctx.createLinearGradient(0, 0, 0, 58);
  g.addColorStop(0, '#232942');
  g.addColorStop(1, '#171c30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(0, 56, 1280, 2);
  text(ctx, 'THE CLOCKMAKER’S LAST HOUR', 24, 30, 21, '#f2e4b8', 'left', 'bold');
  text(ctx, objective(), 652, 30, 17.5, '#c9d4ea', 'center', 'italic');
  // lock pips
  const labels = ['keypad', 'chain', 'dial'];
  labels.forEach((label, i) => {
    const open = [state.locks.keypad, state.locks.chain, state.locks.dial][i];
    const x = 964 + i * 58;
    ctx.fillStyle = open ? '#2d5a39' : '#3a2c2c';
    rr(ctx, x, 14, 54, 30, 8); ctx.fill();
    ctx.strokeStyle = open ? '#6fc98a' : '#8a5a5a';
    ctx.lineWidth = 2;
    rr(ctx, x, 14, 54, 30, 8); ctx.stroke();
    text(ctx, open ? '✓' : '🔒', x + 27, 30, 16, '#f6ecd2', 'center', 'bold');
  });
  const elapsed = state.startedAt ? (state.finishedAt || now) - state.startedAt : 0;
  text(ctx, '⏱ ' + formatTime(elapsed), 1248, 30, 19, '#e8dcc0', 'right', 'bold');
}

function inventorySlots() {
  const ids = ['brasskey', 'screwdriver', 'note', 'windingkey', 'ironkey'];
  return ids.map((id, i) => ({ id, x: 300 + i * 104, y: 652, w: 92, h: 58 }));
}

function drawInventory(now) {
  const g = ctx.createLinearGradient(0, 642, 0, 720);
  g.addColorStop(0, '#1d2338');
  g.addColorStop(1, '#12172a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 642, 1280, 78);
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(0, 642, 1280, 2);
  text(ctx, 'INVENTORY', 28, 668, 17, '#f2e4b8', 'left', 'bold');
  text(ctx, 'click an item, then its target', 28, 694, 14, 'rgba(201,212,234,0.7)', 'left', 'italic');
  inventorySlots().forEach((slot) => {
    const held = state.inv.includes(slot.id);
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#3d4a6b' : held ? '#272f4a' : '#1a2036';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 9); ctx.fill();
    ctx.strokeStyle = selected ? '#f0c85a' : held ? '#8a6a3b' : '#39415a';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 9); ctx.stroke();
    if (held) {
      drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + 22, 0.72);
      text(ctx, ITEMS[slot.id].name, slot.x + slot.w / 2, slot.y + 47, 13.5, '#f0e6c8', 'center', 'bold');
    } else {
      text(ctx, '·', slot.x + slot.w / 2, slot.y + 30, 22, 'rgba(160,170,200,0.35)', 'center');
    }
  });
  // hint and restart buttons
  const hintReady = now - state.lastProgressAt > 40000;
  const buttons = [
    { id: 'hint', x: 856, label: hintReady ? '💡 Hint (H)' : '💡 Hint soon', ready: hintReady },
    { id: 'restart', x: 1024, label: '↻ Restart (R)', ready: true },
  ];
  buttons.forEach((b) => {
    ctx.fillStyle = b.ready ? '#39415a' : '#232942';
    rr(ctx, b.x, 656, 152, 48, 10); ctx.fill();
    ctx.strokeStyle = b.ready ? '#8a6a3b' : '#39415a';
    ctx.lineWidth = 2;
    rr(ctx, b.x, 656, 152, 48, 10); ctx.stroke();
    text(ctx, b.label, b.x + 76, 681, 17, b.ready ? '#f0e6c8' : 'rgba(201,212,234,0.5)', 'center', 'bold');
  });
}

function drawMessage(now) {
  if (state.screen !== 'game') return;
  const age = now - state.messageAt;
  const alpha = age < 9000 ? 1 : Math.max(0.55, 1 - (age - 9000) / 6000);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'italic 20px Georgia, serif';
  const w = Math.min(920, ctx.measureText(state.message).width + 56);
  ctx.fillStyle = 'rgba(10,13,26,0.86)';
  rr(ctx, 640 - w / 2, 68, w, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(193,154,63,0.75)';
  ctx.lineWidth = 2;
  rr(ctx, 640 - w / 2, 68, w, 40, 20); ctx.stroke();
  text(ctx, state.message, 640, 89, 20, '#f2e8d0', 'center', 'italic');
  ctx.restore();
}

function drawTitle() {
  ctx.fillStyle = 'rgba(5,8,18,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 290, y = 118, w = 700, h = 470;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2e3550');
  g.addColorStop(1, '#171c30');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#c19a3f';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
  text(ctx, '🕰', 640, y + 66, 52, '#f2e4b8', 'center');
  text(ctx, 'THE CLOCKMAKER’S', 640, y + 128, 44, '#f2e4b8', 'center', 'bold');
  text(ctx, 'LAST HOUR', 640, y + 178, 44, '#f2e4b8', 'center', 'bold');
  const lines = [
    'One room. Three locks. A clock stopped at leaving time.',
    'Everything you need is already in the room —',
    'some of it hidden in plain sight.',
    '',
    'Click to examine · click an item, then its target',
    'H hint (once stalled) · R restart · Esc step back',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 640, y + 232 + i * 30, 20, '#c9d4ea', 'center', i < 3 ? 'italic' : '');
  });
  ctx.fillStyle = '#2d5a39';
  rr(ctx, 500, y + 382, 280, 56, 12); ctx.fill();
  ctx.strokeStyle = '#6fc98a';
  ctx.lineWidth = 2;
  rr(ctx, 500, y + 382, 280, 56, 12); ctx.stroke();
  text(ctx, '▶  Enter the room', 640, y + 411, 24, '#f6ecd2', 'center', 'bold');
}

function drawWin(now) {
  ctx.fillStyle = 'rgba(20,14,6,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 340, y = 150, w = 600, h = 400;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3a3350');
  g.addColorStop(1, '#1d2338');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#f0c85a';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
  text(ctx, '☀', 640, y + 62, 48, '#f0c85a', 'center');
  text(ctx, 'YOU ESCAPED', 640, y + 122, 46, '#f2e4b8', 'center', 'bold');
  const elapsed = state.finishedAt && state.startedAt ? state.finishedAt - state.startedAt : 0;
  const lines = [
    'The clockmaker’s last hour is yours now.',
    '',
    'Escape time   ' + formatTime(elapsed),
    'Clicks   ' + state.clicks + '      Hints   ' + state.hintsUsed,
    'Locks opened   3 of 3',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 640, y + 168 + i * 30, 22, '#e8dcc0', 'center', i === 0 ? 'italic' : 'bold');
  });
  ctx.fillStyle = '#2d5a39';
  rr(ctx, 500, y + 322, 280, 54, 12); ctx.fill();
  ctx.strokeStyle = '#6fc98a';
  ctx.lineWidth = 2;
  rr(ctx, 500, y + 322, 280, 54, 12); ctx.stroke();
  text(ctx, '↻  Play again', 640, y + 350, 23, '#f6ecd2', 'center', 'bold');
}

// ---- input ----------------------------------------------------------------

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function startGame() {
  state = freshState();
  state.screen = 'game';
  state.startedAt = performance.now();
  state.lastProgressAt = performance.now();
  sfx.page();
}

function panelClick(p) {
  const close = closeButton();
  if (Math.hypot(p.x - close.x, p.y - close.y) <= close.r) {
    state.panel = null;
    sfx.click();
    return;
  }
  if (state.panel === 'books') {
    const book = bookRects().find((r) => inside(p, r));
    if (book) pullBook(book.id);
    return;
  }
  if (state.panel === 'keypad') {
    const key = keypadButtons().find((b) => inside(p, b));
    if (key) pressKeypad(key.label);
    return;
  }
  if (state.panel === 'safe' || state.panel === 'dial') {
    const kind = state.panel === 'safe' ? 'safe' : 'symbol';
    if (inside(p, actionButton())) {
      pullAction(kind);
      return;
    }
    const btn = dialButtons(kind).find((b) => b.circle
      ? Math.hypot(p.x - b.x, p.y - b.y) <= b.r
      : inside(p, b));
    if (btn) turnDial(kind, btn.dial, btn.dir);
    return;
  }
  if (state.panel === 'clock') {
    workOnClock();
    return;
  }
  if (state.panel === 'drawer' && !state.drawerOpen) {
    openDrawer();
  }
}

const HOTSPOTS = [
  { id: 'keypad', x: 948, y: 140, w: 96, h: 140 },
  { id: 'chain', x: 918, y: 282, w: 238, h: 84 },
  { id: 'dial', x: 964, y: 404, w: 146, h: 96 },
  { id: 'door', x: 918, y: 92, w: 238, h: 468 },
  { id: 'books', x: 42, y: 104, w: 252, h: 452 },
  { id: 'painting', x: 320, y: 90, w: 258, h: 228 },
  { id: 'clock', x: 572, y: 96, w: 152, h: 356 },
  { id: 'drawer', x: 410, y: 456, w: 166, h: 72 },
  { id: 'desk', x: 310, y: 400, w: 324, h: 160 },
  { id: 'safe', x: 648, y: 438, w: 132, h: 112 },
  { id: 'window', x: 742, y: 96, w: 128, h: 196 },
  { id: 'plant', x: 760, y: 392, w: 136, h: 168 },
  { id: 'rug', x: 360, y: 566, w: 560, h: 76 },
];

function roomClick(p) {
  const spot = HOTSPOTS.find((h) => inside(p, h));
  if (!spot) {
    sfx.click();
    return;
  }
  // With every lock open, clicking anywhere on the door opens it.
  if (locksOpen() === 3 && ['keypad', 'chain', 'dial', 'door'].includes(spot.id)) {
    openDoor();
    return;
  }
  if (spot.id === 'books') { state.panel = 'books'; sfx.page(); }
  else if (spot.id === 'painting') { state.panel = 'painting'; sfx.page(); }
  else if (spot.id === 'clock') {
    state.panel = 'clock';
    sfx.click();
    if (!state.clockOpen && state.inv.includes('screwdriver')) {
      say('Four screws. Click the clock again to open its back.');
    }
  }
  else if (spot.id === 'drawer' || spot.id === 'desk') openDrawer();
  else if (spot.id === 'safe') { state.panel = 'safe'; sfx.thunk(); }
  else if (spot.id === 'keypad') { state.panel = 'keypad'; sfx.beep(); }
  else if (spot.id === 'chain') unlockChain();
  else if (spot.id === 'dial') {
    state.panel = 'dial';
    sfx.dialTick();
    if (!state.inv.includes('windingkey')) {
      say('Sun, moon, star dials — and a square socket that wants a winding key.');
    }
  }
  else if (spot.id === 'door') openDoor();
  else if (spot.id === 'window') {
    sfx.click();
    say('Moonlight, rooftops, and a long way down. The door is the honest exit.');
  }
  else if (spot.id === 'plant') {
    sfx.page();
    say('A fern, thriving on neglect. Nothing hidden in the soil but soil.');
  }
  else if (spot.id === 'rug') {
    sfx.click();
    say('Woven along the border, over and over: sun, moon, star.');
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPos(event);
  if (state.screen === 'title') {
    if (inside(p, { x: 500, y: 500, w: 280, h: 56 })) startGame();
    return;
  }
  if (state.screen === 'win') {
    if (inside(p, { x: 500, y: 472, w: 280, h: 54 })) startGame();
    return;
  }
  state.clicks++;
  // inventory and buttons first
  const slot = inventorySlots().find((s) => inside(p, s));
  if (slot && state.inv.includes(slot.id)) {
    if (slot.id === 'note') {
      state.panel = 'note';
      sfx.page();
    } else {
      state.selected = state.selected === slot.id ? null : slot.id;
      sfx.click();
      say(ITEMS[slot.id].name + ' — ' + ITEMS[slot.id].hint + '. Click its target.');
    }
    return;
  }
  if (inside(p, { x: 856, y: 656, w: 152, h: 48 })) { useHint(); return; }
  if (inside(p, { x: 1024, y: 656, w: 152, h: 48 })) { startGame(); return; }
  if (state.panel) { panelClick(p); return; }
  roomClick(p);
});

window.addEventListener('keydown', (event) => {
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    startGame();
    return;
  }
  if (state.screen !== 'game') return;
  if (event.key === 'Escape') state.panel = null;
  else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') startGame();
  else if (state.panel === 'keypad' && /^[0-9]$/.test(event.key)) pressKeypad(event.key);
  else if (state.panel === 'keypad' && event.key === 'Backspace') pressKeypad('C');
  else if (state.panel === 'keypad' && event.key === 'Enter') pressKeypad('↵');
  else if ((state.panel === 'safe' || state.panel === 'dial') && event.key === 'Tab') {
    event.preventDefault();
    state.dialFocus = (state.dialFocus + 1) % 3;
    sfx.click();
  }
  else if ((state.panel === 'safe' || state.panel === 'dial') && event.key === 'ArrowUp') {
    turnDial(state.panel === 'safe' ? 'safe' : 'symbol', state.dialFocus, 1);
  }
  else if ((state.panel === 'safe' || state.panel === 'dial') && event.key === 'ArrowDown') {
    turnDial(state.panel === 'safe' ? 'safe' : 'symbol', state.dialFocus, -1);
  }
  else if ((state.panel === 'safe' || state.panel === 'dial') && event.key === 'Enter') {
    pullAction(state.panel === 'safe' ? 'safe' : 'symbol');
  }
});

// ---- screenshot presets and the main loop ---------------------------------
// ?shot=1..4 poses real game states so screenshots are honest renders:
// cover room mid-escape, keypad panel, safe dials, and the dawn win.

function applyShotPreset(n) {
  state = freshState();
  state.screen = 'game';
  const now = performance.now();
  state.startedAt = now - 222000;
  state.lastProgressAt = now - 60000;
  state.booksSolved = true;
  state.drawerOpen = true;
  state.inv = ['brasskey', 'screwdriver', 'note'];
  state.clicks = 14;
  if (n === 1) {
    state.locks.keypad = true;
    state.message = 'Lock 1 open. Two opinions remain: the chain and the deadbolt.';
    state.messageAt = now;
  } else if (n === 2) {
    state.panel = 'keypad';
    state.keypadEntry = '74';
    state.message = 'The door remembers the leaving time.';
    state.messageAt = now;
  } else if (n === 3) {
    state.clockOpen = true;
    state.inv.push('windingkey');
    state.locks.keypad = true;
    state.safeDials = [3, 1, 4];
    state.panel = 'safe';
    state.message = 'Moons, flame, shelves.';
    state.messageAt = now;
  } else if (n === 4) {
    state.clockOpen = true;
    state.safeOpen = true;
    state.inv.push('windingkey', 'ironkey');
    state.locks = { keypad: true, chain: true, dial: true };
    state.symbolDials = [0, 1, 2];
    state.doorOpen = true;
    state.screen = 'win';
    state.startedAt = now - 402000;
    state.finishedAt = now;
    state.clicks = 23;
    state.hintsUsed = 1;
  }
}

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) applyShotPreset(Number(shotParam));

function render(now) {
  drawRoom(ctx, state, now);
  drawHud(now);
  drawInventory(now);
  if (state.screen === 'game') {
    drawPanel(ctx, state);
    drawMessage(now);
  } else if (state.screen === 'title') {
    drawTitle();
  } else if (state.screen === 'win') {
    drawWin(now);
  }
}

function frame(now) {
  render(now);
  requestAnimationFrame(frame);
}

// Draw one frame synchronously so the room is visible immediately on load.
render(performance.now());
requestAnimationFrame(frame);
