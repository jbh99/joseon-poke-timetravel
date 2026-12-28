// The second ending (1.46, the user's wish). Once a journey has seen its ending, history itself comes undone: the
// legends the story's quests met stand in their years again in another colour (shiny), every one at Lv 200 (above the
// team's highest, MAX_LV 180) and a fifth stronger in HP and every stat than the story had them (Reshiram and Zekrom,
// who come together, a tenth), each with a second form at least, and no ordinary Pokémon beside them. The quests are
// taken one by one, in the order of their years, from the Time Gate at either end of the journey (Town.gateTalk):
// the gate sends the team back into the year, and a quest won stays won (S.flags.e2_<id>, set when the run is
// cleared: dungeon.js cleared). One of them the team does not have asks to join, shiny, whatever the story did with
// it (dungeon.js offerRecruit). With all of them won the gate leads to the second ending (scenes.js Ending), whose
// line in the Hall of Fame stands above the first ending's (hof.js).
// 1.48 (the user's wish): only the legends proper ask to join (the sub-legendary and mythical ones do not), and they
// do whether or not the team has the story's own one: only a shiny one of the kind stands in the way.
// 1.47 (the user's wishes after playing it): what these legends deal is a tenth down (def.foeDmg), a fight takes two
// Revives (def.revives), a sub-legend's or mythical's second form starts at 60% of its HP (eased), and the next
// year is reached without walking to the gate: a tap on the goal box in town, the quest menu's row, or its own place
// on the world map (secondGo, secondNode).
// The pairs are the user's: Zapdos with Articuno, Moltres with Suicune, Raikou with Entei; Shaymin with Keldeo,
// Terrakion with Genesect, Cobalion with Virizion, Tornadus with Thundurus, Meloetta with Victini, Landorus with
// Manaphy, Reshiram with Zekrom. A pair stands in the year of the one the story met there.
import { G, say, fadeTo } from './core.js';
import { S, DEX } from './game.js';
import { ERAS, KOREA_LAST, CELEBI } from './content.js';
import { tr } from './i18n.js';
import { endingOpen, eraComplete } from './quests.js';

export const SECOND_LV = 200, SECOND_UP = 1.2, SECOND_UP_TWO = 1.1, SECOND_DMG = 0.9, SECOND_REVIVES = 2, SECOND_HP2 = 0.6;
// the sub-legendary and the mythical Pokémon, as the main games sort them (the rest of the story's bosses here are the
// legendary ones proper: Mewtwo, Ho-Oh, Kyogre / Groudon, Rayquaza, Dialga, Palkia, Giratina, Reshiram, Zekrom, Kyurem)
const SUB = new Set([144, 145, 146, 243, 244, 245, 377, 378, 379, 380, 381, 480, 481, 482, 485, 486, 488, 638, 639, 640, 641, 642, 645]);
const MYTH = new Set([151, 251, 385, 386, 489, 490, 491, 492, 493, 494, 647, 648, 649]);
export const lesser = (sp) => SUB.has(sp) || MYTH.has(sp);
export const SECOND_MOTTO = () => tr('역사를 잊은 민족에게 미래는 없다', 'A people that forgets its history has no future');

