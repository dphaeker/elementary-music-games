// Shape Shifters: hear how a piece is built from sections.
const FormGame = (() => {
  const LEVELS = [{ title: 'Same or different' }, { title: 'AB and ABA' }, { title: 'Verses and rondos' }];
  const ROUNDS = 10;
  const run = (names, beats) => names.split(' ').map(n => [n, beats]);
  // Three sets of short sections. Each lasts four beats, and A, B and C sound clearly different.
  const TUNES = [
    { A: [...run('C4 E4', 0.5), ...run('G4 E4 C4', 1)], B: run('A4 G4 A4 G4 F4 E4 F4 D4', 0.5), C: run('G4 C5', 2) },
    { A: [['G4', 1], ...run('G4 A4', 0.5), ...run('G4 E4', 1)], B: run('C5 B4 A4 G4 F4 E4 D4 D4', 0.5), C: run('C4 F4', 2) },
    { A: [...run('E4 D4', 1), ['C4', 2]], B: [...run('E4 F4 G4 A4', 0.5), ['C5', 2]], C: run('C5 G4 C5 G4 C5 G4 C5 G4', 0.5) },
  ];
  const FORMS = { AA: 'AA', AB: 'AB', ABA: 'ABA', AAB: 'AAB', ABB: 'ABB', ABAB: 'Verse and refrain', ABACA: 'Rondo', AABA: 'AABA', AABB: 'AABB' };
  const COLORS = { A: ['#ffc929', '#14264a'], B: ['#1d74b8', '#fff'], C: ['#d5331f', '#fff'] };
  const blocks = form => svg(form.length * 46 + 4, 50, [...form].map((l, i) => `<rect x="${3 + i * 46}" y="3" width="42" height="42" rx="${l === 'A' ? 4 : l === 'B' ? 21 : 12}" fill="${COLORS[l][0]}" stroke="#14264a" stroke-width="2.500"/><text x="${24 + i * 46}" y="33" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="22" fill="${COLORS[l][1]}">${l}</text>`).join(''), [...form].join(' '));

  function phrase(form, tune) {
    const beat = 0.36, out = [];
    let at = 0;
    for (const letter of form) {
      for (const [name, beats] of tune[letter]) { out.push([name, at, beats * beat * 0.92]); at += beats * beat; }
      at += 0.3; // a small breath between sections
    }
    return out;
  }
  const play = notes => { Sound.start(); Sound.stop(); Sound.phrase(notes); };
  const hear = (notes, text = 'Play it again') => h('button', { onclick: () => play(notes) }, text);

  function makeRounds(level) {
    const kinds = [['AA', 'AB'], ['AA', 'AB', 'ABA', 'AAB', 'ABB'], ['ABA', 'ABAB', 'ABACA', 'AABA']][level - 1], list = [];
    while (list.length < ROUNDS) list.push(...shuffle(kinds));
    return list.slice(0, ROUNDS).map(form => ({ form, tune: pick(TUNES) }));
  }
  const questions = level => makeRounds(level).map(({ form, tune }) => {
    const notes = phrase(form, tune), common = { tool: hear(notes), autoplay: () => play(notes) };
    if (level === 1) return { ...common, skill: 'same-different', prompt: 'You hear two sections. Are they the same or different?', choices: [{ text: 'The same (A A)' }, { text: 'Different (A B)' }], answer: form === 'AA' ? 0 : 1, explain: form === 'AA' ? 'The second section repeats the first.' : 'The second section is new, so we call it B.' };
    const options = level === 2 ? shuffle(shuffle(['AA', 'AB', 'ABA', 'AAB', 'ABB'].filter(f => f !== form)).slice(0, 3).concat(form)) : shuffle(['ABA', 'ABAB', 'ABACA', 'AABA']);
    return { ...common, skill: `form-${form}`, prompt: 'Which pattern matches the music?', choices: options.map(f => ({ html: blocks(f) })), answer: options.indexOf(form), explain: `It was ${[...form].join(' ')}${form === 'ABACA' ? ', a rondo. A keeps coming back' : form === 'ABAB' ? ', like a verse and refrain' : ''}.` };
  });
  function brief(level) {
    const show = [['AA', 'AB'], ['AB', 'ABA'], ['ABAB', 'ABACA']][level - 1];
    const text = { AA: 'The same section twice.', AB: 'Two different sections.', ABA: 'A comes back at the end, like bread around a sandwich.', ABAB: 'A song with a verse and refrain takes turns. The refrain keeps the same words and tune each time.', ABACA: 'In a rondo, A keeps coming back between new sections.' };
    return h('div', { class: 'stack' }, h('p', {}, 'Music is built from sections, like a rocket is built from stages. We name them with letters. The first section is A. A new one is B, and the next new one is C.'),
      h('div', { class: 'cards' }, show.map(f => h('div', { class: 'figure stack tight' }, h('h3', {}, FORMS[f]), h('div', { class: 'blocks', html: blocks(f) }), h('p', { class: 'small' }, text[f]), hear(phrase(f, TUNES[0]), 'Hear it')))),
      h('p', {}, 'There is a short breath between sections. When a section starts, ask yourself: have I heard this before?'));
  }
  const start = (level, mission) => runQuiz(questions(level), mission);
  return { id: 'form', title: 'Shape Shifters', blurb: 'Hear the pattern: AB, ABA or rondo?', levels: LEVELS, brief, questions, start, makeRounds, TUNES,
    skillName: key => key === 'same-different' ? 'Same or different sections' : key.startsWith('form-') && FORMS[key.slice(5)] ? `Hearing the form ${[...key.slice(5)].join(' ')}` : null };
})();
