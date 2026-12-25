// Rocket Composer: write a short song that meets a few goals.
const ComposeGame = (() => {
  const PITCHES = ['C4', 'D4', 'E4', 'G4', 'A4']; // stored as 1 to 5; 0 is a rest
  const COLORS = ['#d5331f', '#b45309', '#8a6d00', '#17734a', '#1d74b8'];
  const played = t => t.filter(Boolean), last = t => played(t).pop(), same = (a, b) => a.join() === b.join();
  const LEVELS = [
    { title: 'My first tune', parts: [['My tune', 8]], intro: 'Write a tune that is 8 beats long.',
      goals: [['Use at least 5 notes', t => played(t).length >= 5], ['Use at least 3 different pitches', t => new Set(played(t)).size >= 3], ['Use at least 1 rest', t => played(t).length > 0 && t.includes(0)], ['Start on C', t => t[0] === 1], ['End on C, so it sounds finished', t => played(t).length > 1 && last(t) === 1]] },
    { title: 'Question and answer', parts: [['Question', 8], ['Answer', 8]], intro: 'Write a musical question, then an answer. The question sounds unfinished. The answer sounds finished.',
      goals: [['Use at least 5 notes in each part', t => played(t.slice(0, 8)).length >= 5 && played(t.slice(8)).length >= 5], ['Start both parts with the same 2 notes', t => t[0] > 0 && t[1] > 0 && same(t.slice(0, 2), t.slice(8, 10))], ['End the question on any note except C', t => played(t.slice(0, 8)).length > 0 && last(t.slice(0, 8)) !== 1], ['End the answer on C', t => last(t.slice(8)) === 1], ['Make the two parts different', t => played(t).length > 0 && !same(t.slice(0, 8), t.slice(8))]] },
    { title: 'ABA song', parts: [['A', 4], ['B', 4], ['A again', 4]], intro: 'Write a song in ABA form. The first and last parts match, and the middle is new.',
      goals: [['Use at least 3 notes in every part', t => [0, 4, 8].every(i => played(t.slice(i, i + 4)).length >= 3)], ['Make the last part the same as the first', t => played(t.slice(0, 4)).length > 0 && same(t.slice(0, 4), t.slice(8))], ['Make the middle part different', t => played(t.slice(4, 8)).length > 0 && !same(t.slice(0, 4), t.slice(4, 8))], ['Use at least 4 different pitches', t => new Set(played(t)).size >= 4], ['End on C', t => played(t).length > 1 && last(t) === 1]] },
  ];
  const BEAT = 0.45;
  const parse = text => [...String(text)].map(Number);
  const phrase = tune => tune.map((n, i) => n ? [PITCHES[n - 1], i * BEAT, BEAT * 0.92] : null).filter(Boolean);
  const play = tune => { Sound.start(); Sound.stop(); Sound.phrase(phrase(tune)); };
  const check = (level, tune) => LEVELS[level - 1].goals.map(([, test]) => test(tune));

  const brief = level => h('div', { class: 'stack' }, h('p', {}, LEVELS[level - 1].intro),
    h('ol', { class: 'steps' }, [['Place your notes', 'Each column is one beat. Higher squares make higher notes. An empty column is a rest.'], ['Listen and change it', 'Press Play my song. Real composers try many ideas before they are happy.'], ['Meet the goals', 'Each goal lights up when your song meets it. Then finish your song.']].map(([t, x]) => h('li', {}, h('b', {}, t), h('span', {}, x)))));

  function start(level, { stage, progress, finish, onLeave }) {
    const { parts, goals } = LEVELS[level - 1], total = parts.reduce((n, [, len]) => n + len, 0), tune = Array(total).fill(0);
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
      stop(); play(tune);
      tune.forEach((_, i) => timers.push(setTimeout(() => cells.forEach(([c, b]) => c.classList.toggle('now', b === i)), 80 + i * BEAT * 1000)));
      timers.push(setTimeout(stop, 200 + total * BEAT * 1000));
    };
    stage.replaceChildren(h('h2', {}, LEVELS[level - 1].title), h('div', { class: `sections n${parts.length}` }, sections), h('div', { class: 'row' }, h('button', { onclick: playAll }, 'Play my song'), h('button', { onclick: () => { stop(); tune.fill(0); update(); } }, 'Clear'), done), h('h3', {}, 'Goals'), goalList);
    update();
  }
  return { id: 'compose', title: 'Rocket Composer', blurb: 'Write your own songs and send them to your teacher.', levels: LEVELS, brief, start, check, parse, play,
    skillName: key => { const m = /^compose-(\d)$/.exec(key); return m && LEVELS[m[1] - 1] ? `Composing: ${LEVELS[m[1] - 1].title}` : null; } };
})();
