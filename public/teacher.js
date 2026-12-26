// The teacher's score report and class controls.
const Teacher = (() => {
  let sort = 'help', openId = null;
  const average = s => { const g = Object.values(s.games); return g.length ? Math.round(g.reduce((t, x) => t + x.average, 0) / g.length) : null; };
  const status = s => { const a = average(s); return a === null ? ['none', 'Not started'] : a >= 80 ? ['ok', 'On track'] : a >= 60 ? ['mid', 'Practicing'] : ['help', 'Needs help']; };
  const tries = s => Object.values(s.games).reduce((t, g) => t + g.tries, 0);
  const day = t => t ? new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Never';
  const percent = ([right, of]) => Math.round(100 * right / of);
  let course = null; // the course for the class grade
  const courseText = s => `${course.unitsPassed(s.best)} of ${course.UNITS.length}`;
  // Missions in the class grade: its course, unit checks and ear training.
  function missionsOf(grade) {
    const list = new Map(), add = ([id, level]) => list.set(`${id}-${level}`, [id, level]), c = Course.of(grade);
    c.UNITS.forEach(u => u.missions.concat(u.extra || []).forEach(add));
    c.check.levels.forEach((_, i) => add([c.check.id, i + 1]));
    [...EarGames.list, EarCourse.workout].forEach(g => add([g.id, grade - 2]));
    return [...list.values()].map(([id, level]) => { const g = GAMES.find(x => x.id === id); return [`${id}-${level}`, `${g.title}: ${g.levels[level - 1].title}`]; });
  }
  const bars = (list, name = skillName) => h('div', { class: 'bars' }, list.map(([key, s]) => h('div', {}, h('span', {}, name(key)),
    h('i', { class: percent(s) < 60 ? 'low' : '' }, h('u', { style: `width:${percent(s)}%` })), h('b', {}, `${percent(s)}%`))));

  // One row per student, for a gradebook.
  function rows(report) {
    const missions = missionsOf(report.grade), played = GAMES.filter(g => report.students.some(s => s.games[g.id]));
    return [['Student', 'Status', 'Total points', `Grade ${report.grade} units passed`, 'Ear workouts passed', ...played.map(g => `${g.title} average %`), ...missions.map(([, title]) => `${title}, best`), 'Missions played', 'Last played'],
      ...report.students.map(s => [s.name, status(s)[1], s.total, Course.of(report.grade).unitsPassed(s.best), EarCourse.workoutsPassed(s.best), ...played.map(g => s.games[g.id]?.average ?? ''), ...missions.map(([key]) => s.best[key] ?? ''), tries(s), s.lastPlayed ? new Date(s.lastPlayed).toLocaleDateString() : ''])];
  }
  const csv = list => list.map(r => r.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n');

  async function open() {
    const report = await Store.call('classReport');
    course = Course.of(report.grade);
    // Skip skills from questions that are no longer in the games.
    for (const s of report.students) s.skills = Object.fromEntries(Object.entries(s.skills).filter(([k]) => skillName(k)));
    const run = work => async () => { try { await work(); await open(); } catch (e) { say(e.message); } };
    const toggle = (label, key) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: report[key], onchange: run(() => Store.call('updateClass', { [key]: !report[key] })) }), label);
    const embedded = self !== top; // downloads are blocked inside an embedded preview

    const order = { help: s => average(s) ?? 101, points: s => -s.total, name: () => 0 }[sort];
    const students = [...report.students].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
    const pooled = {};
    for (const s of report.students) for (const [k, [r, o]] of Object.entries(s.skills)) { const p = pooled[k] ||= [0, 0]; p[0] += r; p[1] += o; }
    const trouble = Object.entries(pooled).filter(([, s]) => s[1] >= 3 && percent(s) < 90).sort((a, b) => percent(a[1]) - percent(b[1])).slice(0, 5);

    const line = s => {
      const [kind, text] = status(s);
      const row = h('tr', {}, h('td', {}, h('button', { class: 'who', 'aria-expanded': String(openId === s.id), onclick: () => { openId = openId === s.id ? null : s.id; open(); } }, face(s.avatar), s.name)),
        h('td', { 'data-l': 'Status' }, h('span', { class: `status ${kind}` }, text)), h('td', { 'data-l': 'Points' }, h('b', {}, s.total.toLocaleString())),
        h('td', { 'data-l': 'Units passed' }, courseText(s)), h('td', { 'data-l': 'Ear workouts' }, `${EarCourse.workoutsPassed(s.best)} of ${EarCourse.GRADES.length}`), h('td', { 'data-l': 'Average' }, average(s) === null ? 'Not yet' : `${average(s)}%`),
        h('td', { 'data-l': 'Played' }, String(tries(s))), h('td', { 'data-l': 'Last' }, day(s.lastPlayed)));
      return openId === s.id ? [row, h('tr', {}, h('td', { colspan: 8 }, detail(s)))] : row;
    };
    const detail = s => h('div', { class: 'stack' },
      h('div', { class: 'detail' },
        h('div', { class: 'stack' }, h('h3', {}, 'Average in each game'), Object.keys(s.games).length ? bars(GAMES.filter(g => s.games[g.id]).map(g => [g.id, [s.games[g.id].average, 100]]), id => GAMES.find(g => g.id === id).title) : h('p', {}, 'No missions played yet.')),
        h('div', { class: 'stack' }, h('h3', {}, `Grade ${report.grade} unit checks`), h('div', {}, course.check.levels.map((l, i) => h('p', {}, `${i + 1 < Course.FINAL ? `${i + 1}. ` : ''}${l.title}: `, s.best[`${course.check.id}-${i + 1}`] === undefined ? 'not yet' : h('b', {}, `${s.best[`${course.check.id}-${i + 1}`]}${s.best[`${course.check.id}-${i + 1}`] >= Course.PASS ? ', passed' : ', try again'}`))))),
        h('div', { class: 'stack' }, h('h3', {}, 'Ear training workouts'), h('div', {}, EarCourse.workout.levels.map((l, i) => { const p = s.best[`workout-${i + 1}`]; return h('p', {}, `${l.title}: `, p === undefined ? 'not yet' : h('b', {}, `${p}${p >= Course.PASS ? ', passed' : ', try again'}`)); }))),
        h('div', { class: 'stack' }, h('h3', {}, 'Skills, weakest first'), Object.keys(s.skills).length ? bars(Object.entries(s.skills).sort((a, b) => percent(a[1]) - percent(b[1])).slice(0, 8)) : h('p', {}, 'No missions played yet.')),
        h('div', { class: 'stack' }, h('h3', {}, 'Latest missions'), h('div', {}, s.attempts.slice(-8).reverse().map(a => {
          const g = GAMES.find(x => x.id === a.game);
          return h('p', {}, `${day(a.at)}: ${g.title}, ${g.levels[a.level - 1]?.title || 'older version'}, ${Math.round(a.points / 10)}% `, a.tune && h('button', { class: 'link', onclick: () => ComposeGame.play(ComposeGame.parse(a.tune), a.level) }, 'Play their song'));
        })))),
      h('div', { class: 'row' },
        h('button', { onclick: () => ask({ title: `New PIN for ${s.name}`, fields: [{ id: 'pin', label: 'New 4-number PIN', inputmode: 'numeric', maxlength: 4, required: true }], action: 'Save PIN', onSave: async v => { await Store.call('updateStudent', { id: s.id, pin: v.pin }); say('PIN changed.'); } }) }, 'Reset PIN'),
        h('button', { onclick: () => ask({ title: `Rename ${s.name}`, fields: [{ id: 'name', label: 'New name', maxlength: 24, required: true, value: s.name }], action: 'Save name', onSave: async v => { await Store.call('updateStudent', { id: s.id, name: v.name }); await open(); } }) }, 'Rename'),
        h('button', { class: 'danger', onclick: () => ask({ title: `Remove ${s.name}?`, text: 'This deletes the student and all of their scores. It cannot be undone.', action: 'Remove student', danger: true, onSave: async () => { await Store.call('removeStudent', { id: s.id }); openId = null; await open(); } }) }, 'Remove')));

    show(h('div', { class: 'stack' },
      h('div', { class: 'top', style: 'margin:0' },
        h('section', { class: 'panel stack' }, h('h2', {}, report.className), h('div', {}, h('p', { class: 'soft' }, 'Class code for students'), h('div', { class: 'codebox' }, report.code)),
          h('label', {}, 'Grade', h('select', { id: 'grade', onchange: e => run(() => Store.call('updateClass', { grade: Number(e.target.value) }))() }, Course.GRADES.map(g => h('option', { value: g, selected: g === report.grade }, `Grade ${g}`)))),
          h('div', {}, toggle('New students can join', 'open'), toggle('Students can see the leaderboard', 'showBoard'))),
        h('section', { class: 'panel stack' }, h('h2', {}, 'Hardest for this class'), trouble.length ? bars(trouble) : h('p', {}, 'Nothing stands out yet. Skills the class gets right less than 90% of the time will show here.'))),
      h('section', { class: 'panel stack' },
        h('div', { class: 'row spread' }, h('h2', {}, 'Student scores'), h('div', { class: 'row' },
          h('div', { class: 'tabs', role: 'group', 'aria-label': 'Sort by' }, [['help', 'Needs help first'], ['points', 'Most points'], ['name', 'Name']].map(([k, t]) => h('button', { 'aria-pressed': String(sort === k), onclick: () => { sort = k; open(); } }, t))))),
        students.length ? h('div', { class: 'scroll' }, h('table', { class: 'report' }, h('thead', {}, h('tr', {}, ['Student', 'Status', 'Points', 'Units passed', 'Ear workouts', 'Average', 'Played', 'Last'].map(t => h('th', {}, t)))), h('tbody', {}, students.flatMap(line))))
          : h('p', {}, `No students yet. Ask them to open this page, choose "I am new" and type the class code ${report.code}.`),
        h('p', { class: 'soft small' }, 'The average gives each game the same weight and counts every try. On track is 80% or more, Practicing is 60% to 79%, and Needs help is below 60%. Points add up each student’s best score on every mission, in any grade.'),
        h('div', { class: 'row' }, h('button', { class: 'go', onclick: run(async () => {}) }, 'Refresh scores'), h('button', { onclick: () => course.guide(open) }, `Grade ${report.grade} guide`), h('button', { onclick: () => EarCourse.guide(open) }, 'Ear training guide'),
          !embedded && h('button', { onclick: () => {
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv(rows(report))], { type: 'text/csv' }));
            h('a', { href: url, download: `music-scores-${report.code}.csv` }).click();
            setTimeout(() => URL.revokeObjectURL(url), 5000);
          } }, 'Download spreadsheet'),
          h('button', { onclick: async () => { try { await navigator.clipboard.writeText(rows(report).map(r => r.join('\t')).join('\n')); say('Copied. Paste it into your gradebook or spreadsheet.'); } catch { say('This browser blocked copying.'); } } }, 'Copy for a spreadsheet'),
          h('button', { class: 'danger', onclick: () => ask({ title: 'Delete this class?', text: 'This deletes the class, every student and every score. It cannot be undone.', fields: [{ id: 'password', label: 'Your teacher password', type: 'password', required: true }], action: 'Delete class', danger: true, onSave: async v => { await Store.call('deleteClass', v); Store.forget(); home(); } }) }, 'Delete class')))));
  }
  return { open, rows, csv, status };
})();
