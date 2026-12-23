// Content and map checks for every era (not loaded by the game). From the console:
//   const c = await import('/dev/check.js'); await c.checkAll()   → { problems: [...], stats }
// Covers: story/quest references, sprites and moves, town reachability (NPCs, gate, exit),
// world-map nodes, and every dungeon floor (stairs / boss reachable from the start).
const PATS = ['cross', 'x', 'star', 'near', 'ring', 'far', 'outer', 'rows', 'cols', 'checker', 'quad', 'random', 'target', 'orbs',
  'slash', 'bars', 'diamond', 'rings', 'lattice', 'blocks', 'stripes', 'cone', 'bowtie', 'pinwheel', 'frame', 'scope', 'bombs']; // (the second row from 1.38)
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export async function checkAll(opts = {}) {
  const g = window.__game, { G, S } = g;
  const game = await import('/js/game.js'), pmd = await import('/js/pmd.js'), content = await import('/js/content.js');
  const { DEX, ITEMS } = game, { QITEMS } = content;
  const problems = [], stats = { towns: 0, floors: 0, eras: g.ERAS.length };
  const bad = (where, what) => problems.push(`${where}: ${what}`);
  const icons = new Map();
  const iconOk = async (sp) => {
    if (pmd.hasPmdSprite(sp)) return true;
    if (!icons.has(sp)) icons.set(sp, fetch(`/assets/poke/icon/${sp}.png`, { method: 'HEAD' }).then((r) => r.ok));
    return icons.get(sp);
  };
  const spOk = async (where, sp) => { if (!DEX.species[sp]) bad(where, `unknown species ${sp}`); else if (!(await iconOk(sp))) bad(where, `no sprite for ${sp}`); };
  const snap = JSON.stringify({ era: S.era, step: S.step, townKind: S.townKind, faction: S.faction, flags: S.flags, side: S.side });
  const party = S.party.slice(), roster = S.roster.slice();
  const pearl = await (await fetch('/assets/data/pearl.json')).json();
  const pearlFloor = async (code) => !!pearl.floors[code];
  const maps = await (await fetch('/assets/data/maps.json')).json(), korea = await (await fetch('/assets/data/worldmap.json')).json();

  for (let i = 0; i < g.ERAS.length; i++) {
    const e = g.ERAS[i], tag = `${e.year}`;
    S.era = i; if (e.faction && !S.faction) S.faction = 'south';
    const towns = [e.npcs, e.town2?.npcs || []];
    const npcIds = new Set(towns.flat().map((n) => n.id));
    // story references
    for (const [k, st] of e.main.entries()) {
      if (['talk', 'battle', 'spy'].includes(st.do) && !npcIds.has(st.npc)) bad(tag, `main ${k} talks to missing npc ${st.npc}`);
      if (['dungeon', 'battle'].includes(st.do) && !e.dungeons[st.d]) bad(tag, `main ${k} uses missing dungeon ${st.d}`);
      for (const sp of st.gift || []) await spOk(`${tag} gift`, sp);
    }
    for (const q of e.side) {
      if (q.d && !e.dungeons[q.d]) bad(tag, `side ${q.id} uses missing dungeon ${q.d}`);
      if (q.item && !ITEMS[q.item] && !QITEMS[q.item]) bad(tag, `side ${q.id} item ${q.item} missing`);
      if (q.to && !npcIds.has(q.to)) bad(tag, `side ${q.id} delivers to missing npc ${q.to}`);
      if (q.sp) await spOk(`${tag} side ${q.id}`, q.sp);
      if (q.floor && q.d && e.dungeons[q.d] && q.floor > e.dungeons[q.d].floors) bad(tag, `side ${q.id} floor ${q.floor} > ${e.dungeons[q.d].floors}`);
      // a defeat request's Pokémon must live where it sends the player (1940 London's Litwick lived only in the town
      // battle, which fields no wild foes)
      const qd = e.dungeons[q.d];
      if (q.kind === 'defeat' && qd && (qd.battle || !qd.mons?.includes(q.sp))) bad(tag, `side ${q.id}: ${q.sp} never appears in ${q.d}`);
    }
    for (const n of towns.flat()) await spOk(`${tag} npc ${n.id}`, n.sp);
    // world map
    const nodeD = new Set();
    // a world era's nodes sit on its region's map (data/maps.json), Korea's on the peninsula, in map pixels (scenes.js
    // WorldMap.pos; places that crowd one another are spread apart on screen by WorldMap.spot)
    const m = e.map ? maps[e.map] : korea, px = (n) => [(n.lon - m.lon0) / (m.lon1 - m.lon0) * m.w, (m.lat1 - n.lat) / (m.lat1 - m.lat0) * m.h];
    if (!m) bad(tag, `map ${e.map} missing`);
    else for (const n of e.nodes) {
      if (n.d) { nodeD.add(n.d); if (!e.dungeons[n.d]) bad(tag, `node ${n.id} → missing dungeon ${n.d}`); }
      const [x, y] = px(n);
      if (x < 4 || y < 4 || x > m.w - 4 || y > m.h - 4) bad(tag, `node ${n.id || n.name} off the map (${n.lon}, ${n.lat})`);
    }
    for (const n of [...(e.nodesS || []), ...(e.nodesN || [])]) if (n.d) nodeD.add(n.d); // 1950: each side's own map
    // dungeons
    for (const [id, d] of Object.entries(e.dungeons)) {
      if (!nodeD.has(id) && !d.fromTown) bad(tag, `dungeon ${id} has no map node`); // fromTown: entered from an NPC in town
      const set = pmd.tileSet(d.tiles); try { await set.ready; } catch (err) { /* reported below */ }
      if (!set.meta || !set.im.naturalWidth) bad(tag, `dungeon ${id} tileset ${d.tiles} failed to load`);
      for (const sp of [...d.mons, ...(d.rare ? [d.rare.sp] : [])]) await spOk(`${tag} ${id}`, sp);
      if (d.quest && !QITEMS[d.quest.item]) bad(tag, `dungeon ${id} quest item ${d.quest.item} missing`);
      // a staged dungeon (the finale, the Boss Tower): one stage a floor, each boss (or pair) set, Pearl floors present
      const stageBosses = (d.stages || []).flatMap((st) => [].concat(st.bosses || st.boss || []));
      if (d.stages) {
        if (d.stages.length !== d.floors) bad(tag, `${id} has ${d.stages.length} stages for ${d.floors} floors`);
        for (const [k, st] of d.stages.entries()) {
          if ([].concat(st.bosses || st.boss || []).some((b) => !b)) bad(tag, `${id} stage ${k + 1} boss not set`);
          if (st.layout && !(await pearlFloor(st.layout))) bad(tag, `${id} stage ${k + 1} layout ${st.layout} missing`);
          if (st.flute && !ITEMS[st.flute.item]) bad(tag, `${id} stage ${k + 1} flute item ${st.flute.item} missing`);
          if (st.tiles != null) { const s = pmd.tileSet(st.tiles); try { await s.ready; } catch (err) { /* below */ } if (!s.meta || !s.im.naturalWidth) bad(tag, `${id} stage ${k + 1} tileset ${st.tiles} failed to load`); }
        }
        if (d.prize && !ITEMS[d.prize.item]) bad(tag, `${id} prize ${d.prize.item} missing`);
      }
      const bosses = [d.boss, d.boss?.next, d.mid, ...stageBosses].filter(Boolean);
      for (const b of bosses) {
        await spOk(`${tag} ${id} boss`, b.sp);
        for (const m of b.moves || []) if (!DEX.moves[m]) bad(tag, `${id} boss move ${m} missing`);
        const teles = [b.tele, ...[].concat(b.revive || []).map((r) => r.tele)].flat().filter(Boolean);
        for (const t of teles) for (const p of [...t.pats, ...(t.mix || []).flatMap((m) => m.pats)]) for (const part of p.split('|')) if (!PATS.includes(part)) bad(tag, `${id} pattern ${part}`);
      }
      if (d.mid && d.mid.floor >= d.floors) bad(tag, `${id} mid-boss floor ${d.mid.floor} not before the last floor ${d.floors}`);
      if (!d.stages && d.floors > 4) bad(tag, `${id} has ${d.floors} floors (every dungeon ends at floor 4 at most)`); // since 1.8
      for (const b of bosses) for (const sg of [b.sig, ...[].concat(b.revive || []).map((r) => r.sig)].filter(Boolean)) {
        for (const u of sg.use.flat()) if (!u?.name || !['roar', 'rend', 'shadow', 'blades', 'pulse', 'void', 'sweep', 'storm', 'rain', 'hidden', 'wave', 'chase'].includes(u.kind)) bad(tag, `${id} signature move ${u?.name} of unknown kind ${u?.kind}`);
        if (!Array.isArray(sg.at) || !sg.at.length) bad(tag, `${id} signature move without HP marks`);
      }
      // the world line's map rules (1.19): a dungeon ends on floor 3, its boss a legend or one of the 600-total lines
      if (e.worldLine && !d.battle) {
        if (d.floors !== 3) bad(tag, `${id} has ${d.floors} floors (a world dungeon has 3)`);
        if (!d.boss || !(game.LEGENDS.has(d.boss.sp) || game.PSEUDO.has(d.boss.sp) || d.boss.pseudo)) bad(tag, `${id}: boss ${d.boss?.sp} is neither a legend nor on a 600-total line's tier`);
        // (1.20) a quest's boss is one of Pokémon Black's own legends, Hydreigon, or Shaymin or Manaphy where those run out;
        // (1.25) or one of Unova's strongest in a 600-total line's place (b.pseudo)
        const quest = e.main.some((s) => s.d === id), black = d.boss && (d.boss.sp === 494 || (d.boss.sp >= 638 && d.boss.sp <= 649));
        if (quest && d.boss && !black && !d.boss.pseudo && ![635, 492, 490, 151].includes(d.boss.sp)) bad(tag, `${id}: quest boss ${d.boss.sp} is not of Pokémon Black (nor Hydreigon, Shaymin, Manaphy, Mew)`);
      }
      // one legend to a place (a staged dungeon holds its own on purpose: the finale's three, the Boss Tower's pairs),
      // Regigigas only in the Regi line after 1945, and Darkrai nowhere before 1979
      const legs = [d.mid, d.boss].filter((b) => b && game.LEGENDS.has(b.sp));
      if (legs.length > 1) bad(tag, `${id} holds ${legs.length} legends (${legs.map((b) => b.sp).join(', ')})`);
      if (e.year < 1945 && legs.some((b) => b.sp === 486)) bad(tag, `${id}: Regigigas before 1945`);
      if (e.year < 1979 && (bosses.some((b) => b.sp === 491) || d.mons.includes(491))) bad(tag, `${id}: Darkrai before 1979`);
    }
  }
  // towns: every NPC, the gate and the exit reachable from where the player stands
  for (let i = 0; i < g.ERAS.length; i++) {
    const e = g.ERAS[i];
    for (const kind of e.town2 ? [1, 2] : [1]) {
      S.era = i; S.townKind = kind; S.townPos = null; S.lastNode = 'town';
      let t;
      try { t = new g.Town(kind); } catch (err) { bad(`${e.year} town${kind}`, `failed: ${err.message}`); continue; }
      stats.towns++;
      const seen = new Set([t.py * t.W + t.px]), q = [[t.px, t.py]];
      const free = (x, y) => x >= 0 && y >= 0 && x < t.W && y < t.H && !t.solid[y][x] && !t.onGate(x, y) && !t.npcs.some((n) => n.role !== 'police' && n.x === x && n.y === y); // constables walk on
      // constables: three pairs in every town from 1905 to 1944 but the base and Chongqing, none anywhere else
      const cops = t.npcs.filter((n) => n.role === 'police').length, want = ((e.year >= 1905 && e.year < 1945) || e.occupied) && (kind === 2 ? e.town2 : e.town).police !== false ? 6 : 0;
      if (cops !== want) bad(`${e.year} town${kind}`, `${cops} constables (want ${want})`);
      while (q.length) {
        const [x, y] = q.shift();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, k = ny * t.W + nx;
          if (!seen.has(k) && free(nx, ny)) { seen.add(k); q.push([nx, ny]); }
        }
      }
      const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((y + dy) * t.W + x + dx));
      for (const n of t.npcs) if (!near(n.x, n.y)) bad(`${e.year} town${kind}`, `npc ${n.id} (${n.name}) unreachable at ${n.x},${n.y}`);
      if (t.gate && ![0, 1].some((ox) => near(t.gate.tx + ox, t.gate.ty + 1) || near(t.gate.tx + ox, t.gate.ty))) bad(`${e.year} town${kind}`, 'time gate unreachable');
      if (!t.exitTiles.some(([x, y]) => seen.has(y * t.W + x))) bad(`${e.year} town${kind}`, 'exit unreachable');
    }
  }
  // dungeons: every floor generated a few times; stairs (or the boss) must be reachable
  const tries = opts.tries ?? 2;
  for (let i = 0; i < g.ERAS.length; i++) {
    const e = g.ERAS[i];
    S.era = i;
    for (const [id, d] of Object.entries(e.dungeons)) {
      const main = e.main.findIndex((st) => ['dungeon', 'battle'].includes(st.do) && st.d === id);
      S.step = main >= 0 ? main : 0; S.flags = {}; S.side = {};
      S.party = party.slice(); S.roster = roster.slice(); S.homeParty = null;
      let dg;
      try { dg = new g.Dungeon(id); } catch (err) { bad(`${e.year} ${id}`, `failed: ${err.message}`); continue; }
      for (let f = 1; f <= d.floors; f++) for (let k = 0; k < tries; k++) {
        try { dg.floor = f; dg.newFloor(); } catch (err) { bad(`${e.year} ${id} F${f}`, `newFloor failed: ${err.message}`); break; }
        stats.floors++;
        const p = dg.player, target = dg.boss || null, st = dg.stage;
        if (st && dg.bosses.length !== [].concat(st.bosses || st.boss || []).length) bad(`${e.year} ${id} F${f}`, `${dg.bosses.length} bosses for its stage`);
        const way = dg.stairs || dg.altar; // the Spear Pillar: the altar, where the flute brings the stairs down
        const goal = target ? (x, y) => Math.max(Math.abs(x - target.x), Math.abs(y - target.y)) <= 1 : way ? (x, y) => x === way[0] && y === way[1] : null;
        if (!goal) { bad(`${e.year} ${id} F${f}`, 'no stairs and no boss'); continue; }
        if (dg.altar && !dg.walk(...dg.lightAt)) bad(`${e.year} ${id} F${f}`, 'the stairs of light stand on no floor');
        const seen = new Set([p.y * 1000 + p.x]), q = [[p.x, p.y]];
        let ok = false;
        while (q.length && !ok) {
          const [x, y] = q.shift();
          if (goal(x, y)) ok = true;
          for (const [dx, dy] of DIRS8) {
            const nx = x + dx, ny = y + dy, key = ny * 1000 + nx;
            if (!seen.has(key) && dg.canStep(x, y, dx, dy)) { seen.add(key); q.push([nx, ny]); }
          }
        }
        if (!ok) bad(`${e.year} ${id} F${f}`, `${target ? 'boss' : 'stairs'} unreachable from the start`);
      }
      dg.restoreCrew?.();
    }
  }
  S.party = party; S.roster = roster; S.homeParty = null;
  Object.assign(S, JSON.parse(snap));
  G.overlays.length = 0;
  return { problems, stats };
}