// id; the dungeon whose era gives the year and whose floor gives the ground; the foes as [dungeon, species] (species
// null: that dungeon's own boss, whoever this journey's side met there); what is told, {n} standing for their names
const Q = (id, at, foes, ko, en, tipKo, tipEn, o = {}) => ({ id, at, foes, ko, en, tipKo, tipEn, ...o });
export const SECOND = [
  Q('k676', 'maeso', [['maeso', 145], ['wihwa', 144]],
    '676년, 매소성. 당나라 군대를 몰아낸 승리의 기록이 희미해지고 있다. 빛깔이 다른 {n}이(가) 번개와 눈보라로 그 기록을 덮으려 한다!',
    '676, Maeso Fortress. The record of the victory that drove the Tang army out is fading. {n}, in colours not their own, would bury it under lightning and snow!',
    '바위 기술은 둘 다에게 잘 들어!', 'Rock moves hit them both hard!'),
  Q('k1019', 'gwiju', [['inwang', 243], ['gwiju', 244]],
    '1019년, 귀주 벌판. 온 나라가 지켜 낸 큰 승리가 없던 일이 되려 한다. 빛깔이 다른 {n}이(가) 들판을 가로막았다!',
    '1019, the plain of Gwiju. The great victory a whole country won is about to become something that never was. {n}, in colours not their own, bar the field!',
    '땅 기술은 둘 다에게 잘 들어!', 'Ground moves hit them both hard!'),
  Q('k1232', 'hwangnyong', [['hwangnyong', 146], ['icetemple', 245]],
    '1232년, 황룡사. 불타 버린 절의 기억마저 지워지려 한다. 빛깔이 다른 {n}이(가) 불길과 북풍으로 길을 막았다!',
    '1232, Hwangnyongsa. Even the memory of the temple that burned is being wiped away. {n}, in colours not their own, block the way with fire and the north wind!',
    '전기 기술은 둘 다에게 잘 들어!', 'Electric moves hit them both hard!'),
  Q('k1443', 'library', [['library', 250]],
    '1443년, 집현전 서고. 새로 만든 스물여덟 글자가 책에서 사라지고 있다. 빛깔이 다른 {n}이(가) 서고 위를 맴돈다!',
    '1443, the library of the Hall of Worthies. The twenty-eight new letters are vanishing from the books. {n}, in a colour not its own, circles above the shelves!',
    '바위 기술이 아주 잘 들어! 성스러운불꽃이 남긴 불길은 밟지 말자.', 'Rock moves hit it very hard! Do not step on the flames Sacred Fire leaves.'),
  Q('k1636', 'songpa', [['songpa', 482], ['songpa', 480]],
    '1636년, 얼어붙은 송파 나루. 그 겨울의 아픔을 없던 일로 만들려는 힘이 호수의 수호신들을 물들였다. 빛깔이 다른 {n}이(가) 나타났다!',
    '1636, the frozen Songpa ferry. A power that would make that winter\'s pain never have been has coloured the guardians of the lakes. {n}, in colours not their own, appear!',
    '둘이 쓰러지면 엠라이트가 이어서 올 거야. 악이나 고스트 기술을 노리자!', 'When the two fall, Mesprit will come next. Go for Dark or Ghost moves!', { next: ['songpa', 481] }),
  Q('k1905', 'jungmyeong', [['jungmyeong', 150]],
    '1905년, 경운궁 중명전. 억지로 맺은 조약이 스스로 바란 약속으로 고쳐 쓰이고 있다. 빛깔이 다른 {n}이(가) 눈을 떴다!',
    '1905, Jungmyeongjeon Hall. A treaty forced on a country is being rewritten as a promise it wished for. {n}, in a colour not its own, opens its eyes!',
    '각성하면 자기재생을 두 번 써. 끝까지 방심하지 말자!', 'Awakened, it uses Recover twice. Stay sharp to the very end!'),
  Q('k1919', 'alley', [['alley', 483]],
    '1919년, 경성. 거리를 메운 만세 소리가 기록에서 지워지고 있다. 빛깔이 다른 {n}이(가) 그날의 시간을 멈추려 한다!',
    '1919, Gyeongseong. The cries of "Manse" that filled the streets are being struck from the record. {n}, in a colour not its own, would stop the time of that day!',
    '시간의 포효가 오기 전에 HP를 넉넉히 채워 두자!', 'Keep your HP topped up before the Roar of Time!'),
  Q('k1940', 'distortion', [['distortion', 487]],
    '1940년, 반전세계. 빼앗긴 이름과 말이 처음부터 없었던 것으로 뒤집히고 있다. 빛깔이 다른 {n}이(가) 그림자에서 솟아올랐다!',
    '1940, the Distortion World. The names and the language that were taken are being turned into things that never were. {n}, in a colour not its own, rises from the shadows!',
    '여러 가지 기술이 번갈아 날아와. 바닥의 붉은 칸을 잘 보자!', 'Its attacks keep changing. Watch the red tiles on the floor!'),
  Q('k1945a', 'yalta45', [['yalta45', 379], ['yalta45', 377]],
    '1945년 2월. 먼 회담장에서 정해지는 앞날에 이 땅의 목소리는 처음부터 없었던 것으로 적히려 한다. 빛깔이 다른 {n}이(가) 일어섰다!',
    'February 1945. In a future being settled at a table far away, this land\'s voice is about to be written down as never having been. {n}, in colours not their own, rise!',
    '둘 다 다시 일어나면 같은 턴에 기술을 준비해. 이어서 레지아이스도 올 거야!', 'Once both have risen again they charge their blasts in the same turn. And Regice will come after them!'),
  Q('k1945b', 'snowtemple', [['snowtemple', 486]],
    '1945년 7월, 선단신전. 다시 확인된 독립의 약속이 문서에서 빠지려 한다. 빛깔이 다른 {n}이(가) 눈을 떴다!',
    'July 1945, Snowpoint Temple. The promise of independence, made again, is about to drop out of the document. {n}, in a colour not its own, opens its eyes!',
    '처음 공격을 받고 나서 몇 턴만 느려! 두 번 다시 일어설 거야.', 'It is slow only for a few turns after the first hit it takes! It will rise twice.'),
  Q('k1945c', 'rift', [['rift', 484]],
    '1945년 8월 15일. 광복의 날이 달력에서 사라지려 한다. 빛깔이 다른 {n}이(가) 그날로 가는 길을 끊고 있다!',
    'August 15, 1945. The day of liberation is about to vanish from the calendar. {n}, in a colour not its own, is cutting the road to that day!',
    '공간절단이 싸움터를 좁히다가 절반을 잘라 내! 보랏빛 절반에서 바로 나오자. 들어가면 쓰러져!', 'Spacial Rend closes the arena in, then cuts half of it away! Get out of the violet half at once. Step in there and you faint!'),
  Q('k1950', 'seoul1950', [['seoul1950', null]],
    '1950년, 서울. 전쟁이 남긴 아픔이 없었던 일로 덮이려 한다. 빛깔이 다른 {n}이(가) 폐허를 뒤흔든다!',
    '1950, Seoul. The pain the war left is about to be covered over as something that never happened. {n}, in a colour not its own, shakes the ruins!',
    '쓰러뜨리면 원시의 모습으로 다시 일어설 거야!', 'Knocked out, it will rise again in its primal shape!'),
  Q('k1979', 'night1212', [['night1212', 491]],
    '1979년 12월 12일 밤, 서울. 그 밤에 있었던 일이 기록에서 지워지려 한다. 빛깔이 다른 {n}이(가) 도시를 악몽으로 덮는다!',
    'The night of December 12, 1979, Seoul. What happened that night is about to be struck from the record. {n}, in a colour not its own, covers the city in nightmares!',
    '잠들면 위험해! 검은 구멍을 피하자.', 'Falling asleep is dangerous! Keep off the black holes.'),
  Q('k1988', 'skypillar', [['skypillar', 384]],
    '1988년, 하늘기둥. 온 나라가 함께 치러 낸 축제의 기억이 흐려지고 있다. 빛깔이 다른 {n}이(가) 하늘을 가른다!',
    '1988, the Sky Pillar. The memory of the festival a whole country held together is growing dim. {n}, in a colour not its own, splits the sky!',
    '레쿠쟈가 쓰러지면 테오키스가 이어서 내려와!', 'When Rayquaza falls, Deoxys comes down next!'),
  Q('k1997', 'origin', [['origin', 493]],
    '1997년, 시작의 방. 금을 모아 나라를 다시 일으킨 사람들의 이야기가 지워지려 한다. 빛깔이 다른 {n}이(가) 기다리고 있다!',
    '1997, the Hall of Origin. The story of the people who gave their gold to raise the country again is about to be wiped away. {n}, in a colour not its own, is waiting!',
    '한국의 역사는 여기까지야. 지금까지 익힌 걸 모두 쏟아붓자!', 'This is the last of Korea\'s history. Give it everything we\'ve learned!'),
  Q('w1860', 'yuanming', [['yuanming', 492], ['channel', 647]],
    '1860년, 불타는 원명원. 빼앗긴 것들의 목록이 백지가 되어 간다. 빛깔이 다른 {n}이(가) 폐허 위에 섰다!',
    '1860, the burning Yuanmingyuan. The list of what was taken is turning into a blank page. {n}, in colours not their own, stand on the ruins!',
    '비행 기술은 둘 다에게 잘 들어!', 'Flying moves hit them both hard!'),
  Q('w1904', 'hill203', [['tractor', 639], ['prokhorovka', 649]],
    '1904년, 203고지. 남의 땅에서 벌어진 전쟁의 값을 누가 치렀는지가 지워지고 있다. 빛깔이 다른 {n}이(가) 고지를 지킨다!',
    '1904, Hill 203. Who paid the price of a war fought on someone else\'s land is being wiped away. {n}, in colours not their own, hold the hill!',
    '게노세크트는 불꽃에 아주 약하고, 테라키온은 물 · 풀 · 격투 · 땅에 약해!', 'Genesect is very weak to Fire; Terrakion to Water, Grass, Fighting and Ground!'),
  Q('w1916a', 'douaumont', [['douaumont', 638], ['ussuri', 640]],
    '1916년, 두오몽 요새. 참호에서 스러진 이름들이 숫자로만 남으려 한다. 빛깔이 다른 {n}이(가) 요새를 막아섰다!',
    '1916, Fort Douaumont. The names that fell in the trenches are about to be left as nothing but numbers. {n}, in colours not their own, bar the fort!',
    '불꽃 기술은 둘 다에게 잘 들어!', 'Fire moves hit them both hard!'),
  Q('w1916b', 'northsea', [['northsea', 641], ['tsushima', 642]],
    '1916년, 북해. 안개 속에 가라앉은 배들의 기록이 흩어지고 있다. 빛깔이 다른 {n}이(가) 폭풍을 몰고 왔다!',
    '1916, the North Sea. The records of the ships that went down in the fog are scattering. {n}, in colours not their own, bring the storm!',
    '얼음과 바위 기술은 둘 다에게 잘 들어! 다시 일어나면 영물폼이 돼.', 'Ice and Rock moves hit them both hard! Risen again, they take their Therian Forme.'),
  Q('w1919', 'mirrors', [['philharmonia', 648], ['vruins', 494]],
    '1919년, 거울의 방. 강화 회의에서 외면당한 목소리들이 회의록에서 빠지고 있다. 빛깔이 다른 {n}이(가) 나타났다!',
    '1919, the Hall of Mirrors. The voices the peace conference turned away from are dropping out of its minutes. {n}, in colours not their own, appear!',
    '악 기술은 둘 다에게 잘 들어!', 'Dark moves hit them both hard!'),
  Q('w1941', 'mud', [['mud', 645], ['pungdo', 490]],
    '1941년, 모스크바 앞의 진흙길. 얼어붙은 길 위에서 버틴 사람들의 겨울이 지워지려 한다. 빛깔이 다른 {n}이(가) 길을 막았다!',
    '1941, the mud roads before Moscow. The winter of the people who held out on the frozen road is about to be wiped away. {n}, in colours not their own, block the road!',
    '얼음 기술은 랜드로스에게, 풀과 전기 기술은 마나피에게 잘 들어!', 'Ice moves for Landorus; Grass and Electric moves for Manaphy!'),
  Q('w1944', 'storm', [['blitz', 643], ['storm', 644]],
    '1944년, 해협 위의 폭풍. 진실도 이상도 처음부터 없었다고 고쳐 쓰려는 힘이 두 용을 물들였다. 빛깔이 다른 {n}이(가) 함께 내려온다!',
    '1944, the storm over the Channel. A power that would rewrite truth and ideals as never having been has coloured the two dragons. {n}, in colours not their own, come down together!',
    '둘 다 다시 일어나면 같은 턴에 기술을 준비해. 붉은 칸 사이의 빈자리로 피하자! 드래곤 기술은 둘 다에게 잘 들어.', 'Once both have risen again they charge their blasts in the same turn. Get to the gaps between the red tiles! Dragon moves hit them both hard.', { up: SECOND_UP_TWO, duo: true }),
  Q('w1945', 'kyurem45', [['kyurem45', 646]],
    '1945년 8월, 얼어붙은 도시. 전쟁이 남긴 모든 기억을 얼려서 지우려는 빛깔이 다른 {n}이(가) 마지막으로 기다린다!',
    'August 1945, the frozen city. {n}, in a colour not its own, would freeze every memory the war left and wipe it away. It is the last one waiting!',
    '얼다세계가 오면 모두 얼어붙어! HP를 넉넉히 채워 두자. 이것이 마지막 역사야!', 'When Glaciate comes, everyone freezes! Keep your HP topped up. This is the last piece of history!'),
];

