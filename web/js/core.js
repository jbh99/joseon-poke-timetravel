// Core: canvas, input, assets, UI drawing, dialogue, scene stack.
export const VW = 480, VH = 270, TILE = 24;
// the game's version (a bug report would name it, report.js): goes up with versionName in mobile/android/app/build.gradle
export const VERSION = '1.54';
// G.W: how wide the world is drawn, in game pixels. VW everywhere but on a touch screen wider than 16:9, where the
// field runs on under the button column to the screen's edge (1.28; fit below). The UI keeps to the left VW of it.
export const G = { S: 2, W: VW, time: 0, real: 0, dt: 0, speed: 1, scene: null, overlays: [], touchL: 0 };

// player preferences kept per browser (sound; up to 1.29 also `hints`, the line of key hints at the bottom of the
// screen, which went in 1.30 and is ignored in prefs kept from before); storage can be blocked, so every access is guarded
// volume: how loud the game is, 0 to 100 (1.38; the sound switch still turns it all off)
export const prefs = { muted: false, volume: 100 };
try { Object.assign(prefs, JSON.parse(localStorage.getItem('joseon-prefs') || '{}')); } catch (e) { /* private mode */ }
export function setPref(k, v) { prefs[k] = v; try { localStorage.setItem('joseon-prefs', JSON.stringify(prefs)); } catch (e) { /* private mode */ } }

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const WIDEST = 640; // the widest the field is drawn (a 21:9 phone); a screen wider still keeps a strip at each side
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = randInt(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

// touch screens get the on-screen pad: the Android app always, phones and tablets by their coarse pointer, ?touch=1 for testing
export const APP = !!window.Capacitor?.isNativePlatform?.();
export const touchUI = APP || /[?&]touch=1/.test(location.search) || !!window.matchMedia?.('(pointer: coarse)').matches;
// what the game's real-time dangers (falling fire, constables on their beat) wait for: the guide or another HTML panel
// over the game (G.paused), a phone's menu panel (G.menuOpen), and a phone held upright, whose game the turn-sideways
// notice covers (index.html #rotate; up to 1.19 the fire went on falling behind it, and the constables kept walking)
const UPRIGHT = window.matchMedia?.('(orientation: portrait)');
export const held = () => !!(G.paused || G.menuOpen || (touchUI && UPRIGHT?.matches));

// ---------------------------------------------------------------- canvas
export function initCanvas() {
  if (touchUI) document.body.classList.add('touch');
  if (APP) document.body.classList.add('app');
  const screen = document.getElementById('screen');
  G.screen = screen;
  G.sctx = screen.getContext('2d');
  G.low = document.createElement('canvas');
  G.low.width = VW; G.low.height = VH;
  G.lctx = G.low.getContext('2d');
  G.lctx.imageSmoothingEnabled = false;
  // fill the browser window (letterboxed 16:9); the backing store matches device pixels so UI text stays sharp
  const fit = () => {
    const dpr = window.devicePixelRatio || 1, root = document.documentElement.style;
    let w = innerWidth, hudTop = false, wide = VW;
    if (touchUI) {
      // The game takes the screen from edge to edge (inside the safe-area insets body.touch pads itself by). Its UI
      // (menus, dialogue, the HUD) keeps to the left VW game pixels at the height's scale; the field alone runs on to
      // the right under the column of buttons, 150-210px, whose buttons alone take touches. A 16:9 or squarer screen
      // has no room for the column beside a full-height UI, so the scale drops until it has. (Up to 1.27 that strip
      // was black, a fifth of a phone's screen; up to 1.13 the column lay over the UI's right edge and took every tap
      // meant for it: closing the Pokédex, a menu's rows, the goal box.) The pad lies over the lower-left corner.
      const b = getComputedStyle(document.body), inner = w - parseFloat(b.paddingLeft) - parseFloat(b.paddingRight);
      const least = Math.round(clamp(inner * 0.18, 120, 170)), k = Math.min(innerHeight / VH, (inner - least) / VW);
      wide = clamp(Math.floor(inner / k), VW, WIDEST);
      const pad = clamp(Math.round((wide - VW) * k), least, 210);
      root.setProperty('--pad', pad + 'px');
      // under 156px the move buttons are smaller than their full 56px: the column's narrow layout (index.html #touch.slim)
      document.getElementById('touch')?.classList.toggle('slim', pad < 156);
      root.setProperty('--gameL', Math.max(0, (inner - wide * k) / 2) + 'px');
      w = wide * k;
      const dpad = Math.round(clamp(innerHeight * 0.34, 104, 150));
      root.setProperty('--dpad', dpad + 'px');
      // what the pad covers of the game's lower-left corner, in game pixels: HUD text there moves right of it
      G.touchL = Math.ceil((dpad + 18) / k);
    }
    if (wide !== G.W || G.low.width !== wide) { G.W = wide; G.low.width = wide; G.lctx.imageSmoothingEnabled = false; }
    let css = Math.min(w / G.W, innerHeight / VH);
    // a window of the game's own shape (960x540, a 16:9 screen in full) has no strip beside or above the game for the
    // HUD buttons, which then lay faded over the goal box: the game gives up a strip at the top for them instead
    // (a window too narrow for their row keeps them faded over the game)
    const side = (k) => (innerWidth - VW * k) / 2 >= 124, above = (k) => (innerHeight - VH * k) / 2 >= 36;
    if (!touchUI && !side(css) && !above(css) && innerWidth >= 720) { css = Math.min(w / VW, (innerHeight - 40) / VH); hudTop = !side(css); }
    screen.style.marginTop = hudTop ? '40px' : '';
    const S = Math.max(0.5, css * dpr);
    G.S = S;
    screen.width = Math.round(G.W * S); screen.height = Math.round(VH * S);
    screen.style.width = Math.floor(G.W * css) + 'px';
    screen.style.height = Math.floor(VH * css) + 'px';
    G.sctx.imageSmoothingEnabled = false;
    if (touchUI) { // a co-op guest's streamed picture lies exactly over the game
      const r = screen.getBoundingClientRect();
      // (--uiW: the UI's 480 of it, where a guest's 16:9 picture goes)
      for (const [k, v] of [['--gameX', r.left], ['--gameY', r.top], ['--gameW', r.width], ['--gameH', r.height], ['--uiW', r.width * VW / G.W]]) root.setProperty(k, v + 'px');
      // the free half beside the Menu and Tab buttons, in game pixels: a dungeon draws its minimap there (1.28). On a
      // squarer screen that half lies above the game's picture, and the minimap keeps its old place
      const m = document.querySelector('#touch .mapslot')?.getBoundingClientRect();
      G.mapSlot = m && m.width > 20 && m.top >= r.top - 1 && m.bottom <= r.bottom ? { x: (m.left - r.left) / css, y: (m.top - r.top) / css, w: m.width / css, h: m.height / css } : null;
    }
    // the HUD buttons go in the free strip beside or above the game (into the menu panel on touch screens); with no room they fade over it
    const hud = document.getElementById('hud');
    if (hud) hud.className = touchUI ? 'inmenu' : side(css) ? 'side' : hudTop || above(css) ? '' : 'over';
  };
  addEventListener('resize', fit);
  fit();
  // the minimap's slot moves when the buttons beside it change their width (the fonts arriving, the language)
  const slot = touchUI && document.querySelector('#touch .mapslot');
  if (slot && window.ResizeObserver) new ResizeObserver(fit).observe(slot);
  // mouse clicks and taps on the screen, in UI coordinates (VW x VH); read once per frame like a key press
  const toUI = (e) => { const r = screen.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * G.W, y: (e.clientY - r.top) / r.height * VH }; };
  // a press dragged across the screen adds its movement to input.pan (the world map scrolls with it). It counts as a
  // drag once it has travelled a few CSS pixels (more for a finger, whose taps wobble); the click a drag ends in is dropped.
  let press = null, dragged = false;
  screen.addEventListener('pointerdown', (e) => {
    if (G.paused || e.button > 0) return;
    const p = toUI(e);
    press = { id: e.pointerId, x: p.x, y: p.y, cx: e.clientX, cy: e.clientY, far: e.pointerType === 'mouse' ? 5 : 12 }; dragged = false;
    capture(screen, e.pointerId);
  });
  screen.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (!dragged && Math.hypot(e.clientX - press.cx, e.clientY - press.cy) > press.far) dragged = true;
    if (!dragged) return;
    const p = toUI(e);
    input.pan.x += p.x - press.x; input.pan.y += p.y - press.y;
    press.x = p.x; press.y = p.y;
  });
  const lift = (e) => { if (press?.id === e.pointerId) press = null; };
  screen.addEventListener('pointerup', lift); screen.addEventListener('pointercancel', lift);
  screen.addEventListener('wheel', (e) => { e.preventDefault(); input.pan.x -= e.deltaX * 0.5; input.pan.y -= e.deltaY * 0.5; }, { passive: false });
  screen.addEventListener('click', (e) => {
    if (G.paused) return;
    if (dragged) { dragged = false; return; }
    input.click = toUI(e);
  });
}

