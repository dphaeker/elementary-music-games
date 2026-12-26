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
      return h('div', { class: 'stack' }, h('p', {}, ERAS[level].text), player.el, workButtons(player, works), h('p', {}, `Play each one before you begin. You will repair broken recordings and ${level === 5 ? 'put the parts of a symphony in order' : 'land music in the right period'}.`), Workshop.notes(ERAS[level].bank));
    }
    if (level === 1) {
      const player = workPlayer();
      player.load(work('nacht'));
      return h('div', { class: 'stack' }, h('p', {}, 'Play the famous works by these three composers and watch the notes go by. Then each work comes down by parachute, and you land it with its composer.'), player.el,
        h('div', { class: 'cards people' }, Object.entries(PEOPLE).map(([id, p]) => h('div', { class: 'card' }, h('div', { html: portrait(id) }),
          h('div', { class: 'stack tight' }, h('h3', {}, p.name), h('p', { class: 'soft small' }, p.years), h('p', { class: 'small' }, p.facts), workButtons(player, WORKS.filter(w => w.composer === id)))))));
    }
    if (level === 2) return h('div', { class: 'stack' },
      h('div', { class: 'figure', html: svg(720, 130, `<path d="M10 60h700" stroke="#14264a" stroke-width="4"/>${[['Baroque', 10, 225, '#a8dced', '1600'], ['Classical', 240, 235, '#ffc929', '1750'], ['Romantic', 480, 230, '#f3b7a9', '1820']].map(([n, x, w, c, y]) => `<rect x="${x}" y="24" width="${w}" height="54" rx="6" fill="${c}" stroke="#14264a" stroke-width="2.500"/><text x="${x + w / 2}" y="60" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="24" fill="#14264a">${n}</text><text x="${x}" y="108" font-family="Atkinson,sans-serif" font-weight="700" font-size="20" fill="#14264a">about ${y}</text>`).join('')}`, 'Timeline: Baroque from about 1600, Classical from about 1750, Romantic from about 1820') }),
      h('p', {}, 'The Classical period lasted from about 1750 to 1820. Composers wrote clear, balanced tunes. The new piano could play soft and loud, and the orchestra grew, with strings as its biggest family.'),
      h('p', {}, 'They wrote symphonies for orchestra and string quartets for 2 violins, a viola and a cello. An opera tells a story with singing.'),
      h('p', {}, 'You will put the periods in order, land clues in the right one and bring players on stage.'));
    const player = workPlayer();
    player.load(work('fifth'));
    return h('div', { class: 'stack' }, h('p', {}, 'Turn your sound on. These recordings will break into pieces, and you will put them back in order. Try the works before you begin.'), player.el, workButtons(player, WORKS.filter(w => w.era === 'classical')),
      h('p', {}, 'Listen for clues: How fast is it? Is it one instrument or many? Is the tune smooth or jumpy? In Haydn’s Farewell Symphony the players even stop one by one.'));
  }
  const workButtons = (player, works) => h('div', { class: 'works' }, works.map(w => h('button', { onclick: () => { player.load(w); player.start(); } }, w.title)));

  const questions = level => makeRounds(level).map(item => {
    const player = item.tune ? workPlayer() : null;
    if (player) player.load(work(item.tune), { mystery: true });
    return { ...factQuestion(item), tool: player && player.el };
  });

  // ---- Played missions: sort music by ear, repair recordings and build the timeline ----
  // The notes of a work that start between two beats, as a phrase that begins at 0.
  function clip(w, from, to) { const beat = 60 / w.bpm; return w.notes.filter(n => n[1] >= from - 0.01 && n[1] < to - 0.01).map(([n, at, length, part]) => [n, (at - from) * beat, Math.max(0.09, length * beat * 0.95), part === 0 ? 0.26 : 0.1]); }
  const endOf = w => Math.max(...w.notes.map(n => n[1] + n[2]));
  const taste = (w, seconds = 5) => clip(w, 0, Math.min(endOf(w), seconds * w.bpm / 60));
  const byline = w => w.by || PEOPLE[w.composer].name, about = w => `${w.title}, ${w.by === 'Traditional' ? 'a traditional song' : `by ${byline(w)}`}.`;
  const shorter = beats => [8, 6, 4, 3, 2].find(n => n * 4 <= beats) || 2;
  // Cuts the opening into four pieces with different notes and mixes them up.
  function repairTask(w, skill = 'listening') {
    const span = Math.min(shorter(endOf(w)), Math.max(2, Math.round(4 * w.bpm / 60))), cut = [0, 1, 2, 3].map(i => clip(w, i * span, (i + 1) * span)), sound = p => p.map(n => [n[0], n[1].toFixed(2)]).join();
    const same = cut.map(p => cut.findIndex(x => sound(x) === sound(p))), whole = clip(w, 0, span * 4);
    return { skill, prompt: `Repair the recording: ${w.title}`, hear: whole, hearText: 'Hear the real one', hint: 'Find the piece that starts the music. Then find the one that follows it.', explain: `This is ${about(w)} ${w.detail.replace(/ \(melody\)$/, '')}.`,
      board: { type: 'tiles', breath: 0, answer: [0, 1, 2, 3], tiles: shuffle([0, 1, 2, 3]).map((i, k) => ({ id: i, twin: same[i], label: `Piece ${'ABCD'[k]}`, color: '#fff', html: strip(cut[i], span * 60 / w.bpm), phrase: cut[i] })) } };
  }
  // A small picture of the notes in a piece.
  function strip(phrase, seconds) {
    const all = phrase.flatMap(([n, at, l]) => [].concat(n).map(m => [m, at, l])), low = Math.min(...all.map(n => n[0])), high = Math.max(...all.map(n => n[0])), step = Math.min(7, 50 / (high - low + 1));
    return svg(120, 64, all.map(([m, at, l]) => `<rect x="${(4 + at / seconds * 112).toFixed(1)}" y="${(57 - (m - low) * step - step).toFixed(1)}" width="${Math.max(3, Math.min(l, seconds - at) / seconds * 112 - 1).toFixed(1)}" height="${Math.max(3, step - 0.5).toFixed(1)}" rx="1.500" fill="#1d74b8"/>`).join(''), 'Notes in this piece');
  }
  const sortTask = (prompt, pads, items, skill = 'listening', worth = 3) => ({ skill, worth, prompt, explain: '', board: { type: 'drop', seconds: 8, pads: pads.map(([id, label]) => ({ id, label })), items } });
  const PERIODS = { baroque: ['Baroque', '1600 to 1750'], classical: ['Classical', '1750 to 1820'], romantic: ['Romantic', '1820 to 1900'], american: ['Ragtime, blues and jazz', 'around 1900'], modern: ['Modern', 'about 1890 to today'] };
  const eraItem = (w, skill, named = true) => ({ to: w.era, skill: skill || 'listening', label: named ? `${w.title}` : 'Listen', phrase: taste(w), explain: `${about(w)} ${PERIODS[w.era][0]}, ${PERIODS[w.era][1]}.` });
  const CLUES = { // short clues for the landing game
    baroque: ['Bach', 'Vivaldi', 'Harpsichord', 'Fugue'], classical: ['Haydn', 'Mozart', 'Clear, balanced tunes'], romantic: ['Tchaikovsky', 'Grieg', 'Music that tells a story', 'Huge orchestra'], american: ['Scott Joplin', 'Improvised solos', 'Blue notes', 'Swing'], modern: ['Satie', 'Film scores', 'Minimalism', 'Holst'],
  };
  const clueItem = (era, label, skill) => ({ to: era, label, skill: skill || 'period', explain: `${label} ${label === 'Harpsichord' ? 'was everywhere in the' : 'goes with the'} ${PERIODS[era][0]} ${era === 'american' ? 'styles' : 'period'}, ${PERIODS[era][1]}.` });
  const YEARS = { canon: 1680, minuet: 1725, spring: 1720, emperor: 1797, surprise: 1791, nacht: 1787, turca: 1783, queen: 1791.5, fifth: 1808, elise: 1810, joy: 1824, mountain: 1875, swan: 1876, largo: 1893, entertainer: 1902, gymno: 1888, jupiter: 1916 };
  function timelineTask(ids, skill) {
    const list = [...ids].sort((a, b) => YEARS[a] - YEARS[b]);
    return { skill, prompt: 'Put the works on the timeline, oldest first', hint: 'Baroque comes first, then Classical, Romantic and Modern. Press Hear for clues.', explain: `${list.map(id => `${work(id).title} (${id === 'canon' || id === 'spring' || id === 'minuet' ? 'about ' : ''}${Math.floor(YEARS[id])})`).join(', ')}.`,
      board: { type: 'tiles', answer: list, captions: list.map((_, i) => i === 0 ? 'Oldest' : i === list.length - 1 ? 'Newest' : ''), tiles: shuffle(list).map(id => ({ id, label: work(id).title, phrase: taste(work(id)) })) } };
  }
  const eraTiles = (list, skill = 'period') => ({ skill, prompt: 'Put the periods in order, oldest first', hint: 'Bach is Baroque. Mozart is Classical. Tchaikovsky is Romantic.', explain: list.map(e => `${PERIODS[e][0]}, ${PERIODS[e][1]}`).join('. ') + '.', board: { type: 'tiles', answer: list, tiles: shuffle(list).map(id => ({ id, label: PERIODS[id][0], phrase: taste(WORKS.find(w => w.era === id)) })) } });
  const crewOf = (prompt, answer, others, hint, explain) => ({ skill: 'instruments', prompt, hint, explain, tip: 'Tap players to bring them on stage.', board: { type: 'crew', answer, pool: shuffle([...Object.keys(answer), ...others]).map(id => ({ id, label: id[0].toUpperCase() + id.slice(1) })) } });
  const classics = () => WORKS.filter(w => w.era === 'classical'), repairs = (n, list = classics(), skill) => shuffle(list).slice(0, n).map(w => repairTask(w, skill));
  const composerItems = (named) => shuffle(classics()).map(w => ({ to: w.composer, skill: named ? w.composer : 'listening', label: named ? w.title : 'Listen', phrase: taste(w), explain: `${about(w)} ${w.detail.replace(/ \(melody\)$/, '')}.` }));
  const threePads = Object.entries(PEOPLE).map(([id, p]) => [id, p.name.split(' ').pop()]);
  const eraMission = (era, others, skill) => () => {
    const mine = WORKS.filter(w => w.era === era), away = shuffle(WORKS.filter(w => others.includes(w.era))).slice(0, 3);
    return [sortTask('Land each one in its period', [...others, era].sort((a, b) => Object.keys(PERIODS).indexOf(a) - Object.keys(PERIODS).indexOf(b)).map(e => [e, PERIODS[e][0]]), shuffle([...mine.map(w => eraItem(w, skill)), ...away.map(w => eraItem(w)), ...CLUES[era].map(c => clueItem(era, c, skill)), ...others.flatMap(e => shuffle(CLUES[e]).slice(0, 2).map(c => clueItem(e, c)))])), ...repairs(3, mine, skill)];
  };
  const TASKS = {
    1: () => [sortTask('Who wrote it? Land each work with its composer', threePads, composerItems(true)), ...repairs(3)],
    2: () => [eraTiles(['baroque', 'classical', 'romantic']), sortTask('Land each one in its period', ['baroque', 'classical', 'romantic'].map(e => [e, PERIODS[e][0]]), shuffle(['baroque', 'classical', 'romantic'].flatMap(e => shuffle([...CLUES[e].slice(0, 3).map(c => clueItem(e, c)), eraItem(WORKS.find(w => w.era === e), 'period')])))),
      crewOf('Bring on a string quartet: four players', { violin: 2, viola: 1, cello: 1 }, ['flute', 'trumpet', 'piano', 'harp'], 'One instrument comes twice, and it plays the highest part.', 'Haydn helped shape the string quartet: 2 violins, a viola and a cello.'), crewOf('Bring on what an opera needs: singers, orchestra and conductor', { singers: 1, orchestra: 1, conductor: 1 }, ['jazz band', 'electric guitar', 'drum machine'], 'An opera tells a story with singing. Who sings, who plays and who leads?', 'Mozart wrote The Magic Flute for singers and an orchestra.'), timelineTask(['spring', 'nacht', 'fifth', 'swan'], 'period')],
    3: () => [...repairs(4), sortTask('No titles this time. Who wrote it?', threePads, composerItems(false).slice(0, 6), 'listening', 2)],
    4: eraMission('baroque', ['classical'], 'baroque'),
    5: () => [...repairs(2, classics(), 'big-forms'), ...FORMS.map(formTask), timelineTask(['surprise', 'fifth', 'joy', 'largo'], 'big-forms')],
    6: eraMission('romantic', ['baroque', 'classical'], 'romantic'),
    7: eraMission('american', ['classical', 'romantic'], 'american'),
    8: () => [eraTiles(['baroque', 'classical', 'romantic', 'modern'], 'modern'), sortTask('Travel through time. Land each work in its period', Object.entries(PERIODS).map(([e, [n]]) => [e, n.replace(', blues and jazz', ' and jazz')]), shuffle(Object.keys(PERIODS).flatMap(e => shuffle(WORKS.filter(w => w.era === e)).slice(0, 2).map(w => eraItem(w, 'modern'))))), timelineTask(['canon', 'turca', 'swan', 'jupiter'], 'modern'), timelineTask(['spring', 'elise', 'largo', 'entertainer'], 'modern'), ...repairs(2, WORKS.filter(w => w.era === 'modern'), 'modern')],
  };
  // The parts of the big forms, in the order you hear them.
  const FORMS = [
    ['Put the parts of a sonata movement in order', ['Exposition', 'Development', 'Recapitulation'], 'First the tunes are shown, then they travel and change, then they come home.', 'big-forms'],
    ['Put the movements of a Classical symphony in order', ['Fast opening', 'Slow movement', 'Dance movement', 'Lively finale'], 'It opens with energy, then rests, then dances, then races to the end.', 'big-forms'],
  ];
  const formTask = ([prompt, answer, hint, skill]) => ({ skill, prompt, hint, explain: `${answer.join(', ')}. ${hint}`, board: { type: 'tiles', answer, tiles: shuffle(answer).map(id => ({ id, label: id })) } });
  const tasks = level => ERAS[level] ? Workshop.withFacts(TASKS[level](), ERAS[level].bank) : TASKS[level]();
  const start = (level, mission) => Workshop.run(tasks(level), mission);
  const NAMES = { haydn: H, mozart: M, beethoven: B, period: 'The Classical period', instruments: 'Instruments and forms', listening: 'Listening', baroque: 'The Baroque period', 'big-forms': 'Symphonies and other forms', romantic: 'The Romantic period', american: 'Ragtime, blues and jazz', modern: 'Modern music' };
  return { id: 'composers', title: 'Classical Time Capsule', blurb: 'Repair broken recordings and land famous works in their time.', levels: LEVELS, brief, questions, tasks, start, makeRounds, BANK, ERAS,
    skillName: key => NAMES[key] || null,
    art: () => { const inner = id => portrait(id).replace('<svg ', '<svg width="96" height="111" '); return svg(360, 150, `<rect width="360" height="150" fill="#d5331f"/><path d="M0 118q90-26 180 0t180 0v32H0z" fill="#fffdf7"/><g transform="translate(18 20)">${inner('haydn')}</g><g transform="translate(132 12)">${inner('mozart')}</g><g transform="translate(246 20)">${inner('beethoven')}</g>`); } };
})();
