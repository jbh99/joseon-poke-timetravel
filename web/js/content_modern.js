// Eras added after the eighteen: 1905 (the Eulsa Treaty, ending with the Hague envoys) between 1887 and 1919, and
// 1979 (October 26 and the December 12 coup) after the Korean War; since 1.43, 1988 (the Seoul Olympics: the Sky Pillar)
// and 1997 (the foreign-exchange crisis), which ends the journey with Arceus on Mt. Coronet (Cheongwansan), past
// Palkia and Dialga. Also the
// post-1945 side line shared by the last eras: Registeel in town, then Regirock, Regice and Regigigas in Snowpoint
// Temple, and the Latias / Latios choice; and the Sky Pillar (Rayquaza, then Deoxys: 1988's last quest).
// Their levels are set directly (the Joseon chapters' lift() curve is not applied to them).
import { K, T, CELEBI, SIG, SIG_AT1, SIG_AT2 } from './content_k.js';
import { S } from './game.js';
import { tr } from './i18n.js';

// the 1920 spy hunt's quest-log line: the in-era year runs on until 1930 (quests.js spy*)
export const spyLog = () => tr(`기지에 숨은 밀정을 찾자 · 지금 ${S.spy?.year || 1921}년 (1930년이 되기 전에!)`, `Find the spy hiding in the base · now ${S.spy?.year || 1921} (before 1930!)`); // legendary Pokémon never join a challenge, so their side lines stay closed

// ---------------------------------------------------------------- 1905
// HP +30% and attack +15% in 1.7 (was 2.35 / 0.9)
const MEWTWO = { sp: 150, lv: 54, lvMin: 47, lvUp: 4, hp: 3.06, atk: 1.04, cap: 0.38, bgm: 'ba_secret2', moves: [94, 396, 247, 58],
  tele: [
    { name: K('사이코키네시스', 'Psychic'), every: 3, dmg: 0.35, stagger: 1, pats: ['slash', 'target', 'bombs', 'checker'], type: 14, first: 2 },
    { at: 0.5, name: K('파동탄', 'Aura Sphere'), every: 2, dmg: 0.39, stagger: 1, pats: ['rings', 'lattice', 'far', 'target', 'random'], type: 1,
      msg: K('뮤츠의 눈이 차갑게 빛난다! 공격이 빨라진다!', 'Mewtwo\'s eyes flash cold! Its attacks speed up!'),
      line: [{ who: 150, name: K('뮤츠', 'Mewtwo'), text: K('억지로 맺은 약속에 무슨 힘이 있지? 힘이 있는 자가 이기는 것이 이 세상이다!', 'What power does a promise forced on others have? In this world the strong win!') }] },
  ],
  // second page: Mewtwo rises again, its held-back power let loose (no sprite exists for a Mega form: aura + name).
  // 1.44: Psystrike is this page's own, and no blast any more: it flies at the one farthest away and cannot be dodged
  // (dungeon.js sigStart 'chase'), four times down its bar. 1.46 (the user's numbers): it uses Recover twice, with two
  // fifths of its HP gone for two fifths of its full HP, and on the point of falling, at 3%, up to 30% (bossPhase
  // healMax / healTo; phaseFloor holds it at each mark). 1.44 had one, below half, for 30% of the HP it had lost
  revive: { hp: 0.5, atk: 1.2, cap: 0.4, form: K('각성', 'Awakened'), aura: '#b46cff',
    msg: K('뮤츠가 쓰러지지 않는다! 억눌려 있던 힘이 한꺼번에 터져 나왔다!', 'Mewtwo will not fall! All the power it held back bursts out at once!'),
    line: [{ who: 150, name: K('뮤츠', 'Mewtwo'), text: K('…좋다. 이것이 내 진짜 힘이다. 그래도 너희의 뜻이 꺾이지 않는지 보겠다!', '...Very well. This is my true strength. Let us see whether your will still holds!') }],
    tele: [
      { name: K('사이코쇼크', 'Psyshock'), every: 2, dmg: 0.42, stagger: 1, pats: ['star|ring', 'checker|blocks', 'quad', 'target|outer', 'rows|cone'], type: 14, first: 2 },
      { at: 0.6, name: K('미래예지', 'Future Sight'), every: 2, dmg: 0.46, stagger: 1, pats: ['random|ring', 'quad|target', 'checker|pinwheel', 'stripes|near'], type: 14, summon: 1, summonSp: [64, 97], healMax: 0.4,
        line: [{ who: 150, name: K('뮤츠', 'Mewtwo'), text: K('…아직이다. 나는 쓰러지려고 만들어진 것이 아니다. 이 몸은 몇 번이고 다시 일어선다!', '...Not yet. I was not made to fall. This body rises again, as many times as it must!') }],
        msg: K('각성한 뮤츠가 온 궁궐의 시간을 비튼다! 공격이 더욱 거세진다!', 'Awakened Mewtwo bends the very time of the palace! Its attacks grow fiercer still!') },
      { at: 0.03, name: K('미래예지', 'Future Sight'), every: 2, dmg: 0.46, stagger: 1, pats: ['random|ring', 'quad|target', 'checker|pinwheel', 'stripes|near'], type: 14, healTo: 0.3,
        line: [{ who: 150, name: K('뮤츠', 'Mewtwo'), text: K('…아직… 끝나지 않았다. 남은 힘을 모두 끌어모은다!', '...Not... over yet. I gather every last bit of strength I have!') }],
        msg: K('쓰러지기 직전의 뮤츠가 마지막 힘을 끌어모은다!', 'On the point of falling, Mewtwo gathers the last of its strength!') },
    ],
    sig: { use: [{ kind: 'chase', name: K('사이코브레이크', 'Psystrike'), type: 14, dmg: 0.24 }], at: [0.85, 0.65, 0.4, 0.2] } },
  say: [
    { who: 'narr', text: K('1905년 11월 17일 밤. 총칼을 든 군인들이 둘러싼 중명전 깊은 곳에서, 보이지 않는 힘이 벽을 뒤흔들고 있었다.', 'The night of November 17, 1905. Deep inside Jungmyeongjeon, ringed by soldiers with bayonets, an unseen force was shaking the walls.') },
    { who: 150, name: K('뮤츠', 'Mewtwo'), text: K('…힘으로 남의 뜻을 꺾는 것들. 나를 만든 인간들도 그랬다. 너희도 다르지 않겠지.', '...Those who break others\' will by force. The humans who made me were the same. You will be no different.') },
    { who: 'partner', text: K('아니야! 우리는 빼앗으러 온 게 아니라 지키러 왔어!', 'No! We didn\'t come to take anything. We came to protect!') },
    { who: CELEBI, name: K('세레비', 'Celebi'), text: K('사람의 손으로 만들어진 포켓몬, 뮤츠야! 억지로 꺾이는 마음에 분노해서 날뛰고 있어. 붉은 칸을 피해!', 'It\'s Mewtwo, a Pokémon made by human hands! It is raging at wills being broken by force. Dodge the red tiles!') }],
  after: [{ who: 150, name: K('뮤츠', 'Mewtwo'), text: K('…억지로 맺은 약속은 약속이 아니다. 너희 같은 자들이 있는 한, 이 나라의 뜻은 꺾이지 않겠지.', '...A promise forced on someone is no promise. As long as there are people like you, this land\'s will won\'t be broken.') }],
  join: K('뮤츠가 조용히 내려앉았다. 너희의 뜻을 끝까지 지켜보고 싶어 한다!', 'Mewtwo quietly comes down. It wants to watch your will to the very end!') };

export const ERA_1905 = {
  year: 1905, years: '1905 – 1907', title: K('을사늑약', 'The Eulsa Treaty'), sub: K('빼앗긴 외교권, 헤이그로 간 특사', 'A stolen sovereignty, envoys to The Hague'),
  card: { set: T.autumn, mons: [150, 475, 178, 64] }, artProps: ['palace'], inn: 440, shop: 53,
  town: {
    name: K('한성 (1905)', 'Hanseong (1905)'), bgm: 'dp_city05', bgmN: 'dp_city05', biome: 'spring', landmark: 'palace', pearl: 'C05', // Hearthome: the old capital round its palace
    houses: ['hanok', 'western', 'hanok', 'hanok', 'western', 'choga', 'hanok', 'western'], props: ['persimmon', 'maple', 'lamp', 'pole', 'rickshaw', 'jars', 'lantern'],
  },
  world: 'road_f',
  intro: [
    K('1904년, 러시아와 일본이 한반도와 만주를 두고 전쟁을 벌였다(러일 전쟁).', 'In 1904 Russia and Japan went to war over Korea and Manchuria (the Russo-Japanese War).'),
    K('전쟁에서 이긴 일본은 1905년 11월, 경운궁 중명전을 군대로 에워싸고 대한제국에 조약을 강요했다.', 'Having won, Japan surrounded Jungmyeongjeon in Gyeongun Palace with troops in November 1905 and forced a treaty on the Korean Empire.'),
    K('고종 황제는 끝내 서명하지 않았지만 조약은 억지로 맺어졌고, 외교권을 빼앗겼다. 사람들은 이를 "을사늑약"이라 부른다.', 'Emperor Gojong never signed, yet the treaty was forced through and the right to diplomacy was taken. People call it the "Eulsa Treaty", a treaty made by force.'),
  ],
  nodes: [
    { id: 'town', name: K('한성', 'Hanseong'), lon: 126.98, lat: 37.57 },
    { id: 'jungmyeong', name: K('경운궁 중명전', 'Jungmyeongjeon Hall'), lon: 127.34, lat: 37.88, d: 'jungmyeong' },
    { id: 'jeongdong', name: K('정동 골목', 'Jeongdong Lanes'), lon: 126.62, lat: 37.3, d: 'jeongdong' },
    { mark: true, name: K('시일야방성대곡', '"Today we wail"'), lon: 127.4, lat: 37.1, text: K('1905년 11월 20일, 장지연은 황성신문에 "이날을 목 놓아 통곡하노라"라는 글을 실었다.', 'On November 20, 1905, Jang Ji-yeon published "Today we wail aloud" in the Hwangseong Sinmun.') },
    { mark: true, name: K('→ 헤이그', '→ The Hague'), lon: 124.2, lat: 33.6, text: K('1907년, 고종은 네덜란드 헤이그의 만국 평화 회의에 세 특사를 몰래 보냈다.', 'In 1907 Gojong secretly sent three envoys to the Peace Conference at The Hague in the Netherlands.') },
  ],
  dungeons: {
    jungmyeong: { name: K('경운궁 중명전', 'Jungmyeongjeon Hall'), tiles: T.library, floors: 4, lv: [46, 50], mons: [92, 93, 96, 97, 198, 200, 202, 203, 281, 355, 360], bgm: 'd_ginlobby',
      tint: 'rgba(90,40,120,0.12)', boss: MEWTWO },
    jeongdong: { name: K('정동 골목', 'Jeongdong Lanes'), tiles: T.street, floors: 3, lv: [45, 49], mons: [19, 20, 52, 53, 198, 228, 431, 432, 163, 132], bgm: 'dp_road_b' },
  },
  npcs: [
    { id: 'gallade05', sp: 475, name: K('궁궐 시위대 엘레이드', 'Palace Guard Gallade'), x: 22, y: 15, say: [{ text: K('궁궐을 지키는 것이 우리 시위대의 일이오. 그런데 오늘 밤은 칼을 뽑을 수조차 없구려.', 'Guarding the palace is our duty. Yet tonight we cannot even draw our swords.') }] },
    { id: 'xatu05', sp: 178, name: K('황성신문 기자 네이티오', 'Hwangseong Reporter Xatu'), x: 10, y: 16, wander: 2, say: [{ text: K('"이날을 목 놓아 통곡하노라." 우리 신문에 실린 이 글을 읽고 다들 울고 있소.', '"Today we wail aloud." Everyone who reads this piece in our paper is weeping.') }] },
    { id: 'kadabra05', sp: 64, name: K('통역관 윤겔라', 'Interpreter Kadabra'), x: 29, y: 12, say: [{ text: K('억지로 맺은 조약이 무효라는 걸 나라 밖에 알려야 해. 2년 뒤 헤이그에서 세계 평화 회의가 열린대.', 'We must tell the world that a forced treaty is void. They say a world peace conference opens at The Hague in two years.') }] },
    { id: 'marill05', sp: 183, name: K('소년 마릴', 'Young Marill'), x: 15, y: 21, wander: 3, say: [{ text: K('시장 사람들이 가게 문을 닫고, 학생들은 학교에 안 갔대. 조약을 물리라고!', 'The market people shut their shops and the students skipped school. To make them take the treaty back!') }] },
  ],
  main: [
    { do: 'talk', npc: 'gallade05', log: K('궁궐 시위대 엘레이드와 이야기하자', 'Talk to Palace Guard Gallade'), say: [
      { who: 475, name: K('궁궐 시위대 엘레이드', 'Palace Guard Gallade'), text: K('중명전에 일본군이 들어와 대신들을 몰아붙이고 있소. 폐하께서는 끝까지 서명을 거부하고 계시오.', 'Japanese troops are inside Jungmyeongjeon, pressing the ministers hard. His Majesty refuses to sign to the last.') },
      { who: 475, name: K('궁궐 시위대 엘레이드', 'Palace Guard Gallade'), text: K('그런데 중명전 깊은 곳에서 이상한 힘이 날뛰어 아무도 다가가지 못한다오. 그 힘을 가라앉혀 주시오.', 'But a strange force is raging deep in the hall, and no one can get near. Please calm it.') }] },
    { do: 'dungeon', d: 'jungmyeong', log: K('중명전 가장 깊은 곳의 보이지 않는 힘을 찾자', 'Find the unseen force in the depths of Jungmyeongjeon') },
    { do: 'talk', npc: 'gallade05', log: K('엘레이드에게 돌아가자', 'Return to Gallade'), say: [
      { who: 475, name: K('궁궐 시위대 엘레이드', 'Palace Guard Gallade'), text: K('폐하의 옥새는 끝내 찍히지 않았소. 그러니 이 조약은 무효요. 세상이 그 사실을 알아야 하오.', 'His Majesty\'s seal was never put to it. So this treaty is void, and the world must know it.') }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('1907년 6월, 고종의 밀명을 받은 이준, 이상설, 이위종 세 특사가 네덜란드 헤이그의 만국 평화 회의를 찾아갔다.', 'In June 1907 three envoys on Gojong\'s secret orders, Yi Jun, Yi Sang-seol and Yi Wi-jong, reached the Peace Conference at The Hague.') },
      { who: 'narr', text: K('그러나 일본과 열강의 방해로 회의장에는 끝내 들어가지 못했다. 이위종은 각국 기자들 앞에서 을사늑약이 억지로 맺어졌다고 연설했다.', 'Japan and the great powers kept them out of the hall. Yi Wi-jong spoke instead to the world\'s press, telling how the treaty had been forced.') },
      { who: 'narr', text: K('이준은 그곳에서 끝내 숨을 거두었다. 일본은 이 일을 구실로 고종을 강제로 물러나게 했다.', 'Yi Jun died there. Japan used the affair as a pretext to force Gojong from the throne.') }] },
    { do: 'talk', npc: 'kadabra05', log: K('통역관 윤겔라에게 특사 소식을 듣자', 'Hear about the envoys from Interpreter Kadabra'), say: [
      { who: 64, name: K('통역관 윤겔라', 'Interpreter Kadabra'), text: K('회의장 문은 닫혔지만 특사들의 목소리는 세계 신문에 실렸어. 우리가 억지로 빼앗겼다는 걸 이제 모두가 알아.', 'The conference doors stayed shut, but the envoys\' voices made the world\'s papers. Now everyone knows it was taken from us by force.') }] },
  ],
  outro: [
    { who: 'narr', text: K('1907년 8월, 대한제국의 군대마저 강제로 해산되었다. 해산된 군인들은 의병이 되어 전국에서 다시 일어섰다.', 'In August 1907 even the Korean Empire\'s army was forcibly disbanded. Its soldiers joined the righteous armies and rose again across the land.') },
    { who: 'narr', text: K('나라를 지키려는 싸움은 빼앗긴 뒤에도 멈추지 않았다.', 'The fight to protect the country did not stop, even after it was taken.') },
  ],
  side: [
    { id: 'e05a', title: K('황성신문 지키기', 'Save the Hwangseong Sinmun'), kind: 'collect', item: 'hwangsung', n: 3, d: 'jeongdong', reward: { money: 1300, exp: 1200 },
      desc: K('"시일야방성대곡"이 실린 신문을 빼앗기기 전에 정동 골목에서 3부를 찾아 주세요.', 'Find 3 copies of the paper with "Today we wail" in Jeongdong before they are seized.') },
    { id: 'e05b', title: K('감시꾼 니로우 쫓기', 'Drive off the Watchers'), kind: 'defeat', sp: 198, n: 5, d: 'jeongdong', reward: { money: 1200, exp: 1100 },
      desc: K('공사관 골목을 엿보는 니로우 5마리를 쫓아내 주세요.', 'Drive off 5 Murkrow spying along the legation lanes.') },
    { id: 'e05c', title: K('정동의 아기 토게피', 'The Baby Togepi'), kind: 'rescue', sp: 175, floor: 2, d: 'jeongdong', reward: { money: 1200, items: { ginseng: 1 }, exp: 1100 },
      desc: K('정동 골목 2층에서 아기 토게피가 길을 잃었대요.', 'A baby Togepi is lost on floor 2 of the Jeongdong lanes.') },
  ],
};