// ---------------------------------------------------------------- input
// arrows move and Q W E R fire moves 1-4, so the letters that used to share those keys moved
// (quests Q → J, menu E → C, rest R → A); Tab tags the next teammate in, P opens the companion roster outside dungeons;
// the number keys 1-3 set the game speed (main.js)
const KEYMAP = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyZ: 'ok', Enter: 'ok', Space: 'ok', KeyX: 'cancel', Escape: 'cancel', Backspace: 'cancel',
  KeyQ: 'm1', KeyW: 'm2', KeyE: 'm3', KeyR: 'm4', ShiftLeft: 'shift', ShiftRight: 'shift',
  Tab: 'tag', KeyJ: 'quest', KeyP: 'party', KeyM: 'map', KeyC: 'menu', KeyA: 'rest',
};
export const input = {
  down: new Set(), pressed: new Set(), repeatAt: {}, click: null, pan: { x: 0, y: 0 },
  // the click if it landed inside the box (and consumes it)
  tap(x, y, w, h) { const c = this.click; if (c && c.x >= x && c.x < x + w && c.y >= y && c.y < y + h) { this.click = null; return c; } return null; },
  hit(k) { if (this.pressed.has(k)) { this.pressed.delete(k); return true; } return false; },
  isDown(k) { return this.down.has(k); },
  any() { return this.pressed.size > 0; },
  clear() { this.pressed.clear(); },
  // held direction with key-repeat for menus
  repeat(k, first = 0.32, rate = 0.09) {
    if (this.hit(k)) { this.repeatAt[k] = G.real + first; return true; } // real time: menus scroll at the same pace at any game speed
    if (this.isDown(k) && G.real >= (this.repeatAt[k] || 1e9)) { this.repeatAt[k] = G.real + rate; return true; }
    return false;
  },
  dir() { return { dx: (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0), dy: (this.isDown('down') ? 1 : 0) - (this.isDown('up') ? 1 : 0) }; },
};
addEventListener('keydown', (e) => {
  const k = KEYMAP[e.code];
  if (!k || G.paused || G.menuOpen) return; // G.paused: the HTML guide is open; G.menuOpen: a phone's Menu panel
  e.preventDefault();
  if (!input.down.has(k)) input.pressed.add(k);
  input.down.add(k);
});
// letting go ends the key's menu auto-repeat, so a held arrow (walking, say) never scrolls a menu that opens mid-hold
const release = (k) => { input.down.delete(k); delete input.repeatAt[k]; };
addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) release(k); });
addEventListener('blur', () => { input.down.clear(); input.repeatAt = {}; });

