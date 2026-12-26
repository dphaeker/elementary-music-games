const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const context = vm.createContext({ document: { createElement: () => ({ setAttribute() {}, addEventListener() {}, append() {} }) }, console, Object });
context.window = context;
for (const f of ['glyphs.js', 'ui.js', 'audio.js', 'games/rhythm.js', 'notation.js', 'games/beats.js', 'games/instruments.js', 'games/form.js', 'games/compose.js', 'games/notes.js', 'games/echo.js', 'games/ears.js', 'games/signals.js', 'games/songs.js', 'games/ear-games.js', 'games/works.js', 'games/more-works.js', 'games/composers.js', 'games/launcher.js', 'games/jam-songs.js', 'games/jam.js', 'games/defense.js', 'course-units.js', 'course.js', 'ear-course.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../public', f), 'utf8'), context);
const { DefenseGame, Sound, JamGame, JAM_SONGS, LauncherGame, RhythmGame, NotesGame, BeatsGame, InstrumentsGame, FormGame, ComposeGame, Course, EarGames, EarCourse, SONGS, EchoGame, EarsGame, SignalsGame, ComposersGame, WORKS, PEOPLE } = vm.runInContext('({ DefenseGame, Sound, JamGame, JAM_SONGS, LauncherGame, RhythmGame, NotesGame, BeatsGame, InstrumentsGame, FormGame, ComposeGame, Course, EarGames, EarCourse, SONGS, EchoGame, EarsGame, SignalsGame, ComposersGame, WORKS, PEOPLE })', context);