// ---------------------------------------------------------------- 1979
// Darkrai belongs to this era alone (nowhere before 1979). It rises twice: the nightmare deepens (Dark Void and Shadow
// Force), then turns pitch black (all three moves, Attack +10% and Defense +20% like Arceus's last phase).
const DARKRAI_SIG = { use: [SIG.void], at: SIG_AT1 };
const DARKRAI_REVIVE = [
  { hp: 0.6, atk: 1.15, cap: 0.36, aura: '#7a3cff', form: K('악몽', 'Nightmare'),
    msg: K('다크라이가 쓰러지지 않는다! 악몽이 짙어지며 다시 일어섰다!', "Darkrai won't go down! The nightmare deepens as it rises again!"),
    tele: [
      { name: K('나이트메어', 'Bad Dreams'), every: 3, dmg: 0.4, stagger: 1, pats: ['frame', 'target', 'checker', 'bars|near', 'quad'], type: 17, first: 2 },
      { at: 0.5, name: K('나이트메어', 'Bad Dreams'), every: 2, dmg: 0.46, stagger: 1, pats: ['ring|diamond', 'target|checker', 'quad|near', 'star', 'random|scope'], type: 17,
        msg: K('악몽이 걷잡을 수 없이 번진다! 공격이 더욱 거세진다!', 'The nightmare spreads out of control! Its attacks grow fiercer still!') },
    ],
    sig: { use: [SIG.void, SIG.shadow], at: SIG_AT2 } },
  { hp: 0.45, atk: 1.1, def: 1.2, cap: 0.38, aura: '#d02050', form: K('칠흑', 'Pitch Black'),
    msg: K('다크라이가 또다시 일어선다! 칠흑 같은 어둠이 모든 것을 삼킨다!', 'Darkrai rises yet again! A pitch-black darkness swallows everything!'),
    line: [{ who: 491, name: K('다크라이', 'Darkrai'), text: K('…깨어 있으려 할수록 악몽은 깊어진다. 끝까지 버틸 수 있겠느냐.', '...The harder you try to stay awake, the deeper the nightmare. Can you hold out to the end?') }],
    tele: [{ name: K('영원한 악몽', 'Endless Nightmare'), every: 2, dmg: 0.5, stagger: 1, pats: ['ring|target', 'checker|bowtie', 'quad|near', 'star|outer', 'random|bombs', 'rows|cols'], type: 17, first: 2 }],
    sig: { use: [SIG.shadow, SIG.dark, SIG.void], at: [[0.75, 0.45, 0.2], [0.7, 0.35]] } },
];
// December 12: the town itself turns into the battlefield (a 'battle' step started by talking to the officer), where
// Darkrai fights alone, 25% stronger in HP and every stat (buff) on top of the Hanahoe side's 15% (foeBuff)
const DARKRAI_1212 = { sp: 491, lv: 70, lvMin: 63, lvUp: 4, hp: 1.35, atk: 0.8, cap: 0.32, buff: 1.25, bgm: 'ba_secret1', moves: [399, 95, 185, 98],
  tele: { name: K('나이트메어', 'Bad Dreams'), every: 3, dmg: 0.34, pats: ['rings', 'target', 'checker', 'slash', 'near'], type: 17 },
  sig: DARKRAI_SIG, revive: DARKRAI_REVIVE, // three phases: Dark Void, then Shadow Force, then Dark Pulse as well
  say: [
    { who: 'narr', text: K('12월 12일 밤. 반란군의 탱크 소리가 울리는 거리 한가운데, 어둠이 사람의 모양으로 일어섰다.', 'The night of December 12. In the middle of streets echoing with the rebels\' tanks, the darkness rose in a human-like shape.') },
    { who: 491, name: K('다크라이', 'Darkrai'), text: K('…모두가 악몽 속에 있다. 이 밤은 길고, 아침은 오지 않을 것이다.', '...Everyone is inside a nightmare. This night is long, and morning will not come.') },
    { who: 'partner', text: K('반란군이 다크라이의 악몽까지 등에 업었어! 다크라이가 평소보다 훨씬 강해. 그래도 시민들을 지키자!', 'The rebels have Darkrai\'s nightmares behind them! Darkrai is far stronger than usual. We still protect the people!') }],
  after: [{ who: 491, name: K('다크라이', 'Darkrai'), text: K('…악몽 속에서도 깨어 있으려는 자들이 있구나. 언젠가 이 긴 밤도 끝나겠지.', '...So some try to stay awake even inside the nightmare. Someday this long night too will end.') }],
  join: K('다크라이가 그림자에서 걸어 나왔다. 아침이 오는 것을 함께 보고 싶어 한다!', 'Darkrai steps out of the shadows. It wants to see the morning come with you!') };

// ---------------------------------------------------------------- the last quest: Arceus (until now the 1950 finale)
const ARCEUS_TELE = [
  { name: '심판의 뭉치', every: 2, dmg: 0.5, stagger: 1, pats: ['cone', 'lattice', 'target', 'near', 'ring'], type: 0, first: 2 },
  // (1.52, the user's word: this form is Normal from beginning to end; up to 1.51 it turned Dragon here and Dark below)
  { at: 0.66, name: '심판의 뭉치', every: 2, dmg: 0.56, stagger: 1, pats: ['blocks', 'rows', 'cols', 'checker', 'pinwheel', 'quad'], type: 0, summon: 2, summonSp: [436, 343],
    msg: K('아르세우스의 몸에서 눈부신 빛이 뿜어져 나온다! 공격이 거세진다!', 'Blinding light bursts from Arceus! Its attacks grow fiercer!'),
    line: [{ who: 493, name: '아르세우스', text: '…아직이다. 너희가 지켜 온 마음을, 끝까지 보여 다오.' }] },
  { at: 0.33, name: '창세의 빛', every: 1, dmg: 0.65, stagger: 1, pats: ['quad', 'random', 'checker|bars', 'ring|stripes', 'target|rows', 'far'], type: 0,
    msg: K('아르세우스가 창세의 빛을 모으기 시작했다! 공격이 한층 거세진다!', 'Arceus gathers the light of creation! Its attacks grow fiercer still!'),
    line: [{ who: 493, name: '아르세우스', text: '시간이 시작되기 전의 빛이다. 피할 수 있겠느냐!' }] },
];
// second page: Arceus gets back up golden (its shiny colours) with 2/3 of its HP, harder hits and double patterns, and
// from now on Judgment's orbs of light rain on random spots all over the arena (patterns with 'orbs')
const JUDGMENT = K('심판의 뭉치', 'Judgment');
// Extreme Speed (1.45, the user's wish): from its second form on Arceus is beside whoever of the team stands farthest
// in an instant and strikes at once, a blow that cannot be dodged (dungeon.js sigStart, kind 'chase': Mewtwo's Psystrike)
const XSPEED = { kind: 'chase', name: K('신속', 'Extreme Speed'), type: 0, dmg: 0.2 };
// Its plates (1.52, the user's word): it rises from each fall under one of them (plate; dungeon.js plateFor), of a type that
// no Pokémon of the team on the field is strong against, another one each time, and in these two forms nothing is super
// effective on it. The blasts of these forms name no type: they take the plate's colour.
const ARCEUS_REVIVE = { hp: 2 / 3, atk: 1.35, shiny: true, cap: 0.34, aura: '#ffd84a', plate: true,
  msg: K('아르세우스가 쓰러지지 않는다! 온몸이 황금빛으로 물들었다!', 'Arceus refuses to fall! Its whole body turns to gold!'),
  line: [{ who: 493, shiny: true, name: K('아르세우스', 'Arceus'), text: K('…좋다. 이것이 창조의 진짜 모습이다. 마지막까지 버텨 보아라!', '...Very well. This is the true face of creation. Hold out to the very end!') }],
  tele: [
    { name: K('황금 심판', 'Golden Judgment'), orbName: JUDGMENT, every: 2, dmg: 0.55, stagger: 1, pats: ['orbs', 'star|ring', 'orbs|cross', 'checker|diamond', 'quad', 'orbs|x', 'rows|frame', 'cols|near', 'target|outer'], first: 2 },
    { at: 0.5, name: K('황금 창세', 'Golden Genesis'), orbName: JUDGMENT, every: 1, dmg: 0.68, stagger: 1, pats: ['orbs|target', 'quad|target', 'random|bowtie', 'orbs|ring', 'checker|scope', 'ring|rows', 'orbs|cols', 'star|outer', 'cols|near'], summon: 2, summonSp: [436, 343],
      msg: K('황금빛 아르세우스가 창세의 힘을 끌어올렸다! 공격이 한층 거세진다!', 'Golden Arceus draws up the power of creation! Its attacks grow fiercer!'),
      line: [{ who: 493, shiny: true, name: K('아르세우스', 'Arceus'), text: K('이 빛을 견뎌 낸다면… 너희에게 이 시대의 꽃잎을 맡기겠다.', 'Endure this light... and I will entrust you with this era\'s petal.') }] },
  ],
  sig: { use: [XSPEED], at: [0.85, 0.6, 0.35] } };
// third page: Arceus rises once more with half that HP, Attack +10% and Defense +20%, under a plate of another type (and
// a rainbow aura): Judgment pours down every turn, and three times it swings Hyper Beam round a full circle, Judgment
// falling all the while (dungeon.js bossTurn); since 1.9 its Hyper Beam hits 40% harder than the move's own
const ARCEUS_REVIVE3 = { hp: 0.5, atk: 1.1, def: 1.2, shiny: true, cap: 0.36, aura: 'rainbow', bgm: 'ba_chanp', plate: true,
  msg: K('아르세우스가 또다시 일어선다! 온몸에서 무지갯빛이 뿜어져 나온다!', 'Arceus rises yet again! Rainbow light pours from its whole body!'),
  line: [{ who: 493, shiny: true, name: K('아르세우스', 'Arceus'), text: K('…이것이 마지막이다. 시간과 공간이 태어나기 전의 힘, 받아 보아라!', '...This is the last. The power from before time and space were born: take it!') }],
  tele: [
    { name: K('창세의 심판', 'Genesis Judgment'), orbName: JUDGMENT, every: 1, dmg: 0.6, stagger: 1, pats: ['orbs|cross', 'orbs|x', 'star|orbs', 'quad|target', 'slash|bombs', 'random|cols', 'orbs|rows'], first: 2 },
    { at: 0.4, name: K('무한의 심판', 'Endless Judgment'), orbName: JUDGMENT, every: 1, dmg: 0.7, stagger: 1, pats: ['orbs|star', 'orbs|quad', 'checker|cross|orbs', 'ring|x|orbs', 'target|outer|orbs'], summon: 2, summonSp: [436, 343],
      msg: K('아르세우스의 빛이 끝없이 쏟아진다! 공격이 한층 거세진다!', 'Arceus\'s light pours down without end! Its attacks grow fiercer!') },
  ],
  // (Hyper Beam at the same three marks as before, Extreme Speed between and after them: 1.45)
  sig: { use: [{ ...SIG.beam, dmg: SIG.beam.dmg * 1.4 }, XSPEED], at: [0.9, 0.75, 0.6, 0.42, 0.25, 0.12] } };
// the final boss sets its own numbers (dungeon.js bossTier): its level follows the team's like any boss's, from Lv 70 up
// to Lv 180, a long fight where dodging decides everything. A team that already has Arceus (it joined in the 1950
// finale of older versions) gets no second one.
// overpower (1.52, the user's word): in every form its attacks are super effective on whoever they hit, whatever the
// target's types (game.js moveEff), and such a hit may go a quarter over the form's cap. Extreme Speed is left out, as the
// move it picks and as the one that flies in: ordinary effect, ordinary cap.
export const ARCEUS = { sp: 493, lv: 180, lvMin: 70, lvUp: 2, lvCap: 180, hp: 8.25, atk: 0.62, cap: 0.28, final: true, bgm: 'ba_dpoke2', moves: [449, 304, 245, 414], tele: ARCEUS_TELE, revive: [ARCEUS_REVIVE, ARCEUS_REVIVE3],
  overpower: { but: [245], cap: 1.25 },
  get noJoin() { return !!S.flags.got_493; },
  say: [
    { who: 'narr', text: '눈부신 빛 속에서, 거대한 포켓몬이 천천히 고개를 들었다.' },
    { who: 493, name: '아르세우스', text: '…나는 아르세우스. 시간과 공간을 낳은 자. 꽃잎을 좇아 시대를 건너온 작은 것들이여.' },
    { who: 493, name: K('아르세우스', 'Arceus'), text: K('갈라지고 싸우고 빼앗기고 슬퍼한 시간… 살수에서 오늘까지, 이 땅의 천삼백 년을 처음으로 되돌리겠다.', 'Ages of division, war, loss and grief... From the Salsu until today, I will return this land\'s thirteen hundred years to the beginning.') },
    { who: 'partner', text: K('안 돼! 고구려에서 여기까지, 사람들은 아파도 다시 일어나 서로를 지켜 왔어! 긴 겨울 끝의 봄도 스스로 되찾았고, 어려울 때는 서로 손을 내밀었어!', 'No! From Goguryeo until now, people got hurt and still stood up and protected each other! They won back their own spring after the long winter, and reached out to one another when times were hard!') },
    { who: CELEBI, name: '세레비', text: '아르세우스의 심판은 붉게 빛나는 곳에 떨어져! 잘 보고 피한 다음, 빈틈을 노려!' }],
  after: [
    { who: 493, name: '아르세우스', text: '……보았다. 너희가 걸어온 길에 깃든 마음을. 잊지 않는 한, 그 시간은 사라지지 않겠지.' },
    { who: 493, name: K('아르세우스', 'Arceus'), text: K('이 땅의 시간은 이대로 흐르게 두겠다. 갈라진 길도 언젠가 다시 이어질 수 있으리라.', 'I will let this land\'s time flow on. Even divided roads may one day be joined again.') }],
  join: '아르세우스가 조용히 너희 곁에 내려섰다. 함께 가겠다는 듯하다…!' };