// What holds the game still (G.paused): an HTML panel open over it (the guide, co-op, the cloud, a bug report, the search box), or being
// a co-op guest, who watches the host's game (G.guest, netui.js). Whoever opens or closes one says so here (1.31: each
// wrote G.paused itself, and a guest closing the guide or the cloud panel set its own game going under the host's
// picture, every press played twice)
const PANELS = ['guide', 'mp', 'cloud', 'report', 'ask', 'hof'];
const panelOpen = (id) => { const el = document.getElementById(id); return !!el && !el.hidden; };
export function repause() { G.paused = !!G.guest || PANELS.some(panelOpen); }
// a panel that keeps the keys to itself is open: a co-op guest's go nowhere then (netui.js). The co-op panel is not one
// of them: it stands beside the picture with the keys' list and the chat, and a guest may well play with it open
export const keysHeld = () => PANELS.some((id) => id !== 'mp' && panelOpen(id));
const press = (k) => { if (G.paused || G.menuOpen) return; if (!input.down.has(k)) input.pressed.add(k); input.down.add(k); }; // the guide, the search box or a phone's Menu panel is open
// keeps a finger's pointer on the control it started on; capture can be refused (the pointer already ended), which is harmless
const capture = (el, id) => { try { el.setPointerCapture(id); } catch (e) { /* pointer gone */ } };

