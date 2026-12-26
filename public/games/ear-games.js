// Ear training for grades 3 to 8: seven listening games. Missions are played (tasks); unit checks use the questions. Level 1 is grade 3 and level 6 is grade 8.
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

  // Every game is described by `first` (grade 3) and by lists and functions for steps 1 to 5 (grades 4 to 8).
  // first: { title, prompt, hint, brief: { text, examples, tip }, rounds() }. A round holds
  // { skill, phrase, slow?, options: [{ text | html, phrase }], answer, explain }.
  function make({ id, title, blurb, tasks, how, prompts, hints, briefs, rounds: later, skillName, levels, slowText, rows, first }) {
    const rounds = level => level === 1 ? first.rounds() : later(level - 1);
    const questions = level => rounds(level).map(r => ({
      skill: r.skill, prompt: r.prompt || (level === 1 ? first.prompt : prompts[level - 2]), tool: listen(r.phrase, r.slow, slowText), autoplay: () => play(r.phrase), rows, hint: r.hint || (level === 1 ? first.hint : hints[level - 2]),
      choices: r.options.map(o => ({ text: o.text, html: o.html, play: o.phrase && (() => play(o.phrase)) })), answer: r.answer, explain: r.explain,
    }));
    const brief = level => {
      const { text, examples, tip } = level === 1 ? first.brief : briefs(level - 1);
      return h('div', { class: 'stack' }, h('p', {}, text),
        h('div', { class: 'cards' }, examples.map(([name, phrase, note, html, buttons]) => h('div', { class: 'figure stack tight' }, h('h3', {}, name), html && h('div', { class: 'example', html }), note && h('p', { class: 'small' }, note), h('div', { class: 'works' }, (buttons || [['Hear it', phrase]]).map(([label, sound]) => h('button', { onclick: () => play(sound) }, label)))))),
        h('p', {}, h('b', {}, 'Listening tip: '), tip),
        h('p', {}, `${how(level)} You get three tries at each one. Hear it and play yours as often as you like.`));
    };
    return { id, title, blurb, hidden: true, ear: true, levels: [first.title, ...levels].map(t => ({ title: t })), brief, questions, rounds, tasks, skillName, start: (level, mission) => Workshop.run(tasks(level), mission) };
  }
  const named = (names, prefix) => key => key.startsWith(prefix) && Object.hasOwn(names, key.slice(prefix.length)) ? names[key.slice(prefix.length)] : null;

  // ---- Played missions. Each function returns the tasks of one level (1 is grade 3). ----
  const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], isBlack = n => [1, 3, 6, 8, 10].includes(n % 12);
  const piano = (low, count = 13) => Array.from({ length: count }, (_, i) => ({ label: NAMES[(low + i) % 12], notes: low + i, dark: isBlack(low + i) }));
  const WHITE = [60, 62, 64, 65, 67, 69, 71, 72], whites = WHITE.map(n => ({ label: NAMES[n % 12], notes: n }));

  function intervalTasks(level) {
    const pool = INTERVAL_POOLS[level === 1 ? 0 : level - 2], small = level < 3, used = new Set();
    return Workshop.cycle(level === 1 ? ['same', 'step', 'leap'] : pool, 8).map((kind, i) => {
      const starts = small ? SONGS.map(s => ({ ...s, from: s.notes[0][0], to: s.notes[1][0], at: 0 })).filter(s => !s.pair && s.to !== null && moveOf(s) === kind) : songsFor(level - 1, kind);
      const fresh = starts.filter(s => !used.has(s.title)), song = i % 3 === 2 && !(small && kind === 'same') ? null : pick(fresh.length ? fresh : starts), way = song ? song.to < song.from ? 'down' : 'up' : small || level > 4 ? pick(level > 5 ? ['up', 'down', 'together'] : ['up', 'down']) : 'up';
      if (song) used.add(song.title);
      const size = song ? Math.abs(song.to - song.from) : pick(small ? MOVES[kind][1] : [INTERVALS[kind][0]]), by = way === 'down' ? -size : size;
      let keys, from;
      if (level < 5 && size !== 6) { keys = whites; from = pick(WHITE.filter(n => WHITE.includes(n + by))); } else { const low = between(55, 60), lower = low + between(0, 12 - size); keys = piano(low); from = way === 'down' ? lower + size : lower; }
      const at = n => keys.findIndex(k => k.notes === n), to = from + by, name = intervalName(kind).toLowerCase(), shift = song ? from - song.from : 0, two = line([from, to], 0.75);
      const what = kind === 'same' ? 'the same note twice' : withA(name);
      return { skill: `int-${kind}`, prompt: song ? `Play the ${song.at ? 'first jump' : 'first two notes'} of ${song.title}` : way === 'together' ? 'Find both notes of this interval' : 'Play the two notes you hear', hear: song ? songSound({ ...song, from, to, notes: song.notes && song.notes.map(([n, b]) => [n === null ? null : n + shift, b]) }) : way === 'together' ? pair(from, size, way) : two,
        slow: stretch(two, 1.5), slowText: 'Just the two notes', hint: 'Sing the second note and hold it. Then try keys until one matches your voice.', explain: `${song ? `${cap(song.title)} ${song.at ? 'jumps' : 'starts with'}` : 'This was'} ${what}${way === 'down' && kind !== 'same' ? ' going down' : ''}.${small || !INTERVALS[kind] ? '' : ` That is ${size} half step${size === 1 ? '' : 's'}.`}`,
        tip: 'The first note is there for you. Find the other one.', board: { type: 'pads', keys, given: 1, set: way === 'together', answer: [at(from), at(to)] } };
    });
  }
  function chordTasks(level) {
    const pool = level === 1 ? ['one', 'chord'] : CHORD_POOLS[level - 2];
    return Workshop.cycle(pool, 8).map(kind => {
      if (level === 1) {
        const first = kind === 'one' ? between(0, 4) : pick([0, 1, 2]), answer = kind === 'one' ? [first] : [first, first + 2, first + 4], keys = whites.slice(0, 7), notes = answer.map(k => keys[k].notes);
        return { skill: `chord-${kind}`, prompt: 'Press every note you hear', hear: [block(notes, 0, 1.7)], slow: kind === 'one' ? line(notes, 1.2) : broken(notes), slowText: 'One note at a time', hint: kind === 'one' ? 'It is thin and clear. Try just one key.' : 'It sounds full. You need three keys. Press One note at a time to hear them.', explain: kind === 'one' ? 'That was one note.' : 'That was a chord: three notes together, with a key between each one.', tip: 'Is it one note or a chord? Tap keys to turn them on or off.', board: { type: 'pads', keys, set: true, answer } };
      }
      const root = between(55, 63), notes = chordNotes(root, kind), slow = stretch(broken(notes), 1.3);
      return { skill: `chord-${kind}`, prompt: 'Build the chord you hear', hear: level === 2 ? broken(notes) : [block(notes, 0, 1.8)], slow, slowText: 'One note at a time', hint: `It has ${notes.length} notes. Press One note at a time and match them from low to high.`, explain: `It is ${withA(CHORDS[kind][1].toLowerCase())} chord. ${CHORDS[kind][2]}`, tip: 'The lowest note is there for you. Tap keys to turn them on or off.',
        board: { type: 'pads', keys: piano(root, 12), given: 1, set: true, answer: CHORDS[kind][0] } };
    });
  }
  function solfaTasks(level) {
    const { pool, length, high, reach, minor } = SOLFA[level === 1 ? 5 : level - 2], scale = minor ? MINOR : MAJOR, all = pool || Array.from({ length: high + 1 }, (_, i) => i), firsts = pool && Workshop.cycle(pool, 8);
    return Array.from({ length: 8 }, (_, i) => {
      const key = between(57, 63), places = !pool ? walk(length, high, reach) : level === 1 && i < 4 ? [firsts[i]] : [firsts[i], pick(pool.filter(p => p !== firsts[i]))];
      return { skill: pool ? `solfa-${DO[places[0]].replace(' ', '-')}` : minor ? 'solfa-minor' : 'solfa-pattern', prompt: `Play back what comes after home`, hear: solfaSound(key, places, minor), slow: line(places.map(p => key + scale[p]), 0.9), slowText: 'Just the notes', hint: `${minor ? 'La' : 'Do'} is home. Sing it, then climb to the note you hear.`, explain: `It was ${solfaText(places, minor)}.`, tip: `First you hear home. Then you hear ${places.length === 1 ? 'one note' : `${places.length} notes`} to play.`,
        board: { type: 'pads', gap: 0.65, answer: places.map(p => all.indexOf(p)), keys: all.map(p => ({ label: (minor ? LA : DO)[p], notes: key + scale[p] })) } };
    });
  }
  function dictationTasks(level) {
    const spec = RHYTHMS[level === 1 ? 5 : level - 2];
    return Workshop.cycle(spec.focus ? [...spec.focus, ...spec.focus, 'ee'] : spec.musts || ['ee', 'h', 'r', 'q'], 7).map(must => {
      const cells = makeRhythm(spec, must), phrase = rhythmSound(cells);
      return { skill: `rhythm-${must}`, prompt: 'Write the rhythm you hear', hear: phrase, slow: stretch(phrase, 1.5), slowText: 'Slower', hint: 'Red blocks do not match yet. Tap the clicks with your foot and listen to one beat at a time.', explain: `It has ${onsets(cells).length} sounds in 4 beats.`, tip: 'You hear 4 clicks, then the rhythm. Load blocks until all 4 beats are full.', board: { type: 'train', capacity: 4, tray: spec.cells, answer: cells } };
    });
  }
  function melodyTasks(level) {
    const { length, high, reach, minor, skill } = MELODIES[level === 1 ? 5 : level - 2], names = minor ? A_NOTES : C_NOTES;
    return Array.from({ length: 7 }, () => {
      const places = walk(length, high, reach), answer = places.map(p => Workshop.placeOf(names[p])), low = Workshop.placeOf(names[0]);
      return { skill: `melody-${skill || level + 2}`, prompt: 'Write the tune you hear', hear: tuneSound(places, minor), slow: stretch(tuneSound(places, minor), 1.7), slowText: 'Slower', hint: 'Red notes do not match yet. Play mine, then hear the tune. Is that note too high or too low?', explain: `The notes were ${places.map(p => names[p][0] + (minor && p === 6 ? ' sharp' : '')).join(', ')}.`, tip: `The first note is right already. Drag the others.${minor ? ' G is always sharp here.' : ''}`,
        board: { type: 'staff', clef: 'treble', low, high: Workshop.placeOf(names[high]), start: answer.map(() => answer[0]), answer, sharpen: minor ? ['G'] : null } };
    });
  }
  const STEPS = { // which switch positions make each scale
    major: { third: 1, sixth: 1, seventh: 1 }, minor: { third: 0, sixth: 0, seventh: 0 }, harmonic: { third: 0, sixth: 0, seventh: 1 }, dorian: { third: 0, sixth: 1, seventh: 0 }, mixolydian: { third: 1, sixth: 1, seventh: 0 }, pentatonic: { third: 1, fourth: 1, sixth: 1, seventh: 2 },
  };
  function scaleTasks(level) {
    if (level < 3) return Array.from({ length: 8 }, (_, i) => {
      const key = between(57, 64), finish = { skill: 'scale-home', prompt: level === 1 ? 'Bring the scale home' : 'Finish the tune on the home note', hint: 'Sing the last note you want to hear. Then find it on the pads.', explain: 'Now it lands on the home note, so it feels finished.', slowText: 'Slower' };
      if (level === 1) { // a scale that stops one to three steps too soon, going up or down
        const up = i % 3 !== 2, answer = up ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0], given = 8 - [1, 1, 1, 2, 2, 2, 3, 3][i], hear = line(answer.slice(0, given).map(p => key + MAJOR[p]), 0.4);
        return { ...finish, hear, slow: stretch(hear, 1.6), tip: `The scale stopped too soon. Play the last ${given === 7 ? 'note' : `${8 - given} notes`}.`, board: { type: 'pads', gap: 0.4, given, answer, keys: MAJOR.map((n, k) => ({ label: String(k + 1), notes: key + n })) } };
      }
      const from = -between(0, 3), degrees = [...pick(OPENINGS).map(n => MAJOR.indexOf(n)), 1, 0], note = d => key + (d < 0 ? MAJOR[d + 7] - 12 : MAJOR[d]), answer = degrees.map(d => d - from), hear = line(degrees.slice(0, -1).map(note), 0.45); // home sits on a different pad each time
      return { ...finish, hear, slow: stretch(hear, 1.6), tip: 'The tune stops one note too soon. Find the note that brings it home.', board: { type: 'pads', gap: 0.45, given: answer.length - 1, answer, keys: Array.from({ length: 6 - from }, (_, k) => ({ label: String.fromCharCode(65 + k), notes: note(k + from) })) } };
    });
    const pool = SCALE_POOLS[level - 2], gaps = pool.includes('pentatonic');
    return Workshop.cycle(pool, 7).map(kind => {
      const key = between(57, 63), answer = { ...(gaps ? { fourth: 0 } : {}), ...STEPS[kind] }, start = { third: 1 - answer.third, sixth: 1, seventh: answer.seventh === 1 ? 0 : 1, ...(gaps ? { fourth: 0 } : {}) };
      const notes = s => [0, 2, 3 + s.third, ...(s.fourth ? [] : [5]), 7, 8 + s.sixth, ...(s.seventh === 2 ? [] : [10 + s.seventh]), 12].map(n => key + n), sound = s => { const up = notes(s); return [[[key - 12], 0, 0.4 * up.length + 0.6, 0.12], ...line(up, 0.4)]; };
      return { skill: `scale-${kind}`, prompt: 'Build the scale you hear', hear: sound(answer), slow: stretch(sound(answer), 1.6), slowText: 'Slower', hint: gaps ? 'First listen for gaps. If there are any, leave steps out. Then set the 3rd step.' : 'Start with the 3rd step. Bright means high. Then compare the 6th and the 7th.', explain: `It is ${withA(SCALES[kind][1].replace(/^(Natural|Harmonic|Pentatonic|Major|Minor)/, w => w.toLowerCase()))} scale. ${SCALES[kind][2]}`, tip: 'Each time you move a step, you hear your scale.',
        board: { type: 'mix', start, answer, sound, controls: [{ id: 'third', label: '3rd step', options: ['Low', 'High'] }, ...(gaps ? [{ id: 'fourth', label: '4th step', options: ['Play it', 'Leave it out'] }] : []), { id: 'sixth', label: '6th step', options: ['Low', 'High'] }, { id: 'seventh', label: '7th step', options: ['Low', 'High', ...(gaps ? ['Leave it out'] : [])] }],
          view: s => { const up = notes(s); return svg(420, 130, up.map((n, i) => `<rect x="${10 + i * 50}" y="${118 - (n - key) * 9}" width="44" height="${4 + (n - key) * 9}" rx="4" fill="${i === 0 || i === up.length - 1 ? '#d5331f' : '#1d74b8'}"/>`).join(''), 'Your scale as a staircase'); } } };
    });
  }
  function trailTasks(level) {
    const trails = level === 1 ? Workshop.cycle(['same', 'new'], 8).map(k => ({ trail: ['I', k === 'same' ? 'I' : pick(['IV', 'V'])], skill: 'trail-change' })) : level === 2 ? Workshop.cycle([0, 1, 2, 3], 8).map(spot => ({ trail: changing(...pick([['I', 'V'], ['I', 'IV']]), spot), skill: 'trail-change' }))
      : level === 3 ? Workshop.cycle(['I', 'V'], 8).map(last => ({ trail: last === 'I' ? pick([['I', 'IV', 'V', 'I'], ['I', 'V', 'I', 'I'], ['I', 'V', 'V', 'I'], ['I', 'IV', 'I', 'I']]) : pick([['I', 'IV', 'I', 'V'], ['I', 'I', 'IV', 'V'], ['I', 'IV', 'IV', 'V']]), skill: `trail-${last === 'I' ? 'home' : 'away'}` }))
      : level === 6 ? Workshop.cycle(Object.keys(CADENCES), 8).map(k => ({ trail: CADENCES[k][0], skill: `trail-${k}`, end: `It is ${withA(k)} cadence. ${CADENCES[k][2]}` })) : Workshop.cycle(TRAILS[level - 2], 7).map(trail => ({ trail, skill: level === 4 ? 'trail-145' : 'trail-vi' }));
    return trails.map(({ trail, skill, end }) => {
      const key = between(-3, 4), names = level < 3 ? ['I', trail.find(c => c !== 'I') || pick(['IV', 'V'])] : level < 5 ? ['I', 'IV', 'V'] : ['I', 'IV', 'V', 'vi'], row = chordRow(key, trail);
      return { skill, prompt: level === 1 ? 'Play back the two chords' : 'Play back the chord trail', hear: row, slow: line(trail.map(c => VOICES[c][0] + key), 0.8), slowText: 'Just the bass notes', hint: 'Hum the lowest note of each chord. Does it stay, go up a little (IV) or go up more (V)?', explain: `The chords were ${trail.join(', ')}. ${end || (trail.at(-1) === 'I' ? 'The last one is home.' : 'It ends away from home.')}`, tip: 'The first chord is there for you. It is I, the home chord.',
        board: { type: 'pads', flat: true, gap: 0.9, given: 1, answer: trail.map(c => names.indexOf(c)), keys: names.map(c => ({ label: c, notes: VOICES[c].map(m => m + key) })) } };
    });
  }

  // ---- Interval Rangers: the distance between two notes, learned from songs you know ----
  const INTERVALS = { // half steps, name
    m2: [1, 'Minor 2nd', 'One half step. It sounds tight and close.'], M2: [2, 'Major 2nd', 'One whole step.'], m3: [3, 'Minor 3rd', 'A skip with a darker sound.'], M3: [4, 'Major 3rd', 'A bright skip.'],
    P4: [5, 'Perfect 4th', 'Strong, like a trumpet call.'], TT: [6, 'Tritone', 'Three whole steps. It sounds restless.'], P5: [7, 'Perfect 5th', 'Open and hollow.'], m6: [8, 'Minor 6th', 'A wide jump with a darker sound.'],
    M6: [9, 'Major 6th', 'A wide, bright jump.'], m7: [10, 'Minor 7th', 'Wide. It wants to fall back down.'], M7: [11, 'Major 7th', 'One half step short of an octave.'], P8: [12, 'Octave', 'The same letter name, higher or lower.'],
  };
  const MOVES = { same: ['The same', [0], 'The note repeats.'], step: ['Step', [1, 2], 'A move to the very next note.'], skip: ['Skip', [3, 4], 'A move that jumps over one note.'], leap: ['Leap', [5, 7, 8, 9, 12], 'A big jump.'] };
  const INTERVAL_POOLS = [Object.keys(MOVES), ['M2', 'M3', 'P5', 'P8'], ['M2', 'M3', 'P4', 'P5', 'M6', 'P8'], ['m2', 'M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'P8'], ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']];
  const pair = (low, size, way) => way === 'together' ? [block([low, low + size], 0, 1.6)] : line(way === 'down' ? [low + size, low] : [low, low + size], 0.75);
  const intervalName = k => MOVES[k] ? MOVES[k][0] : INTERVALS[k][1];
  const withA = text => `${/^[AEIO]/i.test(text) ? 'an' : 'a'} ${text}`;
  const cap = text => text[0].toUpperCase() + text.slice(1);
  const songPair = s => line([s.from, s.to], 0.75);
  // The opening of the song, then a pause, then just the two notes that make the interval.
  function songSound(s) {
    if (s.pair) return songPair(s);
    const beat = 60 / s.bpm, out = [];
    let at = 0;
    for (const [m, beats] of s.notes) { if (m !== null) out.push([m, at, beats * beat * 0.95]); at += beats * beat; }
    return [...out, ...line([s.from, s.to], 0.75, at + 0.6)];
  }
  const startsWith = s => s.at ? `What is the first jump in ${s.title}?` : `What does ${s.title} start with?`;
  const songsFor = (level, kind) => SONGS.filter(s => (level > 3 || s.way === 'up') && s.interval === kind);
  const moveOf = s => Object.keys(MOVES).find(k => MOVES[k][1].includes(Math.abs(s.to - s.from)));

  function songRounds(level, pool = INTERVAL_POOLS[level - 1]) {
    const used = new Set();
    const fresh = list => { const s = pick(list.filter(x => !used.has(x)).length ? list.filter(x => !used.has(x)) : list); used.add(s); return s; };
    if (level === 1) { // half songs, half plain notes. A song that repeats its first note starts with "the same".
      const starts = SONGS.map(s => { const [a, b] = s.notes.map(n => n[0]); return { ...s, from: a, to: b, at: 0 }; }).filter(s => !s.pair && s.to !== null && moveOf(s));
      return deal(pool).map((kind, i) => {
        const s = i % 2 ? null : fresh(starts.filter(x => moveOf(x) === kind));
        const size = k => pick(MOVES[k][1]), low = between(55, 65), way = pick(['up', 'down']), phrase = s ? songSound(s) : pair(low, size(kind), way);
        return { skill: `int-${kind}`, kind, song: s, prompt: s ? `How does ${s.title} start?` : undefined, phrase, answer: pool.indexOf(kind), explain: s ? `${cap(s.title)} starts with ${kind === 'same' ? 'the same note twice' : `a ${kind}`}.` : `This was ${kind === 'same' ? 'the same note twice' : `a ${kind}`}.`,
          options: pool.map(k => ({ text: intervalName(k), phrase: k === kind ? phrase : s ? line([s.from, s.from + size(k)], 0.75) : pair(low, size(k), way) })) };
      });
    }
    return deal(pool).map((kind, i) => {
      const songs = songsFor(level, kind), skill = `int-${kind}`, name = intervalName(kind).toLowerCase(), type = ['starts', 'which', 'starts', 'which', 'plain'][i % 5];
      if (type === 'starts') { // hear the song, name the interval
        const s = fresh(songs), phrase = songSound(s), keys = offer(pool, kind), size = k => INTERVALS[k][0] * (s.way === 'down' ? -1 : 1);
        return { skill, kind, song: s, prompt: startsWith(s), hint: 'Listen to the two notes at the end. Sing up the scale from the low one and count until you reach the high one.', phrase, answer: keys.indexOf(kind), explain: `${cap(s.title)} ${s.at ? 'jumps' : 'starts with'} ${withA(name)}${s.way === 'down' ? ' going down' : ''}.`,
          options: keys.map(k => ({ text: intervalName(k), phrase: k === kind ? phrase : line([s.from, s.from + size(k)], 0.75) })) };
      }
      if (type === 'which') { // hear the interval, find the song
        const s = fresh(songs), others = [];
        for (const o of shuffle(pool.filter(k => k !== kind).flatMap(k => songsFor(level, k)))) if (others.length < 3 && !others.some(x => x.interval === o.interval)) others.push(o);
        const all = shuffle([s, ...others]);
        return { skill, kind, song: s, prompt: 'Which one starts with this interval?', hint: 'Hum the first notes of each song in your head. Which one matches?', phrase: songPair(s), answer: all.indexOf(s), explain: `It was ${withA(name)}${s.way === 'down' ? ' going down' : ''}, as in ${s.title}.`, options: all.map(o => ({ text: cap(o.title), phrase: o === s ? songPair(s) : songSound(o) })) };
      }
      const way = level < 4 ? 'up' : level === 4 ? pick(['up', 'down']) : pick(['up', 'down', 'together']), low = between(55, 64), size = INTERVALS[kind][0], keys = offer(pool, kind), phrase = pair(low, size, way), like = songs.find(s => s.way === way) || songs[0];
      return { skill, kind, phrase, slow: way === 'together' ? pair(low, size, 'up') : undefined, answer: keys.indexOf(kind), explain: `This was ${withA(name)}. Think of ${like.title}.`, options: keys.map(k => ({ text: intervalName(k), phrase: k === kind ? phrase : pair(low, INTERVALS[k][0], way) })) };
    });
  }
  const starter = title => { const s = SONGS.find(x => x.title === title); return [`${cap(title)}`, songSound({ ...s, at: 0, from: s.notes[0][0], to: s.notes[1][0] })]; };
  const intervals = make({
    first: { title: 'Same, step or leap', prompt: 'How does the music move?', hint: 'Sing the two notes. A step feels like walking. A leap feels like jumping.', rounds: () => songRounds(1, ['same', 'step', 'leap']),
      brief: { text: 'Songs you know can start on the same note, or with a step or a leap. Listen to the first two notes.', tip: 'Move your hand up and down as you listen.', examples: [['The same', null, 'The note repeats.', null, [starter('"Twinkle, Twinkle, Little Star"')]], ['Step', null, 'A move to the very next note.', null, [starter('"Frère Jacques"')]], ['Leap', null, 'A big jump.', null, [starter('the NBC chimes')]]] } },
    tasks: intervalTasks, how: level => level === 1 ? 'You will hear how a song starts. Then you play its first two notes on the pads.' : 'You will hear a song or two notes. The first note is given, and you find the other one on the pads.',
    id: 'intervals', title: 'Interval Rangers', blurb: 'Play the first two notes of songs you know.',
    levels: ['Same, step, skip or leap', 'Four song starters', 'Songs of the major scale', 'Songs that go up and down', 'A song for every interval'],
    prompts: ['How does the music move?', ...Array(4).fill('Which interval is it?')],
    hints: ['Hum the first two notes. A step feels like walking. A leap feels like jumping.', ...Array(4).fill('Which song does it remind you of? Try singing the next few notes.')],
    briefs: level => ({
      text: level === 1 ? 'Songs you know can start on the same note, or with a step, a skip or a leap. Listen to the first two notes.' : 'An interval is the distance between two notes. The easy way to remember one is to think of a song that starts with it. The NBC chimes start with a major 6th. Try these songs. After each one you hear just the interval.',
      examples: INTERVAL_POOLS[level - 1].map(k => {
        const songs = level === 1 ? { same: ['"Twinkle, Twinkle, Little Star"'], step: ['"Frère Jacques"', '"Joy to the World"'], skip: ['"When the Saints Go Marching In"', '"The Star-Spangled Banner"'], leap: ['the NBC chimes', '"Take Me Out to the Ball Game"'] }[k].map(t => SONGS.find(s => s.title === t)) : songsFor(level, k).slice(0, 4);
        const start = s => level === 1 ? { ...s, at: 0, from: s.notes[0][0], to: s.notes[1][0] } : s;
        return [intervalName(k), null, (level === 1 ? MOVES : INTERVALS)[k][2], null, songs.map(s => [`${cap(s.title)}${level > 3 && s.way === 'down' ? ' (down)' : ''}`, songSound(start(s))])];
      }),
      tip: 'Pick one song for each interval and make it yours. Sing its start whenever you are not sure.',
    }),
    rounds: songRounds,
    skillName: key => /^int-/.test(key) && (MOVES[key.slice(4)] || INTERVALS[key.slice(4)]) ? `Hearing: ${intervalName(key.slice(4)).toLowerCase()}` : null,
  });

  // ---- Chord Control: the color of a chord ----
  const CHORDS = { major: [[0, 4, 7], 'Major', 'Bright and settled.'], minor: [[0, 3, 7], 'Minor', 'Darker. Its middle note is a half step lower than in a major chord.'], dim: [[0, 3, 6], 'Diminished', 'Tense and squeezed. The top note is lower too.'], aug: [[0, 4, 8], 'Augmented', 'Stretched and dreamy. The top note is higher.'], dom7: [[0, 4, 7, 10], 'Dominant 7th', 'A major chord with one more note. It wants to move on.'] };
  const CHORD_POOLS = [['major', 'minor'], ['major', 'minor'], ['major', 'minor', 'dim'], ['major', 'minor', 'dim', 'aug'], Object.keys(CHORDS)];
  const broken = notes => [...line(notes, 0.5), block(notes, notes.length * 0.5 + 0.1)];
  const chordNotes = (root, k) => CHORDS[k][0].map(n => root + n);
  const oneOrMany = (root, kind) => [block(kind === 'one' ? [root] : chordNotes(root, 'major'), 0, 1.6)];
  const chords = make({
    first: { title: 'One note or a chord', prompt: 'Do you hear one note or a chord?', hint: 'Can you hum every note you hear with one voice? Then it is one note.',
      brief: { text: 'A chord is three or more notes that sound together. Can you hear the difference?', tip: 'One note sounds thin and clear. A chord sounds full.', examples: [['One note', oneOrMany(60, 'one'), 'Just one sound.'], ['A chord', oneOrMany(60, 'chord'), 'Three notes at once.']] },
      rounds: () => deal(['one', 'chord']).map(kind => { const root = between(55, 67); return { skill: `chord-${kind}`, kind, phrase: oneOrMany(root, kind), slow: kind === 'one' ? line([root], 1.2) : broken(chordNotes(root, 'major')), answer: kind === 'one' ? 0 : 1, explain: kind === 'one' ? 'That was one note.' : 'That was a chord with three notes.', options: ['one', 'chord'].map(k => ({ text: k === 'one' ? 'One note' : 'A chord', phrase: oneOrMany(root, k) })) }; }) },
    tasks: chordTasks, how: level => level === 1 ? 'You will press every note you hear, one or three.' : 'You will build each chord yourself. The lowest note is given.',
    id: 'chords', title: 'Chord Control', blurb: 'Build the chords you hear.', slowText: 'One note at a time',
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
    skillName: named({ one: 'Hearing one note', chord: 'Hearing chords', ...Object.fromEntries(Object.entries(CHORDS).map(([k, c]) => [k, `Hearing ${c[1].toLowerCase()} chords`])) }, 'chord-'),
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
  const SOLFA = [{ pool: [0, 2, 4] }, { pool: [0, 1, 2, 3, 4] }, { pool: [0, 1, 2, 3, 4, 5, 6, 7] }, { length: 3, high: 5, reach: 2 }, { length: 4, high: 7, reach: 3, minor: true }, { pool: [0, 4] }]; // the last one is grade 3
  const homeKey = (key, scale) => [...line([key, key + scale[2], key + scale[4], key + scale[2], key], 0.28)]; // sets the key first
  const solfaSound = (key, places, minor) => { const scale = minor ? MINOR : MAJOR; return [...homeKey(key, scale), ...line(places.map(p => key + scale[p]), 0.65, 2)]; };
  const solfaText = (places, minor) => places.map(p => (minor ? LA : DO)[p]).join('  ');
  function solfaRounds(level) {
    const { pool, length, high, reach, minor } = SOLFA[level - 1];
    return (pool ? deal(pool).map(p => [p]) : Array.from({ length: ROUNDS }, () => walk(length, high, reach))).map(places => {
      const key = between(57, 63), all = pool ? offer(pool, places[0]).map(p => [p]) : shuffle([places, ...lookalikes(places, high, level === 4 ? 2 : 1)]);
      const answer = all.findIndex(p => p.join() === places.join());
      return { skill: pool ? `solfa-${DO[places[0]].replace(' ', '-')}` : minor ? 'solfa-minor' : 'solfa-pattern', places, phrase: solfaSound(key, places, minor), answer, explain: `It was ${solfaText(places, minor)}.`, options: all.map(p => ({ text: solfaText(p, minor), phrase: solfaSound(key, p, minor) })) };
    });
  }

  const solfa = make({
    first: { title: 'Do and so', prompt: 'First you hear home. Is the next note do or so?', hint: 'Do is home and sounds finished. So is higher and sounds open.', rounds: () => solfaRounds(6),
      brief: { text: 'Singers name the notes of a scale do, re, mi, fa, so, la, ti. Start with two of them. Do is the home note and so is five notes higher.', tip: 'Sing do softly while you listen. Does the new note match?', examples: [['do', solfaSound(60, [0]), 'Home'], ['so', solfaSound(60, [4]), 'Five notes higher']] } },
    tasks: solfaTasks, how: level => 'You will hear home and then some notes, and play them back on the pads.',
    id: 'solfa', title: 'Do Re Mi Relay', blurb: 'Play back do, re, mi by ear.',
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
    rounds: solfaRounds,
    skillName: named({ ...Object.fromEntries(DO.map(d => [d.replace(' ', '-'), `Hearing ${d}`])), pattern: 'Do re mi patterns', minor: 'Patterns in minor' }, 'solfa-'),
  });

  // ---- Rhythm Detective: match what you hear to written rhythm ----
  // Each cell is a group of note lengths in beats. rest: a silence.
  const CELLS = { q: [1], ee: [0.5, 0.5], h: [2], dh: [3], r: [1], ssss: [0.25, 0.25, 0.25, 0.25], ess: [0.5, 0.25, 0.25], sse: [0.25, 0.25, 0.5], dqe: [1.5, 0.5], eqe: [0.5, 1, 0.5], trip: [1 / 3, 1 / 3, 1 / 3], des: [0.75, 0.25] };
  const RHYTHMS = [{ cells: ['q', 'ee', 'q', 'ee', 'r', 'h'] }, { cells: ['q', 'ee', 'r', 'h', 'dh', 'ssss'], focus: ['ssss', 'dh'] }, { cells: ['q', 'ee', 'r', 'ssss', 'ess', 'sse'], focus: ['ess', 'sse'] }, { cells: ['q', 'ee', 'r', 'dqe', 'eqe', 'ess'], focus: ['dqe', 'eqe'] }, { cells: ['q', 'ee', 'r', 'eqe', 'trip', 'des', 'ess'], focus: ['trip', 'des'] }, { cells: ['q', 'ee'], musts: ['q', 'ee'], wrong: 1 }]; // the last one is grade 3
  const sum = list => list.reduce((a, b) => a + b, 0);
  const CELL_NAMES = { h: 'Half notes', ee: 'Pairs of eighth notes', q: 'Quarter notes', r: 'Quarter rests', dh: 'Dotted half notes', ssss: 'Four sixteenth notes', ess: 'An eighth and two sixteenths', sse: 'Two sixteenths and an eighth', dqe: 'Dotted quarter and eighth', eqe: 'Syncopation', trip: 'Triplets', des: 'Dotted eighth and sixteenth' };
  function spread(cells) { // [{ at, length, rest, cell }]
    let at = 0;
    return cells.flatMap((cell, c) => CELLS[cell].map((length, i) => { const n = { at, length, rest: cell === 'r', cell, c, i }; at += length; return n; }));
  }
  const onsets = cells => spread(cells).filter(n => !n.rest).map(n => n.at.toFixed(2));
  // Beats sit farther apart than the notes inside them, so each beat reads as a group.
  function rhythmPicture(cells, beats = 4) {
    const S = 11, Y = 66, x = at => 18 + Math.floor(at) * 104 + (at % 1) * 84, ink = Notation.INK, notes = spread(cells);
    let out = '';
    cells.forEach((cell, c) => {
      const mine = notes.filter(n => n.c === c);
      if (sum(CELLS[cell]) === 1 && mine.length > 1) out += Notation.group(mine, x, Y, S);
      else for (const n of mine) out += Notation.symbol(n.rest ? 'quarter-rest' : { 0.5: 'eighth', 1: 'quarter', 1.5: 'dotted-quarter', 2: 'half', 3: 'dotted-half' }[n.length], x(n.at), n.rest ? Y - S : Y, S);
    });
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
  function rhythmRounds(level) {
    const spec = RHYTHMS[level - 1], musts = deal(spec.focus ? [...spec.focus, ...spec.focus, 'ee'] : spec.musts || ['ee', 'h', 'r', 'q']);
    return musts.map(must => {
      const cells = makeRhythm(spec, must), sound = onsets(cells), seen = new Set([sound.join()]), found = [];
      // Wrong answers must start their notes at different times, or they would sound alike.
      for (let i = 0; i < 400 && found.length < 24; i++) {
        const other = makeRhythm(spec, i % 2 ? must : undefined), o = onsets(other);
        if (seen.has(o.join())) continue;
        seen.add(o.join()); found.push([other, o.filter(t => !sound.includes(t)).length + sound.filter(t => !o.includes(t)).length]);
      }
      found.sort((a, b) => a[1] - b[1]);
      const wrong = shuffle(level < 3 ? found.slice(-Math.max(3, Math.ceil(found.length * 0.7))) : found.slice(0, 8)).slice(0, spec.wrong || (level === 1 ? 2 : 3)).map(f => f[0]);
      const all = shuffle([cells, ...wrong]);
      return { skill: `rhythm-${must}`, cells, phrase: rhythmSound(cells), answer: all.indexOf(cells), explain: `It has ${sound.length} sounds in 4 beats.`, options: all.map(c => ({ cells: c, html: rhythmPicture(c), phrase: rhythmSound(c) })) };
    });
  }

  const dictation = make({
    first: { title: 'Quarters and eighths', prompt: 'You hear 4 clicks, then the rhythm. Which one is it?', hint: 'Tap the clicks with your foot. Which beats have two sounds?', rounds: () => rhythmRounds(6),
      brief: { text: 'Four clicks set the beat. Then the rhythm plays while the clicks keep going. A beat can have one sound (a quarter note) or two sounds (a pair of eighth notes).', tip: 'Say "ta" for one sound and "ti-ti" for two.', examples: [['Quarter notes', ['q', 'q', 'q', 'q']], ['Pairs of eighth notes', ['q', 'ee', 'q', 'ee']]].map(([t, c]) => [t, rhythmSound(c), '', rhythmPicture(c)]) } },
    tasks: dictationTasks, how: level => 'You will write each rhythm by loading note blocks onto four beats.',
    id: 'dictation', title: 'Rhythm Detective', blurb: 'Hear a rhythm and write it with blocks.', rows: true,
    levels: ['Quarters, eighths and rests', 'Sixteenths and long notes', 'Eighth and sixteenth mixes', 'Dots and syncopation', 'Triplets and dotted eighths'],
    prompts: Array(5).fill('You hear 4 clicks, then the rhythm. Which one is it?'),
    hints: ['Tap the clicks with your foot. Which beats have two sounds?', 'Find the beat with the most sounds first.', 'Find a beat with three sounds. Is the long one first or last?', 'Listen for a sound that comes between the clicks and holds on.', 'Triplets are three even sounds in one beat. A dotted eighth and sixteenth sounds uneven, like skipping.'],
    briefs: level => ({
      text: ['Four clicks set the beat. Then the rhythm plays while the clicks keep going.', 'Four sixteenth notes fit in one beat. A dotted half note lasts three beats.', 'One beat can mix an eighth note with two sixteenth notes.', 'A dotted quarter note lasts one and a half beats. Syncopation puts long sounds between the beats.', 'A triplet is three even notes in one beat. A dotted eighth and a sixteenth make a long and short pair.'][level - 1],
      examples: [...new Set(RHYTHMS[level - 1].focus || RHYTHMS[0].cells)].map(c => { const filler = 4 - sum(CELLS[c]), cells = [c, ...Array(filler).fill('q')]; return [CELL_NAMES[c], rhythmSound(cells), '', rhythmPicture(cells)]; }),
      tip: 'Tap your foot with the clicks and clap the rhythm back before you write.',
    }),
    rounds: rhythmRounds,
    skillName: named(Object.fromEntries(Object.entries(CELL_NAMES).map(([k, n]) => [k, `By ear: ${n.toLowerCase()}`])), 'rhythm-'),
  });

  // ---- Melody Match: match a tune to the staff ----
  const C_NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'], C_MIDI = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
  const A_NOTES = ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], A_MIDI = [57, 59, 60, 62, 64, 65, 68, 69, 71, 72]; // G is sharp in A harmonic minor
  const MELODIES = [{ length: 3, high: 4, reach: 1, changes: 2 }, { length: 4, high: 5, reach: 2, changes: 2 }, { length: 5, high: 7, reach: 2, changes: 2 }, { length: 6, high: 9, reach: 3, changes: 1 }, { length: 6, high: 9, reach: 3, changes: 1, minor: true }, { length: 3, high: 4, reach: 1, changes: 2, wrong: 1, skill: 4 }]; // the last one is grade 3
  const tuneSound = (places, minor) => line(places.map(p => (minor ? A_MIDI : C_MIDI)[p]), 0.55);
  function tunePicture(places, minor) {
    const names = minor ? A_NOTES : C_NOTES, gap = 48;
    return Notation.staff('treble', places.map((p, i) => ({ name: names[p], mark: minor && p === 6 ? 'sharp' : undefined, x: 92 + i * gap })), { width: 100 + places.length * gap, height: 150, space: 14 }).html;
  }
  function melodyRounds(level) {
    const { length, high, reach, changes, minor, wrong, skill } = MELODIES[level - 1], picture = p => ({ places: p, html: tunePicture(p, minor), phrase: tuneSound(p, minor) });
    return Array.from({ length: ROUNDS }, () => {
      const places = walk(length, high, reach), all = shuffle([places, ...lookalikes(places, high, changes, wrong || (level === 1 ? 2 : 3))]);
      const names = places.map(p => (minor ? A_NOTES : C_NOTES)[p][0] + (minor && p === 6 ? ' sharp' : ''));
      return { skill: `melody-${skill || level + 3}`, places, phrase: tuneSound(places, minor), answer: all.indexOf(places), explain: `The notes were ${names.join(', ')}.`, options: all.map(picture) };
    });
  }

  const melody = make({
    first: { title: 'Which way does it go?', prompt: 'Which music matches the tune?', hint: 'Does it go up first or down first?', rounds: () => melodyRounds(6),
      brief: { text: 'Notes that climb the staff sound higher. Listen to three notes and follow their path.', tip: 'Trace the notes in the air with your finger.', examples: [['Going up', [0, 1, 2]], ['Going down', [4, 3, 2]]].map(([t, p]) => [t, tuneSound(p), '', tunePicture(p)]) } },
    tasks: melodyTasks, how: level => 'You will write each tune on the staff by dragging its notes.',
    id: 'melody', title: 'Melody Match', blurb: 'Hear a tune and write it on the staff.', rows: true,
    levels: ['Three notes, all steps', 'Four notes, steps and skips', 'Five notes', 'Six notes with leaps', 'Six notes in a minor key'],
    prompts: Array(5).fill('Which music matches the tune?'),
    hints: ['Does it go up first or down first?', 'Trace the tune with your finger. Look for the biggest jump.', 'Trace the tune with your finger. Is the last note higher or lower than the first?', 'All the answers look alike. Find where they differ, then listen to that spot.', 'Find where the answers differ, then listen to that spot. The sharp makes G sound a half step higher.'],
    briefs: level => {
      const { minor } = MELODIES[level - 1], shapes = [[[0, 1, 2], [4, 3, 2], [2, 3, 2]], [[0, 2, 4, 3], [4, 2, 1, 0]], [[0, 1, 2, 4, 3], [7, 5, 4, 2, 0]], [[0, 4, 3, 2, 5, 4], [7, 4, 5, 3, 1, 0]], [[0, 2, 4, 3, 1, 0], [4, 5, 6, 7, 4, 2]]][level - 1];
      return { text: ['Notes that climb the staff sound higher. Listen to three notes and follow their path.', 'Now the tune can skip over a note.', 'Longer tunes are easier if you hear them as one shape.', 'These tunes leap, so listen for the size of each jump.', 'These tunes are in A minor. The seventh note, G, has a sharp.'][level - 1],
        examples: shapes.map((s, i) => [`Example ${i + 1}`, tuneSound(s, minor), '', tunePicture(s, minor)]), tip: 'Hum the whole tune once before you write.' };
    },
    rounds: melodyRounds,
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
  const climb = (key, kind) => line(MAJOR.slice(0, kind === 'home' ? 8 : 7).map(n => key + n), 0.4);
  const scales = make({
    first: { title: 'Did the scale finish?', prompt: 'Did the scale finish?', hint: 'Sing one more note. If the music wants it, the scale is not finished.',
      brief: { text: 'A scale is a ladder of notes. It sounds finished when it lands on the home note at the top.', tip: 'Climb with your hand as you listen. Do you reach the top step?', examples: [['It came home', climb(60, 'home'), 'It lands on the top note.'], ['It is not finished', climb(60, 'away'), 'It stops one step too soon.']] },
      rounds: () => deal(['home', 'away']).map(kind => { const key = between(57, 64); return { skill: `scale-${kind}`, kind, phrase: climb(key, kind), answer: kind === 'home' ? 0 : 1, explain: kind === 'home' ? 'It landed on the home note.' : 'It stopped just before the home note.', options: ['home', 'away'].map(k => ({ text: HOME[k], phrase: climb(key, k) })) }; }) },
    tasks: scaleTasks, how: level => level < 3 ? 'The music stops too soon, and you play the notes that bring it home.' : 'You will build each scale by moving its steps up or down.',
    id: 'scales', title: 'Scale Station', blurb: 'Bring tunes home and build scales.',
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
    first: { title: 'Same chord or new chord', prompt: 'You hear two chords. Are they the same?', hint: 'Hum the lowest note of the first chord. Does it still fit?',
      brief: { text: 'Chords support a tune. Sometimes the chord stays and sometimes it changes.', tip: 'Listen to the lowest note. Does it move?', examples: [['The same chord', chordRow(0, ['I', 'I']), 'Nothing changed.'], ['A new chord', chordRow(0, ['I', 'V']), 'The harmony moved.']] },
      rounds: () => deal(['same', 'new']).map(kind => { const k = between(-3, 4), other = pick(['IV', 'V']), row = x => chordRow(k, ['I', x === 'same' ? 'I' : other]); return { skill: 'trail-change', trail: ['I', kind === 'same' ? 'I' : other], phrase: row(kind), answer: kind === 'same' ? 0 : 1, explain: kind === 'same' ? 'Both chords were the same.' : 'The second chord was new.', options: ['same', 'new'].map(x => ({ text: x === 'same' ? 'The same chord' : 'A new chord', phrase: row(x) })) }; }) },
    tasks: trailTasks, how: level => 'You will play each chord trail back on chord pads.',
    id: 'harmony', title: 'Chord Trail', blurb: 'Play back chords as they leave and come home.',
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
