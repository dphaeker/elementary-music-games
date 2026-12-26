// Beat Patrol: strong beats, time signatures and filling a measure.
const BeatsGame = (() => {
  const LEVELS = [{ title: 'Strong beats' }, { title: 'Time signatures' }, { title: 'Fill the measure' },
    { title: 'Four and five beats' }, { title: 'Sixteenth note math' }, { title: 'Meet 6/8' }, { title: 'Simple and compound' }, { title: 'Odd meters and cut time' }]; // level 4 is grade 4, and so on
  const ROUNDS = 10;
  const BEATS = { eighth: 0.5, pair: 1, quarter: 1, 'quarter-rest': 1, half: 2, 'half-rest': 2, 'dotted-half': 3, whole: 4, sixteenths: 1, 'dotted-quarter': 1.5, three: 1.5 };
  const NAME = { quarter: 'quarter note', half: 'half note', 'dotted-half': 'dotted half note', whole: 'whole note' };
  const beatsText = n => n === 1 ? '1 beat' : `${n} beats`;
  const pattern = top => ['STRONG', ...Array(top - 1).fill('weak')].join(', ');

  const groups = top => Array.from({ length: top === 4 ? 12 : 12 }, (_, i) => i % top === 0 ? [['C4', 'G4'], i * 0.45, 0.4, 0.4] : ['E4', i * 0.45, 0.18, 0.09]);
  const play = top => { Sound.start(); Sound.stop(); Sound.phrase(groups(top)); };
  const hear = (top, text = 'Play it again') => h('button', { onclick: () => play(top) }, text);

  const digits = (top, x = 44, bottom = 4) => `<g font-family="Bowlby One,Impact,sans-serif" font-size="34" fill="${Notation.INK}" text-anchor="middle"><text x="${x}" y="52">${top}</text><text x="${x}" y="86">${bottom}</text></g>`;
  const signature = (top, bottom = 4) => svg(88, 104, `${[0, 1, 2, 3, 4].map(i => `<path d="M6 ${22 + i * 17}h76" stroke="#8a94b8" stroke-width="1.500"/>`).join('')}${digits(top, 44, bottom)}`, `${top} over ${bottom} time signature`);
  // A measure drawn on one line. '?' leaves a box for the missing note.
  function measure(top, items, bottom = 4) {
    const step = 66, left = top ? 90 : 24;
    let x = left, body = '';
    for (const item of items) {
      if (item === '?') { body += `<rect x="${x - 6}" y="26" width="46" height="58" rx="8" fill="#fff" stroke="#d5331f" stroke-width="3" stroke-dasharray="7 5"/><text x="${x + 17}" y="66" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="28" fill="#d5331f">?</text>`; x += step; continue; }
      if (item === 'pair') { body += Notation.symbol('quarter', x, 72, 14) + Notation.symbol('quarter', x + 32, 72, 14) + Notation.beam(x, x + 32, 72, 14); x += step; continue; }
      if (item === 'sixteenths') { body += Notation.group([0, 1, 2, 3].map(i => ({ at: i, length: 0.25 })), at => x + at * 20, 72, 14); x += step * 1.4; continue; }
      if (item === 'three') { body += Notation.group([0, 1, 2].map(i => ({ at: i, length: 0.5 })), at => x + at * 26, 72, 14); x += step * 1.4; continue; }
      body += Notation.symbol(item, x, item === 'quarter-rest' ? 86 : 72, 14); x += Math.max(1, BEATS[item] * 0.8) * step;
    }
    const width = Math.max(300, x + 10);
    return svg(width, 110, `<path d="M4 72H${width - 6}M${width - 6} 40v64" stroke="#8a94b8" stroke-width="2" fill="none"/>${top ? digits(top, 40, bottom) : ''}${body}`, 'One measure of music');
  }

  // Fill `total` beats with random notes.
  function fill(total) {
    const out = [];
    let left = total;
    while (left > 0) {
      const options = ['pair', 'quarter', 'quarter', 'quarter-rest', 'half', 'dotted-half'].filter(t => BEATS[t] <= left);
      const item = pick(options);
      out.push(item); left -= BEATS[item];
    }
    return out;
  }
  function makeRounds(level) {
    if (level === 1) return shuffle([2, 3, 4, 2, 3, 4, 2, 3, 4, pick([2, 3, 4])]).map(top => ({ kind: 'strong', top }));
    if (level === 2) return shuffle([2, 3, 4, 2, 3, 4, 2, 3, 4, 3]).map((top, i) => i % 2 ? { kind: 'match', top, items: fill(top) } : { kind: 'read', top });
    return Array.from({ length: ROUNDS }, () => {
      const top = pick([3, 4]), missing = pick(['quarter', 'half', ...(top === 4 ? ['dotted-half'] : [])]);
      const items = fill(top - BEATS[missing]);
      items.splice(Math.floor(Math.random() * (items.length + 1)), 0, '?');
      return { kind: 'fill', top, missing, items };
    });
  }
  // ---- Levels 4 to 8: more meters ----
  const VALUE_NAMES = { 1: 'sixteenth', 2: 'eighth', 4: 'quarter', 6: 'dotted quarter', 8: 'half', 12: 'dotted half', 16: 'whole' }; // in sixteenths
  const PART_NAMES = { eighth: 'eighth note', quarter: 'quarter note', 'dotted-quarter': 'dotted quarter note', half: 'half note', 'dotted-half': 'dotted half note', whole: 'whole note' };
  const METERS = { // strength of each count: 2 strong, 1 medium, 0 weak
    '2/4': [2, 0], '3/4': [2, 0, 0], '4/4': [2, 0, 1, 0], '5/4': [2, 0, 0, 1, 0], '6/8': [2, 0, 0, 1, 0, 0], '9/8': [2, 0, 0, 1, 0, 0, 1, 0, 0], '7/8': [2, 0, 1, 0, 1, 0, 0], '3/8': [2, 0, 0], '2/2': [2, 1], '12/8': [2, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0],
  };
  const sig = meter => signature(...meter.split('/').map(Number));
  function meterSound(meter) {
    const counts = METERS[meter], gap = meter.endsWith('/8') ? 0.27 : 0.46, total = Math.max(2, Math.ceil(12 / counts.length)) * counts.length;
    return Array.from({ length: total }, (_, i) => { const s = counts[i % counts.length]; return [s === 2 ? ['C4', 'G4'] : s ? 'G4' : 'E4', i * gap, s ? gap * 0.9 : gap * 0.5, [0.08, 0.2, 0.42][s]]; });
  }
  const sounding = notes => { const go = () => { Sound.start(); Sound.stop(); Sound.phrase(notes); }; return { tool: h('button', { onclick: go }, 'Play it again'), autoplay: go }; };
  const pictures = meters => meters.map(m => ({ html: sig(m) }));
  const hearMeter = (right, meters) => ({ skill: `meter-${right.replace('/', '-')}`, prompt: 'Which time signature fits what you hear?', ...sounding(meterSound(right)), choices: pictures(meters), answer: meters.indexOf(right), explain: `Count ${METERS[right].map((s, i) => s === 2 ? `ONE` : s ? `${i + 1}`.toUpperCase() : i + 1).join(' ')}. This was ${right}.`, right });
  function howMany(small, big) {
    const right = big / small, choices = shuffle([1, 2, 3, 4, 6, 8, 12, 16].filter(n => n !== right)).slice(0, 3).concat(right).sort((a, b) => a - b);
    return { skill: 'note-math', prompt: `How many ${VALUE_NAMES[small]} notes last as long as one ${VALUE_NAMES[big]} note?`, choices: choices.map(n => ({ text: String(n) })), answer: choices.indexOf(right), explain: `${right} ${VALUE_NAMES[small]} notes fit in one ${VALUE_NAMES[big]} note.` };
  }
  function fillFrom(total, pool) {
    for (;;) { const list = []; let left = total; while (left > 0) { const fit = pool.filter(p => BEATS[p] <= left); if (!fit.length) break; const p = pick(fit); list.push(p); left -= BEATS[p]; } if (left === 0) return list; }
  }
  function fillMeter(meter, pool, missings) {
    const [top, bottom] = meter.split('/').map(Number), total = top * 4 / bottom, missing = pick(missings.filter(m => BEATS[m] < total)), items = fillFrom(total - BEATS[missing], pool);
    items.splice(Math.floor(Math.random() * (items.length + 1)), 0, '?');
    const options = missings.includes(missing) && missings.length > 4 ? missings.filter(m => m === missing || shuffle(missings.filter(x => x !== missing)).slice(0, 3).includes(m)).slice(0, 4) : missings;
    if (!options.includes(missing)) options[0] = missing;
    const unit = bottom === 8 ? `${BEATS[missing] * 2} eighth-note ${BEATS[missing] === 0.5 ? 'count' : 'counts'}` : BEATS[missing] === 0.5 ? 'half a beat' : beatsText(BEATS[missing]);
    return { skill: 'fill-measure', prompt: 'Which note completes the measure?', wide: true, figure: measure(top, items, bottom), choices: options.map(t => ({ html: Notation.picture(t) })), answer: options.indexOf(missing), explain: `The measure needs ${unit} more, so it needs a ${PART_NAMES[missing]}.`.replace('a eighth', 'an eighth'), items, missing, total };
  }
  function matchMeter(meters, pool) {
    const right = pick(meters), [top, bottom] = right.split('/').map(Number), items = fillFrom(top * 4 / bottom, pool);
    return { skill: 'time-signature', prompt: 'Which time signature fits this measure?', wide: true, figure: measure(0, items), choices: pictures(meters), answer: meters.indexOf(right), explain: `The notes and rests add up to ${right}.`, items, total: top * 4 / bottom };
  }
  const T = 'time-signature', times = (n, f) => Array.from({ length: n }, f), some = (n, bank) => shuffle(bank).slice(0, n).map(factQuestion), split = meters => shuffle(meters).map(m => hearMeter(m, meters));
  const SIMPLE = ['quarter', 'quarter', 'half', 'pair', 'quarter-rest'], EIGHTHS = ['three', 'three', 'dotted-quarter', 'quarter', 'eighth'];
  const BANK = {
    4: [fact(T, 'What does the top number of a time signature tell you?', ['How many beats are in a measure', 'How fast to play', 'How loud to play', 'Which note to start on'], 'A 5 on top means five beats in each measure.'), fact(T, 'What does a 4 on the bottom of a time signature mean?', ['A quarter note gets one beat', 'There are four measures', 'Play four times', 'A half note gets one beat'], 'Four stands for a quarter note, like one fourth.')],
    6: [fact(T, 'In 6/8, which note gets one count?', ['The eighth note', 'The quarter note', 'The half note', 'The whole note'], 'The 8 on the bottom stands for an eighth note.'), fact(T, 'How many eighth notes fill one measure of 6/8?', ['6', '8', '3', '4'], 'The top number says six and the bottom number says eighth notes.'), fact(T, 'When 6/8 is fast, how many big beats do you feel in a measure?', ['2', '6', '8', '3'], 'Each big beat holds three eighth notes.'), fact(T, 'Which note lasts for one big beat in 6/8?', ['Dotted quarter', 'Quarter', 'Half', 'Eighth'], 'A dotted quarter is as long as three eighth notes.')],
    7: [fact('simple-compound', 'How does each beat divide in compound meter?', ['Into three', 'Into two', 'Into five', 'It does not divide'], 'Think "1-la-li, 2-la-li".'), fact('simple-compound', 'How does each beat divide in simple meter?', ['Into two', 'Into three', 'Into five', 'It does not divide'], 'Think "1-and, 2-and".'), fact('simple-compound', 'How many big beats are in a measure of 9/8?', ['3', '9', '8', '2'], 'Nine eighth notes make three groups of three.'), fact('simple-compound', 'How many big beats are in a measure of 12/8?', ['4', '12', '8', '3'], 'Twelve eighth notes make four groups of three.'), fact('simple-compound', 'Which note lasts one big beat in 9/8?', ['Dotted quarter', 'Quarter', 'Half', 'Dotted half'], 'It equals three eighth notes.')],
    8: [fact(T, 'What is another name for 2/2?', ['Cut time', 'Common time', 'Waltz time', 'Free time'], 'It looks like 4/4 but is felt in two.'), fact(T, 'In cut time (2/2), which note gets one beat?', ['The half note', 'The quarter note', 'The eighth note', 'The whole note'], 'The 2 on the bottom stands for a half note.'), fact(T, 'What is another name for 4/4?', ['Common time', 'Cut time', 'Triple time', 'Odd time'], 'It is often written with a large C.'), fact(T, 'How can seven eighth notes be grouped?', ['2 + 2 + 3', '4 + 4', '3 + 3', '5 + 5'], 'Uneven groups give 7/8 its lopsided feel.'), fact(T, 'What does it mean when music changes meter?', ['The number or kind of beats changes', 'It gets louder', 'The singer changes', 'The key changes'], 'You will see a new time signature in the music.')],
  };
  const HARDER = {
    4: () => [...times(3, () => fillMeter(pick(['3/4', '4/4', '5/4']), SIMPLE, ['quarter', 'half', 'dotted-half', 'whole'])), ...times(3, () => matchMeter(['2/4', '3/4', '4/4', '5/4'], SIMPLE)), ...shuffle([[2, 4], [2, 8], [4, 8], [4, 16], [2, 16], [4, 12]]).slice(0, 3).map(x => howMany(...x)),
      ...some(1, BANK[4])],
    5: () => [...shuffle([[1, 4], [1, 2], [1, 8], [1, 16], [2, 12], [1, 6]]).slice(0, 4).map(x => howMany(...x)), ...times(3, () => fillMeter(pick(['2/4', '3/4', '4/4']), ['sixteenths', 'sixteenths', 'pair', 'quarter', 'quarter-rest'], ['eighth', 'quarter', 'half', 'dotted-half'].filter(m => m !== 'eighth'))), ...times(3, () => matchMeter(['2/4', '3/4', '4/4'], ['sixteenths', 'pair', 'quarter', 'quarter-rest', 'half']))],
    6: () => [...split(['3/4', '6/8']), ...split(['3/4', '6/8']), ...times(3, () => fillMeter('6/8', EIGHTHS, ['eighth', 'quarter', 'dotted-quarter'])),
      ...some(3, BANK[6])],
    7: () => [...split(['2/4', '3/4', '6/8', '9/8']), ...shuffle(['2/4', '3/4', '4/4', '6/8', '9/8', '12/8']).slice(0, 3).map(m => factQuestion(fact('simple-compound', 'Is this meter simple or compound?', m.endsWith('4') ? ['Simple', 'Compound'] : ['Compound', 'Simple'], m.endsWith('4') ? `In ${m}, each beat splits into two.` : `In ${m}, each big beat splits into three.`, { figure: sig(m) }))),
      ...some(3, BANK[7])],
    8: () => [...split(['3/4', '4/4', '5/4', '7/8']), fillMeter('5/4', SIMPLE, ['quarter', 'half', 'dotted-half', 'whole']), fillMeter('7/8', ['pair', 'three', 'quarter', 'eighth'], ['eighth', 'quarter', 'dotted-quarter']),
      ...some(4, BANK[8])],
  };
  const LESSONS = {
    4: ['Measures can hold rests, pairs of eighth notes and even five beats. Add everything up.', ['2/4', '3/4', '4/4', '5/4'], 'A rest counts just like a note.'],
    5: ['A sixteenth note is a quarter of a beat. Four of them fill one beat in 4/4.', ['2/4', '3/4', '4/4'], 'Count sixteenths "1 e and a". A group of four with two beams lasts one beat.'],
    6: ['In 6/8 the eighth note gets the count, and the six counts fall into two groups of three. It swings like a rocking boat.', ['3/4', '6/8'], '3/4 has one strong beat and two weak ones. 6/8 has two swings of three.'],
    7: ['In simple meter each beat splits into two. In compound meter each beat splits into three.', ['2/4', '3/4', '6/8', '9/8'], 'Tap the big beats with your foot, then listen for twos or threes inside them.'],
    8: ['Odd meters mix groups of two and three. Cut time (2/2) gives the beat to the half note.', ['4/4', '5/4', '7/8', '2/2'], 'Count 5/4 as 3 + 2. Count 7/8 as 2 + 2 + 3.'],
  };
  const HOW = {
    4: 'You will drum the big beats and load measures with note blocks. Your measure must be full and follow the order you get.', 5: 'You will load measures that have an exact number of notes to hear. Sixteenth notes help when you need many.',
    6: 'You will drum in 3/4 and in 6/8, and load 6/8 measures with note blocks.', 7: 'First land each time signature on the simple or the compound pad. Then drum the big beats and load some measures.', 8: 'You will drum uneven beats and load 5/4, 7/8 and 2/2 measures.',
  };
  const harderBrief = level => h('div', { class: 'stack' }, h('p', {}, LESSONS[level][0]),
    h('div', { class: 'cards' }, LESSONS[level][1].map(m => h('div', { class: 'card figure' }, h('div', { html: sig(m) }), h('div', { class: 'stack tight' }, h('h3', {}, m), h('p', { class: 'small' }, `${m.split('/')[0]} counts. The ${({ 2: 'half', 4: 'quarter', 8: 'eighth' })[m.split('/')[1]]} note gets one count.`), h('div', {}, h('button', { onclick: () => sounding(meterSound(m)).autoplay() }, 'Hear it')))))),
    h('p', {}, LESSONS[level][2]), h('p', {}, HOW[level]), BANK[level] && Workshop.notes(BANK[level]));

  const questions = level => HARDER[level] ? shuffle(HARDER[level]()) : makeRounds(level).map(({ kind, top, items, missing }) => {
    const tops = [2, 3, 4], answer = tops.indexOf(top);
    if (kind === 'strong') return { skill: `group-${top}`, prompt: 'How are the beats grouped?', tool: hear(top), autoplay: () => play(top), choices: tops.map(n => ({ text: `Groups of ${n}` })), answer, explain: `The beats went: ${pattern(top)}.` };
    if (kind === 'read') return { skill: 'time-signature', prompt: 'How many beats are in each measure?', figure: signature(top), choices: tops.map(n => ({ text: beatsText(n) })), answer, explain: `The top number is ${top}, so each measure has ${beatsText(top)}.` };
    if (kind === 'match') return { skill: 'time-signature', prompt: 'Which time signature fits this measure?', wide: true, figure: measure(0, items), choices: tops.map(n => ({ html: signature(n) })), answer, explain: `The notes and rests add up to ${beatsText(top)}.` };
    const options = Object.keys(NAME);
    return { skill: 'fill-measure', prompt: 'Which note completes the measure?', wide: true, figure: measure(top, items), choices: options.map(t => ({ html: Notation.picture(t) })), answer: options.indexOf(missing), explain: `The measure needs ${beatsText(BEATS[missing])} more, so it needs a ${NAME[missing]}.` };
  });

  function brief(level) {
    if (HARDER[level]) return harderBrief(level);
    if (level === 1) return h('div', { class: 'stack' }, h('p', {}, 'Music has a steady beat, like a clock. Some beats are stronger than others. The strong beat starts each group.'),
      h('div', { class: 'cards' }, [2, 3, 4].map(n => h('div', { class: 'figure stack tight' }, h('h3', {}, `Groups of ${n}`), h('p', { class: 'small' }, pattern(n)), hear(n, 'Hear it')))), h('p', {}, 'Listen to two measures. Then the strong beats go quiet, and you play them on the big drum. Use the space bar, a click or a tap.'));
    if (level === 2) return h('div', { class: 'stack' }, h('p', {}, 'A measure is one group of beats between two bar lines. The time signature at the start of the music tells you how big the groups are.'),
      h('div', { class: 'cards' }, [2, 3, 4].map(n => h('div', { class: 'card figure' }, h('div', { html: signature(n) }), h('div', {}, h('h3', {}, beatsText(n)), h('p', { class: 'small' }, `The top number says ${beatsText(n)} in each measure. The 4 below means a quarter note gets one beat.`))))), h('p', {}, 'You will drum the first beat of each measure and load note blocks until a measure is full.'));
    return h('div', { class: 'stack' }, h('p', {}, 'Every measure must be full. Load note blocks until there is no room left, and follow the order you get.'),
      h('div', { class: 'figure', html: measure(4, ['quarter', 'quarter', '?']) }), h('p', {}, 'Here two quarter notes make 2 beats. The time signature asks for 4. You could load a half note, or two more quarter notes.'),
      h('div', { class: 'cards' }, Object.entries(NAME).map(([t, n]) => h('div', { class: 'card figure' }, h('div', { html: Notation.picture(t) }), h('div', {}, h('h3', {}, n), h('p', { class: 'small' }, beatsText(BEATS[t])))))));
  }
  // ---- Played missions: drum the strong beats and load measures ----
  const TRAY = { quarter: 'q', pair: 'ee', eighth: 'e', half: 'h', 'dotted-half': 'dh', whole: 'w', 'quarter-rest': 'r', 'dotted-quarter': 'dq', three: 'eee', sixteenths: 'ssss' };
  function drumTask(meter, { hit = 2, signed = true, skill = `meter-${meter.replace('/', '-')}`, gap = meter.endsWith('/8') ? 0.3 : 0.5 } = {}) {
    const counts = METERS[meter], big = counts.map((s, i) => s >= hit ? i + 1 : 0).filter(Boolean), long = counts.length > 6;
    return { skill, prompt: hit === 1 ? 'Keep the big beats going' : 'Keep the strong beat going', explain: big.length > 1 ? `In ${meter}, the big beats are on counts ${big.join(', ').replace(/, (\d+)$/, ' and $1')}.` : `The strong beat comes every ${counts.length} counts.`,
      board: { type: 'drums', counts, hit, gap, listen: 2, measures: long ? 3 : 4, signature: signed ? meter.split('/') : null } };
  }
  // Loads a random full measure first, then asks for one with the same number of blocks or notes, so there is always an answer.
  function trainTask(meter, tray, rule, skill = 'fill-measure') {
    const [top, bottom] = meter.split('/').map(Number), capacity = top * 4 / bottom;
    let example;
    do {
      example = [];
      for (let left = capacity; left > 0.01;) { const c = pick(tray.filter(x => Workshop.beatsIn(x) <= left + 0.01)); example.push(c); left -= Workshop.beatsIn(c); }
    } while (example.length < 2 || example.length > 8 || new Set(example).size < 2);
    const must = pick(example), sounds = Workshop.onsets(example).length, name = Workshop.CELL_NAMES[must], a = /^(a|e|i|o|u)/.test(name) ? 'an' : 'a', use = /^(two|three|four)|sixteenths$/.test(name) ? `${name.replace(/^an? /, '')}` : `${a} ${name}`;
    const ask = { exact: `with exactly ${example.length} blocks`, must: `and use ${use}`, both: `with exactly ${example.length} blocks, and use ${use}`, sounds: `with exactly ${sounds} notes to hear` }[rule];
    return { skill, prompt: `Fill the measure ${ask}`, hint: `The top number is ${top}, so load ${top} ${{ 2: 'half-note', 4: 'quarter-note', 8: 'eighth-note' }[bottom]} beats. Then check the order you were given.`, explain: `Your measure holds ${top} beats of ${meter}.`,
      board: { type: 'train', capacity, tray, example, unit: 4 / bottom, signature: meter.split('/'), exact: /exact|both/.test(rule) ? example.length : 0, must: /must|both/.test(rule) ? must : null, sounds: rule === 'sounds' ? sounds : 0 } };
  }
  const EASY = ['q', 'ee', 'h', 'dh', 'r'], SPLIT = ['e', 'q', 'dq', 'eee'];
  const TASKS = {
    1: () => ['2/4', '3/4', '4/4', ...shuffle(['3/4', '4/4', '2/4'])].map((m, i) => drumTask(m, { signed: false, skill: `group-${m[0]}`, gap: i > 2 ? 0.42 : 0.55 })),
    2: () => [drumTask('3/4', { skill: 'time-signature' }), ...['2/4', '3/4', '4/4'].map((m, i) => trainTask(m, i ? EASY : EASY.filter(c => c !== 'dh'), 'exact', 'time-signature')), drumTask('4/4', { skill: 'time-signature' }), ...['3/4', '4/4'].map(m => trainTask(m, EASY, 'must', 'time-signature'))],
    3: () => ['3/4', '4/4', '3/4', '4/4', '4/4', '3/4', '4/4'].map((m, i) => trainTask(m, EASY, ['must', 'exact', 'both'][Math.min(2, Math.floor(i / 2))])),
    4: () => [drumTask('5/4', { hit: 1 }), ...['3/4', '5/4', '4/4', '5/4', '5/4'].map((m, i) => trainTask(m, [...EASY, ...(m === '3/4' ? [] : ['w'])], i < 2 ? 'exact' : 'both')), drumTask('4/4', { gap: 0.42 })],
    5: () => ['2/4', '3/4', '2/4', '4/4', '3/4', '4/4', '4/4'].map((m, i) => trainTask(m, ['ssss', 'ess', 'sse', 'ee', 'q', ...(i > 3 ? ['r', 'h'] : [])], i < 2 ? 'exact' : 'sounds', i < 2 ? 'fill-measure' : 'note-math')),
    6: () => [drumTask('3/4'), drumTask('6/8', { hit: 1 }), ...['exact', 'must', 'both'].map(r => trainTask('6/8', SPLIT, r)), drumTask('6/8', { hit: 1, gap: 0.24 }), trainTask('6/8', SPLIT, 'sounds')],
    7: () => [{ skill: 'simple-compound', worth: 2, prompt: 'Land each meter on the right pad', explain: 'In simple meter the beat splits in two. In compound meter it splits in three.', board: { type: 'drop', seconds: 6, pads: [{ id: 's', label: 'Simple: beats split in 2' }, { id: 'c', label: 'Compound: beats split in 3' }],
      items: shuffle(['2/4', '3/4', '4/4', '6/8', '9/8', '12/8']).map(m => ({ to: m.endsWith('4') ? 's' : 'c', skill: 'simple-compound', html: sig(m), label: '', phrase: meterSound(m).filter(n => n[1] < 3.3), explain: m.endsWith('4') ? `In ${m}, each beat splits into two.` : `In ${m}, each big beat splits into three.` })) } },
      ...['6/8', '9/8', '12/8'].map(m => drumTask(m, { hit: 1, gap: 0.26 })), trainTask('9/8', SPLIT, 'exact'), trainTask('6/8', SPLIT, 'both')],
    8: () => [drumTask('5/4', { hit: 1, gap: 0.42 }), trainTask('5/4', [...EASY, 'w'], 'both'), drumTask('7/8', { hit: 1 }), trainTask('7/8', ['e', 'q', 'ee', 'dq', 'eee'], 'exact'), trainTask('2/2', ['h', 'q', 'w', 'ee', 'dh'], 'both'), trainTask('7/8', ['e', 'q', 'ee', 'dq', 'eee'], 'sounds'), drumTask('5/4', { hit: 1, gap: 0.34 })],
  };
  const tasks = level => BANK[level] ? Workshop.withFacts(TASKS[level](), BANK[level]) : TASKS[level]();
  const start = (level, mission) => Workshop.run(tasks(level), mission);
  const NAMES = { 'group-2': 'Beats in groups of 2', 'group-3': 'Beats in groups of 3', 'group-4': 'Beats in groups of 4', 'time-signature': 'Time signatures', 'fill-measure': 'Filling a measure', 'note-math': 'Comparing note lengths', 'simple-compound': 'Simple and compound meter', ...Object.fromEntries(Object.keys(METERS).map(m => [`meter-${m.replace('/', '-')}`, `Hearing ${m}`])) };
  return { id: 'beats', title: 'Beat Patrol', blurb: 'Drum the strong beats and load measures with notes.', levels: LEVELS, brief, questions, tasks, start, makeRounds, BEATS, skillName: key => NAMES[key] || null };
})();
