// Screens: welcome, hub, mission, results.
const GAMES = [DefenseGame, JamGame, LauncherGame, RhythmGame, BeatsGame, NotesGame, EchoGame, EarsGame, SignalsGame, InstrumentsGame, FormGame, ComposersGame, ComposeGame, ...Course.checks, ...EarGames.list, EarCourse.workout];
const ARCADE = GAMES.filter(g => !g.hidden); // not the unit checks or the ear training section
// Checks and workouts report skills that belong to other games.
const skillName = key => GAMES.map(g => g.skillName(key)).find(Boolean) || null;
let me = null; // signed-in profile, or a guest { role:'guest' }

// Runs a list of questions and scores one point for each right answer, or half a point after a hint.
function runQuiz(questions, { stage, progress, finish, onLeave }) {
  const skills = {};
  let earned = 0;
  onLeave(() => Sound.stop());
  const next = i => {
    Sound.stop();
    if (i === questions.length) return finish({ earned, possible: questions.length, skills });
    progress(i / questions.length);
    askQuestion(stage, questions[i], points => {
      earned += points;
      const s = skills[questions[i].skill] ||= [0, 0]; s[0] += points; s[1]++;
      next(i + 1);
    });
    if (questions[i].autoplay) questions[i].autoplay();
  };
  next(0);
}

// Shared multiple-choice question. choices: [{ text | html, play }]. play lets the player compare sounds after answering.
// hint: a tip that also takes away one wrong answer, for half the points. With two choices it is only a tip.
function askQuestion(stage, { prompt, figure, wide, rows, tool, hint, choices, answer, explain }, done) {
  const verdict = h('p', { class: 'verdict', role: 'status' }), compare = h('div', { class: 'row' });
  const next = h('button', { class: 'go hidden', onclick: () => done(right ? worth : 0) }, 'Next');
  let right = false, worth = 1;
  const help = hint && h('button', { onclick: () => {
    help.disabled = true;
    verdict.textContent = hint;
    if (choices.length < 3) return;
    worth = 0.5;
    const gone = buttons[pick(choices.map((_, i) => i).filter(i => i !== answer))];
    gone.disabled = true; gone.classList.add('gone');
  } }, choices.length < 3 ? 'Hint' : 'Hint (half points)');
  const buttons = choices.map((c, i) => h('button', { onclick: () => {
    Sound.start();
    right = i === answer;
    buttons.forEach(b => { b.disabled = true; });
    if (help) help.disabled = true;
    buttons[answer].classList.add('right');
    if (!right) buttons[i].classList.add('wrong');
    right ? Sound.right() : Sound.wrong();
    verdict.textContent = `${right ? 'Yes!' : 'Not quite.'} ${explain}`;
    if (!right && c.play) compare.append(h('button', { onclick: choices[answer].play }, 'Hear the right answer'), h('button', { onclick: c.play }, 'Hear your answer'));
    next.classList.remove('hidden'); next.focus();
  }, ...(c.html ? { html: c.html } : {}) }, c.text));
  stage.replaceChildren(...[h('h2', {}, prompt), figure && h('div', { class: 'figure', html: `<div style="max-width:${wide ? 520 : 170}px;margin:auto">${figure}</div>` }),
    help ? h('div', { class: 'row' }, tool, help) : tool, h('div', { class: `choices${rows ? ' music' : ''}` }, buttons), verdict, compare, next].filter(Boolean));
}

function drawBar() {
  const sound = h('button', { 'aria-pressed': String(!Sound.muted), onclick: () => { Sound.toggle(); drawBar(); } }, Sound.muted ? 'Sound off' : 'Sound on');
  $('#bar').replaceChildren(h('button', { class: 'brand', onclick: home }, me ? 'White Sands Music Range' : ''), sound,
    ...(me ? [h('button', { onclick: signOut }, me.role === 'guest' ? 'Leave' : 'Sign out')] : []));
}
async function signOut() {
  if (me.role !== 'guest') { try { await Store.call('signOut'); } catch { /* sign out here anyway */ } Store.forget(); }
  me = null; hubTab = viewGrade = null; home();
}
async function home() {
  resetRocket();
  if (Store.signedIn && me?.role !== 'guest') {
    try { me = await Store.call('me'); }
    catch (e) { if (e.status === 401) Store.forget(); else say(e.message); me = null; }
  }
  drawBar();
  if (!me) return welcome();
  if (me.role === 'teacher') return Teacher.open().catch(e => say(e.message));
  hub();
}