// The finale on Mt. Coronet (천관산, "the heavenly crown": Pearl's mountain, and Cheongwansan in Jangheung). Palkia and
// Dialga guard the way, both stronger than ever (addFinale); once both are beaten their light becomes the Azure Flute
// (the dungeon's prize), which, played at the Spear Pillar's altar, brings down the stairs to the Hall of Origin. The
// summit's two floors are Pearl's own (data/pearl.json); Arceus waits at the top of the stairs and wakes when the team
// comes near (wake). A guardian once beaten stays beaten (flag), so a run starts at the first stage still to clear.
// All three fight 20% stronger in HP and every stat here (Mon buff); one already in the team doesn't join twice.
const FINALE_UP = 1.2;
const finale = (b, o) => ({ ...b, buff: FINALE_UP * (b.buff || 1), ...o, get noJoin() { return !!S.flags['got_' + b.sp]; } }); // (on top of a boss's own edge: Palkia's 20%, 1.36)
const FINALE = [
  { name: K('공간의 틈', 'Rift in Space'), flag: 'origin_palkia', tiles: T.rift, tint: 'rgba(255,140,210,0.10)', boss: null },
  { name: K('시간의 틈', 'Rift of Time'), flag: 'origin_dialga', tiles: T.crystal, tint: 'rgba(110,150,255,0.12)', boss: null },
  { name: K('창기둥', 'Spear Pillar'), layout: 'D05R0114', tiles: T.temple, tint: 'rgba(200,220,255,0.10)', bgm: 'legend',
    flute: { item: 'azureflute', altar: [31, 11], stairs: [31, 10], say: [
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('계단이 하늘로 이어져 있어… 저 위 시작의 방에서 아르세우스가 기다리고 있어!', 'The stairs reach up into the sky... Arceus is waiting up there, in the Hall of Origin!') }] } },
  { name: K('시작의 방', 'Hall of Origin'), layout: 'D05R0116', tiles: T.temple, tint: 'rgba(255,226,150,0.12)', bgm: 'legend', wake: 8, boss: finale(ARCEUS) },
];
// the guardians: the story's own Palkia (1945) and Dialga (1919), content.js passing them in, with 30% more HP and
// attack again, at the team's level like Arceus, and half as quick again with their blasts and signature moves (pace)
function guardian(b, o) {
  return finale(b, { hp: b.hp * 1.3, atk: b.atk * 1.3, pace: 1.5, lv: 180, lvMin: 70, lvUp: 2, lvCap: 180, noWander: true, ...o });
}
// the last quest's Dialga: its Roar of Time takes a quarter of everyone's HP (1.26); 1919's and the Boss Tower's keep a third
const ROAR_LAST = { ...SIG.roar, cut: 0.25 };
const lastRoar = (sig) => sig && { ...sig, use: sig.use.map((u) => (u === SIG.roar ? ROAR_LAST : u)) };
export function addFinale(bossOf) {
  FINALE[0].boss = guardian(bossOf(484), {
    say: [
      { who: 'narr', text: K('천관산을 오르는 길, 공간이 일그러지며 길이 끊겼다. 찢어진 공간 한가운데서 펄기아가 포효한다!', 'On the way up Mt. Coronet, space warps and the path breaks off. In the middle of the torn space, Palkia roars!') },
      { who: 484, name: K('펄기아', 'Palkia'), text: K('그오오오…! 시작의 방으로 가려는 자들이여. 공간을 다스리는 이 힘을 넘어서 보아라!', 'Grooooh...! You who would reach the Hall of Origin. Get past the power that rules space!') },
      { who: 'partner', text: K('예전보다 훨씬 강해졌어! 공간절단도 더 자주 날아오고, 두 번 다시 일어설 거야. 마지막에는 기술 두 개가 한꺼번에 오니까 붉은 칸을 잘 보고, 보랏빛 줄무늬가 진 절반에서는 꼭 빠져나오자!', 'It\'s far stronger than before! Spacial Rend will come more often, and it will rise twice. At the last two moves come at once, so watch the red tiles, and get out of any half striped in violet!') }],
    after: [{ who: 484, name: K('펄기아', 'Palkia'), text: K('…좋다. 공간은 너희에게 길을 열겠다. 이제 시간의 주인에게 가거라.', '...Very well. Space opens the way for you. Now go to the master of time.') }],
    join: K('펄기아가 진주처럼 빛나는 몸을 낮추었다. 함께 가고 싶어 한다!', 'Palkia lowers its pearl-bright body. It wants to come along!') });
  const dialga = bossOf(483);
  FINALE[1].boss = guardian({ ...dialga, sig: lastRoar(dialga.sig), revive: { ...dialga.revive, sig: lastRoar(dialga.revive.sig) } }, {
    say: [
      { who: 'narr', text: K('더 높은 곳, 시간이 거꾸로 흐르는 틈. 금강석처럼 빛나는 디아루가가 길을 막아섰다!', 'Higher up, in a rift where time flows backwards, Dialga shines like adamant and blocks the way!') },
      { who: 483, name: K('디아루가', 'Dialga'), text: K('그라아아…! 시간의 끝까지 걸어온 자들이여. 그 걸음이 진짜였는지 시간의 포효로 시험하겠다!', 'Grahhh...! You who walked to the end of time. I will test with the Roar of Time whether your steps were true!') },
      { who: 'partner', text: K('시간의 포효를 훨씬 자주 써! HP를 넉넉히 채워 두자!', 'It uses the Roar of Time far more often! Keep your HP topped up!') }],
    after: [{ who: 483, name: K('디아루가', 'Dialga'), text: K('…시간도 더는 너희를 막지 않겠다. 그 걸음 끝에서 모든 것을 만든 자가 기다린다.', '...Time will no longer stand in your way. At the end of your steps, the one who made everything is waiting.') }],
    join: K('디아루가가 금강석처럼 빛나는 몸을 낮추었다. 함께 가고 싶어 한다!', 'Dialga lowers its adamant-bright body. It wants to come along!') });
}

export const ERA_1979 = {
  year: 1979, years: '1979 – 1980', title: K('10·26과 12·12', 'October 26 and December 12'), sub: K('끝나지 않은 겨울, 기다리는 봄', 'A winter that would not end, a spring yet to come'),
  card: { set: T.street, mons: [491, 448, 475, 430] }, artProps: [], inn: 242, shop: 52,
  town: {
    name: K('서울 (1979)', 'Seoul (1979)'), bgm: 'dp_city06', bgmN: 'dp_city06', biome: 'modern', landmark: null, pearl: 'C06', // Pastoria's streets: where the night of December 12 is fought
    houses: ['western', 'western', 'hanok', 'western', 'western', 'hanok', 'western', 'choga'], props: ['pole', 'lamp', 'pole', 'lamp', 'crates', 'baretree'],
  },
  world: 'city08_n',
  intro: [
    K('1961년 군사 정변으로 권력을 잡은 박정희 정부는 1972년 유신 헌법으로 대통령이 계속 집권할 수 있게 했다.', 'The Park Chung-hee government, in power since the 1961 coup, let the president rule on and on under the 1972 Yushin Constitution.'),
    K('1979년 10월 26일 밤, 박정희 대통령이 중앙정보부장 김재규의 총에 맞아 숨졌다(10·26 사건).', 'On the night of October 26, 1979, President Park Chung-hee was shot dead by Kim Jae-gyu, director of the KCIA (the October 26 incident).'),
    K('18년 만에 찾아온 큰 변화 앞에서 사람들은 민주주의의 봄을 기다렸다. 그러나 군대 안에서는 "하나회"라는 사조직이 움직이고 있었다.', 'Facing the first great change in eighteen years, people waited for a democratic spring. But inside the army a private clique called "Hanahoe" was on the move.'),
  ],
  nodes: [
    { id: 'town', name: K('서울', 'Seoul'), lon: 126.98, lat: 37.57 },
    { id: 'cheonggye', name: K('청계천 판자촌', 'Cheonggyecheon Shanties'), lon: 127.4, lat: 37.2, d: 'cheonggye' },
    { mark: true, name: K('10·26', 'October 26'), lon: 126.6, lat: 37.9, text: K('1979년 10월 26일, 서울 궁정동 안가에서 박정희 대통령이 숨졌다.', 'On October 26, 1979, President Park died at a KCIA safehouse in Gungjeong-dong, Seoul.') },
    { mark: true, name: K('→ 광주 (1980년 5월)', '→ Gwangju (May 1980)'), lon: 126.85, lat: 35.16, text: K('1980년 5월, 광주 시민들은 계엄군에 맞서 민주주의를 외쳤다(5·18 민주화 운동).', 'In May 1980 the people of Gwangju stood against the martial-law troops and called for democracy (the May 18 Democratic Uprising).') },
  ],
  dungeons: {
    // the town battle: Pastoria (data/pearl.json C06) as built for 1979, at night; Darkrai alone, the Hanahoe side's +15%
    night1212: { name: K('12월 12일 밤 · 서울', 'Seoul, the night of December 12'), tiles: T.street, floors: 1, lv: [62, 66], fromTown: true, bgm: 'ba_akagi',
      mons: [262, 229, 430, 461, 435, 452, 359], tint: 'rgba(20,24,70,0.30)',
      battle: { town: null, foeBuff: 1.15 },
      boss: DARKRAI_1212 },
    cheonggye: { name: K('청계천 판자촌', 'Cheonggyecheon Shanties'), tiles: T.alley, floors: 3, lv: [60, 64], mons: [88, 89, 19, 20, 109, 110, 52, 53, 41, 42], bgm: 'dp_road_f' },
  },
  npcs: [
    { id: 'spinda79', sp: 327, name: K('라디오 아나운서 얼루기', 'Radio Announcer Spinda'), x: 22, y: 15, say: [{ text: K('통행금지 사이렌이 울리기 전에 다들 집에 가셔야 해요. 밤 12시부터 새벽 4시까지는 거리에 나올 수 없거든요.', 'Everyone should be home before the curfew siren. No one may be on the streets from midnight to 4 a.m.') }] },
    { id: 'lucario79', sp: 448, name: K('수경사 군인 루카리오', 'Capital Guard Lucario'), x: 10, y: 16, say: [{ text: K('명령 없이 군대를 움직이는 건 반란이오. 우리는 헌법이 정한 지휘를 따를 뿐이오.', 'Moving troops without orders is rebellion. We only follow the command the constitution lays down.') }] },
    { id: 'plusle79', sp: 311, name: K('대학생 플러시', 'Student Plusle'), x: 29, y: 12, wander: 2, say: [{ text: K('이제 우리 손으로 대통령을 뽑는 날이 올까? 봄이 오면 꼭 그렇게 되면 좋겠어.', 'Will the day come when we choose our own president? I hope it does, come spring.') }] },
    { id: 'raticate79', sp: 20, name: K('택시 기사 레트라', 'Taxi Driver Raticate'), x: 15, y: 21, wander: 3, say: [{ text: K('요즘 손님들은 다들 말을 아껴. 누가 듣고 있을지 모르니까.', 'Passengers keep quiet these days. You never know who\'s listening.') }] },
  ],
  main: [
    { do: 'talk', npc: 'spinda79', log: K('라디오 아나운서 얼루기와 이야기하자', 'Talk to Radio Announcer Spinda'), say: [
      { who: 327, name: K('라디오 아나운서 얼루기', 'Radio Announcer Spinda'), text: K('10월 26일 밤의 긴급 뉴스를 전한 게 저였어요. 그 뒤로 전국에 비상계엄이 내려졌죠.', 'I was the one who read the emergency news on the night of October 26. Martial law has covered the country ever since.') },
      { who: 327, name: K('라디오 아나운서 얼루기', 'Radio Announcer Spinda'), text: K('다들 이제 민주주의가 올 거라 믿고 있어요. 그런데 군대 쪽 분위기가 심상치 않아요…', 'Everyone believes democracy is coming now. But something feels wrong in the army...') }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('1979년 12월 12일 저녁, 보안사령관 전두환과 하나회 군인들이 대통령의 재가 없이 계엄사령관 정승화를 강제로 연행했다.', 'On the evening of December 12, 1979, Security Commander Chun Doo-hwan and Hanahoe officers seized Martial Law Commander Jeong Seung-hwa without the president\'s approval.') },
      { who: 'narr', text: K('수도경비사령관 장태완 등은 반란을 막으려 했지만, 하나회는 전방의 부대까지 서울로 불러들였다.', 'Capital Garrison Commander Jang Tae-wan and others tried to stop the rebellion, but Hanahoe even pulled front-line units into Seoul.') }] },
    { do: 'battle', d: 'night1212', npc: 'lucario79', log: K('수경사 군인 루카리오의 부탁으로 서울 거리를 지키자 (전투)', 'Hold Seoul\'s streets for Capital Guard Lucario (battle)'), say: [
      { who: 448, name: K('수경사 군인 루카리오', 'Capital Guard Lucario'), text: K('반란군이 시내로 들어오고 있소! 저들은 하나회의 기세를 업고 한층 강해졌소. 시민들이 다치지 않게 함께 막아 주겠소?', 'The rebels are entering the city! Riding Hanahoe\'s momentum they are stronger than before. Will you help us keep the people from harm?') }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('…그러나 그날 밤, 반란은 끝내 성공했다. 하나회는 군을 손에 넣었고, 이듬해 권력까지 차지했다.', '...But that night the rebellion succeeded. Hanahoe took the army, and the next year the government too.') },
      { who: 'narr', text: K('1980년 봄, 사람들은 민주주의를 외치며 거리로 나섰다(서울의 봄). 5월, 광주에서는 계엄군이 시민들을 무력으로 짓밟았다(5·18 민주화 운동).', 'In the spring of 1980 people took to the streets for democracy (the Seoul Spring). In May, martial-law troops crushed the citizens of Gwangju by force (the May 18 Democratic Uprising).') }] },
    { do: 'talk', npc: 'spinda79', log: K('얼루기에게 돌아가자', 'Return to Spinda'), say: [
      { who: 327, name: K('라디오 아나운서 얼루기', 'Radio Announcer Spinda'), text: K('역사는 그날 밤을 "군사 반란"이라 부르게 될 거예요. 1997년 대법원 판결이 그랬죠.', 'History will call that night a "military rebellion". The Supreme Court ruled so in 1997.') },
      { who: 327, name: K('라디오 아나운서 얼루기', 'Radio Announcer Spinda'), text: K('그리고 1987년 6월, 시민들은 대통령을 직접 뽑을 권리를 스스로 되찾았어요. 봄은 늦게, 그래도 왔어요.', 'And in June 1987 the people won back the right to choose their own president. Spring came late, but it came.') }] },
  ],
  outro: [
    { who: 'narr', text: K('1980년 5월 광주의 외침은 총칼에 꺾였지만 사라지지 않았다. 사람들은 그날을 잊지 않았다.', 'The cry of Gwangju in May 1980 was put down by force, but it did not disappear. People did not forget that day.') },
    { who: 'narr', text: K('긴 겨울은 아직 끝나지 않았다. 그러나 봄을 기다리는 마음은 다음 시대로 이어진다.', 'The long winter was not yet over. But the hope for spring carried on into the years ahead.') },
  ],
  side: [
    { id: 'e79a', title: K('야학 교과서 찾기', 'Find the Night-School Books'), kind: 'collect', item: 'textbook', n: 3, d: 'cheonggye', reward: { money: 3200, exp: 3200 },
      desc: K('공장에서 일하며 밤에 공부하는 사람들의 야학 교과서 3권을 청계천에서 찾아 주세요.', 'Find 3 textbooks for the night school where factory workers study after their shifts, somewhere in Cheonggyecheon.') },
    { id: 'e79b', title: K('질퍽이 치우기', 'Clear the Grimer'), kind: 'defeat', sp: 88, n: 5, d: 'cheonggye', reward: { money: 3000, exp: 3000 },
      desc: K('더러워진 개천에서 불어난 질퍽이 5마리를 진정시켜 주세요.', 'Calm 5 Grimer that have multiplied in the polluted stream.') },
  ],
};
// the battlefield is the 1979 town as built (the same object, so the battle map is the town you walk in)
ERA_1979.dungeons.night1212.battle.town = ERA_1979.town;

