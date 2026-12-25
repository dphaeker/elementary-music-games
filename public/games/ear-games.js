// Ear training for grades 4 to 8: seven listening games. Level 1 is grade 4 and level 5 is grade 8.
// Notes are MIDI numbers (60 is middle C). A phrase is a list of [notes, start, length, volume] in seconds.
const EarGames = (() => {
  const ROUNDS = 10;
  const between = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  const play = phrase => { Sound.start(); Sound.stop(); Sound.phrase(phrase); };
  const stretch = (phrase, by) => phrase.map(([n, at, length, volume]) => [n, at * by, length * by, volume]);
  const line = (notes, gap = 0.55, from = 0) => notes.map((n, i) => [n, from + i * gap, gap * 1.05]);
  const block = (notes, at = 0, length = 1.4) => [notes, at, length, 0.15];
  // the same answers come up about equally often, in a mixed order
  const deal = kinds => { const list = []; while (list.length < ROUNDS) list.push(...shuffle(kinds)); return list.slice(0, ROUNDS); };
  const offer = (pool, right, count = 4) => { const chosen = shuffle(pool.filter(k => k !== right)).slice(0, count - 1).concat([right]); return pool.filter(k => chosen.includes(k)); };
  const listen = (phrase, slow = stretch(phrase, 1.7), slowText = 'Slower') => h('div', { class: 'row' }, h('button', { onclick: () => play(phrase) }, 'Play it again'), h('button', { onclick: () => play(slow) }, slowText));

  // Every game is described by brief(level) and rounds(level). A round holds
  // { skill, phrase, slow?, options: [{ text | html, phrase }], answer, explain }.
  function make({ id, title, blurb, prompts, hints, briefs, rounds, skillName, levels, slowText, rows }) {
    const questions = level => rounds(level).map(r => ({
      skill: r.skill, prompt: prompts[level - 1], tool: listen(r.phrase, r.slow, slowText), autoplay: () => play(r.phrase), rows, hint: hints[level - 1],
      choices: r.options.map(o => ({ text: o.text, html: o.html, play: o.phrase && (() => play(o.phrase)) })), answer: r.answer, explain: r.explain,
    }));
    const brief = level => {
      const { text, examples, tip } = briefs(level);
      return h('div', { class: 'stack' }, h('p', {}, text),
        h('div', { class: 'cards' }, examples.map(([name, phrase, note, html]) => h('div', { class: 'figure stack tight' }, h('h3', {}, name), html && h('div', { class: 'example', html }), note && h('p', { class: 'small' }, note), h('div', {}, h('button', { onclick: () => play(phrase) }, 'Hear it'))))),
        h('p', {}, h('b', {}, 'Listening tip: '), tip),
        h('p', {}, `Next you will hear 10 questions. Play each one as often as you like, or press ${slowText || 'Slower'} for more help. A hint is there if you get stuck.`));
    };
    return { id, title, blurb, hidden: true, ear: true, levels: levels.map(t => ({ title: t })), brief, questions, rounds, skillName, start: (level, mission) => runQuiz(questions(level), mission) };
  }
  const named = (names, prefix) => key => key.startsWith(prefix) && Object.hasOwn(names, key.slice(prefix.length)) ? names[key.slice(prefix.length)] : null;

  // ---- Interval Rangers: the distance between two notes ----
  const INTERVALS = { // half steps, name, a tune that starts with it going up
    m2: [1, 'Minor 2nd', 'One half step. It sounds tight and close.'], M2: [2, 'Major 2nd', 'Starts "Frère Jacques".'], m3: [3, 'Minor 3rd', 'Starts "Greensleeves".'], M3: [4, 'Major 3rd', 'Starts "When the Saints Go Marching In".'],
    P4: [5, 'Perfect 4th', 'Starts "Amazing Grace".'], TT: [6, 'Tritone', 'Three whole steps. It sounds restless.'], P5: [7, 'Perfect 5th', 'The jump in "Twinkle, Twinkle, Little Star".'], m6: [8, 'Minor 6th', 'A wide jump with a darker sound.'],
    M6: [9, 'Major 6th', 'Starts "My Bonnie Lies over the Ocean".'], m7: [10, 'Minor 7th', 'Wide. It wants to fall back down.'], M7: [11, 'Major 7th', 'One half step short of an octave.'], P8: [12, 'Octave', 'The same letter name, higher up.'],
  };
  const MOVES = { same: ['The same', [0], 'The note repeats.'], step: ['Step', [1, 2], 'A move to the very next note.'], skip: ['Skip', [3, 4], 'A move that jumps over one note.'], leap: ['Leap', [7, 9, 12], 'A big jump.'] };
  const INTERVAL_POOLS = [Object.keys(MOVES), ['M2', 'M3', 'P5', 'P8'], ['M2', 'M3', 'P4', 'P5', 'M6', 'P8'], ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'P8'], ['m3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']];
  const pair = (low, size, way) => way === 'together' ? [block([low, low + size], 0, 1.6)] : line(way === 'down' ? [low + size, low] : [low, low + size], 0.75);
  const intervalName = k => MOVES[k] ? MOVES[k][0] : INTERVALS[k][1];
  const intervals = make({
    id: 'intervals', title: 'Interval Rangers', blurb: 'How far apart are two notes?',
    levels: ['Same, step, skip or leap', 'Four easy intervals', 'Intervals of the major scale', 'Major and minor, up and down', 'Every interval'],
    prompts: ['How does the music move?', 'Which interval is it?', 'Which interval is it?', 'Which interval is it?', 'Which interval is it?'],
    hints: ['Hum both notes. A step feels like walking. A leap feels like jumping.', 'Sing up the scale from the low note and count each note until you reach the high one.', 'Sing up the scale from the low note and count each note until you reach the high one.', 'Sing the low note first, even if the tune goes down. Then count up.', 'Sing the low note, then the high note. Is it near, in the middle or wide?'],
    briefs: level => ({
      text: ['Two notes can stay the same, step, skip or leap. Listen to how far the music moves.', 'An interval is the distance between two notes. Count the first note as 1.', 'These intervals all start on the first note of a major scale and go up.', 'Now intervals come in two sizes, minor (smaller) and major (larger). They can go up or down.', 'The two notes may go up, go down or sound together.'][level - 1],
      examples: INTERVAL_POOLS[level - 1].map(k => [intervalName(k), pair(60, level === 1 ? MOVES[k][1].at(-1) % 12 : INTERVALS[k][0], 'up'), level === 1 ? MOVES[k][2] : INTERVALS[k][2]]),
      tip: level === 1 ? 'Move your hand up and down as you listen.' : 'Match the interval with the start of a song you know.',
    }),
    rounds: level => deal(INTERVAL_POOLS[level - 1]).map((kind, i) => {
      const way = level === 1 || level === 4 ? pick(['up', 'down']) : level === 5 ? ['up', 'down', 'together'][i % 3] : 'up';
      const size = k => level === 1 ? pick(MOVES[k][1]) : INTERVALS[k][0], low = between(55, 65);
      const right = size(kind), phrase = pair(low, right, way), keys = offer(INTERVAL_POOLS[level - 1], kind);
      return { skill: `int-${kind}`, kind, size: right, phrase, slow: way === 'together' ? pair(low, right, 'up') : undefined, answer: keys.indexOf(kind), explain: level === 1 ? `This was ${kind === 'same' ? 'the same note twice' : `a ${kind}`}.` : `This was ${/^[AEIO]/.test(intervalName(kind)) ? 'an' : 'a'} ${intervalName(kind).toLowerCase()}. ${way === 'up' ? INTERVALS[kind][2] : ''}`.trim(),
        options: keys.map(k => ({ text: intervalName(k), phrase: k === kind ? phrase : pair(low, size(k), way) })) };
    }),
    skillName: key => /^int-/.test(key) && (MOVES[key.slice(4)] || INTERVALS[key.slice(4)]) ? `Hearing: ${intervalName(key.slice(4)).toLowerCase()}` : null,
  });

  // ---- Chord Control: the color of a chord ----
  const CHORDS = { major: [[0, 4, 7], 'Major', 'Bright and settled.'], minor: [[0, 3, 7], 'Minor', 'Darker. Its middle note is a half step lower than in a major chord.'], dim: [[0, 3, 6], 'Diminished', 'Tense and squeezed. The top note is lower too.'], aug: [[0, 4, 8], 'Augmented', 'Stretched and dreamy. The top note is higher.'], dom7: [[0, 4, 7, 10], 'Dominant 7th', 'A major chord with one more note. It wants to move on.'] };
  const CHORD_POOLS = [['major', 'minor'], ['major', 'minor'], ['major', 'minor', 'dim'], ['major', 'minor', 'dim', 'aug'], Object.keys(CHORDS)];
  const broken = notes => [...line(notes, 0.5), block(notes, notes.length * 0.5 + 0.1)];
  const chordNotes = (root, k) => CHORDS[k][0].map(n => root + n);
  const chords = make({
    id: 'chords', title: 'Chord Control', blurb: 'Hear the color of a chord.', slowText: 'One note at a time',
    levels: ['Major or minor, note by note', 'Major or minor, all at once', 'Add diminished chords', 'Add augmented chords', 'Add dominant 7th chords'],
    prompts: Array(5).fill('What kind of chord is it?'),
    hints: ['Hum the first and second notes. A wider gap means major.', 'Press One note at a time and hum the middle note. Is it bright or dark?', 'Does it sound settled? If not, it may be diminished.', 'Settled chords are major or minor. Tense ones are diminished or augmented.', 'Press One note at a time and count. Four notes means a 7th chord.'],
    briefs: level => ({
      text: ['A chord is three or more notes that sound together. You will hear each note, then the whole chord.', 'Now the notes all sound at once. Listen for the color of the chord.', 'A diminished chord is smaller than a minor chord and sounds tense.', 'An augmented chord is wider than a major chord and sounds stretched.', 'A dominant 7th chord has four notes and pulls you toward the next chord.'][level - 1],
      examples: CHORD_POOLS[level - 1].map(k => [CHORDS[k][1], broken(chordNotes(60, k)), CHORDS[k][2]]),
      tip: 'Hum the lowest note, then climb up through the chord in your head.',
    }),
    rounds: level => deal(CHORD_POOLS[level - 1]).map(kind => {
      const root = between(55, 65), sound = k => level === 1 ? broken(chordNotes(root, k)) : [block(chordNotes(root, k), 0, 1.8)], keys = CHORD_POOLS[level - 1];
      return { skill: `chord-${kind}`, kind, phrase: sound(kind), slow: stretch(broken(chordNotes(root, kind)), 1.3), answer: keys.indexOf(kind), explain: `It was ${CHORDS[kind][1].toLowerCase()}. ${CHORDS[kind][2]}`, options: keys.map(k => ({ text: CHORDS[k][1], phrase: broken(chordNotes(root, k)) })) };
    }),
    skillName: named(Object.fromEntries(Object.entries(CHORDS).map(([k, c]) => [k, `Hearing ${c[1].toLowerCase()} chords`])), 'chord-'),
  });

  // Changes one or two notes of a pattern (a list of scale places) to make wrong answers that are close but different.
  function lookalikes(pattern, high, changes, count = 3) {
    const seen = new Set([pattern.join()]), out = [];
    for (let tries = 0; out.length < count && tries < 500; tries++) {
      const copy = [...pattern];
      for (let c = 0; c < changes; c++) { const i = between(1, copy.length - 1); copy[i] = Math.max(0, Math.min(high, copy[i] + pick([-2, -1, 1, 2]))); }
      if (seen.has(copy.join()) || copy.some((n, i) => i && n === copy[i - 1])) continue;
      seen.add(copy.join()); out.push(copy);
    }
    return out;
  }
  function walk(length, high, reach) { // a singable tune with no repeated notes
    const notes = [between(0, Math.min(4, high))];
    while (notes.length < length) {
      const last = notes.at(-1), near = Array.from({ length: high + 1 }, (_, i) => i).filter(i => i !== last && Math.abs(i - last) <= reach);
      notes.push(pick(near));
    }
    return notes;
  }

  // ---- Do Re Mi Relay: where a note sits in the key ----
  const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12], MINOR = [0, 2, 3, 5, 7, 8, 10, 12];
  const DO = ['do', 're', 'mi', 'fa', 'so', 'la', 'ti', 'high do'], LA = ['la', 'ti', 'do', 're', 'mi', 'fa', 'so', 'high la'];
  const SOLFA = [{ pool: [0, 2, 4] }, { pool: [0, 1, 2, 3, 4] }, { pool: [0, 1, 2, 3, 4, 5, 6, 7] }, { length: 3, high: 5, reach: 2 }, { length: 4, high: 7, reach: 3, minor: true }];
  const homeKey = (key, scale) => [...line([key, key + scale[2], key + scale[4], key + scale[2], key], 0.28)]; // sets the key first
  const solfaSound = (key, places, minor) => { const scale = minor ? MINOR : MAJOR; return [...homeKey(key, scale), ...line(places.map(p => key + scale[p]), 0.65, 2)]; };
  const solfaText = (places, minor) => places.map(p => (minor ? LA : DO)[p]).join('  ');
  const solfa = make({
    id: 'solfa', title: 'Do Re Mi Relay', blurb: 'Find each note by where it sits in the scale.',
    levels: ['Do, mi and so', 'Do to so', 'The whole scale', 'Three-note patterns', 'Four-note patterns in minor'],
    prompts: ['First you hear home. Which note comes next?', 'First you hear home. Which note comes next?', 'First you hear home. Which note comes next?', 'First you hear home. Which pattern comes next?', 'First you hear home in minor. Which pattern comes next?'],
    hints: ['Do feels like home. So is the highest of the three.', 'Hold the note in your head and sing down the scale to do. Count the steps.', 'If it is close to do, sing down to do. If it is high, sing up to high do.', 'Find the first note, then listen for up or down.', 'In minor, home is la. Find the first note, then listen for up or down.'],
    briefs: level => ({
      text: ['Singers name the notes of a scale do, re, mi, fa, so, la, ti. Do is the home note. Start with do, mi and so.', 'Now add re and fa.', 'Here is the whole scale, from do up to high do.', 'Now follow three notes in a row.', 'In a minor key, la is the home note. Follow four notes in a row.'][level - 1],
      examples: level === 5 ? [['The minor scale', line(MINOR.map(n => 57 + n), 0.4), LA.join(', ')], ['la do mi', solfaSound(57, [0, 2, 4], true), 'Home, then up by skips.'], ['mi re do ti', solfaSound(57, [4, 3, 2, 1], true), 'Four steps down.']]
        : level === 4 ? [['The scale', line(MAJOR.map(n => 60 + n), 0.4), DO.join(', ')], ['do re mi', solfaSound(60, [0, 1, 2]), 'Steps up.'], ['so mi do', solfaSound(60, [4, 2, 0]), 'Skips down.']]
          : [...(level === 3 ? [['The scale', line(MAJOR.map(n => 60 + n), 0.4), 'Sing along from do to high do.']] : []), ...SOLFA[level - 1].pool.map(p => [DO[p], solfaSound(60, [p]), ''])],
      tip: 'Sing along out loud if you can. Your voice helps your ears.',
    }),
    rounds: level => {
      const { pool, length, high, reach, minor } = SOLFA[level - 1];
      return (pool ? deal(pool).map(p => [p]) : Array.from({ length: ROUNDS }, () => walk(length, high, reach))).map(places => {
        const key = between(57, 63), all = pool ? offer(pool, places[0]).map(p => [p]) : shuffle([places, ...lookalikes(places, high, level === 4 ? 2 : 1)]);
        const answer = all.findIndex(p => p.join() === places.join());
        return { skill: pool ? `solfa-${DO[places[0]].replace(' ', '-')}` : minor ? 'solfa-minor' : 'solfa-pattern', places, phrase: solfaSound(key, places, minor), answer, explain: `It was ${solfaText(places, minor)}.`, options: all.map(p => ({ text: solfaText(p, minor), phrase: solfaSound(key, p, minor) })) };
      });
    },
    skillName: named({ ...Object.fromEntries(DO.map(d => [d.replace(' ', '-'), `Hearing ${d}`])), pattern: 'Do re mi patterns', minor: 'Patterns in minor' }, 'solfa-'),
  });

  // ---- Rhythm Detective: match what you hear to written rhythm ----
  // Each cell is a group of note lengths in beats. rest: a silence.
  const CELLS = { q: [1], ee: [0.5, 0.5], h: [2], dh: [3], r: [1], ssss: [0.25, 0.25, 0.25, 0.25], ess: [0.5, 0.25, 0.25], sse: [0.25, 0.25, 0.5], dqe: [1.5, 0.5], eqe: [0.5, 1, 0.5], trip: [1 / 3, 1 / 3, 1 / 3], des: [0.75, 0.25] };
  const RHYTHMS = [{ cells: ['q', 'ee', 'q', 'ee', 'r', 'h'] }, { cells: ['q', 'ee', 'r', 'h', 'dh', 'ssss'], focus: ['ssss', 'dh'] }, { cells: ['q', 'ee', 'r', 'ssss', 'ess', 'sse'], focus: ['ess', 'sse'] }, { cells: ['q', 'ee', 'r', 'dqe', 'eqe', 'ess'], focus: ['dqe', 'eqe'] }, { cells: ['q', 'ee', 'r', 'eqe', 'trip', 'des', 'ess'], focus: ['trip', 'des'] }];
  const sum = list => list.reduce((a, b) => a + b, 0);
  const CELL_NAMES = { h: 'Half notes', ee: 'Pairs of eighth notes', q: 'Quarter notes', r: 'Quarter rests', dh: 'Dotted half notes', ssss: 'Four sixteenth notes', ess: 'An eighth and two sixteenths', sse: 'Two sixteenths and an eighth', dqe: 'Dotted quarter and eighth', eqe: 'Syncopation', trip: 'Triplets', des: 'Dotted eighth and sixteenth' };
  function spread(cells) { // [{ at, length, rest, cell }]
    let at = 0;
    return cells.flatMap((cell, c) => CELLS[cell].map((length, i) => { const n = { at, length, rest: cell === 'r', cell, c, i }; at += length; return n; }));
  }
  const onsets = cells => spread(cells).filter(n => !n.rest).map(n => n.at.toFixed(2));
  // Beats sit farther apart than the notes inside them, so each beat reads as a group.
  function rhythmPicture(cells, beats = 4) {
    const S = 11, Y = 66, x = at => 18 + Math.floor(at) * 104 + (at % 1) * 84, head = 1.18 * S, stemX = at => x(at) + head - S * 0.13, top = Y - S * 3.5, notes = spread(cells), ink = Notation.INK;
    const bar = (a, b, row) => `<rect x="${a}" y="${top + row * S * 0.75}" width="${b - a}" height="${S * 0.5}" fill="${ink}"/>`;
    const dot = at => `<circle cx="${x(at) + S * 1.75}" cy="${Y - S * 0.5}" r="${S * 0.22}" fill="${ink}"/>`;
    let out = '';
    for (const n of notes) {
      const beamed = sum(CELLS[n.cell]) === 1 && CELLS[n.cell].length > 1;
      const type = n.rest ? 'quarter-rest' : beamed || n.length === 1 || n.length === 1.5 ? 'quarter' : { 2: 'half', 3: 'dotted-half', 0.5: 'eighth' }[n.length];
      out += Notation.symbol(type, x(n.at), n.rest ? Y - S : Y, S);
      if (n.length === 1.5 || n.length === 0.75) out += dot(n.at);
      if (beamed && n.i === 0) {
        const group = notes.filter(m => m.c === n.c), last = group.at(-1), S13 = S * 0.13;
        out += bar(stemX(n.at), stemX(last.at) + S13, 0);
        const short = group.filter(m => m.length === 0.25);
        if (short.length > 1) out += bar(stemX(short[0].at), stemX(short.at(-1).at) + S13, 1);
        else if (short.length) out += bar(stemX(short[0].at) - S, stemX(short[0].at) + S13, 1);
        if (n.cell === 'trip') out += `<text x="${(stemX(n.at) + stemX(last.at)) / 2}" y="${top - 5}" text-anchor="middle" font-family="Atkinson,sans-serif" font-weight="700" font-size="15" fill="${ink}">3</text>`;
      }
    }
    return svg(18 + beats * 104, 82, out + `<path d="M${14 + beats * 104} 24v46" stroke="${ink}" stroke-width="2"/>`, `Rhythm: ${cells.map(c => CELL_NAMES[c].toLowerCase()).join(', ')}`);
  }
  function rhythmSound(cells, countIn = 4) {
    const beat = 0.72, total = sum(cells.flatMap(c => CELLS[c]));
    return [...Array.from({ length: countIn + total }, (_, i) => ['tick', i * beat, 0.05]), ...spread(cells).filter(n => !n.rest).map(n => [67, (countIn + n.at) * beat, Math.max(0.12, n.length * beat * 0.92), 0.4])];
  }
  function makeRhythm({ cells }, must) {
    for (;;) {
      const list = must ? [must] : [];
      while (sum(list.flatMap(c => CELLS[c])) < 4) list.push(pick(cells));
      const mixed = shuffle(list);
      if (sum(list.flatMap(c => CELLS[c])) === 4 && mixed[0] !== 'r' && onsets(mixed).length > 1 && new Set(mixed).size > 1) return mixed;
    }
  }
  const dictation = make({
    id: 'dictation', title: 'Rhythm Detective', blurb: 'Hear a rhythm and find it on the page.', rows: true,
    levels: ['Quarters, eighths and rests', 'Sixteenths and long notes', 'Eighth and sixteenth mixes', 'Dots and syncopation', 'Triplets and dotted eighths'],
    prompts: Array(5).fill('You hear 4 clicks, then the rhythm. Which one is it?'),
    hints: ['Tap the clicks with your foot. Which beats have two sounds?', 'Find the beat with the most sounds first.', 'Find a beat with three sounds. Is the long one first or last?', 'Listen for a sound that comes between the clicks and holds on.', 'Triplets are three even sounds in one beat. A dotted eighth and sixteenth sounds uneven, like skipping.'],
    briefs: level => ({
      text: ['Four clicks set the beat. Then the rhythm plays while the clicks keep going.', 'Four sixteenth notes fit in one beat. A dotted half note lasts three beats.', 'One beat can mix an eighth note with two sixteenth notes.', 'A dotted quarter note lasts one and a half beats. Syncopation puts long sounds between the beats.', 'A triplet is three even notes in one beat. A dotted eighth and a sixteenth make a long and short pair.'][level - 1],
      examples: [...new Set(RHYTHMS[level - 1].focus || RHYTHMS[0].cells)].map(c => { const filler = 4 - sum(CELLS[c]), cells = [c, ...Array(filler).fill('q')]; return [CELL_NAMES[c], rhythmSound(cells), '', rhythmPicture(cells)]; }),
      tip: 'Tap your foot with the clicks and clap the rhythm back before you choose.',
    }),
    rounds: level => {
      const spec = RHYTHMS[level - 1], musts = deal(spec.focus ? [...spec.focus, ...spec.focus, 'ee'] : ['ee', 'h', 'r', 'q']);
      return musts.map(must => {
        const cells = makeRhythm(spec, must), sound = onsets(cells), seen = new Set([sound.join()]), found = [];
        // Wrong answers must start their notes at different times, or they would sound alike.
        for (let i = 0; i < 400 && found.length < 24; i++) {
          const other = makeRhythm(spec, i % 2 ? must : undefined), o = onsets(other);
          if (seen.has(o.join())) continue;
          seen.add(o.join()); found.push([other, o.filter(t => !sound.includes(t)).length + sound.filter(t => !o.includes(t)).length]);
        }
        found.sort((a, b) => a[1] - b[1]);
        const wrong = shuffle(level < 3 ? found.slice(-Math.max(3, Math.ceil(found.length * 0.7))) : found.slice(0, 8)).slice(0, level === 1 ? 2 : 3).map(f => f[0]);
        const all = shuffle([cells, ...wrong]);
        return { skill: `rhythm-${must}`, cells, phrase: rhythmSound(cells), answer: all.indexOf(cells), explain: `It has ${sound.length} sounds in 4 beats.`, options: all.map(c => ({ cells: c, html: rhythmPicture(c), phrase: rhythmSound(c) })) };
      });
    },
    skillName: named(Object.fromEntries(Object.entries(CELL_NAMES).map(([k, n]) => [k, `By ear: ${n.toLowerCase()}`])), 'rhythm-'),
  });

  // ---- Melody Match: match a tune to the staff ----
  const C_NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'], C_MIDI = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
  const A_NOTES = ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], A_MIDI = [57, 59, 60, 62, 64, 65, 68, 69, 71, 72]; // G is sharp in A harmonic minor
  const MELODIES = [{ length: 3, high: 4, reach: 1, changes: 2 }, { length: 4, high: 5, reach: 2, changes: 2 }, { length: 5, high: 7, reach: 2, changes: 2 }, { length: 6, high: 9, reach: 3, changes: 1 }, { length: 6, high: 9, reach: 3, changes: 1, minor: true }];
  const tuneSound = (places, minor) => line(places.map(p => (minor ? A_MIDI : C_MIDI)[p]), 0.55);
  function tunePicture(places, minor) {
    const names = minor ? A_NOTES : C_NOTES, gap = 48;
    return Notation.staff('treble', places.map((p, i) => ({ name: names[p], sharp: minor && p === 6, x: 92 + i * gap })), { width: 100 + places.length * gap, height: 150, space: 14 }).html;
  }
  const melody = make({
    id: 'melody', title: 'Melody Match', blurb: 'Hear a tune and find it on the staff.', rows: true,
    levels: ['Three notes, all steps', 'Four notes, steps and skips', 'Five notes', 'Six notes with leaps', 'Six notes in a minor key'],
    prompts: Array(5).fill('Which music matches the tune?'),
    hints: ['Does it go up first or down first?', 'Trace the tune with your finger. Look for the biggest jump.', 'Trace the tune with your finger. Is the last note higher or lower than the first?', 'All the answers look alike. Find where they differ, then listen to that spot.', 'Find where the answers differ, then listen to that spot. The sharp makes G sound a half step higher.'],
    briefs: level => {
      const { minor } = MELODIES[level - 1], shapes = [[[0, 1, 2], [4, 3, 2], [2, 3, 2]], [[0, 2, 4, 3], [4, 2, 1, 0]], [[0, 1, 2, 4, 3], [7, 5, 4, 2, 0]], [[0, 4, 3, 2, 5, 4], [7, 4, 5, 3, 1, 0]], [[0, 2, 4, 3, 1, 0], [4, 5, 6, 7, 4, 2]]][level - 1];
      return { text: ['Notes that climb the staff sound higher. Listen to three notes and follow their path.', 'Now the tune can skip over a note.', 'Longer tunes are easier if you hear them as one shape.', 'These tunes leap, and the wrong answers are off by just one note.', 'These tunes are in A minor. The seventh note, G, has a sharp.'][level - 1],
        examples: shapes.map((s, i) => [`Example ${i + 1}`, tuneSound(s, minor), '', tunePicture(s, minor)]), tip: 'Hum the whole tune once before you look at the answers.' };
    },
    rounds: level => {
      const { length, high, reach, changes, minor } = MELODIES[level - 1], picture = p => ({ places: p, html: tunePicture(p, minor), phrase: tuneSound(p, minor) });
      return Array.from({ length: ROUNDS }, () => {
        const places = walk(length, high, reach), all = shuffle([places, ...lookalikes(places, high, changes, level === 1 ? 2 : 3)]);
        const names = places.map(p => (minor ? A_NOTES : C_NOTES)[p][0] + (minor && p === 6 ? ' sharp' : ''));
        return { skill: `melody-${level + 3}`, places, phrase: tuneSound(places, minor), answer: all.indexOf(places), explain: `The notes were ${names.join(', ')}.`, options: all.map(picture) };
      });
    },
    skillName: named({ 4: 'Tunes with three notes', 5: 'Tunes with four notes', 6: 'Tunes with five notes', 7: 'Tunes with leaps', 8: 'Tunes in minor' }, 'melody-'),
  });

  // ---- Scale Station: which family of notes is it? ----
  const SCALES = {
    major: [[0, 2, 4, 5, 7, 9, 11, 12], 'Major', 'Bright. The 3rd note is high.'], minor: [[0, 2, 3, 5, 7, 8, 10, 12], 'Natural minor', 'Darker. The 3rd, 6th and 7th notes are lower.'],
    pentatonic: [[0, 2, 4, 7, 9, 12], 'Pentatonic', 'Only five different notes, with gaps.'], harmonic: [[0, 2, 3, 5, 7, 8, 11, 12], 'Harmonic minor', 'Minor with a raised 7th, so there is a wide gap near the top.'],
    dorian: [[0, 2, 3, 5, 7, 9, 10, 12], 'Dorian', 'Like minor, but the 6th note is brighter.'], mixolydian: [[0, 2, 4, 5, 7, 9, 10, 12], 'Mixolydian', 'Like major, but the 7th note is lower.'],
  };
  const SCALE_POOLS = [['home', 'away'], ['major', 'minor'], ['major', 'minor', 'pentatonic'], ['major', 'minor', 'harmonic', 'pentatonic'], ['major', 'mixolydian', 'dorian', 'minor']];
  const HOME = { home: 'It came home', away: 'It is not finished' };
  const scaleSound = (key, k) => { const up = SCALES[k][0].map(n => key + n); return [[[key - 12], 0, 0.36 * (up.length * 2 - 1), 0.12], ...line([...up, ...up.slice(0, -1).reverse()], 0.36)]; };
  const OPENINGS = [[0, 4, 7, 5, 4], [7, 5, 4, 2, 4], [0, 2, 4, 7, 4], [4, 5, 7, 9, 7, 5, 4], [0, 4, 2, 5, 4]];
  const homeTune = (key, opening, kind) => { const notes = [...opening, ...(kind === 'home' ? [2, 0] : [5, 2])].map(n => key + n), tune = line(notes, 0.42); tune.at(-1)[2] = 1.1; return tune; };
  const scales = make({
    id: 'scales', title: 'Scale Station', blurb: 'Find the home note and name the scale.',
    levels: ['Listen for home', 'Major or minor scale', 'Add the pentatonic scale', 'Two kinds of minor', 'Four modes'],
    prompts: ['Did the tune come home?', 'Which scale is it?', 'Which scale is it?', 'Which scale is it?', 'Which scale is it?'],
    hints: ['Hum the last note. Could you stop there, or do you want one more note?', 'Listen to the 3rd note. Bright means major.', 'If you hear gaps, it is pentatonic. If not, check the 3rd note.', 'For the two minors, listen near the top. Harmonic minor has a wide gap there.', 'First check the 3rd note for bright or dark. Then check the 6th and 7th.'],
    briefs: level => level === 1 ? { text: 'Most tunes end on the home note. It feels finished, like landing. Other endings leave you waiting.', examples: [['It came home', homeTune(60, OPENINGS[0], 'home'), 'The last note feels finished.'], ['It is not finished', homeTune(60, OPENINGS[0], 'away'), 'You want one more note.']], tip: 'Sing one more note after the tune ends. If you do not need it, the tune is home.' }
      : { text: ['', 'A scale is a ladder of notes. Major and minor scales use different steps.', 'A pentatonic scale has just five different notes. Many folk songs use it.', 'Harmonic minor raises the 7th note so it pulls toward home.', 'Modes are scales with their own flavor. Jazz, folk and film music use them often.'][level - 1],
        examples: SCALE_POOLS[level - 1].map(k => [SCALES[k][1], scaleSound(60, k), SCALES[k][2]]), tip: 'A low home note plays under the scale. Compare the other notes with it.' },
    rounds: level => deal(SCALE_POOLS[level - 1]).map(kind => {
      const key = between(57, 64), keys = SCALE_POOLS[level - 1], opening = pick(OPENINGS), sound = k => level === 1 ? homeTune(key, opening, k) : scaleSound(key, k);
      return { skill: `scale-${kind}`, kind, phrase: sound(kind), answer: keys.indexOf(kind), explain: level === 1 ? (kind === 'home' ? 'The last note was the home note.' : 'The last note was one step above home, so it wants to move.') : `It was ${SCALES[kind][1]}. ${SCALES[kind][2]}`, options: keys.map(k => ({ text: level === 1 ? HOME[k] : SCALES[k][1], phrase: sound(k) })) };
    }),
    skillName: named({ home: 'Hearing the home note', away: 'Hearing unfinished tunes', ...Object.fromEntries(Object.entries(SCALES).map(([k, s]) => [k, `Hearing the ${/^[MD][a-z]+n$/.test(s[1]) ? s[1] : s[1].toLowerCase()} scale`])) }, 'scale-'),
  });

  // ---- Chord Trail: how chords move ----
  const VOICES = { I: [48, 64, 67, 72], IV: [53, 65, 69, 72], V: [55, 62, 67, 71], vi: [57, 64, 69, 72] }; // bass note first, in C
  const chordRow = (key, names, gap = 1) => names.map((n, i) => block(VOICES[n].map(m => m + key), i * gap, i === names.length - 1 ? 1.7 : gap));
  const TRAILS = [null, null,
    [['I', 'IV', 'V', 'I'], ['I', 'V', 'IV', 'I'], ['I', 'IV', 'I', 'V'], ['I', 'V', 'I', 'IV'], ['I', 'I', 'IV', 'V'], ['I', 'I', 'V', 'IV']],
    [['I', 'V', 'vi', 'IV'], ['I', 'vi', 'IV', 'V'], ['vi', 'IV', 'I', 'V'], ['I', 'IV', 'vi', 'V'], ['I', 'IV', 'V', 'I'], ['I', 'vi', 'V', 'I']]];
  const CADENCES = { authentic: [['I', 'IV', 'V', 'I'], 'Authentic (V to I)', 'A strong ending, like a period.'], plagal: [['I', 'vi', 'IV', 'I'], 'Plagal (IV to I)', 'A gentle ending, like "Amen".'], half: [['I', 'IV', 'I', 'V'], 'Half (ends on V)', 'A pause, like a comma.'], deceptive: [['I', 'IV', 'V', 'vi'], 'Deceptive (V to vi)', 'A surprise. You expect home, but it goes to a minor chord.'] };
  const CHANGE = ['On chord 2', 'On chord 3', 'On chord 4', 'It never changes'], END = { I: 'Home (I)', V: 'Away (V)' };
  const changing = (from, to, spot) => [0, 1, 2, 3].map(i => i > spot ? to : from); // spot 3: never
  const harmony = make({
    id: 'harmony', title: 'Chord Trail', blurb: 'Follow chords as they move away and come home.',
    levels: ['Find the chord change', 'Home or away', 'Trails with I, IV and V', 'Trails with a minor chord', 'Four kinds of endings'],
    prompts: ['You hear four chords. When does the chord change?', 'Where does the last chord land?', 'Which chord trail do you hear?', 'Which chord trail do you hear?', 'Which ending (cadence) do you hear?'],
    hints: ['Hum along. When your note stops fitting, the chord has changed.', 'Do you feel you could stop, or do you want one more chord?', 'Follow the lowest note. Does it go up a little (IV) or a bit more (V)?', 'The vi chord is the only minor one. Find it first.', 'First decide if it sounds finished. Then listen to the lowest two notes at the end.'],
    briefs: level => [
      () => ({ text: 'Chords support a tune. They can stay the same or change. You will hear four chords.', examples: [['Changes on chord 3', chordRow(0, changing('I', 'V', 1)), 'Two of one chord, then two of another.'], ['Never changes', chordRow(0, changing('I', 'I', 3)), 'The same chord four times.']], tip: 'Hold up a finger for each chord as you count to four.' }),
      () => ({ text: 'The home chord is built on the first note of the scale. Musicians write it as I, the Roman numeral 1. The V (5) chord feels like it wants to go home.', examples: [['Ends at home (I)', chordRow(0, ['I', 'IV', 'V', 'I']), 'Finished.'], ['Ends away (V)', chordRow(0, ['I', 'IV', 'I', 'V']), 'Waiting for more.']], tip: 'Hum the first chord\'s lowest note all the way through. Does it fit at the end?' }),
      () => ({ text: 'Three chords can support thousands of songs: I (1), IV (4) and V (5). Follow them in order.', examples: [['I, IV, I', chordRow(0, ['I', 'IV', 'I']), 'IV feels like opening up.'], ['I, V, I', chordRow(0, ['I', 'V', 'I']), 'V pulls back to home.']], tip: 'The first chord is always home. Listen to where the second one goes.' }),
      () => ({ text: 'Add the vi (6) chord. Small Roman numerals mean the chord is minor. Many pop songs use these four chords.', examples: [['I, vi', chordRow(0, ['I', 'vi']), 'Bright to dark.'], ...TRAILS[3].slice(0, 2).map(t => [t.join(', '), chordRow(0, t), ''])], tip: 'Listen for the one dark chord and count where it comes.' }),
      () => ({ text: 'A cadence is the way a phrase ends. It works like punctuation at the end of a sentence.', examples: Object.values(CADENCES).map(([t, n, d]) => [n, chordRow(0, t), d]), tip: 'Only the last two chords matter for the name.' }),
    ][level - 1](),
    rounds: level => {
      const key = () => between(-3, 4);
      if (level === 1) return deal([0, 1, 2, 3]).map(spot => {
        const k = key(), [from, to] = pick([['I', 'V'], ['I', 'IV'], ['V', 'I']]), sound = s => chordRow(k, changing(from, to, s));
        return { skill: 'trail-change', trail: changing(from, to, spot), phrase: sound(spot), answer: spot, explain: spot === 3 ? 'All four chords were the same.' : `The new chord started on chord ${spot + 2}.`, options: CHANGE.map((text, s) => ({ text, phrase: sound(s) })) };
      });
      if (level === 2) return deal(['I', 'V']).map(last => {
        const k = key(), middle = pick([['IV', 'I'], ['vi', 'IV'], ['V', 'I'], ['IV', 'IV']]), trail = e => ['I', ...(e === 'I' ? [middle[0], 'V'] : middle), e];
        return { skill: `trail-${last === 'I' ? 'home' : 'away'}`, trail: trail(last), phrase: chordRow(k, trail(last)), answer: last === 'I' ? 0 : 1, explain: last === 'I' ? 'It landed on the home chord.' : 'It stopped on V, which wants to go home.', options: ['I', 'V'].map(e => ({ text: END[e], phrase: chordRow(k, trail(e)) })) };
      });
      if (level === 5) return deal(Object.keys(CADENCES)).map(kind => {
        const k = key(), all = Object.keys(CADENCES);
        return { skill: `trail-${kind}`, trail: CADENCES[kind][0], phrase: chordRow(k, CADENCES[kind][0]), answer: all.indexOf(kind), explain: `It was ${CADENCES[kind][1]}. ${CADENCES[kind][2]}`, options: all.map(c => ({ text: CADENCES[c][1], phrase: chordRow(k, CADENCES[c][0]) })) };
      });
      return deal(TRAILS[level - 1]).map(trail => {
        const k = key(), all = shuffle(offer(TRAILS[level - 1], trail));
        return { skill: level === 3 ? 'trail-145' : 'trail-vi', trail, phrase: chordRow(k, trail), answer: all.indexOf(trail), explain: `The chords were ${trail.join(', ')}.`, options: all.map(t => ({ text: t.join('  '), phrase: chordRow(k, t) })) };
      });
    },
    skillName: named({ change: 'Hearing chord changes', home: 'Hearing the home chord', away: 'Hearing the V chord', 145: 'Trails with I, IV and V', vi: 'Trails with vi', authentic: 'Authentic cadences', plagal: 'Plagal cadences', half: 'Half cadences', deceptive: 'Deceptive cadences' }, 'trail-'),
  });

  return { list: [intervals, chords, solfa, dictation, melody, scales, harmony], INTERVALS, MOVES, CHORDS, CELLS, onsets };
})();
