const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const context = vm.createContext({ document: {}, console, Object })
context.window = context;
context.Notation = { symbol: () => '' };
for (const f of ['glyphs.js', 'ui.js', 'games/rhythm.js', 'games/notes.js', 'games/echo.js', 'games/ears.js', 'games/signals.js', 'games/works.js', 'games/composers.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../public', f), 'utf8'), context);
const { RhythmGame, NotesGame, EchoGame, EarsGame, SignalsGame, ComposersGame, WORKS, PEOPLE } = vm.runInContext('({ RhythmGame, NotesGame, EchoGame, EarsGame, SignalsGame, ComposersGame, WORKS, PEOPLE })', context);

test('every rhythm pattern fills two four-beat measures', () => {
  for (const { parts } of RhythmGame.levels) for (let i = 0; i < 300; i++) {
    const p = RhythmGame.makePattern(parts);
    let at = 0;
    for (const n of p) { assert.equal(n.at, at); assert.ok(!(n.at < 4 && n.at + n.beats > 4)); at += n.beats; }
    assert.equal(at, 8);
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
  for (const { notes } of NotesGame.levels) for (let i = 0; i < 200; i++) {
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
    assert.ok(PEOPLE[w.composer], w.id);
    const seconds = Math.max(...w.notes.map(n => n[1] + n[2])) * 60 / w.bpm;
    assert.ok(seconds > 8 && seconds < 20, `${w.id} lasts ${seconds}s`);
    for (const [midi, at, length, part] of w.notes) assert.ok(midi >= 28 && midi <= 96 && at >= 0 && length > 0 && w.parts[part], w.id);
  }
});
test('echo tunes have the right length and stay on nearby pads', () => {
  for (const { pads, lengths } of EchoGame.levels) for (const length of lengths) for (let i = 0; i < 50; i++) {
    const tune = EchoGame.makeTune(pads.length, length);
    assert.equal(tune.length, length);
    tune.forEach((p, j) => assert.ok(p >= 0 && p < pads.length && (!j || Math.abs(p - tune[j - 1]) <= 2)));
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
