// The Hall of Fame (1.44, the user's wish): a journey seen through to its ending (Arceus and Kyurem both) is entered
// once, under a name its player types, with its difficulty and the time played when the ending was first reached.
// The table ranks by difficulty first (Hard above Normal above Easy), then by the shorter time. Names that curse are
// refused (badName). The records are this device's (localStorage), together with those written in the journeys saved
// on it (a save carries its own record in flags.hof, so a journey brought over by the cloud brings its line along);
// nothing is sent anywhere. The panel is HTML (index.html #hof): a name is typed with the device's own keyboard.
import { G, VERSION, input, repause, touchUI } from './core.js';
import { tr, onLang } from './i18n.js';
import { S, save, saves, keptSaves, MODE_NAMES } from './game.js';

const KEY = 'joseon-poke-hof', MAX = 50;
export const NAME_MIN = 2, NAME_MAX = 12;
const RANK = { hard: 0, normal: 1, easy: 2 };
// the table's order: difficulty, then time, then whoever came first
// (1.46: a journey's second ending is a line of its own, flags.hof2, above every first ending's)
export const order = (a, b) => (b.second ? 1 : 0) - (a.second ? 1 : 0) || (RANK[a.mode] ?? 1) - (RANK[b.mode] ?? 1) || a.time - b.time || (a.at || 0) - (b.at || 0);

// ---------------------------------------------------------------- names
// A name: 2 to 12 letters of Korean, Latin letters, digits, spaces and . _ - ; spaces at the ends dropped, runs of them one.
export const cleanName = (s) => String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
const ALLOWED = /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 ._-]+$/;
// Curses, in Korean and in English, looked for in the name with everything but its letters taken out, digits and signs
// read as the letters they stand in for (5h1t). A list like this stops the
// plain cases, not a determined speller; the table is this device's own.
const BAD_KO = ['시발', '씨발', '씨바', '시바', '씨빨', '씨팔', '시팔', '쓰발', '쓰벌', '씹', '좆', '좃', '존나', '졸라', '병신', '븅신', '빙신', '지랄', '개새', '새끼', '색기', '색히', '썅', '쌍놈', '쌍년', '염병', '엿먹', '미친놈', '미친년', '또라이',
  '창녀', '걸레', '보지', '자지', '섹스', '야동', '강간', '니미', '느금', '니애미', '애미', '호로', '후장', '빠구리', '딸딸', '꼴통', '닥쳐', '꺼져', '뒤져', '죽어', '한남', '김치녀', '된장녀', '짱깨', '쪽발', '틀딱', '급식충', '맘충', '일베',
  'ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅈㄹ', 'ㅈㄴ', 'ㅈ같', 'ㅗ', 'ㅄ', 'ㄲㅈ', 'ㅁㅊ', 'ㄷㅊ'];
const BAD_EN = ['fuck', 'fck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'asshole', 'bastard', 'nigger', 'nigga', 'faggot', 'slut', 'whore', 'rapist', 'sex', 'porn', 'penis', 'vagina', 'retard', 'wank', 'twat', 'hitler', 'nazi', 'sibal', 'ssibal', 'shibal', 'byungsin'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i' };
export function badName(s) {
  const low = cleanName(s).toLowerCase();
  const ko = low.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
  // a letter drawn out is read as one (fuuuck), but a word that has a doubled letter of its own (pussy, nigger) is looked
  // for with its double kept, three or more read as two: read as one, 'nigga' would stop Niigata
  const en = low.replace(/[0134578@$!]/g, (c) => LEET[c]).replace(/[^a-z]/g, ''), one = en.replace(/(.)\1+/g, '$1'), two = en.replace(/(.)\1{2,}/g, '$1$1');
  return BAD_KO.some((w) => ko.includes(w)) || BAD_EN.some((w) => (/(.)\1/.test(w) ? two : one).includes(w));
}
// why a name will not do (null: it will)
export function nameError(s) {
  const n = cleanName(s), len = [...n].length;
  if (len < NAME_MIN || len > NAME_MAX) return tr(`이름은 ${NAME_MIN}~${NAME_MAX}자로 적어 주세요.`, `A name is ${NAME_MIN} to ${NAME_MAX} characters.`);
  if (!ALLOWED.test(n)) return tr('한글, 영문, 숫자, 띄어쓰기와 . _ - 만 쓸 수 있어요.', 'Only Korean, Latin letters, digits, spaces and . _ - can be used.');
  if (badName(n)) return tr('욕설이나 비속어가 들어간 이름은 쓸 수 없어요.', 'A name with a curse or slur in it cannot be used.');
  return null;
}