function welcome(tab = 'join') {
  const panel = h('section', { class: 'panel stack' });
  const code = { id: 'code', label: 'Class code', class: 'code', maxlength: 7, required: true, autocomplete: 'off', autocapitalize: 'characters' };
  const pin = { id: 'pin', label: 'Secret PIN (4 numbers)', type: 'password', inputmode: 'numeric', pattern: '[0-9]{4}', title: '4 numbers', maxlength: 4, required: true, autocomplete: 'off' };
  let avatar = 'rocket';
  const form = (fields, button, action, extra) => {
    const error = h('p', { class: 'error', role: 'alert' }), submit = h('button', { class: 'go' }, button);
    const inputs = fields.map(({ label, options, ...attrs }) => [attrs.id, label, options ? h('select', attrs, options.map(([value, text]) => h('option', { value }, text))) : h('input', attrs)]);
    return h('form', { onsubmit: async event => {
      event.preventDefault(); submit.disabled = true; error.textContent = '';
      try { await Store.call(action, { ...Object.fromEntries(inputs.map(([id, , el]) => [id, el.value])), avatar }); await home(); }
      catch (e) { error.textContent = e.message; }
      submit.disabled = false;
    } }, inputs.map(([, label, el]) => h('label', {}, label, el)), extra, error, submit);
  };
  const FORMS = {
    join: () => form([code, { id: 'name', label: 'First name or nickname', maxlength: 24, required: true, autocomplete: 'off' }, { ...pin, label: 'Make a secret PIN (4 numbers)' }], 'Join my class', 'joinClass', h('div', {}, h('b', {}, 'Pick a badge'), avatarPicker(avatar, id => { avatar = id; }))),
    student: () => form([code, { id: 'name', label: 'Your name', maxlength: 24, required: true, autocomplete: 'off' }, pin], 'Sign in', 'studentSignIn'),
    teacher: () => form([code, { id: 'password', label: 'Teacher password', type: 'password', required: true }], 'Open my class', 'teacherSignIn'),
    create: () => form([{ id: 'className', label: 'Class name', maxlength: 24, required: true, placeholder: 'Room 12 Music' }, { id: 'teacherName', label: 'Your name', maxlength: 24, required: true }, { id: 'grade', label: 'Grade', options: Course.GRADES.map(g => [g, `Grade ${g}`]) }, { id: 'password', label: 'Make a password (8 or more characters)', type: 'password', minlength: 8, required: true, autocomplete: 'new-password' }], 'Create class', 'createClass'),
  };
  const tabs = list => h('div', { class: 'tabs' }, list.map(([key, text]) => h('button', { 'aria-pressed': String(key === tab), onclick: () => welcome(key) }, text)));
  const teacher = tab === 'teacher' || tab === 'create';
  panel.append(h('h2', {}, teacher ? 'Teachers' : 'Students'), tabs(teacher ? [['teacher', 'Sign in'], ['create', 'New class']] : [['join', 'I am new'], ['student', 'I have played before']]), FORMS[tab](),
    h('div', { class: 'row spread' }, h('button', { class: 'link', onclick: () => welcome(teacher ? 'join' : 'teacher') }, teacher ? 'I am a student' : 'I am a teacher'),
      !teacher && h('button', { class: 'link', onclick: () => { me = { role: 'guest', name: 'Guest', avatar: 'star', best: {}, total: 0 }; home(); } }, 'Play without an account'),
      teacher && Store.mode === 'device' && h('button', { class: 'link', onclick: sampleClass }, 'See a sample class')));
  show(h('div', { class: 'welcome' }, h('div', {}, h('h1', {}, 'White Sands Music Range'), h('p', { class: 'lead' }, 'Launch your music skills. Tap rhythms, name notes, train your ears, hear great composers and write your own songs.'),
    Store.mode === 'device' && h('p', { class: 'fine' }, 'Scores in this copy stay on this device. To collect scores from a whole class, a teacher runs the classroom server.')), panel));
}