// touch pad: each button holds its action like the key with the same letter. Pointer events give every finger
// its own pointer, so the pad and a button work together (⇧ + direction). A co-op guest's G.onPadKey / G.onPadDir
// take the input instead (netui.js).
export function initTouch() {
  if (!touchUI) return;
  document.querySelectorAll('#touch button[data-k]').forEach((b) => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); capture(b, e.pointerId); b.classList.add('on');
      if (!G.onPadKey?.(k)) press(k);
    });
    const up = () => { b.classList.remove('on'); release(k); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  });
  initDpad();
  initMenu();
  document.getElementById('touch').addEventListener('contextmenu', (e) => e.preventDefault());
}
// A touch screen's Q W E R buttons carry the leader's moves: each one's name, the PP it has left and how far it
// reaches (1.28; up to 1.27 they said only their letter, and the list lay over the field beside them). main.js hands
// over what the dungeon named this frame, [{ name, pp, max, color, reach }], or null on any other screen: there the
// buttons hide and the field shows, but a co-op guest's keep their bare letters (the moves are the host's to know).
let padShown = '', padBox, pad8 = false, padGuest = false;
export function padMoves(list, guest) {
  if (!touchUI) return;
  padGuest = !!guest;
  // a guest's buttons carry the moves of the Pokémon it steers as the host tells them (main.js hands NET.moves over; 1.31:
  // up to 1.30 they kept their bare letters, and went by the guest's own game for which to show: a guest who joined from
  // a dungeon of its own with two moves had no E and R for the host's four). A host that does not tell leaves the four letters
  const key = guest ? (list ? 'g' + JSON.stringify(list) : 'plain') : list ? JSON.stringify(list) : 'off';
  if (key === padShown) return;
  padShown = key;
  padBox ||= document.querySelector('#touch .moves');
  padBox.classList.toggle('off', key === 'off'); padBox.classList.toggle('plain', key === 'plain');
  pad8 = key !== 'off'; // a dungeon walks eight ways: the pad's diagonal arrows light up and get their full 45° (initDpad)
  document.getElementById('dpad').classList.toggle('d8', pad8);
  padBox.querySelectorAll('button').forEach((b, i) => {
    const m = list?.[i];
    b.classList.toggle('none', !!list && !m); b.classList.toggle('out', !!m && !m.pp);
    b.style.borderColor = m ? m.color : '';
    b.querySelector('.nm').textContent = m ? m.name : '';
    b.querySelector('.rg').textContent = m ? m.reach : '';
    b.querySelector('.pp').textContent = m ? `${m.pp}/${m.max}` : '';
  });
}
// The menu button (apart from the move buttons) opens a panel: the game's own menus, offered only where the screen
// answers to them (a scene's padKeys) and nothing is open over it, then the HUD buttons, moved into it. A game button
// closes the panel and acts as its key; sound, speed and language (data-stay) keep it open to show the change.
function initMenu() {
  const panel = document.getElementById('tmenu'), btn = document.getElementById('btn-tmenu');
  panel.querySelector('.slot').append(document.getElementById('hud'));
  const show = (on) => {
    panel.hidden = !on; btn.classList.toggle('on', on); G.menuOpen = on;
    // nothing held goes on behind the panel (1.30; up to 1.29 a thumb left on the pad kept the team walking there, with a
    // dungeon's timed attacks held still for it): the keys are let go and the pad stands still until the panel closes
    if (on) { padDrop(); input.down.clear(); input.pressed.clear(); input.repeatAt = {}; }
    const keys = padGuest ? ['rest'] : G.overlays.length || fade.a > 0 ? [] : G.scene?.padKeys || []; // (a co-op guest: resting is all the host takes of these, netui.js)
    if (on) panel.querySelectorAll('button[data-k]').forEach((b) => { b.disabled = !keys.includes(b.dataset.k); });
  };
  btn.addEventListener('click', () => show(panel.hidden));
  // capture: the panel closes before a button's own handler opens the guide, co-op or sign-in over it
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (e.target === panel || b?.hasAttribute('data-close')) return show(false);
    if (!b || b.hasAttribute('data-stay')) return;
    show(false);
    const k = b.dataset.k;
    if (k && !G.onPadKey?.(k)) { press(k); release(k); }
  }, true);
}
// 8-way pad. Where walking is four-way (towns, the map, menus) straight directions get 60° each and diagonals 30°, so a
// slightly crooked thumb still walks straight; in a dungeon, which walks eight ways, each direction gets its 45° (1.28:
// DIRS8, with the pad's four diagonal arrows lit; up to 1.27 the pad showed four arrows and a diagonal took a careful thumb)
const DIRS = [[30, ['right']], [60, ['down', 'right']], [120, ['down']], [150, ['down', 'left']], [210, ['left']], [240, ['up', 'left']], [300, ['up']], [330, ['up', 'right']], [361, ['right']]];
const DIRS8 = [[22.5, ['right']], [67.5, ['down', 'right']], [112.5, ['down']], [157.5, ['down', 'left']], [202.5, ['left']], [247.5, ['up', 'left']], [292.5, ['up']], [337.5, ['up', 'right']], [361, ['right']]];
let padDrop = () => {}; // lets go of whatever the pad holds (initMenu: the Menu panel opened over it)
function initDpad() {
  const pad = document.getElementById('dpad'), knob = pad.querySelector('i');
  let held = [], id = null;
  const set = (keys) => {
    if (keys.join() === held.join()) return;
    for (const k of held) if (!keys.includes(k)) release(k);
    const dx = keys.includes('right') - keys.includes('left'), dy = keys.includes('down') - keys.includes('up');
    if (!G.onPadDir?.(dx, dy)) for (const k of keys) if (!held.includes(k)) press(k);
    held = keys;
  };
  padDrop = () => set([]);
  const move = (e) => {
    const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    const d = Math.hypot(x, y), m = Math.min(d, r.width * 0.3);
    knob.style.transform = d ? `translate(${x / d * m}px, ${y / d * m}px)` : '';
    if (d < r.width * 0.12 || G.menuOpen) return set([]); // the middle is a dead zone (and the Menu panel stops the pad)
    const a = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; // 0 = right, 90 = down
    set((pad8 && !G.overlays.length ? DIRS8 : DIRS).find(([lim]) => a < lim)[1]); // (a menu or dialogue over the dungeon is four-way again)
  };
  pad.addEventListener('pointerdown', (e) => {
    if (id !== null) return;
    e.preventDefault(); id = e.pointerId; capture(pad, id); pad.classList.add('on'); move(e);
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  const end = (e) => { if (e.pointerId !== id) return; id = null; pad.classList.remove('on'); knob.style.transform = ''; set([]); };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
}

// Bluetooth / USB gamepads (standard layout), read once per frame by main.js after one connects:
// A OK, B menu, X Y LB RB moves 1-4, LT face only, RT rest, Select quests, Start menu, L3 map, R3 tag, d-pad or left stick moves
const PAD_KEYS = ['ok', 'cancel', 'm1', 'm2', 'm3', 'm4', 'shift', 'rest', 'quest', 'menu', 'map', 'tag', 'up', 'down', 'left', 'right'];
let padHeld = new Set();
export function pollGamepads() {
  const now = new Set();
  for (const p of navigator.getGamepads?.() || []) {
    if (!p) continue;
    p.buttons.forEach((b, i) => { if (b.pressed && PAD_KEYS[i]) now.add(PAD_KEYS[i]); });
    const [ax = 0, ay = 0] = p.axes;
    if (ax < -0.5) now.add('left'); else if (ax > 0.5) now.add('right');
    if (ay < -0.5) now.add('up'); else if (ay > 0.5) now.add('down');
  }
  if (G.onGamepad?.(now, padHeld)) { for (const k of padHeld) release(k); padHeld = now; return; } // a co-op guest's pad steers on the host (netui.js)
  if (G.paused || G.menuOpen) now.clear();
  for (const k of padHeld) if (!now.has(k)) release(k);
  for (const k of now) if (!padHeld.has(k)) { press(k); G.onFirstInput?.(); }
  padHeld = now;
}

// ---------------------------------------------------------------- assets
// A file that fails to load is tried again (1.16; until 1.15 a picture or chunk set that failed once stayed missing
// for the whole session): RETRY seconds apart at once, then, once those failed too, whenever it is asked for again
// LATER ms or more after its last failure. The callers ask on every use (a draw calls img(), pmd.js sprite/tileSet
// call it for the pictures they hold), so what is still wanted comes back on its own once the line does.
const RETRY = [1, 2, 4, 8], LATER = 15000;
const images = new Map();
const jsons = new Map();
// one Image a picture, for every holder: a retry loads it again into that same Image. `im.settled` resolves when it has
// loaded or the round of retries is over (loadImages waits for it: a failure never holds a scene forever)
function fetchImage(im, path) {
  im.tries = 0; im.failedAt = 0;
  im.settled = new Promise((res) => { im.done = res; });
  im.src = 'assets/' + path;
}
export function img(path) {
  let im = images.get(path);
  if (!im) {
    im = new Image();
    im.addEventListener('load', () => im.done());
    im.addEventListener('error', () => {
      const wait = RETRY[im.tries++];
      if (wait) setTimeout(() => { im.src = 'assets/' + path; }, wait * 1000); // setting src again loads it anew
      else { im.failedAt = performance.now(); im.done(); }
    });
    images.set(path, im);
    fetchImage(im, path);
  } else if (im.failedAt && performance.now() - im.failedAt >= LATER) fetchImage(im, path);
  return im;
}
export function loadImages(paths) {
  return Promise.all(paths.map((p) => {
    const im = img(p);
    return im.settled.then(() => { if (!im.naturalWidth) console.warn('missing', p); return im; });
  }));
}
// one fetch a file, however many ask for it at once (a sprite's frame data is asked for by its first draw and by
// spriteReady), with the same retries as a picture: the promise rejects only when the round of retries is over, and
// the next call after that waits LATER ms from that failure before it fetches again (until then it gets the failure)
const getJSON = async (path) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch('assets/' + path);
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return await r.json();
    } catch (e) {
      if (i >= RETRY.length) throw e;
      await new Promise((res) => setTimeout(res, RETRY[i] * 1000));
    }
  }
};
export function loadJSON(path) {
  let j = jsons.get(path);
  if (!j || (j.failedAt && performance.now() - j.failedAt >= LATER)) {
    j = { failedAt: 0 };
    j.p = getJSON(path).catch((e) => { j.failedAt = performance.now(); throw e; });
    j.p.catch(() => {}); // a caller that only wanted it loaded (a preload) leaves no unhandled rejection behind
    jsons.set(path, j);
  }
  return j.p;
}
// The web fonts, with the same retries (1.17: one that failed once ended the boot with "Failed to load"). A face that
// failed stays failed, so a retry is a new face with the same file. The promise resolves when a font has loaded or
// its round is over: the game then draws in a system font until a later try brings it.
export function loadFonts() {
  const one = (family, file) => new Promise((settled) => {
    const attempt = (k, p) => p.then(settled, () => {
      if (k >= RETRY.length) settled();
      setTimeout(() => {
        const face = new FontFace(family, `url(assets/fonts/${file}.woff2)`);
        attempt(k + 1, face.load().then(() => { document.fonts.add(face); }));
      }, k < RETRY.length ? RETRY[k] * 1000 : LATER);
    });
    attempt(0, document.fonts.load(`11px ${family}`));
  });
  return Promise.all([one('Galmuri11', 'Galmuri11'), one('Galmuri11B', 'Galmuri11-Bold'), one('Galmuri9', 'Galmuri9')]);
}
export const ready = (im) => im && im.complete && im.naturalWidth > 0;
// a picture whose round of retries is over without it (img() tries it again when it is next wanted LATER on)
export const failed = (im) => !!im?.failedAt;
// the part of a big prerendered map (a town is up to ~2300x1900 px) inside the view at (vx, vy), drawn at its own place:
// the same pixels as drawing it whole, without the browser handling the off-screen rest every frame
export function drawSeen(c, im, vx, vy) {
  const x0 = Math.max(0, Math.floor(vx)), y0 = Math.max(0, Math.floor(vy));
  const x1 = Math.min(im.width, Math.ceil(vx + G.W)), y1 = Math.min(im.height, Math.ceil(vy + VH));
  if (x1 > x0 && y1 > y0) c.drawImage(im, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
}

// ---------------------------------------------------------------- UI (drawn on the full-resolution screen)
export const COL = {
  paper: '#f3e8cf', paper2: '#e6d5ae', ink: '#2c2119', ink2: '#5b4632', red: '#b2352b', blue: '#2f5d8a',
  green: '#3f7a4f', gold: '#c99a2e', dim: 'rgba(20,14,10,0.62)', hp: '#58b84a', hpLow: '#d8a83a', hpCrit: '#d0453a',
};
export const ui = {
  get c() { return G.sctx; },
  begin() { const c = G.sctx; c.setTransform(G.S, 0, 0, G.S, 0, 0); c.imageSmoothingEnabled = false; c.textBaseline = 'top'; },
  rect(x, y, w, h, color) { this.c.fillStyle = color; this.c.fillRect(x, y, w, h); },
  panel(x, y, w, h, o = {}) {
    const c = this.c;
    c.fillStyle = o.shadow === false ? 'transparent' : 'rgba(0,0,0,0.35)';
    c.fillRect(x + 2, y + 2, w, h);
    c.fillStyle = COL.ink; c.fillRect(x, y, w, h);
    c.fillStyle = o.fill || COL.paper; c.fillRect(x + 1, y + 1, w - 2, h - 2);
    c.fillStyle = o.fill2 || COL.paper2; c.fillRect(x + 1, y + h - 3, w - 2, 2);
    if (o.accent !== false) { // dancheong stripe
      c.fillStyle = COL.red; c.fillRect(x + 1, y + 1, w - 2, 2);
      c.fillStyle = COL.green; c.fillRect(x + 1, y + 3, w - 2, 1);
      c.fillStyle = COL.blue; c.fillRect(x + 1, y + 4, w - 2, 1);
    }
  },
  font(size = 11, bold = false) { return `${size}px ${bold ? 'Galmuri11B' : size <= 9 ? 'Galmuri9' : 'Galmuri11'}`; },
  text(s, x, y, o = {}) {
    const c = this.c;
    c.font = this.font(o.size || 11, o.bold);
    c.textAlign = o.align || 'left';
    if (o.shadow) { c.fillStyle = o.shadow === true ? 'rgba(0,0,0,0.55)' : o.shadow; c.fillText(s, x + 1, y + 1); }
    c.fillStyle = o.color || COL.ink;
    c.fillText(s, x, y);
    return c.measureText(s).width;
  },
  measure(s, size = 11, bold = false) { this.c.font = this.font(size, bold); return this.c.measureText(s).width; },
  // the longest start of s that fits maxW, ending in … when cut (a long English place name in a narrow box)
  fit(s, maxW, size = 11, bold = false) {
    s = String(s);
    if (this.measure(s, size, bold) <= maxW) return s;
    let lo = 0, hi = s.length;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.measure(s.slice(0, m).trimEnd() + '…', size, bold) <= maxW) lo = m; else hi = m - 1; }
    return s.slice(0, lo).trimEnd() + '…';
  },
  wrap(s, maxW, size = 11, bold = false) {
    const out = [];
    for (const para of String(s).split('\n')) {
      let line = '';
      for (const ch of para) {
        if (this.measure(line + ch, size, bold) > maxW && line) {
          // break at the last space when possible
          const sp = line.lastIndexOf(' ');
          if (sp > 0 && ch !== ' ') { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { out.push(line); line = ch === ' ' ? '' : ch; }
        } else line += ch;
      }
      out.push(line);
    }
    return out;
  },
  image(im, sx, sy, sw, sh, dx, dy, dw, dh, flip = false) {
    if (!ready(im)) return;
    const c = this.c;
    if (flip) { c.save(); c.translate(dx + dw, dy); c.scale(-1, 1); c.drawImage(im, sx, sy, sw, sh, 0, 0, dw, dh); c.restore(); }
    else c.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
  },
  bar(x, y, w, h, v, max) {
    const f = clamp(v / max, 0, 1);
    this.rect(x, y, w, h, COL.ink);
    this.rect(x + 1, y + 1, w - 2, h - 2, '#4a3a2c');
    this.rect(x + 1, y + 1, Math.round((w - 2) * f), h - 2, f > 0.5 ? COL.hp : f > 0.2 ? COL.hpLow : COL.hpCrit);
  },
  // Pokémon portrait: the PMD face (expression `emo`) when one exists, else the Pearl front sprite cropped to its centre
  portrait(sp, shiny, x, y, size = 48, emo = 0) {
    this.panel(x, y, size + 4, size + 4, { accent: false, fill: '#fbf5e6' });
    const k = !shiny && G.kao?.(sp);
    if (k && ready(k)) { this.image(k, (emo < k.width / 40 ? emo : 0) * 40, 0, 40, 40, x + 2, y + 2, size, size); return; }
    const im = img(`poke/front/${sp}${shiny ? 's' : ''}.png`), f = im.height || 80; // 80px frames (Pearl), 96px (Black)
    this.image(im, f * 0.1, f * 0.075, f * 0.8, f * 0.8, x + 2, y + 2, size, size);
  },
};