// ---------------------------------------------------------------- records
const isRec = (r) => !!r && typeof r === 'object' && typeof r.id === 'string' && typeof r.name === 'string' && Number.isFinite(r.time) && r.time >= 0 && typeof r.mode === 'string';
function stored() {
  try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(isRec) : []; } catch (e) { return []; }
}
function store(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; } catch (e) { return false; } }
// every record this device knows: its own list and those the saved journeys carry, the best first
export function records() {
  const by = new Map();
  for (const r of stored()) by.set(r.id, r);
  let carried = [];
  try { carried = [...saves().map((x) => x.o), ...keptSaves().map((k) => k.o), S].flatMap((o) => [o?.flags?.hof, o?.flags?.hof2]).filter(isRec); } catch (e) { /* a save that cannot be read has no line */ }
  for (const r of carried) if (!by.has(r.id) && !nameError(r.name)) by.set(r.id, r);
  return [...by.values()].sort(order).slice(0, MAX);
}
// this journey's record: the one it carries, or (its ending reached for the first time) one to be named
export function pending(second = false) {
  if (isRec(S.flags[second ? 'hof2' : 'hof'])) return null;
  return { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, name: second && isRec(S.flags.hof) ? S.flags.hof.name : '', second: second || undefined, mode: MODE_NAMES()[S.mode] ? S.mode : 'normal', time: Math.round(S.playtime || 0), at: Date.now(), v: VERSION,
    team: S.party.map((m) => [m.sp, m.lv]) };
}
function enter(rec, name) {
  const r = { ...rec, name: cleanName(name) };
  S.flags[r.second ? 'hof2' : 'hof'] = r;
  const list = stored().filter((x) => x.id !== r.id); list.push(r); list.sort(order);
  store(list);
  save();
  return r;
}
export const timeText = (t) => { const s = Math.max(0, Math.round(t)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

// ---------------------------------------------------------------- the panel
const $ = (id) => document.getElementById(id);
const st = { rec: null, mine: null, msg: '', bad: false, onClose: null, toTitle: false };
function render() {
  const panel = $('hof');
  if (!panel || panel.hidden) return;
  $('hof-title').textContent = tr('명예의 전당', 'Hall of Fame');
  const list = records(), N = MODE_NAMES();
  $('hof-intro').textContent = st.rec?.second ? tr(`2차 엔딩까지 마쳤어요! 난이도 ${N[st.rec.mode]}, 걸린 시간 ${timeText(st.rec.time)}. 순위표에 올릴 이름을 적어 주세요.`, `You saw the second ending! Difficulty ${N[st.rec.mode]}, time ${timeText(st.rec.time)}. Type a name for the table.`)
    : st.rec ? tr(`여행을 끝까지 마쳤어요! 난이도 ${N[st.rec.mode]}, 걸린 시간 ${timeText(st.rec.time)}. 순위표에 올릴 이름을 적어 주세요.`, `You saw the journey through! Difficulty ${N[st.rec.mode]}, time ${timeText(st.rec.time)}. Type a name for the table.`)
    : tr('엔딩을 본 여행의 기록이에요. 2차 엔딩이 먼저, 그다음 난이도가 높은 순, 걸린 시간이 짧은 순이에요. (이 기기의 기록)', 'Journeys seen through to the ending: second endings first, then the higher difficulty, then the shorter time. (This device\'s records)');
  $('hof-ask').hidden = !st.rec;
  $('hof-name').placeholder = tr(`이름 또는 ID (${NAME_MIN}~${NAME_MAX}자)`, `Name or ID (${NAME_MIN}-${NAME_MAX} characters)`);
  $('hof-ok').textContent = tr('등록', 'Enter');
  $('hof-status').textContent = st.msg; $('hof-status').classList.toggle('bad', st.bad);
  $('hof-close').textContent = st.toTitle ? tr('타이틀로', 'To the title') : tr('닫기', 'Close');
  $('hof-close').hidden = !!st.rec; // a name first
  const body = $('hof-rows'); body.textContent = '';
  const head = document.createElement('tr');
  for (const h of tr(['순위', '이름', '엔딩', '난이도', '시간', '날짜'], ['#', 'Name', 'Ending', 'Difficulty', 'Time', 'Date'])) { const th = document.createElement('th'); th.textContent = h; head.appendChild(th); }
  body.appendChild(head);
  list.forEach((r, i) => {
    const row = document.createElement('tr'), d = new Date(r.at || 0);
    if (r.id === st.mine) row.className = 'mine';
    for (const cell of [String(i + 1), r.name, r.second ? tr('2차', '2nd') : tr('1차', '1st'), N[r.mode] || r.mode, timeText(r.time), r.at ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '']) { const td = document.createElement('td'); td.textContent = cell; row.appendChild(td); }
    body.appendChild(row);
  });
  $('hof-none').hidden = list.length > 0;
  $('hof-none').textContent = tr('아직 기록이 없어요. 아르세우스와 큐레무를 모두 만나 엔딩을 보면 이름을 올릴 수 있어요.', 'No records yet. Meet both Arceus and Kyurem and see the ending to enter your name.');
}
function submit() {
  if (!st.rec) return;
  const err = nameError($('hof-name').value);
  if (err) { st.msg = err; st.bad = true; return render(); }
  const r = enter(st.rec, $('hof-name').value);
  st.rec = null; st.mine = r.id; st.bad = false;
  const place = records().findIndex((x) => x.id === r.id) + 1;
  st.msg = tr(`"${r.name}" 이름으로 ${place}위에 올랐어요!`, `Entered as "${r.name}", in place ${place}!`);
  render();
  $('hof').scrollTop = 0; // (a phone's keyboard had scrolled the panel to its field)
  $('hof-close').focus();
}
function close() {
  const panel = $('hof');
  if (panel.hidden || st.rec) return; // (a journey's name first: the record is made once)
  panel.hidden = true; repause();
  const cb = st.onClose; st.onClose = null; st.msg = '';
  cb?.();
}
// o.rec: a record to be named (pending()); o.onClose: what follows when the panel is closed; o.toTitle: closing leaves for the title (the ending's)
export function openHof(o = {}) {
  const panel = $('hof');
  if (!panel) return o.onClose?.();
  st.rec = o.rec || null; st.mine = o.rec ? null : (isRec(S.flags?.hof2) ? S.flags.hof2.id : isRec(S.flags?.hof) ? S.flags.hof.id : null); st.msg = ''; st.bad = false; st.onClose = o.onClose || null; st.toTitle = !!o.toTitle;
  $('hof-name').value = o.rec?.name || ''; // (a second ending's line starts from the name the first was entered under)
  panel.hidden = false; repause(); input.down.clear(); input.pressed.clear(); render(); panel.scrollTop = 0;
  if (st.rec && !touchUI) $('hof-name').focus(); // (a phone's keyboard comes up when the field is touched)
}
export const hofOpen = () => { const p = $('hof'); return !!p && !p.hidden; };
export function initHof() {
  const panel = $('hof');
  if (!panel) return;
  panel.querySelector('[data-close]').addEventListener('click', close);
  $('hof-close').addEventListener('click', close);
  $('hof-ok').addEventListener('click', submit);
  // what is typed here is the name's, not the game's
  for (const t of ['keydown', 'keyup']) panel.addEventListener(t, (e) => {
    e.stopPropagation();
    if (t !== 'keydown') return;
    if (e.key === 'Enter') { e.preventDefault(); if (st.rec) submit(); else close(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  // with nothing in the panel focused (the table opened from a menu) its own listener hears nothing: Esc, X and Enter
  // close it from anywhere (1.45; a held key that opened it does not)
  window.addEventListener('keydown', (e) => {
    if (!hofOpen() || (e.target instanceof Node && panel.contains(e.target)) || e.repeat) return;
    if (e.key === 'Escape' || e.key === 'x' || e.key === 'X' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); }
  }, true);
  onLang(render);
}
