// Radar Notes: the player writes notes on the staff.
const NotesGame = (() => {
  const LEVELS = [
    { title: 'Middle C to G', clef: 'treble', notes: ['C4', 'D4', 'E4', 'F4', 'G4'], tip: 'Middle C sits on its own little line below the staff. Each step up is the next letter.' },
    { title: 'The treble staff', clef: 'treble', notes: ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], tip: 'Lines from the bottom: Every Good Boy Does Fine. Spaces from the bottom spell FACE.' },
    { title: 'The bass staff', clef: 'bass', notes: ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3'], tip: 'Lines from the bottom: Good Boys Do Fine Always. Spaces from the bottom: All Cows Eat Grass.' },
    { title: 'Both staffs', clef: 'both', notes: ['treble-E4', 'treble-G4', 'treble-B4', 'treble-D5', 'treble-F5', 'treble-C5', 'bass-G2', 'bass-B2', 'bass-D3', 'bass-F3', 'bass-A3', 'bass-C3'], tip: 'Look at the clef first. The curly treble clef circles G. The two dots of the bass clef sit around F.' },
    { title: 'Ledger lines', clef: 'both', notes: ['treble-A3', 'treble-B3', 'treble-C4', 'treble-D4', 'treble-G5', 'treble-A5', 'treble-B5', 'treble-C6', 'bass-E2', 'bass-F2', 'bass-B3', 'bass-C4', 'bass-D4'], tip: 'Small extra lines carry the staff higher or lower. Keep counting letters, line and space, from the edge of the staff.' },
    { title: 'Sharps and flats', lesson: 'A sharp raises a note a half step. A flat lowers it a half step. The sign sits just before the note.', tip: 'F sharp and G flat are the same key on a piano. They just have two names.' },
    { title: 'Major key signatures', lesson: 'Sharps or flats right after the clef are the key signature. They tell you which notes to change all the way through, and which note is home.', tip: 'With sharps, go up a half step from the last sharp. With flats, the next-to-last flat names the key. One flat is F major, and no sharps or flats is C major.' },
    { title: 'Minor key signatures', lesson: 'Every major key has a relative minor that shares its key signature.', tip: 'Go down three half steps from the major home note to find the relative minor. C major shares with A minor.' },
  ];
  // A note is 'C4', or 'bass-C3' in levels that mix clefs.
  const clefOf = (level, note) => note.includes('-') ? note.split('-')[0] : LEVELS[level - 1].clef, nameOf = note => note.split('-').pop();
  // Keys by sharps (above 0) or flats (below 0): [major, relative minor]
  const KEYS = { 0: ['C', 'A'], 1: ['G', 'E'], 2: ['D', 'B'], 3: ['A', 'F sharp'], 4: ['E', 'C sharp'], '-1': ['F', 'D'], '-2': ['B flat', 'G'], '-3': ['E flat', 'C'], '-4': ['A flat', 'F'] };
  const signs = n => n === 0 ? 'no sharps or flats' : `${Math.abs(n)} ${n > 0 ? 'sharp' : 'flat'}${Math.abs(n) > 1 ? 's' : ''}`;
  const keyPicture = n => Notation.staff('treble', [], { key: n, width: 260, height: 170, space: 17 }).html;
  const ACCIDENTALS = [['F4', 'sharp'], ['C5', 'sharp'], ['G4', 'sharp'], ['D5', 'sharp'], ['A4', 'sharp'], ['B4', 'flat'], ['E5', 'flat'], ['A4', 'flat'], ['D5', 'flat'], ['G4', 'flat'], ['F4', null], ['B4', null]];
  const TWINS = [['F sharp', 'G flat'], ['C sharp', 'D flat'], ['G sharp', 'A flat'], ['D sharp', 'E flat'], ['A sharp', 'B flat']];
  function keyQuestions(level) {
    if (level === 6) return shuffle([...shuffle(ACCIDENTALS).slice(0, 7).map(([name, mark]) => {
      const say = m => m ? `${name[0]} ${m}` : `${name[0]}`, others = ['sharp', 'flat', null].filter(m => m !== mark).map(say), near = `${'ABCDEFG'['ABCDEFG'.indexOf(name[0]) + 1] || 'A'}${mark ? ` ${mark}` : ''}`;
      return factQuestion(fact('sharps-flats', 'What note is this?', [say(mark), ...others, near], mark ? `The ${mark} sign makes it ${say(mark)}.` : 'There is no sign, so it is a natural note.', { wide: true, figure: Notation.staff('treble', [{ name, mark, x: 330 }]).html }));
    }), ...shuffle(TWINS).slice(0, 3).map(([a, b]) => { const [x, y] = shuffle([a, b]); return factQuestion(fact('note-twins', `Which note sounds the same as ${x}?`, [y, ...shuffle(TWINS.flat().filter(t => t !== a && t !== b)).slice(0, 3)], `${x} and ${y} are the same key on a piano.`)); })]);
    const minor = level === 8, name = n => `${KEYS[n][minor ? 1 : 0]} ${minor ? 'minor' : 'major'}`, all = Object.keys(KEYS).map(Number);
    return shuffle(all).concat(pick(all)).map((n, i) => {
      const wrong = shuffle(all.filter(x => x !== n)).slice(0, 3);
      if (minor && i % 3 === 1) return factQuestion(fact('relative-keys', `What is the relative minor of ${KEYS[n][0]} major?`, [n, ...wrong].map(name), `${KEYS[n][0]} major and ${name(n)} share ${signs(n)}.`));
      if (i % 3 === 2) return factQuestion(fact(minor ? 'minor-keys' : 'major-keys', `How many sharps or flats does ${name(n)} have?`, [n, ...wrong].map(x => signs(x)[0].toUpperCase() + signs(x).slice(1)), `${name(n)} has ${signs(n)}.`));
      return factQuestion(fact(minor ? 'minor-keys' : 'major-keys', `Which ${minor ? 'minor' : 'major'} key has this key signature?`, [n, ...wrong].map(name), `${signs(n)[0].toUpperCase() + signs(n).slice(1)} makes ${name(n)}.`, { wide: true, figure: keyPicture(n) }));
    });
  }
  const ROUNDS = 12;

  const brief = level => {
    if (level > 5) { // sharps, flats and keys
      const { lesson, tip } = LEVELS[level - 1], cards = level === 6 ? [['F sharp', 'F4', 'sharp'], ['B flat', 'B4', 'flat']].map(([t, name, mark]) => [t, Notation.staff('treble', [{ name, mark, x: 150 }], { width: 260, height: 170, space: 17 }).html])
        : [0, 1, 2, 3, 4, -1, -2, -3, -4].map(n => [level === 7 ? `${KEYS[n][0]} major` : `${KEYS[n][0]} major, ${KEYS[n][1]} minor`, keyPicture(n)]);
      return h('div', { class: 'stack' }, h('p', {}, lesson), h('div', { class: 'cards' }, cards.map(([t, html]) => h('div', { class: 'figure' }, h('h3', {}, t), h('div', { class: 'example', html })))), h('p', {}, tip), h('p', {}, level === 6 ? 'You will write notes on the staff and give them a sharp or a flat.' : 'You will build key signatures and hear each scale as you go. When every step sounds right, you have it.'));
    }
    const { notes, tip } = LEVELS[level - 1], rows = ['treble', 'bass'].map(clef => [clef, notes.filter(n => clefOf(level, n) === clef).map(nameOf)]).filter(([, list]) => list.length);
    return h('div', { class: 'stack' },
      h('p', {}, 'Music uses just seven letters: A B C D E F G. After G it starts again at A.'),
      rows.map(([clef, list]) => h('div', { class: 'figure', html: Notation.staff(clef, list.map((name, i) => ({ name, x: 100 + i * 440 / list.length, label: name[0] }))).html })),
      h('p', {}, tip),
      h('p', {}, 'You will spell words with notes. Drag each note to the line or space of its letter. You get three tries at each word, and the first try is worth the most.'));
  };

  // No note twice in a row, and every note comes up before any repeats.
  function makeRounds(notes) {
    const list = [];
    while (list.length < ROUNDS) {
      const batch = shuffle(notes);
      if (batch[0] === list[list.length - 1]) batch.push(batch.shift());
      list.push(...batch);
    }
    return list.slice(0, ROUNDS);
  }

  // Multiple-choice version for unit checks.
  const questions = level => level > 5 ? keyQuestions(level) : makeRounds(LEVELS[level - 1].notes).map(note => {
    const { tip } = LEVELS[level - 1], clef = clefOf(level, note), name = nameOf(note), letters = shuffle([...'ABCDEFG'].filter(l => l !== name[0])).slice(0, 3).concat(name[0]).sort();
    return { skill: `${clef}-${name}`, prompt: 'What note is this?', wide: true, figure: Notation.staff(clef, [{ name, x: 330 }]).html, choices: letters.map(text => ({ text })), answer: letters.indexOf(name[0]), explain: `This is ${name[0]}. ${tip}` };
  });

  // ---- Played missions: write notes on the staff, spell words and tune key signatures ----
  // Each word uses only letters that fit between low and high.
  const SPELL = {
    1: [['treble', 'C4', 'G4', ['EGG', 'FED', 'DEED', 'FEED', 'EDGE', 'EGGED', 'CEDED']]],
    2: [['treble', 'E4', 'F5', ['FACE', 'BEAD', 'CAGE', 'BADGE', 'CABBAGE', 'FADED', 'DECADE', 'BAGGAGE']]],
    3: [['bass', 'G2', 'A3', ['BAG', 'CAFE', 'BEEF', 'CAGED', 'ADDED', 'BAGGAGE', 'FACADE', 'BEADED']]],
    4: [['treble', 'E4', 'F5', ['DEAF', 'CABBAGE', 'FACADE', 'BADGE', 'CEDED']], ['bass', 'G2', 'A3', ['FADE', 'BAGGED', 'DECADE', 'CABBED', 'EDGED']]],
    5: [['treble', 'A3', 'D4', ['CAB', 'BAD', 'ADD', 'DAD'], 'below the staff'], ['treble', 'G5', 'C6', ['BAG', 'GAB', 'CAB', 'GAG'], 'above the staff'], ['bass', 'B3', 'E4', ['BED', 'EBB', 'DEB'], 'above the staff'], ['bass', 'C2', 'F2', ['FED', 'DEED', 'FEED', 'CEDE'], 'below the staff']],
  };
  function spellTask(level, [clef, low, high, words, where], word) {
    const from = Workshop.placeOf(low), to = Workshop.placeOf(high), answer = [...word].map(l => { for (let p = from; ; p++) if (Workshop.nameOf(p)[0] === l) return p; });
    let start = answer.map(() => pick([from, to]));
    if (start.every((p, i) => p === answer[i])) start = answer.map(p => p === from ? to : from);
    return { skill: `${clef}-${Workshop.nameOf(answer[0])}`, skills: answer.map(p => `${clef}-${Workshop.nameOf(p)}`), prompt: `Spell ${word}${where ? ` ${where}` : ` in ${clef} clef`}`, hint: `Red notes are not there yet. ${LEVELS[level - 1].tip}`, explain: `The notes spell ${word}, and now you can hear it.`,
      tip: 'Drag each note, or use the arrows under it.', board: { type: 'staff', clef, low: from, high: to, start, answer, any: true, names: [...word] } };
  }
  const SIGN = { sharp: 1, flat: -1 }, short = name => name.replace(' sharp', '♯').replace(' flat', '♭'), inStaff = letter => 30 + ('CDEFGAB'.indexOf(letter) + 5) % 7; // from E4 to D5
  function signTask(names, twins) {
    const answer = names.map(n => inStaff(n[0]));
    return { skill: twins ? 'note-twins' : 'sharps-flats', prompt: twins ? 'Write the other name of each note' : `Write ${names.map(short).join(', ')}`, hint: twins ? 'Go to the next letter up for a flat, or the next letter down for a sharp. It must sound the same.' : 'Check the letter first. Then check the sign: ♯ goes up a half step and ♭ goes down a half step.',
      explain: twins ? `${twins.map((t, i) => `${short(t)} is ${short(names[i])}`).join(', ')}.` : 'A sharp raises a note a half step and a flat lowers it.', tip: 'Drag each note. Then tap ♯ or ♭ under it if it needs one.',
      board: { type: 'staff', clef: 'treble', low: 28, high: 38, start: answer.map(p => p > 33 ? p - 2 : p + 2), answer, answerSigns: names.map(n => SIGN[n.split(' ')[1]] || 0), signs: true, any: true, names: (twins || names).map(n => twins ? `${short(n)} =` : short(n)) } };
  }
  // The scale from a home note with n sharps or flats, as MIDI numbers.
  const SHARPS = [...'FCGDAEB'], FLATS = [...'BEADGCF'], signsOf = n => n > 0 ? SHARPS.slice(0, n) : FLATS.slice(0, -n);
  function keyScale(home, n) {
    const first = 28 + 'CDEFGAB'.indexOf(home) - (home > 'F' || home < 'C' ? 7 : 0), by = n > 0 ? 1 : -1;
    return Array.from({ length: 8 }, (_, i) => [Workshop.midiOf(first + i, signsOf(n).includes(Workshop.nameOf(first + i)[0]) ? by : 0), i * 0.32, i === 7 ? 0.9 : 0.34]);
  }
  const COUNTS = [-4, -3, -2, -1, 0, 1, 2, 3, 4], upper = text => text[0].toUpperCase() + text.slice(1);
  function keyTask(n, minor) {
    const name = `${KEYS[n][minor ? 1 : 0]} ${minor ? 'minor' : 'major'}`;
    return { skill: minor ? 'minor-keys' : 'major-keys', prompt: `Build the key signature of ${name}`, hint: minor ? `${name} shares its signature with ${KEYS[n][0]} major.` : 'Listen to the scale. If one step sounds wrong, add or take away a sign.', explain: `${name} has ${signs(n)}.`, tip: 'Move the slider. Each time, you hear a scale that starts on the home note.',
      board: { type: 'mix', start: { n: n === 0 ? 7 : 4 }, answer: { n: COUNTS.indexOf(n) }, controls: [{ id: 'n', label: 'Key signature', slider: true, options: COUNTS.map(c => upper(signs(c))) }], view: s => `<div class="taskart">${keyPicture(COUNTS[s.n])}</div>`, sound: s => keyScale(KEYS[n][minor ? 1 : 0][0], COUNTS[s.n]) } };
  }
  function relativeTask(n) {
    const major = KEYS[n][0][0], letters = [...'CDEFGAB'], from = letters.indexOf(major), down = i => letters[(from - i + 7) % 7], right = KEYS[n][1];
    return { skill: 'relative-keys', prompt: `Find the relative minor of ${KEYS[n][0]} major`, hint: 'Go down three half steps from the major home note. That is two letters down.', explain: `${KEYS[n][0]} major and ${right} minor share ${signs(n)}.`, tip: 'Move the home note down until the scale sounds minor and finished. The signature stays the same.',
      board: { type: 'mix', start: { home: 0 }, answer: { home: 2 }, controls: [{ id: 'home', label: 'Home note', slider: true, options: Array.from({ length: 6 }, (_, i) => { const l = down(i), sign = signsOf(n).includes(l) ? n > 0 ? '♯' : '♭' : ''; return `${l}${sign}`; }) }], view: () => `<div class="taskart">${keyPicture(n)}</div>`, sound: s => keyScale(down(s.home), n) } };
  }
  const NATURALS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], BLACK = TWINS.flat(), keyList = Object.keys(KEYS).map(Number);
  function tasks(level) {
    if (level === 6) return shuffle([...Array.from({ length: 5 }, () => signTask(shuffle([...shuffle(BLACK).slice(0, 2), pick(NATURALS)]))), ...Array.from({ length: 3 }, () => { const pairs = shuffle(TWINS).slice(0, 2).map(shuffle); return signTask(pairs.map(p => p[1]), pairs.map(p => p[0])); })]);
    if (level === 7) return shuffle(keyList).slice(0, 8).map(n => keyTask(n));
    if (level === 8) return shuffle(keyList).slice(0, 8).map((n, i) => i % 2 ? relativeTask(n) : keyTask(n, true));
    const sets = SPELL[level], count = level < 3 ? 6 : 7, used = sets.map(s => shuffle(s[3]));
    return Array.from({ length: count }, (_, i) => spellTask(level, sets[i % sets.length], used[i % sets.length].pop())).sort((a, b) => a.board.answer.length - b.board.answer.length);
  }
  const start = (level, mission) => Workshop.run(tasks(level), mission);
  return { id: 'notes', title: 'Radar Notes', blurb: 'Write notes on the staff and spell secret words, A to G.', levels: LEVELS, KEYS, signs, keyPicture, brief, questions, tasks, start, makeRounds,
    skillName: key => { const m = /^(treble|bass)-([A-G])(\d)$/.exec(key); return m ? `${m[2]}${m[3]} (${m[1]} clef)` : ({ 'sharps-flats': 'Sharps and flats', 'note-twins': 'Notes with two names', 'major-keys': 'Major key signatures', 'minor-keys': 'Minor key signatures', 'relative-keys': 'Relative keys' })[key] || null; } };
})();
