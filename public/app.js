// Screens: welcome, hub, mission, results.
const GAMES = [RhythmGame, BeatsGame, NotesGame, EchoGame, EarsGame, SignalsGame, InstrumentsGame, FormGame, ComposersGame, ComposeGame, Course.check];
const ARCADE = GAMES.filter(g => !g.hidden); // everything except the unit checks
const MISSIONS = GAMES.reduce((sum, g) => sum + g.levels.length, 0);
let me = null; // signed-in profile, or a guest { role:'guest' }

// Runs a list of questions and scores one point for each right answer.
function runQuiz(questions, { stage, progress, finish, onLeave }) {
  const skills = {};
  let earned = 0;
  onLeave(() => Sound.stop());
  const next = i => {
    Sound.stop();
    if (i === questions.length) return finish({ earned, possible: questions.length, skills });
    progress(i / questions.length);
    askQuestion(stage, questions[i], right => {
      earned += right ? 1 : 0;
      const s = skills[questions[i].skill] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++;
      next(i + 1);
    });
    if (questions[i].autoplay) questions[i].autoplay();
  };
  next(0);
}

// Shared multiple-choice question. choices: [{text}|{html}]
function askQuestion(stage, { prompt, figure, wide, tool, choices, answer, explain }, done) {
  const verdict = h('p', { class: 'verdict', role: 'status' });
  const next = h('button', { class: 'go hidden', onclick: () => done(right) }, 'Next');
  let right = false;
  const buttons = choices.map((c, i) => h('button', { onclick: () => {
    Sound.start();
    right = i === answer;
    buttons.forEach(b => { b.disabled = true; });
    buttons[answer].classList.add('right');
    if (!right) buttons[i].classList.add('wrong');
    right ? Sound.right() : Sound.wrong();
    verdict.textContent = `${right ? 'Yes!' : 'Not quite.'} ${explain}`;
    next.classList.remove('hidden'); next.focus();
  }, ...(c.html ? { html: c.html } : {}) }, c.text));
  stage.replaceChildren(...[h('h2', {}, prompt), figure && h('div', { class: 'figure', html: `<div style="max-width:${wide ? 520 : 170}px;margin:auto">${figure}</div>` }), tool,
    h('div', { class: 'choices' }, buttons), verdict, next].filter(Boolean));
}

function drawBar() {
  const sound = h('button', { 'aria-pressed': String(!Sound.muted), onclick: () => { Sound.toggle(); drawBar(); } }, Sound.muted ? 'Sound off' : 'Sound on');
  $('#bar').replaceChildren(h('button', { class: 'brand', onclick: home }, me ? 'White Sands Music Range' : ''), sound,
    ...(me ? [h('button', { onclick: signOut }, me.role === 'guest' ? 'Leave' : 'Sign out')] : []));
}
async function signOut() {
  if (me.role !== 'guest') { try { await Store.call('signOut'); } catch { /* sign out here anyway */ } Store.forget(); }
  me = null; home();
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
    const inputs = fields.map(({ label, ...attrs }) => [attrs.id, label, h('input', attrs)]);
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
    create: () => form([{ id: 'className', label: 'Class name', maxlength: 24, required: true, placeholder: 'Room 12 Music' }, { id: 'teacherName', label: 'Your name', maxlength: 24, required: true }, { id: 'password', label: 'Make a password (8 or more characters)', type: 'password', minlength: 8, required: true, autocomplete: 'new-password' }], 'Create class', 'createClass'),
  };
  const tabs = list => h('div', { class: 'tabs' }, list.map(([key, text]) => h('button', { 'aria-pressed': String(key === tab), onclick: () => welcome(key) }, text)));
  const teacher = tab === 'teacher' || tab === 'create';
  panel.append(h('h2', {}, teacher ? 'Teachers' : 'Students'), tabs(teacher ? [['teacher', 'Sign in'], ['create', 'New class']] : [['join', 'I am new'], ['student', 'I have played before']]), FORMS[tab](),
    h('div', { class: 'row spread' }, h('button', { class: 'link', onclick: () => welcome(teacher ? 'join' : 'teacher') }, teacher ? 'I am a student' : 'I am a teacher'),
      !teacher && h('button', { class: 'link', onclick: () => { me = { role: 'guest', name: 'Guest', avatar: 'star', best: {}, total: 0 }; home(); } }, 'Play without an account'),
      teacher && Store.mode === 'device' && h('button', { class: 'link', onclick: sampleClass }, 'See a sample class')));
  show(h('div', { class: 'welcome' }, h('div', {}, h('h1', {}, 'White Sands Music Range'), h('p', { class: 'lead' }, 'Launch your music skills. Tap rhythms, name notes, hear great composers and write your own songs.'),
    Store.mode === 'device' && h('p', { class: 'fine' }, 'Scores in this copy stay on this device. To collect scores from a whole class, a teacher runs the classroom server.')), panel));
}

