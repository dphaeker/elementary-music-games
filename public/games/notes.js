// Radar Notes: a note appears on the staff and the player names it.
const NotesGame = (() => {
  const LEVELS = [
    { title: 'Middle C to G', clef: 'treble', notes: ['C4', 'D4', 'E4', 'F4', 'G4'], tip: 'Middle C sits on its own little line below the staff. Each step up is the next letter.' },
    { title: 'The treble staff', clef: 'treble', notes: ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], tip: 'Lines from the bottom: Every Good Boy Does Fine. Spaces from the bottom spell FACE.' },
    { title: 'The bass staff', clef: 'bass', notes: ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3'], tip: 'Lines from the bottom: Good Boys Do Fine Always. Spaces from the bottom: All Cows Eat Grass.' },
  ];
  const ROUNDS = 12;

  const brief = level => {
    const { clef, notes, tip } = LEVELS[level - 1], gap = 440 / notes.length;
    return h('div', { class: 'stack' },
      h('p', {}, 'Music uses just seven letters: A B C D E F G. After G it starts again at A.'),
      h('div', { class: 'figure', html: Notation.staff(clef, notes.map((name, i) => ({ name, x: 100 + i * gap, label: name[0] }))).html }),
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
  const questions = level => makeRounds(LEVELS[level - 1].notes).map(name => {
    const { clef, tip } = LEVELS[level - 1], letters = shuffle([...'ABCDEFG'].filter(l => l !== name[0])).slice(0, 3).concat(name[0]).sort();
    return { skill: `${clef}-${name}`, prompt: 'What note is this?', wide: true, figure: Notation.staff(clef, [{ name, x: 330 }]).html, choices: letters.map(text => ({ text })), answer: letters.indexOf(name[0]), explain: `This is ${name[0]}. ${tip}` };
  });

  function start(level, { stage, progress, finish, onLeave }) {
    const { clef, notes, tip } = LEVELS[level - 1], rounds = makeRounds(notes), skills = {};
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
      const drawn = Notation.staff(clef, [{ name: rounds[round], x: 330, ...extra }], { over: `<g id="ship" style="transform:translate(-60px,0)"><g transform="rotate(90) scale(.2)">${ROCKET}${FLAME}</g></g>` });
      figure.innerHTML = drawn.html;
      return drawn.yOf(rounds[round]);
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
      const button = letters.querySelector(`[data-l=${letter}]`), name = rounds[round];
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
    function record(name, right) { const s = skills[`${clef}-${name}`] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++; }
    ask();
  }
  return { id: 'notes', title: 'Radar Notes', blurb: 'Spot notes on the staff and name them, A to G.', levels: LEVELS, brief, questions, start, makeRounds,
    skillName: key => { const m = /^(treble|bass)-([A-G])(\d)$/.exec(key); return m ? `${m[2]}${m[3]} (${m[1]} clef)` : null; } };
})();
