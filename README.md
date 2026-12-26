# White Sands Music Range

Music courses and ear training for grades 3 to 8, set among the dunes, rockets and radar dishes of White Sands, New Mexico.

## The courses

There is one course for each grade from 3 to 8. Each has nine units of about four weeks, then a final. Every unit has a short lesson, missions, and a 10-question check. A score of 700 out of 1,000 passes.

A teacher picks the class grade when making a class and can change it later. Students start in that grade and can open any other.

### Grade 3

| Unit | Weeks | Missions |
| --- | --- | --- |
| 1. Feel the Beat | 1 to 4 | Strong beats; quarter, half and whole notes |
| 2. Rhythm Builders | 5 to 8 | Eighth notes and rests; time signatures; filling a measure |
| 3. Notes on the Staff | 9 to 12 | Middle C to G; the treble staff; echoing tunes |
| 4. Melodies on the Move | 13 to 16 | Higher and lower; tune shapes; longer echoes |
| 5. Music with Feeling | 17 to 20 | Loud and soft; tempo; note signs |
| 6. Meet the Orchestra | 21 to 24 | Four families; how they make sound; high and low |
| 7. Musical Shapes | 25 to 28 | Same or different; AB and ABA; rondo, verse and refrain |
| 8. Classical Time Travel | 29 to 32 | Major and minor; Haydn, Mozart and Beethoven |
| 9. Compose and Perform | 33 to 36 | Three songs of your own; a harder rhythm challenge |

### Grades 4 to 8

Every grade follows the same nine topics and goes deeper each year. The lessons are in `public/course-units.js`.

| Topic | Grade 4 | Grade 5 | Grade 6 | Grade 7 | Grade 8 |
| --- | --- | --- | --- | --- | --- |
| 1. Beat and meter | 5/4, rests | Sixteenth note math | 6/8 | Simple and compound | Odd meters, cut time |
| 2. Rhythm | Sixteenths | Eighths with sixteenths | Dotted quarters | Syncopation | Triplets, dotted eighths |
| 3. Reading | Both staffs | Ledger lines | Sharps and flats | Major keys | Minor keys |
| 4. Melody | Longer tunes | Tunes with leaps | Key of G | A minor | Blues scale |
| 5. Expression | More speed words | Style and touch | Road map signs | Shades of loud and soft | Rubato, pizzicato and more |
| 6. Instruments | Keyboards, guitars | Ensembles | Around the world | Science of sound | Voices and the studio |
| 7. Harmony | Major and minor chords | Home and away | I, IV, V | Augmented chords, vi | Sevenths, modes, cadences |
| 8. Form and history | Longer forms, Baroque | Song maps, the symphony | Variations, Romantic | Textures, ragtime, blues, jazz | Development, a music timeline |
| 9. Composing | A motif | AABA song | Steps and leaps | A song in minor | Melody over chords |

The grade levels are suggestions, not an official sequence. Units are never locked, so a teacher can change the order. The teacher page has a printable guide for each grade with goals, a class activity for each unit, and suggested links to the National Core Arts Standards. Games cannot score singing, moving or playing real instruments, so the class activities cover those.

## Ear training, grades 3 to 8

Seven listening games, each with one level per grade, then a mixed workout for each grade (700 passes). Students answer by playing or building: notes on pads, tunes on a staff, rhythms with note blocks. Grade 3 is a gentle start, and the table shows where each game goes from there.

| Game | Grade 4 | Grade 5 | Grade 6 | Grade 7 | Grade 8 |
| --- | --- | --- | --- | --- | --- |
| Interval Rangers | Same, step, skip, leap | 2nd, 3rd, 5th, octave | Six intervals going up | Eight intervals, up and down | Every interval, also together |
| Chord Control | Major or minor, note by note | Major or minor, all at once | Add diminished | Add augmented | Add dominant 7th |
| Do Re Mi Relay | Do, mi, so | Do to so | Whole scale | Three-note patterns | Four-note patterns in minor |
| Rhythm Detective | Quarters, eighths, rests | Sixteenths, dotted halves | Eighth and sixteenth mixes | Dotted quarters, syncopation | Triplets, dotted eighths |
| Melody Match | Three notes | Four notes | Five notes | Six notes with leaps | Six notes in A minor |
| Scale Station | Bring the tune home | Major or minor | Add pentatonic | Add harmonic minor | Four modes |
| Chord Trail | When the chord changes | Home or away | I, IV, V | Add vi | Cadences |

Interval Rangers teaches each interval with a song that starts with it, such as the NBC chimes for a major 6th (`public/games/songs.js`). Full openings are played only for tunes in the public domain. For newer music, only the two notes that make the interval are played. Song and brand names belong to their owners and are used only to identify the music.

Students can replay and slow down every sound and play their own answer to compare. All sounds are generated in the browser, so tasks change every time. The grade levels are suggestions, not an official sequence. The teacher page has a printable ear training guide.

## The games