// Made-up students so a teacher can look around the report (device mode only).
async function sampleClass() {
  try {
    await Store.call('createClass', { className: 'Sample Class', teacherName: 'Sample Teacher', password: 'sample-class' });
    const { code } = await Store.call('me');
    const skill = { Ana: .95, Ben: .55, Cruz: .82, Dee: .7, Eli: .45, Fern: .88, Gus: .75, Hana: .9 };
    const keys = { rhythm: ['quarter', 'half', 'eighth', 'quarter-rest'], notes: ['treble-C4', 'treble-E4', 'treble-G4', 'treble-D4'], echo: ['echo-2', 'echo-3', 'echo-4', 'echo-5'], ears: ['higher', 'lower', 'up-down', 'same'], beats: ['group-2', 'group-3', 'time-signature', 'fill-measure'], instruments: ['family-strings', 'family-brass', 'family-percussion', 'family-woodwind'], form: ['same-different', 'form-AB', 'form-ABA', 'form-ABACA'], jam: ['jam-1', 'jam-1', 'jam-5', 'jam-ear'], launcher: ['quarter', 'half', 'treble-G4', 'eighth'], defense: ['defense-length', 'defense-length', 'defense-length', 'defense-length'], compose: ['compose-1', 'compose-2', 'compose-3', 'compose-3'], check: ['unit-1', 'unit-2', 'quarter', 'half'], intervals: ['int-step', 'int-skip', 'int-P5', 'int-M3'], chords: ['chord-major', 'chord-major', 'chord-minor', 'chord-dim'], solfa: ['solfa-do', 'solfa-mi', 'solfa-so', 'solfa-fa'], dictation: ['rhythm-q', 'rhythm-ee', 'rhythm-r', 'rhythm-ssss'], melody: ['melody-4', 'melody-4', 'melody-5', 'melody-6'], scales: ['scale-home', 'scale-major', 'scale-minor', 'scale-pentatonic'], harmony: ['trail-change', 'trail-home', 'trail-away', 'trail-145'], workout: ['int-step', 'solfa-do', 'scale-home', 'rhythm-ee'], signals: ['p', 'f', 'mf', 'decrescendo'], composers: ['mozart', 'haydn', 'beethoven', 'instruments'] };
    let i = 0;
    for (const [name, level] of Object.entries(skill)) {
      await Store.call('joinClass', { code, name, pin: '1234', avatar: Object.keys(AVATAR_ART)[i++ % 8] });
      for (const g of GAMES) if (keys[g.id]) for (let l = 1; l <= (level > .8 ? 3 : level > .6 ? 2 : 1); l++) {
        const skills = {}; let earned = 0;
        keys[g.id].forEach((k, n) => { const right = Math.max(0, Math.min(5, Math.round(5 * level + (Math.random() * 2 - 1) - (n === 3 ? 1 : 0)))); skills[k] = [right, 5]; earned += right; });
        await Store.call('submitScore', { game: g.id, level: l, earned, possible: 20, skills, tune: g.id === 'compose' ? '13053210' : undefined });
      }
    }
    await Store.call('teacherSignIn', { code, password: 'sample-class' });
    await home();
    say('These students are made up. The class password is "sample-class".');
  } catch (e) { say(e.message); }
}

const RANKS = [[0, 'Sand Cadet'], [3000, 'Dune Scout'], [10000, 'Range Ranger'], [20000, 'Rocket Pilot'], [32000, 'Mission Maestro'], [50000, 'Range Legend'], [90000, 'Star Conductor']];
const rank = total => RANKS.filter(([need]) => total >= need).pop()[1];

