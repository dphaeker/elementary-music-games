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
  // ---- Levels 4 to 8: other times and styles, one for each grade ----
  const ERAS = {
    4: { title: 'Baroque sounds', era: 'baroque', text: 'The Baroque period lasted from about 1600 to 1750, just before the Classical period. The music is busy and decorated, with a steady beat and a strong bass line. The harpsichord was everywhere.',
      bank: [
        fact('baroque', 'About when was the Baroque period?', ['1600 to 1750', '1750 to 1820', '1820 to 1900', '1950 to 2000'], 'It came just before the Classical period.'), fact('baroque', 'Which keyboard instrument was common in Baroque music?', ['Harpsichord', 'Synthesizer', 'Accordion', 'Electric piano'], 'A harpsichord plucks its strings, so it cannot get louder with a harder touch.'),
        fact('baroque', 'What does Baroque music often have?', ['Many trills and decorations', 'Drum machines', 'No beat at all', 'Only one note'], 'Baroque means decorated and dramatic.'), fact('baroque', 'What is a concerto?', ['A piece that features a soloist with an orchestra', 'A song with no instruments', 'A kind of drum', 'A dance for two'], 'Vivaldi wrote hundreds of them.'),
        fact('baroque', 'What does Vivaldi’s The Four Seasons describe?', ['Spring, summer, autumn and winter', 'Four planets', 'Four animals', 'Four cities'], 'Each concerto paints a season in sound.', { tune: 'spring' }), fact('baroque', 'In a canon, what does each part do?', ['Plays the same tune, starting later', 'Plays a different song', 'Stays silent', 'Plays only drums'], 'A round such as "Frère Jacques" is a canon too.', { tune: 'canon' }),
        fact('baroque', 'What is a fugue?', ['A piece where one tune is passed from part to part', 'A very slow song', 'A piece for one drum', 'The end of an opera'], 'Bach was famous for his fugues.'), fact('baroque', 'What is a minuet?', ['A dance with 3 beats in a measure', 'A march with 2 beats', 'A song for soldiers', 'A loud ending'], 'People danced minuets at court.', { tune: 'minuet' }),
        fact('listening', 'Listen. Which season does this music describe?', ['Spring', 'Winter', 'Autumn', 'Summer'], 'This opens Spring, by Vivaldi.', { tune: 'spring' }), fact('listening', 'Listen to the lowest part. What does it do?', ['Repeats a steady pattern of long notes', 'Plays very fast notes', 'Stays silent', 'Plays the main tune'], 'A repeated bass pattern is called a ground bass.', { tune: 'canon' }),
        fact('listening', 'Listen. How many beats are in each group?', ['3', '2', '4', '5'], 'It is a minuet, so count 1, 2, 3.', { tune: 'minuet' }), fact('listening', 'Listen. Which piece is this?', ['Canon in D', 'Spring', 'Turkish March', 'Ode to Joy'], 'This is Pachelbel’s Canon.', { tune: 'canon' }),
      ] },
    5: { title: 'Inside a symphony', era: 'classical', text: 'A Classical symphony often has four movements: a fast one, a slow one, a dance and a lively finish. A concerto features a soloist. A sonata is for one or two players.',
      bank: [
        fact('big-forms', 'How many movements do many Classical symphonies have?', ['4', '1', '10', '20'], 'Fast, slow, dance, fast.'), fact('big-forms', 'What is the second movement of a symphony usually like?', ['Slow', 'Very fast', 'Silent', 'Only drums'], 'It gives a rest after the fast opening.', { tune: 'surprise' }),
        fact('big-forms', 'What is a sonata?', ['A piece for one or two instruments', 'A piece for a whole choir', 'A kind of flute', 'A dance step'], 'Mozart and Beethoven wrote many for piano.', { tune: 'turca' }), fact('big-forms', 'How is a concerto different from a symphony?', ['It features a soloist', 'It has no orchestra', 'It is always sung', 'It has no melody'], 'The soloist and the orchestra take turns.'),
        fact('big-forms', 'What is a short, repeated musical idea called?', ['A motif', 'A movement', 'A measure', 'A minuet'], 'Four notes are enough for Beethoven.', { tune: 'fifth' }), fact('big-forms', 'What do the first and last movements of a symphony often have in common?', ['They are fast', 'They are silent', 'They are for one violin', 'They have words'], 'The lively finish balances the opening.'),
        fact('big-forms', 'What is chamber music?', ['Music for a small group', 'Music for a stadium', 'Music for robots', 'Music with no players'], 'A string quartet is chamber music.', { tune: 'emperor' }), fact('big-forms', 'What is a theme and variations?', ['A tune that returns with changes', 'Two songs at once', 'A piece with no tune', 'A list of songs'], 'Haydn’s slow movements often work this way.', { tune: 'surprise' }),
        fact('listening', 'Listen. What makes this opening so easy to remember?', ['A short rhythm that repeats', 'It has no rhythm', 'It is sung', 'It never repeats'], 'Short, short, short, long.', { tune: 'fifth' }), fact('listening', 'Listen. How does this melody move?', ['Mostly by step', 'Only by big leaps', 'It never moves', 'Backward and forward by octaves'], 'That makes it easy to sing.', { tune: 'joy' }),
        fact('listening', 'Listen. Which group is playing?', ['A string quartet', 'A marching band', 'A choir', 'A solo piano'], 'Two violins, a viola and a cello.', { tune: 'emperor' }), fact('listening', 'Listen to the opening. What do the players do?', ['Play the same tune together', 'Play different songs', 'Clap', 'Sing'], 'Playing the same tune together is called unison.', { tune: 'nacht' }),
      ] },
    6: { title: 'Romantic stories', era: 'romantic', text: 'The Romantic period lasted from about 1820 to 1900. Orchestras grew, melodies got longer, and music told stories and painted pictures.',
      bank: [
        fact('romantic', 'About when was the Romantic period?', ['1820 to 1900', '1600 to 1750', '1450 to 1600', '1950 to 2000'], 'It followed the Classical period.'), fact('romantic', 'What does "Romantic" mean in music history?', ['Full of strong feeling and imagination', 'Only about love', 'Very short', 'Played without feeling'], 'Composers wrote about nature, legends, homelands and dreams.'),
        fact('romantic', 'What is program music?', ['Music that tells a story or paints a picture', 'Music made by a computer', 'Music with no title', 'Music for a TV show only'], 'The listener often gets a story to imagine.', { tune: 'mountain' }), fact('romantic', 'How did the orchestra change in the Romantic period?', ['It got bigger', 'It got smaller', 'It lost its strings', 'It disappeared'], 'More brass, woodwinds and percussion joined.'),
        fact('romantic', 'What is a ballet?', ['A story told through dance and music', 'A story told only with words', 'A piece for one drum', 'A kind of trumpet'], 'Swan Lake is one of the most famous.', { tune: 'swan' }), fact('romantic', 'What did nationalist composers put in their music?', ['Folk tunes and dances of their homelands', 'Only songs from Italy', 'No melodies', 'Computer sounds'], 'Grieg used the sounds of Norway.'),
        fact('romantic', 'What is a tone poem?', ['An orchestra piece based on a story or scene', 'A poem read aloud', 'A list of notes', 'A song for bells'], 'It is a kind of program music in one movement.'), fact('romantic', 'Which word describes a slow, expressive stretch of the time?', ['Rubato', 'Staccato', 'Forte', 'Unison'], 'Romantic pianists used rubato often.'),
        fact('listening', 'Listen. How does this music get more exciting in the full piece?', ['It gets faster and louder', 'It gets slower and softer', 'It stops', 'The singer joins'], 'It starts on tiptoe and ends in a wild chase.', { tune: 'mountain' }), fact('listening', 'Listen. Is this melody major or minor?', ['Minor', 'Major', 'Both at once', 'Neither'], 'The minor sound makes it sad and mysterious.', { tune: 'swan' }),
        fact('listening', 'Listen. Which word fits this melody best?', ['Calm', 'Angry', 'Silly', 'Frantic'], 'The English horn plays it slowly over soft strings.', { tune: 'largo' }), fact('listening', 'Listen. Which piece is this?', ['In the Hall of the Mountain King', 'Swan Lake', 'Spring', 'For Elise'], 'It sneaks along low notes.', { tune: 'mountain' }),
      ] },
    7: { title: 'Ragtime, blues and jazz', era: 'american', text: 'Around 1900, Black musicians in the United States created ragtime, blues and jazz. These styles use syncopation, call and response, blue notes and improvisation, and they shaped most popular music today.',
      bank: [
        fact('american', 'What is ragtime known for?', ['Syncopated melodies over a steady bass', 'No rhythm', 'Only slow songs', 'Choirs without instruments'], 'The left hand keeps the beat while the right hand plays between beats.', { tune: 'entertainer' }), fact('american', 'What does it mean to improvise?', ['Make up music as you play', 'Read every note from a page', 'Play very softly', 'Tune your instrument'], 'Jazz players improvise solos.'),
        fact('american', 'How many measures are in the most common blues pattern?', ['12', '3', '7', '100'], 'It is called the 12-bar blues.', { tune: 'blues' }), fact('american', 'Which chords make a basic blues?', ['I, IV and V', 'Only I', 'ii and iii', 'No chords'], 'The same three chords support thousands of songs.', { tune: 'blues' }),
        fact('american', 'What are blue notes?', ['Notes bent or lowered for expression', 'Notes written in blue ink', 'The lowest notes on a piano', 'Notes that are not played'], 'The lowered 3rd and 7th are common ones.'), fact('american', 'What is call and response?', ['One part leads and another answers', 'Everyone sings the same note', 'A phone signal', 'Two songs at once'], 'It came to American music from African traditions.'),
        fact('american', 'Which city is often called the birthplace of jazz?', ['New Orleans', 'Paris', 'Denver', 'Tokyo'], 'Many musical cultures met there.', { tune: 'saints' }), fact('american', 'What does it mean to swing?', ['Play uneven, long and short eighth notes', 'Play every note the same', 'Play without a beat', 'Play backward'], 'Long, short, long, short gives jazz its bounce.'),
        fact('american', 'What is scat singing?', ['Improvising with made-up syllables', 'Humming very low', 'Singing opera', 'Whispering words'], 'Singers use sounds such as "doo-bah" like an instrument.'), fact('listening', 'Listen. Which style is this?', ['Ragtime', 'Opera', 'A minuet', 'A string quartet'], 'You can hear the syncopation in The Entertainer.', { tune: 'entertainer' }),
        fact('listening', 'Listen. Which song form is this?', ['12-bar blues', 'Rondo', 'Fugue', 'Canon'], 'Follow the chords: I, IV, I, V, IV, I.', { tune: 'blues' }), fact('listening', 'Listen. Which song is this?', ['When the Saints Go Marching In', 'The Entertainer', 'Swan Lake', 'Canon in D'], 'Jazz bands love to play it.', { tune: 'saints' }),
      ] },
    8: { title: 'Modern ideas and the timeline', era: 'modern', text: 'After 1900, composers tried new scales, rhythms and sounds. Some painted hazy moods, some wrote for movies, and some used only a few repeating notes. Put it all together on a timeline of music history.',
      bank: [
        fact('modern', 'Which order is correct?', ['Baroque, Classical, Romantic, Modern', 'Classical, Baroque, Modern, Romantic', 'Modern, Romantic, Classical, Baroque', 'Romantic, Baroque, Classical, Modern'], 'About 1600, 1750, 1820 and 1900.'), fact('modern', 'What is minimalism?', ['Music built from short patterns that slowly change', 'Music with no sound', 'Very old church music', 'Music for tiny instruments'], 'It became popular in the 1960s and 1970s.'),
        fact('modern', 'What does Impressionist music do?', ['Paints moods with soft colors of sound', 'Marches with a strong beat', 'Uses only drums', 'Tells jokes'], 'It shares ideas with Impressionist painting.'), fact('modern', 'What is dissonance?', ['A clash of notes that sounds tense', 'A very quiet note', 'A repeated section', 'A song with two verses'], 'Modern composers use it freely for color and drama.'),
        fact('modern', 'What does a film composer do?', ['Writes music that supports the story', 'Holds the camera', 'Sells the tickets', 'Writes only the script'], 'The score tells you how to feel about a scene.'), fact('modern', 'What is a leitmotif?', ['A short tune linked to a character or idea', 'The last note of a song', 'A kind of guitar', 'A very long rest'], 'Opera composers used them, and film composers still do.'),
        fact('modern', 'What does polyrhythm mean?', ['Two or more different rhythms at once', 'No rhythm at all', 'One very slow rhythm', 'A rhythm for one hand'], 'It is central to many West African traditions.'), fact('modern', 'What is a sample in recorded music?', ['A piece of a recording used in a new song', 'A free ticket', 'A practice room', 'The first page of a score'], 'Hip-hop producers made sampling an art.'),
        fact('listening', 'Listen. Which period does this come from?', ['Baroque', 'Modern', 'Romantic', 'Ragtime'], 'Hear the steady beat and running violin notes. It is Spring, by Vivaldi.', { tune: 'spring' }), fact('listening', 'Listen. Which word fits this piece best?', ['Dreamy', 'Furious', 'Marching', 'Comic'], 'The soft chords rock slowly under a floating melody.', { tune: 'gymno' }),
        fact('listening', 'Listen. This tune is from a suite about what?', ['The planets', 'The ocean', 'Four seasons', 'A train trip'], 'It is the broad tune in the middle of Jupiter, by Holst.', { tune: 'jupiter' }), fact('listening', 'Listen. Which period does this come from?', ['Classical', 'Modern', 'Ragtime', 'Baroque'], 'This is Mozart, with clear and balanced phrases.', { tune: 'nacht' }),
        fact('listening', 'Listen. Which period does this come from?', ['Romantic', 'Baroque', 'Classical', 'Ragtime'], 'Swan Lake was written in the 1870s.', { tune: 'swan' }),
      ] },
  };
  const LEVELS = [{ title: 'Composers and works' }, { title: 'The Classical period' }, { title: 'Listen and discover' }, ...Object.values(ERAS).map(e => ({ title: e.title }))]; // level 4 is grade 4, and so on
  const ROUNDS = 10, TUNES = 5; // at most this many listening questions in a mission

  function makeRounds(level) {
    const bank = BANK[level - 1] || ERAS[level].bank, tunes = shuffle(bank.filter(x => x.skill === 'listening')).slice(0, TUNES);
    return shuffle([...tunes, ...shuffle(bank.filter(x => x.skill !== 'listening')).slice(0, ROUNDS - tunes.length)]);
  }
  function brief(level) {
    if (ERAS[level]) {
      const player = workPlayer(), works = level === 8 ? ['jupiter', 'gymno', 'swan', 'nacht', 'spring', 'entertainer'].map(work) : WORKS.filter(w => w.era === ERAS[level].era);
      player.load(works[0]);
      return h('div', { class: 'stack' }, h('p', {}, ERAS[level].text), player.el, workButtons(player, works), h('p', {}, 'Play each one before you begin. Next you will answer 10 questions, and some of them ask you to listen.'));
    }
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
    return h('div', { class: 'stack' }, h('p', {}, 'Turn your sound on. Try these famous works before you begin.'), player.el, workButtons(player, WORKS.filter(w => w.era === 'classical')),
      h('p', {}, 'Listen for clues: How fast is it? Is it one instrument or many? Is the tune smooth or jumpy? In Haydn’s Farewell Symphony the players even stop one by one.'));
  }
  const workButtons = (player, works) => h('div', { class: 'works' }, works.map(w => h('button', { onclick: () => { player.load(w); player.start(); } }, w.title)));

  const questions = level => makeRounds(level).map(item => {
    const player = item.tune ? workPlayer() : null;
    if (player) player.load(work(item.tune), { mystery: true });
    return { ...factQuestion(item), tool: player && player.el };
  });
  const start = (level, mission) => runQuiz(questions(level), mission);
  const NAMES = { haydn: H, mozart: M, beethoven: B, period: 'The Classical period', instruments: 'Instruments and forms', listening: 'Listening', baroque: 'The Baroque period', 'big-forms': 'Symphonies and other forms', romantic: 'The Romantic period', american: 'Ragtime, blues and jazz', modern: 'Modern music' };
  return { id: 'composers', title: 'Classical Time Capsule', blurb: 'Hear famous works and learn when and how they were made.', levels: LEVELS, brief, questions, start, makeRounds, BANK, ERAS,
    skillName: key => NAMES[key] || null,
    art: () => { const inner = id => portrait(id).replace('<svg ', '<svg width="96" height="111" '); return svg(360, 150, `<rect width="360" height="150" fill="#d5331f"/><path d="M0 118q90-26 180 0t180 0v32H0z" fill="#fffdf7"/><g transform="translate(18 20)">${inner('haydn')}</g><g transform="translate(132 12)">${inner('mozart')}</g><g transform="translate(246 20)">${inner('beethoven')}</g>`); } };
})();
