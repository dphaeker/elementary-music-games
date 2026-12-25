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
    return h('div', { class: 'stack' }, h('p', {}, ['You will hear two notes. Is the second one higher, lower or the same?', 'You will hear five notes. Pick the picture that moves the same way.', 'You will hear a chord, first one note at a time and then all together. Is it major or minor?'][level - 1]),
      h('div', { class: 'cards' }, examples), h('p', {}, 'Turn your sound on and try the examples. Then answer 10 questions. You can play each one as often as you like.'));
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
  function start(level, { stage, progress, finish, onLeave }) {
    const rounds = makeRounds(level), skills = {};
    let earned = 0;
    onLeave(() => Sound.stop());
    const next = i => {
      if (i === rounds.length) return finish({ earned, possible: rounds.length, skills });
      progress(i / rounds.length);
      const { kind, phrase } = rounds[i];
      const options = level === 1 ? ['higher', 'same', 'lower'] : level === 2 ? shuffle(shuffle(Object.keys(SHAPES).filter(k => k !== kind)).slice(0, 3).concat(kind)) : ['major', 'minor'];
      askQuestion(stage, {
        prompt: ['Is the second note higher, lower or the same?', 'Which picture matches the tune?', 'Is this chord major or minor?'][level - 1],
        tool: hearButton(phrase), choices: options.map(k => level === 2 ? { html: shapePicture(k) } : { text: ANSWERS[k] }), answer: options.indexOf(kind),
        explain: level === 1 ? (kind === 'same' ? 'Both notes were the same.' : `The second note was ${kind}.`) : level === 2 ? `This tune: ${SHAPES[kind].name.toLowerCase()}.` : `It was ${kind}. ${kind === 'major' ? 'Major chords sound bright.' : 'Minor chords sound darker.'}`,
      }, right => {
        earned += right ? 1 : 0;
        const s = skills[kind] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++;
        next(i + 1);
      });
      play(phrase);
    };
    next(0);
  }
  return { id: 'ears', title: 'Sky High', blurb: 'Use your ears. Is the music going up or down?', levels: LEVELS, brief, start, makeRounds, SCALE, skillName: key => NAMES[key] || null };
})();