// ---------------------------------------------------------------- where the story's own bosses are
const steps = (e) => [].concat(e.main || [], e.mainS || [], e.mainN || []);
const has = (e, d) => { try { return !!e.dungeons[d]; } catch (x) { return false; } };
function host(d) {
  let i = ERAS.findIndex((e) => steps(e).some((s) => s.d === d) && has(e, d));
  if (i < 0) i = ERAS.findIndex((e) => has(e, d)); // (a lair no quest leads to: Suicune's)
  return { i, def: ERAS[i].dungeons[d] };
}
const bossIn = (def, sp) => [def.boss, def.mid, ...(def.stages || []).flatMap((st) => [].concat(st.bosses || st.boss || []))].filter(Boolean).find((b) => sp == null || b.sp === sp);
// a second form for one the story gave none: three fifths of its HP, harder blows, its blast a turn sooner
function again(b) {
  const t = [].concat(b.tele || [])[0], name = DEX.species[b.sp].name;
  return { hp: 0.6, atk: 1.15, aura: '#ff8ad8',
    msg: tr(`뒤틀린 역사의 힘이 ${name}을(를) 다시 일으켜 세웠다!`, `The power of twisted history raises ${name} once more!`),
    tele: t && { ...t, at: undefined, msg: undefined, line: undefined, every: Math.max(2, (t.every || 3) - 1), dmg: (t.dmg || 0.34) * 1.15, stagger: 1, first: 2 } };
}
// the story's boss as the second ending has it (and whoever comes down after it)
// a sub-legend's or mythical's second form starts at 60% of the first's HP whatever the story gave it (some rose at
// full HP, the Therian Formes above it: a form's `buff` raises HP too, so it is divided out); a third form keeps the
// HP it had, its share of the second's scaled back up
function eased(revs) {
  const [r, r3, ...rest] = revs, was = (r.hp ?? 2 / 3) * (r.buff || 1), hp = SECOND_HP2 / (r.buff || 1);
  return [{ ...r, hp }, ...(r3 ? [{ ...r3, hp: (r3.hp ?? 2 / 3) * was / SECOND_HP2 }] : []), ...rest];
}
function twisted(b, up, o = {}) {
  let revive = b.revive || again(b);
  if (lesser(b.sp)) revive = eased([].concat(revive));
  // Reshiram and Zekrom: two forms, and in the second their telegraphed blasts are charged in the same round, each
  // leaving a way out of the other's (dungeon.js duo); the third form of nothing but ultimates is the story's own
  if (o.duo) revive = [{ ...[].concat(b.revive)[0], together: true }];
  return { ...b, lvFix: SECOND_LV, buff: (b.buff || 1) * up, shiny: true, noWander: true, retry: true, wander: false, once: false, noJoin: lesser(b.sp), // (1.48: only the legends proper ask to join)
    say: [], after: [], afterAlone: undefined, join: undefined, revive,
    next: b.next ? twisted({ ...b.next, always: true }, up) : o.next ? twisted({ ...o.next, always: true }, up) : undefined };
}
// (1.48: a lair of the story may change who waits in it with what has joined -- the Sky Pillar is Deoxys's alone once
// Rayquaza has joined and Deoxys has not -- and a journey in that state could not find 1988's Rayquaza: its quest
// list, that quest and the second ending's credits threw. The lairs are read as they first stood: with the story's
// marks of who has joined set aside.)
function unmet(fn) {
  const f = S.flags;
  S.flags = Object.fromEntries(Object.entries(f).filter(([k]) => !k.startsWith('got_')));
  try { return fn(); } finally { S.flags = f; }
}
export function secondFoes(q) {
  return unmet(() => {
    const up = q.up || SECOND_UP, next = q.next && bossIn(host(q.next[0]).def, q.next[1]);
    return q.foes.map(([d, sp]) => twisted(bossIn(host(d).def, sp), up, { duo: q.duo, next }));
  });
}
export const secondYear = (q) => ERAS[host(q.at).i].year;
const names = (bs) => bs.map((b) => DEX.species[b.sp].name).join(tr(' · ', ' and '));
// the fight as a place of its own: one floor, the story's ground, nobody but the legends
export function secondDef(q) {
  const { def: h } = host(q.at), bosses = secondFoes(q), year = secondYear(q), n = names(bosses);
  return { name: tr(`${year}년 · 뒤틀린 역사`, `${year} · History Twisted`), tiles: h.tiles, tint: h.tint, floors: 1, lv: [SECOND_LV, SECOND_LV], mons: [], bgm: h.bgm, revives: Math.max(SECOND_REVIVES, h.revives || 0), foeDmg: SECOND_DMG,
    second: 'e2_' + q.id,
    stages: [{ bosses, say: [
      { who: 'narr', text: tr(q.ko.replace('{n}', n), q.en.replace('{n}', n)) },
      { who: 'partner', text: tr(q.tipKo, q.tipEn) }] }] };
}

