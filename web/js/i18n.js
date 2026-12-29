// Language: ?lang=ko|en, then the saved choice, then the browser language.
// Switching is live: story text, Pokémon names and on-screen dialogue are swapped in place (no reload, no lost progress).
const KEY = 'joseon-lang';
function detect() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'ko' || q === 'en') { try { localStorage.setItem(KEY, q); } catch (e) { /* private mode */ } return q; }
  try { const s = localStorage.getItem(KEY); if (s === 'ko' || s === 'en') return s; } catch (e) { /* private mode */ }
  return (navigator.language || 'ko').toLowerCase().startsWith('ko') ? 'ko' : 'en';
}
export let LANG = detect();
export let EN = LANG === 'en';

// every tr() pair is remembered so text already on screen can be flipped to the other language (raw: the Korean with its
// particles still written both ways, as the names in it change with the language, and a particle with its name)
const KO2EN = new Map(), EN2KO = new Map();
function remember(ko, en, raw = ko) {
  if (ko === en || KO2EN.get(ko) === en) return;
  KO2EN.set(ko, en); EN2KO.set(en, raw);
  if (KO2EN.size > 6000) { const k = KO2EN.keys().next().value, e = KO2EN.get(k); if (josa(EN2KO.get(e) || '') === k) EN2KO.delete(e); KO2EN.delete(k); } // (one English for two Korean: the other's stays)
}
// A Korean particle written both ways ("을(를)", "이(가)", "은(는)", "과(와)", "(으)로") settles on the one the word before
// it takes (1.32; up to 1.31 the screen read "오랭열매을(를) 주웠다!"): by the last syllable's final consonant, a number by
// how it is read (3 삼, 10 십), a letter by its name (P2, L). Quotes and brackets before it are looked through; after
// anything else it stays as written.
const JOSA = { '을(를)': '을를', '이(가)': '이가', '은(는)': '은는', '과(와)': '과와', '와(과)': '과와' };
const JOSA_RE = /(을\(를\)|이\(가\)|은\(는\)|과\(와\)|와\(과\)|\(으\)로)/g;
function finalOf(s, i) { // 0 no final consonant, 1 one, 2 ㄹ; null: not a word this can read
  for (; i >= 0; i--) {
    const ch = s[i], c = ch.charCodeAt(0);
    if (c >= 0xac00 && c <= 0xd7a3) { const j = (c - 0xac00) % 28; return j === 0 ? 0 : j === 8 ? 2 : 1; }
    if (ch >= '0' && ch <= '9') return '178'.includes(ch) ? 2 : '036'.includes(ch) ? 1 : 0;
    if (/[a-z]/i.test(ch)) return /[lr]/i.test(ch) ? 2 : /[mn]/i.test(ch) ? 1 : 0;
    if (!/[\s"'”’」』)\]>]/.test(ch)) return null;
  }
  return null;
}
export const josa = (s) => (s.includes('(') ? s.replace(JOSA_RE, (m, _p, at) => {
  const f = finalOf(s, at - 1);
  return f == null ? m : m === '(으)로' ? (f === 1 ? '으로' : '로') : JOSA[m][f ? 0 : 1];
}) : s);

export const tr = (ko, en) => {
  const raw = ko;
  if (typeof ko === 'string') ko = josa(ko);
  if (typeof ko === 'string' && typeof en === 'string') remember(ko, en, raw);
  else if (ko && en && typeof ko === 'object') for (const k of Object.keys(ko)) if (typeof ko[k] === 'string' && typeof en[k] === 'string') remember(ko[k], en[k]); // a list, or a table of words
  return EN ? en : ko;
};

// Story text lives in content files in Korean; English comes from {korean: english} tables.
// bindStory records every translatable string slot once; applyStory writes the current language into them.
// (its pairs stand apart from those of tr(), which are let go oldest first: up to 1.53 the story's were the first to go,
// and in a long session a talk on screen stayed in its language when switched)
const slots = [], STORY_KO = new Map(), STORY_EN = new Map();
// names embedded in already-built sentences, [[ko, en], ...], the longest first in each language. One name two words
// share (Psychic: a move, a type) stands for the first that came
let BY_KO = [], BY_EN = [];
export function setNames(pairs) {
  const ko = new Map(BY_KO), en = new Map(BY_EN.map(([a, b]) => [b, a]));
  for (const [a, b] of pairs) if (a && b && a !== b) { if (!ko.has(a)) ko.set(a, b); if (!en.has(b)) en.set(b, a); }
  BY_KO = [...ko].sort((p, q) => q[0].length - p[0].length);
  BY_EN = [...en].map(([b, a]) => [a, b]).sort((p, q) => q[1].length - p[1].length);
}
export function bindStory(root, table, missing) {
  const names = [], walk = (o) => {
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string' && Object.getOwnPropertyDescriptor(o, k).get) continue; // text built when read (tr) follows the language by itself
      if (typeof v === 'string') {
        if (/[가-힣]/.test(v)) { if (table[v]) { slots.push([o, k, v, table[v]]); STORY_KO.set(v, table[v]); STORY_EN.set(table[v], v); if (k === 'name' || k === 'title') names.push([v, table[v]]); } else missing?.add(v); }
      } else if (v && typeof v === 'object') walk(v);
    }
  };
  walk(root);
  setNames(names); // places, people and requests stand inside other sentences as well (1.54)
}
function applyStory() { for (const [o, k, ko, en] of slots) o[k] = EN ? en : ko; }
// a Korean word with its subject particle: 이 after a final consonant (불꽃이), 가 after a vowel (바위가)
export const iga = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? '가' : '이'); };