let hubTab = null, viewGrade = null;
// The arcade shows the levels made for one grade. A level can name its grade. If not, levels 1 to 3 are grade 3 and after that the level is the grade.
const levelsFor = (g, grade) => g.levels.map((l, i) => [l, i + 1]).filter(([l, n]) => l.grade ? l.grade === grade || l.grade === 'all' : grade === 3 ? n <= 3 : n === grade);
function hub() {
  viewGrade ||= me.grade || 3; // the class grade, until the student looks at another one
  // Open the section where this student has the most points.
  hubTab ||= EarCourse.points(me.best) > me.total / 2 ? 'ears' : 'course';
  const art = { ...LEVEL_ART, composers: ComposersGame.art() };
  const next = RANKS.find(([need]) => need > me.total);
  show(h('div', {}, h('div', { class: 'hello' }, face(me.avatar), h('div', {}, h('h2', {}, me.role === 'guest' ? 'Welcome, guest' : `${rank(me.total)} ${me.name}`),
    h('p', {}, me.role === 'guest' ? 'You are a guest, so your scores will not be saved.' : `${me.total.toLocaleString()} points${next ? `. ${(next[0] - me.total).toLocaleString()} more to become a ${next[1]}.` : '. Top rank!'}`))),
  h('div', { class: 'tabs hubtabs' }, [['course', 'Music course'], ['ears', 'Ear training'], ['games', 'Arcade']].map(([id, text]) => h('button', { 'aria-pressed': String(hubTab === id), onclick: () => { hubTab = id; hub(); } }, text))),
  hubTab !== 'ears' && h('div', { class: 'tabs hubtabs', role: 'group', 'aria-label': 'Grade' }, Course.GRADES.map(g => h('button', { 'aria-pressed': String(viewGrade === g), onclick: () => { viewGrade = g; hub(); } }, `Grade ${g}`))),
  hubTab === 'course' ? Course.of(viewGrade).map() : hubTab === 'ears' ? EarCourse.map() : h('div', { class: 'missions' }, ARCADE.filter(g => levelsFor(g, viewGrade).length).map(g => h('section', { class: 'panel mission' }, h('div', { class: 'pic', html: art[g.id].replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') }),
    h('div', { class: 'in' }, h('h3', {}, g.title), h('p', {}, g.blurb), h('div', { class: 'levels' }, levelsFor(g, viewGrade).map(([l, n]) => h('button', { onclick: () => briefing(g, n) }, h('span', {}, l.title), stars(me.best[`${g.id}-${n}`])))))))),
  me.role === 'student' && h('div', { class: 'lower' }, board(), account())));
}

function board() {
  const list = h('div'), box = h('section', { class: 'panel stack' });
  let current = '';
  const chooser = h('select', { id: 'board-game', onchange: () => load(chooser.value) }, [['', 'All games'], ...GAMES.map(g => [g.id, g.title])].map(([id, text]) => h('option', { value: id }, text)));
  async function load(game) {
    current = game;
    try {
      const { rows, hidden } = await Store.call('leaderboard', game ? { game } : {});
      if (current !== game) return;
      if (hidden) return box.replaceChildren(h('h2', {}, 'Leaderboard'), h('p', {}, 'Your teacher has turned the leaderboard off for now. Your points still count.'));
      list.replaceChildren(rows.length ? h('ol', { class: 'board' }, rows.map(r => h('li', { class: r.me ? 'me' : '' }, h('b', {}, String(r.rank)), face(r.avatar), h('span', {}, r.name + (r.me ? ' (you)' : '')), h('b', {}, r.points.toLocaleString())))) : h('p', {}, 'No scores yet. Finish a mission to be first!'));
    } catch (e) { list.replaceChildren(h('p', { class: 'error' }, e.message)); }
  }
  box.append(h('h2', {}, `${me.className} leaderboard`), h('label', {}, 'Show scores for', chooser), list);
  load('');
  return box;
}
function account() {
  return h('section', { class: 'panel stack' }, h('h2', {}, 'My account'), h('b', {}, 'My badge'),
    avatarPicker(me.avatar, async avatar => { try { me = await Store.call('updateMe', { avatar }); $('.hello .face').replaceWith(face(avatar)); say('Badge changed.'); } catch (e) { say(e.message); } }),
    h('button', { onclick: () => ask({ title: 'Change my PIN', fields: [{ id: 'pin', label: 'New 4-number PIN', type: 'password', inputmode: 'numeric', maxlength: 4, required: true }], action: 'Save PIN', onSave: async v => { if (!v.pin) throw new Error('A PIN is 4 numbers.'); await Store.call('updateMe', { pin: v.pin }); say('PIN changed.'); } }) }, 'Change my PIN'));
}

// trail: the course unit or ear training grade the player came from, or undefined from the arcade.
// { open, next, label, back, all }: opens its page, finds the next step, names a step, and two button labels.
function briefing(game, level, trail) {
  const back = () => trail ? trail.open() : home();
  resetRocket();
  show(h('section', { class: 'panel stack game' }, h('h2', {}, `${game.title}: ${game.levels[level - 1].title}`), game.brief(level),
    h('div', { class: 'row' }, h('button', { class: 'go', onclick: () => mission(game, level, trail) }, 'Start mission'), h('button', { onclick: back }, 'Back'))), () => Sound.stop());
}
function mission(game, level, trail) {
  Sound.start();
  const stage = h('div', { class: 'stack' }), bar = h('i', { style: 'width:0' }), leavers = [];
  show(h('section', { class: 'panel stack game' }, h('div', { class: 'progress', 'aria-hidden': 'true' }, bar), stage, h('div', { class: 'quit' }, h('button', { class: 'link', onclick: () => trail ? trail.open() : home() }, 'Quit mission'))), () => { leavers.forEach(f => f()); });
  game.start(level, { stage, onLeave: f => leavers.push(f), progress: p => { bar.style.width = `${Math.round(p * 100)}%`; }, finish: result => results(game, level, result, trail) });
}

async function results(game, level, result, trail) {
  const body = { game: game.id, level, earned: Math.min(result.earned, result.possible), possible: result.possible, skills: result.skills, tune: result.tune };
  let points = Math.round(1000 * body.earned / body.possible), isBest = false, problem = '';
  const guest = me.role === 'guest';
  if (guest) me.best[`${game.id}-${level}`] = Math.max(points, me.best[`${game.id}-${level}`] || 0);
  const save = async () => { const r = await Store.call('submitScore', body); points = r.points; isBest = r.isBest; me = r.profile; };
  if (!guest) { try { await save(); } catch (e) { problem = e.message; } }
  const missed = Object.entries(result.skills).filter(([, [r, o]]) => r < o).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([k]) => skillName(k)).filter(Boolean).slice(0, 3);
  const y = 250 - points * 0.2, next = trail && trail.next();
  const inOrder = Course.GRADES.flatMap(grade => levelsFor(game, grade)).map(([, n]) => n), after = game.levels[level - 1].grade !== 'all' && inOrder[inOrder.indexOf(level) + 1];
  const buttons = trail
    ? [next && !(next[0] === game.id && next[1] === level) && h('button', { class: 'go', onclick: () => briefing(GAMES.find(g => g.id === next[0]), next[1], trail) }, `Next: ${trail.label(next)}`), h('button', { onclick: () => mission(game, level, trail) }, 'Play again'), h('button', { onclick: trail.open }, trail.back), !next && h('button', { class: 'go', onclick: home }, trail.all)]
    : [h('button', { class: 'go', onclick: () => mission(game, level) }, 'Play again'), after && h('button', { onclick: () => briefing(game, after) }, 'Next level'), h('button', { onclick: home }, 'All missions')];
  const retry = problem && h('div', { class: 'row' }, h('p', { class: 'error' }, `Your score is not saved yet. ${problem}`), h('button', { onclick: async () => { try { await save(); retry.replaceWith(h('p', {}, 'Saved!')); } catch (e) { say(e.message); } } }, 'Save again'));
  const flight = h('div', { class: 'flight', html: svg(200, 300, `<defs><linearGradient id="up" x2="0" y2="1"><stop stop-color="#14264a"/><stop offset=".5" stop-color="#1d74b8"/><stop offset="1" stop-color="#bfe6ec"/></linearGradient></defs><rect width="200" height="300" fill="url(#up)"/><circle cx="45" cy="34" r="17" fill="#fff3b0"/>
    ${[600, 800, 950].map((p, i) => `<path d="M112 ${250 - p * 0.2}h78" stroke="#fffdf7" stroke-width="2" stroke-dasharray="5 5"/><text x="190" y="${244 - p * 0.2}" text-anchor="end" fill="#fffdf7" font-size="13" font-family="Atkinson,sans-serif">${i + 1} star${i ? 's' : ''}</text>`).join('')}
    <path d="M0 272q50-20 100 0t100 0v28H0z" fill="#fffdf7"/><g class="climb" style="transform:translate(80px,250px)"><g transform="scale(.26)">${points ? FLAME : ''}${ROCKET}</g></g>`, `Rocket at ${points} of 1000`) });
  show(h('section', { class: 'panel result game' }, flight, h('div', { class: 'stack' }, h('h2', {}, points >= 950 ? 'Into orbit!' : points >= 800 ? 'What a launch!' : points >= 600 ? 'Good flight!' : 'Good try. Launch again!'),
    h('div', {}, h('div', { class: 'big' }, String(points)), h('p', {}, `points out of 1,000${isBest ? '. New personal best!' : ''}`)), stars(points),
    game.verdict && h('p', {}, h('b', {}, game.verdict(points, level))),
    missed.length ? h('p', {}, `Practice next: ${missed.join(', ')}.`) : points >= 1000 && h('p', {}, 'You got everything right.'),
    guest ? h('p', { class: 'soft' }, 'Guest scores are not saved.') : !problem && h('p', { class: 'soft' }, 'Your teacher can see this score.'), retry,
    h('div', { class: 'row' }, buttons))), resetRocket);
  if (points >= 600) { Sound.fanfare(); launchRocket(); }
  flight.getBoundingClientRect(); // so the climb animates from the ground
  requestAnimationFrame(() => { flight.querySelector('.climb').style.transform = `translate(80px,${y}px)`; });
}

drawScene();
Store.init().then(home);
