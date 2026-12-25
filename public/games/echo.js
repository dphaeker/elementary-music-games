// Echo Canyon: hear a short tune, then play it back on the pads.
const EchoGame = (() => {
  const LEVELS = [
    { title: 'Three pads', pads: ['C4', 'E4', 'G4'], lengths: [2, 2, 3, 3, 4, 4] },
    { title: 'Five pads', pads: ['C4', 'D4', 'E4', 'G4', 'A4'], lengths: [3, 3, 4, 4, 5, 5] },
    { title: 'The whole scale', pads: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], lengths: [3, 4, 4, 5, 5, 6] },
    { title: 'Longer tunes', pads: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], lengths: [4, 5, 5, 6, 6, 7] },
    { title: 'Tunes with leaps', pads: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], lengths: [4, 4, 5, 5, 6, 6], reach: 4 },
    { title: 'The key of G', pads: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5'], lengths: [4, 5, 5, 6, 6, 7], reach: 3 },
    { title: 'Tunes in A minor', pads: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G#4', 'A4'], lengths: [4, 5, 5, 6, 7, 7], reach: 3 },
    { title: 'The blues scale', pads: ['C4', 'Eb4', 'F4', 'F#4', 'G4', 'Bb4', 'C5'], lengths: [5, 5, 6, 6, 7, 8], reach: 3 },
  ];
  const label = name => name[0] + ({ '#': '♯', b: '♭' }[name[1]] || '');
  const COLORS = ['#d5331f', '#b45309', '#8a6d00', '#17734a', '#0f7285', '#1d74b8', '#5b45a8', '#a3307a'];

  // Tunes start anywhere and move to a nearby pad, so they can be sung.
  function makeTune(pads, length, reach = 2, random = Math.random) {
    const tune = [Math.floor(random() * pads)];
    while (tune.length < length) {
      const last = tune[tune.length - 1];
      const near = Array.from({ length: pads }, (_, i) => i).filter(i => Math.abs(i - last) <= reach && !(i === last && tune[tune.length - 2] === last));
      tune.push(near[Math.floor(random() * near.length)]);
    }
    return tune;
  }

  const brief = level => h('div', { class: 'stack' }, h('p', {}, 'Your tune bounces off the canyon walls. Can you send it back?'),
    h('ol', { class: 'steps' }, [['Listen', 'The pads light up as the tune plays. Taller pads make higher notes.'], ['Play it back', `Click the same pads in the same order, or press the number keys 1 to ${LEVELS[level - 1].pads.length}.`], ['Try again', 'You get two tries at each tune. The first try is worth the most.']]
      .map(([title, text]) => h('li', {}, h('b', {}, title), h('span', {}, text)))),
    h('p', {}, 'Tip: sing the tune in your head before you play it. You can hear it again as often as you like.'));

  function start(level, { stage, progress, finish, onLeave }) {
    const { pads, lengths, reach } = LEVELS[level - 1], skills = {};
    let earned = 0, round = 0, tune = [], at = 0, tries = 0, open = false, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; Sound.stop(); buttons.forEach(b => b.classList.remove('lit')); };
    const title = h('h2'), verdict = h('p', { class: 'verdict', role: 'status' }), dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
    const buttons = pads.map((name, i) => h('button', { 'aria-label': `Pad ${i + 1}, note ${label(name)}`, style: `height:${40 + 60 * i / (pads.length - 1)}%;background:${COLORS[Math.round(i * 7 / (pads.length - 1))]}`, onclick: () => press(i) }, label(name)));
    const again = h('button', { onclick: () => playTune() }, 'Hear it again');
    const next = h('button', { class: 'go', onclick: () => { round++; newRound(); } }, 'Next tune');
    stage.replaceChildren(title, dots, h('div', { class: 'pads' }, buttons), h('div', { class: 'row' }, again, next), verdict);
    const onKey = e => { const i = Number(e.key) - 1; if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && buttons[i]) press(i); };
    addEventListener('keydown', onKey);
    onLeave(() => { removeEventListener('keydown', onKey); clear(); });

    const light = (i, ms) => { buttons[i].classList.add('lit'); later(() => buttons[i].classList.remove('lit'), ms); };
    const setOpen = on => { open = on; buttons.forEach(b => { b.disabled = !on; }); };
    const drawDots = () => dots.replaceChildren(...tune.map((_, i) => h('i', { class: i < at ? 'on' : '' })));
    function playTune(wait = 150) {
      clear(); setOpen(false); at = 0; drawDots(); again.disabled = true;
      verdict.textContent = 'Listen...';
      tune.forEach((p, i) => later(() => { Sound.note(pads[p], 0, 0.5); light(p, 420); }, wait + i * 600));
      later(() => { setOpen(true); again.disabled = false; verdict.textContent = 'Your turn. Play it back.'; }, wait + tune.length * 600);
    }
    function newRound() {
      progress(round / lengths.length);
      if (round === lengths.length) return finish({ earned, possible: lengths.length, skills });
      tune = makeTune(pads.length, lengths[round], reach); tries = 0;
      title.textContent = `Tune ${round + 1} of ${lengths.length}: ${tune.length} notes`;
      next.classList.add('hidden'); again.classList.remove('hidden');
      playTune(500);
    }
    function press(i) {
      if (!open) return;
      Sound.start(); Sound.note(pads[i], 0, 0.45); light(i, 200);
      if (i === tune[at]) {
        at++; drawDots();
        if (at === tune.length) end(tries === 0 ? 1 : 0.5, tries === 0 ? 'Perfect echo!' : 'You got it!');
        return;
      }
      setOpen(false);
      if (tries++ === 0) {
        verdict.textContent = 'Not that one. Listen once more.'; again.disabled = true;
        later(() => playTune(), 1100);
      } else {
        const partial = 0.5 * at / tune.length;
        later(() => light(tune[at], 700), 400);
        later(() => Sound.note(pads[tune[at]], 0, 0.5), 400);
        end(partial, `The next note was ${label(pads[tune[at]])}. You got ${at} of ${tune.length}.`);
      }
    }
    function end(points, message) {
      setOpen(false); earned += points;
      const s = skills[`echo-${tune.length}`] ||= [0, 0]; s[0] += points === 1 ? 1 : 0; s[1]++;
      verdict.textContent = message;
      if (points >= 0.5) later(() => Sound.right(), 450);
      again.classList.add('hidden'); next.classList.remove('hidden');
      next.textContent = round + 1 === lengths.length ? 'See my score' : 'Next tune';
      next.focus({ preventScroll: true });
    }
    newRound();
  }
  return { id: 'echo', title: 'Echo Canyon', blurb: 'Hear a tune, remember it and play it back.', levels: LEVELS, brief, start, makeTune,
    skillName: key => { const m = /^echo-(\d)$/.exec(key); return m ? `Remembering ${m[1]} notes` : null; } };
})();