// A Korean name inside a sentence is that name only as a word of its own: nothing Korean before it, and after it nothing
// or a particle (1.54: up to 1.53 the type 물 was found in 물리 as well, "Water리 위력 40", and 독 in 중독)
const TAIL = /^(?:$|[^가-힣]|(?:은|는|이|가|을|를|과|와|의|에|에서|에게|에게서|도|만|로|으로|까지|부터|처럼|보다|이다|이에요|예요)(?![가-힣]))/;
function putNames(s, from, to) {
  for (let i = s.indexOf(from); i >= 0; i = s.indexOf(from, i)) {
    if ((i && /[가-힣]/.test(s[i - 1])) || !TAIL.test(s.slice(i + from.length))) { i += from.length; continue; }
    s = s.slice(0, i) + to + s.slice(i + from.length); i += to.length;
  }
  return s;
}
// Flip one already-built string to the current language: exact pairs first, then the names inside it, then whatever else
// of the other language is left in it as a word or a phrase of its own (a form's name, what a blast rains down: 1.54).
// A sentence flipped is remembered as it was, so switching back gives it again (up to 1.53 a line of the battle log
// stayed in the language switched to).
const other = (s) => (EN ? KO2EN.get(s) ?? STORY_KO.get(s) : EN2KO.get(s) ?? STORY_EN.get(s));
const LEFT_KO = /[가-힣]+(?: [가-힣]+)*/g, LEFT_EN = /[a-z][\w.'&é-]*(?: [\w.'&é-]+)*/gi;
const piece = (w) => other(w) ?? other(w + ' ')?.trimEnd() ?? w; // (a prefix is written with its space: '원시 ')
export function swapText(s) {
  if (typeof s !== 'string' || !s) return s;
  const was = s;
  s = other(s) ?? s;
  for (const [ko, en] of EN ? BY_KO : BY_EN) {
    if (EN ? s.includes(ko) : s.includes(en)) s = EN ? putNames(s, ko, en) : s.replace(new RegExp(`\\b${en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`, 'g'), ko);
  }
  s = EN ? s.replace(LEFT_KO, piece) : josa(s.replace(LEFT_EN, piece));
  if (s !== was && was.includes(' ')) { if (EN) remember(was, s); else remember(s, was); }
  return s;
}

const listeners = [];
export const onLang = (fn) => listeners.push(fn);
export function setLang(l) {
  if (l !== 'ko' && l !== 'en') return;
  try { localStorage.setItem(KEY, l); } catch (e) { /* private mode */ }
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', l); history.replaceState(null, '', u.toString()); }
  if (l === LANG) return;
  LANG = l; EN = l === 'en';
  applyStory();
  for (const fn of listeners) fn(l);
}
export const initLang = () => { applyStory(); for (const fn of listeners) fn(LANG); };