// ---------------------------------------------------------------- dialogue
// lines: [{who, name, text, shiny, choices:[..], onChoice(i), sel}]; who = species id or 'narr'; sel: the choice the
// cursor starts on (the first, unless a question's first answer is one to think twice about: deleting a journey, 1.29)
// The box shows three rows; a longer line (a dungeon's results with many items found) goes on over more pages.
const ROWS = 3;
export class Dialog {
  constructor(lines, onDone) {
    this.lines = lines.filter(Boolean);
    this.i = 0; this.page = 0; this.chars = 0; this.onDone = onDone; this.sel = this.lines[0]?.sel || 0; this.done = false;
    G.dialogSpeaker?.(this.lines[0]);
  }
  get line() { return this.lines[this.i]; }
  relang(sw) { for (const L of this.lines) { L.text = sw(L.text); if (L.name) L.name = sw(L.name); if (L.choices) L.choices = L.choices.map(sw); } }
  // the line's text wrapped to the box (beside the portrait when there is one), and the rows of the page on show
  rows(L) {
    const w = VW - 12 - (typeof L.who === 'number' ? 66 : 10) - 14;
    if (L.wrapped?.text !== L.text) L.wrapped = { text: L.text, rows: ui.wrap(L.text, w) };
    return L.wrapped.rows;
  }
  pageRows(L) { const r = this.rows(L); this.page = Math.min(this.page, Math.ceil(r.length / ROWS) - 1); return r.slice(this.page * ROWS, this.page * ROWS + ROWS); }
  lastPage(L) { return (this.page + 1) * ROWS >= this.rows(L).length; }
  update(dt) {
    const L = this.line;
    if (!L) return;
    const full = this.pageRows(L).join('').length, was = this.chars;
    this.chars = Math.min(full, this.chars + dt * 48 * (input.isDown('ok') ? 3 : 1));
    // a press or a tap in the very frame the last letter came out was meant to hurry the text: the question comes up now
    // and takes the next one (1.54: up to 1.53 that press picked the first answer, which had not been on the screen yet)
    if (L.choices && was < full && this.chars >= full && this.lastPage(L)) { input.click = null; input.hit('ok'); input.hit('cancel'); return; }
    if (L.choices && this.chars >= full && this.lastPage(L)) {
      if (input.repeat('up') || input.repeat('left')) { this.sel = (this.sel + L.choices.length - 1) % L.choices.length; G.sfx?.('cursor'); }
      if (input.repeat('down') || input.repeat('right')) { this.sel = (this.sel + 1) % L.choices.length; G.sfx?.('cursor'); }
    }
    if (input.click) {
      const b = this.choiceBox;
      if (L.choices && this.chars >= full && this.lastPage(L) && b) { // only a click on a choice picks it
        const k = Math.floor((input.click.y - b.y - 7) / 16);
        if (input.tap(b.x, b.y, b.w, b.h) && k >= 0 && k < L.choices.length) { this.sel = k; this.advance(); }
        input.click = null;
        return;
      }
      input.click = null;
      return this.advance();
    }
    if (input.hit('ok')) this.advance();
    else if (input.hit('cancel')) {
      // X on a question picks its last answer (no / not now / cancel); questions marked cancel:false must be answered with Z
      if (!L.choices || this.chars < full || !this.lastPage(L)) this.advance();
      else if (L.cancel !== false) { this.sel = L.choices.length - 1; this.advance(); }
    }
  }
  advance() {
    const L = this.line, full = this.pageRows(L).join('').length;
    if (this.chars < full) { this.chars = full; return; }
    G.sfx?.('confirm');
    if (!this.lastPage(L)) { this.page++; this.chars = 0; return; }
    if (L.choices) { const s = this.sel; this.sel = 0; L.onChoice?.(s); }
    this.i++; this.chars = 0; this.page = 0; this.sel = this.line?.sel || 0;
    if (this.i >= this.lines.length) { this.done = true; this.onDone?.(); }
    else G.dialogSpeaker?.(this.line);
  }
  drawUI() {
    const L = this.line;
    if (!L) return;
    const h = 62, y = VH - h - 6, x = 6, w = VW - 12;
    const hasP = typeof L.who === 'number';
    ui.panel(x, y, w, h);
    let tx = x + 10;
    if (hasP) { ui.portrait(L.who, L.shiny, x + 6, y - 30, 52, L.emo || 0); tx = x + 66; }
    if (L.name) {
      const nw = ui.measure(L.name, 11, true) + 14;
      ui.panel(tx - 4, y - 13, nw, 16, { accent: false, fill: COL.ink2 });
      ui.text(L.name, tx + 3, y - 10, { color: '#fff4dc', bold: true });
    }
    // the page's rows, typed out a character at a time (wrapped whole first, so words never jump between rows)
    const rows = this.pageRows(L), full = rows.join('').length;
    let left = Math.floor(this.chars);
    rows.forEach((row, k) => { if (left > 0) ui.text(row.slice(0, left), tx, y + 11 + k * 15, { color: L.who === 'narr' ? COL.ink2 : COL.ink }); left -= row.length; });
    if (L.choices && this.chars >= full && this.lastPage(L)) {
      const cw = Math.max(...L.choices.map((c) => ui.measure(c))) + 30, ch = L.choices.length * 16 + 10;
      ui.panel(VW - cw - 10, y - ch - 6, cw, ch);
      this.choiceBox = { x: VW - cw - 10, y: y - ch - 6, w: cw, h: ch };
      L.choices.forEach((c, k) => ui.text((k === this.sel ? '▶ ' : '   ') + c, VW - cw, y - ch + 4 + k * 16));
    } else if (this.chars >= full && Math.floor(G.time * 3) % 2) ui.text('▼', x + w - 16, y + h - 15, { color: COL.red });
  }
}

