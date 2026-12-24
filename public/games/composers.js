// Classical Time Capsule: the Classical period (about 1750 to 1820) and its composers.
const PEOPLE = {
  haydn: { name: 'Joseph Haydn', years: '1732 to 1809', coat: '#2f5f8a', skin: '#f0c9a4', hair: '#f4f1ea', curls: true,
    facts: 'He wrote more than 100 symphonies and helped shape the string quartet. He liked musical jokes, such as a sudden loud chord in a quiet tune.' },
  mozart: { name: 'Wolfgang Amadeus Mozart', years: '1756 to 1791', coat: '#d5331f', skin: '#f4d2b2', hair: '#e8e2d6', curls: true,
    facts: 'He wrote more than 600 pieces: operas, symphonies, concertos and piano music. His tunes are clear, balanced and easy to sing.' },
  beethoven: { name: 'Ludwig van Beethoven', years: '1770 to 1827', coat: '#33405f', skin: '#e9bd98', hair: '#75665c', wild: true,
    facts: 'He wrote nine symphonies and 32 piano sonatas. He could build a whole movement from a tiny idea, like four notes.' },
};
const ComposersGame = (() => {
  function portrait(id) {
    const p = PEOPLE[id];
    const hair = p.wild ? `<path d="M22 52C12 30 24 10 40 13c8-9 28-6 32 4 14 4 14 24 6 36l-8 6H30z" fill="${p.hair}"/>`
      : `<path d="M27 50C22 22 34 11 50 11s28 11 23 39z" fill="${p.hair}"/><g fill="${p.hair}" stroke="#a9a294" stroke-width="1.500"><rect x="17" y="40" width="15" height="9" rx="4.500"/><rect x="68" y="40" width="15" height="9" rx="4.500"/><rect x="18" y="50" width="14" height="9" rx="4.500"/><rect x="68" y="50" width="14" height="9" rx="4.500"/></g>`;
    return svg(100, 116, `<rect width="100" height="116" rx="10" fill="#ffd98a"/>${hair}
      <path d="M8 116c2-26 16-34 32-36h20c16 2 30 10 32 36z" fill="${p.coat}"/><path d="M42 68h16v16H42z" fill="${p.skin}"/>
      <ellipse cx="50" cy="48" rx="19" ry="25" fill="${p.skin}"/>${p.wild ? `<path d="M31 40c4-16 32-18 38 0-8-8-14-6-20-10-4 6-12 4-18 10z" fill="${p.hair}"/>` : `<path d="M31 38c4-16 34-16 38 0-10-9-28-9-38 0z" fill="${p.hair}"/>`}
      <path d="M50 48l-4 10h6" fill="none" stroke="#00000055" stroke-width="2"/><path d="M43 65q7 5 14 0" fill="none" stroke="#8c3b2e" stroke-width="2.500" stroke-linecap="round"/>
      <circle cx="42" cy="47" r="2.500" fill="#14264a"/><circle cx="58" cy="47" r="2.500" fill="#14264a"/><path d="M37 41q5-3 9-1M54 40q5-2 9 1" fill="none" stroke="#5a4a40" stroke-width="2"/>
      <path d="M40 78l10 10 10-10 4 14-14 10-14-10z" fill="${p.wild ? '#d5331f' : '#fffdf7'}"/>`, `Cartoon of ${p.name}`);
  }

  const work = id => WORKS.find(w => w.id === id);

  // The first choice is always the right one here; choices are shuffled when shown.
  const q = (skill, prompt, choices, explain, extra = {}) => ({ skill, prompt, choices, explain, ...extra });
  const H = 'Haydn', M = 'Mozart', B = 'Beethoven';
  const BANK = [
    [
      q('haydn', 'Who wrote more than 100 symphonies?', [H, M, B], 'Haydn wrote so many that he is often called the Father of the Symphony.'),
      q('haydn', 'Who hid a loud chord in a quiet tune?', [H, M, B], 'That is the Surprise Symphony, by Haydn.', { tune: 'surprise' }),
      q('haydn', 'Who wrote the Emperor Quartet?', [H, B, M], 'Haydn wrote it for two violins, a viola and a cello.', { tune: 'emperor' }),
      q('mozart', 'Who wrote the opera The Magic Flute?', [M, B, H], 'Mozart wrote it. An opera is a story told with singing.'),
      q('mozart', 'Who wrote the Turkish March?', [M, H, B], 'It is the last part of a piano sonata by Mozart.', { tune: 'turca' }),
      q('mozart', 'Who wrote A Little Night Music?', [M, B, H], 'In German, Mozart called it Eine kleine Nachtmusik.', { tune: 'nacht' }),
      q('mozart', 'What kind of piece is The Magic Flute?', ['An opera', 'A symphony', 'A string quartet', 'A piano sonata'], 'Singers act out the story while an orchestra plays.'),
      q('beethoven', 'Who wrote a symphony that opens with short, short, short, long?', [B, M, H], 'Those four notes open Beethoven’s Symphony No. 5.', { tune: 'fifth' }),
      q('beethoven', 'Who wrote For Elise?', [B, H, M], 'For Elise is a short piano piece by Beethoven.', { tune: 'elise' }),
      q('beethoven', 'Who wrote the Ode to Joy tune?', [B, M, H], 'It comes near the end of Beethoven’s Symphony No. 9.', { tune: 'joy' }),
      q('beethoven', 'How many symphonies did Beethoven write?', ['9', '1', '41', '104'], 'He wrote nine. The last one includes the Ode to Joy.'),
      q('haydn', 'Which group of players did Haydn help make popular?', ['The string quartet', 'The marching band', 'The jazz trio', 'The steel band'], 'A string quartet has two violins, a viola and a cello.'),
    ],
    [
      q('period', 'About when was the Classical period?', ['1750 to 1820', '1500 to 1570', '1900 to 1970', '1000 to 1070'], 'It lasted about 70 years.'),
      q('period', 'Which style of music came just before the Classical period?', ['Baroque', 'Romantic', 'Modern', 'Jazz'], 'Bach and Vivaldi are famous Baroque composers.'),
      q('period', 'Which style of music came just after the Classical period?', ['Romantic', 'Baroque', 'Renaissance', 'Medieval'], 'Romantic music is often bigger and stormier.'),
      q('period', 'What does a lot of Classical period music sound like?', ['Clear tunes with balanced parts', 'Electric guitars and drum kits', 'Only drums', 'Random notes with no tune'], 'Composers liked clear tunes that balance, like a question and an answer.'),
      q('instruments', 'Which new keyboard instrument became popular in the Classical period?', ['The piano', 'The synthesizer', 'The accordion', 'The keytar'], 'Unlike the harpsichord, a piano can play soft or loud depending on your touch.'),
      q('instruments', 'What is a symphony?', ['A long piece for orchestra', 'A song for one singer', 'A kind of violin', 'A piece for one drum'], 'Many Classical symphonies have four parts called movements.'),
      q('instruments', 'Which instruments make a string quartet?', ['2 violins, 1 viola, 1 cello', '4 flutes', '2 pianos, 2 drums', '1 harp, 3 trumpets'], 'Quartet means a group of four.', { tune: 'emperor' }),
      q('instruments', 'Which family was the biggest group in a Classical orchestra?', ['Strings', 'Brass', 'Percussion', 'Woodwinds'], 'Violins, violas, cellos and basses made up most of the orchestra.'),
      q('instruments', 'What does "piano" mean on a page of music?', ['Play softly', 'Play loudly', 'Play fast', 'Stop'], 'Piano is an Italian word for soft.'),
      q('instruments', 'What does "forte" mean on a page of music?', ['Play loudly', 'Play softly', 'Play slowly', 'Repeat'], 'Forte is an Italian word for loud or strong.'),
      q('instruments', 'What do we call one big section of a symphony?', ['A movement', 'A chapter', 'An inning', 'A scene'], 'A symphony often has a fast movement, a slow one, a dance and a fast finish.'),
      q('instruments', 'What is an opera?', ['A story told with singing', 'A piece for solo piano', 'A kind of drum', 'A very short song'], 'The singers perform with an orchestra.', { tune: 'queen' }),
    ],
    [
      q('listening', 'Listen. Who wrote this famous opening?', [B, H, M], 'Short, short, short, long! It opens Beethoven’s Symphony No. 5.', { tune: 'fifth' }),
      q('listening', 'Listen. Which tune is this?', ['Ode to Joy', 'The Surprise Symphony', 'A Little Night Music', 'Turkish March'], 'Ode to Joy comes from Beethoven’s Symphony No. 9.', { tune: 'joy' }),
      q('listening', 'Listen. Who wrote this night music?', [M, B, H], 'This is Eine kleine Nachtmusik, which means A Little Night Music, by Mozart.', { tune: 'nacht' }),
      q('listening', 'Listen to the end. Which piece has this loud joke?', ['The Surprise Symphony', 'Symphony No. 5', 'Queen of the Night', 'Ode to Joy'], 'Haydn put a sudden loud chord in a quiet tune.', { tune: 'surprise' }),
      q('listening', 'Listen. Who wrote this march?', [M, B, H], 'It is called the Turkish March, or Rondo alla Turca, by Mozart.', { tune: 'turca' }),
      q('listening', 'Listen. Which famous piano piece is this?', ['For Elise', 'Turkish March', 'Ode to Joy', 'The Surprise Symphony'], 'Beethoven wrote For Elise for piano.', { tune: 'elise' }),
      q('listening', 'Listen to the very high singing part. Who wrote it?', [M, H, B], 'The Queen of the Night sings this in Mozart’s opera The Magic Flute.', { tune: 'queen' }),
      q('listening', 'Listen to four string players. Who wrote this tune?', [H, B, M], 'It is from Haydn’s Emperor Quartet.', { tune: 'emperor' }),
      q('beethoven', 'Which rhythm opens Beethoven’s Symphony No. 5?', ['Short, short, short, long', 'Long, long, long, short', 'All long notes', 'All rests'], 'Beethoven uses that rhythm again and again through the movement.', { tune: 'fifth' }),
      q('beethoven', 'What did Beethoven add to the orchestra in Symphony No. 9?', ['Singers', 'Electric guitars', 'Bagpipes', 'A steel band'], 'Solo singers and a choir sing the Ode to Joy.', { tune: 'joy' }),
      q('haydn', 'How many people play the Emperor Quartet?', ['4', '1', '10', '100'], 'Two violins, a viola and a cello make four.', { tune: 'emperor' }),
      q('haydn', 'What happens to the music at the end of Haydn’s Farewell Symphony?', ['Players stop one by one', 'It gets louder and louder', 'Everyone sings', 'Drums play alone'], 'The sound gets thinner until only two violins are left.'),
      q('mozart', 'Which instrument plays Mozart’s Turkish March?', ['Piano', 'Trumpet', 'Flute', 'Drum'], 'It is the last movement of his Piano Sonata No. 11.', { tune: 'turca' }),
      q('mozart', 'What kind of voice sings the Queen of the Night?', ['A very high voice', 'A very low voice', 'A whisper', 'A whole choir'], 'The part goes up to a high F, one of the highest notes in opera.', { tune: 'queen' }),
      q('period', 'Whose stormy music helped start the Romantic period?', [B, H, M], 'Beethoven’s later music is longer, louder and full of big feelings.'),
    ],
  ];
  const LEVELS = [{ title: 'Composers and works' }, { title: 'The Classical period' }, { title: 'Listen and discover' }];
  const ROUNDS = 10, TUNES = 5; // at most this many listening questions in a mission

  function makeRounds(level) {
    const bank = BANK[level - 1], tunes = shuffle(bank.filter(x => x.skill === 'listening')).slice(0, TUNES);
    return shuffle([...tunes, ...shuffle(bank.filter(x => x.skill !== 'listening')).slice(0, ROUNDS - tunes.length)]);
  }
  function brief(level) {
    if (level === 1) {
      const player = workPlayer();
      player.load(work('nacht'));
      return h('div', { class: 'stack' }, h('p', {}, 'Play the famous works by these three composers. Watch the notes go by, then see what you remember.'), player.el,
        h('div', { class: 'cards people' }, Object.entries(PEOPLE).map(([id, p]) => h('div', { class: 'card' }, h('div', { html: portrait(id) }),
          h('div', { class: 'stack tight' }, h('h3', {}, p.name), h('p', { class: 'soft small' }, p.years), h('p', { class: 'small' }, p.facts), workButtons(player, WORKS.filter(w => w.composer === id)))))));
    }
    if (level === 2) return h('div', { class: 'stack' },
      h('div', { class: 'figure', html: svg(720, 130, `<path d="M10 60h700" stroke="#14264a" stroke-width="4"/>${[['Baroque', 10, 225, '#a8dced', '1600'], ['Classical', 240, 235, '#ffc929', '1750'], ['Romantic', 480, 230, '#f3b7a9', '1820']].map(([n, x, w, c, y]) => `<rect x="${x}" y="24" width="${w}" height="54" rx="6" fill="${c}" stroke="#14264a" stroke-width="2.500"/><text x="${x + w / 2}" y="60" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="24" fill="#14264a">${n}</text><text x="${x}" y="108" font-family="Atkinson,sans-serif" font-weight="700" font-size="20" fill="#14264a">about ${y}</text>`).join('')}`, 'Timeline: Baroque from about 1600, Classical from about 1750, Romantic from about 1820') }),
      h('p', {}, 'The Classical period lasted from about 1750 to 1820. Composers wrote clear, balanced tunes. The new piano could play soft and loud, and the orchestra grew, with strings as its biggest family.'),
      h('p', {}, 'They wrote symphonies for orchestra and string quartets for 2 violins, a viola and a cello. An opera tells a story with singing.'));
    const player = workPlayer();
    player.load(work('fifth'));
    return h('div', { class: 'stack' }, h('p', {}, 'Turn your sound on. Try these famous works before you begin.'), player.el, workButtons(player, WORKS),
      h('p', {}, 'Listen for clues: How fast is it? Is it one instrument or many? Is the tune smooth or jumpy? In Haydn’s Farewell Symphony the players even stop one by one.'));
  }
  const workButtons = (player, works) => h('div', { class: 'works' }, works.map(w => h('button', { onclick: () => { player.load(w); player.start(); } }, w.title)));

  function start(level, { stage, progress, finish, onLeave }) {
    const rounds = makeRounds(level), skills = {};
    let earned = 0;
    onLeave(() => Sound.stop());
    const next = i => {
      Sound.stop();
      if (i === rounds.length) return finish({ earned, possible: rounds.length, skills });
      progress(i / rounds.length);
      const player = rounds[i].tune ? workPlayer() : null;
      if (player) player.load(work(rounds[i].tune), { mystery: true });
      const item = rounds[i], order = shuffle(item.choices.map((_, n) => n));
      askQuestion(stage, {
        prompt: item.prompt, explain: item.explain, choices: order.map(n => ({ text: item.choices[n] })), answer: order.indexOf(0),
        tool: player && player.el,
      }, right => {
        earned += right ? 1 : 0;
        const s = skills[item.skill] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++;
        next(i + 1);
      });
    };
    next(0);
  }
  const NAMES = { haydn: H, mozart: M, beethoven: B, period: 'The Classical period', instruments: 'Instruments and forms', listening: 'Listening' };
  return { id: 'composers', title: 'Classical Time Capsule', blurb: 'Hear famous works by Mozart, Beethoven and Haydn.', levels: LEVELS, brief, start, makeRounds, BANK,
    skillName: key => NAMES[key] || null,
    art: () => { const inner = id => portrait(id).replace('<svg ', '<svg width="96" height="111" '); return svg(360, 150, `<rect width="360" height="150" fill="#d5331f"/><path d="M0 118q90-26 180 0t180 0v32H0z" fill="#fffdf7"/><g transform="translate(18 20)">${inner('haydn')}</g><g transform="translate(132 12)">${inner('mozart')}</g><g transform="translate(246 20)">${inner('beethoven')}</g>`); } };
})();
