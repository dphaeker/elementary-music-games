# White Sands Music Range

A 3rd grade music course and an ear training section for grades 4 to 8, set among the dunes, rockets and radar dishes of White Sands, New Mexico.

## The course

Nine units of about four weeks each, then a final. Every unit has a short lesson, missions, and a 10-question check. A score of 700 out of 1,000 passes.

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

Units are never locked, so a teacher can change the order. The teacher page has a printable course guide with goals, a class activity for each unit, and suggested links to the National Core Arts Standards for grade 3. Games cannot score singing, moving or playing real instruments, so the class activities cover those.

## Ear training, grades 4 to 8

Seven listening games, each with one level per grade, then a mixed 10-question workout for each grade (700 passes).

| Game | Grade 4 | Grade 5 | Grade 6 | Grade 7 | Grade 8 |
| --- | --- | --- | --- | --- | --- |
| Interval Rangers | Same, step, skip, leap | 2nd, 3rd, 5th, octave | Six intervals going up | Eight intervals, up and down | Every interval, also together |
| Chord Control | Major or minor, note by note | Major or minor, all at once | Add diminished | Add augmented | Add dominant 7th |
| Do Re Mi Relay | Do, mi, so | Do to so | Whole scale | Three-note patterns | Four-note patterns in minor |
| Rhythm Detective | Quarters, eighths, rests | Sixteenths, dotted halves | Eighth and sixteenth mixes | Dotted quarters, syncopation | Triplets, dotted eighths |
| Melody Match | Three notes | Four notes | Five notes | Six notes with leaps | Six notes in A minor |
| Scale Station | Did the tune come home? | Major or minor | Add pentatonic | Add harmonic minor | Four modes |
| Chord Trail | When the chord changes | Home or away | I, IV, V | Add vi | Cadences |

Interval Rangers teaches each interval with a song that starts with it, such as the NBC chimes for a major 6th (`public/games/songs.js`). Full openings are played only for tunes in the public domain. For newer music, only the two notes that make the interval are played. Song and brand names belong to their owners and are used only to identify the music.

Students can replay and slow down every sound, take a hint for half the points, and compare a wrong answer with the right one. All sounds are generated in the browser from the question itself, so questions change every time. The grade levels are suggestions, not an official sequence. The teacher page has a printable ear training guide.

## The games

| Game | What students practice |
| --- | --- |
| **Countdown Rhythms** | Note and rest values, then playing patterns in time with the space bar |
| **Beat Patrol** | Strong beats, time signatures and filling a measure |
| **Radar Notes** | Naming notes on the treble and bass staffs |
| **Echo Canyon** | Remembering a short tune and playing it back |
| **Sky High** | Ear training: higher or lower, tune shapes, major or minor |
| **Secret Signals** | What the signs in written music mean |
| **Instrument Hangar** | The four families of the orchestra |
| **Shape Shifters** | Form: AB, ABA, rondo, verse and refrain |
| **Classical Time Capsule** | Famous works by Haydn, Mozart and Beethoven, and the music of the Classical period |
| **Rocket Composer** | Writing short songs, which the teacher can play back |

Each game has three levels. Each mission and unit check scores up to 1,000 points. A student's total adds up their best scores, so replaying can only help.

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

The Surprise Symphony and Ode to Joy are melody only and were entered by hand.

## Code

- `server.js`: web server and password hashing, no dependencies
- `public/backend.js`: account, score and leaderboard rules, shared by the server and the one-device copy
- `public/games/`: one file per game, except that `ear-games.js` holds all seven ear training games
- `public/course.js` and `public/ear-course.js`: the 3rd grade course and the ear training section
- `public/course.js`: the units, unit checks and course guide
- `test/`: run with `npm test`

Music symbols come from Bravura, and the typefaces are Bowlby One and Atkinson Hyperlegible. Their licenses are in `licenses/`. This is a fan-made classroom project and is not affiliated with the U.S. Army or White Sands Missile Range.