| Game | What students practice |
| --- | --- |
| **Melody Defense** | One endless tower defense level on a metronome, for every grade: melodies keep coming, faster and tougher, and students spend coins on towers that fire in time with their note length. Towers hit harder when they match the length of a note |
| **Chord Jam** | Playing the 1, 2, 4, 5 and 6 chords live, in time with 22 songs and 15 classical melodies. Later songs hide some chords, so students choose by ear |
| **Note Launcher** | A first-person hunting game: walk around inside a giant ring of staff while a melody writes itself on it, and launch notes at the right ones only (one note length, one letter, the forte notes, the home note of the key) |
| **Countdown Rhythms** | Playing note and rest patterns in time with the space bar |
| **Beat Patrol** | Drum the strong beats, then load note blocks until a measure is full |
| **Radar Notes** | Write notes on the staff to spell words, then sharps, flats and key signatures |
| **Echo Canyon** | Remembering a short tune and playing it back |
| **Sky High** | Steer a rocket by ear, draw a tune's shape, tune a chord to major or minor |
| **Secret Signals** | Draw how loud, fast or long the notes are so the music follows a sign, and follow road maps |
| **Instrument Hangar** | Land instruments in their families, fill the stage, tune strings, match sound waves, mix tracks |
| **Shape Shifters** | Rebuild songs from sections, then make variations, mix layers and answer ideas |
| **Classical Time Capsule** | Repair broken recordings and land famous works with their composer or period |
| **Rocket Composer** | Writing short songs, which the teacher can play back |

Missions are played, not picked from a list. Most of them run on shared boards in `public/workshop.js`: each game describes its tasks as data (`tasks(level)`), and the workshop draws the board, plays it and scores it. A board can be checked three times, worth 100, 70 and 40 percent. Multiple-choice questions are used only for the unit checks (`questions(level)`).

Each game has three levels for grade 3 and one for each grade from 4 to 8. Sky High is for grade 3 only, Melody Defense is one level for everyone, and Chord Jam has several songs for every grade. Each mission and unit check scores up to 1,000 points. A student's total adds up their best scores, so replaying can only help.

## Run it for a class

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing else to install.

```
node server.js
```

1. Open `http://localhost:3000` on that computer. Choose **I am a teacher**, then **New class**. Write down the class code and your password, because you need both to sign in.
2. Students on the same network open the "Student computers" address that the server prints. They choose **I am new**, type the class code, and pick a name, a badge and a 4-number PIN.
3. Scores arrive in the teacher report as soon as a mission ends. It shows who needs help, the skills each student misses, and a spreadsheet download.

Teachers can reset a PIN, rename or remove a student, close the class to new students, hide the leaderboard, or delete the class.

To change a forgotten teacher password, stop the server, run this, then start it again:

```
node server.js --set-password CLASSCODE "new password"
```

`PORT` changes the port. `DATA_FILE` changes where scores are kept.

## Try it without a server

`npm run build` writes `dist/white-sands-music-range.html`, a single file that opens in any browser. In that copy scores stay on that one device, so they do not reach a teacher on another computer.

## Student privacy

- Students give only a first name or nickname. No email, birthday or photo is asked for, and nothing is sent to other companies.
- Scores live in `data/classes.json` on the computer running the server. Git ignores that folder. **Never commit it: this repository is public.**
- PINs and passwords are stored hashed, and five wrong tries lock an account for a minute.
- On a school network the server uses plain HTTP. If you put it on the internet, put it behind HTTPS and check your school's student privacy rules first.
- Scores are worked out in the student's browser, so treat them as practice results, not a secure test.

## The music

`public/games/works.js` holds the openings of eight works as MIDI notes, played by the browser. All of the music is in the public domain. The notes were read from scores released under CC0:

- [Mutopia Project](https://www.mutopiaproject.org): A Little Night Music, Turkish March, Queen of the Night, Symphony No. 5, For Elise
- [OpenScore String Quartets](https://github.com/OpenScore/StringQuartets): Haydn's Emperor Quartet

The Surprise Symphony and Ode to Joy are melody only and were entered by hand. So were the tunes in `public/games/more-works.js`, which grades 4 to 8 use to hear other periods. The Chord Jam songs in `public/games/jam-songs.js` are traditional or in the public domain, and were also entered by hand. Four of them (Roadrunner Run, Radar Blues, Moonlight on the Dunes and Night Flight) were written for this site.

The 15 classical works in Chord Jam are melody only, with no words. They are short, some are in an easier key, and their chords are simplified to 1, 2, 4, 5 and 6. The notes were entered by hand after checking these scores:

- [Mutopia Project](https://www.mutopiaproject.org): Ode to Joy, The Happy Farmer, The Blue Danube, Toreador Song (Carmen prelude), New World Symphony, Minuet in G, Canon in D, Emperor Quartet (as a hymn) and Mozart's Sonata in A
- [OpenScore Lieder](https://github.com/OpenScore/Lieder): Brahms' Lullaby and The Trout
- [music21 corpus](https://github.com/cuthbertLab/music21): La donna è mobile and Mozart's Sonata in C
- The site's own MIDI data above: the Surprise Symphony and A Little Night Music

## Code

- `server.js`: web server and password hashing, no dependencies
- `public/backend.js`: account, score and leaderboard rules, shared by the server and the one-device copy
- `public/games/`: one file per game, except that `ear-games.js` holds all seven ear training games
- `public/course.js`: the grade 3 units, and the unit checks, course map and guide for every grade
- `public/course-units.js`: the units for grades 4 to 8
- `public/ear-course.js`: the ear training section
- `test/`: run with `npm test`

Music symbols come from Bravura, and the typefaces are Bowlby One and Atkinson Hyperlegible. Their licenses are in `licenses/`. This is a fan-made classroom project and is not affiliated with the U.S. Army or White Sands Missile Range.