export const MODERN_QITEMS = {
  brassware: { name: K('놋그릇', 'Brass Bowl'), desc: K('공출로 빼앗겼던 놋그릇. 집집마다 대대로 써 온 살림이다.', 'A brass bowl taken in the metal drive. Households had used theirs for generations.') },
  hangulbook: { name: K('우리말 교본', 'Korean Primer'), desc: K('야학에서 몰래 돌려 보던 손으로 베낀 우리말 교본.', 'A hand-copied Korean primer passed round in secret at the night school.') },
  hodoripin: { name: K('호돌이 배지', 'Hodori Pin'), desc: K('서울 올림픽의 마스코트 호돌이가 그려진 기념 배지.', 'A souvenir pin of Hodori, the tiger mascot of the Seoul Olympics.') },
  goldring: { name: K('금반지', 'Gold Ring'), desc: K('금 모으기 운동에 내려고 아껴 둔 금반지.', 'A gold ring saved up to give to the gold drive.') },
  hwangsung: { name: K('황성신문', 'Hwangseong Sinmun'), desc: K('"시일야방성대곡"이 실린 1905년 11월 20일 자 신문.', 'The November 20, 1905 issue carrying "Today we wail".') },
  textbook: { name: K('야학 교과서', 'Night-School Textbook'), desc: K('공장 노동자들이 밤에 공부하던 손때 묻은 교과서.', 'A well-thumbed textbook factory workers studied from at night.') },
};

// ---------------------------------------------------------------- after 1945: the Regi line and the Eon pair
// Registeel stands in town; once it joins, Regirock and Regice appear on the world map (boss on floor 2); with all
// three in the team, Snowpoint Temple opens (Pearl's real temple: its entrance floor, then the deepest hall).
// These legends can be fought again until they join and never move on to later eras.
const got = (sp) => !!S.flags['got_' + sp];
const REGI = (sp, name, moves, tele, extra = {}) => ({ sp, lv: 60, lvMin: 54, lvUp: 4, hp: 1.9, atk: 0.85, cap: 0.34, bgm: 'ba_secret2', moves, tele, retry: true, noWander: true, ...extra });
const REGISTEEL = REGI(379, K('레지스틸', 'Registeel'), [442, 309, 334, 89], { name: K('러스터캐논', 'Flash Cannon'), every: 3, dmg: 0.34, pats: ['lattice', 'rings', 'rows', 'cols'], type: 8 }, {
  say: [
    { who: 'narr', text: K('점자가 새겨진 강철 거인이 삐걱이며 몸을 일으켰다. 몸속 깊은 곳에서 기계 소리 같은 울림이 난다.', 'The steel colossus carved with braille creaks to its feet. A machine-like hum rises from deep inside it.') },
    { who: 379, name: K('레지스틸', 'Registeel'), text: K('…삐… 삐빗… 강철… 시대… 깨어남…', '...Bee... bee-beep... steel... era... awakening...') }],
  after: [{ who: 379, name: K('레지스틸', 'Registeel'), text: K('…삐빗. 바위와 얼음의 형제가 깨어난다. 셋이 모이면, 거인의 신전이 열린다.', '...Beep. The brothers of rock and ice awaken. When three gather, the giant\'s temple opens.') }],
  join: K('레지스틸이 묵직하게 걸어왔다. 형제들을 찾으러 함께 가고 싶어 한다!', 'Registeel walks over heavily. It wants to come along to find its brothers!') });
const REGIROCK = REGI(377, K('레지락', 'Regirock'), [444, 157, 89, 7], { name: K('스톤에지', 'Stone Edge'), every: 3, dmg: 0.34, pats: ['near', 'cone', 'rows', 'blocks'], type: 5 }, {
  say: [{ who: 377, name: K('레지락', 'Regirock'), text: K('…쿠웅… 쿠웅… (바위로 된 몸이 무너진 산 속에서 일어섰다!)', '...Boom... boom... (A body of stone rises from the collapsed mountain!)') }],
  after: [{ who: 377, name: K('레지락', 'Regirock'), text: K('…쿠웅. 강철의 형제가 너희와 함께 있구나.', '...Boom. Our steel brother is with you.') }],
  join: K('레지락이 바위 몸을 낮추었다. 함께 가고 싶어 한다!', 'Regirock lowers its stone body. It wants to come along!') });
const REGICE = REGI(378, K('레지아이스', 'Regice'), [58, 59, 85, 63], { name: K('눈보라', 'Blizzard'), every: 3, dmg: 0.34, pats: ['cols', 'rows', 'stripes', 'pinwheel'], type: 15 }, {
  say: [{ who: 378, name: K('레지아이스', 'Regice'), text: K('…피이잉… (만 년 얼음으로 된 거인이 차가운 숨을 내뿜는다!)', '...Peeeng... (A giant of ten-thousand-year ice breathes out a freezing breath!)') }],
  after: [{ who: 378, name: K('레지아이스', 'Regice'), text: K('…피잉. 셋이 모이면, 선단의 신전에서 거인이 깨어난다.', '...Peeng. When the three gather, the giant wakes in the Snowpoint temple.') }],
  join: K('레지아이스가 차가운 빛을 거두었다. 함께 가고 싶어 한다!', 'Regice dims its icy light. It wants to come along!') });
// 1.46 (the user's word): each of the three rises once more, with three fifths of its HP, harder blows and a faster
// blast of wider shapes. `together`: Yalta's two, once both stand in this form, charge their blasts in the same round
// (dungeon.js duo, chargeWith). Regice's holds wherever it is fought (the ice cave, Yalta's third, the Boss Tower).
const regiUp = (sp, ko, en, aura, tele, lineKo, lineEn) => ({ hp: 0.6, atk: 1.15, aura, together: true, tele: { every: 2, dmg: 0.4, stagger: 1, first: 2, ...tele },
  msg: K(`${ko}의 점자가 붉게 타오른다! 쓰러지지 않고 다시 일어선다!`, `${en}'s braille burns red! It will not fall, and rises again!`),
  line: [{ who: sp, name: K(ko, en), text: K(lineKo, lineEn) }] });
REGISTEEL.revive = regiUp(379, '레지스틸', 'Registeel', '#c8d4e8', { name: K('메탈버스트', 'Metal Burst'), pats: ['lattice|ring', 'rings|rows', 'checker', 'cols|near'], type: 8 },
  '…삐빗… 삐비빗! 강철… 한계… 해제…', '...Beep... bee-beep! Steel... limit... released...');
REGIROCK.revive = regiUp(377, '레지락', 'Regirock', '#d8a060', { name: K('원시의힘', 'Ancient Power'), pats: ['near|cone', 'blocks|rows', 'bombs', 'outer|cross'], type: 5 },
  '…쿠웅! 쿠우웅! (부서진 바위가 다시 몸에 붙는다!)', '...Boom! Booom! (The broken rocks fly back onto its body!)');
REGICE.revive = regiUp(378, '레지아이스', 'Regice', '#9ce0ff', { name: K('냉동빔', 'Ice Beam'), pats: ['cols|ring', 'stripes|near', 'pinwheel', 'checker|rows'], type: 15 },
  '…피이이잉! (금이 간 얼음이 순식간에 다시 얼어붙는다!)', '...Peeeeeng! (The cracked ice freezes over again in an instant!)');
// Regigigas in three forms (1.46, the user's word): a quarter stronger in HP and every stat (buff), Slow Start
// counted from the first blow it takes (dungeon.js slowHold), and in its last form Crush Grip closes on the nearest
// of the team at once, a blow that cannot be dodged (sigStart 'chase', aim 'near'); before that Crush Grip is its
// species' blades, which can be stepped off (content_k.js SP_SIG)
const CRUSH = { kind: 'chase', aim: 'near', name: K('묵사발', 'Crush Grip'), type: 0, dmg: 0.26,
  tell: (name, who) => [`${name}의 묵사발! 거대한 손이 ${who}을(를) 움켜쥔다! 피할 수 없다!`, `${name}'s Crush Grip! A giant hand closes on ${who}! There is no dodging it!`] };
const GIGAS_2 = { hp: 0.6, atk: 1.2, aura: '#ffe08a',
  msg: K('레지기가스가 쓰러지지 않는다! 세 형제의 점자가 한꺼번에 빛난다!', 'Regigigas will not fall! The braille of the three brothers lights up all at once!'),
  line: [{ who: 486, name: K('레지기가스', 'Regigigas'), text: K('……아직이다. 대륙을 끌어 옮긴 힘은 이제부터다.', '......Not yet. The strength that towed the continents begins now.') }],
  tele: { name: K('기가임팩트', 'Giga Impact'), every: 3, dmg: 0.42, stagger: 1, first: 2, pats: ['frame|near', 'bars|ring', 'rows|outer', 'blocks'], type: 0 } };
const GIGAS_3 = { hp: 1, atk: 1.1, cap: 0.38, aura: '#ff6a4a',
  msg: K('레지기가스가 또다시 일어선다! 거대한 손이 온 신전을 움켜쥐려 한다!', 'Regigigas rises yet again! Its giant hands reach to grip the whole temple!'),
  line: [{ who: 486, name: K('레지기가스', 'Regigigas'), text: K('……이것이 마지막이다. 거인의 손아귀에서 벗어나 보아라!', '......This is the last. Break free of a giant\'s grip, if you can!') }],
  tele: { name: K('거인의 손바닥', 'Giant\'s Palm'), every: 2, dmg: 0.44, stagger: 1, first: 2, pats: ['frame|cross', 'near|bars', 'checker', 'pinwheel|outer'], type: 0 },
  sig: { use: [CRUSH], at: [0.85, 0.6, 0.38, 0.15] } };
const REGIGIGAS = { sp: 486, lv: 64, lvMin: 58, lvUp: 4, hp: 2.0, atk: 0.9, cap: 0.36, slow: 5, buff: 1.25, revive: [GIGAS_2, GIGAS_3], retry: true, noWander: true, bgm: 'ba_secret2', moves: [276, 5, 8, 9],
  tele: { name: K('거인의 손바닥', 'Giant\'s Palm'), every: 4, dmg: 0.36, pats: ['frame', 'near', 'bars', 'rows'], type: 0 },
  say: [
    { who: 'narr', text: K('세 거인이 신전 바닥의 점자 앞에 나란히 섰다. 얼음 아래 잠들어 있던 거대한 몸이 천천히 눈을 떴다.', 'The three giants stand side by side before the braille on the temple floor. The vast body asleep beneath the ice slowly opens its eyes.') },
    { who: 486, name: K('레지기가스', 'Regigigas'), text: K('……대륙을 끌어 옮긴 거인이 깨어났다. 처음에는 힘이 다 돌아오지 않았지만, 곧 그 힘이 돌아올 것이다!', '......The giant that towed the continents has woken. Its strength hasn\'t fully returned yet, but it soon will!') },
    { who: 'partner', text: K('레지기가스는 처음 공격을 받고 나서 몇 턴 동안만 느려! 그때 최대한 공격하자!', 'Regigigas is only slow for a few turns after the first hit it takes! Hit it as hard as we can then!') }],
  after: [{ who: 486, name: K('레지기가스', 'Regigigas'), text: K('……세 형제를 이끌어 온 자들이여. 거인의 힘을 너희에게 빌려주마.', '......You who led the three brothers here. I will lend you a giant\'s strength.') }],
  join: K('레지기가스가 거대한 몸을 굽혔다. 함께 가고 싶어 한다!', 'Regigigas bends its enormous body. It wants to come along!') };

const POSTWAR_DUNGEONS = {
  registeel: { name: K('잠든 강철 거인', 'The Sleeping Steel Giant'), tiles: T.temple, floors: 2, lv: [52, 56], legend: true, fromTown: true, mons: [81, 82, 436, 437], bgm: 'd_ginlobby', boss: REGISTEEL },
  regirock: { name: K('무너진 산의 바위굴', 'Rock Cave of the Fallen Hill'), tiles: T.cliff, floors: 2, lv: [52, 56], legend: true, mons: [74, 75, 95, 111, 112, 246, 247, 299], bgm: 'd_mount2', boss: REGIROCK },
  regice: { name: K('만년 얼음굴', 'Ten-Thousand-Year Ice Cave'), tiles: T.fortsnow, floors: 2, lv: [52, 56], legend: true, mons: [86, 87, 124, 215, 220, 221, 361, 362], bgm: 'd_ice', tint: 'rgba(150,200,255,0.10)', boss: REGICE },
  // Pearl's Snowpoint Temple (data/pearl.json): its entrance floor, then the deepest hall where Regigigas sleeps
  snowtemple: { name: K('선단신전', 'Snowpoint Temple'), tiles: T.temple, floors: 2, lv: [54, 58], legend: true, layouts: ['D20R0101', 'D20R0106'], mons: [215, 220, 221, 225, 361, 362, 478, 473],
    bgm: 'd_ice', tint: 'rgba(170,210,255,0.10)', boss: REGIGIGAS, needs: [377, 378, 379],
    needsText: K('신전 바닥의 점자가 희미하게 빛날 뿐 문이 열리지 않는다. 레지락·레지아이스·레지스틸을 모두 데리고 오면 열릴 것 같다.', 'The braille on the temple floor glows faintly, but the door stays shut. It looks like it will open if you bring Regirock, Regice and Registeel together.') },
};
const POSTWAR_NODES = [
  { id: 'regirock', name: K('무너진 산의 바위굴', 'Rock Cave of the Fallen Hill'), lon: 128.9, lat: 36.55, d: 'regirock', when: () => got(379) },
  { id: 'regice', name: K('만년 얼음굴', 'Ice Cave'), lon: 128.25, lat: 41.6, d: 'regice', when: () => got(379) },
  { id: 'snowtemple', name: K('선단신전', 'Snowpoint Temple'), lon: 129.55, lat: 40.85, d: 'snowtemple', when: () => got(377) && got(378) && got(379) },
];
const POSTWAR_NPCS = [
  { id: 'registeel', sp: 379, name: K('점자가 새겨진 강철 거인', 'Steel Giant Carved with Braille'), x: 33, y: 9, role: 'regi', d: 'registeel', when: () => !got(379) },
  // two NPCs, one choice: whichever you talk to, only one of the pair can come along
  { id: 'latias', sp: 380, name: K('라티아스', 'Latias'), x: 5, y: 9, role: 'lati', when: () => !S.flags.lati },
  { id: 'latios', sp: 381, name: K('라티오스', 'Latios'), x: 7, y: 9, role: 'lati', when: () => !S.flags.lati },
];
// eras from 1945 on: their dungeons, map nodes and main-town people gain the post-war side line.
// (1.44, the two eras of 1945 before the liberation: Yalta has no temple yet, e.noTemple; in Potsdam, whose last
// quest it is, the temple stands on the map from that step on whoever is in the team, e.templeOpen)
export function addPostWar(eras) {
  for (const e of eras) {
    Object.assign(e.dungeons, POSTWAR_DUNGEONS);
    if (e.noTemple) delete e.dungeons.snowtemple;
    const own = POSTWAR_NODES.filter((n) => !(e.noTemple && n.id === 'snowtemple')).map((n) => (n.id === 'snowtemple' && e.templeOpen ? { ...n, when: () => e.templeOpen() || n.when() } : n));
    for (const nodes of e.nodesS ? [e.nodesS, e.nodesN] : [e.nodes]) nodes.push(...own);
    // (1.45: where the town's giant is a quest's own NPC, Yalta, it stands there whoever has joined: up to 1.44 it left
    // once Registeel had joined, and a fight then lost to Regice had nobody to start it again)
    const own2 = [].concat(e.main || []).some((s) => s.do === 'battle' && s.npc === 'registeel');
    for (const npcs of e.south ? [e.south.npcs, e.north.npcs] : [e.npcs]) npcs.push(...POSTWAR_NPCS.map((n) => (own2 && n.id === 'registeel' ? { ...n, when: null } : n)));
  }
}

