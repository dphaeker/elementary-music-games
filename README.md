# White Sands Music Range

Six music learning games for elementary students, set among the dunes, rockets and radar dishes of White Sands, New Mexico.

| Game | What students practice | Levels |
| --- | --- | --- |
| **Countdown Rhythms** | How long notes and rests last, then tapping patterns in time | Long and short, Eighths and rests, Full countdown |
| **Radar Notes** | Naming notes on the staff | Middle C to G, Treble staff, Bass staff |
| **Echo Canyon** | Remembering a short tune and playing it back | Three pads, Five pads, The whole scale |
| **Sky High** | Ear training | Higher or lower, Tune shapes, Major or minor |
| **Secret Signals** | What the signs in written music mean | Loud and soft, Note changers, Speed and road signs |
| **Classical Time Capsule** | Famous works by Haydn, Mozart and Beethoven, and the music of the Classical period | Composers and works, The Classical period, Listen and discover |

Each mission scores up to 1,000 points. A student's total adds up their best score on every mission, so replaying can only help.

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
- `public/games/`: one file per game
- `test/`: run with `npm test`

Music symbols come from Bravura, and the typefaces are Bowlby One and Atkinson Hyperlegible. Their licenses are in `licenses/`. This is a fan-made classroom project and is not affiliated with the U.S. Army or White Sands Missile Range.
