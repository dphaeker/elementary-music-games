// One course for each grade from 3 to 8: nine units of lessons, missions and a unit check, then a final.
// "standards" lists the National Core Arts Standards (2014, General Music) each unit connects to.
const Course = (() => {
  const PASS = 700, FINAL = 10; // the final comes after nine units
  // First choice is the right answer; choices are shuffled when shown.
  const q = (prompt, choices, explain) => ({ prompt, choices, explain });
  const GRADE_3 = [
    { title: 'Feel the Beat', weeks: '1 to 4', idea: 'Music has a steady beat, and some beats are stronger than others.',
      can: ['I can hear beats in groups of 2, 3 and 4.', 'I can play quarter, half and whole notes in time.'],
      words: [['Beat', 'the steady pulse of the music'], ['Rhythm', 'the pattern of long and short sounds'], ['Measure', 'one group of beats']],
      missions: [['beats', 1], ['rhythm', 1]], extra: [['jam', 1]], sources: [['beats', 1, 4], ['rhythm', 1, 3]],
      concepts: [q('What do we call the steady pulse in music?', ['The beat', 'The melody', 'The lyrics', 'The stage'], 'You can tap your foot to the beat.'), q('Which beat in a group is usually the strongest?', ['The first', 'The last', 'All of them', 'None of them'], 'The strong beat starts each group.'), q('What is rhythm?', ['A pattern of long and short sounds', 'How high a note is', 'How loud the music is', 'The name of a song'], 'Rhythm is made of long and short sounds and silences.')],
      offline: 'March, sway and clap to songs in groups of 2, 3 and 4. Stamp only the strong beats.', standards: 'MU:Pr4.2.3b, MU:Re7.2.3a' },
    { title: 'Rhythm Builders', weeks: '5 to 8', idea: 'Notes and rests add up to fill every measure.',
      can: ['I can read eighth notes and rests.', 'I can use a time signature to fill a measure.'],
      words: [['Eighth note', 'half a beat, so two make one beat'], ['Rest', 'a silence that you count'], ['Time signature', 'tells how many beats are in a measure']],
      missions: [['rhythm', 2], ['beats', 2], ['beats', 3]], extra: [['launcher', 1], ['defense', 1], ['jam', 9]], sources: [['rhythm', 2, 2], ['beats', 2, 3], ['beats', 3, 3]],
      concepts: [q('How many eighth notes fit in one beat?', ['2', '1', '4', '8'], 'Say "ti-ti" for two eighth notes in one beat.'), q('What do you do on a rest?', ['Stay quiet and keep counting', 'Play louder', 'Stop counting', 'Start over'], 'The beat keeps going, even in silence.')],
      offline: 'Write 4-beat patterns on cards. Clap them, then trade cards with a partner.', standards: 'MU:Pr4.2.3b, MU:Pr5.1.3b' },
    { title: 'Notes on the Staff', weeks: '9 to 12', idea: 'Where a note sits on the staff tells you its name.',
      can: ['I can name notes on the treble staff.', 'I can play back a short tune.'],
      words: [['Staff', 'the five lines that hold the notes'], ['Treble clef', 'the curly sign for higher notes'], ['Pitch', 'how high or low a note is']],
      missions: [['notes', 1], ['notes', 2], ['echo', 1]], extra: [['launcher', 2], ['defense', 2], ['notes', 3]], sources: [['notes', 1, 3], ['notes', 2, 5]],
      concepts: [q('How many lines does a staff have?', ['5', '3', '4', '8'], 'Five lines, with four spaces between them.'), q('Which word do the treble spaces spell, from the bottom?', ['FACE', 'CAFE', 'BEAD', 'EGGS'], 'F, A, C, E.'), q('Which letters name the notes in music?', ['A to G', 'A to Z', 'A to E', 'M to T'], 'After G we start again at A.')],
      offline: 'Make a floor staff with tape. Call out a note name and have students stand on it.', standards: 'MU:Pr4.2.3b, MU:Pr6.1.3a' },
    { title: 'Melodies on the Move', weeks: '13 to 16', idea: 'A melody can climb, fall, turn around or stay the same.',
      can: ['I can hear if music goes up or down.', 'I can match a tune to its shape.'],
      words: [['Melody', 'the tune, the part you can sing'], ['Step', 'a move to the next note'], ['Leap', 'a jump over some notes']],
      missions: [['ears', 1], ['ears', 2], ['echo', 2]], extra: [['jam', 2], ['echo', 3]], sources: [['ears', 1, 4], ['ears', 2, 4]],
      concepts: [q('What is a melody?', ['The tune you can sing', 'The strongest beat', 'A kind of drum', 'The end of a song'], 'The melody is the part you remember and hum.'), q('What do we call a move from one note to the very next note?', ['A step', 'A leap', 'A rest', 'A beat'], 'A bigger jump is called a leap.')],
      offline: 'Trace the shape of a song in the air with one hand while you sing it.', standards: 'MU:Pr4.2.3a, MU:Re7.2.3a' },
    { title: 'Music with Feeling', weeks: '17 to 20', idea: 'Loudness, speed and touch change how music feels.',
      can: ['I can read signs for loud, soft, fast and slow.', 'I can explain how those signs change the mood.'],
      words: [['Dynamics', 'how loud or soft the music is'], ['Tempo', 'how fast or slow the beat is'], ['Expression', 'playing with feeling']],
      missions: [['signals', 1], ['signals', 3], ['signals', 2]], extra: [['launcher', 3]], sources: [['signals', 1, 3], ['signals', 3, 3], ['signals', 2, 2]],
      concepts: [q('What does tempo mean?', ['The speed of the beat', 'How loud music is', 'The name of a note', 'A kind of clef'], 'Largo is a slow tempo. Presto is a very fast one.'), q('What does dynamics mean?', ['How loud or soft music is', 'How fast music is', 'How many players there are', 'How long a song is'], 'Piano and forte are dynamics.'), q('Which would fit a quiet lullaby best?', ['Soft and slow', 'Loud and fast', 'Loud and bouncy', 'Very fast'], 'A lullaby helps someone fall asleep.')],
      offline: 'Sing one song three ways: soft and slow, loud and fast, then growing louder. Talk about how each one feels.', standards: 'MU:Pr4.3.3a, MU:Re8.1.3a' },
    { title: 'Meet the Orchestra', weeks: '21 to 24', idea: 'Instruments belong to families that make sound the same way.',
      can: ['I can sort instruments into four families.', 'I can explain how an instrument makes its sound.'],
      words: [['Orchestra', 'a large group with four instrument families'], ['Conductor', 'the leader of the orchestra'], ['Reed', 'a thin strip that shakes when you blow']],
      missions: [['instruments', 1], ['instruments', 2], ['instruments', 3]], sources: [['instruments', 1, 3], ['instruments', 2, 3], ['instruments', 3, 2]],
      concepts: [q('Who leads the orchestra?', ['The conductor', 'The drummer', 'The composer', 'The singer'], 'The conductor shows the beat and the feeling with their hands.'), q('How many families are in the orchestra?', ['4', '2', '6', '10'], 'Strings, woodwinds, brass and percussion.')],
      offline: 'Build instruments from boxes, rubber bands, straws and cans. Sort them into families by how they make sound.', standards: 'MU:Re7.2.3a, MU:Cn11.0.3a' },
    { title: 'Musical Shapes', weeks: '25 to 28', idea: 'Music is built from sections that repeat and change.',
      can: ['I can hear when a section comes back.', 'I can name AB, ABA and rondo form.'],
      words: [['Form', 'the order of the sections'], ['Refrain', 'the part of a song that comes back'], ['Rondo', 'a form where A keeps coming back']],
      missions: [['form', 1], ['form', 2], ['form', 3]], extra: [['jam', 10]], sources: [['form', 1, 2], ['form', 2, 3], ['form', 3, 3]],
      concepts: [q('What does form mean in music?', ['The order of the sections', 'How loud it is', 'The size of a drum', 'The speed'], 'We name the sections with letters.'), q('Which form is a rondo?', ['A B A C A', 'A B', 'A A', 'A B C D'], 'A keeps coming back between new sections.'), q('What do we call the part of a song that keeps coming back?', ['The refrain', 'The solo', 'The rest', 'The clef'], 'The refrain usually keeps the same words and tune.')],
      offline: 'Make up a different movement for each section of a song. Change movements when the section changes.', standards: 'MU:Pr4.2.3a, MU:Re7.2.3a' },
    { title: 'Classical Time Travel', weeks: '29 to 32', idea: 'Music from the Classical period still sounds fresh today.',
      can: ['I can tell major from minor.', 'I can recognize famous works by Haydn, Mozart and Beethoven.'],
      words: [['Major', 'often sounds bright'], ['Minor', 'often sounds darker'], ['Symphony', 'a long piece for orchestra']],
      missions: [['ears', 3], ['composers', 1], ['composers', 2], ['composers', 3]], extra: [['jam', 3], ['jam', 23], ['jam', 24], ['jam', 25]], sources: [['ears', 3, 2], ['composers', 1, 3], ['composers', 2, 3], ['composers', 3, 2]], concepts: [],
      offline: 'Listen to a full movement together. Draw what you hear, then share which musical detail gave you the idea.', standards: 'MU:Re7.2.3a, MU:Re9.1.3a, MU:Cn11.0.3a' },
    { title: 'Compose and Perform', weeks: '33 to 36', idea: 'You can make your own music and share it.',
      can: ['I can write a song with a beginning, middle and end.', 'I can perform and listen with respect.'],
      words: [['Compose', 'to make up new music'], ['Perform', 'to share music with others'], ['Audience', 'the people who listen']],
      missions: [['compose', 1], ['compose', 2], ['compose', 3], ['rhythm', 3]], extra: [['defense', 3], ['jam', 11]], sources: [['rhythm', 3, 2]],
      concepts: [q('What does a composer do?', ['Makes up new music', 'Sells tickets', 'Fixes pianos', 'Turns the lights on'], 'You are a composer when you write a song.'), q('What should you do while others perform?', ['Listen quietly', 'Talk to a friend', 'Walk around', 'Sing along loudly'], 'Quiet listening shows respect.'), q('When is the best time to clap at a concert?', ['When the piece is over', 'During the quiet part', 'Before it starts to play', 'All the way through'], 'Watch the conductor or players to know when the piece is over.'), q('Your song sounds unfinished. What could you try?', ['End on the home note', 'Stop in the middle', 'Erase the beat', 'Take out all the notes'], 'In our songs the home note is C.'), q('Which song is in ABA form?', ['The first part comes back at the end', 'Every part is new', 'One part plays forever', 'There is no melody'], 'ABA is like bread around a sandwich.'), q('Why do composers change their songs?', ['To make them better', 'To make them longer every time', 'Because rules say so', 'To hide mistakes'], 'Trying, listening and changing is how good songs are made.'), q('What does a good performer do before a concert?', ['Practice', 'Skip warm-ups', 'Forget the words', 'Change the date'], 'Practice builds skill and confidence.'), q('What makes a musical answer sound finished?', ['Ending on the home note', 'Ending on a rest', 'Getting faster', 'Using only one note'], 'The home note feels like landing.')],
      offline: 'Hold a class concert. Each student plays or sings a song they wrote and says what feeling they wanted it to have.', standards: 'MU:Cr1.1.3b, MU:Cr2.1.3a, MU:Cr2.1.3b, MU:Cr3.1.3a, MU:Cr3.2.3a, MU:Pr6.1.3b' },
  ];
  const game = id => GAMES.find(g => g.id === id);
  const best = (id, level) => me.best[`${id}-${level}`] || 0;
  const CHECK_ID = grade => grade === 3 ? 'check' : `check${grade}`;

  function build(grade, UNITS) {
    const CHECK = CHECK_ID(grade);
    const passed = n => best(CHECK, n) >= PASS;
    const unitsPassed = scores => UNITS.filter((_, i) => (scores[`${CHECK}-${i + 1}`] || 0) >= PASS).length;

    function unitQuestions(n) {
      const unit = UNITS[n - 1];
      const fromGames = unit.sources.flatMap(([id, level, count]) => {
        // a mix of different skills first, so a check does not ask the same thing twice in a row
        const list = game(id).questions(level), seen = new Set(), fresh = [], more = [];
        for (const item of list) { const key = item.prompt + item.explain; (seen.has(key) ? more : fresh).push(item); seen.add(key); }
        return fresh.concat(more).slice(0, count);
      });
      const concepts = shuffle(unit.concepts).slice(0, 10 - fromGames.length).map(c => {
        const order = shuffle(c.choices.map((_, i) => i));
        return { skill: grade === 3 ? `unit-${n}` : `g${grade}-unit-${n}`, prompt: c.prompt, choices: order.map(i => ({ text: c.choices[i] })), answer: order.indexOf(0), explain: c.explain };
      });
      return shuffle([...fromGames, ...concepts]);
    }
    const questions = level => level < FINAL ? unitQuestions(level) : shuffle(UNITS.flatMap((_, i) => unitQuestions(i + 1).slice(0, 2)));

    // Checks are scored and reported like any other mission.
    const check = {
      id: CHECK, title: `Grade ${grade} Unit Checks`, hidden: true, levels: [...UNITS.map(u => ({ title: u.title })), { title: 'Course final' }], questions,
      brief: level => h('div', { class: 'stack' }, h('p', {}, level < FINAL ? `Show what you learned in Unit ${level}. There are 10 questions.` : 'The final has 18 questions, two from every unit.'), h('p', {}, 'Score 700 points or more to pass. You can try again as many times as you like, and your best score counts.')),
      start: (level, mission) => runQuiz(questions(level), mission),
      verdict: (points, level) => points >= PASS ? (level === FINAL ? `You passed the grade ${grade} course final!` : `You passed Unit ${level}!`) : `You need ${PASS} points to pass. Practice the unit and try again.`,
      skillName: key => { const m = (grade === 3 ? /^unit-(\d)$/ : new RegExp(`^g${grade}-unit-(\\d)$`)).exec(key); return m && UNITS[m[1] - 1] ? `Ideas from ${UNITS[m[1] - 1].title}` : null; },
    };

    // The first thing in a unit that still needs work: a mission without a star, then the check.
    function nextIn(n) {
      if (n === FINAL) return passed(FINAL) ? null : [CHECK, FINAL];
      return UNITS[n - 1].missions.find(([id, level]) => best(id, level) < 600) || (passed(n) ? null : [CHECK, n]);
    }
    const currentUnit = () => { for (let n = 1; n <= FINAL; n++) if (!passed(n)) return n; return null; };
    const label = ([id, level]) => id === CHECK ? (level === FINAL ? 'Course final' : 'Unit check') : `${game(id).title}: ${game(id).levels[level - 1].title}`;
    // Where a mission leads back to, and what comes after it.
    const trail = n => ({ open: () => unitPage(n), next: () => nextIn(n), label, back: n === FINAL ? 'Back to the course' : `Back to Unit ${n}`, all: 'Course map' });
    const go = ([id, level], n) => briefing(game(id), level, trail(n));

    function map() {
      const now = currentUnit(), done = unitsPassed(me.best);
      const step = now && nextIn(now);
      return h('div', {},
        h('section', { class: 'panel nextup' }, h('div', {}, h('h2', {}, now ? (now === FINAL ? 'Ready for the final!' : `Next: Grade ${grade}, Unit ${now}`) : `You finished the grade ${grade} course!`),
          h('p', {}, now ? `${label(step)}. You have passed ${done} of ${UNITS.length} unit checks.` : `You passed all ${UNITS.length} units and the final. Go back to any unit to raise your score.`)),
          step && h('button', { class: 'go', onclick: () => go(step, now) }, 'Keep going')),
        h('ol', { class: 'units' }, UNITS.map((u, i) => {
          const n = i + 1, stepsDone = u.missions.filter(([id, l]) => best(id, l) >= 600).length;
          return h('li', {}, h('button', { class: `unit${n === now ? ' now' : ''}${passed(n) ? ' done' : ''}`, onclick: () => unitPage(n) }, h('span', { class: 'num' }, String(n)), h('span', {}, h('b', {}, u.title), h('span', { class: 'small' }, passed(n) ? 'Passed' : `${stepsDone} of ${u.missions.length} missions`)), stars(best(CHECK, n))));
        }), h('li', {}, h('button', { class: `unit${now === FINAL ? ' now' : ''}${passed(FINAL) ? ' done' : ''}`, onclick: () => go([CHECK, FINAL], FINAL) }, h('span', { class: 'num', html: svg(40, 40, `<g transform="translate(20 27) scale(.16)">${ROCKET}</g>`) }), h('span', {}, h('b', {}, 'Course final'), h('span', { class: 'small' }, passed(FINAL) ? 'Passed' : 'After all nine units')), stars(best(CHECK, FINAL))))));
    }

    function unitPage(n) {
      if (n === FINAL) return home();
      const u = UNITS[n - 1], next = nextIn(n);
      const step = ([id, level], tag) => h('button', { class: next && next[0] === id && next[1] === level ? 'go' : '', onclick: () => go([id, level], n) }, h('span', {}, label([id, level]), tag && h('span', { class: 'small soft' }, ` ${tag}`)), stars(best(id, level)));
      show(h('section', { class: 'panel stack game' }, h('h2', {}, `Grade ${grade}, Unit ${n}: ${u.title}`), h('p', { class: 'big-idea' }, u.idea),
        h('div', { class: 'detail', style: 'margin:0' }, h('div', { class: 'stack tight' }, h('h3', {}, 'You will learn'), u.can.map(t => h('p', {}, t))), h('div', { class: 'stack tight' }, h('h3', {}, 'Words to know'), u.words.map(([w, d]) => h('p', {}, h('b', {}, w), `: ${d}`)))),
        h('h3', {}, 'Your missions'), h('div', { class: 'levels' }, u.missions.map(m => step(m)), (u.extra || []).map(m => step(m, '(extra challenge)')), step([CHECK, n])),
        h('div', { class: 'row' }, h('button', { onclick: home }, 'Back to the course'))));
    }

    // For teachers: what to teach, when, and what to do away from the screen.
    function guide(back) {
      show(h('section', { class: 'panel stack' }, h('div', { class: 'row spread noprint' }, h('button', { onclick: back }, 'Back to scores'), self === top && h('button', { onclick: () => print() }, 'Print this guide')),
        h('h2', {}, `Grade ${grade} course guide`), h('p', {}, 'Nine units of about four weeks each fill a 36-week school year. Students can open any unit at any time, so you can change the order. Each unit ends with a 10-question check, and 700 points is a pass.'),
        h('p', {}, 'Singing, moving, playing real instruments and performing together cannot be scored by a game. Use the class activity in each unit for those.'),
        UNITS.map((u, i) => h('div', { class: 'guide' }, h('h3', {}, `Unit ${i + 1}: ${u.title}`), h('p', { class: 'soft' }, `Weeks ${u.weeks}. ${u.idea}`),
          h('p', {}, h('b', {}, 'Goals: '), u.can.join(' ')), h('p', {}, h('b', {}, 'Missions: '), u.missions.concat(u.extra || []).map(label).join('; '), '.'), h('p', {}, h('b', {}, 'Class activity: '), u.offline), h('p', { class: 'small' }, h('b', {}, 'Connects to: '), u.standards))),
        h('p', { class: 'small soft' }, 'Standards are from the National Core Arts Standards for General Music, grade ' + grade + '. The matches are suggestions, so compare them with what your state and school require.')));
    }
    return { grade, UNITS, check, map, unitPage, guide, unitsPassed, unitQuestions };
  }
  const courses = Object.fromEntries(Object.entries({ 3: GRADE_3, ...HIGHER_UNITS }).map(([g, units]) => [g, build(Number(g), units)]));
  return { PASS, FINAL, GRADES: [3, 4, 5, 6, 7, 8], of: grade => courses[grade], checks: Object.values(courses).map(c => c.check) };
})();