// ---------------------------------------------------------------- 1945 before the liberation: Yalta and Potsdam (1.44)
// The user's design: the Regi line is the story's own in two new eras of the Korean line, between 1940 and the
// liberation (three giants deciding the world far away: the Big Three). Yalta (February): the steel giant in town
// wakes and Regirock rises beside it, the two at once (a stage's pair); where the last of them falls Regice comes
// down, a fifth stronger in HP and every stat (b.next, always: dungeon.js nextKeeper). Potsdam (July): with the three
// in the team, Regigigas in Snowpoint Temple is the era's last quest. Whoever did not join can be fought again as
// before: the post-war side line (addPostWar) stands in these eras too, the town's giant asleep until Yalta's quest
// comes to it (town.js interact) and the temple shut in Yalta (noTemple).
const REGICE_UP = 1.2;
const REGICE_Y = { ...REGICE, base: REGICE, buff: REGICE_UP, always: true,
  say: [
    { who: 'narr', text: K('두 거인이 쓰러지자 겨울바람이 한곳으로 모여 얼어붙었다. 세 번째 거인이 모습을 드러냈다!', 'As the two giants fall, the winter wind gathers in one place and freezes. A third giant shows itself!') },
    { who: 378, name: K('레지아이스', 'Regice'), text: K('…피이잉… (만 년 얼음으로 된 거인이 형제들 앞을 막아선다. 여느 때보다 차갑고 단단하다!)', '...Peeeng... (The giant of ten-thousand-year ice steps in front of its brothers, colder and harder than ever!)') }] };
// (their words after the fight are this fight's own, 1.45: the side line's speak of brothers still asleep)
const YALTA_PAIR = [
  { ...REGISTEEL, base: REGISTEEL, next: REGICE_Y, after: [{ who: 379, name: K('레지스틸', 'Registeel'), text: K('…삐빗. 강철… 지켜 냄… 고마움…', '...Beep. Steel... kept safe... thanks...') }],
    join: K('레지스틸이 묵직하게 걸어왔다. 함께 가고 싶어 한다!', 'Registeel walks over heavily. It wants to come along!') },
  { ...REGIROCK, base: REGIROCK, next: REGICE_Y, after: [{ who: 377, name: K('레지락', 'Regirock'), text: K('…쿠웅. (바위 거인이 천천히 무릎을 꿇었다.)', '...Boom. (The giant of rock slowly goes down on one knee.)') }] }];

export const ERA_YALTA = {
  year: 1945, years: K('1945 2월', 'Feb 1945'), title: K('얄타 회담', 'The Yalta Conference'), sub: K('먼 곳에서 정해지는 앞날', 'A future decided far away'),
  card: { set: T.fortsnow, mons: [379, 377, 378, 479] }, artProps: [], inn: 242, shop: 52, occupied: true, noTemple: true,
  town: {
    name: K('경성 (1945 겨울)', 'Gyeongseong (winter 1945)'), bgm: 'dp_city03', bgmN: 'dp_city03', biome: 'modern', landmark: null, pearl: 'C03', // Oreburgh again (1940's Gyeongseong), the last winter of the occupation
    houses: ['western', 'hanok', 'western', 'hanok', 'western', 'choga', 'hanok', 'western'], props: ['pole', 'lamp', 'baretree', 'baretree', 'crates', 'jars'],
  },
  world: 'road_snow',
  intro: [
    K('1945년 2월, 크림반도의 얄타에 미국의 루스벨트, 영국의 처칠, 소련의 스탈린이 모였다. 독일의 패배가 눈앞에 다가온 때였다.', 'In February 1945 Roosevelt of the United States, Churchill of Britain and Stalin of the Soviet Union met at Yalta in the Crimea. Germany\'s defeat was in sight.'),
    K('세 나라는 전쟁이 끝난 뒤의 세계를 의논했고, 소련은 독일이 항복하면 두세 달 안에 일본과의 전쟁에 나서기로 약속했다.', 'The three powers discussed the world after the war, and the Soviet Union promised to enter the war against Japan within two or three months of Germany\'s surrender.'),
    K('그 무렵 경성에서는 마지막 쇠붙이까지 전쟁에 걷어 가는 공출이 이어졌다. 그 속에서도 여운형의 건국동맹은 몰래 해방의 날을 준비하고 있었다.', 'In Gyeongseong, meanwhile, the requisitions went on until the last scrap of metal was taken for the war. Even so, Lyuh Woon-hyung\'s Korean Restoration Brotherhood was secretly preparing for the day of liberation.'),
  ],
  nodes: [
    { id: 'town', name: K('경성', 'Gyeongseong'), lon: 126.98, lat: 37.57 },
    { id: 'depot45', name: K('공출 창고', 'The Requisition Depot'), lon: 127.42, lat: 37.22, d: 'depot45' },
    { id: 'shelter45', name: K('남산 방공호', 'Namsan Air-Raid Shelters'), lon: 126.58, lat: 37.28, d: 'shelter45' },
    { mark: true, name: K('→ 얄타', '→ Yalta'), lon: 124.2, lat: 38.7, text: K('1945년 2월 4일부터 11일까지, 크림반도 얄타에서 미국·영국·소련의 지도자가 만났다. 한국의 앞날도 이야기되었지만, 그 자리에 한국 사람은 없었다.', 'From February 4 to 11, 1945, the leaders of the US, Britain and the USSR met at Yalta in the Crimea. Korea\'s future was spoken of too, but no Korean was in the room.') },
    { mark: true, name: K('건국동맹 (1944)', 'The Restoration Brotherhood (1944)'), lon: 127.5, lat: 37.9, text: K('1944년 8월, 여운형은 일제의 패망을 내다보고 비밀 조직 조선건국동맹을 만들었다. 광복 뒤 건국 준비 위원회의 바탕이 되었다.', 'In August 1944 Lyuh Woon-hyung, foreseeing Japan\'s defeat, founded the secret Korean Restoration Brotherhood. After liberation it became the basis of the Committee for the Preparation of Korean Independence.') },
  ],
  dungeons: {
    depot45: { name: K('공출 창고', 'The Requisition Depot'), tiles: T.warehouse, floors: 3, lv: [52, 56], mons: [81, 82, 304, 305, 436, 437, 52, 53, 19, 20, 108, 316], bgm: 'd_ginlobby',
      boss: { sp: 306, lv: 60, bgm: 'ba_gym', say: [
        { who: 306, text: K('크오오! 걷어 온 놋그릇과 가마솥 더미 위에 보스로라가 올라앉아 있다! 쇠 냄새에 취해 아무도 다가오지 못하게 한다!', 'Groooh! Aggron sits on top of the heap of brass bowls and iron pots that were taken! Drunk on the smell of metal, it lets nobody near!') },
        { who: 'partner', text: K('마을 사람들이 빼앗긴 살림살이야! 되찾아 주자!', 'Those are the things taken from people\'s homes! Let\'s get them back!') }],
      after: [{ who: 306, text: K('…크르. (보스로라가 더미에서 내려왔다. 놋숟가락 하나가 데굴데굴 굴러 나왔다.)', '...Grr. (Aggron climbs down from the heap. A single brass spoon rolls out.)') }] } },
    shelter45: { name: K('남산 방공호', 'Namsan Air-Raid Shelters'), tiles: T.cave, floors: 3, lv: [51, 55], mons: [41, 41, 42, 74, 75, 50, 51, 95, 293], bgm: 'd_03' },
    // the era's last quest: the steel giant in town and the giant of rock at once, then Regice (YALTA_PAIR above), on
    // floor 2 like every giant's place (the user's word); floor 1 is the metal Pokémon the waking giant draws to it
    yalta45: { name: K('깨어난 세 거인', 'The Three Giants Awake'), tiles: T.temple, floors: 2, lv: [52, 56], fromTown: true, mons: [81, 82, 436, 437, 304, 305], bgm: 'd_ginlobby', tint: 'rgba(200,220,255,0.08)',
      stages: [{ wild: true }, { bosses: YALTA_PAIR, say: [
        { who: 'narr', text: K('순사들이 강철 거인을 녹여 쓰겠다며 쇠망치를 내리쳤다. 그 순간 점자가 붉게 빛나고, 땅이 갈라지며 바위 거인까지 솟아올랐다!', 'The constables brought their hammers down on the steel giant, meaning to melt it. At that instant its braille glowed red, the ground split, and a giant of rock rose beside it!') },
        { who: 379, name: K('레지스틸', 'Registeel'), text: K('…삐… 삐빗… 강철… 빼앗김… 거부…', '...Bee... bee-beep... steel... taken... refuse...') },
        { who: 377, name: K('레지락', 'Regirock'), text: K('…쿠웅… 쿠웅… (갱도에 묻혀 있던 바위의 몸이 형제 곁에 일어섰다!)', '...Boom... boom... (The body of stone buried in the mine shafts stands up beside its brother!)') },
        { who: 'partner', text: K('둘이 한꺼번에 덤벼! 격투나 땅 기술은 둘 다에게 잘 들어!', 'Both are coming at once! Fighting and Ground moves hit them both hard!') }] }] },
  },
  npcs: [
    { id: 'radio45', sp: 479, name: K('단파 라디오 속 로토무', 'Rotom in the Shortwave Radio'), x: 22, y: 15, say: [{ text: K('지직… 지지직… 바다 건너 소식이야. 독일은 곧 무너진대. 쉿, 순사가 들으면 큰일 나!', 'Bzzt... bz-zzt... News from across the sea: they say Germany will fall soon. Shh, if a constable hears there\'ll be trouble!') }] },
    { id: 'ally45', sp: 475, name: K('건국동맹 연락원 엘레이드', 'Brotherhood Courier Gallade'), x: 10, y: 16, say: [{ text: K('여운형 선생은 지난해 8월에 건국동맹을 만드셨소. 해방의 날은 반드시 오니 그날을 준비해야 한다고 하셨지.', 'Mr. Lyuh founded the Brotherhood last August. The day of liberation is sure to come, he said, and we must be ready for it.') }] },
    { id: 'miner45', sp: 67, name: K('징용에서 돌아온 근육몬', 'Machoke Back from Forced Labor'), x: 29, y: 12, say: [{ text: K('탄광에 끌려갔다가 다쳐서 돌아왔소. 아직 돌아오지 못한 이들이 수없이 많소.', 'I was taken to the coal mines and came back injured. Countless others have not come back yet.') }] },
    { id: 'aipom45', sp: 190, name: K('에이팜', 'Aipom'), x: 15, y: 21, wander: 3, say: [{ text: K('놋그릇도 숟가락도 다 걷어 갔어. 이제는 나무 숟가락으로 밥을 먹어.', 'They took all the brass bowls and spoons. We eat with wooden spoons now.') }] },
  ],
  main: [
    { do: 'talk', npc: 'radio45', log: K('단파 라디오 속 로토무에게 바깥 소식을 듣자', 'Hear the news from Rotom in the shortwave radio'), say: [
      { who: 479, name: K('단파 라디오 속 로토무', 'Rotom in the Shortwave Radio'), text: K('지직… 크림반도의 얄타라는 곳에 미국, 영국, 소련의 우두머리 셋이 모였대. 전쟁이 끝난 뒤의 세계를 의논한대.', 'Bzzt... The heads of America, Britain and the Soviet Union have met at a place called Yalta in the Crimea. They are talking over the world after the war.') },
      { who: 479, name: K('단파 라디오 속 로토무', 'Rotom in the Shortwave Radio'), text: K('그런데 큰일이야. 전쟁에 쓸 쇠가 모자란다고 놋그릇이고 가마솥이고 다 걷어다 공출 창고에 쌓아 놨어. 사람들 살림을 되찾아 줄 수 있어?', 'But there is trouble here. They say the war needs metal, so every brass bowl and iron pot was taken and piled up in the requisition depot. Could you get people\'s things back?') }] },
    { do: 'dungeon', d: 'depot45', log: K('공출 창고에서 빼앗긴 살림살이를 되찾자', 'Win back what was taken, in the requisition depot') },
    { do: 'talk', npc: 'ally45', log: K('건국동맹 연락원 엘레이드에게 알리자', 'Tell Brotherhood Courier Gallade'), say: [
      { who: 475, name: K('건국동맹 연락원 엘레이드', 'Brotherhood Courier Gallade'), text: K('고맙소. 숟가락 하나까지 걷어 가는 걸 보니 저들도 막바지요.', 'Thank you. When they take even the spoons, they are near the end.') },
      { who: 475, name: K('건국동맹 연락원 엘레이드', 'Brotherhood Courier Gallade'), text: K('그런데 순사들이 광장의 강철 거인까지 녹여 쓰겠다고 벼르고 있소. 점자가 새겨진 그 거인 말이오. 건드려서는 안 될 것 같소만….', 'But the constables mean to melt down even the steel giant in the square, the one carved with braille. I have a feeling it should not be touched....') }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('얄타에서 미국의 루스벨트는 한국을 강대국들이 한동안 맡아 다스리자는 신탁 통치 생각을 스탈린에게 꺼냈다. 그 자리에 한국 사람은 없었다.', 'At Yalta Roosevelt put to Stalin his idea of a trusteeship, the great powers administering Korea for a time. No Korean was in the room.') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('먼 곳에서 세 거인이 이 땅의 앞날을 이야기하고 있어… 그 소리에 답하듯 광장의 강철 거인이 깨어나려 해!', 'Far away, three giants are talking about this land\'s future... and as if in answer, the steel giant in the square is about to wake!') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('강철만이 아니야. 바위의 거인과 얼음의 거인도 가까이 와 있어. 광장의 거인에게 가 보자!', 'And not steel alone. The giants of rock and of ice are close by too. Let\'s go to the giant in the square!') }] },
    { do: 'battle', d: 'yalta45', npc: 'registeel', log: K('마을의 강철 거인에게 말을 걸어, 2층에서 깨어난 레지스틸과 레지락을 함께 진정시키자 (이어서 레지아이스)', 'Speak to the steel giant in town and, on floor 2, calm Registeel and Regirock together (then Regice)'),
      say: [{ who: 'narr', text: K('순사들이 쇠망치를 들고 강철 거인을 에워쌌다. 거인의 점자가 희미하게 빛나고, 쇠붙이 포켓몬들이 그 둘레로 몰려든다…!', 'Constables with hammers have ringed the steel giant. Its braille begins to glow faintly, and metal Pokémon come crowding round it...!') }] },
  ],
  outro: [
    { who: 'narr', text: K('세 거인이 잠잠해지자 경성의 겨울밤도 조용해졌다. 그러나 얄타의 약속대로 소련은 8월에 전쟁에 뛰어들었고, 한반도는 곧 둘로 나뉘게 된다.', 'As the three giants grew still, the winter night of Gyeongseong grew quiet too. But as promised at Yalta the Soviet Union entered the war in August, and the peninsula would soon be divided in two.') },
    { who: 'narr', text: K('나라의 앞날을 남의 손에만 맡겨 둘 수는 없었다. 경성의 건국동맹도, 먼 충칭의 임시정부도 스스로 맞을 해방을 준비하고 있었다.', 'The land\'s future could not be left in others\' hands alone. The Brotherhood in Gyeongseong and the Provisional Government in far-off Chongqing were both preparing for a liberation of their own making.') },
  ],
  side: [
    { id: 'ey1', title: K('빼앗긴 놋그릇', 'The Brass Bowls They Took'), kind: 'collect', item: 'brassware', n: 3, d: 'depot45', reward: { money: 2400, exp: 2400 },
      desc: K('공출 창고에 쌓인 놋그릇 가운데 우리 집 것 3개를 찾아 주세요. 대대로 써 온 그릇이에요.', 'Please find our 3 brass bowls among those piled in the requisition depot. My family has used them for generations.') },
    { id: 'ey2', title: K('방공호의 주뱃', 'Zubat in the Shelters'), kind: 'defeat', sp: 41, n: 5, d: 'shelter45', reward: { money: 2200, exp: 2200 },
      desc: K('공습 때 숨을 방공호에 주뱃이 가득해요. 5마리를 쫓아 주세요.', 'The shelters we hide in during air raids are full of Zubat. Please drive off 5 of them.') },
  ],
};

