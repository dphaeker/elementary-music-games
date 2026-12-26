// Shape Shifters: rebuild songs from their sections.
const FormGame = (() => {
  const LEVELS = [{ title: 'Same or different' }, { title: 'AB and ABA' }, { title: 'Verses and rondos' },
    { title: 'Longer forms' }, { title: 'Maps of popular songs' }, { title: 'Theme and variations' }, { title: 'Textures' }, { title: 'How ideas grow' }]; // level 4 is grade 4, and so on
  const ROUNDS = 10;
  const run = (names, beats) => names.split(' ').map(n => [n, beats]);
  // Three sets of short sections. Each lasts four beats, and A, B and C sound clearly different.
  const TUNES = [
    { A: [...run('C4 E4', 0.5), ...run('G4 E4 C4', 1)], B: run('A4 G4 A4 G4 F4 E4 F4 D4', 0.5), C: run('G4 C5', 2) },
    { A: [['G4', 1], ...run('G4 A4', 0.5), ...run('G4 E4', 1)], B: run('C5 B4 A4 G4 F4 E4 D4 D4', 0.5), C: run('C4 F4', 2) },
    { A: [...run('E4 D4', 1), ['C4', 2]], B: [...run('E4 F4 G4 A4', 0.5), ['C5', 2]], C: run('C5 G4 C5 G4 C5 G4 C5 G4', 0.5) },
  ];
  const FORMS = { AA: 'AA', AB: 'AB', ABA: 'ABA', AAB: 'AAB', ABB: 'ABB', ABAB: 'Verse and refrain', ABACA: 'Rondo', AABA: 'AABA', AABB: 'AABB', ABAC: 'ABAC', ABCA: 'ABCA', ABABCB: 'Song with a bridge' };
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
  // ---- Levels 4 to 8 ----
  const PARTS = { A: 'Verse', B: 'Chorus', C: 'Bridge' }, SONG_FORMS = ['ABAB', 'ABABCB', 'AABA', 'AAB'];
  const songMap = form => [...form].map(l => PARTS[l]).join(', ');
  const LONG_FORMS = ['ABACA', 'AABA', 'ABAC', 'ABCA', 'AABB'];
  const BEAT = 0.4;
  const run2 = (notes, beat = BEAT, from = 0, volume = 0.3) => { let at = from; return notes.map(([n, b]) => { const step = [n, at, b * beat * 0.95, volume]; at += b * beat; return step; }); };
  const lasts = notes => notes.reduce((n, x) => n + x[1], 0);
  const midi = name => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12 * (Number(name.at(-1)) + 1);
  const theme = tune => [...tune.A, ...tune.B].map(([n, b]) => [midi(n), b]);
  const CHANGES = { // what a variation can do to the theme
    faster: ['It is faster', 'The notes are the same but quicker.', t => run2(t, BEAT * 0.55)],
    minor: ['It changed to minor', 'The 3rd, 6th and 7th notes are lower.', t => run2(t.map(([n, b]) => [[4, 9, 11].includes(n % 12) ? n - 1 : n, b]))],
    lower: ['It is an octave lower', 'The tune is the same but deeper.', t => run2(t.map(([n, b]) => [n - 12, b]))],
    decorated: ['Extra notes decorate it', 'Quick neighbor notes fill in the tune.', t => run2(t.flatMap(([n, b]) => b >= 1 ? [[n, b / 4], [n + 2, b / 4], [n, b / 2]] : [[n, b / 2], [n + 12, b / 2]]))],
  };
  const varied = (tune, kind) => { const first = run2(theme(tune)), gap = lasts(theme(tune)) * BEAT + 0.7; return [...first, ...CHANGES[kind][2](theme(tune)).map(([n, at, l, v]) => [n, at + gap, l, v])]; };
  const TEXTURES = {
    alone: ['One melody alone', 'This is called monophony.', t => run2(t)],
    chords: ['A melody with chords', 'This is called homophony.', t => [...run2(t), ...[[48, 55, 64], [48, 55, 64], [53, 57, 60], [43, 55, 59]].map((c, i) => [c, i * 2 * BEAT, 2 * BEAT, 0.12])]],
    round: ['A round (the same tune, starting later)', 'Two tunes at once is called polyphony.', t => [...run2(t), ...run2(t.map(([n, b]) => [n - 12, b]), BEAT, 2 * BEAT, 0.24)]],
    ostinato: ['A melody over a repeating pattern', 'A short pattern that repeats is called an ostinato.', t => [...run2(t), ...Array.from({ length: 16 }, (_, i) => [[48, 55, 52, 55][i % 4], i * BEAT / 2, BEAT / 2 * 0.8, 0.16])]],
  };
  const SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];
  const GROWTH = { // what the second idea does with the first; a motif is a list of scale places
    repeat: ['Repetition', 'The idea comes back unchanged.', m => m], sequence: ['Sequence', 'The idea moves to a higher or lower place.', m => m.map(p => p + 2)],
    upside: ['Inversion', 'The idea is turned upside down.', m => m.map(p => 2 * m[0] - p)], backward: ['Retrograde', 'The idea is played backward.', m => [...m].reverse()], longer: ['Augmentation', 'The idea is stretched to longer notes.', m => m],
  };
  const MOTIFS = [[4, 5, 6, 4], [4, 6, 5, 7], [5, 4, 3, 6], [4, 4, 5, 7], [6, 5, 3, 4]];
  const grown = (motif, kind) => { const play1 = m => m.map(p => [SCALE[p], 1]); return [...run2(play1(motif)), ...run2(play1(GROWTH[kind][2](motif)), kind === 'longer' ? BEAT * 2 : BEAT, 4 * BEAT + 0.6)]; };
  const SETS = { 6: [CHANGES, 'You hear a theme, then a variation. What changed?', 'variation', kind => varied(pick(TUNES), kind)], 7: [TEXTURES, 'What texture do you hear?', 'texture', kind => TEXTURES[kind][2](theme(pick(TUNES)))], 8: [GROWTH, 'You hear an idea twice. What happened the second time?', 'growth', kind => grown(pick(MOTIFS), kind)] };
  const tenOf = kinds => { const list = []; while (list.length < ROUNDS) list.push(...shuffle(kinds)); return list.slice(0, ROUNDS); };
  function harder(level) {
    if (SETS[level]) {
      const [set, prompt, skill, sound] = SETS[level], keys = Object.keys(set);
      return tenOf(keys).map(kind => { const notes = sound(kind); return { skill: `${skill}-${kind}`, prompt, tool: hear(notes), autoplay: () => play(notes), choices: keys.map(k => ({ text: set[k][0] })), answer: keys.indexOf(kind), explain: `${set[kind][0]}. ${set[kind][1]}`, notes, kind }; });
    }
    const forms = level === 4 ? LONG_FORMS : SONG_FORMS;
    return tenOf(forms).map(form => {
      const notes = phrase(form, pick(TUNES)), options = level === 4 ? shuffle(shuffle(forms.filter(f => f !== form)).slice(0, 3).concat(form)) : shuffle(forms);
      return { skill: `form-${form}`, prompt: level === 4 ? 'Which pattern matches the music?' : 'Which song map matches the music?', tool: hear(notes), autoplay: () => play(notes), choices: options.map(f => level === 4 ? { html: blocks(f) } : { text: songMap(f) }), answer: options.indexOf(form), explain: level === 4 ? `It was ${[...form].join(' ')}.` : `It went: ${songMap(form).toLowerCase()}.`, notes, kind: form };
    });
  }
  function harderBrief(level) {
    const text = { 4: 'Longer pieces mix sections that return with sections that are new. Listen for A coming home.', 5: 'Popular songs use a map. The verse tells the story. The chorus is the part everyone remembers. The bridge is a surprise before the end.', 6: 'A composer can play a tune, then play it again with a change. Each new version is a variation.', 7: 'Texture means how many layers of sound there are and how they fit together.', 8: 'A motif is a short musical idea. Composers grow whole pieces by changing a motif.' }[level];
    const cards = SETS[level] ? Object.entries(SETS[level][0]).map(([k, [name, note]]) => [name, note, level === 6 ? varied(TUNES[0], k) : level === 7 ? TEXTURES[k][2](theme(TUNES[0])) : grown(MOTIFS[1], k)])
      : level === 4 ? ['ABACA', 'ABCA', 'AABB'].map(f => [f === 'ABACA' ? 'Rondo' : [...f].join(' '), '', phrase(f, TUNES[0]), blocks(f)]) : SONG_FORMS.map(f => [songMap(f), f === 'AABA' ? 'Two verses, a new part, then the verse again.' : '', phrase(f, TUNES[0]), blocks(f)]);
    return h('div', { class: 'stack' }, h('p', {}, text), h('div', { class: 'cards' }, cards.map(([name, note, notes, html]) => h('div', { class: 'figure stack tight' }, h('h3', {}, name), html && h('div', { class: 'blocks', html }), note && h('p', { class: 'small' }, note), h('div', {}, hear(notes, 'Hear it'))))), h('p', {}, { 6: 'You will hear a theme and a variation. Set the switches until yours sounds the same.', 7: 'You will turn layers on and off until your mix sounds the same.', 8: 'You will see a short idea and draw the answer to it.' }[level] || 'You will hear a song and rebuild it from its sections.'));
  }

  const questions = level => level > 3 ? harder(level) : makeRounds(level).map(({ form, tune }) => {
    const notes = phrase(form, tune), common = { tool: hear(notes), autoplay: () => play(notes) };
    if (level === 1) return { ...common, skill: 'same-different', prompt: 'You hear two sections. Are they the same or different?', choices: [{ text: 'The same (A A)' }, { text: 'Different (A B)' }], answer: form === 'AA' ? 0 : 1, explain: form === 'AA' ? 'The second section repeats the first.' : 'The second section is new, so we call it B.' };
    const options = level === 2 ? shuffle(shuffle(['AA', 'AB', 'ABA', 'AAB', 'ABB'].filter(f => f !== form)).slice(0, 3).concat(form)) : shuffle(['ABA', 'ABAB', 'ABACA', 'AABA']);
    return { ...common, skill: `form-${form}`, prompt: 'Which pattern matches the music?', choices: options.map(f => ({ html: blocks(f) })), answer: options.indexOf(form), explain: `It was ${[...form].join(' ')}${form === 'ABACA' ? ', a rondo. A keeps coming back' : form === 'ABAB' ? ', like a verse and refrain' : ''}.` };
  });
  function brief(level) {
    if (level > 3) return harderBrief(level);
    const show = [['AA', 'AB'], ['AB', 'ABA'], ['ABAB', 'ABACA']][level - 1];
    const text = { AA: 'The same section twice.', AB: 'Two different sections.', ABA: 'A comes back at the end, like bread around a sandwich.', ABAB: 'A song with a verse and refrain takes turns. The refrain keeps the same words and tune each time.', ABACA: 'In a rondo, A keeps coming back between new sections.' };
    return h('div', { class: 'stack' }, h('p', {}, 'Music is built from sections, like a rocket is built from stages. We name them with letters. The first section is A. A new one is B, and the next new one is C.'),
      h('div', { class: 'cards' }, show.map(f => h('div', { class: 'figure stack tight' }, h('h3', {}, FORMS[f]), h('div', { class: 'blocks', html: blocks(f) }), h('p', { class: 'small' }, text[f]), hear(phrase(f, TUNES[0]), 'Hear it')))),
      h('p', {}, 'There is a short breath between sections. When a section starts, ask yourself: have I heard this before? You will rebuild each song by putting its blocks in order.'));
  }

  // ---- Played missions: rebuild songs from blocks, change themes, mix layers and answer ideas ----
  const REBUILD = { 1: ['AB', 'AA', 'ABA', 'AAB', 'ABB', 'ABA'], 2: ['ABA', 'AAB', 'ABB', 'AABB', 'ABA', 'AABA'], 3: ['ABA', 'ABAB', 'AABA', 'ABACA', 'ABAB', 'ABACA'], 4: LONG_FORMS, 5: SONG_FORMS };
  const FORM_NOTES = { ABACA: 'This is a rondo. A keeps coming back.', ABAB: 'It takes turns, like a verse and refrain.', ABA: 'A comes home at the end.', ABABCB: 'The bridge comes once, before the last chorus.' };
  function buildTask(form, tune, songs, skill) {
    const letters = form.includes('C') ? ['A', 'B', 'C'] : ['A', 'B'], sound = phrase(form, tune);
    return { skill: skill || `form-${form}`, prompt: 'Rebuild the song you hear', hear: sound, slowText: 'Slower', slow: sound.map(([n, t, l]) => [n, t * 1.5, l * 1.5]), hint: 'Hear each block by itself. Then listen for the short breath between sections and match them one by one.',
      explain: `It went: ${songs ? songMap(form).toLowerCase() : [...form].join(' ')}. ${FORM_NOTES[form] || ''}`.trim(), board: { type: 'tiles', repeat: true, breath: 0.3, answer: [...form], tiles: shuffle(letters).map(l => ({ id: l, name: `Section ${l}`, label: songs ? PARTS[l] : '', html: blocks(l), phrase: phrase(l, tune) })) } };
  }
  // A variation with any mix of changes. Each knob is 0 (as in the theme) or 1.
  function variation(t, s) {
    let notes = t;
    if (s.minor) notes = notes.map(([n, b]) => [[4, 9, 11].includes(n % 12) ? n - 1 : n, b]);
    if (s.lower) notes = notes.map(([n, b]) => [n - 12, b]);
    if (s.decorated) notes = notes.flatMap(([n, b]) => b >= 1 ? [[n, b / 4], [n + 2, b / 4], [n, b / 2]] : [[n, b / 2], [n + 12, b / 2]]);
    return run2(notes, s.faster ? BEAT * 0.55 : BEAT);
  }
  const KNOBS = [['faster', 'Speed', ['Same', 'Faster']], ['minor', 'Key', ['Major', 'Minor']], ['lower', 'Height', ['Same', 'An octave lower']], ['decorated', 'Notes', ['Plain', 'Decorated']]];
  function varyTask(kinds) {
    const t = theme(pick(TUNES)), answer = Object.fromEntries(KNOBS.map(([k]) => [k, kinds.includes(k) ? 1 : 0])), after = lasts(t) * BEAT + 0.7;
    return { skill: `variation-${kinds[0]}`, prompt: kinds.length > 1 ? 'Make the same variation. Two things changed.' : 'Make the same variation', hear: [...run2(t), ...variation(t, answer).map(([n, at, l, v]) => [n, at + after, l, v])], hearText: 'Hear theme and variation', slow: variation(t, answer), slowText: 'Just the variation', hint: 'Check one thing at a time: speed, bright or dark, high or low, plain or busy.',
      explain: kinds.map(k => `${CHANGES[k][0]}. ${CHANGES[k][1]}`).join(' '), tip: 'Each time you turn a switch, you hear your variation.', board: { type: 'mix', controls: KNOBS.map(([id, label, options]) => ({ id, label, options })), start: { faster: 0, minor: 0, lower: 0, decorated: 0 }, answer, sound: s => variation(t, s) } };
  }
  const LAYERS = [['chords', 'Chords'], ['round', 'Second voice that starts later'], ['ostinato', 'Repeating pattern']];
  function layers(t, s) { const melody = run2(t); return [...melody, ...LAYERS.filter(([k]) => s[k]).flatMap(([k]) => TEXTURES[k][2](t).slice(melody.length))]; }
  function textureTask(kinds) {
    const t = theme(pick(TUNES)), answer = Object.fromEntries(LAYERS.map(([k]) => [k, kinds.includes(k) ? 1 : 0])), start = Object.fromEntries(LAYERS.map(([k]) => [k, kinds[0] === 'alone' ? 1 : 0]));
    return { skill: `texture-${kinds[0]}`, prompt: 'Mix the layers until yours matches', hear: layers(t, answer), hint: 'Turn on one layer at a time and compare it with the music.', explain: kinds.map(k => `${TEXTURES[k][0]}. ${TEXTURES[k][1]}`).join(' '), tip: 'The melody always plays. Turn the other layers on or off.',
      board: { type: 'mix', controls: LAYERS.map(([id, label]) => ({ id, label, options: ['Off', 'On'] })), start, answer, sound: s => layers(t, s) } };
  }
  const ASK = { repeat: 'Answer with a repetition', sequence: 'Answer with a sequence', upside: 'Answer with an inversion', backward: 'Answer with a retrograde', longer: 'Answer with an augmentation' };
  function growTask(kind) {
    const motif = pick(MOTIFS), long = kind === 'longer', step = by => motif.map(p => p + by), rows = Array.from({ length: 10 }, (_, i) => i ? i === 9 ? 'High' : '' : 'Low');
    const mine = s => s.idea.map((p, i) => [SCALE[long ? p : s.reply[i]], long ? [0.5, 1, 2][s.time[i]] : 1]);
    const good = s => { // 0 to 1
      if (long) return s.time.filter(v => v === 2).length / 4;
      if (kind === 'sequence') { const by = s.reply.map((p, i) => p - motif[i]); return by[0] && by.every(b => b === by[0]) ? 1 : 0.4; }
      const want = GROWTH[kind][2](motif); return s.reply.filter((p, i) => p === want[i]).length / 4;
    };
    const lane = long ? { id: 'time', name: 'Your answer: how long', rows: ['Half as long', 'The same', 'Twice as long'], start: [1, 1, 1, 1] } : { id: 'reply', name: 'Your answer', rows, plain: true, dots: true, start: [0, 0, 0, 0] };
    return { skill: `growth-${kind}`, prompt: ASK[kind], hint: { sequence: 'Move every note up by the same number of steps, or down.', upside: 'Start on the same note. When the idea goes up, go down by the same amount.', backward: 'Write the last note first.', repeat: 'Copy the idea just as it is.', longer: 'Make every note twice as long.' }[kind], explain: `${GROWTH[kind][0]}: ${GROWTH[kind][1][0].toLowerCase()}${GROWTH[kind][1].slice(1)}`, tip: 'The idea is on top. Draw your answer below it.',
      board: { type: 'paint', lanes: [{ id: 'idea', name: 'The idea', rows, plain: true, dots: true, start: motif, locked: [1, 1, 1, 1] }, lane], rule: good, answer: { idea: motif, ...(long ? { time: [2, 2, 2, 2] } : { reply: kind === 'sequence' ? step(1) : GROWTH[kind][2](motif) }) },
        sound: s => [...run2(motif.map(p => [SCALE[p], 1])), ...run2(mine(s), BEAT, 4 * BEAT + 0.6)] } };
  }
  function tasks(level) {
    if (level === 6) return [...shuffle(Object.keys(CHANGES)).map(k => varyTask([k])), ...shuffle([['faster', 'minor'], ['lower', 'decorated'], ['minor', 'lower'], ['decorated', 'faster']]).slice(0, 3).map(varyTask)];
    if (level === 7) return [...shuffle(Object.keys(TEXTURES)).map(k => textureTask([k])), ...shuffle([['chords', 'ostinato'], ['ostinato', 'round'], ['round', 'chords']]).map(textureTask)];
    if (level === 8) return [...shuffle(Object.keys(GROWTH)), ...shuffle(['sequence', 'upside', 'backward']).slice(0, 2)].map(growTask);
    const forms = REBUILD[level], tunes = Workshop.cycle(TUNES, 6);
    return Workshop.cycle(forms, 6).sort((a, b) => a.length - b.length).map((f, i) => buildTask(f, tunes[i], level === 5, level === 1 ? 'same-different' : null));
  }
  const start = (level, mission) => Workshop.run(tasks(level), mission);
  return { id: 'form', title: 'Shape Shifters', blurb: 'Rebuild songs block by block, then change and mix them.', levels: LEVELS, brief, questions, tasks, start, makeRounds, TUNES,
    skillName: key => key === 'same-different' ? 'Same or different sections' : key.startsWith('form-') && FORMS[key.slice(5)] ? `Hearing the form ${[...key.slice(5)].join(' ')}` : (([group, kind]) => { const set = Object.values(SETS).find(x => x[2] === group); return set && set[0][kind] ? `${{ variation: 'Variations', texture: 'Textures', growth: 'Growing ideas' }[group]}: ${set[0][kind][0].toLowerCase()}` : null; })(key.split('-')) };
})();