export function say(lines, onDone) {
  return new Promise((res) => {
    if (!lines.length) { onDone?.(); return res(); } // nothing to say (a Boss Tower keeper has no parting words)
    const d = new Dialog(lines, () => { onDone?.(); res(); });
    G.overlays.push(d);
  });
}

// generic vertical menu overlay. A title, a row's label, right side or desc may be a function, read each time it is drawn,
// for text that changes while the menu stays open (the market's money after a purchase, the count of an item in the bag)
// or that is put together out of several pieces (a move's type, power and range): a switch of the language finds only
// whole texts again (i18n.js swapText)
const shown = (v) => (typeof v === 'function' ? v() : v);
export class Menu {
  constructor(items, o = {}) {
    this.items = items; this.sel = o.sel || 0; this.o = o; this.done = false;
  }
  relang(sw) {
    const keep = (v) => (typeof v === 'function' ? v : sw(v)); // a function follows the language by itself
    for (const it of this.items) { it.label = keep(it.label); it.right = keep(it.right); it.desc = keep(it.desc); }
    if (this.o.title) this.o.title = keep(this.o.title);
  }
  update() {
    const n = this.items.length;
    if (input.repeat('up')) { this.sel = (this.sel + n - 1) % n; G.sfx?.('cursor'); }
    if (input.repeat('down')) { this.sel = (this.sel + 1) % n; G.sfx?.('cursor'); }
    // ◀ ▶ jump a page in long lists (a roster holds up to 700)
    const page = this.box?.rows || n;
    if (n > page && input.repeat('left')) { this.sel = Math.max(0, this.sel - page); G.sfx?.('cursor'); }
    if (n > page && input.repeat('right')) { this.sel = Math.min(n - 1, this.sel + page); G.sfx?.('cursor'); }
    // ◀ ▶ on a row with a value to turn (Settings: the volume) turn it, in a list short enough to need no paging
    const turn = n <= page && this.items[this.sel]?.adj;
    if (turn && input.repeat('left')) { turn(-1); G.sfx?.('cursor'); }
    if (turn && input.repeat('right')) { turn(1); G.sfx?.('cursor'); }
    // a finger dragged over a long list scrolls it a row per 16 px (the click a drag ends in is dropped, see initCanvas)
    if (n > page && input.pan.y) {
      this.drag = (this.drag || 0) + input.pan.y;
      const k = Math.trunc(this.drag / 16);
      if (k) { this.drag -= k * 16; this.sel = clamp(this.sel - k, 0, n - 1); }
    }
    const b = this.box;
    if (input.click && b) {
      const j = Math.floor((input.click.y - b.y - 5) / 16);
      if (input.tap(b.x, b.y, b.w, b.h)) { if (j >= 0 && j < b.rows) { this.sel = b.top + j; this.pick(); } return; }
      input.click = null; G.sfx?.('cancel'); this.done = true; this.o.onCancel?.(); return;
    }
    if (input.hit('ok')) this.pick();
    else if (input.hit('cancel') || (this.o.toggle && input.hit(this.o.toggle))) { G.sfx?.('cancel'); this.done = true; this.o.onCancel?.(); } // toggle: the key that opened it closes it
  }
  pick() {
    const it = this.items[this.sel];
    if (it.disabled) { G.sfx?.('cancel'); return; }
    G.sfx?.('confirm'); this.done = !this.o.keep; it.fn?.(); this.o.onPick?.(it, this.sel);
  }
  drawUI() {
    const o = this.o, title = o.title && ui.fit(shown(o.title), VW - 22, 11, true), tw = title ? ui.measure(title, 11, true) + 14 : 0;
    // a menu sized by its rows grows to its title (a dungeon's long English name) and to the text on both sides of its
    // rows (until 1.16 only the left: the Revive's HP column ran over the names) as far as the screen allows
    const w = o.w || Math.min(VW - 16, Math.max(90, tw, ...this.items.map((i) => { const r = shown(i.right); return ui.measure(shown(i.label)) + 34 + (r ? ui.measure(r) + 8 : 0); })));
    const x = Math.max(8, Math.min(o.x ?? VW - w - 8, VW - w - 8)), y = o.y ?? (o.title ? 24 : 8); // a title tab sits above the list, so keep it on screen
    // long lists (roster, items) scroll so they never run off the screen
    const n = this.items.length, rows = Math.min(n, Math.max(3, Math.floor((VH - y - (o.desc ? 50 : 14) - 12) / 16)));
    const top = clamp(this.sel - Math.floor(rows / 2), 0, n - rows);
    const h = rows * 16 + 12;
    this.box = { x, y, w, h, rows, top };
    ui.panel(x, y, w, h);
    if (title) { const tx = Math.max(4, Math.min(x, VW - 4 - tw)); ui.panel(tx, y - 15, tw, 16, { accent: false, fill: COL.ink2 }); ui.text(title, tx + 7, y - 12, { color: '#fff4dc', bold: true }); }
    this.items.slice(top, top + rows).forEach((it, j) => {
      // a row too long for a fixed-width menu is cut short rather than run into its right-hand text
      const k = top + j, right = shown(it.right), room = w - 16 - (right ? ui.measure(right) + 8 : 0);
      ui.text(ui.fit((k === this.sel ? '▶ ' : '   ') + shown(it.label), room), x + 8, y + 8 + j * 16, { color: it.disabled ? '#9a8a76' : COL.ink });
      if (right) ui.text(right, x + w - 8, y + 8 + j * 16, { align: 'right', color: COL.ink2 });
    });
    if (top > 0) ui.text('▲', x + w - 12, y - 1, { size: 9, color: COL.red });
    if (top + rows < n) ui.text('▼', x + w - 12, y + h - 10, { size: 9, color: COL.red });
    if (o.desc) { const d = shown(this.items[this.sel]?.desc); if (d) { ui.panel(8, VH - 40, VW - 16, 32); ui.wrap(d, VW - 36, 11).slice(0, 2).forEach((l, i) => ui.text(l, 16, VH - 33 + i * 13)); } }
  }
}
export function openMenu(items, o) { const m = new Menu(items, o); G.overlays.push(m); return m; }

