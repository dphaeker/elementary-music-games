// The ear training section: one page for each grade from 3 to 8, with seven missions and a mixed workout.
const EarCourse = (() => {
  const FIRST = 3; // level 1 of every ear game is grade 3
  const GRADES = [
    { title: 'First Listening', idea: 'Good listeners notice what is the same and what is different.', can: ['I can hear if music repeats, steps or leaps.', 'I can tell one note from a chord.'],
      words: [['Same', 'the music did not change'], ['Leap', 'a big jump between notes'], ['Home note', 'the note that feels finished']], warmups: [['ears', 1], ['echo', 1]],
      offline: 'Sing "Twinkle, Twinkle, Little Star" and move your hand up and down with the tune. Show where it leaps.' },
    { title: 'Listening Basics', idea: 'Notice when music moves, changes and comes home.', can: ['I can tell steps, skips and leaps apart.', 'I can hear when a tune comes home.'],
      words: [['Interval', 'the distance between two notes'], ['Chord', 'three or more notes together'], ['Home note', 'the note that feels finished']], warmups: [['ears', 1], ['ears', 2], ['echo', 1]],
      offline: 'Sing do, mi and so with hand signs. The teacher sings a pattern and the class echoes it.' },
    { title: 'Finding Home', idea: 'Every note and chord has a place around home.', can: ['I can name notes from do to so by ear.', 'I can hear if a scale or chord is major or minor.'],
      words: [['Major', 'often sounds bright'], ['Minor', 'often sounds darker'], ['Octave', 'the same note name, higher or lower']], warmups: [['ears', 3], ['echo', 2]],
      offline: 'Hum the home note while a partner plays or sings a short tune. Raise a hand when the tune comes home.' },
    { title: 'Hearing the Scale', idea: 'Use the whole scale to measure notes and follow chords.', can: ['I can name six intervals going up.', 'I can follow the I, IV and V chords.'],
      words: [['Scale', 'a ladder of notes'], ['Pentatonic', 'a scale with five different notes'], ['Diminished', 'a small, tense chord']], warmups: [['echo', 3]],
      offline: 'Split the class into three groups and sing the notes of the I, IV and V chords. Change chords when the teacher points.' },
    { title: 'Major, Minor and More', idea: 'Small changes give music a new color.', can: ['I can hear major and minor intervals, up and down.', 'I can match dotted and syncopated rhythms to the page.'],
      words: [['Syncopation', 'strong sounds between the beats'], ['Augmented', 'a wide, stretched chord'], ['Harmonic minor', 'minor with a raised 7th note']], warmups: [['echo', 3]],
      offline: 'Clap a syncopated rhythm while stepping the beat. Then write it down from memory and compare with a partner.' },
    { title: 'Listen Like a Musician', idea: 'Put it all together to understand music by ear.', can: ['I can name any interval inside an octave.', 'I can recognize modes, 7th chords and cadences.'],
      words: [['Cadence', 'the chords that end a phrase'], ['Mode', 'a scale with its own flavor'], ['Tritone', 'an interval of three whole steps']], warmups: [['echo', 3]],
      offline: 'Pick a song everyone knows. Work out its bass notes and first phrase by ear on classroom instruments.' },
  ];
  const PASS = Course.PASS, GAMES_HERE = EarGames.list;
  const gradeName = level => `Grade ${level + FIRST - 1}`;
  const best = (id, level) => me.best[`${id}-${level}`] || 0;
  const passed = level => best('workout', level) >= PASS;
  const workoutsPassed = scores => GRADES.filter((_, i) => (scores[`workout-${i + 1}`] || 0) >= PASS).length;
  const points = scores => Object.entries(scores).reduce((sum, [key, p]) => sum + ([...GAMES_HERE, workout].some(g => key.startsWith(`${g.id}-`)) ? p : 0), 0);

  // Eight tasks: one from each game, then one more.
  const tasks = level => { const lists = shuffle(GAMES_HERE).map(g => shuffle(g.tasks(level))); return shuffle([...lists.map(l => l[0]), lists[0][1]]); };
  const workout = {
    id: 'workout', title: 'Ear Workout', hidden: true, ear: true, levels: GRADES.map((_, i) => ({ title: gradeName(i + 1) })), tasks,
    brief: level => h('div', { class: 'stack' }, h('p', {}, `This workout mixes all seven ${gradeName(level).toLowerCase()} listening games. You will play, write and build what you hear, eight times.`), h('p', {}, `Score ${PASS} points or more to pass. You can replay every sound, and you can try again as many times as you like.`)),
    start: (level, mission) => Workshop.run(tasks(level), mission),
    verdict: (score, level) => score >= PASS ? `You passed the ${gradeName(level).toLowerCase()} ear workout!` : `You need ${PASS} points to pass. Practice the missions and try again.`,
    skillName: () => null, // its tasks report the skills of the games they come from
  };

  const nextIn = level => { const g = GAMES_HERE.find(x => best(x.id, level) < 600); return g ? [g.id, level] : passed(level) ? null : ['workout', level]; };
  const label = ([id, level]) => { const g = GAMES.find(x => x.id === id); return id === 'workout' ? `${gradeName(level)} workout` : `${g.title}: ${g.levels[level - 1].title}`; };
  const trail = level => ({ open: () => gradePage(level), next: () => nextIn(level), label, back: `Back to ${gradeName(level).toLowerCase()}`, all: 'All grades' });
  const go = ([id, l], level) => briefing(GAMES.find(g => g.id === id), l, trail(level));
  // The highest grade with a score, or the one after it when that grade is finished.
  function current() {
    let level = GRADES.length;
    while (level && ![...GAMES_HERE, workout].some(g => best(g.id, level))) level--;
    return level && !nextIn(level) && level < GRADES.length ? level + 1 : level;
  }

  function map() {
    const now = current(), step = now ? nextIn(now) : null;
    return h('div', {},
      h('section', { class: 'panel nextup' }, h('div', {}, h('h2', {}, step ? `Next: ${gradeName(now)}` : now ? 'You finished grade 8!' : 'Train your ears'),
        h('p', {}, step ? `${label(step)}.` : now ? 'Go back to any grade to raise your score.' : 'Pick your grade. If it feels too hard, start one grade lower. All grades are open.')),
        step && h('button', { class: 'go', onclick: () => go(step, now) }, 'Keep going')),
      h('ol', { class: 'units' }, GRADES.map((g, i) => {
        const level = i + 1, done = GAMES_HERE.filter(x => best(x.id, level) >= 600).length;
        return h('li', {}, h('button', { class: `unit${level === now ? ' now' : ''}${passed(level) ? ' done' : ''}`, onclick: () => gradePage(level) }, h('span', { class: 'num' }, String(level + FIRST - 1)), h('span', {}, h('b', {}, `${gradeName(level)}: ${g.title}`), h('span', { class: 'small' }, passed(level) ? 'Workout passed' : `${done} of ${GAMES_HERE.length} missions`)), stars(best('workout', level))));
      })));
  }

  function gradePage(level) {
    const g = GRADES[level - 1], next = nextIn(level);
    const step = ([id, l], tag) => h('button', { class: next && !tag && next[0] === id ? 'go' : '', onclick: () => go([id, l], level) }, h('span', {}, label([id, l])), stars(best(id, l)));
    show(h('section', { class: 'panel stack game' }, h('h2', {}, `${gradeName(level)}: ${g.title}`), h('p', { class: 'big-idea' }, g.idea),
      h('div', { class: 'detail', style: 'margin:0' }, h('div', { class: 'stack tight' }, h('h3', {}, 'You will learn'), g.can.map(t => h('p', {}, t))), h('div', { class: 'stack tight' }, h('h3', {}, 'Words to know'), g.words.map(([w, d]) => h('p', {}, h('b', {}, w), `: ${d}`)))),
      h('h3', {}, 'Your missions'), h('div', { class: 'levels' }, GAMES_HERE.map(x => step([x.id, level])), step(['workout', level])),
      h('h3', {}, 'Warm up first if you like'), h('div', { class: 'levels' }, g.warmups.map(w => step(w, true))),
      h('div', { class: 'row' }, h('button', { onclick: home }, 'All grades'))));
  }

  function guide(back) {
    show(h('section', { class: 'panel stack' }, h('div', { class: 'row spread noprint' }, h('button', { onclick: back }, 'Back to scores'), self === top && h('button', { onclick: () => print() }, 'Print this guide')),
      h('h2', {}, 'Ear training guide, grades 3 to 8'), h('p', {}, 'Each grade has the same seven games at a harder level, then a workout that mixes them. A score of 700 points passes the workout. All grades are open, so a student who needs more practice can start a grade lower and a student who is ready can move ahead.'),
      h('p', {}, 'Students can replay every sound, slow it down and play their own answer to compare. They answer by playing or building: notes on pads, tunes on a staff, rhythms with note blocks. After a wrong check the game points at the parts that do not match. Three tries are allowed, worth 100, 70 and 40 percent. After that the game shows a right answer.'),
      h('p', {}, 'Headphones help a lot. Short sessions of 5 to 10 minutes a few times a week work well for listening practice.'),
      GRADES.map((g, i) => h('div', { class: 'guide' }, h('h3', {}, `${gradeName(i + 1)}: ${g.title}`), h('p', { class: 'soft' }, g.idea), h('p', {}, h('b', {}, 'Goals: '), g.can.join(' ')),
        h('p', {}, h('b', {}, 'Missions: '), GAMES_HERE.map(x => label([x.id, i + 1])).join('; '), '.'), h('p', {}, h('b', {}, 'Warm-ups: '), g.warmups.map(label).join('; '), '.'), h('p', {}, h('b', {}, 'Class activity: '), g.offline))),
      h('p', { class: 'small soft' }, 'The grade levels are suggestions, not an official sequence. In grade 8, minor patterns use la as the home note. If your class sings minor from do, tell students before they start.')));
  }
  return { GRADES, workout, map, guide, workoutsPassed, points, tasks };
})();