// Made-up students so a teacher can look around the report (device mode only).
async function sampleClass() {
  try {
    await Store.call('createClass', { className: 'Sample Class', teacherName: 'Sample Teacher', password: 'sample-class' });
    const { code } = await Store.call('me');
    const skill = { Ana: .95, Ben: .55, Cruz: .82, Dee: .7, Eli: .45, Fern: .88, Gus: .75, Hana: .9 };
    const keys = { rhythm: ['quarter', 'half', 'eighth', 'quarter-rest'], notes: ['treble-C4', 'treble-E4', 'treble-G4', 'treble-D4'], echo: ['echo-2', 'echo-3', 'echo-4', 'echo-5'], ears: ['higher', 'lower', 'up-down', 'same'], beats: ['group-2', 'group-3', 'time-signature', 'fill-measure'], instruments: ['family-strings', 'family-brass', 'family-percussion', 'family-woodwind'], form: ['same-different', 'form-AB', 'form-ABA', 'form-ABACA'], compose: ['compose-1', 'compose-2', 'compose-3', 'compose-3'], check: ['unit-1', 'unit-2', 'quarter', 'half'], signals: ['p', 'f', 'mf', 'decrescendo'], composers: ['mozart', 'haydn', 'beethoven', 'instruments'] };
    let i = 0;
    for (const [name, level] of Object.entries(skill)) {
      await Store.call('joinClass', { code, name, pin: '1234', avatar: Object.keys(AVATAR_ART)[i++ % 8] });
      for (const g of GAMES) for (let l = 1; l <= (level > .8 ? 3 : level > .6 ? 2 : 1); l++) {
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

const RANKS = [[0, 'Sand Cadet'], [3000, 'Dune Scout'], [10000, 'Range Ranger'], [20000, 'Rocket Pilot'], [32000, 'Mission Maestro']];
const rank = total => RANKS.filter(([need]) => total >= need).pop()[1];

let hubTab = 'course';
function hub() {
  const art = { ...LEVEL_ART, composers: ComposersGame.art() };
  const next = RANKS.find(([need]) => need > me.total);
  show(h('div', {}, h('div', { class: 'hello' }, face(me.avatar), h('div', {}, h('h2', {}, me.role === 'guest' ? 'Welcome, guest' : `${rank(me.total)} ${me.name}`),
    h('p', {}, me.role === 'guest' ? 'You are a guest, so your scores will not be saved.' : `${me.total.toLocaleString()} points${next ? `. ${(next[0] - me.total).toLocaleString()} more to become a ${next[1]}.` : '. Top rank!'}`))),
  h('div', { class: 'tabs hubtabs' }, [['course', '3rd grade course'], ['games', 'All games']].map(([id, text]) => h('button', { 'aria-pressed': String(hubTab === id), onclick: () => { hubTab = id; hub(); } }, text))),
  hubTab === 'course' ? Course.map() : h('div', { class: 'missions' }, ARCADE.map(g => h('section', { class: 'panel mission' }, h('div', { class: 'pic', html: art[g.id].replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') }),
    h('div', { class: 'in' }, h('h3', {}, g.title), h('p', {}, g.blurb), h('div', { class: 'levels' }, g.levels.map((l, i) => h('button', { onclick: () => briefing(g, i + 1) }, h('span', {}, `${i + 1}. ${l.title}`), stars(me.best[`${g.id}-${i + 1}`])))))))),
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

// unit: the course unit the player came from, or undefined from the games list
function briefing(game, level, unit) {
  const back = () => unit ? Course.unitPage(unit) : home();
  resetRocket();
  show(h('section', { class: 'panel stack game' }, h('h2', {}, `${game.title}: ${game.levels[level - 1].title}`), game.brief(level),
    h('div', { class: 'row' }, h('button', { class: 'go', onclick: () => mission(game, level, unit) }, 'Start mission'), h('button', { onclick: back }, 'Back'))), () => Sound.stop());
}
function mission(game, level, unit) {
  Sound.start();
  const stage = h('div', { class: 'stack' }), bar = h('i', { style: 'width:0' }), leavers = [];
  show(h('section', { class: 'panel stack game' }, h('div', { class: 'progress', 'aria-hidden': 'true' }, bar), stage, h('div', { class: 'quit' }, h('button', { class: 'link', onclick: () => unit ? Course.unitPage(unit) : home() }, 'Quit mission'))), () => { leavers.forEach(f => f()); });
  game.start(level, { stage, onLeave: f => leavers.push(f), progress: p => { bar.style.width = `${Math.round(p * 100)}%`; }, finish: result => results(game, level, result, unit) });
}

async function results(game, level, result, unit) {
  const body = { game: game.id, level, earned: Math.min(result.earned, result.possible), possible: result.possible, skills: result.skills, tune: result.tune };
  let points = Math.round(1000 * body.earned / body.possible), isBest = false, problem = '';
  const guest = me.role === 'guest';
  if (guest) me.best[`${game.id}-${level}`] = Math.max(points, me.best[`${game.id}-${level}`] || 0);
  const save = async () => { const r = await Store.call('submitScore', body); points = r.points; isBest = r.isBest; me = r.profile; };
  if (!guest) { try { await save(); } catch (e) { problem = e.message; } }
  const missed = Object.entries(result.skills).filter(([, [r, o]]) => r < o).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 3).map(([k]) => game.skillName(k));
  const y = 250 - points * 0.2, isCheck = game.id === 'check', next = unit && Course.nextIn(unit);
  const buttons = unit
    ? [next && !(next[0] === game.id && next[1] === level) && h('button', { class: 'go', onclick: () => Course.go(next, unit) }, `Next: ${Course.label(next)}`), h('button', { onclick: () => mission(game, level, unit) }, 'Play again'), h('button', { onclick: () => Course.unitPage(unit) }, unit === Course.FINAL ? 'Back to the course' : `Back to Unit ${unit}`), !next && h('button', { class: 'go', onclick: home }, 'Course map')]
    : [h('button', { class: 'go', onclick: () => mission(game, level) }, 'Play again'), level < game.levels.length && h('button', { onclick: () => briefing(game, level + 1) }, 'Next level'), h('button', { onclick: home }, 'All missions')];
  const retry = problem && h('div', { class: 'row' }, h('p', { class: 'error' }, `Your score is not saved yet. ${problem}`), h('button', { onclick: async () => { try { await save(); retry.replaceWith(h('p', {}, 'Saved!')); } catch (e) { say(e.message); } } }, 'Save again'));
  const flight = h('div', { class: 'flight', html: svg(200, 300, `<defs><linearGradient id="up" x2="0" y2="1"><stop stop-color="#14264a"/><stop offset=".5" stop-color="#1d74b8"/><stop offset="1" stop-color="#bfe6ec"/></linearGradient></defs><rect width="200" height="300" fill="url(#up)"/><circle cx="45" cy="34" r="17" fill="#fff3b0"/>
    ${[600, 800, 950].map((p, i) => `<path d="M112 ${250 - p * 0.2}h78" stroke="#fffdf7" stroke-width="2" stroke-dasharray="5 5"/><text x="190" y="${244 - p * 0.2}" text-anchor="end" fill="#fffdf7" font-size="13" font-family="Atkinson,sans-serif">${i + 1} star${i ? 's' : ''}</text>`).join('')}
    <path d="M0 272q50-20 100 0t100 0v28H0z" fill="#fffdf7"/><g class="climb" style="transform:translate(80px,250px)"><g transform="scale(.26)">${points ? FLAME : ''}${ROCKET}</g></g>`, `Rocket at ${points} of 1000`) });
  show(h('section', { class: 'panel result game' }, flight, h('div', { class: 'stack' }, h('h2', {}, points >= 950 ? 'Into orbit!' : points >= 800 ? 'What a launch!' : points >= 600 ? 'Good flight!' : 'Good try. Launch again!'),
    h('div', {}, h('div', { class: 'big' }, String(points)), h('p', {}, `points out of 1,000${isBest ? '. New personal best!' : ''}`)), stars(points),
    isCheck && h('p', {}, h('b', {}, points >= Course.PASS ? (level === Course.FINAL ? 'You passed the 3rd grade course final!' : `You passed Unit ${level}!`) : `You need ${Course.PASS} points to pass. Practice the unit and try again.`)),
    missed.length ? h('p', {}, `Practice next: ${missed.join(', ')}.`) : h('p', {}, 'You got everything right.'),
    guest ? h('p', { class: 'soft' }, 'Guest scores are not saved.') : !problem && h('p', { class: 'soft' }, 'Your teacher can see this score.'), retry,
    h('div', { class: 'row' }, buttons))), resetRocket);
  if (points >= 600) { Sound.fanfare(); launchRocket(); }
  flight.getBoundingClientRect(); // so the climb animates from the ground
  requestAnimationFrame(() => { flight.querySelector('.climb').style.transform = `translate(80px,${y}px)`; });
}

drawScene();
Store.init().then(home);