// a one-line text box over the game (the roster search) for the keyboard or the phone's own keyboard; game keys pause
// while it is open (G.paused, as for the guide) and keys typed into it never reach the game's shortcuts.
// Resolves to the trimmed text, or null when cancelled.
export function askText(title, value = '', [okText, noText] = ['OK', 'Cancel']) {
  return new Promise((res) => {
    const box = document.createElement('form');
    box.id = 'ask';
    box.innerHTML = '<label></label><input type="search" enterkeyhint="search" autocomplete="off" spellcheck="false"><div><button type="submit"></button><button type="button" data-close></button></div>';
    const [label, field] = [box.querySelector('label'), box.querySelector('input')], [ok, no] = box.querySelectorAll('button');
    label.textContent = title; field.value = value;
    ok.textContent = okText; no.textContent = noText;
    const done = (v) => { box.remove(); repause(); input.down.clear(); input.pressed.clear(); res(v); };
    box.addEventListener('submit', (e) => { e.preventDefault(); done(field.value.trim()); });
    no.addEventListener('click', () => done(null));
    field.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); done(null); } });
    document.body.append(box);
    repause();
    field.focus(); field.select();
  });
}

// toast messages (top centre)
const toasts = [];
export function toast(text, color = COL.ink, secs = 2.4) { toasts.push({ text, color, t: secs }); }
export function relangToasts(sw) { for (const t of toasts) t.text = sw(t.text); }
export function drawToasts(dt) {
  let y = 10;
  for (let i = toasts.length - 1; i >= 0; i--) {
    const t = toasts[i]; t.t -= dt;
    if (t.t <= 0) { toasts.splice(i, 1); continue; }
  }
  for (const t of toasts) {
    const w = ui.measure(t.text) + 20;
    ui.panel((VW - w) / 2, y, w, 18, { accent: false });
    ui.text(t.text, VW / 2, y + 4, { align: 'center', color: t.color });
    y += 21;
  }
}