test('every rhythm pattern fills two four-beat measures', () => {
  for (const { parts, focus } of RhythmGame.levels) for (let i = 0; i < 300; i++) {
    const p = RhythmGame.makePattern(parts, focus);
    let at = 0;
    for (const n of p) { assert.ok(Math.abs(n.at - at) < 1e-9); assert.ok(!(n.at < 4 && n.at + n.beats > 4.001)); at += n.beats; }
    assert.ok(Math.abs(at - 8) < 1e-9);
  }
});
test('rhythm judging', () => {
  const p = [{ type: 'quarter', at: 0, beats: 1 }, { type: 'quarter-rest', at: 1, beats: 1, rest: true }, { type: 'half', at: 2, beats: 2 }];
  assert.equal(RhythmGame.judge(p, [0.02, 1.95], 1).score, 1);
  assert.equal(RhythmGame.judge(p, [0.15, 2], 1).score, 0.85);
  assert.equal(RhythmGame.judge(p, [], 1).score, 0);
  const extra = RhythmGame.judge(p, [0, 1.2, 2], 1);
  assert.equal(extra.score, 0.875);
  assert.equal(extra.marks[1], 0);
  assert.equal(RhythmGame.judge(p, Array.from({ length: 40 }, (_, i) => i / 10), 1).score, 0); // mashing does not pay
});
test('note rounds never repeat back to back', () => {
  for (const { notes } of NotesGame.levels.slice(0, 5)) for (let i = 0; i < 200; i++) {
    const r = NotesGame.makeRounds(notes);
    assert.equal(r.length, 12);
    r.forEach((n, j) => assert.notEqual(n, r[j - 1]));
  }
});
test('composer questions are well formed', () => {
  ComposersGame.BANK.forEach((bank, i) => {
    assert.equal(ComposersGame.makeRounds(i + 1).length, 10);
    for (const q of bank) {
      assert.ok(q.choices.length >= 3 && new Set(q.choices).size === q.choices.length, q.prompt);
      assert.ok(q.explain && ComposersGame.skillName(q.skill), q.prompt);
      if (q.tune) assert.ok(WORKS.some(w => w.id === q.tune), q.tune);
    }
  });
});
test('works hold playable MIDI notes', () => {
  assert.equal(new Set(WORKS.map(w => w.id)).size, WORKS.length);
  for (const w of WORKS) {
    assert.ok(PEOPLE[w.composer] || w.by, w.id);
    const seconds = Math.max(...w.notes.map(n => n[1] + n[2])) * 60 / w.bpm;
    assert.ok(seconds > 8 && seconds < 20, `${w.id} lasts ${seconds}s`);
    for (const [midi, at, length, part] of w.notes) assert.ok(midi >= 28 && midi <= 96 && at >= 0 && length > 0 && w.parts[part], w.id);
  }
});
test('echo tunes have the right length and stay on nearby pads', () => {
  for (const { pads, lengths, reach = 2 } of EchoGame.levels) for (const length of lengths) for (let i = 0; i < 50; i++) {
    const tune = EchoGame.makeTune(pads.length, length, reach);
    assert.equal(tune.length, length);
    tune.forEach((p, j) => assert.ok(p >= 0 && p < pads.length && (!j || Math.abs(p - tune[j - 1]) <= reach)));
  }
});
test('ear training sounds match their answers', () => {
  const at = n => EarsGame.SCALE.indexOf(n);
  for (let i = 0; i < 100; i++) for (const { kind, phrase } of EarsGame.makeRounds(1)) {
    const move = at(phrase[1][0]) - at(phrase[0][0]);
    assert.equal(kind, move > 0 ? 'higher' : move < 0 ? 'lower' : 'same');
  }
  for (const { phrase } of EarsGame.makeRounds(2)) assert.ok(phrase.every(p => at(p[0]) >= 0));
  assert.equal(EarsGame.makeRounds(3).length, 10);
});
test('sign questions offer four different answers including the right one', () => {
  for (const level of [1, 2, 3]) for (const { id, options } of SignalsGame.makeRounds(level)) {
    assert.equal(new Set(options).size, 4);
    assert.ok(options.includes(id));
  }
});
test('measures add up and the missing note fits', () => {
  const sum = items => items.reduce((n, i) => n + (i === '?' ? 0 : BeatsGame.BEATS[i]), 0);
  for (let i = 0; i < 100; i++) {
    for (const r of BeatsGame.makeRounds(2)) if (r.items) assert.equal(sum(r.items), r.top);
    for (const r of BeatsGame.makeRounds(3)) assert.equal(sum(r.items) + BeatsGame.BEATS[r.missing], r.top);
  }
});
test('instrument questions have one right family member', () => {
  for (let i = 0; i < 50; i++) for (const r of InstrumentsGame.makeRounds(2)) if (r.kind === 'find')
    assert.equal(r.options.filter(o => InstrumentsGame.familyOf(o) === InstrumentsGame.familyOf(r.id)).length, 1);
  assert.equal(InstrumentsGame.makeRounds(3).length, 10);
});
test('form sections all last four beats and differ', () => {
  for (const tune of FormGame.TUNES) {
    for (const part of Object.values(tune)) assert.equal(part.reduce((n, p) => n + p[1], 0), 4);
    assert.equal(new Set(Object.values(tune).map(p => JSON.stringify(p))).size, 3);
  }
});
test('song goals can all be met, and an empty song meets none', () => {
  const songs = ['13053201', '1305320213045321', '134015421340'];
  songs.forEach((song, i) => {
    const full = [...song].map(Number);
    if (i === 2) full[11] = full[3] = 1;
    assert.ok(ComposeGame.check(i + 1, full).every(Boolean), `level ${i + 1}: ${ComposeGame.check(i + 1, full)}`);
    assert.ok(!ComposeGame.check(i + 1, full.map(() => 0)).some(Boolean));
  });
});
test('every course only points at missions that exist, and together they use every one', () => {
  const games = { rhythm: RhythmGame, beats: BeatsGame, notes: NotesGame, echo: EchoGame, ears: EarsGame, signals: SignalsGame, instruments: InstrumentsGame, form: FormGame, composers: ComposersGame, compose: ComposeGame, launcher: LauncherGame, defense: DefenseGame, jam: JamGame, ...Object.fromEntries(EarGames.list.map(g => [g.id, g])) };
  const used = new Set();
  for (const grade of Course.GRADES) {
    const { UNITS, check } = Course.of(grade);
    assert.equal(UNITS.length, 9);
    assert.equal(check.levels.length, Course.FINAL);
    for (const u of UNITS) {
      const where = `grade ${grade}, ${u.title}`;
      for (const [id, level] of [...u.missions, ...(u.extra || [])]) { assert.ok(games[id].levels[level - 1], `${where}: ${id} ${level}`); used.add(`${id}-${level}`); }
      for (const [id] of u.sources) assert.equal(typeof games[id].questions, 'function', id);
      assert.ok(u.sources.reduce((n, s) => n + s[2], 0) + u.concepts.length >= 10, where);
      for (const c of u.concepts) { assert.equal(new Set(c.choices).size, 4, c.prompt); assert.ok(c.explain); }
    }
  }
  for (const [id, g] of Object.entries(games)) if (!g.ear) g.levels.forEach((_, i) => assert.ok(used.has(`${id}-${i + 1}`), `${id} ${i + 1} is not in a course`));
});
test('hand-written questions have four different answers and a named skill', () => {
  const banks = [[InstrumentsGame, InstrumentsGame.BANKS], [ComposersGame, ComposersGame.ERAS]];
  for (const [game, levels] of banks) for (const { bank } of Object.values(levels)) {
    assert.ok(bank.length >= 12);
    for (const q of bank) {
      assert.equal(new Set(q.choices).size, 4, q.prompt);
      assert.ok(game.skillName(q.skill) && q.explain, q.prompt);
      if (q.tune) assert.ok(WORKS.some(w => w.id === q.tune), q.tune);
    }
  }
});
test('jam songs have full measures, and the tune fits every chord change', () => {
  JAM_SONGS.forEach((song, i) => {
    const measures = song.tune.split('|'), length = m => m.trim().split(/\s+/).reduce((n, t) => n + eval(t.split(':')[1]), 0);
    assert.equal(measures.length, song.chords.length, song.title);
    measures.forEach((m, n) => assert.ok(Math.abs(length(m) + (n === measures.length - 1 && song.pickup ? length(song.pickup) : 0) - song.beats) < 0.01 || (n === measures.length - 1 && Math.abs(length(m) - song.beats) < 0.01), `${song.title}, measure ${n + 1}`));
    // Over each stretch of one chord, notes that belong to the chord (or its 7th) fill at least half of the tune.
    const { slots, notes, used, total } = JamGame.chart(i + 1), size = song.beats, spans = [];
    song.chords.forEach((entry, m) => entry.split(' ').forEach((c, k, parts) => { const at = m * size + k * size / parts.length; if (spans.at(-1)?.c !== c) spans.push({ c, at }); }));
    const fits = { 1: [0, 4, 7], 2: [2, 5, 9, 0], 4: [5, 9, 0], 5: song.by ? [7, 11, 2, 5, 9] : [7, 11, 2, 5], 6: [9, 0, 4] }; // Strauss writes the 9th over the 5 chord
    spans.forEach((span, k) => {
      const end = spans[k + 1]?.at ?? song.chords.length * size; let good = 0, all = 0;
      for (const n of notes) { const shared = Math.min(end, n.at + n.beats) - Math.max(span.at, n.at); if (shared > 0.01) { all += shared; if (fits[span.c].includes((n.half + 24) % 12)) good += shared; } }
      assert.ok(good >= all * 0.499, `${song.title}, beat ${span.at}: ${good} of ${all}`);
    });
    assert.deepEqual([...new Set(slots.map(s => s.chord))].sort().join(), [...used].join());
    // Classical works name their composer and have no words. Every other song has a word for each note.
    assert.ok(song.by ? song.from && notes.every(n => !n.word) : notes.every(n => n.word), song.title);
    assert.ok(slots.length >= 16 && slots.at(-1).at < total && song.grade >= 3 && song.grade <= 8);
    for (const s of slots) if (s.hidden) assert.ok(s.hidden[0] === s.chord && s.hidden[1] !== s.chord && used.includes(s.hidden[1]));
  });
  assert.deepEqual([...new Set(JAM_SONGS.flatMap(s => s.chords.join(' ').split(' ')))].sort().join(), '1,2,4,5,6');
  assert.equal(fs.readFileSync(path.join(__dirname, '../public/backend.js'), 'utf8').match(/jam: (\d+)/)[1], String(JAM_SONGS.length));
});
test('jam scoring needs the right chord at the right time', () => {
  const { slots } = JamGame.chart(1), beat = 0.6;
  assert.equal(JamGame.nearest(slots, 0.1, beat), 0);
  assert.equal(JamGame.nearest(slots, 1.2, beat), -1);
  assert.equal(JamGame.grade(slots[0], '1', 0.05, beat), 1);
  assert.equal(JamGame.grade(slots[0], '1', 0.2, beat), 0.8);
  assert.equal(JamGame.grade(slots[0], '5', 0, beat), 0);
  slots.forEach(s => { s.points = 1; }); assert.ok(Math.abs(JamGame.score(slots) - 1) < 1e-9);
  slots.forEach(s => { s.points = s.chord === '1' ? 1 : 0; }); assert.ok(Math.abs(JamGame.score(slots) - 0.5) < 1e-9); // only ever pressing 1
});
test('launcher waves have one right card and a named skill', () => {
  const named = key => [RhythmGame, NotesGame, SignalsGame, ...EarGames.list].some(g => g.skillName(key));
  LauncherGame.levels.forEach((_, i) => {
    for (let n = 0; n < 25; n++) {
      const waves = LauncherGame.rounds(i + 1);
      assert.equal(waves.length, 12);
      for (const w of waves) {
        assert.ok([3, 4].includes(w.cards.length), w.prompt); // the easiest listening waves have three
        assert.equal(new Set(w.cards).size, w.cards.length, w.prompt);
        assert.ok(w.cards[w.answer] && w.explain && named(w.skill), `${w.prompt} ${w.skill}`);
        assert.ok(w.cards.every(c => /viewBox="0 0 [\d.]+ [\d.]+"/.test(c)));
      }
    }
  });
});
test('harder songs can meet every goal, and an empty song meets none', () => {
  const songs = { 4: '1231123154301231', 5: '1231123154531231', 6: '1543234512345421', 7: '1236543512367531', 8: '1235465457253211' };
  for (const [level, song] of Object.entries(songs)) {
    const tune = [...song].map(Number), goals = ComposeGame.levels[level - 1].goals;
    ComposeGame.check(level, tune).forEach((met, i) => assert.ok(met, `level ${level}: ${goals[i][0]}`));
    assert.ok(!ComposeGame.check(level, tune.map(() => 0)).some(Boolean), `level ${level} empty`);
  }
});

