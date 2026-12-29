// Hub town for the current era: generated tile map + Blender-rendered buildings + NPCs.
import { G, VW, VH, TILE, img, ready, drawSeen, input, ui, COL, say, openMenu, toast, fade, fadeTo, setScene, clamp, choice, prefs, setPref, touchUI, held } from './core.js';
import { playBgm, sfx, cry, jingle } from './audio.js';
import { S, DEX, save, ITEMS, SHOP, addItem, takeItem, countItem, itemDef, FORMES, FORME_NORMAL, TMS, TMS5, tmPrice, tmFits, moveUsable } from './game.js';
import { ERAS, QITEMS, CELEBI, KOREA_LAST, isWorld, LIBERATION } from './content.js';
import { tr } from './i18n.js';
import { openPokedex } from './pokedex.js';
import { secondGate, secondGo, secondTracker } from './second.js';
import { hasPmdSprite, pmdFailed, drawPmd, pmdDir, pmdTop, topRow, tileSet, paintTerrain, iconPath } from './pmd.js';
import { questMenu, partyMenu, rosterMenu, itemMenu, trackerText, onTalk, boardMenu, eraComplete, mainStep, settingsMenu, quitItem, sideState, spySuspects, spyActive, spyDue, spyRaid, shownYear, giveMons, forgetMenu, moveInfo, endingOpen, formationMenu } from './quests.js';

// occupied towns (1905 to the liberation of 1945) have constables on patrol (Town.patrols); the independence army's base and the
// Provisional Government in Chongqing (police: false) are out of their reach
export const policed = (era, t) => ((era.year >= 1905 && era.year < 1945) || !!era.occupied) && t.police !== false; // (occupied: 1945's two eras before the liberation, 1.44)
const TOLL = 500, PATROLS = 3; // the constables' demand, and how many pairs walk a town
let police = null; // the patrols of the town you are in, kept while a fight with one of them plays out (Town.policeFight)
export let BLD = {};
export function setBuildings(b) { BLD = b; }
// town and floor layouts rebuilt from Pearl's field data (tools/pearl_maps.py → data/pearl.json)
export let PEARL = { towns: {}, floors: {} };
export function setPearl(p) { PEARL = p; }
// towns drawn from Pokémon Black's own maps (tools/bw/render.py → bw/towns/index.json): picture, walkable grid, lift
export let BW = { towns: {} };
export function setBW(b) { BW = b; }
// wandering villagers per town (rotates by era) and the travel tips they share
const TOWNFOLK = [[16, 19, 133, 175], [52, 25, 39, 183], [104, 54, 133, 216], [300, 263, 175, 39], [177, 194, 25, 52]];
const FOLK_TIPS = () => tr([
  '던전에 갈 땐 오랭열매를 꼭 챙겨. 장사꾼이 팔고 있어!', '주막에서 쉬면 기록이 남고, 동료 명부도 볼 수 있어.',
  '물 위에서 싸우는 곳엔 물 타입 포켓몬만 배에 오를 수 있대. 명부에 물 타입 동료를 모아 둬!', '보스가 큰 기술을 쓴 직후가 기회래. 그때 때리면 1.5배!',
  '쓰러뜨린 야생 포켓몬이 동료가 되고 싶어 할 때가 꽤 많대.', '전설의 포켓몬은 이기면 꼭 동료가 되어 준대!',
  '명부에서 쉬는 동료들도 같이 훈련해서 싸움 경험치를 70%씩 받는대.', '세계 지도에는 마을이 두 개인 시대도 있어. 다른 마을도 들러 봐!',
], [
  'Always pack Oran Berries before a dungeon. The merchant sells them!', 'Resting at the inn saves your journey, and the companion roster is there too.',
  'Where the fighting is on water, only Water-type Pokémon can board. Keep some Water types in your roster!', 'Right after a boss uses a big move is your chance. Hits deal 1.5x!',
  'Defeated wild Pokémon quite often want to join you.', 'Legendary Pokémon always join you once you win!',
  'Companions resting in the roster train too and get 70% of the experience from fights.', 'Some eras have two towns on the world map. Go visit the other one!',
]);

// the pictures a Black town is drawn from (its picture and its cut-outs) for the era's town of that kind, as the Town
// constructor picks it: main.js has them loaded and decoded before the town is entered, the world map asks early
export function townPictures(kind = S.townKind || 1, e = ERAS[S.era]) {
  const def = kind === 2 && e?.town2 ? e.town2 : e?.town;
  return def?.bw && BW.towns[def.bw] ? [`bw/towns/${def.bw}.png`, `bw/towns/${def.bw}_obj.png`] : [];
}

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// a Black town's lift by tile (people stand this far up the picture): the index holds it for the walkable tiles; a tile
// that is not one takes its nearest walkable tile's, so the team walks over it level with the ground around it
function groundLifts(L) {
  const W = L.w, H = L.h, out = new Int16Array(W * H), seen = new Uint8Array(W * H), q = [];
  L.rows.forEach((row, y) => { for (let x = 0; x < W; x++) if (row[x] === '.') { out[y * W + x] = (L.lift[y].charCodeAt(x) - 48) * 2; seen[y * W + x] = 1; q.push(y * W + x); } });
  for (let k = 0; k < q.length; k++) {
    const p = q[k], x = p % W, y = (p - x) / W;
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && b >= 0 && a < W && b < H && !seen[b * W + a]) { seen[b * W + a] = 1; out[b * W + a] = out[p]; q.push(b * W + a); }
  }
  return out;
}
const TOWN_DIRS = ['left', 'right', 'up', 'down'], STEP = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const BG_CACHE = new Map(); // painted town grounds, most recently used last (Town.prerender)
// whether a building or prop can show in the view at (vx, vy) (pixels, town coordinates). Images reach at most about
// eight tiles beside and above their footprint (the palace is 199x185), so the rest is skipped instead of drawn off-screen.
export const objInView = (o, vx, vy) => (o.tx + o.fw + 9) * TILE >= vx && (o.tx - 9) * TILE <= vx + G.W && (o.ty + o.fd + 1) * TILE >= vy && (o.ty + o.fd - 9) * TILE <= vy + VH;

// A boss's form the games draw with a picture this one has no file for (Black and White Kyurem: Pokémon Black holds only
// Kyurem's own): its box icon with the greys moved to another range of light (lo..hi, cast: the tint of that grey) and its
// blue parts to the form's colour (accent), painted once a picture and kept. Up to 1.26 such a form was Kyurem's own
// picture in a pulsing aura, which faded from sight on pale ground: it seemed to change and change back.
const TINTS = {
  black: { lo: 10, hi: 95, cast: [0.9, 0.95, 1.15], accent: [70, 170, 255] },
  white: { lo: 70, hi: 255, cast: [1, 1, 1], accent: [255, 150, 70] },
};
const tintCache = new Map();
function tinted(im, name) {
  const key = im.src + '|' + name;
  if (!tintCache.has(key)) {
    let cv = null;
    try {
      const t = TINTS[name], el = document.createElement('canvas');
      el.width = im.naturalWidth; el.height = im.naturalHeight;
      const x = el.getContext('2d');
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, el.width, el.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue;
        const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b);
        if (mx - Math.min(r, g, b) < 40) { const v = t.lo + (t.hi - t.lo) * mx / 255; for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, Math.round(v * t.cast[k])); }
        else if (b > r + 30) { p[i] = t.accent[0]; p[i + 1] = t.accent[1]; p[i + 2] = t.accent[2]; }
      }
      x.putImageData(d, 0, 0);
      cv = el;
    } catch (e) { cv = null; } // a picture the canvas may not read back: the form keeps the picture as it is
    tintCache.set(key, cv);
  }
  return tintCache.get(key) || im;
}

export function drawMon(c, sp, shiny, x, y, o = {}) {
  // x, y = tile-centre bottom in pixels; o.tint: a form's colours (TINTS), on a box icon only
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(x, y - 5, 8 * (o.scale || 1), 3 * (o.scale || 1), 0, 0, Math.PI * 2); c.fill(); }
  // Gen 1-3: PMD Blue Rescue Team sprites (8 directions); Gen 4, and a sheet that could not be loaded for now: the
  // Pearl box icon
  if (hasPmdSprite(sp) && !pmdFailed(sp)) {
    const dir = o.dir ?? pmdDir(o.face || o.facing || 'down');
    const anim = o.anim || (o.hurt ? 'hurt' : 'walk');
    const t = o.t ?? G.time * (o.moving ? 1 : 0.55) + (o.phase || 0);
    drawPmd(c, sp, shiny, x, y - 5 + (o.hurt && anim !== 'hurt' ? Math.sin(G.time * 40) * 2 : 0), { dir, anim, t, alpha: o.alpha, scale: o.scale });
    if (shiny) sparkle(c, x, y, o);
    return;
  }
  const tint = o.tint && TINTS[o.tint] ? o.tint : null;
  const im = img(iconPath(sp, shiny && !tint)); // a form's colours are painted over the usual picture, not the shiny one
  if (!ready(im)) return;
  if (o.scale && o.scale !== 1) { c.save(); c.translate(x, y); c.scale(o.scale, o.scale); drawMon(c, sp, shiny, 0, 0, { ...o, scale: 1, noShadow: true }); c.restore(); return; }
  const frame = Math.floor(G.time * (o.moving ? 8 : 2.5) + (o.phase || 0)) % 2;
  const flip = o.facing === 'right';
  const bob = o.hurt ? Math.sin(G.time * 40) * 2 : 0;
  c.save();
  if (o.alpha != null) c.globalAlpha = o.alpha;
  const pic = tint ? tinted(im, tint) : im;
  if (flip) { c.translate(Math.round(x + 16 + bob), Math.round(y - 30)); c.scale(-1, 1); c.drawImage(pic, 0, frame * 32, 32, 32, 0, 0, 32, 32); }
  else c.drawImage(pic, 0, frame * 32, 32, 32, Math.round(x - 16 + bob), Math.round(y - 30), 32, 32);
  c.restore();
  if (shiny) sparkle(c, x, y, o);
}
// how far a Pokémon's picture reaches above the bottom of its tile as drawMon paints it standing (pixels): where its
// head ends, for what is drawn over it (the leader's badge, dungeon.js). null until its picture has loaded
const iconTops = new Map();
export function monHead(sp) {
  if (hasPmdSprite(sp) && !pmdFailed(sp)) { const t = pmdTop(sp); return t == null ? null : t + 5; }
  if (iconTops.has(sp)) return iconTops.get(sp);
  const im = img(iconPath(sp, false));
  if (!ready(im)) return null;
  const h = 30 - (topRow(im, 0, 0, 32, 32) ?? 4);
  iconTops.set(sp, h);
  return h;
}
function sparkle(c, x, y, o) {
  if (Math.floor(G.time * 2 + (o.phase || 0)) % 3 !== 0) return;
  c.fillStyle = '#fff8c0';
  const sx = x + 8 * Math.sin(G.time * 3 + (o.phase || 0)), sy = y - 26 + 4 * Math.cos(G.time * 4);
  c.fillRect(Math.round(sx), Math.round(sy) - 2, 1, 5); c.fillRect(Math.round(sx) - 2, Math.round(sy), 5, 1);
}

// terrain classes; the art is PMD chunk sets: `set` paints ground / border (wall) / sea, road and plaza use other sets' floors
const BIOME = {
  spring: { set: 63, road: 7, plaza: 37, tint: null },
  autumn: { set: 28, road: 7, plaza: 37, tint: null },
  snow: { set: 19, road: 18, plaza: 18, tint: null },
  coast: { set: 63, road: 7, plaza: 37, tint: null },
  modern: { set: 40, road: 42, plaza: 7, tint: null },
  camp: { set: 51, road: 50, plaza: 50, tint: 'rgba(200,120,40,0.06)' },
  ancient: { set: 41, road: 50, plaza: 37, tint: null },
  war: { set: 29, road: 40, plaza: 42, tint: 'rgba(60,50,40,0.10)' },
};
for (const b of Object.values(BIOME)) Object.assign(b, { ground: 'ground', road0: b.road, road: 'road', plaza0: b.plaza, plaza: 'plaza', border: 'border' });
export const townSets = () => [...new Set(Object.values(BIOME).flatMap((b) => [b.set, b.road0, b.plaza0]))];

