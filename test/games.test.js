const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const context = vm.createContext({ window: {}, document: {}, console });
for (const f of ['ui.js', 'games/rhythm.js', 'games/notes.js', 'games/composers.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../public', f), 'utf8'), context);
const { RhythmGame, NotesGame, ComposersGame } = vm.runInContext('({ RhythmGame, NotesGame, ComposersGame })', context);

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
      assert.equal(new Set(q.choices).size, 4, q.prompt);
      assert.ok(q.explain && ComposersGame.skillName(q.skill), q.prompt);
      if (q.tune) assert.ok(ComposersGame.TUNES[q.tune]);
    }
  });
});
