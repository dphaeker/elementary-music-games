// Radar Notes: a note appears on the staff and the player names it.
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
      return h('div', { class: 'stack' }, h('p', {}, lesson), h('div', { class: 'cards' }, cards.map(([t, html]) => h('div', { class: 'figure' }, h('h3', {}, t), h('div', { class: 'example', html })))), h('p', {}, tip), h('p', {}, 'Next you will answer 10 questions.'));
    }
    const { notes, tip } = LEVELS[level - 1], rows = ['treble', 'bass'].map(clef => [clef, notes.filter(n => clefOf(level, n) === clef).map(nameOf)]).filter(([, list]) => list.length);
    return h('div', { class: 'stack' },
      h('p', {}, 'Music uses just seven letters: A B C D E F G. After G it starts again at A.'),
      rows.map(([clef, list]) => h('div', { class: 'figure', html: Notation.staff(clef, list.map((name, i) => ({ name, x: 100 + i * 440 / list.length, label: name[0] }))).html })),
      h('p', {}, tip),
      h('p', {}, 'Name 12 notes. You get two tries at each one, and the first try is worth the most.'));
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

  function start(level, mission) {
    if (level > 5) return runQuiz(keyQuestions(level), mission);
    const { stage, progress, finish, onLeave } = mission;
    const { notes, tip } = LEVELS[level - 1], rounds = makeRounds(notes), skills = {};
    let earned = 0, round = 0, tries = 0, locked = false, timer = 0, streak = 0;
    const figure = h('div', { class: 'figure' }), verdict = h('p', { class: 'verdict', role: 'status' });
    const letters = h('div', { class: 'letters' }, [...'ABCDEFG'].map(l => h('button', { 'data-l': l, onclick: () => answer(l) }, l)));
    const title = h('h2', {}, 'What note is this?');
    const next = h('button', { class: 'go', onclick: () => { round++; ask(); } }, 'Next note');
    stage.replaceChildren(title, figure, letters, verdict, next);
    const onKey = e => { if (/^[a-g]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) answer(e.key.toUpperCase()); };
    addEventListener('keydown', onKey);
    onLeave(() => { removeEventListener('keydown', onKey); clearTimeout(timer); Sound.stop(); });

    const drawNote = extra => {
      const drawn = Notation.staff(clefOf(level, rounds[round]), [{ name: nameOf(rounds[round]), x: 330, ...extra }], { over: `<g id="ship" style="transform:translate(-60px,0)"><g transform="rotate(90) scale(.2)">${ROCKET}${FLAME}</g></g>` });
      figure.innerHTML = drawn.html;
      return drawn.yOf(nameOf(rounds[round]));
    };
    function ask() {
      if (round === ROUNDS) return finish({ earned, possible: ROUNDS, skills });
      progress(round / ROUNDS);
      tries = 0; locked = false;
      drawNote({});
      letters.querySelectorAll('button').forEach(b => { b.className = ''; b.disabled = false; });
      next.classList.add('hidden');
      verdict.textContent = streak >= 3 ? `${streak} in a row!` : '';
    }
    function answer(letter) {
      if (locked) return;
      const button = letters.querySelector(`[data-l=${letter}]`), name = nameOf(rounds[round]);
      if (button.disabled) return;
      Sound.start();
      tries++;
      if (letter === name[0]) {
        const points = tries === 1 ? 1 : 0.5;
        earned += points; record(name, tries === 1);
        streak = tries === 1 ? streak + 1 : 0;
        lock(button, 'right');
        const y = drawNote({ fill: '#17734a', label: letter });
        const ship = figure.querySelector('#ship');
        ship.style.transform = `translate(-60px,${y}px)`;
        ship.getBoundingClientRect(); // so the flight animates from the edge
        ship.style.transform = `translate(300px,${y}px)`;
        Sound.note(name, 0.1);
        verdict.textContent = `Yes, that is ${letter}.`;
        timer = setTimeout(() => { round++; ask(); }, 1100);
      } else if (tries === 1) {
        button.classList.add('wrong'); button.disabled = true;
        Sound.wrong(); streak = 0;
        verdict.textContent = `Not ${letter}. One more try. ${tip}`;
      } else {
        button.classList.add('wrong'); record(name, false);
        lock(letters.querySelector(`[data-l=${name[0]}]`), 'right');
        drawNote({ label: name[0] });
        Sound.note(name, 0.1);
        verdict.textContent = `This one is ${name[0]}. Look at where it sits, then go on.`;
        next.classList.remove('hidden'); next.focus();
      }
    }
    function lock(button, style) {
      locked = true; button.classList.add(style);
      letters.querySelectorAll('button').forEach(b => { b.disabled = true; });
    }
    function record(name, right) { const s = skills[`${clefOf(level, rounds[round])}-${name}`] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++; }
    ask();
  }
  return { id: 'notes', title: 'Radar Notes', blurb: 'Spot notes on the staff and name them, A to G.', levels: LEVELS, KEYS, signs, keyPicture, brief, questions, start, makeRounds,
    skillName: key => { const m = /^(treble|bass)-([A-G])(\d)$/.exec(key); return m ? `${m[2]}${m[3]} (${m[1]} clef)` : ({ 'sharps-flats': 'Sharps and flats', 'note-twins': 'Notes with two names', 'major-keys': 'Major key signatures', 'minor-keys': 'Minor key signatures', 'relative-keys': 'Relative keys' })[key] || null; } };
})();