export class Town {
  // kind 1: the era's main town (time gate, notice board, a bigger map); kind 2: its second town, if any
  // o.def / o.battle: a town built as a battlefield for Dungeon (no people, no Time Gate, not the town you stand in)
  constructor(kind = S.townKind || 1, o = {}) {
    this.era = ERAS[S.era];
    this.kind = kind === 2 && this.era.town2 ? 2 : 1;
    this.def = o.def || (this.kind === 2 ? this.era.town2 : this.era.town);
    this.battle = !!o.battle;
    if (!this.battle) S.townKind = this.kind;
    this.bwmap = (this.def.bw && BW.towns[this.def.bw]) || null;
    this.layout = this.bwmap || (this.def.pearl && PEARL.towns[this.def.pearl]) || null;
    if (this.layout) { this.W = this.layout.w; this.H = this.layout.h; this.OX = 0; }
    else {
      this.W = this.kind === 1 ? 52 : 40; this.H = this.kind === 1 ? 32 : 28;
      this.OX = this.kind === 1 ? 6 : 0; // content coordinates were laid out for the 40-wide map
    }
    this.build();
    const coast = this.def.biome === 'coast';
    if (this.layout) { [this.px, this.py] = this.start; this.face = this.startFace; }
    else { [this.px, this.py] = coast ? [this.W - 3, 17] : [this.OX + 19, this.H - 3]; this.face = coast ? 'left' : 'up'; }
    this.arrive = [this.px, this.py];
    // where the save left you, unless a battlefield (Dungeon), or unless that spot is no longer ground to stand on (a save
    // from before a town's map changed, a damaged one): then you arrive as usual instead of standing stuck in a wall
    const [sx, sy] = (!this.battle && S.townPos) || [], stands = (x, y) => this.fence[y]?.[x] === false && this.reaches(x, y);
    let back = Number.isInteger(sx) && stands(sx, sy) ? [sx, sy] : null;
    // somebody stands there now (Lacunosa's people moved when its bridge went, 1.27): the free tile nearest to it
    if (back && this.npcs.some((n) => n.x === sx && n.y === sy)) { const [fx, fy] = this.nearestFree(sx, sy); if (stands(fx, fy)) back = [fx, fy]; }
    const restored = !!back;
    if (!this.battle) S.townPos = null;
    if (restored) [this.px, this.py] = back;
    this.vx = this.px; this.vy = this.py; this.moving = false; this.moveT = 0;
    // the followers walk in a line behind you: the partner first, then the third member (made in update() when the
    // team has one). `who` is the team slot each one shows; walking into the second one swaps the two (update)
    const [qx, qy] = this.layout && !restored ? this.behind : this.besideFree(this.px, this.py);
    this.partner = { x: qx, y: qy, fx: qx, fy: qy, vx: qx, vy: qy, face: 'up', who: 1 };
    this.mate = null;
    if (!this.battle) this.settle();
    this.pairs = [];
    if (!this.battle && policed(this.era, this.def)) this.patrols();
  }
  // a free tile next to (x, y) for a follower, behind your back first
  besideFree(x, y) {
    const back = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[this.face] || [0, 1];
    for (const [dx, dy] of [back, [0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const a = x + dx, b = y + dy;
      if (!this.barred(a, b) && !(a === this.px && b === this.py)) return [a, b];
    }
    return [x, y];
  }
  follower(x, y) { return [this.partner, this.mate].some((f) => f && f.x === x && f.y === y); }

  // Occupied towns (policed: 1905 to the liberation of 1945): three pairs of constables (Mightyena) walk the streets. A pair that spots you
  // comes over and demands TOLL nyang, or a fight right where you stand (policeFight). Either way it leaves you
  // alone for the rest of the visit; a pair beaten is gone. Coming back from that fight, everyone is where they were.
  patrols() {
    const key = `${S.era}:${this.kind}`, back = G.policeBack === key && police?.key === key;
    G.policeBack = null;
    if (!back) police = { key, pairs: Array.from({ length: PATROLS }, () => ({})) };
    const W = this.W, md = (a, b, x, y) => Math.abs(a - x) + Math.abs(b - y);
    const exit = (x, y) => this.exitTiles.some(([a, b]) => a === x && b === y);
    const open = (x, y) => !this.blocked(x, y) && !exit(x, y) && !(x === this.px && y === this.py) && !this.follower(x, y);
    // the streets, walked from where one arrives (you may have come back to a spot off them, or in a pocket they do not reach), away from dead ends
    const [ax, ay] = this.arrive;
    const seen = new Set([ay * W + ax]), q = [[ax, ay]];
    for (let k = 0; k < q.length; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[k][0] + dx, y = q[k][1] + dy;
      if (!seen.has(y * W + x) && !this.blocked(x, y)) { seen.add(y * W + x); q.push([x, y]); }
    }
    const roomy = q.filter(([x, y]) => open(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => open(x + dx, y + dy)).length >= 2);
    police.pairs.forEach((v, k) => {
      if (v.beaten) return;
      let at = back && v.at && open(...v.at) ? v.at : null;
      for (let far = 12; !at && far >= 0; far -= 4) { // well away from you and the other pairs
        const ok = roomy.filter(([x, y]) => md(x, y, this.px, this.py) >= far && this.pairs.every((o) => md(x, y, o.lead.x, o.lead.y) >= far * 0.7));
        at = ok[Math.floor(Math.random() * ok.length)];
      }
      if (!at) return;
      const by = (back && v.by && open(...v.by) && md(...v.by, ...at) === 1 ? v.by : null)
        || [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => [at[0] + dx, at[1] + dy]).find(([x, y]) => open(x, y));
      if (!by) return;
      const name = () => tr('순사 그라에나', 'Constable Mightyena');
      const lead = this.addNpc({ id: `police${k}`, sp: 262, role: 'police' }, name, null, at);
      const tail = this.addNpc({ id: `police${k}b`, sp: 262, role: 'police' }, name, null, by);
      const pair = { lead, tail, v, state: 'walk', t: 0.5 + Math.random(), steps: 0, calm: 0, dir: null };
      lead.pair = tail.pair = pair;
      this.pairs.push(pair);
    });
  }
  // a pair's turn: walking its beat, spotting you (within five tiles), coming over to stop you, or giving up when you
  // get well away. The second constable steps where the first one stood.
  patrolStep(pr, dt) {
    if ((pr.t -= dt) > 0) return;
    const { lead, tail } = pr, md = (n) => Math.abs(n.x - this.px) + Math.abs(n.y - this.py);
    const exit = (x, y) => this.exitTiles.some(([a, b]) => a === x && b === y);
    const open = (x, y) => !this.blocked(x, y) && !exit(x, y) && !(x === this.px && y === this.py) && !this.follower(x, y);
    const move = ([x, y]) => {
      const ox = lead.x, oy = lead.y;
      lead.face = x > ox ? 'right' : x < ox ? 'left' : y > oy ? 'down' : 'up';
      lead.x = x; lead.y = y;
      tail.face = ox > tail.x ? 'right' : ox < tail.x ? 'left' : oy > tail.y ? 'down' : 'up';
      tail.x = ox; tail.y = oy;
    };
    if (pr.state === 'walk') {
      pr.t = 0.5 + Math.random() * 0.25;
      if (!pr.v.done && G.time > pr.calm && Math.min(md(lead), md(tail)) <= 5) { // spotted
        pr.state = 'alert'; pr.t = 0.6; pr.steps = 0;
        for (const n of [lead, tail]) n.face = this.px > n.x ? 'right' : this.px < n.x ? 'left' : this.py > n.y ? 'down' : 'up';
        sfx('whistle');
        return;
      }
      if (Math.random() < 0.15) return; // a pause on the beat
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => open(lead.x + dx, lead.y + dy));
      const fwd = pr.dir && dirs.find(([dx, dy]) => dx === pr.dir[0] && dy === pr.dir[1]);
      const turn = dirs.filter(([dx, dy]) => !pr.dir || dx !== -pr.dir[0] || dy !== -pr.dir[1]);
      const d = fwd && Math.random() < 0.8 ? fwd : choice(turn.length ? turn : dirs.length ? dirs : [null]);
      pr.dir = d;
      if (d) move([lead.x + d[0], lead.y + d[1]]);
      return;
    }
    if (pr.state === 'alert') { pr.state = 'chase'; pr.t = 0; return; }
    pr.t = 0.24; // chasing: a little slower than you walk
    if (md(lead) <= 1 || md(tail) <= 1) return this.checkpoint(pr);
    if (++pr.steps > 40 || md(lead) > 12) { pr.state = 'walk'; pr.calm = G.time + 8; return; } // you got away
    const s = this.stepToward(lead, open);
    if (s) move(s);
  }
  // one tile along the shortest way to you (around people and the followers), or null
  stepToward(n, open) {
    const W = this.W, prev = new Map([[n.y * W + n.x, null]]), q = [[n.x, n.y]];
    let goal = null;
    for (let k = 0; k < q.length && k < 3000 && !goal; k++) {
      const [x, y] = q[k];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx, b = y + dy, key = b * W + a;
        if (prev.has(key)) continue;
        if (a === this.px && b === this.py) { goal = [x, y]; break; }
        if (!open(a, b)) continue;
        prev.set(key, [x, y]); q.push([a, b]);
      }
    }
    if (!goal || (goal[0] === n.x && goal[1] === n.y)) return null;
    let s = goal;
    for (let p = prev.get(s[1] * W + s[0]); p && !(p[0] === n.x && p[1] === n.y); p = prev.get(s[1] * W + s[0])) s = p;
    return s;
  }
  // the stop: TOLL nyang (all you have, if less), or a fight
  checkpoint(pr) {
    pr.state = 'walk'; pr.calm = G.time + 8; this.queued = null;
    for (const n of [pr.lead, pr.tail]) n.face = this.px > n.x ? 'right' : this.px < n.x ? 'left' : n.face;
    const name = pr.lead.name;
    if (!S.money) {
      pr.v.done = true;
      return say([{ who: 262, name, text: tr('거기 서! 검문이다. …빈털터리로군. 쳇, 가 봐.', 'Halt! Inspection. ...Flat broke, are you. Tch, get lost.') }]);
    }
    sfx('whistle');
    say([{ who: 262, name, text: tr(`거기 서! 검문이다. …세금이 밀렸군. ${TOLL}냥 내놔.`, `Halt! Inspection. ...Your taxes are overdue. Hand over ${TOLL} nyang.`),
      choices: tr([`${TOLL}냥을 낸다`, '맞서 싸운다'], [`Pay ${TOLL} nyang`, 'Stand up to them']), cancel: false, onChoice: (i) => {
        if (i) return this.policeFight(pr);
        const take = Math.min(TOLL, S.money);
        S.money -= take; pr.v.done = true;
        sfx('cancel');
        say([{ who: 'narr', text: tr(`순사가 엽전 ${take}냥을 빼앗아 갔다…`, `The constable took ${take} nyang...`) }]);
      } }]);
  }
  policeTalk(pr) {
    if (!pr.v.done) return this.checkpoint(pr);
    say([{ who: 262, name: pr.lead.name, text: tr('…뭘 보나? 어서 지나가.', '...What are you looking at? Move along.'),
      choices: tr(['맞서 싸운다', '그만둔다'], ['Stand up to them', 'Leave it']), onChoice: (i) => { if (!i) this.policeFight(pr); } }]);
  }
  // the fight: this town turned battlefield around where you stand, the pair beside you, both 12% above the era's
  // ordinary foes. However it ends the pair leaves you alone this visit (a win sends it off for good), and you come
  // back to the town where you stood.
  policeFight(pr) {
    for (const o of this.pairs) { o.v.at = [o.lead.x, o.lead.y]; o.v.by = [o.tail.x, o.tail.y]; }
    const v = pr.v, e = this.era;
    const step = e.main.find((st) => st.do === 'dungeon' && e.dungeons[st.d] && !e.dungeons[st.d].water);
    const d0 = e.dungeons[step?.d] || Object.values(e.dungeons).find((d) => !d.water && !d.battle) || Object.values(e.dungeons)[0];
    const team = [[this.px, this.py], ...[this.partner, this.mate].filter(Boolean).sort((a, b) => a.who - b.who).map((f) => [f.x, f.y])];
    const def = {
      get name() { return tr('순사 검문', 'Constable Checkpoint'); },
      tiles: d0.tiles, floors: 1, lv: d0.lv, mons: [262], bgm: 'ba_ginga', police: true, fromTown: true,
      tint: S.night ? 'rgba(20,24,70,0.30)' : null,
      battle: { town: this.def, kind: this.kind, foes: [262, 262], foeBuff: 1.12, at: team[0], team, foesAt: [v.at, v.by],
        msg: () => tr('순사 그라에나 둘과 싸움이 붙었다! 둘 다 쓰러뜨리자.', 'A fight with two constables! Knock them both down.'),
        end: (won) => { v.done = true; if (won) v.beaten = true; } },
    };
    S.townPos = [this.px, this.py];
    G.policeBack = police.key;
    fadeTo(() => G.goDungeon('police', def));
  }
  enter() {
    const t = this.def;
    playBgm(S.night ? t.bgmN : t.bgm);
    setTimeout(() => { if (G.scene === this && spyDue()) spyRaid(this); }, 600);
    G.dialogSpeaker = (L) => { if (typeof L?.who === 'number' && L.who !== this._lastCry) { cry(L.who); this._lastCry = L.who; } };
  }
  exit() { G.dialogSpeaker = null; }
  relang() { for (const n of this.npcs) n.name = n.nameFn(); }

