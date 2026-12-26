// All account, score and leaderboard rules live here. The Node server runs this
// file against data/classes.json; the browser runs the same file against
// localStorage when no server is available ("this device only" mode).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.createBackend = make();
})(typeof self !== 'undefined' ? self : this, function () {
  // game -> number of levels. "check" holds the grade 3 unit checks, and check4 to check8 the ones for grades 4 to 8.
  const GAMES = { rhythm: 8, beats: 8, notes: 8, echo: 8, ears: 3, signals: 8, instruments: 8, form: 8, composers: 8, compose: 8, launcher: 8, defense: 1, jam: 37,
    check: 10, check4: 10, check5: 10, check6: 10, check7: 10, check8: 10,
    intervals: 6, chords: 6, solfa: 6, dictation: 6, melody: 6, scales: 6, harmony: 6, workout: 6 };
  const cleanGrade = value => Number.isInteger(Number(value)) && value >= 3 && value <= 8 ? Number(value) : 3;
  const MAX_POINTS = 1000;
  const SESSION_MS = 12 * 3600 * 1000;
  const MAX_STUDENTS = 200;
  const MAX_ATTEMPTS = 500; // newest kept per student
  const AVATARS = ['rocket', 'roadrunner', 'lizard', 'yucca', 'radar', 'moon', 'oryx', 'star'];
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0, 1

  class ApiError extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
  }
  const fail = (message, status) => { throw new ApiError(message, status); };

  // platform: { hash(secret) -> string, verify(secret, stored) -> bool,
  //             token() -> string, digest(token) -> string, random(n) -> int }
  return function createBackend({ state, save, platform, now = Date.now }) {
    state.classes ||= {};
    state.sessions ||= {};
    const failures = new Map();

    const cleanName = (value, label) => {
      const name = String(value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
      if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'-]{0,23}$/u.test(name))
        fail(`${label} can use letters, numbers and spaces, up to 24 characters.`);
      return name;
    };
    const cleanPin = pin => /^\d{4}$/.test(String(pin ?? '')) ? String(pin) : fail('A PIN is 4 numbers.');
    const cleanPassword = value => {
      const password = String(value ?? '');
      if (password.length < 8 || password.length > 100) fail('Use a password with at least 8 characters.');
      return password;
    };
    const cleanAvatar = avatar => AVATARS.includes(avatar) ? avatar : AVATARS[0];
    const sameName = (a, b) => a.toLocaleLowerCase('en') === b.toLocaleLowerCase('en');

    function findClass(code) {
      const key = String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!/^[A-Z0-9]{6}$/.test(key) || !Object.hasOwn(state.classes, key))
        fail('We could not find that class code. Check it with your teacher.', 404);
      return { code: key, cls: state.classes[key] };
    }

    // Five wrong tries lock that one account for a minute.
    function guarded(key, check) {
      const t = now();
      const entry = failures.get(key);
      if (entry && entry.count >= 5 && t - entry.at < 60000) fail('Too many tries. Wait one minute and try again.', 429);
      if (check()) { failures.delete(key); return; }
      if (failures.size > 5000) failures.clear();
      failures.set(key, { count: entry && t - entry.at < 60000 ? entry.count + 1 : 1, at: t });
      fail('That does not match. Try again.', 401);
    }

    function startSession(code, studentId) {
      const t = now();
      for (const [key, s] of Object.entries(state.sessions)) if (s.expires < t) delete state.sessions[key];
      const token = platform.token();
      state.sessions[platform.digest(token)] = { code, studentId, expires: t + SESSION_MS };
      return token;
    }
    function endSessions(match) {
      for (const [key, s] of Object.entries(state.sessions)) if (match(s)) delete state.sessions[key];
    }

    function session(token) {
      const key = platform.digest(String(token ?? ''));
      const s = Object.hasOwn(state.sessions, key) ? state.sessions[key] : null;
      if (!s || s.expires < now() || !state.classes[s.code]) fail('Please sign in again.', 401);
      const cls = state.classes[s.code];
      const student = s.studentId ? cls.students[s.studentId] : null;
      if (s.studentId && !student) fail('Please sign in again.', 401);
      return { key, code: s.code, cls, student, studentId: s.studentId };
    }
    const asStudent = token => { const s = session(token); return s.student ? s : fail('Students only.', 403); };
    const asTeacher = token => { const s = session(token); return s.student ? fail('Teachers only.', 403) : s; };
    const pickStudent = (cls, id) =>
      Object.hasOwn(cls.students, String(id)) ? cls.students[id] : fail('That student is not in this class.', 404);

    // Best score per mission. Totals add up bests, so replaying can only help.
    function bests(student) {
      const best = {};
      for (const a of student.attempts) {
        const key = `${a.game}-${a.level}`;
        best[key] = Math.max(best[key] || 0, a.points);
      }
      for (const [key, points] of Object.entries(student.best || {})) best[key] = Math.max(best[key] || 0, points);
      return best;
    }
    const total = (best, game) =>
      Object.entries(best).reduce((sum, [key, p]) => sum + (!game || key.startsWith(game + '-') ? p : 0), 0);

    const profile = (code, cls, id, student) => ({
      role: 'student', code, className: cls.name, id, name: student.name, avatar: student.avatar,
      best: bests(student), total: total(bests(student)), showBoard: cls.showBoard, grade: cls.grade || 3,
    });

    function report(student) {
      const games = {}, skills = {};
      for (const a of student.attempts) {
        const g = games[a.game] ||= { tries: 0, sum: 0 };
        g.tries++; g.sum += a.points / MAX_POINTS;
        for (const [skill, [right, of]] of Object.entries(a.skills)) {
          const s = skills[skill] ||= [0, 0];
          s[0] += right; s[1] += of;
        }
      }
      for (const g of Object.values(games)) { g.average = Math.round(100 * g.sum / g.tries); delete g.sum; }
      return { games, skills };
    }

    const actions = {
      createClass({ className, teacherName, password, grade }) {
        const name = cleanName(className, 'A class name');
        const teacher = cleanName(teacherName, 'Your name');
        const pass = platform.hash(cleanPassword(password));
        let code;
        do code = Array.from({ length: 6 }, () => CODE_CHARS[platform.random(CODE_CHARS.length)]).join('');
        while (Object.hasOwn(state.classes, code));
        state.classes[code] = { name, teacher, pass, grade: cleanGrade(grade), open: true, showBoard: true, created: now(), students: {} };
        const token = startSession(code, null);
        save();
        return { token, code };
      },
      teacherSignIn({ code, password }) {
        const found = findClass(code);
        guarded(`teacher:${found.code}`, () => platform.verify(String(password ?? '').slice(0, 100), found.cls.pass));
        const token = startSession(found.code, null);
        save();
        return { token, code: found.code };
      },
      joinClass({ code, name, avatar, pin }) {
        const found = findClass(code);
        if (!found.cls.open) fail('This class is closed to new students. Ask your teacher.', 403);
        const clean = cleanName(name, 'A name');
        const students = found.cls.students;
        if (Object.values(students).some(s => sameName(s.name, clean)))
          fail('That name is taken in this class. Sign in, or add a letter to your name.', 409);
        if (Object.keys(students).length >= MAX_STUDENTS) fail('This class is full.', 403);
        const id = 's' + platform.token().slice(0, 12);
        students[id] = { name: clean, avatar: cleanAvatar(avatar), pin: platform.hash(cleanPin(pin)), joined: now(), attempts: [], best: {} };
        const token = startSession(found.code, id);
        save();
        return { token };
      },
      studentSignIn({ code, name, pin }) {
        const found = findClass(code);
        const clean = String(name ?? '').normalize('NFC').trim().replace(/\s+/g, ' ').slice(0, 24);
        const match = Object.entries(found.cls.students).find(([, s]) => sameName(s.name, clean));
        guarded(`student:${found.code}:${clean.toLocaleLowerCase('en')}`,
          () => !!match && platform.verify(String(pin ?? '').slice(0, 4), match[1].pin));
        const token = startSession(found.code, match[0]);
        save();
        return { token };
      },
      signOut(_, token) {
        const s = session(token);
        delete state.sessions[s.key];
        save();
        return {};
      },
      me(_, token) {
        const s = session(token);
        if (s.student) return profile(s.code, s.cls, s.studentId, s.student);
        return { role: 'teacher', code: s.code, className: s.cls.name, name: s.cls.teacher, grade: s.cls.grade || 3 };
      },
      updateMe({ avatar, pin }, token) {
        const s = asStudent(token);
        const newPin = pin ? platform.hash(cleanPin(pin)) : null;
        if (avatar) s.student.avatar = cleanAvatar(avatar);
        if (newPin) s.student.pin = newPin;
        save();
        return profile(s.code, s.cls, s.studentId, s.student);
      },
      submitScore({ game, level, earned, possible, skills, tune }, token) {
        const s = asStudent(token);
        if (!Object.hasOwn(GAMES, String(game)) || !Number.isInteger(level) || level < 1 || level > GAMES[game]) fail('Unknown mission.');
        if (!Number.isFinite(earned) || !Number.isFinite(possible) || possible <= 0 || possible > 500 || earned < 0 || earned > possible)
          fail('That score does not add up.');
        const cleanSkills = {};
        for (const [key, value] of Object.entries(skills || {}).slice(0, 40)) {
          if (!/^[a-z0-9-]{1,30}$/i.test(key) || !Array.isArray(value)) continue;
          const [right, of] = value;
          if (Number.isFinite(right) && Number.isFinite(of) && of > 0 && of <= 500 && right >= 0 && right <= of) cleanSkills[key] = [right, of];
        }
        const points = Math.round(MAX_POINTS * earned / possible);
        const before = bests(s.student);
        const key = `${game}-${level}`;
        s.student.best = { ...before, [key]: Math.max(before[key] || 0, points) };
        const attempt = { at: now(), game, level, points, skills: cleanSkills };
        if (game === 'compose' && /^[0-8]{4,32}$/.test(String(tune))) attempt.tune = String(tune); // one digit per beat, 0 is a rest
        s.student.attempts.push(attempt);
        s.student.attempts = s.student.attempts.slice(-MAX_ATTEMPTS);
        save();
        return { points, isBest: points > (before[key] || 0), profile: profile(s.code, s.cls, s.studentId, s.student) };
      },
      leaderboard({ game }, token) {
        const s = session(token);
        if (game && !Object.hasOwn(GAMES, String(game))) fail('Unknown game.');
        if (s.student && !s.cls.showBoard) return { hidden: true, rows: [] };
        const rows = Object.entries(s.cls.students)
          .map(([id, st]) => ({ name: st.name, avatar: st.avatar, points: total(bests(st), game), me: id === s.studentId }))
          .filter(r => r.points > 0)
          .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
        rows.forEach((r, i) => { r.rank = i && rows[i - 1].points === r.points ? rows[i - 1].rank : i + 1; });
        return { hidden: false, rows: rows.filter((r, i) => !s.student || i < 10 || r.me) };
      },
      classReport(_, token) {
        const { code, cls } = asTeacher(token);
        return {
          code, className: cls.name, teacher: cls.teacher, open: cls.open, showBoard: cls.showBoard, grade: cls.grade || 3,
          students: Object.entries(cls.students).map(([id, s]) => ({
            id, name: s.name, avatar: s.avatar, best: bests(s), total: total(bests(s)), ...report(s),
            lastPlayed: s.attempts.length ? s.attempts[s.attempts.length - 1].at : null,
            attempts: s.attempts.map(({ at, game, level, points, tune }) => ({ at, game, level, points, tune })),
          })).sort((a, b) => a.name.localeCompare(b.name)),
        };
      },
      updateClass({ open, showBoard, grade }, token) {
        const { cls } = asTeacher(token);
        if (typeof open === 'boolean') cls.open = open;
        if (typeof showBoard === 'boolean') cls.showBoard = showBoard;
        if (grade !== undefined) cls.grade = cleanGrade(grade);
        save();
        return { open: cls.open, showBoard: cls.showBoard, grade: cls.grade || 3 };
      },
      updateStudent({ id, name, pin }, token) {
        const { cls, code } = asTeacher(token);
        const student = pickStudent(cls, id);
        const newName = name === undefined ? student.name : cleanName(name, 'A name');
        if (Object.entries(cls.students).some(([other, s]) => other !== id && sameName(s.name, newName))) fail('Another student has that name.', 409);
        const newPin = pin ? platform.hash(cleanPin(pin)) : null;
        student.name = newName;
        if (newPin) {
          student.pin = newPin;
          endSessions(s => s.code === code && s.studentId === id);
          failures.delete(`student:${code}:${newName.toLocaleLowerCase('en')}`);
        }
        save();
        return {};
      },
      removeStudent({ id }, token) {
        const { cls, code } = asTeacher(token);
        pickStudent(cls, id);
        delete cls.students[id];
        endSessions(s => s.code === code && s.studentId === id);
        save();
        return {};
      },
      deleteClass({ password }, token) {
        const { cls, code } = asTeacher(token);
        guarded(`teacher:${code}`, () => platform.verify(String(password ?? '').slice(0, 100), cls.pass));
        delete state.classes[code];
        endSessions(s => s.code === code);
        save();
        return {};
      },
    };

    return {
      call(action, body, token) {
        if (!Object.hasOwn(actions, String(action))) fail('Unknown request.', 404);
        return actions[action](body && typeof body === 'object' ? body : {}, token);
      },
      setTeacherPassword(code, password) {
        const found = findClass(code);
        found.cls.pass = platform.hash(cleanPassword(password));
        endSessions(s => s.code === found.code && !s.studentId);
        save();
      },
    };
  };
});
