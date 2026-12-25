// Rocket Composer: write a short song that meets a few goals.
const ComposeGame = (() => {
  // A tune is stored as one digit per beat: 1 is the lowest pitch of the level, and 0 is a rest.
  const FIVE = ['C4', 'D4', 'E4', 'G4', 'A4'], MAJOR = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], MINOR = ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'];
  const COLORS = ['#d5331f', '#b45309', '#8a6d00', '#17734a', '#1d74b8', '#0f7285', '#5b45a8', '#a3307a'];
  const pitchesOf = level => LEVELS[level - 1].pitches || FIVE;
  const quarter = (t, i) => t.slice(i * 4, i * 4 + 4), full = (t, n) => [0, 1, 2, 3].every(i => played(quarter(t, i)).length >= n);
  const moves = t => played(t).slice(1).map((n, i) => Math.abs(n - played(t)[i]));
  // The chords under level 8, and the scale places that belong to each one.
  const PLAN = [['I', ['C3', 'E3', 'G3'], [1, 3, 5, 8]], ['IV', ['F3', 'A3', 'C4'], [1, 4, 6, 8]], ['V', ['G3', 'B3', 'D4'], [2, 5, 7]], ['I', ['C3', 'E3', 'G3'], [1, 3, 5, 8]]];
  const FOUR = names => names.map(n => [n, 4]);
  const played = t => t.filter(Boolean), last = t => played(t).pop(), same = (a, b) => a.join() === b.join();
  const LEVELS = [
    { title: 'My first tune', parts: [['My tune', 8]], intro: 'Write a tune that is 8 beats long.',
      goals: [['Use at least 5 notes', t => played(t).length >= 5], ['Use at least 3 different pitches', t => new Set(played(t)).size >= 3], ['Use at least 1 rest', t => played(t).length > 0 && t.includes(0)], ['Start on C', t => t[0] === 1], ['End on C, so it sounds finished', t => played(t).length > 1 && last(t) === 1]] },
    { title: 'Question and answer', parts: [['Question', 8], ['Answer', 8]], intro: 'Write a musical question, then an answer. The question sounds unfinished. The answer sounds finished.',
      goals: [['Use at least 5 notes in each part', t => played(t.slice(0, 8)).length >= 5 && played(t.slice(8)).length >= 5], ['Start both parts with the same 2 notes', t => t[0] > 0 && t[1] > 0 && same(t.slice(0, 2), t.slice(8, 10))], ['End the question on any note except C', t => played(t.slice(0, 8)).length > 0 && last(t.slice(0, 8)) !== 1], ['End the answer on C', t => last(t.slice(8)) === 1], ['Make the two parts different', t => played(t).length > 0 && !same(t.slice(0, 8), t.slice(8))]] },
    { title: 'ABA song', parts: [['A', 4], ['B', 4], ['A again', 4]], intro: 'Write a song in ABA form. The first and last parts match, and the middle is new.',
      goals: [['Use at least 3 notes in every part', t => [0, 4, 8].every(i => played(t.slice(i, i + 4)).length >= 3)], ['Make the last part the same as the first', t => played(t.slice(0, 4)).length > 0 && same(t.slice(0, 4), t.slice(8))], ['Make the middle part different', t => played(t.slice(4, 8)).length > 0 && !same(t.slice(0, 4), t.slice(4, 8))], ['Use at least 4 different pitches', t => new Set(played(t)).size >= 4], ['End on C', t => played(t).length > 1 && last(t) === 1]] },
    { title: 'Build with a motif', parts: FOUR(['Motif', 'Motif again', 'Something new', 'Ending']), intro: 'A motif is a short idea that you hear again. Write one, repeat it, add something new and finish.',
      goals: [['Use at least 3 notes in every part', t => full(t, 3)], ['Repeat your motif in part 2', t => played(quarter(t, 0)).length > 0 && same(quarter(t, 0), quarter(t, 1))], ['Make part 3 different from the motif', t => played(quarter(t, 2)).length > 0 && !same(quarter(t, 0), quarter(t, 2))], ['Use at least 1 rest', t => played(t).length > 0 && t.includes(0)], ['End on C', t => played(t).length > 1 && last(t) === 1]] },
    { title: 'AABA song', parts: FOUR(['A', 'A again', 'B', 'A returns']), intro: 'Many famous songs use AABA form. Write A, repeat it, write a new B, then bring A back.',
      goals: [['Use at least 3 notes in every part', t => full(t, 3)], ['Make all three A parts the same', t => played(quarter(t, 0)).length > 0 && same(quarter(t, 0), quarter(t, 1)) && same(quarter(t, 0), quarter(t, 3))], ['Make B different', t => played(quarter(t, 2)).length > 0 && !same(quarter(t, 0), quarter(t, 2))], ['Put your highest note in B', t => played(quarter(t, 2)).length > 0 && Math.max(...quarter(t, 2)) > Math.max(...quarter(t, 0))], ['End on C', t => played(t).length > 1 && last(t) === 1]] },
    { title: 'Steps and leaps', pitches: MAJOR, parts: [['Question', 8], ['Answer', 8]], intro: 'Now you have the whole C major scale. Good melodies move mostly by step, with a few leaps to surprise us.',
      goals: [['Use at least 6 notes in each part', t => played(t.slice(0, 8)).length >= 6 && played(t.slice(8)).length >= 6], ['Move mostly by step', t => moves(t).length > 3 && moves(t).filter(m => m === 1).length > moves(t).length / 2], ['Use at least 2 leaps', t => moves(t).filter(m => m > 2).length >= 2], ['End the question away from C', t => played(t.slice(0, 8)).length > 0 && ![1, 8].includes(last(t.slice(0, 8)))], ['End the answer on C', t => [1, 8].includes(last(t.slice(8)))]] },
    { title: 'A song in minor', pitches: MINOR, parts: [['Question', 8], ['Answer', 8]], intro: 'This song uses the A minor scale, so A is home. Minor music can sound serious, mysterious or calm.',
      goals: [['Start and end on A', t => [1, 8].includes(t[0]) && played(t).length > 1 && [1, 8].includes(last(t))], ['Use at least 6 different pitches', t => new Set(played(t)).size >= 6], ['Start both parts with the same 3 notes', t => t[0] > 0 && t[1] > 0 && t[2] > 0 && same(t.slice(0, 3), t.slice(8, 11))], ['End the question on E', t => last(t.slice(0, 8)) === 5], ['Use C at least twice, since it gives minor its color', t => t.filter(n => n === 3).length >= 2]] },
    { title: 'Melody over chords', pitches: MAJOR, chords: true, parts: FOUR(['Chord I (C E G)', 'Chord IV (F A C)', 'Chord V (G B D)', 'Chord I (C E G)']), intro: 'The computer plays four chords. Write a melody that fits them. A note fits best when it belongs to the chord.',
      goals: [['Use at least 3 notes in every part', t => full(t, 3)], ['Start every part with a note from its chord', t => PLAN.every(([, , fit], i) => fit.includes(quarter(t, i)[0]))], ['Fit at least 10 notes to their chords', t => t.filter((n, i) => n && PLAN[Math.floor(i / 4)][2].includes(n)).length >= 10], ['Use a passing note that is not in the chord', t => t.some((n, i) => n && !PLAN[Math.floor(i / 4)][2].includes(n))], ['End on C', t => played(t).length > 1 && [1, 8].includes(last(t))]] },
  ]; // level 4 is grade 4, and so on
  const BEAT = 0.45;
  const parse = text => [...String(text)].map(Number);
  const phrase = (tune, level) => [...tune.map((n, i) => n ? [pitchesOf(level)[n - 1], i * BEAT, BEAT * 0.92] : null).filter(Boolean), ...(LEVELS[level - 1].chords ? PLAN.map(([, notes], i) => [notes, i * 4 * BEAT, 4 * BEAT, 0.11]) : [])];
  const play = (tune, level = 1) => { Sound.start(); Sound.stop(); Sound.phrase(phrase(tune, level)); };
  const check = (level, tune) => LEVELS[level - 1].goals.map(([, test]) => test(tune));

  const brief = level => h('div', { class: 'stack' }, h('p', {}, LEVELS[level - 1].intro),
    h('ol', { class: 'steps' }, [['Place your notes', 'Each column is one beat. Higher squares make higher notes. An empty column is a rest.'], ['Listen and change it', 'Press Play my song. Real composers try many ideas before they are happy.'], ['Meet the goals', 'Each goal lights up when your song meets it. Then finish your song.']].map(([t, x]) => h('li', {}, h('b', {}, t), h('span', {}, x)))));

  function start(level, { stage, progress, finish, onLeave }) {
    const { parts, goals } = LEVELS[level - 1], PITCHES = pitchesOf(level), total = parts.reduce((n, [, len]) => n + len, 0), tune = Array(total).fill(0);
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; Sound.stop(); stage.querySelectorAll('.now').forEach(c => c.classList.remove('now')); };
    onLeave(stop);
    const goalList = h('ul', { class: 'goals' }, goals.map(([text]) => h('li', {}, text)));
    const done = h('button', { class: 'go', onclick: () => {
      const met = check(level, tune).filter(Boolean).length;
      finish({ earned: met, possible: goals.length, skills: { [`compose-${level}`]: [met, goals.length] }, tune: tune.join('') });
    } }, 'Finish my song');
    const staves = [], cells = [];
    let offset = 0;
    const sections = parts.map(([name, length]) => {
      const from = offset; offset += length;
      const grid = h('div', { class: 'grid', style: `grid-template-columns:repeat(${length},minmax(0,1fr))` });
      for (let p = PITCHES.length; p >= 1; p--) for (let b = from; b < from + length; b++) {
        const cell = h('button', { 'aria-label': `${name}, beat ${b - from + 1}, ${PITCHES[p - 1][0]}`, 'aria-pressed': 'false', 'data-b': b, onclick: () => {
          tune[b] = tune[b] === p ? 0 : p;
          Sound.start(); if (tune[b]) Sound.note(PITCHES[p - 1], 0, 0.4);
          update();
        } }, PITCHES[p - 1][0]);
        cells.push([cell, b, p]); grid.append(cell);
      }
      const staff = h('div', { class: 'staff' }); staves.push([staff, from, length]);
      return h('div', { class: 'figure stack tight' }, h('h3', {}, name), grid, staff);
    });
    function update() {
      for (const [cell, b, p] of cells) { const on = tune[b] === p; cell.setAttribute('aria-pressed', String(on)); cell.style.background = on ? COLORS[p - 1] : ''; }
      for (const [el, from, length] of staves) el.innerHTML = Notation.staff('treble', tune.slice(from, from + length).map((n, i) => ({ x: 95 + i * 460 / length, ...(n ? { name: PITCHES[n - 1] } : { rest: true }) })), { height: 190, space: 18 }).html;
      const met = check(level, tune);
      [...goalList.children].forEach((li, i) => { li.classList.toggle('met', met[i]); li.setAttribute('aria-label', `${goals[i][0]}: ${met[i] ? 'done' : 'not yet'}`); });
      progress(met.filter(Boolean).length / goals.length);
      done.disabled = played(tune).length < 4;
    }
    const playAll = () => {
      stop(); play(tune, level);
      tune.forEach((_, i) => timers.push(setTimeout(() => cells.forEach(([c, b]) => c.classList.toggle('now', b === i)), 80 + i * BEAT * 1000)));
      timers.push(setTimeout(stop, 200 + total * BEAT * 1000));
    };
    stage.replaceChildren(h('h2', {}, LEVELS[level - 1].title), h('div', { class: `sections n${parts.length}` }, sections), h('div', { class: 'row' }, h('button', { onclick: playAll }, 'Play my song'), h('button', { onclick: () => { stop(); tune.fill(0); update(); } }, 'Clear'), done), h('h3', {}, 'Goals'), goalList);
    update();
  }
  return { id: 'compose', title: 'Rocket Composer', blurb: 'Write your own songs and send them to your teacher.', levels: LEVELS, brief, start, check, parse, play,
    skillName: key => { const m = /^compose-(\d)$/.exec(key); return m && LEVELS[m[1] - 1] ? `Composing: ${LEVELS[m[1] - 1].title}` : null; } };
})();