  build() {
    this.buildMap();
    this.gap = this.bwmap ? 3 : 2; // how close people may stand to one another (roomFor), a Black town two free tiles
    this.buildFence();
  }
  // Where the team cannot walk (1.22). Buildings, the water, the woods around the town and whatever lies beyond the town
  // stop it; what only stands in the way does not: up to 1.20 the team kept to the walkable grid (Pokémon Black's or
  // Pearl's, or the footprints of what stands in the town), which stopped it on bright paving and lawns with nothing to
  // show why, and 1.21 let it through houses and off the map. A Black town's grid says it (tools/bw/render.py team_grid); in
  // the other towns the props (trees, rocks, lanterns, the tram) and the hedges standing alone inside the town are walked
  // through (drawn faintly behind them, draw). The notice board has to be faced to be read, so it stays in the way, like
  // people and the Time Gate (barred). `solid` is not changed: the townspeople keep to the streets and a town battle is
  // fought on them.
  buildFence() {
    const W = this.W, H = this.H, g = this.ground;
    if (this.bwmap) this.fence = this.bwmap.free.map((row) => [...row].map((ch) => ch !== '.'));
    else {
      // the woods: border joined to the map's edge (a hedge standing alone inside the town is walked through)
      const woods = Array.from({ length: H }, () => new Array(W).fill(false)), q = [];
      const add = (x, y) => { if (g[y]?.[x] === 'border' && !woods[y][x]) { woods[y][x] = true; q.push([x, y]); } };
      for (let x = 0; x < W; x++) { add(x, 0); add(x, H - 1); }
      for (let y = 0; y < H; y++) { add(0, y); add(W - 1, y); }
      for (let k = 0; k < q.length; k++) { const [x, y] = q[k]; add(x + 1, y); add(x - 1, y); add(x, y + 1); add(x, y - 1); }
      this.fence = g.map((row, y) => row.map((c, x) => woods[y][x] || c === 'water'));
    }
    // buildings (a Black town's are in its grid already; its own occluders are only pictures), tents among them (props with
    // a house's or an inn's place), and the board: of what stands in a town only the decoration is walked through
    for (const o of this.objs) if (o.kind !== 'bw' && !(o.prop && o.kind === 'deco')) for (let y = o.ty; y < o.ty + o.fd; y++) for (let x = o.tx; x < o.tx + o.fw; x++) if (this.fence[y]?.[x] === false) this.fence[y][x] = true;
  }
  buildMap() {
    if (this.bwmap) return this.buildBW();
    if (this.layout) return this.buildPearl();
    const era = this.era, t = this.def, B = BIOME[t.biome] || BIOME.spring;
    const MW = this.W, MH = this.H, OX = this.OX, main = this.kind === 1;
    this.B = B;
    const R = rng(era.id * 7919 + this.kind * 131);
    const ground = [], solid = [];
    for (let y = 0; y < MH; y++) { ground.push(new Array(MW).fill(B.ground)); solid.push(new Array(MW).fill(false)); }
    const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) ground[y][x] = v; };
    const coast = t.biome === 'coast';
    const sea = MH - 7; // first sea row on the coast
    // border forest
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      if (x < 2 || x >= MW - 2 || y < 2 || y >= MH - 1) { ground[y][x] = B.border; solid[y][x] = true; }
    }
    // roads & plaza
    const cx = OX + 19; // vertical road (2 wide) through the plaza
    for (let y = 9; y <= 13; y++) for (let x = OX + 12; x <= OX + 27; x++) set(x, y, B.plaza);
    for (let y = 7; y < MH; y++) for (let x = cx; x <= cx + 1; x++) set(x, y, B.road);
    for (let x = 2; x < MW - 2; x++) { set(x, 17, B.road); set(x, 18, B.road); }
    this.exitTiles = [];
    if (coast) {
      for (let y = sea; y < MH; y++) for (let x = 0; x < MW; x++) { ground[y][x] = y === sea ? 'ground' : 'water'; solid[y][x] = y > sea; }
      for (let x = MW - 2; x < MW; x++) { set(x, 17, B.road); set(x, 18, B.road); solid[17][x] = solid[18][x] = false; }
      this.exitTiles = [[MW - 1, 17], [MW - 1, 18]];
    } else {
      for (let y = MH - 1; y < MH; y++) for (let x = cx; x <= cx + 1; x++) { set(x, y, B.road); solid[y][x] = false; }
      this.exitTiles = [[cx, MH - 1], [cx + 1, MH - 1]];
    }
    this.ground = ground; this.solid = solid;
    this.objs = []; this.inter = new Map();
    const free = (x, y, w, h) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i < 2 || j < 2 || i >= MW - 2 || j >= MH - 1 || solid[j][i] || ground[j][i] === B.road || ground[j][i] === B.plaza) return false;
      return true;
    };
    const place = (name, tx, ty, kind = 'house') => this.place(name, tx, ty, kind);
    // landmark
    if (t.landmark && BLD[t.landmark]) {
      const m = BLD[t.landmark];
      const fw = Math.ceil(m.fw), fd = Math.ceil(m.fd);
      place(t.landmark, cx + 1 - Math.ceil(fw / 2), 8 - fd + 1, 'landmark');
    }
    if (t.walls) { // fortress wall line along the top edge
      for (let x = 2; x < MW - 2; x++) {
        if (x >= OX + 15 && x <= OX + 24) continue;
        const o = { kind: 'deco', name: 'wall', img: `bld/${t.biome === 'snow' ? 'wallseg_snow' : 'wallseg'}.png`, tx: x, ty: 2, fw: 1, fd: 1 };
        const m = BLD.wallseg; o.x = x * TILE - m.ax; o.y = 3 * TILE - m.ay; o.base = 3 * TILE;
        solid[2][x] = true; this.objs.push(o);
      }
    }
    // inn and market (fixed positions)
    this.inn = place(t.biome === 'camp' || t.biome === 'war' ? 'tent' : t.biome === 'snow' ? 'hanok_snow' : 'choga', 3, 10, 'inn');
    place('stall', OX + 13, 14, 'deco');
    place('stall', OX + 25, 14, 'deco');
    if (main) this.placeProp('board', OX + 17, 10, 1, 1, 'board');
    this.placeProp('lantern', OX + 8, 13, 1, 1, 'deco');
    // houses: the main town has a second ring of lots on its wider map
    const slots = (main
      ? [[3, 3], [9, 3], [33, 3], [39, 3], [45, 3], [38, 10], [44, 10], [3, 21], [9, 21], [15, 21], [31, 21], [37, 21], [43, 21], [9, 26], [37, 26], [43, 26]]
      : [[3, 3], [9, 3], [27, 3], [33, 3], [32, 10], [3, 21], [9, 21], [25, 21], [31, 21]]).filter(([, y]) => !(coast && y + 3 > sea));
    const houses = t.houses.concat(main ? t.houses : []);
    houses.forEach((h, i) => { const s = slots[i]; if (s && free(s[0], s[1], 5, 3)) place(h, s[0], s[1], 'house'); });
    // ships on the sea
    if (t.ships) {
      const spots = [[5, sea + 2], [OX + 24, sea + 2], [OX + 16, sea + 4]];
      t.ships.forEach((sname, i) => { const s = spots[i]; if (s && BLD[sname]) { const o = place(sname, s[0], s[1], 'ship'); o.bob = i; } });
    }
    // tram on the road (modern)
    if (t.props.includes('tram')) this.placeProp('tram', OX + 29, 17, 3, 1, 'deco');
    // scattered props
    const deco = t.props.filter((p) => p !== 'tram' && p !== 'board');
    let tries = 0, placed = 0;
    while (placed < (main ? 40 : 24) && tries++ < 1400) {
      const x = 2 + Math.floor(R() * (MW - 4)), y = 3 + Math.floor(R() * (MH - 5));
      if (!free(x, y, 1, 1)) continue;
      let near = false;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const g = ground[y + j]?.[x + i]; if (g === B.road || g === B.plaza || solid[y + j]?.[x + i]) near = true; }
      if (near && R() < 0.85) continue;
      this.placeProp(deco[placed % deco.length], x, y);
      placed++;
    }
    // time gate (2x2 at plaza east) only in the main town
    this.gate = main ? { tx: OX + 23, ty: 10 } : null;
    // NPCs (+ fixed role NPCs)
    this.npcs = [];
    (main ? era.npcs : t.npcs || []).forEach((n) => this.addNpc(n));
    if (main) spySuspects().forEach((n) => this.addNpc(n));
    this.lateNpc = (n) => this.addNpc(n); // one who comes while the town stands (update: the spy hunt's suspects)
    const r = this.roles();
    this.addNpc(r.inn, r.innName);
    this.addNpc(r.shop, r.shopName);
    this.addNpc(r.tm, r.tmName);
    if (main) this.addNpc(r.crier, r.crierName);
    // a few villagers who wander and share travel tips
    r.folk.forEach((n) => this.addNpc(n));
    this.prerender();
  }
  // the innkeeper, merchant, notice-board crier and wandering villagers every town has (by era)
  roles() {
    const era = this.era, main = this.kind === 1;
    const j = S.era - 6; // Joseon-era chapters keep their old innkeepers and merchants
    const inn = era.inn ?? (j < 4 ? 113 : j < 8 ? 440 : 242), shop = era.shop ?? (j < 3 ? 52 : j < 6 ? 431 : 53);
    const folk = TOWNFOLK[(era.id + this.kind) % TOWNFOLK.length];
    return {
      inn: { id: 'innkeeper', sp: inn, x: 6, y: 13, role: 'inn' }, innName: () => tr('주막 ', 'Innkeeper ') + DEX.species[inn].name,
      shop: { id: 'merchant', sp: shop, x: 15, y: 16, role: 'shop' }, shopName: () => tr('장사꾼 ', 'Merchant ') + DEX.species[shop].name,
      crier: { id: 'crier', sp: 441, x: 16, y: 11, role: 'board' }, crierName: () => tr('방꾼 페라페', 'Crier Chatot'),
      // the first villager deals in TMs (tmMenu), standing by the merchant under a purple disc sign
      tm: { id: 'tmdealer', sp: folk[0], x: 18, y: 16, role: 'tm' }, tmName: () => tr('기술머신 상인 ', 'TM Dealer ') + DEX.species[folk[0]].name,
      folk: folk.slice(1, main ? 4 : 2).map((sp, j) => ({ id: `folk${j + 1}`, sp, x: [31, 11, 28][j], y: [20, 24, 8][j], wander: 3, folk: j + 1 })),
    };
  }
  // names are functions of the current language so a live language switch can relabel them; `at` overrides the
  // content position (Pearl towns stand their people where Pearl's own NPCs stood), `exact` is a tile already found free
  addNpc(n, nameFn, at, exact) {
    if (n.when && !n.when()) return null;
    const [x, y] = exact || (at ? this.nearestFree(...at) : this.nearestFree(n.x + this.OX, n.y));
    const npc = { ...n, x, y, vx: x, vy: y, hx: x, hy: y, face: 'left', t: Math.random() * 3, phase: Math.random() * 3 };
    npc.nameFn = nameFn || (() => (/\s/.test(n.name || '') ? n.name : DEX.species[n.sp].name));
    npc.name = npc.nameFn();
    this.npcs.push(npc);
    return npc;
  }
  // a Blender building: its footprint turns solid, and the tile in front of its middle is where it is talked to
  place(name, tx, ty, kind = 'house') {
    const m = BLD[name];
    if (!m) return this.placeProp(name, tx, ty, 2, 2, kind);
    const fw = Math.ceil(m.fw), fd = Math.ceil(m.fd);
    for (let j = ty; j < ty + fd; j++) for (let i = tx; i < tx + fw; i++) if (j >= 0 && i >= 0 && j < this.H && i < this.W) this.solid[j][i] = true;
    const o = { kind, name, tx, ty, fw, fd, img: `bld/${name}.png`, x: tx * TILE - m.ax, y: (ty + m.fd) * TILE - m.ay, base: (ty + fd) * TILE };
    this.objs.push(o);
    if (kind !== 'deco') this.inter.set((ty + fd) * this.W + tx + Math.floor(fw / 2), o);
    return o;
  }
  placeProp(name, tx, ty, w = 1, h = 1, kind = 'deco') {
    for (let j = ty; j < ty + h; j++) for (let i = tx; i < tx + w; i++) if (j >= 0 && i >= 0 && j < this.H && i < this.W) this.solid[j][i] = true;
    const o = { kind, name, tx, ty, fw: w, fd: h, img: `prop/${name}.png`, prop: true, base: (ty + h) * TILE };
    this.objs.push(o);
    if (kind !== 'deco') this.inter.set((ty + h) * this.W + tx + Math.floor(w / 2), o);
    return o;
  }

  // A town rebuilt from a Pearl map (data/pearl.json): its walkable shape, water and blocked masses come from the
  // ROM's movement grid. Our buildings stand on its building lots (Pokémon Center → inn, Mart → merchant's house,
  // Gym → landmark, the rest by size), its route-gate doors are the ways out, roads run from every door to the main
  // exit, a plaza rings the Time Gate, and the era's people stand where Pearl's own NPCs stood.
  buildPearl() {
    const L = this.layout, era = this.era, t = this.def, B = BIOME[t.biome] || BIOME.spring, main = this.kind === 1;
    const MW = this.W, MH = this.H, R = rng(era.id * 7919 + this.kind * 131);
    this.B = B;
    const WALK = '.,*i=';
    this.ground = L.rows.map((row) => [...row].map((ch) => (ch === '~' ? 'water' : ch === '=' ? B.road : WALK.includes(ch) ? B.ground : B.border)));
    this.solid = L.rows.map((row) => [...row].map((ch) => !WALK.includes(ch)));
    this.objs = []; this.inter = new Map(); this.npcs = [];
    const ground = this.ground, solid = this.solid;
    const walk = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !solid[y][x];
    const inBox = (x, y, b, m = 0) => x >= b[0] - m && x < b[0] + b[2] + m && y >= b[1] - m && y < b[1] + b[3] + m;
    const front = (x, y) => [[0, 1], [0, -1], [-1, 0], [1, 0]].map(([dx, dy]) => [x + dx, y + dy]).find(([a, b]) => walk(a, b)) || [x, y];
    // ways out: route-gate doors (or the tile in front of a blocked one); the southernmost is where you arrive
    const isGate = (d) => d[2] === 'gate' || L.blds.some((b) => b[4] === 'gate' && inBox(d[0], d[1], b, 1));
    this.exitTiles = L.doors.filter(isGate).map(([x, y]) => (walk(x, y) ? [x, y] : front(x, y)));
    if (!this.exitTiles.length) { // no gate: the walkable edge tiles
      for (let x = 0; x < MW; x++) for (const y of [0, MH - 1]) if (walk(x, y)) this.exitTiles.push([x, y]);
      for (let y = 0; y < MH; y++) for (const x of [0, MW - 1]) if (walk(x, y)) this.exitTiles.push([x, y]);
    }
    const isExit = (x, y) => this.exitTiles.some(([a, b]) => a === x && b === y);
    const mainExit = this.exitTiles.slice().sort((p, q) => q[1] - p[1] || p[0] - q[0])[0];
    const inside = (x, y) => [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => walk(a, b) && !isExit(a, b));
    const [sx, sy] = inside(...mainExit)[0] || mainExit;
    this.start = [sx, sy];
    this.startFace = sy < mainExit[1] ? 'up' : sy > mainExit[1] ? 'down' : sx < mainExit[0] ? 'left' : 'right';
    this.behind = inside(sx, sy).find(([a, b]) => !(a === sx && b === sy)) || [sx, sy];
    // buildings: the biggest of ours that fits each lot, bottom-aligned on it; the rest of a lot stays a hedge
    const modern = ['modern', 'war', 'camp'].includes(t.biome);
    const houses = t.houses.length ? t.houses : ['hanok'];
    const innModel = t.biome === 'camp' || t.biome === 'war' ? 'tent' : t.biome === 'snow' ? 'hanok_snow' : 'choga';
    const fits = (names, w, d) => {
      const c = [...new Set(names)].filter((n) => BLD[n]).map((n) => [n, Math.ceil(BLD[n].fw), Math.ceil(BLD[n].fd)]);
      const ok = c.filter(([, fw, fd]) => fw <= w && fd <= d).sort((p, q) => q[1] * q[2] - p[1] * p[2]);
      return ok[0]?.[0] ?? c.sort((p, q) => p[1] * p[2] - q[1] * q[2])[0]?.[0];
    };
    const deco = t.props.filter((p) => p !== 'tram' && p !== 'board');
    let hk = 0, dk = 0;
    this.lots = {};
    for (const b of L.blds) {
      const [x, y, w, d, kind] = b;
      if (kind === 'object' || kind === 'sign') { // decorations: one prop in the middle, the rest of the box walkable again
        for (let j = y; j < y + d; j++) for (let i = x; i < x + w; i++) if (ground[j]?.[i] === B.border && L.rows[j][i] === 'B') { ground[j][i] = B.ground; solid[j][i] = false; }
        const px = x + Math.floor((w - 1) / 2), py = y + d - 1;
        if (walk(px, py) && deco.length && !isExit(px, py)) this.placeProp(deco[dk++ % deco.length], px, py);
        continue;
      }
      let name, role = 'house';
      if (kind === 'pc') { name = innModel; role = 'inn'; }
      else if (kind === 'gym') { name = fits([t.landmark, ...(modern ? ['western', 'hanok_hall'] : ['palace', 'hanok_hall', 'pavilion8'])].filter(Boolean), w, d); role = 'landmark'; }
      else if (kind === 'special' || kind === 'big') name = fits(modern ? ['western', 'hanok_hall', ...houses] : ['hanok_hall', 'palace', ...houses], w, d);
      else if (kind === 'gate') { name = fits(['gate', 'fortgate'], w, d); role = 'deco'; }
      else name = fits([houses[hk++ % houses.length], ...houses], w, d);
      if (!name) continue;
      const m = BLD[name], fw = m ? Math.ceil(m.fw) : 2, fd = m ? Math.ceil(m.fd) : 2;
      const tx = x + Math.floor((w - fw) / 2), ty = y + d - fd;
      for (let j = ty; j < ty + fd; j++) for (let i = tx; i < tx + fw; i++) if (ground[j]?.[i] === B.border) ground[j][i] = B.ground;
      const o = this.place(name, tx, ty, role);
      if (kind === 'pc') this.inn = o;
      this.lots[kind] = this.lots[kind] || b;
    }
    // doors: the tile in front of each one (where people stand and the roads end)
    const doorAt = (kind) => { const d = L.doors.find((q) => q[2] === kind); return d ? front(d[0], d[1]) : null; };
    const fronts = L.doors.filter((d) => !isGate(d)).map(([x, y]) => front(x, y)).filter(([x, y]) => walk(x, y));
    // roads: from every door back to the main exit, preferring to keep going straight (a distance field from the exit)
    const dist = Array.from({ length: MH }, () => new Array(MW).fill(1e9));
    const q = [[sx, sy]]; dist[sy][sx] = 0;
    for (let k = 0; k < q.length; k++) {
      const [x, y] = q[k];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (walk(a, b) && dist[b][a] > dist[y][x] + 1) { dist[b][a] = dist[y][x] + 1; q.push([a, b]); } }
    }
    for (const [fx0, fy0] of fronts.concat(this.exitTiles.map(([x, y]) => front(x, y)))) {
      let x = fx0, y = fy0, dir = null;
      for (let n = 0; n < 400 && dist[y]?.[x] > 0 && dist[y][x] < 1e9; n++) {
        if (ground[y][x] === B.ground) ground[y][x] = B.road;
        const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => (dist[y + dy]?.[x + dx] ?? 1e9) < dist[y][x]);
        const s = steps.find(([dx, dy]) => dir && dx === dir[0] && dy === dir[1]) || steps[0];
        if (!s) break;
        dir = s; x += s[0]; y += s[1];
      }
      if (ground[y]?.[x] === B.ground) ground[y][x] = B.road;
    }
    // everything people use must be reachable from the way in (Pearl maps have walkable pockets you can't get to)
    const reach = new Set([sy * MW + sx]), rq = [[sx, sy]];
    for (let k = 0; k < rq.length; k++) {
      const [x, y] = rq[k];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (walk(a, b) && !reach.has(b * MW + a)) { reach.add(b * MW + a); rq.push([a, b]); } }
    }
    const reachable = (x, y) => reach.has(y * MW + x);
    // the Time Gate (main town): the open 2x2 spot nearest the middle of the town's doors, ringed by a plaza
    this.gate = null;
    const people = !this.battle;
    const mid = fronts.length ? fronts.reduce((a, [x, y]) => [a[0] + x / fronts.length, a[1] + y / fronts.length], [0, 0]) : [MW / 2, MH / 2];
    const open = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!walk(i, j) || isExit(i, j) || ground[j][i] === B.road) return false; return true; };
    if (main && people) {
      let best = null, bd = 1e9;
      for (let y = 2; y < MH - 3; y++) for (let x = 2; x < MW - 3; x++) {
        if (!open(x - 1, y - 1, 4, 4) || !reachable(x, y)) continue;
        const dd = Math.hypot(x + 1 - mid[0], y + 1 - mid[1]);
        if (dd < bd) { bd = dd; best = [x, y]; }
      }
      if (best) {
        this.gate = { tx: best[0], ty: best[1] };
        for (let j = best[1] - 2; j <= best[1] + 3; j++) for (let i = best[0] - 3; i <= best[0] + 4; i++) if (walk(i, j) && ground[j][i] !== B.road) ground[j][i] = B.plaza;
        const bx = best[0] - 2, by = best[1];
        if (walk(bx, by) && !isExit(bx, by)) this.placeProp('board', bx, by, 1, 1, 'board');
      }
    }
    // ships on open water, a market stall beside the merchant, lanterns by the inn and scattered props
    if (t.ships) {
      let n = 0;
      for (const sname of t.ships) {
        const m = BLD[sname]; if (!m) continue;
        const fw = Math.ceil(m.fw), fd = Math.ceil(m.fd);
        const spots = [];
        for (let y = 1; y < MH - fd - 1; y += 2) for (let x = 1; x < MW - fw - 1; x += 2) {
          let ok = true;
          for (let j = y - 1; j <= y + fd && ok; j++) for (let i = x - 1; i <= x + fw && ok; i++) if (ground[j]?.[i] !== 'water' || this.objs.some((o) => inBox(i, j, [o.tx, o.ty, o.fw, o.fd]))) ok = false;
          if (ok) spots.push([x, y]);
        }
        const s = spots[Math.floor(R() * spots.length)];
        if (s) { const o = this.place(sname, s[0], s[1], 'ship'); o.bob = n++; }
      }
    }
    const shopAt = doorAt('mart') || fronts[1] || this.start;
    const innAt = doorAt('pc') || fronts[0] || this.start;
    for (const [x, y] of [[shopAt[0] + 2, shopAt[1]], [shopAt[0] - 3, shopAt[1]]]) if (open(x, y, 2, 2) && BLD.stall) { this.place('stall', x, y, 'deco'); break; }
    for (const [x, y] of [[innAt[0] - 2, innAt[1]], [innAt[0] + 2, innAt[1]]]) if (open(x, y, 1, 1)) { this.placeProp('lantern', x, y); break; }
    let tries = 0, placed = 0;
    while (deco.length && placed < (main ? 26 : 16) && tries++ < 2000) {
      const x = 2 + Math.floor(R() * (MW - 4)), y = 2 + Math.floor(R() * (MH - 4));
      if (!open(x - 1, y - 1, 3, 3) || fronts.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)) continue;
      this.placeProp(deco[placed % deco.length], x, y);
      placed++;
    }
    // people: the era's NPCs on Pearl's NPC spots nearest the plaza first, the innkeeper and merchant at their doors
    const center = this.gate ? [this.gate.tx + 1, this.gate.ty + 1] : mid;
    const spots = L.npcs.filter(([x, y]) => walk(x, y) && reachable(x, y) && !isExit(x, y)).sort((p, q2) => Math.hypot(p[0] - center[0], p[1] - center[1]) - Math.hypot(q2[0] - center[0], q2[1] - center[1]));
    let si = 0;
    const pool = [...reach].map((k) => [k % MW, Math.floor(k / MW)]).filter(([x, y]) => !isExit(x, y) && Math.hypot(x - center[0], y - center[1]) < 14);
    const nextSpot = () => spots[si++] || pool[Math.floor(R() * pool.length)] || center;
    if (people) {
      (main ? era.npcs : t.npcs || []).forEach((n) => this.addNpc(n, null, nextSpot()));
      if (main) spySuspects().forEach((n) => this.addNpc(n, null, nextSpot()));
      this.lateNpc = (n) => this.addNpc(n, null, nextSpot());
      const r = this.roles();
      this.addNpc(r.inn, r.innName, innAt);
      this.addNpc(r.shop, r.shopName, shopAt);
      this.addNpc(r.tm, r.tmName, [shopAt[0] + 3, shopAt[1]]);
      if (main) this.addNpc(r.crier, r.crierName, this.gate ? [this.gate.tx - 2, this.gate.ty + 1] : nextSpot());
      r.folk.forEach((n) => this.addNpc(n, null, nextSpot()));
    }
    this.waterTiles = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (ground[y][x] === 'water') this.waterTiles.push(y * MW + x);
    this.prerender();
  }
  // A town drawn from Pokémon Black's own map (tools/bw/render.py): the picture is the town as the ROM draws it and
  // the walkable grid is the ROM's. Its buildings and tall terrain are cut-outs drawn in turn with the people, so you
  // walk behind a house; the ways out are its walkable edges (or its route gates' doors), the inn and the merchant
  // stand at its Pokémon Center's door, and the Time Gate stands on the open ground nearest the middle of its doors.
  buildBW() {
    const L = this.bwmap, era = this.era, t = this.def, main = this.kind === 1;
    const MW = this.W, MH = this.H, R = rng(era.id * 7919 + this.kind * 131);
    this.B = BIOME[t.biome] || BIOME.spring;
    if (L.lift) L.lifts ||= groundLifts(L);
    this.solid = L.rows.map((row) => [...row].map((ch) => ch !== '.'));
    this.ground = L.rows.map((row) => [...row].map((ch) => (ch === '.' ? 'ground' : 'border')));
    this.objs = []; this.inter = new Map(); this.npcs = []; this.waterTiles = [];
    const solid = this.solid, walk = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !solid[y][x];
    const atlas = `bw/towns/${t.bw}_obj.png`;
    // (tx, ty, fw, fd: the tiles its foot covers, for the view test a town battle draws them with)
    for (const [sx, sy, w, h, x, y, base] of L.objs) this.objs.push({ kind: 'bw', atlas, sx, sy, w, h, x, y, base, tx: Math.floor(x / TILE), ty: Math.floor(base / TILE) - 1, fw: Math.ceil(w / TILE), fd: 1 });
    // how much of someone standing on a tile (a 24x30 sprite) the occluders drawn after them (a lower foot row) cover:
    // the occluders are cut to their pixels (tools/bw/render.py), so their boxes stand for what they hide. Nobody is
    // placed, and the team does not arrive, where over a quarter of them would be hidden behind a house or a gatehouse
    const covered = new Float32Array(MW * MH);
    for (const o of this.objs) {
      const i0 = Math.max(0, Math.floor(o.x / TILE)), i1 = Math.min(MW - 1, Math.ceil((o.x + o.w) / TILE) - 1);
      const j1 = Math.min(MH - 1, Math.ceil(o.base / TILE) - 2);
      for (let j = Math.max(0, Math.floor(o.y / TILE) - 1); j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const foot = j * TILE + TILE - this.liftAt(i, j);
        const w = Math.min(i * TILE + TILE, o.x + o.w) - Math.max(i * TILE, o.x), h = Math.min(foot, o.y + o.h) - Math.max(foot - 30, o.y);
        if (w > 0 && h > 0) covered[j * MW + i] += w * h;
      }
    }
    const hidden = (x, y) => covered[y * MW + x] > TILE * 30 / 4;
    this.hiddenAt = hidden; // nobody wanders behind a building either (standable)
    // ways out: the walkable edge tiles, else the route gates' doors, else the walkable tile nearest the south edge
    const doors = L.doors.map(([x, y, model]) => ({ x, y, model }));
    this.exitTiles = L.exits.length ? L.exits.map(([x, y]) => [x, y]) : doors.filter((d) => /gate/.test(d.model)).map((d) => [d.x, d.y]);
    if (!this.exitTiles.length) {
      let best = null;
      for (let y = MH - 1; y >= 0 && !best; y--) for (let x = 0; x < MW; x++) if (walk(x, y)) { best = [x, y]; break; }
      this.exitTiles = [best || [MW >> 1, MH - 2]];
    }
    const isExit = (x, y) => this.exitTiles.some(([a, b]) => a === x && b === y);
    const inside = (x, y) => [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => walk(a, b) && !isExit(a, b));
    // the main way out: the southernmost (then westernmost) exit with a tile of the town itself beside it. A corner of
    // edge exits has none (Lacunosa's): arriving on it, every step would be a step out of the town again
    const south = (p, q) => q[1] - p[1] || p[0] - q[0];
    const mainExit = this.exitTiles.filter(([x, y]) => inside(x, y).length).sort(south)[0] || this.exitTiles.slice().sort(south)[0];
    // the team arrives on the first tile in from it or, where they would not be seen there, on the nearest tile further
    // in that shows them, facing on along their way in: not behind a building drawn over it (Opelucid's gatehouse) and
    // not in the town's lower-left corner, under a phone's pad when the view stops at the town's edges
    const shown = (x, y) => !hidden(x, y) && !(x < 5 && y > MH - 6);
    const [ex, ey] = inside(...mainExit)[0] || mainExit;
    let [sx, sy] = [ex, ey], from = mainExit;
    if (!shown(ex, ey)) {
      const came = new Map([[ey * MW + ex, mainExit]]), q = [[ex, ey]];
      for (let k = 0; k < q.length; k++) {
        const [x, y] = q[k];
        if (shown(x, y)) { [sx, sy] = [x, y]; from = came.get(y * MW + x); break; }
        for (const [a, b] of inside(x, y)) if (!came.has(b * MW + a)) { came.set(b * MW + a, [x, y]); q.push([a, b]); }
      }
    }
    this.start = [sx, sy];
    this.startFace = sy < from[1] ? 'up' : sy > from[1] ? 'down' : sx < from[0] ? 'left' : 'right';
    const near = inside(sx, sy).filter(([a, b]) => !(a === sx && b === sy)); // where the partner stands: behind, in sight
    this.behind = from === mainExit ? near[0] || [sx, sy] : [from, ...near].find(([a, b]) => !hidden(a, b)) || from;
    const reach = new Set([sy * MW + sx]), rq = [[sx, sy]];
    for (let k = 0; k < rq.length; k++) {
      const [x, y] = rq[k];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (walk(a, b) && !reach.has(b * MW + a)) { reach.add(b * MW + a); rq.push([a, b]); } }
    }
    const reachable = (x, y) => reach.has(y * MW + x);
    const fronts = doors.filter((d) => walk(d.x, d.y) && reachable(d.x, d.y) && !/gate|sign/.test(d.model));
    const mid = fronts.length ? fronts.reduce((a, d) => [a[0] + d.x / fronts.length, a[1] + d.y / fronts.length], [0, 0]) : [MW / 2, MH / 2];
    const free = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!walk(i, j) || isExit(i, j) || !reachable(i, j) || fronts.some((d) => d.x === i && d.y === j)) return false; return true; };
    this.gate = null;
    const people = !this.battle;
    if (main && people) {
      // on the town's own ground level if it has room for it there (a gate on a bridge would sink behind its planks)
      const lifts = new Map();
      for (const k of reach) { const v = this.liftAt(k % MW, Math.floor(k / MW)); lifts.set(v, (lifts.get(v) || 0) + 1); }
      const ground = [...lifts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
      const flat = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (Math.abs(this.liftAt(i, j) - ground) > 2) return false; return true; };
      // and clear of the pictures drawn over people (a house, a bridge's planks, a row of trees), which would hide it:
      // the gate's box (2x2 tiles and the 6 px above them) overlaps no occluder's box. Each tile notes whether an
      // occluder overlaps it (1) or the 6 px above it (2), so the search reads 4 tiles, whatever the occluder count
      const hit = new Uint8Array(MW * MH);
      for (const o of this.objs) {
        const i0 = Math.max(0, Math.floor(o.x / TILE)), i1 = Math.min(MW - 1, Math.ceil((o.x + o.w) / TILE) - 1);
        const j1 = Math.min(MH - 1, Math.ceil((o.y + o.h + 6) / TILE) - 1);
        for (let j = Math.max(0, Math.floor(o.y / TILE)); j <= j1; j++) {
          const bits = (j * TILE < o.y + o.h ? 1 : 0) | (j * TILE > o.y ? 2 : 0);
          for (let i = i0; i <= i1; i++) hit[j * MW + i] |= bits;
        }
      }
      const clear = (x, y) => !(hit[y * MW + x] | hit[y * MW + x + 1] | hit[(y + 1) * MW + x] | hit[(y + 1) * MW + x + 1]);
      let best = null, bd = 1e9;
      for (const level of [true, false]) {
        for (let y = 1; y < MH - 2; y++) for (let x = 1; x < MW - 2; x++) {
          if (!free(x - 1, y - 1, 4, 4) || (level && !(flat(x - 1, y - 1, 4, 4) && clear(x, y)))) continue;
          const dd = Math.hypot(x + 1 - mid[0], y + 1 - mid[1]);
          if (dd < bd) { bd = dd; best = [x, y]; }
        }
        if (best) break;
      }
      if (best) this.gate = { tx: best[0], ty: best[1] };
    }
    const center = this.gate ? [this.gate.tx + 1, this.gate.ty + 1] : mid;
    if (people) {
      // spots on the reachable ground nearest the middle, off doors and ways out, two free tiles from anyone else and
      // never where a person would cut a way or narrow one below two tiles (roomFor). A town short of such room gets
      // people one free tile apart, then side by side, then (a way one tile wide left as it is) anywhere off the ways.
      // (Up to 1.12 the first person who found no spot was put in the middle unchecked, and a count went wrong so every
      // later one followed: the world line's towns were crowded around their gates and two were cut in half.)
      const taken = new Set(), busy = (x, y) => taken.has(y * MW + x);
      const stand = (p) => { taken.add(p[1] * MW + p[0]); return p; };
      // a spot asked for by name (the inn by the Pokémon Center's door) may be a door; the rest keep off doors
      const fine = (x, y) => reachable(x, y) && !isExit(x, y) && !hidden(x, y) && !(x === sx && y === sy) && !(x === this.behind[0] && y === this.behind[1]);
      const pool = [...reach].map((k) => [k % MW, Math.floor(k / MW)]).filter(([x, y]) => fine(x, y) && !fronts.some((d) => d.x === x && d.y === y))
        .sort((p, q) => Math.hypot(p[0] - center[0], p[1] - center[1]) - Math.hypot(q[0] - center[0], q[1] - center[1]) + (R() - 0.5) * 0.5);
      // on the Time Gate's own level while it has room: a terrace a flight of stairs up is a long way round to the notice
      // board (Lacunosa's crier, 1.27). A slope's few pixels are one level. Five more towns have ground a flight off their
      // gate's (Accumula, Icirrus, Undella, Driftveil, Nimbasa): today's ten people find the same tiles there either way,
      // and it would first tell in Accumula, from six era people on
      const gateLift = this.gate ? this.liftAt(this.gate.tx, this.gate.ty) : null;
      const level = (x, y) => gateLift == null || Math.abs(this.liftAt(x, y) - gateLift) < 24;
      const nextSpot = () => {
        for (const same of [true, false]) for (const [gap, wide] of [[3, true], [2, true], [1, true], [1, false]]) for (const [x, y] of pool) if ((!same || level(x, y)) && this.roomFor(x, y, busy, gap, wide)) return stand([x, y]);
        return null;
      };
      const spot = (...ps) => { for (const p of ps) if (p && fine(...p) && this.roomFor(p[0], p[1], busy, 3)) return stand(p); return nextSpot(); };
      const put = (n, name, p) => (p ? this.addNpc(n, name, null, p) : this.addNpc(n, name, center));
      const pc = doors.find((d) => /^pc_/.test(d.model) && walk(d.x, d.y)), at = (d, dx) => (d && walk(d.x + dx, d.y) ? [d.x + dx, d.y] : null);
      (main ? era.npcs : t.npcs || []).forEach((n) => put(n, null, nextSpot()));
      if (main) spySuspects().forEach((n) => put(n, null, nextSpot()));
      this.lateNpc = (n) => put(n, null, nextSpot());
      const r = this.roles();
      put(r.inn, r.innName, spot(pc && [pc.x, pc.y]));
      put(r.shop, r.shopName, spot(at(pc, 2), at(pc, -2)));
      put(r.tm, r.tmName, spot(at(pc, 4), at(pc, -4)));
      if (main) put(r.crier, r.crierName, spot(this.gate && [this.gate.tx - 2, this.gate.ty + 1]));
      r.folk.forEach((n) => put(n, null, nextSpot()));
    }
    this.bg = null; // the picture itself (draw)
  }
  // how far up the picture people stand on raised ground at (x, y) (tiles, fractions for walking between tiles)
  liftAt(x, y) {
    const L = this.bwmap?.lifts;
    if (!L) return 0;
    const at = (i, j) => L[clamp(j, 0, this.H - 1) * this.W + clamp(i, 0, this.W - 1)];
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy;
  }
  nearestFree(x, y) {
    const seen = new Set(); const q = [[x, y]];
    while (q.length) {
      const [cx, cy] = q.shift();
      const k = cy * this.W + cx;
      if (seen.has(k) || cx < 2 || cy < 2 || cx >= this.W - 2 || cy >= this.H - 1) continue;
      seen.add(k);
      if (!this.solid[cy][cx] && !this.npcs?.some((n) => n.x === cx && n.y === cy) && !this.onGate(cx, cy) && !(this.layout && this.exitTiles.some(([a, b]) => a === cx && b === cy))) return [cx, cy];
      q.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    return [x, y];
  }
  onGate(x, y) { const g = this.gate; return !!g && x >= g.tx && x <= g.tx + 1 && y >= g.ty && y <= g.ty + 1; }
  prerender() {
    if (this.bwmap) return; // a Black town is its own picture (draw)
    const B = this.B;
    const sets = [tileSet(B.set), tileSet(B.road0), tileSet(B.plaza0)];
    if (sets.some((t) => !t.meta || !ready(t.im))) return; // chunk sets still loading; draw() retries
    // a town is built the same on every visit: the painted ground of the last few towns is kept (BG_CACHE), so coming
    // back from a dungeon does not paint it again. The key covers everything the painting reads.
    const key = [B.set, B.road0, B.plaza0, this.era.id, this.W, this.H, this.ground.map((r) => r.join()).join('|')].join(';');
    const kept = BG_CACHE.get(key);
    if (kept) { BG_CACHE.delete(key); BG_CACHE.set(key, kept); this.bg = kept; return; }
    const cv = document.createElement('canvas');
    cv.width = this.W * TILE; cv.height = this.H * TILE;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    const cls = (x, y) => (x < 0 || y < 0 || x >= this.W || y >= this.H ? null : this.ground[y][x]);
    paintTerrain(c, sets[0], this.W, this.H, (x, y) => { const g = cls(x, y); return g == null ? null : g === 'border' ? 0 : g === 'water' ? 2 : 1; }, 0, 0, this.era.id * 31);
    // roads and the plaza: full-floor chunks of their own sets
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      const g = this.ground[y][x];
      if (g !== 'road' && g !== 'plaza') continue;
      const t = g === 'road' ? sets[1] : sets[2];
      const k = t.meta.floor[255][(x * 7 + y * 13) % 5 === 0 ? 1 : 0];
      c.drawImage(t.im, (k % t.meta.cols) * 24, Math.floor(k / t.meta.cols) * 24, 24, 24, x * TILE, y * TILE, TILE, TILE);
    }
    // soft edges between road/plaza and ground, and the forest rim
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      const g = this.ground[y][x];
      const isPath = g === B.road || g === B.plaza;
      if (isPath) {
        c.fillStyle = 'rgba(40,30,20,0.25)';
        if (this.ground[y - 1]?.[x] === B.ground) c.fillRect(x * TILE, y * TILE, TILE, 2);
        if (this.ground[y + 1]?.[x] === B.ground) c.fillRect(x * TILE, y * TILE + TILE - 2, TILE, 2);
        if (this.ground[y][x - 1] === B.ground) c.fillRect(x * TILE, y * TILE, 2, TILE);
        if (this.ground[y][x + 1] === B.ground) c.fillRect(x * TILE + TILE - 2, y * TILE, 2, TILE);
      }
    }
    this.bg = cv;
    BG_CACHE.set(key, cv);
    if (BG_CACHE.size > 3) BG_CACHE.delete(BG_CACHE.keys().next().value); // up to ~9 MB each (a 64x64 Pearl town)
  }

  // Can someone stand on (x, y) and leave the town's ways as they are (1.13)? Nobody else within gap - 1 tiles of it
  // (Chebyshev; busy(x, y): someone else stands there), the open tiles around it still reach one another (no way is
  // cut) and, `wide`, a 2x2 walker that could pass it still can: a way two tiles wide stays two tiles wide, however
  // short (two people at both mouths of a short passage leave one tile on each side). The searches stay near (x, y)
  // unless a way really is cut.
  roomFor(x, y, busy, gap = 1, wide = true) {
    const W = this.W, H = this.H;
    const free = (a, b) => a >= 0 && b >= 0 && a < W && b < H && !this.solid[b][a] && !this.onGate(a, b) && !busy(a, b);
    if (!free(x, y)) return false;
    for (let b = y - gap + 1; b < y + gap; b++) for (let a = x - gap + 1; a < x + gap; a++) if ((a !== x || b !== y) && busy(a, b)) return false;
    const open = (a, b) => (a !== x || b !== y) && free(a, b);
    const four = (a, b) => [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]];
    if (!this.linked(four(x, y).filter(([a, b]) => open(a, b)), open)) return false;
    if (!wide) return true;
    const sq = (a, b, ok) => ok(a, b) && ok(a + 1, b) && ok(a, b + 1) && ok(a + 1, b + 1); // a 2x2 square by its top-left tile
    const keep = (a, b) => sq(a, b, open), near = new Map();
    for (const [a, b] of [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]]) if (sq(a, b, free)) for (const [c, d] of four(a, b)) if (keep(c, d)) near.set(d * W + c, [c, d]);
    return this.linked([...near.values()], keep);
  }
  // do the cells ps (tiles, or 2x2 squares by their top-left tile) still reach one another over cells where ok(a, b)?
  // The search from the first stops as soon as it has met them all
  linked(ps, ok) {
    if (ps.length < 2) return true;
    const W = this.W, key = ([a, b]) => b * W + a, want = new Set(ps.map(key));
    const seen = new Set([key(ps[0])]), q = [ps[0]];
    let left = want.size - 1;
    for (let k = 0; k < q.length && left > 0; k++) {
      const [x, y] = q[k];
      for (const p of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const j = key(p); if (!seen.has(j) && ok(p[0], p[1])) { seen.add(j); q.push(p); if (want.has(j)) left--; } }
    }
    return left === 0;
  }
  // where a person may stand at all: off the ways out, the team, a building's front and (a Black town) the tiles a
  // building hides
  standable(x, y) {
    return !this.exitTiles?.some(([a, b]) => a === x && b === y) && !(x === this.px && y === this.py) && !this.follower(x, y)
      && !this.inter?.has(y * this.W + x) && !this.hiddenAt?.(x, y);
  }
  // whoever was put where a way would be cut or narrowed below two tiles (a town's set places, or a Black town short of
  // room) steps to the nearest tile that leaves the ways as they are, so nobody blocks a road (1.13)
  settle() {
    const W = this.W, at = new Map(this.npcs.map((n) => [n.y * W + n.x, n]));
    for (const n of this.npcs) {
      const busy = (x, y) => { const o = at.get(y * W + x); return !!o && o !== n; };
      if (this.roomFor(n.x, n.y, busy)) continue;
      const seen = new Set([n.y * W + n.x]), q = [[n.x, n.y]];
      let to = null;
      for (let k = 0; k < q.length && !to && seen.size < 600; k++) {
        const [x, y] = q[k];
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          const j = b * W + a;
          if (seen.has(j) || this.solid[b]?.[a] !== false || this.onGate(a, b)) continue;
          seen.add(j); q.push([a, b]);
          if (!to && !busy(a, b) && this.standable(a, b) && this.roomFor(a, b, busy, 2)) to = [a, b];
        }
      }
      if (!to) continue;
      at.delete(n.y * W + n.x);
      n.x = n.vx = n.hx = to[0]; n.y = n.vy = n.hy = to[1];
      at.set(n.y * W + n.x, n);
    }
  }
  blocked(x, y, ignorePartner = true) {
    if (x < 0 || y < 0 || x >= this.W || y >= this.H) return true;
    if (this.solid[y][x]) return true;
    if (this.onGate(x, y)) return true;
    if (this.npcs.some((n) => n.x === x && n.y === y)) return true;
    return false;
  }
  // what stops the team (buildFence): beyond the town, the Time Gate and whoever stands there. The people's own ways are `blocked`
  barred(x, y) {
    if (x < 0 || y < 0 || x >= this.W || y >= this.H) return true;
    return this.fence[y][x] || this.onGate(x, y) || this.npcs.some((n) => n.x === x && n.y === y);
  }
  update(dt) {
    if (G.overlays.length) { this.tapDir = null; return; }
    // the spy hunt's suspects take their places as the hunt begins, the team standing in the base (1.42: up to 1.41 they
    // were placed only when a town was built, so nobody was there to weigh until the team had been away and back)
    if (this.lateNpc && this.kind === 1 && !this.battle && spyActive() && !this.npcs.some((n) => n.role === 'suspect' || n.role === 'caught')) spySuspects().forEach((n) => this.lateNpc(n));
    // a tap or click on the goal (under the place's name) folds it to its title beside that name, and opens it again (kept for next time; 1.28)
    // (1.47: with the second ending's quest as the goal, a tap on its text goes there without the walk to the gate; its
    // title line still folds it)
    if (this.goalGo && input.tap(...this.goalGo) && secondGo()) { sfx('confirm'); return; }
    if (this.goalBox && input.tap(...this.goalBox)) { setPref('goalFold', !prefs.goalFold); sfx('cursor'); }
    // arrows: the one pressed last leads while it is held (holding ← and pressing ↑ turns up; up to 1.13 left beat
    // right beat up beat down), and one pressed while a step plays out, however briefly, takes the next step
    for (const k of TOWN_DIRS) if (input.pressed.has(k)) { this.dirs = (this.dirs || []).filter((d) => d !== k).concat(k); this.tapDir = k; }
    // (one pair's stop at a time, 1.50: two pairs reaching you in the same frame opened two questions, and the one left
    // under the fight chosen in the other came along into the dungeon)
    if (!fade.cb && !held()) for (const pr of this.pairs) { if (G.overlays.length || fade.cb) break; this.patrolStep(pr, dt); } // not behind the guide or another panel
    // NPC wandering: only onto tiles that leave every way open and two tiles wide, keeping the town's distance from
    // the others (roomFor, this.gap), off doors and ways out (standable)
    let at = null;
    for (const n of this.npcs) {
      n.vx += (n.x - n.vx) * Math.min(1, dt * 8); n.vy += (n.y - n.vy) * Math.min(1, dt * 8);
      if (!n.wander) continue;
      n.t -= dt;
      if (n.t <= 0) {
        n.t = 1.5 + Math.random() * 3;
        const [dx, dy] = choice([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        const nx = n.x + dx, ny = n.y + dy;
        if (!at) at = new Set(this.npcs.map((o) => o.y * this.W + o.x));
        const busy = (x, y) => (x !== n.x || y !== n.y) && at.has(y * this.W + x);
        if (Math.abs(nx - n.hx) <= n.wander && Math.abs(ny - n.hy) <= n.wander && this.standable(nx, ny) && this.roomFor(nx, ny, busy, this.gap)) {
          at.delete(n.y * this.W + n.x); at.add(ny * this.W + nx);
          n.x = nx; n.y = ny; n.face = dx > 0 ? 'right' : dx < 0 ? 'left' : n.face;
        }
      }
    }
    // player, then the followers: each walks the tile the one ahead just left, in step with the player
    const P = this.partner;
    if (S.party[2] && !this.mate) this.mate = this.spawnMate(P);
    if (!S.party[2]) { this.mate = null; P.who = 1; }
    const Q = this.mate;
    if (this.moving) {
      this.moveT += dt / 0.15;
      if (this.moveT >= 1) { this.moving = false; this.vx = this.px; this.vy = this.py; this.onArrive(); }
      else { this.vx = this.fx + (this.px - this.fx) * this.moveT; this.vy = this.fy + (this.py - this.fy) * this.moveT; }
    }
    const t = this.moving ? this.moveT : 1;
    for (const f of Q ? [P, Q] : [P]) { f.vx = f.fx + (f.x - f.fx) * t; f.vy = f.fy + (f.y - f.fy) * t; }
    // Z/X/J/P/Tab pressed mid-step act when the step lands instead of being dropped
    for (const k of ['ok', 'cancel', 'menu', 'quest', 'party', 'tag']) if (input.hit(k)) this.queued = k;
    if (!this.moving && !fade.cb) {
      const k = this.queued; this.queued = null;
      if (k) this.tapDir = null; // Z (or a menu) pressed with an arrow mid-step: the talk or menu, not a step after it
      if (k === 'ok') return this.interact();
      if (k === 'cancel' || k === 'menu') return this.openMain();
      if (k === 'quest') return questMenu();
      if (k === 'party') return rosterMenu();
      if (k === 'tag') return this.tag();
      this.dirs = (this.dirs || []).filter((d) => input.isDown(d));
      const dir = this.tapDir || this.dirs.at(-1);
      this.tapDir = null;
      const [dx, dy] = dir ? STEP[dir] : [0, 0];
      if (dir) this.face = dir;
      if (dx || dy) {
        const nx = this.px + dx, ny = this.py + dy;
        const exit = this.layout ? this.exitTiles.some(([ex, ey]) => ex === nx && ey === ny) // a Pearl town: walking into a gate door
          : this.exitTiles.some(([ex, ey]) => ex === this.px && ey === this.py) && (ny >= this.H || nx >= this.W);
        if (exit) return this.leave();
        const F = Q ? [P, Q] : [P], hit = F.findIndex((f) => f.x === nx && f.y === ny); // walking into a follower trades places
        if (!this.barred(nx, ny) || hit >= 0) {
          for (const f of F) { f.fx = f.x; f.fy = f.y; }
          const ox = this.px, oy = this.py;
          this.fx = ox; this.fy = oy; this.px = nx; this.py = ny; this.moving = true; this.moveT = 0;
          if (hit >= 0) { // the one walked into steps back where you stood; the third one, swapped with, now walks right behind
            F[hit].x = ox; F[hit].y = oy;
            if (hit === 1) { this.partner = Q; this.mate = P; }
          } else { P.x = ox; P.y = oy; if (Q) this.trail(Q, P.fx, P.fy, P); }
          for (const f of F) this.turn(f);
        } else if (TOWN_DIRS.some((k) => input.pressed.has(k))) sfx('bump');
      }
    }
  }
  // whether the team can walk to a tile from where it arrives (a spot saved by 1.21 may lie in a pocket closed off since)
  reaches(x, y) {
    const W = this.W, H = this.H;
    if (!this.ways) {
      const seen = new Uint8Array(W * H), q = [this.arrive];
      seen[this.arrive[1] * W + this.arrive[0]] = 1;
      for (let k = 0; k < q.length; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = q[k][0] + dx, b = q[k][1] + dy;
        if (a >= 0 && b >= 0 && a < W && b < H && !seen[b * W + a] && !this.fence[b][a] && !this.onGate(a, b)) { seen[b * W + a] = 1; q.push([a, b]); }
      }
      this.ways = seen;
    }
    return !!this.ways[y * W + x];
  }
  // the third member appears on a free tile beside the partner rather than on top of it
  spawnMate(P) {
    const spot = [[0, 1], [-1, 0], [1, 0], [0, -1]].map(([dx, dy]) => [P.x + dx, P.y + dy])
      .find(([x, y]) => !this.barred(x, y) && !(x === this.px && y === this.py)) || [P.x, P.y];
    return { x: spot[0], y: spot[1], fx: spot[0], fy: spot[1], vx: spot[0], vy: spot[1], face: P.face, dir: P.dir, who: 3 - P.who };
  }
  // The third member takes the tile the partner (a) just left. When that is not one step away (you turned back past
  // it and the partner swapped places with you), it never jumps through anyone: it stays beside the partner, or takes
  // one step toward it.
  trail(f, tx, ty, a) {
    const md = (x, y, u, v) => Math.abs(x - u) + Math.abs(y - v);
    if (md(f.x, f.y, tx, ty) === 1) { f.x = tx; f.y = ty; return; }
    if (md(f.x, f.y, a.x, a.y) === 1) return;
    const s = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [f.x + dx, f.y + dy])
      .filter(([x, y]) => !this.barred(x, y) && !(x === this.px && y === this.py) && !(x === a.x && y === a.y))
      .sort((p, q) => md(...p, a.x, a.y) - md(...q, a.x, a.y))[0];
    if (s) { f.x = s[0]; f.y = s[1]; }
  }
  // a follower faces the way it just stepped (PMD sprites face every way; box icons keep their last left/right)
  turn(f) {
    const dx = f.x - f.fx, dy = f.y - f.fy;
    if (!dx && !dy) return;
    f.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
    if (dx) f.face = f.dir;
  }
  // Tab: the next one in the team takes the lead. The team's order turns round (the leader goes to the back, and the
  // dungeons start with the new leader) and everyone slides into place behind it.
  tag() {
    const P = this.partner, Q = this.mate;
    if (S.party.length < 2) { sfx('cancel'); return toast(tr('교대할 동료가 없다.', 'No teammate can tag in.'), COL.red); }
    const at = new Map([[S.party[0], [this.px, this.py]], [S.party[P.who], [P.x, P.y]]]);
    if (Q) at.set(S.party[Q.who], [Q.x, Q.y]);
    S.party.push(S.party.shift());
    [this.fx, this.fy] = at.get(S.party[0]);
    for (const f of Q ? [P, Q] : [P]) [f.fx, f.fy] = at.get(S.party[f.who]);
    this.moving = true; this.moveT = 0;
    sfx('cursor');
    toast(tr(`${S.party[0].name}이(가) 앞장선다!`, `${S.party[0].name} takes the lead!`), COL.blue);
  }
  onArrive() {}
  facing() { const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.face]; return [this.px + d[0], this.py + d[1]]; }
  interact() {
    const [fx, fy] = this.facing();
    const npc = this.npcs.find((n) => n.x === fx && n.y === fy);
    if (npc) {
      npc.face = fx > this.px ? 'right' : 'left';
      npc.face = this.px > npc.x ? 'right' : 'left';
      if (npc.role === 'inn') return this.innMenu(npc);
      if (npc.role === 'shop') return this.shopMenu(npc);
      if (npc.role === 'tm') return this.tmMenu(npc);
      if (npc.role === 'board') return boardMenu(npc);
      if (npc.role === 'regi') {
        // Yalta's last quest is the town's giant itself (1.44): until the story comes to it, it sleeps on (waking it
        // alone before would leave that quest nobody to speak to); at that step it is the quest's own NPC
        const k = this.era.main.findIndex((s) => s.do === 'battle' && s.npc === npc.id);
        if (k >= 0 && S.step < k) return say([{ who: 'narr', text: tr('점자가 새겨진 강철 거인이 우뚝 서 있다. 아직은 깊이 잠들어 있는 듯하다.', 'A steel giant carved with braille stands tall. For now it seems fast asleep.') }]);
        if (k >= 0 && S.step === k) return onTalk(npc, this);
        // (1.45: in that era the giant stays in town whoever has joined, so a fight lost to Regice can be started
        // again; its quest done and Registeel with the team, it only stands there)
        if (k >= 0 && S.flags['got_' + npc.sp]) return say([{ who: npc.sp, name: npc.name, text: tr('…삐빗. (강철 거인은 조용히 서서 마을을 지켜보고 있다. 이제 싸울 뜻은 없어 보인다.)', '...Beep. (The steel giant stands quietly, watching over the town. It no longer means to fight.)') }]);
        return this.regiTalk(npc);
      }
      if (npc.role === 'lati') return this.latiTalk();
      if (npc.role === 'meteor') return this.meteorTalk();
      if (npc.role === 'police') return this.policeTalk(npc.pair);
      if (npc.role === 'caught') return say([{ who: npc.sp, name: npc.name, text: tr('…밀정 노릇도 이제 끝이다.', '...My days as a spy are over.') }]);
      if (npc.folk != null) return say([{ who: npc.sp, name: npc.name, text: choice(FOLK_TIPS()) }]);
      return onTalk(npc, this);
    }
    if (this.onGate(fx, fy)) return this.gateTalk();
    // a house, the inn, the board, the landmark: the one whose footprint you face, and a ship out on the water a few
    // tiles that way. (Up to 1.13 only the empty tile in front of a building answered, so facing one said nothing.)
    const o = this.talkable(fx, fy) || this.shipAhead();
    if (o) {
      if (o.kind === 'board') return boardMenu();
      if (o.kind === 'inn') return this.innMenu();
      if (o.kind === 'landmark') return say([{ who: 'narr', text: tr(`${this.def.name}의 상징이 우뚝 서 있다.`, `The landmark of ${this.def.name} towers overhead.`) }]);
      if (o.kind === 'house') return say([{ who: 'narr', text: choice(tr(['문이 굳게 닫혀 있다. 안에서 밥 짓는 냄새가 난다.', '창호지 너머로 두런두런 이야기 소리가 들린다.', '"지금은 바쁘니 나중에 오시오!"', '문 앞에 짚신 두 켤레가 가지런히 놓여 있다.'], ['The door is shut tight. Rice is cooking inside.', 'Murmured voices drift through the paper window.', '"We\'re busy right now, come back later!"', 'Two pairs of straw sandals sit neatly by the door.'])) }]);
      if (o.kind === 'ship') return say([{ who: 'narr', text: o.name === 'geobukseon' ? tr('거북선이다. 등판의 쇠못이 번뜩인다.', 'A turtle ship. The iron spikes on its back glint.') : o.name === 'panokseon' ? tr('판옥선이다. 2층 갑판 위로 깃발이 나부낀다.', 'A panokseon. Flags flutter above its two decks.') : tr('작은 나룻배가 물결에 흔들린다.', 'A little ferry boat bobs on the waves.') }]);
    }
  }
  talkable(x, y) { return this.objs.find((o) => o.kind !== 'deco' && o.kind !== 'bw' && x >= o.tx && x < o.tx + o.fw && y >= o.ty && y < o.ty + o.fd) || null; }
  shipAhead() {
    const [dx, dy] = STEP[this.face] || [0, 1];
    for (let k = 1; k <= 4; k++) {
      const x = this.px + dx * k, y = this.py + dy * k, o = this.talkable(x, y);
      if (o) return o.kind === 'ship' ? o : null;
      if (this.ground?.[y]?.[x] !== 'water') return null;
    }
    return null;
  }
  // the post-war Regi line starts here: Registeel stands asleep in town (data in content_modern.js)
  regiTalk(npc) {
    say([{ who: 'narr', text: tr('점자가 새겨진 강철 거인이 우뚝 서 있다. 몸속 깊은 곳에서 희미하게 삐빗거리는 소리가 들린다… 깨워 볼까?', 'A steel giant carved with braille stands tall. A faint beeping comes from deep inside it... Wake it up?'),
      choices: tr(['깨운다', '그만둔다'], ['Wake it', 'Leave it']), onChoice: (i) => { if (i === 0) fadeTo(() => G.goDungeon(npc.d)); } }]);
  }
  // Latias and Latios: only one of the pair comes along
  latiTalk() {
    const pair = [380, 381];
    say([{ who: 380, name: tr('라티아스 · 라티오스', 'Latias · Latios'), text: tr('라티아스와 라티오스가 나란히 너희를 바라본다. 둘 중 하나만 함께 갈 수 있을 것 같다…', 'Latias and Latios look at you side by side. It seems only one of them can come along...'),
      choices: [...pair.map((sp) => DEX.species[sp].name), tr('그만둔다', 'Not now')], onChoice: (i) => {
        if (i > 1) return;
        S.flags.lati = pair[i];
        giveMons([pair[i]]); // (with no place free it waits for one: quests.js claimOwed)
        this.npcs = this.npcs.filter((n) => n.role !== 'lati');
        setTimeout(() => say([{ who: 'narr', text: tr(`${DEX.species[pair[1 - i]].name}은(는) 하늘 높이 날아올라 사라졌다.`, `${DEX.species[pair[1 - i]].name} soared high into the sky and vanished.`) }]), 400);
      } }]);
  }
  // Deoxys changes Forme by touching the red meteorite, as at Veilstone (game.js FORMES); its share of HP is kept
  meteorTalk() {
    const m = S.party.find((p) => FORMES[p.sp]), F = m && FORMES[m.sp];
    if (!m) return say([{ who: 'narr', text: S.roster.some((p) => FORMES[p.sp])
      ? tr('붉은 운석이 희미하게 맥박친다. 동료 명부에서 테오키스를 데려오면 반응할 것 같다.', 'The red meteorite pulses faintly. It may react if you bring Deoxys from the roster.')
      : tr('붉은 운석이 희미하게 맥박친다. 우주에서 온 무언가와 공명하는 것 같다.', 'The red meteorite pulses faintly, as if resonating with something from space.') }]);
    const keys = [null, ...Object.keys(F)], def = (k) => (k ? F[k] : FORME_NORMAL), sp = DEX.species[m.sp].name;
    say([{ who: m.sp, name: m.name, text: tr(`${sp}이(가) 운석에 손을 대자 몸이 빛나기 시작했다! 어떤 모습으로 바꿀까?`, `${sp} touches the meteorite and begins to glow! Which Forme should it take?`) }], () => openMenu(keys.map((k) => ({
      label: tr(...def(k).name), right: k === m.forme ? tr('지금', 'now') : '', desc: tr(...def(k).desc),
      fn: () => {
        if (k === m.forme) return;
        const r = m.hp / m.maxhp;
        m.forme = k; m.hp = Math.max(1, Math.round(m.maxhp * r));
        sfx('super'); cry(m.sp);
        say([{ who: 'narr', text: tr(`${sp}의 몸이 빛에 휩싸이더니 ${tr(...def(k).name)}으로 모습을 바꿨다!`, `${sp} is wrapped in light and changes into its ${tr(...def(k).name)}!`) }]);
      },
    })), { title: tr(`${sp}의 폼`, `${sp}'s Forme`), desc: true, x: 150, y: 30, w: 200, sel: Math.max(0, keys.indexOf(m.forme)) }));
  }
  // the red meteorite (no sprite exists for it): a dark rock with cracks that glow in a slow pulse
  drawMeteor(c, x, y) {
    const glow = 0.55 + Math.sin(G.time * 2.5) * 0.3;
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(x, y - 4, 12, 4, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(x, y - 11, 2, x, y - 11, 20);
    g.addColorStop(0, `rgba(255,110,70,${0.35 * glow})`); g.addColorStop(1, 'rgba(255,110,70,0)');
    c.fillStyle = g; c.fillRect(x - 20, y - 31, 40, 40);
    const rock = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([dx, dy], i) => c[i ? 'lineTo' : 'moveTo'](x + dx, y + dy)); c.closePath(); c.fill(); };
    rock([[-12, -4], [-10, -13], [-4, -19], [5, -18], [12, -11], [11, -3]], '#24161a');
    rock([[-10, -5], [-8, -12], [-3, -17], [4, -16], [10, -10], [9, -4]], '#5e3236');
    rock([[-7, -12], [-3, -16], [3, -15], [-1, -12]], '#8a4c48');
    c.strokeStyle = `rgba(255,150,100,${glow})`; c.lineWidth = 1; c.beginPath();
    c.moveTo(x - 6, y - 6); c.lineTo(x - 2, y - 10); c.lineTo(x + 3, y - 8); c.moveTo(x - 2, y - 10); c.lineTo(x - 1, y - 14); c.moveTo(x + 3, y - 8); c.lineTo(x + 7, y - 11);
    c.stroke();
  }
  // from the liberation on the way between Korea and the world stays open, this era's quests done or not (1.26;
  // 1.45: Yalta and Potsdam, 1945 too, come before it and have no way out yet)
  get crossing() { return isWorld() || S.era >= LIBERATION; }
  gateTalk() {
    if (!eraComplete() && !this.crossing) return say([{ who: 'narr', text: tr('희미하게 빛나는 시간의 문이다. 이 시대의 소원을 이루면 열릴 것 같다.', 'A faintly glowing Time Gate. It should open once this era\'s wish comes true.') }]);
    // the choices: on the Korean line the next era and, from 1945 on, the world; on the world line its next era and the
    // way back to Korea. The ending waits at the end of both lines until both are seen through, Arceus in 1979 and
    // Kyurem in 1945 (1.13, quests.js endingOpen), and is offered at whichever end the team stands. Nothing else leads
    // to it: since 1.15 a journey that opened it with Arceus alone before 1.13 goes out to Kyurem too
    const opts = [], next = ERAS[S.era + 1], ending = endingOpen();
    let text;
    if (!eraComplete()) { // the next era waits for this one's quests: only the way across
      if (isWorld()) opts.push([tr('한국으로 돌아가기', 'Back to Korea'), () => G.toKorea()]);
      else opts.push([tr('세계로 (1860 ~ 1945)', 'Out into the world (1860–1945)'), () => G.toWorld()]);
      text = isWorld() ? tr('이 시대의 소원은 아직 남았지만, 한국으로는 언제든 돌아갈 수 있어. 다시 오면 여기서부터 이어 가!', 'This era\'s wish is still waiting, but we can go back to Korea any time, and carry on from here when we return!')
        : tr('이 시대의 소원은 아직 남았지만, 바다 건너 세계로는 언제든 나갈 수 있어. 돌아오면 여기서부터 이어 가!', 'This era\'s wish is still waiting, but we can go out across the sea into the world any time, and carry on from here when we return!');
    } else if (isWorld()) {
      if (S.era < ERAS.length - 1) opts.push([tr(`${next.year}년으로`, `On to ${next.year}`), () => G.nextEra()]);
      else if (ending) opts.push([tr('엔딩으로', 'To the ending'), () => G.goEnding()]);
      opts.push([tr('한국으로 돌아가기', 'Back to Korea'), () => G.toKorea()]);
      text = S.era < ERAS.length - 1 ? tr(`시간의 문이 열렸어! ${next.year}년 "${next.title}"의 시대로 갈까? 한국으로 돌아갈 수도 있어.`, `The Time Gate is open! Shall we go to ${next.year}, the era of "${next.title}"? We can also go back to Korea.`)
        : ending ? tr('세계 여행도 끝났어! 아르세우스도 큐레무도 만났으니, 이제 엔딩으로 갈까? 한국으로 돌아갈 수도 있어.', 'The world journey is over too! We\'ve met both Arceus and Kyurem. Shall we go to the ending now? We can also go back to Korea.')
        : tr('세계 여행의 끝이야. 이제 한국으로 돌아가자! 1997년의 아르세우스까지 만나면 엔딩이야.', 'This is the end of the world journey. Let\'s go back to Korea now! Once we meet Arceus in 1997, the ending awaits.');
    } else {
      const last = S.era === KOREA_LAST;
      if (last && ending) opts.push([tr('엔딩으로', 'To the ending'), () => G.goEnding()]);
      else if (!last) opts.push([tr(`${next.year}년으로`, `On to ${next.year}`), () => G.nextEra()]);
      text = !last ? tr(`시간의 문이 열렸어! ${next.year}년 "${next.title}"의 시대로 갈까?`, `The Time Gate is open! Shall we go to ${next.year}, the era of "${next.title}"?`)
        : ending ? tr('여기가 여행의 끝이야. 엔딩으로 갈까?', 'This is the end of our journey. Shall we go to the ending?')
        : tr('아르세우스를 만났어! 하지만 엔딩은 아직이야. 바다 건너 세계로 나가, 제2차 세계 대전 끝의 큐레무까지 만나야 해.', 'We met Arceus! But the ending has to wait: out across the sea, Kyurem waits at the end of the Second World War.');
      if (S.era >= LIBERATION) {
        opts.push([tr('세계로 (1860 ~ 1945)', 'Out into the world (1860–1945)'), () => G.toWorld()]);
        if (!last || ending) text += tr(' …아니면 바다 건너 세계로 나가 볼래? 베이징 조약부터 두 번의 세계 대전까지, 세계가 겪은 시간이 기다리고 있어.', ' ...Or shall we go out across the sea into the world? From the Convention of Peking to two world wars, the world\'s own history is waiting.');
      }
    }
    // the second ending (1.46, second.js): at either end with the ending open, the way back into the past, and its
    // own ending once every year is set right
    const sec = ending && eraComplete() && (S.era === KOREA_LAST || S.era === ERAS.length - 1) ? secondGate() : null;
    if (sec) { opts.splice(1, 0, [sec.label, sec.fn]); text += sec.text; }
    opts.push([tr('아직', 'Not yet'), () => {}]);
    say([{ who: CELEBI, name: tr('세레비', 'Celebi'), text, choices: opts.map((o) => o[0]), onChoice: (i) => opts[i]?.[1]() }]);
  }
  innMenu(npc) {
    const name = npc?.name || tr('주막', 'Inn');
    say([{ who: npc?.sp || 113, name, text: tr('어서 오세요~ 따뜻한 국밥 한 그릇 하고 쉬어 가세요. 쉬면 기록도 남겨 드려요! 동료들도 여기서 쉬고 있답니다.', 'Welcome! Have a hot bowl of gukbap and rest. Resting also saves your journey, and your companions are staying here too.'), choices: tr(['쉬고 기록하기', '동료 명부', '그냥 둘러볼게요'], ['Rest and save', 'Companions', 'Just looking']), onChoice: (i) => {
      if (i === 1) return rosterMenu();
      if (i !== 0) return;
      [...S.party, ...S.roster].forEach((m) => m.heal(true));
      jingle('fanfa3');
      const ok = save();
      // (clash: another window's save stands in the way, and the question about it says so: main.js askClash, which has
      // taken the word out of G.clash by the time this line shows)
      const clash = !ok && !!G.clash;
      setTimeout(() => toast(ok ? tr('모두 기운을 되찾았다! 기록을 남겼다.', 'Everyone is refreshed! Game saved.') : clash ? tr('모두 기운을 되찾았다!', 'Everyone is refreshed!') : tr('기운을 되찾았다! (기록 실패: 브라우저 저장소를 확인하세요)', 'Refreshed! (Save failed: check browser storage)'), ok || clash ? COL.ink : COL.red), 300);
    } }]);
  }
  // the TM dealer: a TM is bought and taught on the spot to a team member who can use it (game.js tmFits); the money
  // goes only once the move is learned (a full set of four forgets one first, quests.js forgetMenu)
  tmMenu(npc) {
    // two shelves (1.34): the Gen 4 TMs the dungeons can use, and the moves that came with Pokémon Black (game.js TMS5)
    const shelves = [TMS.map((move, i) => ({ move, no: `TM${String(i + 1).padStart(2, '0')}` })).filter(({ move }) => moveUsable(move)),
      TMS5().map((move, i) => ({ move, no: `TM${TMS.length + 1 + i}` }))];
    const learns = (m, move) => tmFits(m, move) && !m.moves.some((x) => x.id === move);
    const teach = (move, no) => {
      const price = tmPrice(move), tm = DEX.moves[move];
      if (S.money < price) { toast(tr('엽전이 모자라다.', 'Not enough coins.'), COL.red); sfx('cancel'); return; }
      openMenu(S.party.map((m) => {
        const knows = m.moves.some((x) => x.id === move);
        return { label: m.name, right: knows ? tr('이미 앎', 'Knows it') : learns(m, move) ? tr('배울 수 있다', 'Can learn') : tr('배울 수 없다', 'Can\'t learn'), disabled: !learns(m, move), fn: () => {
          const pay = () => { S.money -= price; jingle('fanfa1'); toast(tr(`${price}냥을 내고 ${m.name}에게 ${tm.name}을(를) 가르쳤다! (남은 돈 ${S.money}냥)`, `Paid ${price} nyang: ${m.name} learned ${tm.name}! (${S.money} nyang left)`), COL.green); };
          if (m.moves.length < 4) { m.learn(move); pay(); } else forgetMenu(m, move, toast, (ok) => ok && pay());
        } };
      }), { title: tr(`${no} ${tm.name} · 누구에게?`, `${no} ${tm.name} · Teach whom?`), x: 150, y: 70, w: 210 });
    };
    const shelf = (k) => openMenu(shelves[k].map(({ move, no }) => {
      const d = DEX.moves[move], can = () => S.party.filter((m) => learns(m, move)).map((m) => m.name); // who still can, after each lesson
      return { label: () => `${no} ${d.name}`, right: tr(`${tmPrice(move)}냥`, `${tmPrice(move)} ny`), fn: () => teach(move, no),
        desc: () => `${moveInfo(move)} · ${can().length ? tr(`배울 수 있다: ${can().join(', ')}`, `Can learn: ${can().join(', ')}`) : tr('파티에 배울 수 있는 포켓몬이 없다', 'No one in the team can learn it')}` };
    }), { title: () => tr(`${k ? '5세대 기술' : '기술머신'} · ${S.money}냥`, `${k ? 'Gen 5 moves' : 'TMs'} · ${S.money} nyang`), desc: true, keep: true, x: 110, y: 30, w: 260 }); // the money on show follows each purchase
    say([{ who: npc.sp, name: npc.name, text: tr('기술머신 보고 가세요! 사는 자리에서 바로 가르쳐 드려요. 센 기술은 15000냥, 나머지는 10000냥이에요. 5세대 기술도 들여왔어요!', 'TMs for sale! I teach the move right where you buy it. Strong moves are 15000 nyang, the rest 10000. Gen 5 moves are in, too!'),
      choices: tr([`기술머신 (TM01~${TMS.length})`, `5세대 기술 (TM${TMS.length + 1}~)`, '그만두기'], [`TMs (TM01-${TMS.length})`, `Gen 5 moves (TM${TMS.length + 1} on)`, 'Leave']), onChoice: (k) => { if (k < 2) shelf(k); } }]);
  }
  shopMenu(npc) {
    // the money in the title, the prices and the count in the bag follow each purchase (the menu stays open). The first
    // row switches between buying one and buying ten at a time; each visit to the stall starts at one
    const buy = () => {
      let qty = 1;
      openMenu([
        { label: tr('10개씩 사기', 'Buy 10 at a time'), right: () => (qty > 1 ? tr('켜짐', 'On') : tr('꺼짐', 'Off')), desc: () => tr('누를 때마다 1개씩 사기와 10개씩 사기가 바뀐다.', 'Press to switch between buying one and buying ten at a time.'), fn: () => { qty = qty > 1 ? 1 : 10; } },
        ...SHOP.map((id) => ({ label: ITEMS[id].name, right: () => tr(`${ITEMS[id].price * qty}냥`, `${ITEMS[id].price * qty} ny`), desc: () => tr(`${ITEMS[id].desc} (보유 ${countItem(id)})`, `${ITEMS[id].desc} (have ${countItem(id)})`), fn: () => {
          const cost = ITEMS[id].price * qty;
          if (S.money < cost) { toast(tr('엽전이 모자라다.', 'Not enough coins.'), COL.red); sfx('cancel'); return; }
          S.money -= cost; addItem(id, qty); sfx('pick');
          toast(qty > 1 ? tr(`${ITEMS[id].name} ${qty}개를 샀다! (남은 돈 ${S.money}냥)`, `Bought ${qty} × ${ITEMS[id].name}! (${S.money} nyang left)`) : tr(`${ITEMS[id].name}을(를) 샀다! (남은 돈 ${S.money}냥)`, `Bought ${ITEMS[id].name}! (${S.money} nyang left)`));
        } })),
      ], { title: () => tr(`장터 · ${S.money}냥${qty > 1 ? ' · 10개씩' : ''}`, `Market · ${S.money} nyang${qty > 1 ? ' · 10 each' : ''}`), desc: true, keep: true, sel: 1, x: 150, y: 30, w: 200 });
    };
    // the list stays open and follows each sale (up to 1.17 it closed after every single item). The first row sets how many
    // go at a press, the last row sells the whole bag after a question; key items (the orbs) are never sold
    const SELL_QTY = [1, 10, Infinity];
    const sell = (q = 0, sel = 1) => {
      const ids = Object.keys(S.items).filter((id) => ITEMS[id] && !ITEMS[id].key);
      if (!ids.length) return;
      const qty = SELL_QTY[q], worth = (id, n) => Math.floor(ITEMS[id].price / 2) * n, howMany = (id) => Math.min(qty, countItem(id));
      const ny = (n) => tr(`${n}냥`, `${n} ny`), qtyName = () => (qty === Infinity ? tr('전부', 'All') : qty > 1 ? tr('10개씩', '10 each') : tr('1개씩', 'One'));
      const allN = ids.reduce((s, id) => s + countItem(id), 0), allWorth = ids.reduce((s, id) => s + worth(id, countItem(id)), 0);
      openMenu([
        { label: tr('한 번에 파는 개수', 'Sell at a time'), right: qtyName, desc: tr('누를 때마다 1개씩, 10개씩, 가진 것 전부로 바뀐다.', 'Press to switch between one, ten and all you have.'), fn: () => sell((q + 1) % SELL_QTY.length, 0) },
        ...ids.map((id, k) => ({ label: () => `${ITEMS[id].name} ×${countItem(id)}`, right: () => ny(worth(id, howMany(id))), desc: () => ITEMS[id].desc, fn: () => {
          const n = howMany(id), got = worth(id, n);
          takeItem(id, n); S.money += got; sfx('pick');
          toast(n > 1 ? tr(`${ITEMS[id].name} ${n}개를 팔았다. (+${got}냥, ${S.money}냥)`, `Sold ${n} × ${ITEMS[id].name}. (+${got}, ${S.money} nyang)`) : tr(`${ITEMS[id].name}을(를) 팔았다. (+${got}냥, ${S.money}냥)`, `Sold ${ITEMS[id].name}. (+${got}, ${S.money} nyang)`));
          sell(q, k + 1);
        } })),
        { label: tr('가진 도구 모두 팔기', 'Sell the whole bag'), right: () => ny(allWorth), desc: tr(`도구 ${allN}개를 한꺼번에 판다. (구슬 같은 귀한 물건은 빼고)`, `Sell all ${allN} items at once. (Treasures like the orbs stay.)`), fn: () => say([{ who: npc.sp, name: npc.name, text: tr(`도구 ${allN}개를 모두 ${allWorth}냥에 넘기겠소?`, `All ${allN} items for ${allWorth} nyang?`), choices: tr(['판다', '그만둔다'], ['Sell', 'Keep them']), onChoice: (i) => {
          if (i) return sell(q, Infinity); // back on this row
          for (const id of ids) takeItem(id, countItem(id));
          S.money += allWorth; sfx('pick');
          toast(tr(`도구 ${allN}개를 모두 팔았다. (+${allWorth}냥, ${S.money}냥)`, `Sold all ${allN} items. (+${allWorth}, ${S.money} nyang)`));
        } }]) },
      ], { title: () => tr(`팔기 · ${S.money}냥`, `Sell · ${S.money} nyang`), desc: true, x: 150, y: 30, w: 200, sel: sel === Infinity ? ids.length + 1 : Math.min(sel, ids.length) }); // a sale never lands on the last row
    };
    say([{ who: npc.sp, name: npc.name, text: tr('골라 보시오, 골라 봐! 던전 가기 전엔 열매가 필수라오!', 'Take your pick! Never head into a dungeon without berries!'), choices: tr(['사기', '팔기', '그만두기'], ['Buy', 'Sell', 'Leave']), onChoice: (i) => { if (i === 0) buy(); else if (i === 1) { if (Object.keys(S.items).some((id) => ITEMS[id] && !ITEMS[id].key)) sell(); else toast(tr('팔 물건이 없다.', 'Nothing to sell.')); } } }]);
  }
  get padKeys() { return ['menu', 'quest', 'party']; } // what the touch menu panel offers here (core.js initMenu)
  openMain() {
    openMenu([
      { label: tr('포켓몬', 'Pokémon'), fn: partyMenu }, { label: tr('동료 명부', 'Companions'), fn: rosterMenu }, { label: tr('해전 대형', 'Naval formation'), fn: () => formationMenu() }, { label: tr('도구', 'Items'), fn: () => itemMenu(null) }, { label: tr('퀘스트', 'Quests'), fn: questMenu },
      { label: tr('도감', 'Pokédex'), fn: openPokedex },
      { label: tr('기록하기', 'Save'), fn: () => { S.townPos = [this.px, this.py]; const ok = save(); S.townPos = null; sfx(ok ? 'confirm' : 'cancel'); if (ok || !G.clash) toast(ok ? tr('기록을 남겼다.', 'Game saved.') : tr('기록 실패: 브라우저 저장소를 확인하세요.', 'Save failed: check browser storage.'), ok ? COL.ink : COL.red); } },
      { label: tr('세계 지도로', 'World map'), fn: () => this.leave() },
      { label: tr('설정', 'Settings'), fn: () => settingsMenu() },
      quitItem(false, () => { S.townPos = [this.px, this.py]; const ok = save(); S.townPos = null; return ok; }),
      { label: tr('닫기', 'Close') },
    ], { title: tr(`${shownYear()}년`, `${shownYear()}`) });
  }
  leave() { fadeTo(() => G.goWorld()); }

  draw(c) {
    // the camera follows the team where it is drawn: on a Black town's raised ground that is up the picture by the lift,
    // and the view may rise as far into the picture's top margin (up to 1.13 it framed the flat place, so on Compiègne's
    // hill the team stood near the screen's top edge and in the top rows partly above it)
    const L = this.bwmap ? Math.min(this.liftAt(this.vx, this.vy), this.bwmap.oy) : 0;
    const mw = this.W * TILE, camX = mw > G.W ? clamp(this.vx * TILE + 12 - G.W / 2, 0, mw - G.W) : (mw - G.W) / 2, camY = clamp(this.vy * TILE + 12 - L - VH / 2, -L, this.H * TILE - VH);
    this.cam = [camX, camY];
    if (!this.bg) this.prerender();
    c.fillStyle = '#20301c'; c.fillRect(0, 0, G.W, VH);
    c.save(); c.translate(-Math.round(camX), -Math.round(camY));
    if (this.bwmap) { // the town's picture, tile row 0 at its row oy
      const im = img(`bw/towns/${this.def.bw}.png`), oy = this.bwmap.oy, x0 = Math.max(0, Math.floor(camX)), y0 = Math.max(0, Math.floor(camY + oy));
      if (ready(im)) { const w = Math.min(im.width - x0, G.W + 1), h = Math.min(im.height - y0, VH + 1); if (w > 0 && h > 0) c.drawImage(im, x0, y0, w, h, x0, y0 - oy, w, h); }
    } else if (this.bg) drawSeen(c, this.bg, Math.round(camX), Math.round(camY));
    // water shimmer
    if (this.layout) {
      c.fillStyle = 'rgba(255,255,255,0.3)';
      const f = Math.floor(G.time * 2);
      for (const k of this.waterTiles) if ((k * 7 + f) % 11 === 0) { const x = (k % this.W) * TILE, y = Math.floor(k / this.W) * TILE; if (x > camX - TILE && x < camX + G.W && y > camY - TILE && y < camY + VH) c.fillRect(x + ((k * 5 + f * 3) % 16), y + ((k * 3) % 18) + 3, 6, 1); }
    } else if (this.def.biome === 'coast') {
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 40; i++) { const x = (i * 97 + Math.floor(G.time * 12) * 3) % (this.W * TILE), y = (this.H - 6) * TILE + (i * 53) % (5 * TILE); c.fillRect(x, y, 6, 1); }
    }
    if (this.gate) this.drawGate(c);
    const list = [], near = [];
    for (const o of this.objs) if (o.atlas ? o.x + o.w >= camX && o.x <= camX + G.W && o.y + o.h >= camY && o.y <= camY + VH : objInView(o, camX, camY)) near.push(o), list.push({ base: o.base, draw: () => {
      if (o.atlas) { const at = img(o.atlas); if (ready(at)) c.drawImage(at, o.sx, o.sy, o.w, o.h, o.x, o.y, o.w, o.h); return; }
      const im = img(o.img);
      if (!ready(im)) return;
      if (o.prop) c.drawImage(im, Math.round(o.tx * TILE + (o.fw * TILE - im.width) / 2), Math.round((o.ty + o.fd) * TILE - im.height + 2));
      else c.drawImage(im, o.x, o.y + (o.bob != null ? Math.round(Math.sin(G.time * 1.5 + o.bob) * 1.5) : 0));
    } });
    for (const n of this.npcs) list.push({ base: n.vy * TILE + TILE, draw: () => {
      const ny = n.vy * TILE + TILE - this.liftAt(n.vx, n.vy);
      if (n.role === 'meteor') this.drawMeteor(c, n.vx * TILE + 12, ny);
      else drawMon(c, n.sp, false, n.vx * TILE + 12, ny, { facing: n.face, phase: n.phase, moving: Math.abs(n.x - n.vx) + Math.abs(n.y - n.vy) > 0.05 });
      const mark = this.markOf(n), mx = n.vx * TILE + 12, my = ny - TILE - 12;
      if (mark === 'main' || mark === 'side' || mark === 'alarm') this.drawMark(c, mx, my, '!', mark === 'main' ? COL.red : mark === 'alarm' ? '#e0702a' : COL.blue);
      else if (mark) this.drawSign(c, mx, my, mark);
    } });
    const a = S.party[0], team = [];
    for (const [f, k] of [[this.mate, 2], [this.partner, 1]]) { // each follower shows its team slot (who)
      const m = f && S.party[f.who];
      if (m) team.push({ base: f.vy * TILE + TILE - k, x: f.vx * TILE + 12, y: f.vy * TILE + TILE - this.liftAt(f.vx, f.vy), draw: (o) => drawMon(c, m.spr, m.shiny, f.vx * TILE + 12, f.vy * TILE + TILE - this.liftAt(f.vx, f.vy), { face: f.dir, facing: f.face === 'right' ? 'right' : 'left', moving: this.moving, phase: k, ...o }) });
    }
    team.push({ base: this.vy * TILE + TILE, x: this.vx * TILE + 12, y: this.vy * TILE + TILE - this.liftAt(this.vx, this.vy), draw: (o) => drawMon(c, a.spr, a.shiny, this.vx * TILE + 12, this.vy * TILE + TILE - this.liftAt(this.vx, this.vy), { face: this.face, facing: this.face === 'right' ? 'right' : this.face === 'left' ? 'left' : this.lastH || 'left', moving: this.moving, ...o }) });
    if (this.face === 'left' || this.face === 'right') this.lastH = this.face;
    for (const t of team) list.push({ base: t.base, draw: () => t.draw() });
    list.sort((p, q) => p.base - q.base).forEach((d) => d.draw());
    // the team behind a roof, a gatehouse or a row of trees shows through it faintly (up to 1.13 it vanished there, in
    // Paris for 16 steps): drawn again half see-through over what was drawn after it. Where nothing covers it, the
    // second picture lies exactly on the first and changes nothing
    for (const t of team) if (near.some((o) => o.base > t.base && this.covers(o, t.x, t.y))) t.draw({ alpha: 0.5, noShadow: true });
    c.restore();
    if (this.B.tint) { c.fillStyle = this.B.tint; c.fillRect(0, 0, G.W, VH); }
    if (S.night) {
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(92,100,165)'; c.fillRect(0, 0, G.W, VH); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const o of this.objs) if (o.name === 'lantern' || o.name === 'lamp' || o.name === 'campfire') {
        const x = o.tx * TILE + 12 - camX, y = o.ty * TILE - camY;
        const g = c.createRadialGradient(x, y, 2, x, y, 40); g.addColorStop(0, 'rgba(255,190,90,0.45)'); g.addColorStop(1, 'rgba(255,190,90,0)');
        c.fillStyle = g; c.fillRect(x - 40, y - 40, 80, 80);
      }
      c.restore();
    }
  }
  // whether a building or prop's picture overlaps someone standing with their feet at (x, foot) (a sprite about 24x30)
  covers(o, x, foot) {
    let r;
    if (o.atlas) r = [o.x, o.y, o.w, o.h];
    else {
      const im = img(o.img);
      if (!ready(im)) return false;
      r = o.prop ? [o.tx * TILE + (o.fw * TILE - im.width) / 2, (o.ty + o.fd) * TILE - im.height + 2, im.width, im.height] : [o.x, o.y, im.width, im.height];
    }
    return r[0] < x + 12 && r[0] + r[2] > x - 12 && r[1] < foot - 4 && r[1] + r[3] > foot - 34;
  }
  isQuestNpc(n) {
    const st = mainStep();
    return !!st && ['talk', 'battle', 'spy'].includes(st.do) && st.npc === n.id;
  }
  // what floats above an NPC: red ! for the main quest, blue ! for requests (the crier with a new or finished one,
  // a delivery's recipient while you carry it), a coin sign over the merchant, a bowl over the innkeeper and a purple disc over the TM dealer
  markOf(n) {
    if (this.isQuestNpc(n)) return 'main';
    if (n.pair?.lead === n && n.pair.state !== 'walk') return 'alarm'; // a constable pair coming for you
    const side = this.era.side || [];
    if (n.role === 'board' && side.some((q) => ['open', 'ready'].includes(sideState(q)))) return 'side';
    if (side.some((q) => q.kind === 'deliver' && q.to === n.id && S.side[q.id] === 'active' && countItem(q.item))) return 'side';
    if (n.role === 'shop') return 'shop';
    if (n.role === 'tm') return 'tm';
    if (n.role === 'inn') return 'inn';
    return null;
  }
  drawSign(c, x, y, kind) {
    const by = Math.round(y + Math.sin(G.time * 3 + x) * 1);
    if (kind === 'tm') { // a TM disc on a bigger purple plate, unlike the parchment signs
      c.fillStyle = COL.ink; c.fillRect(x - 9, by - 8, 18, 16);
      c.fillStyle = '#6a3aa8'; c.fillRect(x - 8, by - 7, 16, 14);
      c.fillStyle = '#efe8ff'; c.beginPath(); c.arc(x, by, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a77ef0'; c.beginPath(); c.arc(x, by, 4.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.fillRect(x - 3, by - 3, 2, 1); c.fillRect(x - 3, by - 2, 1, 1);
      c.fillStyle = '#6a3aa8'; c.beginPath(); c.arc(x, by, 1.5, 0, Math.PI * 2); c.fill();
      return;
    }
    c.fillStyle = COL.ink; c.fillRect(x - 7, by - 6, 14, 12);
    c.fillStyle = '#f3e6c4'; c.fillRect(x - 6, by - 5, 12, 10);
    if (kind === 'shop') { // a brass coin with its square hole (yeopjeon)
      c.fillStyle = '#7a5a10'; c.beginPath(); c.arc(x, by, 4.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e8b83a'; c.beginPath(); c.arc(x, by, 3.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7a5a10'; c.fillRect(x - 1, by - 1, 2, 2);
    } else { // a steaming bowl of gukbap
      c.fillStyle = '#b04030'; c.fillRect(x - 4, by + 1, 8, 2); c.fillRect(x - 3, by + 3, 6, 1);
      c.fillStyle = '#fff'; c.fillRect(x - 3, by, 6, 1);
      c.fillStyle = '#9aa0a8'; c.fillRect(x - 2, by - 4, 1, 3); c.fillRect(x + 1, by - 3, 1, 2);
    }
  }
  drawMark(c, x, y, ch, color) {
    const by = y + Math.sin(G.time * 5) * 2;
    c.fillStyle = COL.ink; c.fillRect(x - 5, by - 6, 10, 12);
    c.fillStyle = color; c.fillRect(x - 4, by - 5, 8, 10);
    c.fillStyle = '#fff'; c.fillRect(x - 1, by - 3, 2, 4); c.fillRect(x - 1, by + 2, 2, 2);
  }
  drawGate(c) {
    // on a Black town's raised ground the gate stands up the picture with the people on it (liftAt): up to 1.13 it was
    // drawn at its tiles' flat place, three tiles below where it opens in Compiègne, Verdun and Stalingrad
    const lift = Math.round(this.liftAt(this.gate.tx + 0.5, this.gate.ty + 0.5));
    const x = this.gate.tx * TILE, y = this.gate.ty * TILE - lift, open = eraComplete() || this.crossing;
    const cx = x + TILE, cy = y + TILE;
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(cx, cy + 14, 22, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#7d6a55'; c.fillRect(x + 2, y + 34, 44, 8); c.fillStyle = '#5b4c3d'; c.fillRect(x + 2, y + 40, 44, 2);
    const t = G.time;
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = open ? `hsla(${(t * 80 + k * 50) % 360},80%,70%,0.9)` : 'rgba(170,200,190,0.5)';
      c.lineWidth = 2;
      c.beginPath(); c.ellipse(cx, cy, 16 - k * 4 + Math.sin(t * 3 + k) * 1.5, 20 - k * 5, 0, 0, Math.PI * 2); c.stroke();
    }
    if (open) {
      c.fillStyle = 'rgba(200,255,220,0.25)'; c.beginPath(); c.ellipse(cx, cy, 14, 18, 0, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 6; i++) { const a = t * 2 + i; c.fillStyle = '#fff9c8'; c.fillRect(Math.round(cx + Math.cos(a) * 18), Math.round(cy + Math.sin(a) * 22), 2, 2); }
    }
    c.restore();
    if (open) drawMon(c, CELEBI, false, cx + 22, cy + 14, { phase: 2 });
  }
  drawUI() {
    // header & tracker
    const era = this.era, goal = trackerText();
    // The era's title in a box as wide as it needs, wrapping beyond a little over half the screen (up to 1.13 a fixed
    // 150 px box, which 30 English and 7 Korean titles ran out of), the place under it, and the goal under the place
    // (1.28; up to 1.27 the goal had a box of its own at the top right, which covered too much of a phone's screen). A
    // tap on the goal folds it to its title beside the place's name, and a tap there opens it again (update, prefs.goalFold).
    const room = VW - 204, year = shownYear(), head = tr(`${year}년 · ${era.title}`, `${year} · ${era.title}`);
    let heads = ui.wrap(head, room - 16, 11, true);
    if (heads.length > 2) heads = [heads[0], ui.fit(heads.slice(1).join(' '), room - 16, 11, true)];
    const label = goal && (mainStep()?.final && !eraComplete() ? tr('★ 최종 퀘스트', '★ Final Quest') : tr('▶ 목표', '▶ Goal'));
    const fold = goal && prefs.goalFold, s2 = !!goal && !!secondTracker(), more = fold ? (s2 ? tr('출발', 'Go') : tr('펼치기', 'Show')) : tr('접기', 'Hide'), tagW = goal ? ui.measure(label, 9, true) + ui.measure(more, 9) + 8 : 0;
    const sub = ui.fit(this.def.name + (S.night ? tr(' (밤)', ' (night)') : ''), room - 16 - (fold ? tagW + 10 : 0), 9), subW = ui.measure(sub, 9);
    let w = Math.min(room, Math.max(150, subW + 16 + (fold ? tagW + 10 : 0), ...heads.map((l) => ui.measure(l, 11, true) + 16)));
    const lines = goal && !fold ? ui.wrap(goal, Math.max(w, 186) - 16, 9) : [];
    if (lines.length) w = Math.max(w, Math.min(room, Math.max(tagW, ...lines.map((l) => ui.measure(l, 9))) + 16));
    const y1 = 12 + heads.length * 12, y2 = y1 + 13; // the place's line, the goal's first
    ui.panel(6, 6, w, 18 + heads.length * 12 + (lines.length ? 15 + lines.length * 11 : 0));
    heads.forEach((l, i) => ui.text(l, 14, 12 + i * 12, { bold: true }));
    ui.text(sub, 14, y1, { size: 9, color: COL.ink2 });
    this.goalBox = this.goalGo = null;
    if (fold) { // beside the place's name
      const x = 14 + subW + 10;
      this.goalBox = [x - 4, y1 - 3, tagW + 8, 14];
      if (s2) { this.goalGo = this.goalBox; this.goalBox = null; } // (folded, the second ending's goal sets out at a tap: its tag reads "Go")
      ui.text(label, x, y1, { size: 9, color: COL.red, bold: true });
      ui.text(more, x + tagW, y1, { size: 9, color: COL.ink2, align: 'right' });
    } else if (goal) { // under it
      this.goalBox = [6, y2 - 3, w, 15 + lines.length * 11];
      if (s2) { this.goalBox = [6, y2 - 3, w, 13]; this.goalGo = [6, y2 + 10, w, 2 + lines.length * 11]; } // its title line folds it, its text sets out
      ui.rect(12, y2 - 3, w - 12, 1, COL.paper2);
      ui.text(label, 14, y2, { size: 9, color: COL.red, bold: true });
      ui.text(more, 6 + w - 8, y2, { size: 9, color: COL.ink2, align: 'right' });
      lines.forEach((l, i) => ui.text(l, 14, y2 + 11 + i * 11, { size: 9 }));
    }
    ui.text(tr(`${S.money}냥`, `${S.money} nyang`), 14 + G.touchL, VH - 16, { size: 9, color: '#fff', shadow: true });
  }
}