// ---------------------------------------------------------------- where the journey stands
// open once this journey has seen its ending (1.44 on: its line in the Hall of Fame; 1.46 on: flags.sawEnding)
export const secondOpen = (o = S) => endingOpen(o) && !!(o.flags?.sawEnding || o.flags?.hof);
export const secondLeft = (o = S) => SECOND.filter((q) => !o.flags?.['e2_' + q.id]);
export const secondDone = (o = S) => secondOpen(o) && !secondLeft(o).length;
const atAnEnd = () => eraComplete() && (S.era === KOREA_LAST || S.era === ERAS.length - 1);
// the goal on show at either end of the journey (quests.js trackerText): null while the second ending is not this journey's business
export function secondTracker() {
  if (!secondOpen() || !atAnEnd() || S.flags.sawEnding2) return null;
  const left = secondLeft(), N = SECOND.length;
  if (!left.length) return tr(`${SECOND_MOTTO()} · 올바른 역사를 모두 되찾았다! 2차 엔딩으로 ▶ 여기를 누르거나 시간의 문 · 세계 지도에서`, `${SECOND_MOTTO()} · All of history set right! On to the second ending ▶ press here, or at the Time Gate or on the world map`);
  return tr(`${SECOND_MOTTO()} · 과거로 돌아가 올바른 역사를 되찾자 (${N - left.length}/${N} · 다음 ${secondYear(left[0])}년) ▶ 여기를 누르거나 시간의 문 · 세계 지도에서 출발`,
    `${SECOND_MOTTO()} · Go back and set history right (${N - left.length}/${N} · next: ${secondYear(left[0])}) ▶ press here, or set out from the Time Gate or the world map`);
}
// the quests as a list (the quest menu)
export function secondList() {
  if (!secondOpen()) return [];
  const next = secondLeft()[0]; // the next year's row sets out when picked (1.47)
  return SECOND.map((q) => ({ label: tr(`[2차] ${secondYear(q)}년 · ${names(secondFoes(q))}`, `[2nd] ${secondYear(q)} · ${names(secondFoes(q))}`),
    right: S.flags['e2_' + q.id] ? tr('되찾음', 'Set right') : q === next && canGo() ? tr(`▶ 출발 · Lv.${SECOND_LV}`, `▶ Set out · Lv.${SECOND_LV}`) : tr(`Lv.${SECOND_LV}`, `Lv.${SECOND_LV}`), fn: q === next && canGo() ? () => secondGo() : undefined }));
}
// without walking to the gate (1.47): the next year asked about, or the second ending once every year is won; false
// where the second ending is not this journey's business (or is over), and inside a dungeon (the quest menu opens there too)
const canGo = () => secondOpen() && atAnEnd() && G.scene?.dId === undefined;
export function secondGo() {
  if (!canGo()) return false;
  if (secondLeft().length) { ask(); return true; }
  if (S.flags.sawEnding2) return false;
  say([{ who: CELEBI, name: tr('세레비', 'Celebi'), text: tr('올바른 역사를 모두 되찾았어! 2차 엔딩으로 갈까?', 'All of history is set right! Shall we go on to the second ending?'),
    choices: tr(['2차 엔딩으로', '아직'], ['To the second ending', 'Not yet']), onChoice: (i) => { if (i === 0) G.goEnding2(); } }]);
  return true;
}
// its place on the world map of either end, a little off the town's (scenes.js WorldMap): null when there is nothing to go to
export function secondNode(town) {
  if (!secondOpen() || !atAnEnd() || !town) return null;
  const left = secondLeft();
  if (!left.length && S.flags.sawEnding2) return null;
  const N = SECOND.length, n = left.length ? names(secondFoes(left[0])) : '';
  return { id: 'second', second: true, lon: town.lon + 0.55, lat: town.lat + 0.45,
    name: left.length ? tr(`뒤틀린 역사 · ${secondYear(left[0])}년`, `History Twisted · ${secondYear(left[0])}`) : tr('2차 엔딩', 'The second ending'),
    info: left.length ? [tr(`빛깔이 다른 ${n}`, `${n}, in another colour`), tr(`Lv.${SECOND_LV} · 전설의 포켓몬만`, `Lv. ${SECOND_LV} · legendary Pokémon only`), tr(`되찾은 역사 ${N - left.length}/${N}`, `History set right: ${N - left.length}/${N}`)]
      : [tr('올바른 역사를 모두 되찾았다!', 'All of history is set right!'), tr('2차 엔딩을 볼 수 있다', 'The second ending awaits')] };
}
// Celebi at the gate: the next year to go back to, asked once more before the team goes
function ask() {
  const q = secondLeft()[0], def = secondDef(q), year = secondYear(q), n = names(def.stages[0].bosses), who = { who: CELEBI, name: tr('세레비', 'Celebi') };
  const intro = S.flags.e2Told ? [] : [
    { ...who, text: tr('큰일이야! 우리가 지나온 시간이 흔들리고 있어. 누군가 과거를 고쳐 쓰고 있어!', 'Something is terribly wrong! The time we travelled through is shaking. Someone is rewriting the past!') },
    { ...who, text: tr('우리가 만났던 전설의 포켓몬들이 다른 빛깔로 물들어서, 그 시대의 기억을 하나씩 지우고 있어. 역사를 잊은 민족에게 미래는 없어!', 'The legendary Pokémon we met have turned another colour, and they are wiping out the memory of their eras one by one. A people that forgets its history has no future!') },
    { ...who, text: tr(`과거로 돌아가서 올바른 역사를 되찾자. 뒤틀린 전설들은 모두 Lv.${SECOND_LV}에, 전보다 훨씬 강해. 다른 포켓몬은 나오지 않으니까, 전설하고만 싸우면 돼. 전설의 포켓몬은 이기면 그 빛깔 그대로 동료가 되어 줄 거야! (준전설과 환상의 포켓몬은 따라오지 않아.)`, `Let us go back into the past and set history right. Every twisted legend is Lv. ${SECOND_LV} and far stronger than before. No other Pokémon will be there: only the legends. A legendary Pokémon we beat will join us in that colour! (The sub-legendary and mythical ones will not.)`) }];
  S.flags.e2Told = true;
  say([...intro, { ...who, text: tr(`${year}년으로 돌아갈까? 빛깔이 다른 ${n} (Lv.${SECOND_LV})이(가) 기다리고 있어. (${SECOND.length - secondLeft().length + 1}/${SECOND.length})`, `Shall we go back to ${year}? ${n} (Lv. ${SECOND_LV}), in another colour, ${def.stages[0].bosses.length > 1 ? 'are' : 'is'} waiting. (${SECOND.length - secondLeft().length + 1}/${SECOND.length})`),
    choices: tr(['돌아간다', '아직'], ['Go back', 'Not yet']), onChoice: (i) => { if (i === 0) fadeTo(() => G.goDungeon('e2_' + q.id, def)); } }]);
}
// the second ending's credits (scenes.js Ending): the years set right, one a line
export function secondCredits() {
  return [tr('— 2차 엔딩 · 되찾은 역사 —', '— The Second Ending: History Regained —'), '', SECOND_MOTTO(), '',
    ...tr(['빛깔이 바뀐 전설들이 지우려던 시간을', '한 해씩 되돌아가 바로잡았다'], ['The time the legends of another colour would have wiped away', 'was set right, one year after another']), '',
    ...SECOND.map((q) => `${secondYear(q)}   ${names(secondFoes(q))}`), '', '', tr('함께한 포켓몬', 'Your team'),
    ...S.party.map((m) => `${m.name} Lv.${m.lv}${m.shiny ? ' ★' : ''}`), ...(S.roster.length ? [tr(`그리고 동료 ${S.roster.length}마리`, `and ${S.roster.length} more companions`)] : []), '', '',
    tr('기억하는 한, 역사는 지워지지 않는다', 'As long as it is remembered, history cannot be wiped away'), '', '', tr('플레이해 주셔서 감사합니다!', 'Thank you for playing!')];
}
// the gate's own part (Town.gateTalk, at either end with the ending open): its choice and a word to go with it
export function secondGate() {
  if (!secondOpen()) return null;
  const left = secondLeft(), N = SECOND.length;
  if (!left.length) return { label: tr('2차 엔딩으로', 'To the second ending'), fn: () => G.goEnding2(), text: tr(' 올바른 역사를 모두 되찾았어! 2차 엔딩으로 갈 수도 있어.', ' All of history is set right! We can go on to the second ending, too.') };
  return { label: tr(`과거로 돌아가기 (${secondYear(left[0])}년 · ${N - left.length}/${N})`, `Back into the past (${secondYear(left[0])} · ${N - left.length}/${N})`), fn: ask,
    text: S.flags.e2Told ? tr(` 뒤틀린 역사가 아직 ${left.length}곳 남았어. 과거로 돌아가 올바른 역사를 되찾자!`, ` ${left.length} piece(s) of history are still twisted. Let us go back and set them right!`)
      : tr(' …그런데 큰일이야! 과거가 뒤틀리고 있어. 과거로 돌아가 올바른 역사를 되찾아야 해!', ' ...But something is terribly wrong! The past is being twisted. We have to go back and set history right!') };
}