const earRounds = f => { for (const g of EarGames.list) for (let level = 1; level <= 6; level++) for (let i = 0; i < 30; i++) f(g, level, g.rounds(level)); };
const sound = o => JSON.stringify(o.phrase.map(([n, at]) => [n, at]));
test('every ear training question has one right answer that can be heard', () => {
  earRounds((g, level, rounds) => {
    assert.equal(rounds.length, 10);
    for (const r of rounds) {
      const where = `${g.id} level ${level}`;
      assert.ok(r.options.length >= 2 && r.options[r.answer], where);
      assert.equal(new Set(r.options.map(o => o.text || o.html)).size, r.options.length, `${where}: answers look different`);
      assert.equal(new Set(r.options.map(sound)).size, r.options.length, `${where}: answers sound different`);
      if (g.id !== 'chords') assert.equal(sound(r), sound(r.options[r.answer]), `${where}: the right answer is what plays`);
      assert.ok(g.skillName(r.skill), `${where}: ${r.skill}`);
      assert.match(r.skill, /^[a-z0-9-]{1,30}$/i);
      for (const [notes] of r.phrase) for (const n of [].concat(notes)) assert.ok(n === 'tick' || (Number.isInteger(n) && n >= 40 && n <= 86), `${where}: note ${n}`);
    }
  });
});
test('every song starts with the interval it teaches', () => {
  const kinds = new Set();
  for (const s of SONGS) {
    assert.equal(s.to - s.from, EarGames.INTERVALS[s.interval][0] * (s.way === 'down' ? -1 : 1), s.title);
    if (s.pair) assert.equal(s.notes.length, 2, s.title);
    if (s.way === 'up') kinds.add(s.interval);
  }
  assert.equal(kinds.size, 12);
});
test('interval and chord questions are built from the right half steps', () => {
  const game = id => EarGames.list.find(g => g.id === id), size = p => { const [a, b] = p.slice(-2).flatMap(x => x[0]); return Math.abs(b - a); };
  for (let level = 1; level <= 6; level++) for (let i = 0; i < 50; i++) {
    for (const r of game('intervals').rounds(level)) level < 3 ? assert.ok(EarGames.MOVES[r.kind][1].includes(size(r.phrase)), r.kind) : assert.equal(size(r.phrase), EarGames.INTERVALS[r.kind][0]);
    if (level > 2) for (const r of game('chords').rounds(level)) { const [notes] = r.phrase[0]; assert.deepEqual(notes.map(n => n - notes[0]), EarGames.CHORDS[r.kind][0]); }
  }
});
test('dictation rhythms fill four beats and wrong answers start notes at other times', () => {
  const g = EarGames.list.find(x => x.id === 'dictation');
  for (let level = 1; level <= 6; level++) for (const r of [...g.rounds(level), ...g.rounds(level)]) {
    assert.equal(r.options.length, level === 1 ? 2 : level === 2 ? 3 : 4);
    for (const o of r.options) assert.ok(Math.abs(o.cells.flatMap(c => EarGames.CELLS[c]).reduce((a, b) => a + b, 0) - 4) < 1e-9);
    assert.equal(new Set(r.options.map(o => EarGames.onsets(o.cells).join())).size, r.options.length);
  }
});