export const ERA_POTSDAM = {
  year: 1945, years: K('1945 7월', 'Jul 1945'), title: K('포츠담 선언', 'The Potsdam Declaration'), sub: K('다시 확인된 독립의 약속', 'The promise of independence, reaffirmed'),
  card: { set: T.temple, mons: [486, 377, 378, 379] }, artProps: [], inn: 242, shop: 52, occupied: true,
  templeOpen: () => S.step >= ERA_POTSDAM.main.findIndex((s) => s.d === 'snowtemple'), // the temple on the map once the story comes to it, whoever is in the team
  town: {
    name: K('청진 (1945 여름)', 'Chongjin (summer 1945)'), bgm: 'dp_city02', bgmN: 'dp_city02', biome: 'coast', landmark: null, pearl: 'C09', // Snowpoint's harbour in summer: a northern port near the temple
    houses: ['choga', 'western', 'choga', 'hanok'], props: ['crates', 'logs', 'jars', 'pole'], ships: ['boat'],
  },
  world: 'road_e',
  intro: [
    K('1945년 5월, 독일이 항복했다. 7월, 베를린 곁 포츠담에 미국·영국·소련의 지도자들이 다시 모였다.', 'In May 1945 Germany surrendered. In July the leaders of the US, Britain and the USSR met again, at Potsdam beside Berlin.'),
    K('7월 26일, 미국·영국·중국은 일본에 무조건 항복을 요구하는 포츠담 선언을 발표했다. 한국을 독립시키겠다던 카이로 선언의 약속도 다시 확인되었다.', 'On July 26 the US, Britain and China issued the Potsdam Declaration, demanding Japan\'s unconditional surrender. It reaffirmed the Cairo Declaration\'s promise of Korean independence.'),
    K('그러나 일본은 선언을 받아들이지 않았다. 한반도에서는 마지막 한 사람까지 전쟁에 끌어가려는 준비가 이어지고 있었다.', 'But Japan did not accept it. On the Korean peninsula the preparations went on to drag the very last person into the war.'),
  ],
  nodes: [
    { id: 'town', name: K('청진', 'Chongjin'), lon: 129.78, lat: 41.78 },
    { id: 'gaema45', name: K('개마고원 산길', 'Kaema Plateau Trail'), lon: 128.95, lat: 41.2, d: 'gaema45' },
    { id: 'tumen45', name: K('두만강 기슭', 'Banks of the Tumen'), lon: 129.55, lat: 42.5, d: 'tumen45' },
    { mark: true, name: K('→ 포츠담', '→ Potsdam'), lon: 124.3, lat: 39.6, text: K('1945년 7월 26일의 포츠담 선언 제8항은 "카이로 선언은 이행될 것"이라고 밝혔다. 카이로 선언은 한국을 자유롭고 독립된 나라로 만들겠다는 약속이었다.', 'Paragraph 8 of the Potsdam Declaration of July 26, 1945 stated that "the terms of the Cairo Declaration shall be carried out". The Cairo Declaration had promised that Korea would become free and independent.') },
    { mark: true, name: K('→ 시안 · 한국광복군', '→ Xi\'an: the Korean Liberation Army'), lon: 124.2, lat: 36.4, text: K('한국광복군은 중국 시안에서 미국 전략 정보국(OSS)과 함께 국내로 들어갈 작전을 훈련했다. 8월에 일본이 항복하면서 작전은 실행되지 못했다.', 'In Xi\'an, China, the Korean Liberation Army trained with the American OSS for an operation to enter Korea. Japan surrendered in August before it could be carried out.') },
  ],
  dungeons: {
    gaema45: { name: K('개마고원 산길', 'Kaema Plateau Trail'), tiles: T.mountain, floors: 3, lv: [53, 57], mons: [74, 75, 95, 207, 215, 215, 216, 227, 246, 247, 115], bgm: 'dp_road_a',
      boss: { sp: 217, lv: 61, bgm: 'ba_gym', say: [
        { who: 217, text: K('크아앙! 산길 한가운데를 링곰이 막아섰다! 산을 깎아 내는 소리에 잔뜩 성이 나 있다!', 'Graaah! Ursaring blocks the middle of the mountain trail! The noise of the mountain being cut away has made it furious!') },
        { who: 'partner', text: K('동지들이 지나갈 길이야! 링곰을 진정시키자!', 'Our friends have to pass this way! Let\'s calm Ursaring!') }],
      after: [{ who: 217, text: K('…크릉. (링곰이 숲 쪽으로 물러났다. 산길이 다시 열렸다.)', '...Grrm. (Ursaring backs away into the forest. The trail is open again.)') }] } },
    tumen45: { name: K('두만강 기슭', 'Banks of the Tumen'), tiles: T.plain, floors: 3, lv: [52, 56], mons: [54, 55, 60, 61, 118, 119, 183, 184, 194, 195, 114, 298], bgm: 'dp_road_c' },
    // (Snowpoint Temple and Regigigas, the era's last quest: addPostWar)
  },
  npcs: [
    { id: 'agent45', sp: 257, name: K('광복군 연락원 번치코', 'Liberation Army Courier Blaziken'), x: 22, y: 15, say: [{ text: K('광복군은 시안에서 미군과 함께 국내로 들어갈 훈련을 하고 있소. 우리 손으로 해방을 맞기 위해서요.', 'In Xi\'an the Liberation Army is training with the Americans to enter the country. So that we may meet liberation with our own hands.') }] },
    { id: 'docker45', sp: 62, name: K('부두 노동자 강챙이', 'Dockworker Poliwrath'), x: 10, y: 16, say: [{ text: K('쌀도 쇠도 사람도 이 부두에서 배에 실려 나갔소. 이제는 실어 갈 것도 남지 않았소.', 'Rice, metal and people were all shipped out from these docks. Now there is nothing left to ship.') }] },
    { id: 'teacher45', sp: 178, name: K('야학 선생 네이티오', 'Night-School Teacher Xatu'), x: 29, y: 12, say: [{ text: K('몰래 가르치던 우리글을 떳떳이 가르칠 날이 머지않았구나.', 'The day is not far off when I can teach our own letters openly, not in secret.') }] },
    { id: 'gull45', sp: 278, name: K('갈모매', 'Wingull'), x: 15, y: 21, wander: 3, say: [{ text: K('끼룩! 두만강 너머에 소련 군대가 모여들고 있대!', 'Kyuu! They say the Soviet army is gathering beyond the Tumen!') }] },
  ],
  main: [
    { do: 'talk', npc: 'agent45', log: K('광복군 연락원 번치코와 이야기하자', 'Talk to Liberation Army Courier Blaziken'), say: [
      { who: 257, name: K('광복군 연락원 번치코', 'Liberation Army Courier Blaziken'), text: K('포츠담 선언 소식은 들었소? 일본은 버티고 있지만 끝이 머지않았소.', 'Have you heard of the Potsdam Declaration? Japan is holding out, but the end is not far off.') },
      { who: 257, name: K('광복군 연락원 번치코', 'Liberation Army Courier Blaziken'), text: K('국내로 들어올 동지들이 지나갈 북쪽 산길을 살펴야 하오. 개마고원 산길을 사나운 포켓몬이 막고 있다 하오.', 'We must see to the northern mountain trail our comrades will take into the country. They say a fierce Pokémon is blocking the Kaema Plateau trail.') }] },
    { do: 'dungeon', d: 'gaema45', log: K('개마고원 산길을 끝까지 살피자', 'Scout the Kaema Plateau trail to its end') },
    { do: 'talk', npc: 'teacher45', log: K('야학 선생 네이티오와 이야기하자', 'Talk to Night-School Teacher Xatu'), say: [
      { who: 178, name: K('야학 선생 네이티오', 'Night-School Teacher Xatu'), text: K('선언문 여덟째 조항에 "카이로 선언은 이행될 것"이라고 적혀 있다는구나. 한국을 자유롭고 독립된 나라로 만들겠다던 그 약속 말이다.', 'They say the eighth paragraph of the declaration reads "the terms of the Cairo Declaration shall be carried out". The promise, that is, to make Korea free and independent.') },
      { who: 178, name: K('야학 선생 네이티오', 'Night-School Teacher Xatu'), text: K('약속은 남이 했지만, 그날을 맞을 준비는 우리가 해야지.', 'Others made the promise, but getting ready for that day is ours to do.') }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('포츠담에 모인 세 나라는 독일과 폴란드의 국경을 새로 그었다. 지도 위의 땅이 통째로 서쪽으로 옮겨졌다.', 'The three powers at Potsdam drew the borders of Germany and Poland anew. On the map, whole lands were moved to the west.') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('…땅이 울려. 대륙을 밧줄로 끌어 옮겼다는 거인, 레지기가스가 북쪽 선단신전에서 깨어나려 해!', '...The ground is humming. Regigigas, the giant said to have towed the continents with ropes, is about to wake in Snowpoint Temple to the north!') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('신전의 문은 레지락·레지아이스·레지스틸 셋이 함께 있어야 열려. 마을의 동료 명부에서 셋을 팀에 넣고 가자!', 'The temple door opens only with Regirock, Regice and Registeel together. Put the three in the team from the companion roster in town, and let\'s go!') }] },
    { do: 'dungeon', d: 'snowtemple', log: K('레지락·레지아이스·레지스틸을 팀에 넣고 선단신전에서 레지기가스를 만나자', 'With Regirock, Regice and Registeel in the team, meet Regigigas in Snowpoint Temple') },
  ],
  outro: [
    { who: 'narr', text: K('8월 6일과 9일, 히로시마와 나가사키에 원자 폭탄이 떨어졌다. 8월 8일에는 소련이 일본에 전쟁을 선포했다.', 'On August 6 and 9 atomic bombs fell on Hiroshima and Nagasaki. On August 8 the Soviet Union declared war on Japan.') },
    { who: 'narr', text: K('포츠담 선언이 나온 지 스무 날 뒤, 일본은 마침내 선언을 받아들였다. 광복의 날이 눈앞에 와 있었다.', 'Twenty days after the Potsdam Declaration, Japan at last accepted it. The day of liberation was at hand.') },
  ],
  side: [
    { id: 'ep1', title: K('숨겨 둔 우리말 교본', 'The Hidden Korean Primers'), kind: 'collect', item: 'hangulbook', n: 3, d: 'tumen45', reward: { money: 2600, exp: 2600 },
      desc: K('야학에서 쓸 우리말 교본 3권을 두만강 기슭 움막에 숨겨 두었어요. 찾아다 주세요.', 'Three Korean primers for the night school are hidden in a hut on the banks of the Tumen. Please bring them back.') },
    { id: 'ep2', title: K('산길의 포푸니', 'Sneasel on the Trail'), kind: 'defeat', sp: 215, n: 5, d: 'gaema45', reward: { money: 2400, exp: 2400 },
      desc: K('산길에서 짐을 채 가는 포푸니 5마리를 쫓아 주세요.', 'Drive off 5 Sneasel that snatch packs on the mountain trail.') },
  ],
};

