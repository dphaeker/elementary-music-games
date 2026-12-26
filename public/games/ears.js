// Sky High: ear training. Which way does the music move, and how does it feel?
const EarsGame = (() => {
  const LEVELS = [{ title: 'Higher or lower' }, { title: 'Tune shapes' }, { title: 'Major or minor' }];
  const SCALE = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'];
  const ROUNDS = 10;
  const SHAPES = { // steps along the scale
    up: { name: 'Goes up', steps: [0, 1, 2, 3, 4] },
    down: { name: 'Goes down', steps: [4, 3, 2, 1, 0] },
    'up-down': { name: 'Up, then down', steps: [0, 2, 4, 2, 0] },
    'down-up': { name: 'Down, then up', steps: [4, 2, 0, 2, 4] },
    same: { name: 'Stays the same', steps: [2, 2, 2, 2, 2] },
  };
  const CHORDS = { // root, third, fifth, top
    major: [['C4', 'E4', 'G4', 'C5'], ['F4', 'A4', 'C5', 'F5'], ['G4', 'B4', 'D5', 'G5'], ['D4', 'F#4', 'A4', 'D5']],
    minor: [['C4', 'Eb4', 'G4', 'C5'], ['F4', 'Ab4', 'C5', 'F5'], ['G4', 'Bb4', 'D5', 'G5'], ['D4', 'F4', 'A4', 'D5']],
  };
  const MIDI = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79], between = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  const line = names => names.map((n, i) => [n, i * 0.42, 0.45]);
  const chord = ([a, b, c, d]) => [[a, 0, 0.4], [b, 0.35, 0.4], [c, 0.7, 0.4], [d, 1.05, 0.5], [[a, b, c, d], 1.7, 1.5, 0.14]];
  const play = phrase => { Sound.start(); Sound.stop(); Sound.phrase(phrase); };
  const shapePicture = id => {
    const { steps, name } = SHAPES[id], points = steps.map((s, i) => [16 + i * 27, 74 - s * 14]);
    return svg(140, 90, `<path d="M${points.map(p => p.join(' ')).join('L')}" fill="none" stroke="#1d74b8" stroke-width="4"/>${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#d5331f"/>`).join('')}`, name);
  };
  const hearButton = (phrase, text = 'Play it again') => h('button', { onclick: () => play(phrase) }, text);

  function brief(level) {
    const example = (text, phrase, picture) => h('div', { class: 'card figure' }, h('div', { html: picture || '' }), h('div', { class: 'stack tight' }, h('h3', {}, text), hearButton(phrase, 'Hear it')));
    const examples = [
      () => [example('Higher', line(['C4', 'G4']), shapePicture('up')), example('Lower', line(['G4', 'C4']), shapePicture('down')), example('The same', line(['E4', 'E4']), shapePicture('same'))],
      () => Object.entries(SHAPES).map(([id, s]) => example(s.name, line(s.steps.map(n => SCALE[n])), shapePicture(id))),
      () => [example('Major sounds bright', chord(CHORDS.major[0])), example('Minor sounds darker', chord(CHORDS.minor[0]))],
    ][level - 1]();
    return h('div', { class: 'stack' }, h('p', {}, ['Your rocket flies with the music. After each new note, steer up if it is higher, down if it is lower, and straight on if it is the same.', 'You will hear five notes. Draw how the tune moves.', 'You will hear a chord. Slide the middle note of your own chord until it sounds the same, then say if it is major or minor.'][level - 1]),
      h('div', { class: 'cards' }, examples), h('p', {}, level === 1 ? 'Turn your sound on and try the examples. The jumps start wide and get smaller.' : 'Turn your sound on and try the examples. You get three tries at each one, and you can play it as often as you like.'));
  }

  function makeRounds(level) {
    const kinds = [['higher', 'lower', 'same'], Object.keys(SHAPES), ['major', 'minor']][level - 1], list = [];
    while (list.length < ROUNDS) list.push(...shuffle(kinds));
    return list.slice(0, ROUNDS).map((kind, i) => {
      if (level === 1) {
        const gap = kind === 'same' ? 0 : Math.max(1, 6 - Math.floor(i / 2)); // starts with wide jumps, ends with small steps
        const low = Math.floor(Math.random() * (SCALE.length - gap)), notes = [SCALE[low], SCALE[low + gap]];
        return { kind, phrase: line(kind === 'lower' ? notes.reverse() : notes) };
      }
      if (level === 2) { const from = Math.floor(Math.random() * (SCALE.length - 4)); return { kind, phrase: line(SHAPES[kind].steps.map(s => SCALE[from + s])) }; }
      return { kind, phrase: chord(pick(CHORDS[kind])) };
    });
  }

  const NAMES = { higher: 'Hearing higher notes', lower: 'Hearing lower notes', major: 'Hearing major', minor: 'Hearing minor', up: 'Tunes that go up', down: 'Tunes that go down', 'up-down': 'Tunes that go up then down', 'down-up': 'Tunes that go down then up', same: 'Notes that stay the same' };
  const ANSWERS = { higher: 'Higher', lower: 'Lower', same: 'The same', major: 'Major', minor: 'Minor' };
  const questions = level => makeRounds(level).map(({ kind, phrase }) => {
    const options = level === 1 ? ['higher', 'same', 'lower'] : level === 2 ? shuffle(shuffle(Object.keys(SHAPES).filter(k => k !== kind)).slice(0, 3).concat(kind)) : ['major', 'minor'];
    return {
      skill: kind, prompt: ['Is the second note higher, lower or the same?', 'Which picture matches the tune?', 'Is this chord major or minor?'][level - 1],
      tool: hearButton(phrase), autoplay: () => play(phrase), choices: options.map(k => level === 2 ? { html: shapePicture(k) } : { text: ANSWERS[k] }), answer: options.indexOf(kind),
      explain: level === 1 ? (kind === 'same' ? 'Both notes were the same.' : `The second note was ${kind}.`) : level === 2 ? `This tune: ${SHAPES[kind].name.toLowerCase()}.` : `It was ${kind}. ${kind === 'major' ? 'Major chords sound bright.' : 'Minor chords sound darker.'}`,
    };
  });
  const TASKS = [
    () => [6, 5, 4, 3].map((wide, i) => { // the widest jump in each flight
      const notes = [between(3, 8)];
      while (notes.length < 7) { const by = pick([0, wide, wide, -wide, -wide, -1, 1].slice(0, i > 1 ? 7 : 5)), to = notes.at(-1) + by; if (to >= 0 && to < SCALE.length) notes.push(to); }
      return { skill: 'higher', prompt: `Flight ${i + 1} of 4: fly by ear`, explain: '', board: { type: 'fly', notes: notes.map(n => MIDI[n]), gap: 3.5 } };
    }),
    () => Workshop.cycle(Object.keys(SHAPES), 8).map(kind => {
      const { steps, name } = SHAPES[kind], from = between(0, SCALE.length - 5), sound = s => line(s.shape.map(v => SCALE[from + v])), rest = steps[0] === 2 ? 0 : 2;
      return { skill: kind, prompt: 'Draw the tune you hear', hint: 'Sing the tune. Does your hand move up or down?', hear: sound({ shape: steps }), explain: `${name}.`,
        tip: 'Drag across the grid to draw. The first dot is set for you.', board: { type: 'paint', lanes: [{ id: 'shape', name: 'Your tune', plain: true, dots: true, rows: ['Low', '', 'Middle', '', 'High'], start: [steps[0], rest, rest, rest, rest], locked: [true] }], answer: { shape: steps }, sound } };
    }),
    () => Workshop.cycle(['major', 'minor'], 8).map((kind, i) => {
      const root = between(57, 65), notes = m => [root, root + 2 + m, root + 7], rolled = c => [...c.map((n, j) => [n, j * 0.4, 0.45]), [c, 1.3, 1.5, 0.16]];
      return { skill: kind, prompt: 'Match the chord', hint: 'Play yours, then the other one. Hum the middle note. Is yours too high or too low?', hear: rolled(notes(kind === 'major' ? 2 : 1)), explain: `It is ${kind}. ${kind === 'major' ? 'Major chords sound bright.' : 'Minor chords sound darker. The middle note is one half step lower.'}`,
        board: { type: 'mix', start: { middle: i % 2 ? 0 : 3, name: null }, answer: { middle: kind === 'major' ? 2 : 1, name: kind === 'major' ? 0 : 1 }, sound: s => rolled(notes(s.middle)),
          controls: [{ id: 'middle', label: 'Middle note', slider: true, options: ['Lowest', 'Low', 'High', 'Highest'] }, { id: 'name', label: 'It sounds', options: ['Major', 'Minor'] }],
          view: s => svg(300, 130, [[0, '#1d74b8'], [2 + s.middle, '#d5331f'], [7, '#1d74b8']].map(([n, c]) => `<rect x="60" y="${106 - n * 13}" width="180" height="15" rx="7" fill="${c}"/>`).join(''), 'Your chord has three notes. The middle one moves.') } };
    }),
  ];
  const tasks = level => TASKS[level - 1]();
  const start = (level, mission) => Workshop.run(tasks(level), mission);
  return { id: 'ears', title: 'Sky High', blurb: 'Steer a rocket by ear, draw tunes and tune chords.', levels: LEVELS, brief, questions, tasks, start, makeRounds, SCALE, skillName: key => NAMES[key] || null };
})();
