const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const context = vm.createContext({ document: { createElement: () => ({ setAttribute() {}, addEventListener() {}, append() {} }) }, console, Object });
context.window = context;
for (const f of ['glyphs.js', 'ui.js', 'audio.js', 'games/rhythm.js', 'notation.js', 'workshop.js', 'games/beats.js', 'games/instruments.js', 'games/form.js', 'games/compose.js', 'games/notes.js', 'games/echo.js', 'games/ears.js', 'games/signals.js', 'games/songs.js', 'games/ear-games.js', 'games/works.js', 'games/more-works.js', 'games/composers.js', 'games/launcher.js', 'games/jam-songs.js', 'games/jam.js', 'games/defense.js', 'course-units.js', 'course.js', 'ear-course.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../public', f), 'utf8'), context);
const { Workshop, DefenseGame, Sound, JamGame, JAM_SONGS, LauncherGame, RhythmGame, NotesGame, BeatsGame, InstrumentsGame, FormGame, ComposeGame, Course, EarGames, EarCourse, SONGS, EchoGame, EarsGame, SignalsGame, ComposersGame, WORKS, PEOPLE } = vm.runInContext('({ Workshop, DefenseGame, Sound, JamGame, JAM_SONGS, LauncherGame, RhythmGame, NotesGame, BeatsGame, InstrumentsGame, FormGame, ComposeGame, Course, EarGames, EarCourse, SONGS, EchoGame, EarsGame, SignalsGame, ComposersGame, WORKS, PEOPLE })', context);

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
test('launcher hunts have right and wrong notes, correct names and a named skill', () => {
  const named = key => [RhythmGame, NotesGame, SignalsGame].some(g => g.skillName(key)), HALF = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  LauncherGame.levels.forEach((_, i) => {
    const prompts = new Set();
    for (let n = 0; n < 40; n++) {
      const hunts = LauncherGame.rounds(i + 1);
      assert.equal(hunts.length, 6, `level ${i + 1}`);
      for (const { title, prompt, explain, notes, beats, clef, key, meter } of hunts) {
        prompts.add(prompt);
        const right = notes.filter(n => n.right);
        assert.ok(right.length >= 3 && right.length <= notes.length * 0.62, `${title}: ${prompt}`);
        assert.ok(explain && beats % meter === 0 && notes[0].at === 0 && Math.abs(notes.at(-1).at + notes.at(-1).beats - beats) < 1e-9, title);
        for (const n of notes) {
          assert.ok(named(n.skill) && n.call, `${prompt} ${n.skill}`);
          assert.ok(n.spot >= -4 && n.spot <= 14, `${title} ${n.name}${n.octave} in ${clef}`);
          assert.equal(n.midi, 12 * (n.octave + 1) + HALF[n.letter] + n.bend);
          assert.equal(n.spot, n.octave * 7 + 'CDEFGAB'.indexOf(n.letter) - (clef === 'treble' ? 30 : 18));
          const signed = 'FCGDAEB'.slice(0, Math.max(0, key)).includes(n.letter) ? 1 : 'BEADGCF'.slice(0, Math.max(0, -key)).includes(n.letter) ? -1 : 0;
          assert.equal(n.bend, n.sign ? { sharp: 1, flat: -1, natural: 0 }[n.sign] : signed); // what is written is what sounds
        }
        const every = /^Hunt every ([A-G](?: sharp| flat)?)$/.exec(prompt);
        if (every) for (const n of notes) assert.equal(n.right, n.name === every[1]);
      }
    }
    assert.ok(prompts.size >= 3, [...prompts].join());
    if (process.env.SHOW) console.log(i + 1, [...prompts].join(', '));
  });
});
test('launching at everything does not pay, and a clean hunt earns it all', () => {
  assert.equal(LauncherGame.score(5, 0, 5), 1);
  assert.equal(LauncherGame.score(5, 2, 5), 0.8);
  assert.equal(LauncherGame.score(3, 9, 3), 0);
  for (let level = 1; level <= 8; level++) {
    let sum = 0, count = 0;
    for (let i = 0; i < 40; i++) for (const { notes } of LauncherGame.rounds(level)) { const right = notes.filter(n => n.right).length; sum += LauncherGame.score(right, notes.length - right, right); count++; }
    assert.ok(sum / count < 0.65, `level ${level}: ${sum / count}`);
  }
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

// Melody Defense: plays until the rocket is out of shield, or for 40 melodies. shop(war, towers, coins) may buy once in every beat and returns the coins left.
function defend(shop) {
  const war = DefenseGame.battle(), towers = [];
  let coins = DefenseGame.COINS;
  while (war.shield > 0 && war.done < 40) {
    if (war.tick < 0 || war.tick % DefenseGame.TICKS === 3) coins = shop(war, towers, coins);
    assert.ok(coins >= 0);
    for (const e of DefenseGame.step(war, towers)) {
      if (e.tower) assert.equal((war.tick - war.rounds.at(-1).start * DefenseGame.TICKS) % (e.tower.length * DefenseGame.TICKS), 0); // on its own beat
      coins += DefenseGame.pay(e);
    }
  }
  return war;
}
const middle = shop => Array.from({ length: 15 }, () => defend(shop).done).sort((a, b) => a - b)[7];
const freePads = towers => [2, 7, 1, 3, 6, 8, 5, 0, 9, 4].filter(i => !towers.some(t => t.pad === i));
const oneOfEach = (war, towers, coins) => {
  for (const length of Object.keys(DefenseGame.COST)) if (!towers.some(t => t.length === length) && DefenseGame.COST[length] <= coins) { coins -= DefenseGame.COST[length]; towers.push({ pad: freePads(towers)[0], length, loud: 1 }); }
  return coins;
};
// Builds towers for the notes that are coming, then makes them louder.
const reader = (war, towers, coins) => {
  const now = war.rounds.at(-1), count = {};
  for (const n of [...now.tune.notes, ...DefenseGame.melody(now.round + 1).notes]) count[n.length] = (count[n.length] || 0) + 1;
  const top = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 3), pads = freePads(towers);
  if (pads.length) { const length = top[towers.length % top.length]; if (DefenseGame.COST[length] <= coins) { coins -= DefenseGame.COST[length]; towers.push({ pad: pads[0], length, loud: 1 }); } return coins; }
  const t = towers.filter(t => t.loud < 5).sort((a, b) => a.loud - b.loud)[0];
  if (t && DefenseGame.louder(t) <= coins) { coins -= DefenseGame.louder(t); t.loud++; }
  return coins;
};
test('Melody Defense starts easy and gets harder until it cannot be won', () => {
  const plain = middle(oneOfEach), read = defend(reader).done;
  if (process.env.SHOW) console.log('one of each', plain, 'reader', read);
  assert.ok(plain >= 5 && plain < DefenseGame.FULL * 0.7, `one of each finishes ${plain}`);
  assert.ok(read > plain && read >= DefenseGame.FULL * 0.8 && read < 40, `a reader finishes ${read}`);
  assert.equal(defend((war, towers, coins) => coins).done, 0); // no towers
  assert.equal(Math.max(...Object.values(DefenseGame.COST)), DefenseGame.COST['0.5']); // eighth note towers cost the most
  // two towers and nothing else are enough for the first three melodies
  const slow = defend((war, towers, coins) => towers.length < 2 ? reader(war, towers, coins) : coins);
  assert.ok(slow.done >= 3, `two towers finish ${slow.done}`);
});
test('Melody Defense melodies have a tower for every note, and every hit does damage', () => {
  for (let round = 0; round < 40; round++) {
    const tune = DefenseGame.melody(round);
    assert.ok(tune.notes.length >= 8 && tune.beats % tune.meter === 0, tune.title);
    for (const n of tune.notes) assert.ok(DefenseGame.COST[n.length] && Number.isInteger(n.at * DefenseGame.TICKS) && n.pitch > 40, `${tune.title}: ${n.beats} at ${n.at}`);
  }
  for (const length of Object.keys(DefenseGame.COST)) { const war = defend((w, towers, coins) => { if (!towers.length) towers.push({ pad: 2, length, loud: 1 }); return coins; }); assert.ok(war.tick > 0); }
});

const played = () => [NotesGame, BeatsGame, EarsGame, SignalsGame, InstrumentsGame, FormGame, ComposersGame, ...EarGames.list, EarCourse.workout];
const nameOfSkill = key => [RhythmGame, ...played()].map(g => g.skillName(key)).find(Boolean);
const goodSound = phrase => phrase.every(([n, at, length, volume = 0.3]) => [].concat(n).every(x => x === 'tick' || typeof x === 'string' || (Number.isFinite(x) && x > 20 && x < 110)) && Number.isFinite(at) && at >= -0.1 && length >= 0 && volume >= 0);
test('every mission is played: each task starts unsolved, can be solved and names its skill', () => {
  for (const g of played()) for (let level = 1; level <= g.levels.length; level++) for (let i = 0; i < 25; i++) {
    const tasks = g.tasks(level), where = `${g.id} level ${level}`;
    assert.ok(tasks.length >= 2 && tasks.length <= 9, `${where}: ${tasks.length} tasks`);
    for (const t of tasks) {
      const b = t.board, type = Workshop.TYPES[b.type], about = `${where}: ${t.prompt} ${JSON.stringify(b).slice(0, 400)}`;
      assert.ok(type, about);
      assert.equal(type.mark(b, type.solved(b)), 1, about);
      assert.ok([t.skill, ...(t.skills || [])].every(k => /^[a-z0-9-]{1,30}$/i.test(k) && nameOfSkill(k)), `${about} ${t.skill} ${t.skills}`);
      assert.ok(!/undefined|NaN|null/.test([t.prompt, t.explain, t.hint, t.tip, t.fact].filter(x => x !== undefined).join(' ')), about);
      if (t.hear) assert.ok(goodSound(t.hear) && t.hear.length, about);
      if (type.run) continue;
      const first = type.first(b);
      assert.ok(type.mark(b, first) < 1 || !type.ready(b, first), about);
      assert.ok(type.ready(b, type.solved(b)), about);
      assert.ok(goodSound(type.sound(b, type.solved(b))) , about);
      assert.ok(t.hint, about);
    }
  }
});
test('landing games name a pad and a skill for every item', () => {
  for (const g of played()) for (let level = 1; level <= g.levels.length; level++) for (let i = 0; i < 10; i++)
    for (const { board } of g.tasks(level)) if (board.type === 'drop') for (const x of board.items) {
      assert.ok(board.pads.some(p => p.id === x.to) && nameOfSkill(x.skill) && x.explain, JSON.stringify(x).slice(0, 200));
      if (x.phrase) assert.ok(goodSound(x.phrase) && x.phrase.length);
    }
});
test('drumming: steady hits score, mashing does not', () => {
  const strong = [2, 4, 6, 8];
  assert.equal(Workshop.judgeDrums(strong, [], [2.05, 3.95, 6, 8.1], 0.2).score, 1);
  assert.equal(Workshop.judgeDrums(strong, [], [], 0.2).score, 0);
  assert.equal(Workshop.judgeDrums(strong, [], Array.from({ length: 30 }, (_, i) => 1.5 + i * 0.25), 0.2).score, 0);
});
test('key signature scales and staff places sound right', () => {
  assert.equal(Workshop.midiOf(Workshop.placeOf('C4')), 60);
  assert.equal(Workshop.midiOf(Workshop.placeOf('B3')), 59);
  for (const level of [7, 8]) for (const { board, skill } of NotesGame.tasks(level)) {
    const tune = board.sound(board.answer).map(n => n[0]), steps = tune.map(n => n - tune[0]);
    assert.deepEqual(steps, skill === 'major-keys' ? [0, 2, 4, 5, 7, 9, 11, 12] : [0, 2, 3, 5, 7, 8, 10, 12], skill);
  }
});
test('the tune a student hears matches the answer on the board', () => {
  const game = id => EarGames.list.find(g => g.id === id), notes = p => p.filter(n => n[0] !== 'tick').flatMap(n => [].concat(n[0]));
  for (let level = 1; level <= 6; level++) for (let i = 0; i < 20; i++) {
    for (const t of game('melody').tasks(level)) assert.deepEqual(notes(t.hear), notes(Workshop.TYPES.staff.sound(t.board, Workshop.TYPES.staff.solved(t.board))));
    for (const t of game('intervals').tasks(level)) assert.deepEqual(notes(t.hear).slice(-2).join(), t.board.answer.map(k => t.board.keys[k].notes).join(), t.prompt);
    for (const t of game('solfa').tasks(level)) assert.deepEqual(notes(t.hear).slice(5), t.board.answer.map(k => t.board.keys[k].notes));
    for (const t of game('chords').tasks(level)) assert.deepEqual(notes(t.hear).slice(-t.board.answer.length), t.board.answer.map(k => t.board.keys[k].notes));
  }
});