// ---------------------------------------------------------------- the Sky Pillar (1988)
// 1988's last quest (1.43; from 1.5 to 1.42 a side place that rose once Groudon and Kyogre had clashed in Seoul, 1950,
// and stood in every era from then on): the Sky Pillar rises on the map with its keeper on floor 2, Rayquaza, circling
// over a world gathered in one place. It stands in 1997 too, for a team not yet joined by both. Since 1.25 Deoxys, which has been chasing it, comes down in the
// same place the moment Rayquaza falls (b.next, dungeon.js nextKeeper: the team gets everything back first); up to 1.24 it
// waited at a place of its own, Duwon. Both can be fought again until they join: with Rayquaza in the team, Deoxys waits on
// the top floor by itself. They never move on to later eras. A red meteorite then
// stands in town, where Deoxys changes Forme (town.js meteorTalk, game.js FORMES).
// Rayquaza (1.25): three forms and every stat 35% over 1.24's. Its own moves; Mega Rayquaza (no sprite exists for it: aura +
// name, as for Mewtwo); and last nothing but its great moves one after the other, every other one Dragon Ascent's walls of
// wind (content_k.js SIG.ascent).
// 1.53, the user's words: its second and third forms have 1.6 times the HP they had (a form's hp is a share of the form
// before it, so the second's alone raises both), and both really use Extreme Speed. Up to 1.52 the second only had it among
// its moves, where the AI, which goes by power, never picked it, and the third came to it after a whole Dragon Ascent, once or
// twice a fight. Now it is the second's signature move at two marks of its HP, the first of them early, and one of its
// ordinary turns in three (dungeon.js CHASE_ODDS), and the third opens with it and comes back to it after every two of the
// great moves
const RAYQUAZA = { sp: 384, lv: 72, lvMin: 66, lvUp: 4, hp: 2.0, atk: 0.8, cap: 0.34, buff: 1.35, retry: true, noWander: true, bgm: 'ba_secret2', moves: [200, 406, 245, 89], joinMoves: [200, 406, 245, 89],
  tele: { name: K('용의파동', 'Dragon Pulse'), every: 3, dmg: 0.36, pats: ['diamond', 'scope', 'cols', 'far'], type: 16,
    mix: [
      { name: K('용의파동', 'Dragon Pulse'), type: 16, dmg: 0.36, pats: ['bowtie', 'bombs', 'cols', 'far'] },
      { name: K('에어슬래시', 'Air Slash'), type: 2, dmg: 0.34, pats: ['rows', 'checker', 'rings', 'slash'] },
      { name: K('지진', 'Earthquake'), type: 4, dmg: 0.36, pats: ['near', 'lattice', 'quad'] },
    ] },
  sig: { use: [SIG.meteor], at: SIG_AT1 },
  revive: [
    { hp: 0.6 * 1.6, atk: 1.1, cap: 0.4, form: K('메가', 'Mega'), aura: '#7cffb0', moves: [200, 434, 245, 542], chaseMoves: [245], // (1.49: its Extreme Speed chases and cannot miss, dungeon.js chaseMove)
      msg: K('레쿠쟈가 쓰러지지 않는다! 하늘의 힘을 모아 메가진화했다!', 'Rayquaza will not fall! It gathers the power of the sky and Mega Evolves!'),
      line: [{ who: 384, name: K('레쿠쟈', 'Rayquaza'), text: K('……하늘이 내게 힘을 빌려준다. 끝까지 보여 다오!', '......The sky lends me its strength. Show me everything you have!') }],
      sig: { use: [XSPEED, SIG.gale, XSPEED, SIG.beam], at: [0.9, 0.68, 0.45, 0.22] },
      tele: [
        { name: K('역린', 'Outrage'), every: 2, dmg: 0.4, stagger: 1, pats: ['cone|cols', 'star', 'outer|rows', 'blocks'], type: 16, first: 2 },
        { at: 0.5, name: K('용성군', 'Draco Meteor'), every: 2, dmg: 0.44, stagger: 1, pats: ['random', 'quad|target', 'pinwheel|stripes', 'checker'], type: 16,
          msg: K('메가레쿠쟈가 하늘 끝에서 유성을 불러냈다!', 'Mega Rayquaza calls meteors down from the edge of the sky!') },
      ] },
    { hp: 0.7 * 1.15, atk: 1.1, def: 1.15, cap: 0.44, hold: 0.25, delta: true, form: K('화룡점정', 'Dragon Ascent'), aura: '#d8ffe8', // (1.49, the user's word: this form's HP 15% up (30% at first, then the user's second word))
      msg: K('메가레쿠쟈가 구름 위로 솟구쳤다! 델타스트림의 난기류가 비행 타입의 약점을 지운다! 화룡점정이 하늘을 가른다!', 'Mega Rayquaza soars above the clouds! Delta Stream\'s strong winds take away the weaknesses of its Flying type! Dragon Ascent splits the sky!'),
      line: [{ who: 384, name: K('레쿠쟈', 'Rayquaza'), text: K('……하늘 끝에서 내려오는 바람을 피할 수 있겠느냐!', '......Can you dodge the wind that comes down from the edge of the sky?') }],
      ult: { use: [XSPEED, SIG.ascent, SIG.meteor, XSPEED, SIG.ascent, SIG.gale, XSPEED, SIG.ascent, SIG.beam] } }, // (1.49: Extreme Speed among them, as Arceus's; 1.53: first, and after every two of them)
  ],
  say: [
    { who: 'narr', text: K('구름보다 높은 하늘기둥 꼭대기. 온 세계가 서울에 모인 날부터, 초록빛 용이 하늘을 맴돌고 있었다.', 'The top of the Sky Pillar, above the clouds. Ever since the whole world gathered in Seoul, a green dragon has been circling the sky.') },
    { who: 384, name: K('레쿠쟈', 'Rayquaza'), text: K('……갈라져 다투던 땅의 것들이 한자리에 모였구나. 그 맞잡은 손이 진짜인지, 하늘이 시험하겠다!', '......So the ones of the land, divided and quarrelling, have gathered in one place. The sky will test whether those joined hands are true!') },
    { who: 'partner', text: K('레쿠쟈야! 하늘 너머에서 다가오는 무언가를 막으려고 내려왔대. 쓰러뜨려도 두 번 일어설 거야! 화룡점정이 오면 돌풍의 벽이 칸칸이 날아오니까 벽의 빈틈으로 피하자!', "It's Rayquaza! It came down to stop something coming from beyond the sky. Even beaten it will rise twice! When Dragon Ascent comes, walls of wind fly in tile by tile, so get to the gap in each!") }],
  after: [{ who: 384, name: K('레쿠쟈', 'Rayquaza'), text: K('…좋다. 너희가 맞잡은 손은 거짓이 아니구나. …하늘 너머에서 무언가가 나를 쫓아왔다. 온다, 바로 지금!', '...Good. Your joined hands are no lie. ...Something from beyond the sky has been chasing me. It is coming. Now!') }],
  afterAlone: [{ who: 384, name: K('레쿠쟈', 'Rayquaza'), text: K('…좋다. 너희가 맞잡은 손은 거짓이 아니구나.', '...Good. Your joined hands are no lie.') }], // (Deoxys already with the team: nobody comes down after it)
  join: K('레쿠쟈가 긴 몸을 낮추었다. 함께 하늘을 날고 싶어 한다!', 'Rayquaza lowers its long body. It wants to fly with you!') };
// Deoxys shows all its Formes in one fight: Normal, the Attack Forme at half HP (dungeon.js bossPhase: forme), and on
// its second page the Speed Forme, which dodges (game.js FORMES eva). HP 40% over 1.24's.
const DEOXYS = { sp: 386, lv: 74, lvMin: 68, lvUp: 4, hp: 2.3 * 1.4, atk: 0.9, cap: 0.36, retry: true, noWander: true, bgm: 'ba_secret1', moves: [354, 94, 245, 276],
  tele: [
    { name: K('사이코부스트', 'Psycho Boost'), every: 3, dmg: 0.36, stagger: 1, pats: ['random', 'frame', 'target', 'bars'], type: 14, first: 2 },
    { at: 0.5, forme: 'a', name: K('사이코부스트', 'Psycho Boost'), every: 2, dmg: 0.42, stagger: 1, pats: ['scope', 'quad', 'far', 'checker|diamond', 'target'], type: 14,
      msg: K('테오키스가 어택폼으로 모습을 바꿨다! 공격이 한층 거세진다!', 'Deoxys changes into its Attack Forme! Its attacks grow fiercer!') },
  ],
  revive: { hp: 0.6, atk: 1.1, cap: 0.4, forme: 's', aura: '#ff8a5a',
    msg: K('테오키스가 쓰러지지 않는다! 스피드폼으로 바뀌어 다시 일어섰다! (공격이 잘 맞지 않는다)', 'Deoxys will not fall! It rises again in its Speed Forme! (attacks hit it less often)'),
    tele: [
      { name: K('사이코부스트', 'Psycho Boost'), every: 2, dmg: 0.4, stagger: 1, pats: ['ring|bowtie', 'random', 'checker|bombs', 'target|outer'], type: 14, first: 2 },
    ] },
  say: [
    { who: 'narr', text: K('하늘기둥 꼭대기에 붉은 별똥별이 내리꽂혔다! 깨진 운석 속에서 무언가가 일어선다!', 'A red shooting star slams into the top of the Sky Pillar! Something rises from the broken meteorite!') },
    { who: 386, name: K('테오키스', 'Deoxys'), text: K('……(우주에서 온 DNA 포켓몬이 하늘을 노려보며 몸을 바꾸기 시작한다!)', '......(The DNA Pokémon from space glares at the sky and begins to change its body!)') },
    { who: 'partner', text: K('레쿠쟈를 쫓아온 테오키스야! 싸우는 도중에 모습을 바꾼대. 조심해!', "It's Deoxys, the one that was chasing Rayquaza! It changes form in the middle of a fight. Careful!") }],
  after: [{ who: 386, name: K('테오키스', 'Deoxys'), text: K('……(테오키스의 몸에서 빛이 잦아들었다. 하늘을 바라보더니 조용히 고개를 끄덕인다.)', '......(The light in Deoxys\'s body fades. It looks up at the sky and quietly nods.)') }],
  join: K('테오키스가 너희 곁으로 내려왔다. 함께 가고 싶어 한다! (마을의 붉은 운석에서 모습을 바꿀 수 있다)', 'Deoxys comes down beside you. It wants to come along! (It can change Forme at the red meteorite in town)') };
RAYQUAZA.next = DEOXYS;
const SKY = {
  skypillar: { name: K('하늘기둥', 'Sky Pillar'), tiles: T.crystal, floors: 2, lv: [64, 68], legend: true, climb: true, mons: [333, 334, 357, 227, 22, 279, 337, 338, 343, 344], bgm: 'd_lake',
    tint: 'rgba(120,170,255,0.10)', get boss() { return got(384) && !got(386) ? DEOXYS : RAYQUAZA; } },
};
const SKY_NODES = [
  { id: 'skypillar', name: SKY.skypillar.name, lon: 127.73, lat: 35.34, d: 'skypillar' },
];
const METEOR = { id: 'meteor', sp: 386, name: K('붉은 운석', 'Red Meteorite'), x: 30, y: 9, role: 'meteor', when: () => got(386) };
// eras: where the Sky Pillar stands (1988 on); meteorEras: the towns that may hold Deoxys's meteorite (1950 on, as up
// to 1.42: a journey that Deoxys joined back then keeps the place where it changes Forme); open() tells whether the
// pillar has risen (content.js)
export function addSkyLine(eras, meteorEras, open) {
  SKY_NODES[0].when = () => open();
  for (const e of eras) {
    Object.assign(e.dungeons, SKY);
    for (const nodes of e.nodesS ? [e.nodesS, e.nodesN] : [e.nodes]) nodes.push(...SKY_NODES);
  }
  for (const e of meteorEras) for (const npcs of e.south ? [e.south.npcs, e.north.npcs] : [e.npcs]) npcs.push(METEOR);
}

// ---------------------------------------------------------------- 1988 and 1997 (1.43): the Korean line's new end
// 1988, the Seoul Olympics: the Sky Pillar is this era's last quest (Rayquaza, then Deoxys coming down after it; up
// to 1.42 a side place of the eras from 1950 on), and it stays on the map in 1997 for whoever has not been joined by
// both. 1997, the foreign-exchange crisis: Mt. Coronet and Arceus (1979's last quest up to 1.42) end the journey here.
// Their levels are set directly, like 1979's.
export const ERA_1988 = {
  year: 1988, years: '1987 – 1988', title: K('서울 올림픽', 'The Seoul Olympics'), sub: K('화합과 전진, 한자리에 모인 세계', 'Harmony and progress: a world in one place'),
  card: { set: T.crystal, mons: [384, 386, 78, 417] }, artProps: [], inn: 113, shop: 52,
  town: {
    name: K('서울 (1988)', 'Seoul (1988)'), bgm: 'city04_d', bgmN: 'city04_n', biome: 'modern', landmark: null, pearl: 'C03', // Oreburgh's streets (1940's Gyeongseong), a lifetime on
    houses: ['western', 'western', 'western', 'hanok', 'western', 'western', 'hanok', 'western'], props: ['pole', 'lamp', 'pole', 'lamp', 'crates', 'lamp'],
  },
  world: 'road_e',
  intro: [
    K('1987년 6월, 대통령을 직접 뽑게 해 달라는 시민들의 외침이 전국의 거리를 메웠다(6월 민주 항쟁). 6월 29일, 정부는 마침내 직선제를 받아들였다.', 'In June 1987 the streets of the whole country filled with citizens calling for the right to choose their own president (the June Democratic Struggle). On June 29 the government at last accepted direct elections.'),
    K('이듬해 1988년 9월 17일, 서울에서 제24회 올림픽이 열렸다. 1980년 모스크바와 1984년 로스앤젤레스 대회에는 동서 진영이 번갈아 빠졌지만, 서울에는 160개 가까운 나라가 함께 모였다.', 'The next year, on September 17, 1988, the Games of the 24th Olympiad opened in Seoul. East and West had stayed away in turn from Moscow in 1980 and Los Angeles in 1984, but close to 160 nations came together in Seoul.'),
    K('전쟁의 폐허에서 한 세대 만에 올림픽을 연 나라. 그러나 경기장 둘레에는 손님맞이를 이유로 삶터를 잃은 사람들도 있었다.', 'A country that hosted the Olympics a single generation after the ruins of war. Yet around the stadiums there were also people who lost their homes in the name of welcoming guests.'),
  ],
  nodes: [
    { id: 'town', name: K('서울', 'Seoul'), lon: 126.98, lat: 37.57 },
    { id: 'hanriver', name: K('한강 성화 봉송로', 'Torch Relay along the Han'), lon: 127.4, lat: 37.2, d: 'hanriver' },
    { mark: true, name: K('6월 민주 항쟁 (1987)', 'The June Struggle (1987)'), lon: 126.6, lat: 37.9, text: K('1987년 6월, 학생과 회사원, 상인까지 거리로 나와 대통령 직선제를 요구했다. 6월 29일 정부가 이를 받아들였다.', 'In June 1987 students, office workers and shopkeepers alike came out into the streets for direct presidential elections. On June 29 the government gave way.') },
    { mark: true, name: K('부산 수영만 (요트 경기)', 'Suyeong Bay, Busan (sailing)'), lon: 129.12, lat: 35.16, text: K('서울 올림픽의 요트 경기는 부산 수영만에서 열렸다.', 'The sailing events of the Seoul Olympics were held in Suyeong Bay, Busan.') },
  ],
  dungeons: {
    hanriver: { name: K('한강 성화 봉송로', 'Torch Relay along the Han'), tiles: T.plain, floors: 3, lv: [62, 66], mons: [418, 419, 54, 55, 183, 184, 396, 397, 278, 279, 441], bgm: 'dp_road_c' },
    // (the Sky Pillar: addSkyLine)
  },
  npcs: [
    { id: 'pachi88', sp: 417, name: K('자원봉사자 파치리스', 'Volunteer Pachirisu'), x: 22, y: 15, say: [{ text: K('세계에서 오신 손님들께 길을 안내하고 있어요. 자원봉사자만 2만 7천 명이 넘는답니다!', 'I show guests from all over the world the way. There are more than 27,000 of us volunteers!') }] },
    { id: 'rapidash88', sp: 78, name: K('성화 봉송 주자 날쌩마', 'Torchbearer Rapidash'), x: 10, y: 16, say: [{ text: K('그리스 올림피아에서 붙인 불을 제주에서 서울까지, 온 나라를 돌며 이어 달렸소.', 'We carried the flame lit at Olympia in Greece from Jeju to Seoul, running in relay all round the country.') }] },
    { id: 'minun88', sp: 312, name: K('넥타이 부대 마이농', 'Office Worker Minun'), x: 29, y: 12, wander: 2, say: [{ text: K('작년 6월에는 점심시간마다 넥타이를 맨 채 거리로 나갔지요. 그래서 우리 손으로 대통령을 뽑게 됐어요.', 'Last June we went out into the streets every lunch hour, neckties and all. That is how we came to choose our own president.') }] },
    { id: 'bidoof88', sp: 399, name: K('상계동 주민 비버니', 'Sanggye-dong Resident Bidoof'), x: 15, y: 21, wander: 3, say: [{ text: K('올림픽 손님을 맞는다고 우리 동네가 헐렸어요. 잔치 뒤편에 이런 사람들도 있었다는 걸 기억해 주세요.', 'Our neighbourhood was torn down to welcome the Olympic guests. Please remember there were people like us behind the festival.') }] },
  ],
  main: [
    { do: 'talk', npc: 'pachi88', log: K('자원봉사자 파치리스와 이야기하자', 'Talk to Volunteer Pachirisu'), say: [
      { who: 417, name: K('자원봉사자 파치리스', 'Volunteer Pachirisu'), text: K('어서 오세요! 곧 개막식이에요. 그런데 큰일이에요, 성화가 지나갈 한강 길에 야생 포켓몬이 잔뜩 몰려들었대요.', 'Welcome! The opening ceremony is almost here. But there is trouble: wild Pokémon have crowded onto the road along the Han where the torch is to pass.') },
      { who: 417, name: K('자원봉사자 파치리스', 'Volunteer Pachirisu'), text: K('성화 봉송 주자 날쌩마 님이 무사히 지나가도록 길을 열어 주실 수 있나요?', 'Could you clear the way so that Torchbearer Rapidash can get through safely?') }] },
    { do: 'dungeon', d: 'hanriver', log: K('한강 성화 봉송로를 끝까지 열자', 'Clear the torch relay route along the Han to its end') },
    { do: 'talk', npc: 'rapidash88', log: K('성화 봉송 주자 날쌩마에게 알리자', 'Tell Torchbearer Rapidash'), say: [
      { who: 78, name: K('성화 봉송 주자 날쌩마', 'Torchbearer Rapidash'), text: K('길이 열렸구려! 덕분에 성화가 잠실 주경기장까지 무사히 닿겠소.', 'The road is open! Thanks to you the flame will reach the main stadium at Jamsil safely.') },
      { who: 78, name: K('성화 봉송 주자 날쌩마', 'Torchbearer Rapidash'), text: K('이 불은 싸움을 멈추자는 약속이오. 오늘만큼은 동쪽도 서쪽도 한 운동장에 서는 거요.', 'This flame is a promise to lay down our quarrels. Today, at least, East and West stand on one field.') }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('1988년 9월 17일, 잠실 올림픽 주경기장. 성화가 타오르고, 굴렁쇠를 굴리는 소년이 고요한 운동장을 가로질렀다.', 'September 17, 1988, Jamsil Olympic Stadium. The cauldron was lit, and a boy rolling a hoop crossed the hushed field.') },
      { who: 'narr', text: K('주제가 "손에 손잡고"가 울려 퍼지고, 갈라졌던 세계가 서울에서 한자리에 모였다.', 'The theme song "Hand in Hand" rang out, and a divided world gathered in one place, in Seoul.') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('…어? 하늘을 봐! 성화가 타오르자 남쪽 지리산 위로 빛의 기둥이 솟았어. 하늘기둥이야!', "...Huh? Look at the sky! As the flame rose, a pillar of light went up over Mt. Jiri in the south. It's the Sky Pillar!") },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('초록빛 용 레쿠쟈가 그 위를 맴돌고 있어. 하늘 너머에서 붉은 별똥별이 다가오고 있대. 잔치가 끝나기 전에 가 보자!', "The green dragon Rayquaza is circling above it. They say a red shooting star is coming from beyond the sky. Let's go before the festival ends!") }] },
    { do: 'dungeon', d: 'skypillar', log: K('지리산 하늘기둥 꼭대기에서 레쿠쟈를 만나자', 'Meet Rayquaza at the top of the Sky Pillar on Mt. Jiri') },
  ],
  outro: [
    { who: 'narr', text: K('서울 올림픽은 열엿새 동안 이어졌고, 한국은 세계를 향해 문을 활짝 열었다.', 'The Seoul Olympics ran for sixteen days, and Korea opened its doors wide to the world.') },
    { who: 'narr', text: K('이듬해 베를린 장벽이 무너졌다. 그해 가을 서울에 모였던 세계는 갈라진 벽을 하나씩 넘기 시작했다.', "The next year the Berlin Wall came down. The world that had gathered in Seoul that autumn began to cross its walls, one after another.") },
  ],
  side: [
    { id: 'e88a', title: K('잃어버린 호돌이 배지', 'The Lost Hodori Pins'), kind: 'collect', item: 'hodoripin', n: 3, d: 'hanriver', reward: { money: 3400, exp: 3400 },
      desc: K('자원봉사자들이 나눠 주려던 호돌이 배지 3개가 한강 길에 떨어졌어요. 찾아 주세요.', 'Three Hodori pins the volunteers meant to hand out fell along the Han. Please find them.') },
    { id: 'e88b', title: K('성화 길의 브이젤', 'Buizel on the Torch Route'), kind: 'defeat', sp: 418, n: 5, d: 'hanriver', reward: { money: 3200, exp: 3200 },
      desc: K('성화 봉송로에 몰려든 브이젤 5마리를 진정시켜 주세요.', 'Calm 5 Buizel crowding the torch relay route.') },
  ],
};

