// Instrument Hangar: the four families of the orchestra.
const InstrumentsGame = (() => {
  const W = '#a65a2a', DARK = '#14264a', GOLD = '#e5a800', SILVER = '#9fb0c8';
  const fiddle = `<path d="M0-4c-12 0-17 8-15 17 1 6 5 8 5 12s-7 8-7 18c0 12 8 18 17 18s17-6 17-18c0-10-7-14-7-18s4-6 5-12C17 4 12-4 0-4z" fill="${W}" stroke="${DARK}" stroke-width="2"/><path d="M-3-44h6V26h-6z" fill="${DARK}"/><circle cy="-46" r="5" fill="${W}" stroke="${DARK}" stroke-width="2"/><path d="M-7-38h14M-7-32h14" stroke="${DARK}" stroke-width="3"/><path d="M-6 34H6" stroke="#fffdf7" stroke-width="3"/><path d="M-9 26q-4 6 0 12M9 26q4 6 0 12" stroke="${DARK}" stroke-width="2" fill="none"/><path d="M-3 48h6l1 10h-8z" fill="${DARK}"/>`;
  const keys = (list, r = 3.4, fill = '#fffdf7') => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${DARK}" stroke-width="1.500"/>`).join('');
  const tube = (d, color, width) => `<path d="${d}" fill="none" stroke="${DARK}" stroke-width="${width + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bell = d => `<path d="${d}" fill="${GOLD}" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/>`;
  const FAMILIES = {
    strings: { name: 'Strings', family: 'string', how: 'Bow or pluck strings', blurb: 'Strings are bowed or plucked to make them shake.' },
    woodwind: { name: 'Woodwinds', family: 'woodwind', how: 'Blow across a hole or into a reed', blurb: 'Air moves across a hole or makes a thin reed shake.' },
    brass: { name: 'Brass', family: 'brass', how: 'Buzz your lips in a mouthpiece', blurb: 'Buzzing lips send sound through a long metal tube.' },
    percussion: { name: 'Percussion', family: 'percussion', how: 'Hit, shake or scrape it', blurb: 'The sound comes from hitting, shaking or scraping.' },
  };
  const LIST = {
    violin: ['strings', `<g transform="translate(52 48) rotate(38) scale(.72)">${fiddle}</g><path d="M66 84l46-66" stroke="${W}" stroke-width="3"/><path d="M69 86l46-66" stroke="#fffdf7" stroke-width="1.500"/>`],
    cello: ['strings', `<path d="M60 74v14" stroke="${DARK}" stroke-width="3"/><g transform="translate(60 37) scale(.7)">${fiddle}</g><path d="M22 52l76 6" stroke="${W}" stroke-width="3"/>`],
    harp: ['strings', `<path d="M40 82C36 50 38 30 44 12c12 18 30 8 40 6L52 82z" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linejoin="round"/><path d="M49 26v50M56 26v44M63 26v30M70 24v18" stroke="${DARK}" stroke-width="1.500"/><path d="M32 84h28" stroke="${DARK}" stroke-width="6"/>`],
    flute: ['woodwind', `<g transform="rotate(-14 60 45)">${tube('M10 45h100', SILVER, 8)}<ellipse cx="24" cy="44" rx="5" ry="2.500" fill="${DARK}"/>${keys([[46, 44], [56, 44], [66, 44], [80, 44], [90, 44], [100, 44]])}</g>`],
    clarinet: ['woodwind', `<g transform="rotate(38 60 45)">${tube('M60 6v66', '#33405f', 8)}<path d="M55 70h10l6 16H49z" fill="#33405f" stroke="${DARK}" stroke-width="2"/><path d="M57-4h6l1 12h-8z" fill="${DARK}"/>${keys([[60, 22], [60, 31], [60, 40], [60, 52], [60, 61]], 3, SILVER)}<path d="M55 14h10M54 68h12" stroke="${SILVER}" stroke-width="3"/></g>`],
    saxophone: ['woodwind', `${tube('M30 16q14-8 18 4l10 48q4 14 16 10 10-4 8-18', GOLD, 9)}${bell('M74 62l-8-24 30-4-6 28z')}<path d="M22 14l12-4 3 7-12 5z" fill="${DARK}"/>${keys([[50, 30], [52, 40], [54, 50], [57, 61]], 3.200)}`],
    trumpet: ['brass', `${tube('M10 40h74', GOLD, 5)}${tube('M34 40v14q0 7 7 7h30q7 0 7-7V40', GOLD, 5)}${bell('M82 37q18-2 28-17v40Q100 45 82 43z')}<path d="M46 30v32M56 30v32M66 30v32" stroke="${DARK}" stroke-width="8"/><path d="M46 31v30M56 31v30M66 31v30" stroke="${GOLD}" stroke-width="5"/><path d="M4 35l8 2v6l-8 2z" fill="${DARK}"/>`],
    trombone: ['brass', `${tube('M14 34h84q9 0 9 9t-9 9H36', GOLD, 4)}${tube('M58 34h-34q-10 0-10-9t10-9h50', GOLD, 4)}${bell('M70 14q22-1 34-13v32Q92 20 70 19z')}<path d="M64 34v18M44 34v18" stroke="${DARK}" stroke-width="3"/><path d="M8 30l8 2v5l-8 2z" fill="${DARK}"/>`],
    horn: ['brass', `<circle cx="52" cy="42" r="25" fill="none" stroke="${DARK}" stroke-width="9"/><circle cx="52" cy="42" r="25" fill="none" stroke="${GOLD}" stroke-width="6"/><circle cx="52" cy="42" r="14" fill="none" stroke="${DARK}" stroke-width="7"/><circle cx="52" cy="42" r="14" fill="none" stroke="${GOLD}" stroke-width="4"/>${bell('M66 60q14 4 18 28l28-24Q90 62 74 50z')}${tube('M34 22L16 10', GOLD, 3)}<path d="M9 9l5-6 6 7-5 5z" fill="${DARK}"/>`],
    tuba: ['brass', `${tube('M44 26v34q0 18 17 18t17-18V34q0-10-9-10t-9 10v24', GOLD, 8)}${bell('M39 32Q38 14 24 6h42Q52 14 50 32z')}${tube('M78 40h14', GOLD, 4)}<path d="M92 34h6v12h-6z" fill="${DARK}"/>${keys([[60, 40], [60, 49], [60, 58]], 3.500)}`],
    drum: ['percussion', `<path d="M24 38v30q36 22 72 0V38z" fill="#d5331f" stroke="${DARK}" stroke-width="2.500"/><path d="M24 40l14 34 14-28 14 32 14-32 12 26 4-30" fill="none" stroke="#fffdf7" stroke-width="2"/><ellipse cx="60" cy="38" rx="36" ry="13" fill="#fffdf7" stroke="${DARK}" stroke-width="2.500"/><path d="M52 34L18 8M70 34l32-26" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`],
    cymbals: ['percussion', `<g stroke="${DARK}" stroke-width="2.500"><ellipse cx="42" cy="46" rx="12" ry="36" transform="rotate(-14 42 46)" fill="${GOLD}"/><ellipse cx="78" cy="46" rx="12" ry="36" transform="rotate(14 78 46)" fill="${GOLD}"/></g><path d="M32 48q-14 4-18 12M88 48q14 4 18 12" stroke="${W}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 8v12M52 12l4 9M68 12l-4 9" stroke="#d5331f" stroke-width="3"/>`],
    triangle: ['percussion', `<path d="M60 4v14" stroke="${W}" stroke-width="3"/><path d="M84 74H28l32-54 26 44" fill="none" stroke="${DARK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M84 74H28l32-54 26 44" fill="none" stroke="${SILVER}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M108 36L72 58" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`],
    xylophone: ['percussion', `<path d="M14 30l94 12M14 72L108 58" stroke="${DARK}" stroke-width="4"/>${['#d5331f', '#e08a00', '#ffc929', '#17734a', '#1d74b8', '#5b45a8', '#a3307a'].map((c, i) => `<rect x="${17 + i * 13}" y="${20 + i * 3}" width="10" height="${62 - i * 6.5}" rx="3" fill="${c}" stroke="${DARK}" stroke-width="1.500"/>`).join('')}<path d="M66 12l34 16" stroke="${W}" stroke-width="3"/><circle cx="64" cy="11" r="5" fill="#d5331f"/>`],
  };
  const LEVELS = [{ title: 'Four families' }, { title: 'How it makes sound' }, { title: 'High and low' }];
  const SIZES = [ // from highest to lowest
    ['strings', ['violin', 'viola', 'cello', 'double bass']],
    ['woodwind', ['piccolo', 'flute', 'clarinet', 'bassoon']],
    ['brass', ['trumpet', 'horn', 'trombone', 'tuba']],
  ];
  const cap = text => text[0].toUpperCase() + text.slice(1);
  const art = id => svg(120, 90, LIST[id][1], `Picture of a ${id}`);
  const familyOf = id => LIST[id][0], of = family => Object.keys(LIST).filter(id => familyOf(id) === family);
  const families = Object.keys(FAMILIES);

  // Every family comes up, and instruments do not repeat inside a level.
  function makeRounds(level) {
    if (level === 1) return shuffle(Object.keys(LIST)).slice(0, 10).map(id => ({ kind: 'family', id }));
    if (level === 2) return shuffle(Object.keys(LIST)).slice(0, 10).map((id, i) => i % 2 ? { kind: 'how', id } : { kind: 'find', id, options: shuffle([id, ...families.filter(f => f !== familyOf(id)).map(f => pick(of(f)))]) });
    const sizes = shuffle(SIZES.flatMap(([family, list]) => [{ kind: 'low', family, list }, { kind: 'high', family, list }]));
    const named = shuffle(Object.keys(LIST)).slice(0, 4).map(id => ({ kind: 'name', id, options: shuffle([id, ...shuffle(Object.keys(LIST).filter(x => x !== id)).slice(0, 3)]) }));
    return shuffle([...sizes, ...named]);
  }
  const questions = level => makeRounds(level).map(({ kind, id, options, family, list }) => {
    if (kind === 'family') return { skill: `family-${familyOf(id)}`, prompt: `Which family does the ${id} belong to?`, figure: art(id), choices: families.map(f => ({ text: FAMILIES[f].name })), answer: families.indexOf(familyOf(id)), explain: `The ${id} is in the ${FAMILIES[familyOf(id)].family} family. ${id === 'saxophone' ? 'It is made of brass, but it uses a reed.' : FAMILIES[familyOf(id)].blurb}` };
    if (kind === 'how') return { skill: `family-${familyOf(id)}`, prompt: `How do you make a sound on the ${id}?`, figure: art(id), choices: families.map(f => ({ text: FAMILIES[f].how })), answer: families.indexOf(familyOf(id)), explain: FAMILIES[familyOf(id)].blurb };
    if (kind === 'find') return { skill: `family-${familyOf(id)}`, prompt: `Which one is in the ${FAMILIES[familyOf(id)].family} family?`, choices: options.map(o => ({ html: art(o) })), answer: options.indexOf(id), explain: `The ${id} is. ${FAMILIES[familyOf(id)].blurb}` };
    if (kind === 'name') return { skill: 'instrument-names', prompt: 'What is this instrument called?', figure: art(id), choices: options.map(o => ({ text: cap(o) })), answer: options.indexOf(id), explain: `This is a ${id}.` };
    const right = kind === 'low' ? list[3] : list[0], mixed = shuffle(list);
    return { skill: 'high-low-instruments', prompt: `Which of these ${FAMILIES[family].name.toLowerCase()} plays the ${kind === 'low' ? 'lowest' : 'highest'} notes?`, choices: mixed.map(o => ({ text: cap(o) })), answer: mixed.indexOf(right), explain: `The ${right}. In a family, bigger instruments usually play lower notes.` };
  });
  function brief(level) {
    const card = id => h('div', { class: 'instrument', html: art(id) }, h('b', {}, cap(id)));
    if (level === 3) return h('div', { class: 'stack' }, h('p', {}, 'In each family, small instruments play high notes and big instruments play low notes.'),
      SIZES.map(([family, list]) => h('div', { class: 'figure' }, h('h3', {}, FAMILIES[family].name), h('p', {}, `Highest to lowest: ${list.join(', ')}.`))), h('p', {}, 'You will also name some instruments from their pictures.'));
    return h('div', { class: 'stack' }, h('p', {}, level === 1 ? 'The orchestra has four families. Instruments in a family make sound in the same way.' : 'What shakes to make the sound? That tells you the family.'),
      families.map(f => h('div', { class: 'figure' }, h('h3', {}, FAMILIES[f].name), h('p', { class: 'small' }, FAMILIES[f].blurb), h('div', { class: 'instruments' }, of(f).map(card)))));
  }
  const start = (level, mission) => runQuiz(questions(level), mission);
  const NAMES = { 'family-strings': 'Strings family', 'family-woodwind': 'Woodwind family', 'family-brass': 'Brass family', 'family-percussion': 'Percussion family', 'instrument-names': 'Naming instruments', 'high-low-instruments': 'High and low instruments' };
  return { id: 'instruments', title: 'Instrument Hangar', blurb: 'Sort the orchestra into its four families.', levels: LEVELS, brief, questions, start, makeRounds, familyOf, LIST, skillName: key => NAMES[key] || null };
})();