// Melody Defense: plays a whole level. shop(level, wave, tune, towers, coins, trial) buys towers before each melody and returns the coins left.
function defend(level, shop) {
  const { waves, coins: purse } = DefenseGame.levels[level - 1], towers = [];
  let coins = purse, stopped = 0, all = 0;
  waves.forEach((_, w) => {
    const tune = DefenseGame.melody(level, w), trial = list => {
      const war = DefenseGame.battle(level, w, tune); let won = 0;
      for (let k = 0; k < 2000 && !DefenseGame.over(war); k++) for (const e of DefenseGame.step(war, list)) if (e.out) won += DefenseGame.reward(e.note);
      assert.ok(DefenseGame.over(war));
      const out = war.notes.filter(n => n.health <= 0).length;
      return { out, all: war.notes.length, won, worn: war.notes.reduce((s, n) => s + 1 - Math.max(0, n.health) / n.full, 0) };
    };
    coins = shop(level, tune, towers, coins, trial);
    assert.ok(coins >= 0 && towers.length <= DefenseGame.PADS.length);
    const r = trial(towers); stopped += r.out; all += r.all; coins += r.won + (r.out === r.all ? DefenseGame.SAVED : 0);
  });
  return stopped / all;
}
const any = list => list[Math.floor(Math.random() * list.length)];
const freePads = towers => DefenseGame.PADS.map((_, i) => i).filter(i => !towers.some(t => t.pad === i));
const oneOfEach = (level, tune, towers, coins) => {
  for (const length of DefenseGame.levels[level - 1].lengths) if (!towers.some(t => t.length === length) && DefenseGame.COST[length] <= coins) { coins -= DefenseGame.COST[length]; towers.push({ pad: any(freePads(towers)), length, name: any([...'CDEFGAB']), loud: 1 }); }
  return coins;
};
// Reads the melody and tries many ideas before spending, like a very careful player.
const careful = (level, tune, towers, coins, trial) => {
  const names = [...new Set(tune.notes.map(n => n.name))], value = list => { const r = trial(list); return r.out + r.worn; };
  for (let now = value(towers), k = 0; k < 40 && now < tune.notes.length * 2 - 1e-6; k++) {
    let best = null;
    for (let i = 0; i < 40; i++) {
      const next = towers.map(t => ({ ...t })), way = Math.random(); let cost;
      if (way < 0.55 && freePads(next).length) { const length = any(DefenseGame.levels[level - 1].lengths); cost = DefenseGame.COST[length]; next.push({ pad: any(freePads(next)), length, name: any(names), loud: 1 }); }
      else if (!next.length) continue;
      else { const t = any(next); if (way < 0.8) { if (t.loud > 2) continue; cost = DefenseGame.COST[t.length]; t.loud++; } else { cost = 5; t.name = any(names); } }
      if (cost > coins) continue;
      const gain = (value(next) - now) / cost; if (gain > 1e-6 && (!best || gain > best.gain)) best = { gain, next, cost };
    }
    if (!best) break;
    towers.splice(0, towers.length, ...best.next); coins -= best.cost; now = value(towers);
  }
  return coins;
};
test('Melody Defense needs more than one of each tower, and careful play can win', () => {
  assert.equal(Math.max(...['0.5', '1', '1.5', '2', '3', '4'].map(l => DefenseGame.COST[l])), DefenseGame.COST['0.5']); // eighth note towers cost the most, except for sixteenths
  DefenseGame.levels.forEach(({ title, match }, i) => {
    const level = i + 1, average = shop => { let sum = 0; for (let k = 0; k < 20; k++) sum += defend(level, shop); return sum / 20; };
    const plain = average(oneOfEach), tries = [];
    while (tries.length < 4 && !(tries.at(-1) > 0.85)) tries.push(defend(level, careful)); // the careful player guesses, so it gets a few tries
    const best = Math.max(...tries);
    if (process.env.SHOW) console.log(title, 'one of each', plain.toFixed(2), 'careful', best.toFixed(2));
    assert.ok(plain < 0.75, `${title}: one of each stops ${plain}`);
    assert.ok(best > 0.85, `${title}: careful play stops ${best}`);
    match.forEach(kind => assert.ok(DefenseGame.skillName(`defense-${kind}`)));
  });
});
test('Melody Defense towers fire in time with their note length, and every hit does damage', () => {
  const tune = DefenseGame.melody(3, 0);
  for (const length of ['0.5', '1', '2', '4']) {
    const war = DefenseGame.battle(3, 0, tune), tower = { pad: 0, length, name: 'B', loud: 1 }; // no B in this melody
    let hits = 0;
    while (!DefenseGame.over(war)) for (const e of DefenseGame.step(war, [tower])) if (e.tower) { hits++; assert.equal(war.tick % (length * 4), 0); }
    assert.ok(hits > 0 && war.notes.some(n => n.health < n.full), length);
  }
  for (let level = 1; level <= 8; level++) DefenseGame.levels[level - 1].waves.forEach((_, w) => {
    for (const n of DefenseGame.melody(level, w).notes) assert.ok(Number.isInteger(n.at * 4) && Sound.pitch(n.pitch) > 60, `level ${level}: ${n.pitch} at ${n.at}`);
  });
});
