// Secret Signals: what the signs on a page of music tell you to do.
const SignalsGame = (() => {
  const INK = '#14264a';
  // A Bravura sign centered on (x, y).
  const sign = (name, x, y, size) => {
    const [l, b, r, t] = GLYPH_BOXES[name];
    return `<path d="${GLYPHS[name]}" fill="${INK}" transform="translate(${x - (l + r) / 2 * size} ${y + (b + t) / 2 * size}) scale(${size} ${-size})"/>`;
  };
  const picture = (body, label) => svg(120, 90, body, label);
  const word = text => picture(`<text x="60" y="52" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="${text.length > 9 ? 18 : text.length > 7 ? 22 : 26}" fill="${INK}">${text}</text>`, text);
  const onNote = (extra, label) => picture(Notation.symbol('quarter', 52, 72, 13) + extra, label);

  const tune = ['C4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'C4'];
  // gap: seconds between notes; volume and length can depend on the note's place
  const demo = ({ gap = () => 0.3, volume = () => 0.25, length = () => 0.3, notes = tune }) => {
    let at = 0;
    return notes.map((n, i) => { const step = [n, at, length(i), volume(i)]; at += gap(i); return step; });
  };
  const loud = v => demo({ volume: () => v });
  const speed = s => demo({ gap: () => s, length: () => s });

  // id: { name, means, art, hear }
  const SIGNS = {
    pp: { name: 'pianissimo', means: 'Play very softly', art: picture(sign('pp', 60, 45, 0.09), 'two letter p signs'), hear: loud(0.03) },
    p: { name: 'piano', means: 'Play softly', art: picture(sign('p', 60, 45, 0.1), 'letter p sign'), hear: loud(0.07) },
    mp: { name: 'mezzo piano', means: 'Play medium soft', art: picture(sign('mp', 60, 45, 0.09), 'letters m p sign'), hear: loud(0.13) },
    mf: { name: 'mezzo forte', means: 'Play medium loud', art: picture(sign('mf', 60, 45, 0.09), 'letters m f sign'), hear: loud(0.24) },
    f: { name: 'forte', means: 'Play loudly', art: picture(sign('f', 60, 45, 0.1), 'letter f sign'), hear: loud(0.42) },
    ff: { name: 'fortissimo', means: 'Play very loudly', art: picture(sign('ff', 60, 45, 0.09), 'two letter f signs'), hear: loud(0.65) },
    crescendo: { name: 'crescendo', means: 'Get louder little by little', art: picture(`<path d="M104 26L16 45l88 19" fill="none" stroke="${INK}" stroke-width="4"/>`, 'lines that open to the right'), hear: demo({ volume: i => 0.04 + i * 0.07 }) },
    decrescendo: { name: 'decrescendo', means: 'Get softer little by little', art: picture(`<path d="M16 26l88 19-88 19" fill="none" stroke="${INK}" stroke-width="4"/>`, 'lines that close to the right'), hear: demo({ volume: i => 0.53 - i * 0.07 }) },

    sharp: { name: 'sharp', means: 'Play the note a half step higher', art: picture(sign('sharp', 60, 45, 0.09), 'sign like a number sign'), hear: demo({ notes: ['F4', 'F#4'], gap: () => 0.6, length: () => 0.6 }) },
    flat: { name: 'flat', means: 'Play the note a half step lower', art: picture(sign('flat', 60, 45, 0.1), 'sign like a small letter b'), hear: demo({ notes: ['B4', 'Bb4'], gap: () => 0.6, length: () => 0.6 }) },
    natural: { name: 'natural', means: 'Cancel a sharp or flat', art: picture(sign('natural', 60, 45, 0.1), 'square sign with two stems'), hear: demo({ notes: ['F#4', 'F4'], gap: () => 0.6, length: () => 0.6 }) },
    staccato: { name: 'staccato', means: 'Play the note short and bouncy', art: onNote(`<circle cx="59.500" cy="86" r="3.500" fill="${INK}"/>`, 'note with a dot under it'), hear: demo({ length: () => 0.07 }) },
    accent: { name: 'accent', means: 'Play this note stronger', art: onNote(sign('accent', 60, 12, 0.07), 'note with a sideways v above it'), hear: demo({ volume: i => i % 4 ? 0.12 : 0.5 }) },
    fermata: { name: 'fermata', means: 'Hold the note longer than usual', art: onNote(sign('fermata', 60, 13, 0.06), 'note with an arch and dot above it'), hear: demo({ notes: tune.slice(0, 5), gap: i => i === 4 ? 1 : 0.3, length: i => i === 4 ? 1.8 : 0.3 }) },

    largo: { name: 'largo', means: 'Very slow', art: word('Largo'), hear: speed(0.95) },
    andante: { name: 'andante', means: 'Walking speed', art: word('Andante'), hear: speed(0.55) },
    allegro: { name: 'allegro', means: 'Fast and lively', art: word('Allegro'), hear: speed(0.25) },
    presto: { name: 'presto', means: 'Very fast', art: word('Presto'), hear: speed(0.14) },
    ritardando: { name: 'ritardando', means: 'Slow down little by little', art: word('rit.'), hear: demo({ gap: i => 0.22 + i * 0.09, length: i => 0.22 + i * 0.09 }) },
    repeat: { name: 'repeat sign', means: 'Go back and play it again', art: picture(`${[0, 1, 2, 3, 4].map(i => `<path d="M14 ${25 + i * 10}h92" stroke="#8a94b8" stroke-width="1.500"/>`).join('')}${sign('repeat', 90, 45, 0.04)}`, 'thick line with two dots at the end of a staff'), hear: demo({ notes: ['C4', 'E4', 'G4', 'C4', 'E4', 'G4'] }) },
  };
  const flowing = demo({ gap: () => 0.4, length: () => 0.62 });
  const extra = (name, means, art, hear = null) => ({ name, means, art, hear });
  const boxed = (text, label) => picture(`${[0, 1, 2, 3, 4].map(i => `<path d="M14 ${45 + i * 9}h92" stroke="#8a94b8" stroke-width="1.500"/>`).join('')}<path d="M20 38V16h84" fill="none" stroke="${INK}" stroke-width="3"/><text x="28" y="35" font-family="Georgia,serif" font-weight="700" font-size="19" fill="${INK}">${text}</text>`, label);
  Object.assign(SIGNS, {
    adagio: extra('adagio', 'Slow and gentle', word('Adagio'), speed(0.75)), moderato: extra('moderato', 'Medium speed', word('Moderato'), speed(0.42)), vivace: extra('vivace', 'Quick and full of life', word('Vivace'), speed(0.19)),
    accelerando: extra('accelerando', 'Speed up little by little', word('accel.'), demo({ gap: i => 0.75 - i * 0.08, length: i => 0.75 - i * 0.08 })), atempo: extra('a tempo', 'Go back to the first speed', word('a tempo'), demo({ gap: i => i > 1 && i < 5 ? 0.6 : 0.25, length: i => i > 1 && i < 5 ? 0.6 : 0.25 })),
    legato: extra('legato', 'Play smoothly, with no gaps', word('legato'), flowing),
    dolce: extra('dolce', 'Sweetly', word('dolce'), demo({ gap: () => 0.5, length: () => 0.7, volume: () => 0.1 })), cantabile: extra('cantabile', 'In a singing style', word('cantabile'), demo({ gap: () => 0.5, length: () => 0.75, volume: i => 0.14 + 0.03 * Math.min(i, 7 - i) })),
    marcato: extra('marcato', 'Mark every note strongly', word('marcato'), demo({ gap: () => 0.4, length: () => 0.22, volume: () => 0.5 })), maestoso: extra('maestoso', 'Grand and majestic', word('Maestoso'), demo({ gap: () => 0.7, length: () => 0.7, volume: () => 0.45 })),
    tenuto: extra('tenuto', 'Hold the note for its full length', onNote(`<path d="M50 85h19" stroke="${INK}" stroke-width="3.500"/>`, 'note with a short line under it'), demo({ gap: () => 0.45, length: () => 0.48 })), giocoso: extra('giocoso', 'Playfully', word('giocoso'), demo({ gap: i => i % 2 ? 0.15 : 0.3, length: () => 0.1 })),
    first: extra('first ending', 'Play this ending the first time only', boxed('1.', 'bracket with the number 1 over a staff')), second: extra('second ending', 'Play this ending after the repeat', boxed('2.', 'bracket with the number 2 over a staff')),
    fine: extra('fine', 'The end of the piece', word('Fine')), dacapo: extra('da capo al fine', 'Go back to the beginning, then stop at Fine', word('D.C. al Fine')), dalsegno: extra('dal segno al fine', 'Go back to the special sign, then stop at Fine', word('D.S. al Fine')), coda: extra('to coda', 'Jump ahead to the ending section', word('To Coda')),
    ppp: extra('pianississimo', 'Play as softly as you can', word('ppp'), loud(0.015)), fff: extra('fortississimo', 'Play as loudly as you can', word('fff'), loud(0.75)), sforzando: extra('sforzando', 'Give this note a sudden strong accent', word('sfz'), demo({ volume: i => i === 4 ? 0.7 : 0.1 })), fortepiano: extra('fortepiano', 'Start loud, then be soft at once', word('fp'), demo({ volume: i => i === 0 ? 0.65 : 0.06 })),
    subito: extra('subito', 'Suddenly', word('subito'), demo({ volume: i => i < 4 ? 0.06 : 0.55 })), poco: extra('poco a poco', 'Little by little', word('poco a poco'), demo({ volume: i => 0.05 + i * 0.05 })),
    rubato: extra('rubato', 'Stretch and squeeze the time with feeling', word('rubato'), demo({ gap: i => [0.6, 0.45, 0.3, 0.25, 0.7, 0.35, 0.5, 0.6][i], length: i => [0.6, 0.45, 0.3, 0.25, 0.7, 0.35, 0.5, 0.6][i] })), conbrio: extra('con brio', 'With energy and spirit', word('con brio'), demo({ gap: () => 0.2, length: () => 0.16, volume: () => 0.45 })),
    pizzicato: extra('pizzicato', 'Pluck the strings', word('pizz.'), demo({ gap: () => 0.32, length: () => 0.09, volume: () => 0.4 })), arco: extra('arco', 'Play with the bow again', word('arco'), flowing), trill: extra('trill', 'Switch quickly between two notes', word('tr~~~'), demo({ notes: Array.from({ length: 14 }, (_, i) => i % 2 ? 'A4' : 'G4'), gap: () => 0.085, length: () => 0.09 })),
    sempre: extra('sempre', 'Always', word('sempre')), morendo: extra('morendo', 'Fade away to nothing', word('morendo'), demo({ gap: i => 0.35 + i * 0.04, length: i => 0.35 + i * 0.04, volume: i => 0.3 * 0.68 ** i })),
  });
  const LEVELS = [
    { title: 'Loud and soft', ids: ['pp', 'p', 'mp', 'mf', 'f', 'ff', 'crescendo', 'decrescendo'], tip: 'Piano means soft and forte means loud. Mezzo means medium. All three are Italian words.' },
    { title: 'Note changers', ids: ['sharp', 'flat', 'natural', 'staccato', 'accent', 'fermata'], tip: 'A half step is the smallest step on a piano, from one key to the very next key, black or white.' },
    { title: 'Speed and road signs', ids: ['largo', 'andante', 'allegro', 'presto', 'ritardando', 'repeat'], tip: 'The speed of music is called the tempo. Tempo words are usually Italian.' },
    { title: 'More speed words', ids: ['adagio', 'moderato', 'vivace', 'accelerando', 'atempo', 'legato'], tip: 'Composers write tempo words at the start of a piece and whenever the speed changes.' },
    { title: 'Style and touch', ids: ['dolce', 'cantabile', 'marcato', 'maestoso', 'tenuto', 'giocoso', 'staccato'], tip: 'Style words tell you the feeling. The way you start and stop each note is called articulation.' },
    { title: 'Road map signs', ids: ['repeat', 'first', 'second', 'fine', 'dacapo', 'dalsegno', 'coda'], tip: 'Da capo means from the head, or the beginning. Dal segno means from the sign. Fine is Italian for end.' },
    { title: 'Shades of loud and soft', ids: ['ppp', 'fff', 'sforzando', 'fortepiano', 'subito', 'poco', 'crescendo', 'decrescendo'], tip: 'Subito and poco a poco are opposites. One is sudden and the other is gradual.' },
    { title: 'Playing with expression', ids: ['rubato', 'conbrio', 'pizzicato', 'arco', 'trill', 'sempre', 'morendo'], tip: 'Pizzicato and arco are for string players. Rubato means robbed time: you borrow time from one note and give it back to another.' },
  ];
  const ROUNDS = 10;
  const play = id => { Sound.start(); Sound.stop(); Sound.phrase(SIGNS[id].hear); };
  const hearButton = id => h('button', { onclick: () => play(id) }, 'Hear it');

  const brief = level => h('div', { class: 'stack' }, h('p', {}, 'Signs tell musicians how to play the notes. Press Hear it to find out what each one does.'),
    h('div', { class: 'cards' }, LEVELS[level - 1].ids.map(id => h('div', { class: 'sign figure' }, h('div', { html: SIGNS[id].art }), h('div', {}, h('h3', {}, SIGNS[id].name), h('p', { class: 'small' }, SIGNS[id].means), SIGNS[id].hear && hearButton(id))))),
    h('p', {}, LEVELS[level - 1].tip), h('p', {}, 'Next you will answer 10 questions about these signs.'));

  function makeRounds(level) {
    const { ids } = LEVELS[level - 1], list = [];
    while (list.length < ROUNDS) list.push(...shuffle(ids));
    return list.slice(0, ROUNDS).map((id, i) => ({ id, findSign: i % 2 === 1, options: shuffle(shuffle(ids.filter(x => x !== id)).slice(0, 3).concat(id)) }));
  }
  const questions = level => makeRounds(level).map(({ id, findSign, options }) => {
    const s = SIGNS[id];
    return {
      skill: id, prompt: findSign ? `Find the sign: ${s.means[0].toLowerCase()}${s.means.slice(1)}` : 'What does this sign tell you to do?', figure: findSign ? null : s.art, tool: s.hear && hearButton(id),
      choices: options.map(o => findSign ? { html: SIGNS[o].art } : { text: SIGNS[o].means }), answer: options.indexOf(id), explain: `This is ${s.name}: ${s.means[0].toLowerCase()}${s.means.slice(1)}.`,
    };
  });
  const start = (level, mission) => runQuiz(questions(level), mission);
  return { id: 'signals', title: 'Secret Signals', blurb: 'Crack the code of loud, soft, sharp, flat, fast and slow.', levels: LEVELS, brief, questions, start, makeRounds, SIGNS,
    skillName: key => Object.hasOwn(SIGNS, key) ? SIGNS[key].name[0].toUpperCase() + SIGNS[key].name.slice(1) : null };
})();
