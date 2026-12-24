// Classical Time Capsule: the Classical period (about 1750 to 1820) and its composers.
const PEOPLE = {
  haydn: { name: 'Joseph Haydn', years: '1732 to 1809', coat: '#2f5f8a', skin: '#f0c9a4', hair: '#f4f1ea', curls: true,
    facts: 'Born in Austria. He wrote more than 100 symphonies and is often called the Father of the Symphony. He loved musical jokes.' },
  mozart: { name: 'Wolfgang Amadeus Mozart', years: '1756 to 1791', coat: '#d5331f', skin: '#f4d2b2', hair: '#e8e2d6', curls: true,
    facts: 'Born in Salzburg, Austria. He was writing music by age 5 and wrote more than 600 pieces, including the opera The Magic Flute.' },
  beethoven: { name: 'Ludwig van Beethoven', years: '1770 to 1827', coat: '#33405f', skin: '#e9bd98', hair: '#75665c', wild: true,
    facts: 'Born in Bonn, Germany. He wrote nine symphonies and kept composing after he lost his hearing.' },
  bologne: { name: 'Joseph Bologne, Chevalier de Saint-Georges', years: '1745 to 1799', coat: '#1d74b8', skin: '#8a5a3b', hair: '#f4f1ea', curls: true,
    facts: 'Born on the island of Guadeloupe. In Paris he was a star violinist, composer, conductor and champion sword fencer.' },
  martines: { name: 'Marianna Martines', years: '1744 to 1812', coat: '#7a4f9a', skin: '#f2cdb0', hair: '#d9cdbb', tall: true,
    facts: 'Born in Vienna, Austria. She was a composer, singer and keyboard player. As a child she had lessons from Haydn, who lived upstairs.' },
};
const ComposersGame = (() => {
  function portrait(id) {
    const p = PEOPLE[id];
    const hair = p.wild ? `<path d="M22 52C12 30 24 10 40 13c8-9 28-6 32 4 14 4 14 24 6 36l-8 6H30z" fill="${p.hair}"/>`
      : p.tall ? `<path d="M26 58C18 24 30 2 50 3s32 21 24 55z" fill="${p.hair}"/><circle cx="26" cy="60" r="7" fill="${p.hair}"/><circle cx="74" cy="60" r="7" fill="${p.hair}"/>`
      : `<path d="M27 50C22 22 34 11 50 11s28 11 23 39z" fill="${p.hair}"/><g fill="${p.hair}" stroke="#a9a294" stroke-width="1.500"><rect x="17" y="40" width="15" height="9" rx="4.500"/><rect x="68" y="40" width="15" height="9" rx="4.500"/><rect x="18" y="50" width="14" height="9" rx="4.500"/><rect x="68" y="50" width="14" height="9" rx="4.500"/></g>`;
    return svg(100, 116, `<rect width="100" height="116" rx="10" fill="#ffd98a"/>${hair}
      <path d="M8 116c2-26 16-34 32-36h20c16 2 30 10 32 36z" fill="${p.coat}"/><path d="M42 68h16v16H42z" fill="${p.skin}"/>
      <ellipse cx="50" cy="48" rx="19" ry="25" fill="${p.skin}"/>${p.wild ? `<path d="M31 40c4-16 32-18 38 0-8-8-14-6-20-10-4 6-12 4-18 10z" fill="${p.hair}"/>` : `<path d="M31 38c4-16 34-16 38 0-10-9-28-9-38 0z" fill="${p.hair}"/>`}
      <path d="M50 48l-4 10h6" fill="none" stroke="#00000055" stroke-width="2"/><path d="M43 65q7 5 14 0" fill="none" stroke="#8c3b2e" stroke-width="2.500" stroke-linecap="round"/>
      <circle cx="42" cy="47" r="2.500" fill="#14264a"/><circle cx="58" cy="47" r="2.500" fill="#14264a"/><path d="M37 41q5-3 9-1M54 40q5-2 9 1" fill="none" stroke="#5a4a40" stroke-width="2"/>
      <path d="M40 78l10 10 10-10 4 14-14 10-14-10z" fill="${p.wild ? '#d5331f' : '#fffdf7'}"/>`, `Cartoon of ${p.name}`);
  }

  const N = 0.5; // eighth note
  const TUNES = {
    fifth: { bpm: 108, notes: [[null, N], ['G4', N], ['G4', N], ['G4', N], ['Eb4', 2.5], [null, N], ['F4', N], ['F4', N], ['F4', N], ['D4', 3]] },
    joy: { bpm: 120, notes: [['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', N], ['D4', 2]] },
    nacht: { bpm: 126, notes: [['G4', 1], [null, N], ['D4', N], ['G4', 1], [null, N], ['D4', N], ['G4', N], ['D4', N], ['G4', N], ['B4', N], ['D5', 1], [null, 1], ['C5', 1], [null, N], ['A4', N], ['C5', 1], [null, N], ['A4', N], ['C5', N], ['A4', N], ['F#4', N], ['A4', N], ['D4', 1.5]] },
    surprise: { bpm: 92, notes: [...['C4', 'C4', 'E4', 'E4', 'G4', 'G4'].map(n => [n, N]), ['E4', 1], ...['F4', 'F4', 'D4', 'D4', 'B3', 'B3'].map(n => [n, N]), ['G3', 1], ...['C4', 'C4', 'E4', 'E4', 'G4', 'G4'].map(n => [n, N]), ['E4', 1], ...['C5', 'C5', 'F#4', 'F#4'].map(n => [n, N]), ['G4', N], [null, N], [['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5'], 1.5]] },
  };

  // The first choice is always the right one here; choices are shuffled when shown.
  const q = (skill, prompt, choices, explain, extra = {}) => ({ skill, prompt, choices, explain, ...extra });
  const H = 'Haydn', M = 'Mozart', B = 'Beethoven', S = 'Saint-Georges', T = 'Martines';
  const BANK = [
    [
      q('mozart', 'Who was already writing music at age 5?', [M, B, H, S], 'Mozart started very young and toured Europe as a child.'),
      q('beethoven', 'Who kept composing after losing his hearing?', [B, M, H, S], 'Beethoven could still imagine every sound in his head.'),
      q('haydn', 'Who is often called the Father of the Symphony?', [H, M, B, S], 'Haydn wrote more than 100 symphonies.'),
      q('bologne', 'Who was a star violinist and also a champion fencer?', [S, H, B, M], 'Joseph Bologne, Chevalier de Saint-Georges, was famous for both.'),
      q('martines', 'Who had lessons from Haydn as a child in Vienna?', [T, S, M, B], 'Haydn lived in the same building as Marianna Martines and taught her.'),
      q('mozart', 'Where was Mozart born?', ['Salzburg, Austria', 'Paris, France', 'London, England', 'Rome, Italy'], 'You can still visit the house in Salzburg.'),
      q('beethoven', 'Where was Beethoven born?', ['Bonn, Germany', 'Salzburg, Austria', 'Madrid, Spain', 'Paris, France'], 'Beethoven was born in Bonn and later moved to Vienna.'),
      q('beethoven', 'How many symphonies did Beethoven write?', ['9', '1', '41', '104'], 'He wrote nine. The last one includes the Ode to Joy.'),
      q('mozart', 'Which of these did Mozart write?', ['The Magic Flute', 'The Nutcracker', 'Moonlight Sonata', 'Peter and the Wolf'], 'The Magic Flute is an opera, a story told with singing.'),
      q('bologne', 'Where was Joseph Bologne born?', ['Guadeloupe', 'Germany', 'England', 'Austria'], 'Guadeloupe is an island in the Caribbean Sea.'),
      q('haydn', 'Whose portrait is this?', [H, B, T, S], 'This is Joseph Haydn, who lived from 1732 to 1809.', { who: 'haydn' }),
      q('beethoven', 'Whose portrait is this?', [B, H, M, T], 'Beethoven was known for his wild hair.', { who: 'beethoven' }),
    ],
    [
      q('period', 'About when was the Classical period?', ['1750 to 1820', '1500 to 1570', '1900 to 1970', '1000 to 1070'], 'It lasted about 70 years. The United States was founded during it, in 1776.'),
      q('period', 'Which period came just before the Classical period?', ['Baroque', 'Romantic', 'Modern', 'Jazz'], 'Bach and Vivaldi are famous Baroque composers.'),
      q('period', 'Which period came just after the Classical period?', ['Romantic', 'Baroque', 'Renaissance', 'Medieval'], 'Beethoven helped lead music from Classical into Romantic.'),
      q('period', 'What does a lot of Classical period music sound like?', ['Clear tunes with balanced parts', 'Electric guitars and drum kits', 'Only drums', 'Random notes with no tune'], 'Composers liked clear tunes that balance, like a question and an answer.'),
      q('instruments', 'Which new keyboard instrument became popular in the Classical period?', ['The piano', 'The synthesizer', 'The accordion', 'The keytar'], 'Unlike the harpsichord, a piano can play soft or loud depending on your touch.'),
      q('instruments', 'What is a symphony?', ['A long piece for orchestra', 'A song for one singer', 'A kind of violin', 'A dance costume'], 'Many Classical symphonies have four parts called movements.'),
      q('instruments', 'Which instruments make a string quartet?', ['2 violins, 1 viola, 1 cello', '4 flutes', '2 pianos, 2 drums', '1 harp, 3 trumpets'], 'Haydn helped make the string quartet popular.'),
      q('instruments', 'Which family was the biggest group in a Classical orchestra?', ['Strings', 'Brass', 'Percussion', 'Woodwinds'], 'Violins, violas, cellos and basses made up most of the orchestra.'),
      q('period', 'Which city was the busy music center where Haydn, Mozart and Beethoven all worked?', ['Vienna', 'New York', 'Tokyo', 'Madrid'], 'Vienna is the capital of Austria.'),
      q('instruments', 'What does "piano" mean on a page of music?', ['Play softly', 'Play loudly', 'Play fast', 'Stop'], 'Piano means soft and forte means loud. Both words are Italian.'),
      q('period', 'What do we call one big section of a symphony?', ['A movement', 'A chapter', 'An inning', 'A scene'], 'A symphony often has a fast movement, a slow one, a dance and a fast finish.'),
      q('period', 'Who often paid composers to write music in the Classical period?', ['Nobles and royal courts', 'Radio stations', 'Movie studios', 'Video game makers'], 'Haydn worked for the wealthy Esterházy family for many years.'),
    ],
    [
      q('listening', 'Listen. Who wrote this famous opening?', [B, H, M, T], 'Short, short, short, long! It opens Beethoven’s Symphony No. 5.', { tune: 'fifth' }),
      q('listening', 'Listen. Which tune is this?', ['Ode to Joy', 'The Surprise Symphony', 'A Little Night Music', 'The Magic Flute'], 'Ode to Joy comes from Beethoven’s Symphony No. 9.', { tune: 'joy' }),
      q('listening', 'Listen. Who wrote this night music?', [M, B, H, S], 'This is Eine kleine Nachtmusik, which means A Little Night Music, by Mozart.', { tune: 'nacht' }),
      q('listening', 'Listen to the end. Which piece has this loud joke?', ['Haydn’s Surprise Symphony', 'Beethoven’s Symphony No. 5', 'Mozart’s Magic Flute', 'Ode to Joy'], 'Haydn put a sudden loud chord in a quiet tune to surprise everyone.', { tune: 'surprise' }),
      q('mozart', 'Mozart’s music is in space! What carries it?', ['The Golden Record on Voyager', 'The Moon', 'A weather balloon', 'A V-2 rocket'], 'The two Voyager spacecraft launched in 1977 with records of Earth’s sounds.'),
      q('beethoven', 'What was the rhythm of the opening of Beethoven’s Fifth?', ['Short, short, short, long', 'Long, long, long, short', 'All long notes', 'All rests'], 'Those four notes may be the most famous in the world.', { tune: 'fifth' }),
      q('haydn', 'In Haydn’s Farewell Symphony, what do the players do at the end?', ['Leave one by one', 'Start dancing', 'Swap instruments', 'Fall asleep'], 'It was a polite hint to the prince that the players wanted to go home.'),
      q('beethoven', 'Who took lessons from Haydn in Vienna?', [B, 'Bach', 'Vivaldi', 'Tchaikovsky'], 'The young Beethoven studied with Haydn in the 1790s.'),
      q('period', 'Who was born first?', [H, M, B, T], 'Haydn was born in 1732, before all the others.'),
      q('period', 'Whose music helped start the Romantic period?', [B, H, 'Bach', T], 'Beethoven’s big, stormy feelings pointed the way to Romantic music.'),
      q('mozart', 'Mozart had a sister who was also a gifted musician. What was her nickname?', ['Nannerl', 'Elise', 'Clara', 'Fanny'], 'Maria Anna Mozart, called Nannerl, toured Europe with her brother.'),
    ],
  ];
  const LEVELS = [{ title: 'Meet the composers' }, { title: 'The Classical period' }, { title: 'Listen and discover' }];
  const ROUNDS = 10;

  function makeRounds(level) {
    const bank = BANK[level - 1], tunes = bank.filter(x => x.skill === 'listening');
    return shuffle([...tunes, ...shuffle(bank.filter(x => x.skill !== 'listening')).slice(0, ROUNDS - tunes.length)]);
  }
  function brief(level) {
    if (level === 1) return h('div', { class: 'stack' }, h('p', {}, 'Read about these five composers. Then see what you remember.'),
      h('div', { class: 'cards' }, Object.entries(PEOPLE).map(([id, p]) => h('div', { class: 'card' }, h('div', { html: portrait(id) }), h('div', {}, h('h3', {}, p.name), h('p', { class: 'soft small' }, p.years), h('p', { class: 'small' }, p.facts))))));
    if (level === 2) return h('div', { class: 'stack' },
      h('div', { class: 'figure', html: svg(720, 130, `<path d="M10 60h700" stroke="#14264a" stroke-width="4"/>${[['Baroque', 10, 225, '#a8dced', '1600'], ['Classical', 240, 235, '#ffc929', '1750'], ['Romantic', 480, 230, '#f3b7a9', '1820']].map(([n, x, w, c, y]) => `<rect x="${x}" y="24" width="${w}" height="54" rx="6" fill="${c}" stroke="#14264a" stroke-width="2.500"/><text x="${x + w / 2}" y="60" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="24" fill="#14264a">${n}</text><text x="${x}" y="108" font-family="Atkinson,sans-serif" font-weight="700" font-size="20" fill="#14264a">about ${y}</text>`).join('')}`, 'Timeline: Baroque from about 1600, Classical from about 1750, Romantic from about 1820') }),
      h('p', {}, 'The Classical period lasted from about 1750 to 1820. Composers wrote clear, balanced tunes. The new piano could play soft and loud, and the orchestra grew, with strings as its biggest family.'),
      h('p', {}, 'They wrote symphonies for orchestra and string quartets for 2 violins, a viola and a cello. Vienna, in Austria, was the busiest music city. Nobles often paid composers to write.'));
    return h('div', { class: 'stack' }, h('p', {}, 'Turn your sound on. Try these famous tunes before you begin.'),
      h('div', { class: 'row' }, [['fifth', 'Beethoven: Symphony No. 5'], ['joy', 'Beethoven: Ode to Joy'], ['nacht', 'Mozart: A Little Night Music'], ['surprise', 'Haydn: Surprise Symphony']].map(([id, label]) => h('button', { onclick: () => play(id) }, label))),
      h('p', {}, 'Haydn also wrote the Farewell Symphony, where the players leave one by one. In the 1790s he taught the young Beethoven. Mozart toured Europe with his sister Maria Anna, called Nannerl. In 1977 the Voyager spacecraft carried music by Mozart and Beethoven into space.'));
  }
  const play = id => { Sound.start(); Sound.stop(); Sound.tune(TUNES[id].notes, TUNES[id].bpm); };

  function start(level, { stage, progress, finish, onLeave }) {
    const rounds = makeRounds(level), skills = {};
    let earned = 0;
    onLeave(() => Sound.stop());
    const next = i => {
      Sound.stop();
      if (i === rounds.length) return finish({ earned, possible: rounds.length, skills });
      progress(i / rounds.length);
      const item = rounds[i], order = shuffle(item.choices.map((_, n) => n));
      askQuestion(stage, {
        prompt: item.prompt, explain: item.explain, choices: order.map(n => ({ text: item.choices[n] })), answer: order.indexOf(0),
        figure: item.who ? `<div style="width:120px;margin:auto">${portrait(item.who)}</div>` : null,
        tool: item.tune ? h('button', { onclick: () => play(item.tune) }, 'Play the tune') : null,
      }, right => {
        earned += right ? 1 : 0;
        const s = skills[item.skill] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++;
        next(i + 1);
      });
    };
    next(0);
  }
  const NAMES = { haydn: H, mozart: M, beethoven: B, bologne: S, martines: T, period: 'The Classical period', instruments: 'Instruments and forms', listening: 'Listening' };
  return { id: 'composers', title: 'Classical Time Capsule', blurb: 'Meet Mozart, Beethoven, Haydn and friends.', levels: LEVELS, brief, start, makeRounds, BANK, TUNES,
    skillName: key => NAMES[key] || null,
    art: () => { const inner = id => portrait(id).replace('<svg ', '<svg width="96" height="111" '); return svg(360, 150, `<rect width="360" height="150" fill="#d5331f"/><path d="M0 118q90-26 180 0t180 0v32H0z" fill="#fffdf7"/><g transform="translate(18 20)">${inner('haydn')}</g><g transform="translate(132 12)">${inner('mozart')}</g><g transform="translate(246 20)">${inner('beethoven')}</g>`); } };
})();
