const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const createBackend = require('../public/backend.js');
const { platform, openStore, createServer } = require('../server.js');

const fresh = () => { let t = 1e12; const state = {}; return { state, tick: ms => { t += ms; }, api: createBackend({ state, save() {}, platform, now: () => t }) }; };
const setup = () => {
  const f = fresh();
  const teacher = f.api.call('createClass', { className: 'Room 12', teacherName: 'Teacher', password: 'long enough' });
  const join = (name, pin = '1234') => f.api.call('joinClass', { code: teacher.code, name, pin }).token;
  return { ...f, teacher: teacher.token, code: teacher.code, join };
};
const score = (api, token, points, game = 'rhythm', level = 1) => api.call('submitScore', { game, level, earned: points / 2, possible: 500, skills: { quarter: [3, 4] } }, token);

test('a score reaches the teacher report', () => {
  const { api, teacher, join } = setup();
  const ana = join('Ana');
  score(api, ana, 900); score(api, ana, 500);
  const [s] = api.call('classReport', {}, teacher).students;
  assert.equal(s.total, 900);
  assert.deepEqual(s.games.rhythm, { tries: 2, average: 70 });
  assert.deepEqual(s.skills.quarter, [6, 8]);
});
test('leaderboard ranks by best scores, shares ties and can be hidden', () => {
  const { api, teacher, join } = setup();
  const a = join('Ana'), b = join('Ben'), c = join('Cruz');
  score(api, a, 700); score(api, a, 300, 'notes'); score(api, b, 1000); score(api, c, 400);
  assert.deepEqual(api.call('leaderboard', {}, c).rows.map(r => [r.rank, r.name, r.points]), [[1, 'Ana', 1000], [1, 'Ben', 1000], [3, 'Cruz', 400]]);
  assert.equal(api.call('leaderboard', { game: 'notes' }, a).rows.length, 1);
  api.call('updateClass', { showBoard: false }, teacher);
  assert.equal(api.call('leaderboard', {}, a).hidden, true);
});
test('students cannot use teacher controls or see other classes', () => {
  const { api, join, teacher } = setup();
  const ana = join('Ana');
  for (const action of ['classReport', 'updateClass', 'updateStudent', 'removeStudent', 'deleteClass']) assert.throws(() => api.call(action, {}, ana), /Teachers only/);
  const other = api.call('createClass', { className: 'Other', teacherName: 'T', password: 'long enough' });
  const { id } = api.call('me', {}, ana);
  assert.throws(() => api.call('removeStudent', { id }, other.token), /not in this class/);
  assert.throws(() => api.call('submitScore', { game: 'rhythm', level: 1, earned: 1, possible: 1 }, teacher), /Students only/);
});
test('bad scores, names, codes and tokens are refused', () => {
  const { api, join, code } = setup();
  const ana = join('Ana');
  for (const bad of [{ earned: 5, possible: 1 }, { earned: -1, possible: 1 }, { earned: NaN, possible: 1 }, { earned: 1, possible: 1, level: 9 }, { earned: 1, possible: 1, game: 'constructor' }])
    assert.throws(() => api.call('submitScore', { game: 'rhythm', level: 1, ...bad }, ana));
  assert.throws(() => join('ana'), /taken/);
  assert.throws(() => join('=SUM(A1)'));
  assert.throws(() => join('<b>x'));
  assert.throws(() => join('Dee', '12'));
  assert.throws(() => api.call('studentSignIn', { code: '__proto__', name: 'Ana', pin: '1234' }), /class code/);
  assert.throws(() => api.call('me', {}, 'nope'), /sign in/);
  assert.throws(() => api.call('toString', {}, ana), /Unknown/);
  assert.ok(api.call('studentSignIn', { code: code.toLowerCase(), name: ' ANA ', pin: '1234' }).token);
});
test('five wrong PINs lock the account for a minute', () => {
  const { api, code, join, tick } = setup();
  join('Ana');
  const go = pin => api.call('studentSignIn', { code, name: 'Ana', pin });
  for (let i = 0; i < 5; i++) assert.throws(() => go('0000'), /does not match/);
  assert.throws(() => go('1234'), /Wait one minute/);
  tick(61000);
  assert.ok(go('1234').token);
});
test('resetting a PIN or removing a student signs them out; closed classes refuse joins', () => {
  const { api, teacher, join, code } = setup();
  const ana = join('Ana'), { id } = api.call('me', {}, ana);
  api.call('updateStudent', { id, pin: '9999' }, teacher);
  assert.throws(() => api.call('me', {}, ana), /sign in/);
  const again = api.call('studentSignIn', { code, name: 'Ana', pin: '9999' }).token;
  api.call('removeStudent', { id }, teacher);
  assert.throws(() => api.call('me', {}, again), /sign in/);
  api.call('updateClass', { open: false }, teacher);
  assert.throws(() => join('Ben'), /closed/);
});
test('PINs and passwords are never stored or returned as typed', () => {
  const { api, state, teacher, join } = setup();
  join('Ana', '8642');
  assert.doesNotMatch(JSON.stringify(state.classes), /"8642"|long enough/);
  assert.doesNotMatch(JSON.stringify(api.call('classReport', {}, teacher)), /"pin"|"pass"/);
});
test('the server saves across restarts and only serves public files', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wsmr-')), file = path.join(dir, 'c.json');
  const { token } = openStore(file).call('createClass', { className: 'Room', teacherName: 'T', password: 'long enough' });
  const server = createServer(openStore(file)).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (action, body, auth) => fetch(`${base}/api/${action}`, { method: 'POST', headers: { Authorization: `Bearer ${auth}` }, body });
  assert.equal((await (await post('me', '{}', token)).json()).role, 'teacher');
  assert.equal((await post('me', '{}', 'x')).status, 401);
  assert.equal((await post('me', '{bad', token)).status, 400);
  assert.equal((await post('me', 'x'.repeat(30000), token)).status, 413);
  assert.equal((await fetch(base + '/')).status, 200);
  for (const p of ['/..%2fserver.js', '/%2e%2e/data/classes.json', '/../package.json']) assert.equal((await fetch(base + p)).status, 404);
  server.closeAllConnections(); server.close();
  fs.rmSync(dir, { recursive: true });
});
test('a composed song is stored for the teacher, and junk is dropped', () => {
  const { api, teacher, join } = setup();
  const ana = join('Ana');
  const send = tune => api.call('submitScore', { game: 'compose', level: 1, earned: 4, possible: 5, tune }, ana);
  send('13053210'); send('<script>');
  assert.deepEqual(api.call('classReport', {}, teacher).students[0].attempts.map(a => a.tune), ['13053210', undefined]);
});
