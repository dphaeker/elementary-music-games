// Beat Patrol: strong beats, time signatures and filling a measure.
const BeatsGame = (() => {
  const LEVELS = [{ title: 'Strong beats' }, { title: 'Time signatures' }, { title: 'Fill the measure' }];
  const ROUNDS = 10;
  const BEATS = { eighth: 0.5, pair: 1, quarter: 1, 'quarter-rest': 1, half: 2, 'half-rest': 2, 'dotted-half': 3, whole: 4 };
  const NAME = { quarter: 'quarter note', half: 'half note', 'dotted-half': 'dotted half note', whole: 'whole note' };
  const beatsText = n => n === 1 ? '1 beat' : `${n} beats`;
  const pattern = top => ['STRONG', ...Array(top - 1).fill('weak')].join(', ');

  const groups = top => Array.from({ length: top === 4 ? 12 : 12 }, (_, i) => i % top === 0 ? [['C4', 'G4'], i * 0.45, 0.4, 0.4] : ['E4', i * 0.45, 0.18, 0.09]);
  const play = top => { Sound.start(); Sound.stop(); Sound.phrase(groups(top)); };
  const hear = (top, text = 'Play it again') => h('button', { onclick: () => play(top) }, text);

  const digits = (top, x = 44) => `<g font-family="Bowlby One,Impact,sans-serif" font-size="34" fill="${Notation.INK}" text-anchor="middle"><text x="${x}" y="52">${top}</text><text x="${x}" y="86">4</text></g>`;
  const signature = top => svg(88, 104, `${[0, 1, 2, 3, 4].map(i => `<path d="M6 ${22 + i * 17}h76" stroke="#8a94b8" stroke-width="1.500"/>`).join('')}${digits(top)}`, `${top} over 4 time signature`);
  // A measure drawn on one line. '?' leaves a box for the missing note.
  function measure(top, items) {
    const step = 66, left = top ? 90 : 24;
    let x = left, body = '';
    for (const item of items) {
      if (item === '?') { body += `<rect x="${x - 6}" y="26" width="46" height="58" rx="8" fill="#fff" stroke="#d5331f" stroke-width="3" stroke-dasharray="7 5"/><text x="${x + 17}" y="66" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="28" fill="#d5331f">?</text>`; x += step; continue; }
      if (item === 'pair') { body += Notation.symbol('quarter', x, 72, 14) + Notation.symbol('quarter', x + 32, 72, 14) + Notation.beam(x, x + 32, 72, 14); x += step; continue; }
      body += Notation.symbol(item, x, item === 'quarter-rest' ? 86 : 72, 14); x += Math.max(1, BEATS[item] * 0.8) * step;
    }
    const width = Math.max(300, x + 10);
    return svg(width, 110, `<path d="M4 72H${width - 6}M${width - 6} 40v64" stroke="#8a94b8" stroke-width="2" fill="none"/>${top ? digits(top, 40) : ''}${body}`, 'One measure of music');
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
  const questions = level => makeRounds(level).map(({ kind, top, items, missing }) => {
    const tops = [2, 3, 4], answer = tops.indexOf(top);
    if (kind === 'strong') return { skill: `group-${top}`, prompt: 'How are the beats grouped?', tool: hear(top), autoplay: () => play(top), choices: tops.map(n => ({ text: `Groups of ${n}` })), answer, explain: `The beats went: ${pattern(top)}.` };
    if (kind === 'read') return { skill: 'time-signature', prompt: 'How many beats are in each measure?', figure: signature(top), choices: tops.map(n => ({ text: beatsText(n) })), answer, explain: `The top number is ${top}, so each measure has ${beatsText(top)}.` };
    if (kind === 'match') return { skill: 'time-signature', prompt: 'Which time signature fits this measure?', wide: true, figure: measure(0, items), choices: tops.map(n => ({ html: signature(n) })), answer, explain: `The notes and rests add up to ${beatsText(top)}.` };
    const options = Object.keys(NAME);
    return { skill: 'fill-measure', prompt: 'Which note completes the measure?', wide: true, figure: measure(top, items), choices: options.map(t => ({ html: Notation.picture(t) })), answer: options.indexOf(missing), explain: `The measure needs ${beatsText(BEATS[missing])} more, so it needs a ${NAME[missing]}.` };
  });

  function brief(level) {
    if (level === 1) return h('div', { class: 'stack' }, h('p', {}, 'Music has a steady beat, like a clock. Some beats are stronger than others. The strong beat starts each group.'),
      h('div', { class: 'cards' }, [2, 3, 4].map(n => h('div', { class: 'figure stack tight' }, h('h3', {}, `Groups of ${n}`), h('p', { class: 'small' }, pattern(n)), hear(n, 'Hear it')))), h('p', {}, 'Tap the strong beats on your knee as you listen. Then answer 10 questions.'));
    if (level === 2) return h('div', { class: 'stack' }, h('p', {}, 'A measure is one group of beats between two bar lines. The time signature at the start of the music tells you how big the groups are.'),
      h('div', { class: 'cards' }, [2, 3, 4].map(n => h('div', { class: 'card figure' }, h('div', { html: signature(n) }), h('div', {}, h('h3', {}, beatsText(n)), h('p', { class: 'small' }, `The top number says ${beatsText(n)} in each measure. The 4 below means a quarter note gets one beat.`))))), h('p', {}, 'Add up the notes and rests to find how many beats a measure has.'));
    return h('div', { class: 'stack' }, h('p', {}, 'Every measure must be full. Add up the beats you see, then pick the note that fills the gap.'),
      h('div', { class: 'figure', html: measure(4, ['quarter', 'quarter', '?']) }), h('p', {}, 'Here two quarter notes make 2 beats. The time signature asks for 4, so a half note (2 beats) fits.'),
      h('div', { class: 'cards' }, Object.entries(NAME).map(([t, n]) => h('div', { class: 'card figure' }, h('div', { html: Notation.picture(t) }), h('div', {}, h('h3', {}, n), h('p', { class: 'small' }, beatsText(BEATS[t])))))));
  }
  const start = (level, mission) => runQuiz(questions(level), mission);
  const NAMES = { 'group-2': 'Beats in groups of 2', 'group-3': 'Beats in groups of 3', 'group-4': 'Beats in groups of 4', 'time-signature': 'Time signatures', 'fill-measure': 'Filling a measure' };
  return { id: 'beats', title: 'Beat Patrol', blurb: 'Find the strong beats and fill up measures.', levels: LEVELS, brief, questions, start, makeRounds, BEATS, skillName: key => NAMES[key] || null };
})();