export const ERA_1997 = {
  year: 1997, years: '1997 – 2001', title: K('외환 위기', 'The Foreign-Exchange Crisis'), sub: K('IMF 시대, 금을 모으는 손', 'The IMF years, and hands that gathered gold'),
  card: { set: T.rift, mons: [493, 483, 484, 113] }, artProps: [], inn: 242, shop: 52,
  town: {
    name: K('서울 (1997)', 'Seoul (1997)'), bgm: 'dp_city08', bgmN: 'dp_city08', biome: 'modern', landmark: null, pearl: 'C07', // Veilstone, the city of the department store
    houses: ['western', 'western', 'western', 'western', 'hanok', 'western', 'western', 'western'], props: ['pole', 'lamp', 'pole', 'lamp', 'crates', 'lamp'],
  },
  world: 'city03_d',
  intro: [
    K('1990년대 한국 경제는 빠르게 커졌지만, 많은 기업이 빚을 내어 몸집을 불렸고 금융 회사들은 해외에서 짧은 기간으로 빌린 돈에 기대고 있었다.', "Korea's economy grew fast in the 1990s, but many companies had swollen on debt, and financial firms leaned on money borrowed short-term from abroad."),
    K('1997년 한보와 기아 같은 큰 기업이 잇따라 무너지고 외환 보유액이 바닥을 드러냈다. 11월 21일, 정부는 국제통화기금(IMF)에 구제 금융을 신청했다.', 'In 1997 great firms such as Hanbo and Kia collapsed one after another and the foreign reserves ran dry. On November 21 the government asked the International Monetary Fund (IMF) for a bailout.'),
    K('수많은 회사가 문을 닫고 많은 사람이 일자리를 잃었다. 사람들은 이 시기를 "IMF 시대"라고 불렀다.', 'Countless companies shut down and many people lost their jobs. People called these years "the IMF era".'),
  ],
  nodes: [
    { id: 'town', name: K('서울', 'Seoul'), lon: 126.98, lat: 37.57 },
    { id: 'factory97', name: K('문 닫은 공장', 'The Shuttered Factory'), lon: 127.4, lat: 37.2, d: 'factory97' },
    { mark: true, name: K('금 모으기 운동 (1998)', 'The Gold Drive (1998)'), lon: 126.6, lat: 37.9, text: K('1998년 1월부터 약 351만 명이 장롱 속 금 227톤을 내놓았다. 나라의 빚을 갚는 데 보태기 위해서였다.', "From January 1998 some 3.51 million people brought out 227 tonnes of gold from their homes, to help pay the country's debt.") },
    { id: 'origin', name: K('천관산', 'Mt. Coronet'), lon: 126.93, lat: 34.55, d: 'origin', when: () => ERA_1997.main[S.step]?.d === 'origin' },
  ],
  dungeons: {
    factory97: { name: K('문 닫은 공장', 'The Shuttered Factory'), tiles: T.warehouse, floors: 3, lv: [66, 70], mons: [81, 82, 100, 101, 88, 89, 109, 110, 137, 52], bgm: 'd_ginlobby' },
    // the last quest (1979's up to 1.42): Mt. Coronet, four stages (FINALE): Palkia, Dialga, the Spear Pillar where the
    // Azure Flute they leave behind brings down the stairs, and the Hall of Origin at their top, where Arceus waits
    origin: { name: K('천관산', 'Mt. Coronet'), tiles: T.rift, floors: 4, lv: [66, 70], mons: [], bgm: 'd_mount2', climb: true, stages: FINALE,
      prize: { item: 'azureflute', flags: ['origin_palkia', 'origin_dialga'], say: [
        { who: CELEBI, name: K('세레비', 'Celebi'), text: K('펄기아와 디아루가가 남긴 빛이 모여 피리가 되었어! 천계의 피리야!', 'The light Palkia and Dialga left behind has gathered into a flute! It\'s the Azure Flute!') },
        { who: CELEBI, name: K('세레비', 'Celebi'), text: K('창기둥 꼭대기의 제단에서 불면, 시작의 방으로 가는 계단이 나타날 거야.', 'Play it at the altar on top of the Spear Pillar, and the stairs to the Hall of Origin will appear.') }] } },
  },
  npcs: [
    { id: 'persian97', sp: 53, name: K('은행원 페르시온', 'Bank Clerk Persian'), x: 22, y: 15, say: [{ text: K('환율이 1달러에 2천 원 가까이 치솟았어요. 이듬해에는 은행 다섯 곳이 문을 닫게 된답니다.', 'The exchange rate shot up to nearly 2,000 won to the dollar. Next year five banks will be closed down.') }] },
    { id: 'machamp97', sp: 68, name: K('공장 노동자 괴력몬', 'Factory Worker Machamp'), x: 10, y: 16, say: [{ text: K('이십 년을 다닌 공장이 하루아침에 문을 닫았소. 식구들에게는 아직 말도 못 꺼냈소.', 'The factory I worked at for twenty years closed overnight. I have not even been able to tell my family yet.') }] },
    { id: 'chansey97', sp: 113, name: K('금 모으기 창구의 럭키', 'Gold Drive Clerk Chansey'), x: 29, y: 12, say: [{ text: K('돌반지, 결혼반지, 금메달까지… 저마다 사연이 담긴 금을 들고 줄을 서셨어요.', 'First-birthday rings, wedding rings, even gold medals... People queued up with gold that each had its own story.') }] },
    { id: 'starly97', sp: 396, name: K('취업 준비생 찌르꼬', 'Job Seeker Starly'), x: 15, y: 21, wander: 3, say: [{ text: K('졸업은 했는데 사람을 뽑는 회사가 없어요. 그래도 포기하지 않을 거예요.', 'I have graduated, but no company is hiring. I am not giving up, though.') }] },
  ],
  main: [
    { do: 'talk', npc: 'persian97', log: K('은행원 페르시온과 이야기하자', 'Talk to Bank Clerk Persian'), say: [
      { who: 53, name: K('은행원 페르시온', 'Bank Clerk Persian'), text: K('나라의 달러가 바닥나서 IMF에서 돈을 빌리게 됐어요. 그 대신 온 나라가 허리띠를 아주 세게 졸라매야 한대요.', 'The country ran out of dollars and has to borrow from the IMF. In return, they say, the whole nation must tighten its belt very hard.') },
      { who: 53, name: K('은행원 페르시온', 'Bank Clerk Persian'), text: K('문 닫은 공장에 기계와 함께 남겨진 포켓몬들이 있대요. 일하던 분들이 걱정이 많으신데, 좀 살펴봐 주시겠어요?', 'They say Pokémon were left behind with the machines in a factory that shut down. The people who worked there are worried: would you take a look?') }] },
    { do: 'dungeon', d: 'factory97', log: K('문 닫은 공장을 끝까지 살펴보자', 'Look through the shuttered factory to its end') },
    { do: 'talk', npc: 'machamp97', log: K('공장 노동자 괴력몬에게 알리자', 'Tell Factory Worker Machamp'), say: [
      { who: 68, name: K('공장 노동자 괴력몬', 'Factory Worker Machamp'), text: K('녀석들이 무사하다니 다행이오. 기계는 멈췄어도, 함께 일한 정까지 멈춘 건 아니니까.', 'I am glad they are safe. The machines have stopped, but what we shared working together has not.') },
      { who: 68, name: K('공장 노동자 괴력몬', 'Factory Worker Machamp'), text: K('다들 힘들지만 주저앉지는 않을 거요. 나라 빚을 갚자고 금붙이를 들고 나오는 사람들 좀 보시오.', "These are hard days for everyone, but we will not sit down and give up. Look at the people bringing out their gold to pay the country's debt.") }] },
    { do: 'scene', say: [
      { who: 'narr', text: K('1998년 1월, 금 모으기 운동이 시작되었다. 약 351만 명이 돌반지와 결혼반지를 내놓아 금 227톤이 모였다.', 'In January 1998 the gold drive began. Some 3.51 million people gave their first-birthday rings and wedding rings, and 227 tonnes of gold were gathered.') },
      { who: 'narr', text: K('한국은 2001년 8월, 예정보다 3년 일찍 IMF에서 빌린 돈을 모두 갚았다. 그러나 일자리를 잃은 사람들의 겨울은 그보다 길었다.', 'In August 2001 Korea repaid all it had borrowed from the IMF, three years ahead of schedule. But the winter of those who had lost their jobs lasted longer than that.') }] },
    { do: 'talk', npc: 'chansey97', log: K('금 모으기 창구의 럭키와 이야기하자', 'Talk to Gold Drive Clerk Chansey'), say: [
      { who: 113, name: K('금 모으기 창구의 럭키', 'Gold Drive Clerk Chansey'), text: K('큰 금덩이가 아니어도 마음을 보태고 싶다는 분들이 정말 많아요.', 'So many people want to add what they can, even if it is no great lump of gold.') },
      { who: 113, name: K('금 모으기 창구의 럭키', 'Gold Drive Clerk Chansey'), text: K('어려울 때마다 이 땅의 사람들은 그렇게 서로 손을 내밀었지요. 아주 오래전부터요.', 'Whenever times were hard, the people of this land reached out to one another like this. Since long, long ago.') }] },
    { do: 'scene', say: [
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('…느껴져? 마지막 꽃잎이 남쪽 장흥의 천관산 꼭대기, 하늘의 관을 쓴 봉우리에서 빛나고 있어.', '...Do you feel it? The last petal is shining on the summit of Mt. Coronet in Jangheung, far to the south, the peak that wears the crown of heaven.') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('612년부터 1997년까지, 모든 시대의 시간이 그곳으로 모이고 있어. 그런데 산길을 펄기아와 디아루가가 지키고 있대.', 'From 612 to 1997, the time of every era is gathering there. But Palkia and Dialga are guarding the mountain path.') },
      { who: CELEBI, name: K('세레비', 'Celebi'), text: K('둘을 진정시키면 천계의 피리가 나타날 거야. 창기둥에서 그 피리를 불면… 아르세우스에게 가는 계단이 열려.', 'Calm them both and the Azure Flute will appear. Play it at the Spear Pillar... and the stairs to Arceus will open.') },
      { who: 'partner', text: K('여기까지 함께 온 모두의 마음을 보여 주자. 마지막 여행이야!', 'Let\'s show it the hearts of everyone who came this far with us. Our last journey!') }] },
    { do: 'dungeon', d: 'origin', final: true, log: K('천관산에서 펄기아와 디아루가를 넘어, 천계의 피리로 아르세우스를 만나자 (마지막 퀘스트)', 'On Mt. Coronet, get past Palkia and Dialga, then meet Arceus with the Azure Flute (the last quest)') },
  ],
  outro: [
    { who: 'narr', text: K('나라가 흔들릴 때마다 사람들은 서로의 손을 잡고 다시 일어섰다.', "Whenever the country shook, its people took one another's hands and stood up again.") },
    { who: 'narr', text: K('612년 살수에서 시작된 여행이 여기까지 왔다. 그러나 역사는 지금도 이어지고 있다.', 'The journey that began at the Salsu in 612 has come this far. But history goes on, even now.') },
  ],
  side: [
    { id: 'e97a', title: K('사물함의 금반지', 'Gold Rings in the Lockers'), kind: 'collect', item: 'goldring', n: 3, d: 'factory97', reward: { money: 3600, exp: 3600 },
      desc: K('금 모으기에 내려고 사물함에 넣어 둔 금반지 3개가 공장에 남아 있대요. 찾아 주세요.', 'Three gold rings kept in the lockers for the gold drive are still in the factory. Please find them.') },
    { id: 'e97b', title: K('멈춘 기계의 코일', 'Magnemite on the Stopped Machines'), kind: 'defeat', sp: 81, n: 5, d: 'factory97', reward: { money: 3400, exp: 3400 },
      desc: K('멈춘 기계에 달라붙은 코일 5마리를 진정시켜 주세요.', 'Calm 5 Magnemite clinging to the stopped machines.') },
  ],
};