// ---------------------------------------------------------------- scenes & transitions
export function setScene(s) {
  G.scene?.exit?.();
  G.scene = s;
  s.enter?.();
}
// hold: the screen stays as dark as it is while something the next scene needs still loads (holdFade), then fades in
export const fade = { a: 0, target: 0, speed: 3, color: '#000', cb: null, hold: 0, since: 0 };
export function fadeTo(cb, color = '#000', speed = 3) {
  fade.target = 1; fade.color = color; fade.speed = speed;
  fade.cb = () => { try { cb?.(); } finally { if (!fade.cb) fade.target = 0; } }; // a scene change that fails still fades back in (main.js reports it); one that asks for another goes on to it
}
export function holdFade(p) {
  if (!fade.hold++) fade.since = G.real;
  return Promise.resolve(p).finally(() => { fade.hold--; });
}
export function updateFade(dt) {
  if (fade.a < fade.target) fade.a = Math.min(1, fade.a + dt * fade.speed);
  else if (fade.a > fade.target && !fade.hold) fade.a = Math.max(0, fade.a - dt * fade.speed);
  if (fade.a >= 1 && fade.cb) { const cb = fade.cb; fade.cb = null; cb(); } // also when the screen was already dark (a fade asked for during a hold)
}
// pictures ready to draw: loaded and decoded off the main thread, so their first frame on screen does not stall to
// decode them (a Black town's picture is up to ~2000 px square). One that failed is not counted, so the next town
// entry waits for it again (img() tries it again by then)
export const prepped = new Set();
export function prepImages(paths) {
  return loadImages(paths).then((ims) => Promise.all(ims.map(async (im, i) => {
    if (!im.naturalWidth) return;
    if (im.decode) await im.decode().catch(() => {});
    prepped.add(paths[i]);
  })));
}
