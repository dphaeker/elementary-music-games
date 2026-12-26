// The Workshop runs missions made of tasks that students play or build, instead of picking an answer from a list.
// A task is { skill, prompt, explain, hint, hear, slow, figure, worth, fact, skills, board }. hear and slow are phrases for Sound.phrase.
// fact: something to read once the task is over. skills: on a staff, one skill for each note.
  // A board is plain data with a `type`. Each type below has:
//   first(b): the state at the start      solved(b): a right state      mark(b, state): 0 to 1, where 1 is right
//   ready(b, state): can it be checked?   sound(b, state): what the student built, as a phrase
//   make(b, state, changed): the element, with flag(on) to point at what is wrong
// Live boards (the ones with run) are played in real time and report one result at the end.
const Workshop = (() => {
  const INK = '#14264a', SUN = '#ffc929', RED = '#d5331f', BLUE = '#1d74b8', GREEN = '#17734a';
  const COLORS = [RED, '#b45309', '#8a6d00', GREEN, '#0f7285', BLUE, '#5b45a8', '#a3307a'];
  const WORTH = [1, 0.7, 0.4]; // for getting it on the first, second and third check
  const play = phrase => { Sound.start(); Sound.stop(); Sound.phrase(phrase); };
  const lengthOf = phrase => phrase.reduce((end, [, at, length]) => Math.max(end, at + length), 0);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const share = (a, b) => b.length ? b.filter((x, i) => a[i] === x).length / b.length : 0;
  const pad = (n, value) => Array.from({ length: n }, () => value);
  const TYPES = {};

  // ---- Pads: play notes or chords by ear. b: { keys: [{ label, notes, dark }], given, answer, set, gap }. ----
  // answer lists the places of the keys. The first `given` of them are filled in. With set, the keys sound together and order does not matter.
  TYPES.pads = {
    first: b => b.answer.slice(0, b.given || 0), solved: b => [...b.answer], ready: (b, s) => b.set ? s.length > (b.given || 0) : s.length === b.answer.length,
    mark: (b, s) => b.set ? b.answer.filter(k => s.includes(k)).length / Math.max(s.length, b.answer.length) : share(s, b.answer),
    sound: (b, s) => b.set ? [[s.flatMap(k => b.keys[k].notes), 0, 1.5, 0.16]] : s.map((k, i) => [b.keys[k].notes, i * (b.gap || 0.6), (b.gap || 0.6) * 1.05, [].concat(b.keys[k].notes).length > 1 ? 0.14 : 0.3]),
    make(b, s, changed) {
      const slots = h('div', { class: 'slots' }), given = b.given || 0;
      const tap = k => {
        Sound.start(); Sound.stop(); Sound.phrase([[b.keys[k].notes, -0.08, 0.7, [].concat(b.keys[k].notes).length > 1 ? 0.14 : 0.3]]);
        const at = s.indexOf(k);
        if (b.set && at >= given) s.splice(at, 1);
        else if (b.set && at >= 0) return;
        else if (b.set || s.length < b.answer.length) s.push(k);
        draw(); changed();
      };
      const buttons = b.keys.map((key, k) => h('button', { class: key.dark ? 'dark' : '', style: `height:${b.flat ? 100 : 46 + 54 * k / Math.max(1, b.keys.length - 1)}%;background:${key.dark ? INK : COLORS[Math.round(k * 7 / Math.max(1, b.keys.length - 1))]}`, onclick: () => tap(k) }, key.label));
      const undo = h('button', { onclick: () => { if (s.length > given) s.pop(); draw(); changed(); } }, 'Undo');
      function draw(flags) {
        slots.replaceChildren(...pad(b.set ? Math.max(1, s.length) : b.answer.length, 0).map((_, i) => h('span', { class: `slot${i < given ? ' given' : ''}${flags && s[i] !== undefined ? flags(i) ? ' ok' : ' off' : ''}` }, s[i] === undefined ? '' : b.keys[s[i]].label)));
        buttons.forEach((x, k) => x.classList.toggle('lit', Boolean(b.set) && s.includes(k)));
        undo.disabled = s.length <= given;
      }
      draw();
      return { el: h('div', { class: 'stack' }, h('div', { class: 'row' }, slots, undo), h('div', { class: `pads keyrow${b.keys.length > 9 ? ' many' : ''}` }, buttons)), draw, flag: () => draw(i => b.set ? b.answer.includes(s[i]) : s[i] === b.answer[i]),
        key: e => { const k = Number(e.key) - 1; if (b.keys[k] && b.keys.length < 10) { tap(k); return true; } } };
    },
  };

  // ---- Staff: put notes on lines and spaces. b: { clef, low, high, start, answer, any, fixed, signs, startSigns, answerSigns, names, sharpen }. ----
  // Places are counted in letters, so C4 is 28. any: every octave counts. signs: each note can get a sharp or a flat (1 or -1).
  const placeOf = name => Number(name.at(-1)) * 7 + 'CDEFGAB'.indexOf(name[0]), nameOf = place => 'CDEFGAB'[place % 7] + Math.floor(place / 7);
  const midiOf = (place, sign = 0) => 12 * (Math.floor(place / 7) + 1) + [0, 2, 4, 5, 7, 9, 11][place % 7] + sign;
  TYPES.staff = {
    first: b => ({ places: b.start ? [...b.start] : pad(b.answer.length, Math.round((b.low + b.high) / 2)), signs: b.startSigns ? [...b.startSigns] : pad(b.answer.length, 0) }),
    solved: b => ({ places: [...b.answer], signs: b.answerSigns ? [...b.answerSigns] : pad(b.answer.length, 0) }), ready: () => true,
    right: (b, s, i) => (b.any ? s.places[i] % 7 === b.answer[i] % 7 : s.places[i] === b.answer[i]) && (!b.signs || s.signs[i] === b.answerSigns[i]),
    mark: (b, s) => b.answer.filter((_, i) => TYPES.staff.right(b, s, i)).length / b.answer.length,
    signAt: (b, s, i) => b.sharpen?.includes('CDEFGAB'[s.places[i] % 7]) ? 1 : s.signs[i],
    sound: (b, s) => s.places.map((p, i) => [midiOf(p, TYPES.staff.signAt(b, s, i)), i * 0.5, 0.52]),
    make(b, s, changed) {
      const n = b.answer.length, space = 16, gap = Math.min(90, 560 / n), width = 110 + n * gap, base = placeOf(b.clef === 'bass' ? 'G2' : 'E4'), reach = Math.max(b.high - base - 8, base - b.low, 3), height = space * (4 + reach + 5.5);
      const picture = h('div', { class: 'figure staffboard' }), bottom = height / 2 + 2 * space;
      let flagged = null, moving = -1;
      const hear = i => { Sound.start(); Sound.stop(); Sound.phrase([[midiOf(s.places[i], TYPES.staff.signAt(b, s, i)), -0.08, 0.6]]); };
      function draw() {
        picture.innerHTML = Notation.staff(b.clef, s.places.map((p, i) => { const sign = TYPES.staff.signAt(b, s, i); return { name: nameOf(p), mark: sign ? sign > 0 ? 'sharp' : 'flat' : null, x: 100 + i * gap, fill: flagged ? TYPES.staff.right(b, s, i) ? GREEN : RED : INK }; }), { width, height, space }).html;
      }
      const set = (i, place) => { const p = Math.max(b.low, Math.min(b.high, place)); if (p === s.places[i]) return; s.places[i] = p; flagged = null; draw(); hear(i); changed(); };
      const spot = e => { const box = picture.firstChild.getBoundingClientRect(), k = width / box.width; return [Math.max(0, Math.min(n - 1, Math.round(((e.clientX - box.left) * k - 110) / gap))), base + Math.round((bottom - (e.clientY - box.top) * k) / (space / 2))]; };
      if (!b.fixed) {
        picture.addEventListener('pointerdown', e => { const [i, p] = spot(e); moving = i; picture.setPointerCapture(e.pointerId); e.preventDefault(); set(i, p); });
        picture.addEventListener('pointermove', e => { if (moving >= 0) set(moving, spot(e)[1]); });
        for (const type of ['pointerup', 'pointercancel']) picture.addEventListener(type, () => { moving = -1; });
      }
      const sign = (i, by) => { s.signs[i] = s.signs[i] === by ? 0 : by; flagged = null; draw(); hear(i); changed(); };
      const columns = h('div', { class: 'columns', style: `grid-template-columns:${100 - gap * 0.35}fr repeat(${n},${gap}fr) ${10 + gap * 0.35}fr` }, h('span'), s.places.map((_, i) => h('div', {}, b.names && h('b', {}, b.names[i]),
        !b.fixed && [h('button', { 'aria-label': `Note ${i + 1} up`, onclick: () => set(i, s.places[i] + 1) }, '▲'), h('button', { 'aria-label': `Note ${i + 1} down`, onclick: () => set(i, s.places[i] - 1) }, '▼')],
        b.signs && [h('button', { 'aria-label': `Sharp on note ${i + 1}`, onclick: () => sign(i, 1) }, '♯'), h('button', { 'aria-label': `Flat on note ${i + 1}`, onclick: () => sign(i, -1) }, '♭')])));
      draw();
      return { el: h('div', { class: `stack tight${b.fixed ? ' fixed' : ''}` }, picture, columns), draw, flag: () => { flagged = true; draw(); } };
    },
  };

  // ---- Rhythm train: load note blocks until the measure is full. b: { capacity, tray, answer, exact, must, sounds, unit, signature }. ----
  // With an answer, the notes must start at the same times. Without one, the blocks must fill the measure and follow exact (how many blocks), sounds (how many notes are heard) and must (a block to use).
  const CELLS = { q: [1], ee: [0.5, 0.5], e: [0.5], h: [2], dh: [3], w: [4], r: [1], hr: [2], dq: [1.5], eee: [0.5, 0.5, 0.5], ssss: [0.25, 0.25, 0.25, 0.25], ess: [0.5, 0.25, 0.25], sse: [0.25, 0.25, 0.5], dqe: [1.5, 0.5], eqe: [0.5, 1, 0.5], trip: [1 / 3, 1 / 3, 1 / 3], des: [0.75, 0.25] };
  const CELL_NAMES = { q: 'quarter note', ee: 'two eighth notes', e: 'eighth note', h: 'half note', dh: 'dotted half note', w: 'whole note', r: 'quarter rest', hr: 'half rest', dq: 'dotted quarter note', eee: 'three eighth notes', ssss: 'four sixteenth notes', ess: 'an eighth and two sixteenths', sse: 'two sixteenths and an eighth', dqe: 'dotted quarter and eighth', eqe: 'eighth, quarter, eighth', trip: 'triplet', des: 'dotted eighth and sixteenth' };
  const beatsIn = cell => Math.round(CELLS[cell].reduce((a, b) => a + b, 0) * 100) / 100, total = cells => cells.reduce((n, c) => n + beatsIn(c), 0);
  const isRest = cell => cell === 'r' || cell === 'hr';
  function starts(cells) { let at = 0; return cells.flatMap(c => CELLS[c].map(length => { const n = { at, length, rest: isRest(c) }; at += length; return n; })).filter(n => !n.rest); }
  const onsets = cells => starts(cells).map(n => n.at.toFixed(2));
  function cellPicture(cell) {
    const S = 11, Y = 52, list = CELLS[cell];
    let at = 0; const notes = list.map(length => { const n = { at, length }; at += length; return n; });
    if (['ee', 'eee', 'ssss', 'ess', 'sse', 'trip', 'des'].includes(cell)) { const wide = 26 * list.length + 14; return svg(wide, 64, Notation.group(notes, t => 6 + t / at * (26 * list.length + 2), Y, S), CELL_NAMES[cell]); }
    const names = { 0.5: 'eighth', 1: 'quarter', 1.5: 'dotted-quarter', 2: 'half', 3: 'dotted-half', 4: 'whole' };
    return svg(24 + 32 * list.length, 64, list.map((n, i) => Notation.symbol(cell === 'r' ? 'quarter-rest' : cell === 'hr' ? 'half-rest' : names[n], 10 + i * 34, cell === 'r' ? Y - S : Y - (cell === 'hr' ? 10 : 0), S)).join(''), CELL_NAMES[cell]);
  }
  const rhythmSound = (cells, { beat = 0.62, unit = 1, count = 0, capacity = total(cells) } = {}) => [...pad(Math.round((count + capacity) / unit), 0).map((_, i) => ['tick', i * unit * beat, 0.05]), ...starts(cells).map(n => [67, (count + n.at) * beat, Math.max(0.1, n.length * beat * 0.92), 0.4])];
  TYPES.train = {
    first: () => [], solved: b => [...(b.answer || b.example)], ready: (b, s) => Math.abs(total(s) - b.capacity) < 0.02,
    mark: (b, s) => {
      if (Math.abs(total(s) - b.capacity) > 0.02) return 0;
      if (b.answer) { const mine = onsets(s), want = onsets(b.answer); return same(mine, want) ? 1 : want.filter(t => mine.includes(t)).length / Math.max(mine.length, want.length) * 0.9; }
      return (!b.exact || s.length === b.exact) && (!b.sounds || starts(s).length === b.sounds) && (!b.must || s.includes(b.must)) ? 1 : 0.5;
    },
    sound: (b, s) => rhythmSound(s, { unit: b.unit || 1, capacity: b.capacity }),
    make(b, s, changed) {
      const track = h('div', { class: 'track' }), left = h('p', { class: 'small soft' }), unit = b.unit || 1;
      let flagged = false;
      const count = n => `${Math.round(n / unit * 100) / 100} ${unit === 0.5 ? 'eighth-note count' : 'beat'}${Math.abs(n / unit - 1) < 0.01 ? '' : 's'}`;
      function draw() {
        let at = 0; const good = b.answer ? onsets(b.answer) : null;
        track.replaceChildren(...pad(Math.round(b.capacity / unit) - 1, 0).map((_, i) => h('i', { style: `left:${(i + 1) * unit / b.capacity * 100}%` })), ...s.map((c, i) => {
          const from = at, mine = starts([c]).map(n => (n.at + from).toFixed(2)); at += beatsIn(c);
          const next = at, wanted = good ? good.filter(t => t > from - 0.01 && t < next - 0.01) : [];
          return h('button', { class: `car${isRest(c) ? ' rest' : ''}${flagged && good ? same(mine, wanted) ? ' ok' : ' off' : ''}`, style: `width:${beatsIn(c) / b.capacity * 100}%`, 'aria-label': `Take out ${CELL_NAMES[c]}`, html: cellPicture(c), onclick: () => { s.splice(i, 1); flagged = false; draw(); changed(); } });
        }));
        const more = b.capacity - total(s);
        left.textContent = more > 0.01 ? `${s.length ? 'Room left' : 'Room'}: ${count(more)}. Tap a block to load it. Tap a loaded block to take it out.` : `Full! ${s.length} block${s.length === 1 ? '' : 's'}, ${starts(s).length} notes to hear.`;
        blocks.forEach((x, i) => { x.disabled = beatsIn(b.tray[i]) > more + 0.01; });
      }
      const blocks = b.tray.map(c => h('button', { 'aria-label': CELL_NAMES[c], html: cellPicture(c), onclick: () => { Sound.start(); Sound.drum(); s.push(c); flagged = false; draw(); changed(); } }));
      draw();
      return { el: h('div', { class: 'stack' }, h('div', { class: 'row nowrap' }, b.signature && h('div', { class: 'timesig', html: `<b>${b.signature[0]}</b><b>${b.signature[1]}</b>` }), track), left, h('div', { class: 'tray' }, blocks)), draw, flag: () => { flagged = true; draw(); } };
    },
  };

  // ---- Tiles: put pieces in order. b: { tiles: [{ id, label, html, phrase, color, twin }], answer: [ids], given, repeat, captions }. ----
  // repeat: a tile can be used many times. twin: tiles with the same twin can stand in for each other.
  const tileOf = (b, id) => b.tiles.find(t => t.id === id), twin = (b, id) => { const t = tileOf(b, id); return t ? t.twin ?? t.id : null; };
  TYPES.tiles = {
    first: b => b.answer.slice(0, b.given || 0), solved: b => [...b.answer], ready: (b, s) => s.length === b.answer.length, mark: (b, s) => share(s.map(id => twin(b, id)), b.answer.map(id => twin(b, id))),
    sound: (b, s) => { let at = 0; return s.flatMap(id => { const phrase = tileOf(b, id).phrase || [], from = at; at += lengthOf(phrase) + (b.breath ?? 0.05); return phrase.map(([n, t, l, v]) => [n, from + t, l, v]); }); },
    make(b, s, changed) {
      const slots = h('div', { class: 'slots order' }), tray = h('div', { class: 'tray' }), given = b.given || 0, look = t => t.html ? { html: t.html + (t.label ? `<span>${t.label}</span>` : '') } : {};
      let flagged = false;
      function draw() {
        slots.replaceChildren(...b.answer.map((want, i) => { const t = s[i] !== undefined && tileOf(b, s[i]);
          return h('div', { class: 'cell' }, b.captions && h('small', {}, b.captions[i]), t ? h('button', { class: `tile${flagged ? twin(b, s[i]) === twin(b, want) ? ' ok' : ' off' : ''}`, disabled: i < given, 'aria-label': `Take out ${t.label || t.name || t.id}`, style: t.color ? `background:${t.color}` : '', onclick: () => { s.splice(i, 1); flagged = false; draw(); changed(); }, ...look(t) }, t.html ? '' : t.label) : h('span', { class: 'tile empty' }, String(i + 1))); }));
        tray.replaceChildren(...b.tiles.map((t, i) => h('div', { class: 'piece' }, h('button', { class: 'tile', 'aria-label': `Use ${t.label || t.name || `piece ${i + 1}`}`, disabled: s.length >= b.answer.length || (!b.repeat && s.includes(t.id)), style: t.color ? `background:${t.color}` : '', onclick: () => { Sound.start(); Sound.drum(); s.push(t.id); flagged = false; draw(); changed(); }, ...look(t) }, t.html ? '' : t.label),
          t.phrase && h('button', { class: 'ear', 'aria-label': `Hear ${t.label || `piece ${i + 1}`}`, onclick: () => play(t.phrase) }, 'Hear'))));
      }
      draw();
      return { el: h('div', { class: 'stack' }, slots, h('p', { class: 'small soft' }, 'Tap a piece to put it in the next space. Tap it again up here to take it out.'), tray), draw, flag: () => { flagged = true; draw(); } };
    },
  };

  // ---- Painter: draw how each note is played. b: { lanes: [{ id, name, rows: [labels], start }], answer: { id: [...] }, rule, sound }. ----
  // rule(state) gives 0 to 1. Without it, the state must match the answer.
  const copy = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v]]));
  TYPES.paint = {
    first: b => Object.fromEntries(b.lanes.map(l => [l.id, [...l.start]])), solved: b => copy(b.answer), ready: () => true,
    mark: (b, s) => b.rule ? b.rule(s) : b.lanes.reduce((n, l) => n + share(s[l.id], b.answer[l.id]), 0) / b.lanes.length, sound: (b, s) => b.sound(s),
    make(b, s, changed) {
      const lanes = b.lanes.map(l => {
        const rows = l.rows.length, n = l.start.length, grid = h('div', { class: 'canvas', role: 'group', 'aria-label': l.name, style: `grid-template-columns:repeat(${n},1fr)` });
        const columns = s[l.id].map((_, i) => { const bar = h('i'), c = h('button', { 'aria-label': '', onkeydown: e => { const by = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (by) { e.preventDefault(); set(i, s[l.id][i] + by); } } }, bar); return { c, bar }; });
        grid.append(...columns.map(x => x.c));
        const drawLane = () => columns.forEach(({ c, bar }, i) => { const v = s[l.id][i]; bar.style.height = `${(l.dots ? 1 : v + 1) / rows * 100}%`; bar.style.bottom = l.dots ? `${v / rows * 100}%` : '0'; c.setAttribute('aria-label', `${l.name}, note ${i + 1}: ${l.rows[v] || v + 1}`); });
        const set = (i, v) => { const x = Math.max(0, Math.min(rows - 1, v)); if (s[l.id][i] === x || l.locked?.[i]) return; s[l.id][i] = x; columns[i].c.classList.remove('off'); drawLane(); changed(); };
        let on = false;
        const paint = e => { const box = grid.getBoundingClientRect(); set(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - box.left) / box.width * n))), Math.floor((box.bottom - e.clientY) / box.height * rows)); };
        grid.addEventListener('pointerdown', e => { on = true; grid.setPointerCapture(e.pointerId); paint(e); }); grid.addEventListener('pointermove', e => { if (on) paint(e); });
        for (const type of ['pointerup', 'pointercancel']) grid.addEventListener(type, () => { on = false; });
        const names = h('div', { class: 'rows' }, l.rows.map((text, v) => l.plain ? h('span', {}, text) : h('button', { 'aria-label': `Set every note to ${text}`, onclick: () => { for (let i = 0; i < n; i++) set(i, v); } }, text)).reverse());
        drawLane();
        return { drawLane, flag: () => columns.forEach((x, i) => x.c.classList.toggle('off', s[l.id][i] !== b.answer[l.id][i])), el: h('div', { class: 'lane' }, h('b', {}, l.name), names, h('div', { class: 'sheetbox' }, l.marks && h('div', { class: 'marks', style: `grid-template-columns:repeat(${n},1fr)` }, l.marks.map(m => h('span', { html: m || '' }))), grid)) };
      });
      const draw = () => lanes.forEach(l => l.drawLane());
      return { el: h('div', { class: 'stack painter' }, lanes.map(l => l.el)), draw, flag: () => { if (!b.rule) lanes.forEach(l => l.flag()); } };
    },
  };

  // ---- Mixing desk: set switches and sliders. b: { controls: [{ id, label, options: [labels], slider }], start, answer, sound, view }. null in start means nothing is picked yet. ----
  TYPES.mix = {
    first: b => ({ ...b.start }), solved: b => ({ ...b.answer }), ready: (b, s) => b.controls.every(c => s[c.id] !== null), mark: (b, s) => b.controls.filter(c => s[c.id] === b.answer[c.id]).length / b.controls.length, sound: (b, s) => b.sound(s),
    make(b, s, changed) {
      const view = h('div', { class: 'figure view' }), show = () => { if (b.view) view.innerHTML = b.view(s); };
      const rows = b.controls.map(c => {
        const text = h('output', {}), set = v => { if (s[c.id] === v) return; s[c.id] = v; update(); changed(true); };
        const slider = c.slider && h('input', { type: 'range', min: 0, max: c.options.length - 1, step: 1, value: s[c.id], 'aria-label': c.label, oninput: e => set(Number(e.target.value)) });
        const buttons = c.slider ? [] : c.options.map((o, v) => h('button', { onclick: () => set(v) }, o));
        const update = () => { buttons.forEach((x, v) => x.setAttribute('aria-pressed', String(s[c.id] === v))); if (slider) { slider.value = s[c.id]; text.textContent = c.options[s[c.id]]; } row.classList.remove('off'); show(); };
        const row = h('div', { class: 'knob' }, h('b', {}, c.label), slider ? h('div', { class: 'slide' }, slider, text) : h('div', { class: 'tabs' }, buttons));
        update();
        return { row, update, c };
      });
      show();
      return { el: h('div', { class: 'stack' }, b.view && view, rows.map(r => r.row)), draw: () => rows.forEach(r => r.update()), flag: () => rows.forEach(r => r.row.classList.toggle('off', s[r.c.id] !== b.answer[r.c.id])) };
    },
  };

  // ---- Crew: put the right players on the stage. b: { pool: [{ id, label, html, quiet }], answer: { id: how many } }. ----
  const tally = list => list.reduce((n, id) => ({ ...n, [id]: (n[id] || 0) + 1 }), {});
  TYPES.crew = {
    first: () => [], solved: b => Object.entries(b.answer).flatMap(([id, n]) => pad(n, id)), ready: (b, s) => s.length > 0,
    mark: (b, s) => { const mine = tally(s), want = Object.values(b.answer).reduce((a, n) => a + n, 0); return Object.entries(b.answer).reduce((n, [id, k]) => n + Math.min(k, mine[id] || 0), 0) / Math.max(want, s.length); }, sound: () => [],
    make(b, s, changed) {
      const stage = h('div', { class: 'stagebox' }), who = id => b.pool.find(p => p.id === id);
      let flagged = false;
      const face = p => p.html ? { html: `${p.html}${p.quiet ? '' : `<span>${p.label}</span>`}` } : {};
      function draw() {
        const seen = {};
        stage.replaceChildren(...s.map((id, i) => { seen[id] = (seen[id] || 0) + 1; return h('button', { class: `tile${flagged ? seen[id] <= (b.answer[id] || 0) ? ' ok' : ' off' : ''}`, 'aria-label': `Send ${who(id).label} home`, onclick: () => { s.splice(i, 1); flagged = false; draw(); changed(); }, ...face(who(id)) }, who(id).html ? '' : who(id).label); }), ...(s.length ? [] : [h('p', {}, 'The stage is empty. Tap players to bring them on.')]));
      }
      draw();
      return { el: h('div', { class: 'stack' }, stage, h('div', { class: 'tray' }, b.pool.map(p => h('button', { class: 'tile', 'aria-label': `Bring on ${p.label}`, onclick: () => { if (s.length < 12) { Sound.start(); Sound.drum(); s.push(p.id); flagged = false; draw(); changed(); } }, ...face(p) }, p.html ? '' : p.label)))), draw, flag: () => { flagged = true; draw(); } };
    },
  };

  // ---- Parachute drop (live). b: { pads: [{ id, label }], items: [{ to, label, html, phrase, skill, explain }], seconds }. ----
  const CHUTE = '<path d="M4 34C6 10 26 2 50 2s44 8 46 32q-8-7-15 0-8-7-15 0-8-7-16 0-8-7-16 0-7-7-15 0-7-7-15 0z" fill="#d5331f" stroke="#14264a" stroke-width="2.500"/><path d="M34 3q-8 14 0 31M66 3q8 14 0 31" fill="none" stroke="#fffdf7" stroke-width="5"/><path d="M4 34l40 30M96 34L56 64M35 34l12 30M66 34L53 64" stroke="#14264a" stroke-width="1.500"/>';
  TYPES.drop = {
    first: () => null, solved: b => b.items.map(i => i.to), mark: (b, s) => b.items.filter((x, i) => x.to === s[i]).length / b.items.length,
    run(b, { root, tell, over, onLeave }) {
      const lanes = b.pads.length, skills = {}, field = h('div', { class: 'sky', tabindex: 0, role: 'application', 'aria-label': 'Landing range. Use the left and right arrows to steer and the down arrow to land.' });
      const doors = b.pads.map((p, i) => h('button', { class: 'pad', style: `background:${[BLUE, RED, GREEN, '#5b45a8', '#b45309'][i]}`, onclick: () => steer(i) }, p.label));
      const again = h('button', { onclick: () => item?.phrase && play(item.phrase) }, 'Hear it again (H)'), fast = h('button', { onclick: () => { rush = true; } }, 'Land now (↓)'), calm = h('button', { 'aria-pressed': 'false', onclick: () => { easy = !easy; calm.setAttribute('aria-pressed', String(easy)); } }, 'Slower'), tally = h('b', {});
      let n = -1, item = null, card = null, lane = 0, x = 0, y = 0, rush = false, easy = false, frame = 0, last = 0, wait = 0, landed = 0, gone = false;
      const steer = to => { if (!wait) { lane = Math.max(0, Math.min(lanes - 1, to)); doors.forEach((d, i) => d.classList.toggle('aim', i === lane)); } field.focus({ preventScroll: true }); };
      field.append(h('div', { class: `padrow${lanes > 4 ? ' five' : ''}` }, doors));
      root.replaceChildren(field, h('div', { class: 'row' }, tally, fast, calm, b.items.some(i => i.phrase) && again));
      field.addEventListener('pointerdown', e => { if (e.target.closest('.pad')) return; const box = field.getBoundingClientRect(); steer(Math.floor((e.clientX - box.left) / box.width * lanes)); });
      const keys = e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'ArrowLeft') steer(lane - 1); else if (e.key === 'ArrowRight') steer(lane + 1); else if (e.key === 'ArrowDown') rush = true; else if (e.key.toLowerCase() === 'h') again.click(); else if (/^[1-5]$/.test(e.key) && e.key <= lanes) steer(e.key - 1); else return;
        e.preventDefault();
      };
      addEventListener('keydown', keys);
      onLeave(() => { gone = true; cancelAnimationFrame(frame); removeEventListener('keydown', keys); });
      function next() {
        card?.remove();
        if (++n === b.items.length) { gone = true; removeEventListener('keydown', keys); return over(landed / b.items.length, skills); }
        item = b.items[n]; rush = false; wait = 0; y = 0;
        card = h('div', { class: 'chute' }, h('div', { html: svg(100, 64, CHUTE) }), h('div', { class: 'load', ...(item.html ? { html: `${item.html}${item.label ? `<b>${item.label}</b>` : ''}` } : {}) }, item.html ? '' : item.label));
        field.append(card);
        steer(Math.floor((lanes - 1) / 2) + (lanes % 2 ? 0 : n % 2)); x = (lane + 0.5) / lanes;
        tally.textContent = `${n + 1} of ${b.items.length}`; again.disabled = !item.phrase;
        if (item.phrase) play(item.phrase);
      }
      function land() {
        const right = b.pads[lane].id === item.to, s = skills[item.skill] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++;
        if (right) landed++; else doors[b.pads.findIndex(p => p.id === item.to)].classList.add('glow');
        if (!item.phrase || !right) { Sound.stop(); right ? Sound.right() : Sound.wrong(); }
        card.classList.add(right ? 'safe' : 'crash'); tell(`${right ? 'Safe landing!' : 'Wrong pad.'} ${item.explain}`); wait = right ? 1.1 : 3.4;
      }
      function tick(now) {
        if (gone || !field.isConnected) return;
        const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
        if (wait) { if ((wait -= dt) <= 0) { doors.forEach(d => d.classList.remove('glow')); next(); if (gone) return; } }
        else {
          x += ((lane + 0.5) / lanes - x) * Math.min(1, dt * 11);
          const seconds = Math.max((b.seconds || 7) * (1 - 0.35 * n / b.items.length), item.phrase ? Math.min(8, lengthOf(item.phrase) + 2.5) : 0) * (easy ? 1.8 : 1);
          y += dt / (rush ? 0.35 : seconds);
          if (y >= 1) { y = 1; land(); }
        }
        const box = field.clientHeight; card.style.transform = `translate(-50%,0) translateY(${y * (box - card.offsetHeight - 66)}px)`; const half = card.offsetWidth / 2 + 3, wide = field.clientWidth; card.style.left = `${Math.max(half, Math.min(wide - half, x * wide))}px`;
        frame = requestAnimationFrame(tick);
      }
      next(); field.focus({ preventScroll: true }); frame = requestAnimationFrame(tick);
    },
  };

  // ---- Drums (live): keep the strong beats going. b: { counts: [2, 0, 0], hit, gap, listen, measures, signature }. ----
  // Counts are 2 for the first beat, 1 for other big beats and 0 for the rest. hit: the smallest number to play.
  // listen: measures played with strong beats first. After that every beat sounds the same, so the student has to keep the groups.
  const judgeDrums = (strong, any, taps, close) => { // strong: times to hit. any: times that count for nothing. taps: times of the hits.
    const used = new Set(); let hits = 0;
    for (const t of strong) { let best = -1, gap = close; taps.forEach((x, i) => { if (!used.has(i) && Math.abs(x - t) <= gap) { best = i; gap = Math.abs(x - t); } }); if (best >= 0) { used.add(best); hits++; } }
    const extra = taps.filter((x, i) => !used.has(i) && !any.some(t => Math.abs(x - t) <= close)).length;
    return { hits, extra, score: Math.max(0, hits - extra * 0.5) / strong.length };
  };
  TYPES.drums = {
    first: () => null, solved: () => 1, mark: (b, s) => s, 
    run(b, { root, tell, over, onLeave }) {
      const hits = b.hit || 2, what = hits === 1 ? 'big beats' : 'strong beats', size = b.counts.length, listen = b.listen * size, all = listen + b.measures * size, gap = b.gap;
      const lamps = h('div', { class: 'lamps wrap', 'aria-hidden': 'true' }, b.counts.map(() => h('i'))), drum = h('div', { class: 'spacebar drum' }, 'Big drum'), phase = h('b', { class: 'count' }), go = h('button', { class: 'go', onclick: start }, 'Start');
      root.replaceChildren(h('div', { class: 'row' }, b.signature && h('div', { class: 'timesig', html: `<b>${b.signature[0]}</b><b>${b.signature[1]}</b>` }), lamps, phase, go), drum);
      tell(`Listen first. When it says GO, the ${what} go quiet, and you play them on the big drum.`);
      let frame = 0, zero = 0, taps = [], running = false, gone = false;
      const hit = e => { if (!running) return; const t = (e.timeStamp - zero) / 1000; if (t < (listen - 0.5) * gap) return; taps.push(t); Sound.drum(); drum.classList.add('down'); setTimeout(() => drum.classList.remove('down'), 90); };
      const key = e => { if (e.code === 'Space' && running) { e.preventDefault(); if (!e.repeat) hit(e); } };
      drum.addEventListener('pointerdown', hit); addEventListener('keydown', key);
      const leave = () => { gone = true; cancelAnimationFrame(frame); removeEventListener('keydown', key); };
      onLeave(leave);
      function start() {
        Sound.start(); Sound.stop(); taps = []; running = true; go.disabled = true; go.blur();
        const from = 0.3; zero = performance.now() + (from + Sound.latency()) * 1000;
        for (let i = 0; i < all; i++) { const s = i < listen ? b.counts[i % size] : 0; Sound.click(from + i * gap, s === 2); if (s) Sound.phrase([[s === 2 ? [48, 55] : 55, from + i * gap - 0.08, gap * 0.8, s === 2 ? 0.4 : 0.18]]); }
        tick();
      }
      function tick() {
        if (gone) return;
        const t = (performance.now() - zero) / 1000, i = Math.floor(t / gap);
        [...lamps.children].forEach((l, k) => { l.className = i >= 0 && i < listen && i % size === k ? 'on' : i >= listen && i < all && (t / gap) % 1 < 0.35 ? 'pulse' : ''; });
        phase.textContent = i < listen ? 'Listen' : i < all ? 'GO!' : ''; drum.classList.toggle('ready', i >= listen - 1 && i < all);
        if (t < all * gap) { frame = requestAnimationFrame(tick); return; }
        running = false; removeEventListener('keydown', key);
        const strong = [], any = []; for (let k = listen; k < all; k++) { if (b.counts[k % size] >= hits) strong.push(k * gap); else if (b.counts[k % size] === 1) any.push(k * gap); }
        const r = judgeDrums(strong, any, taps, Math.min(0.2, gap * 0.42));
        if (r.score >= 0.7) Sound.right();
        over(r.score, null, `You hit ${r.hits} of ${strong.length} ${what}${r.extra ? `, with ${r.extra} extra hit${r.extra > 1 ? 's' : ''}` : ''}.`);
      }
    },
  };

  // ---- Fly by ear (live). b: { notes: [MIDI], gap }. After each new note, steer up, down or straight on. ----
  const moveOf = (a, b) => Math.sign(b - a);
  TYPES.fly = {
    first: () => null, solved: b => b.notes.slice(1).map((n, i) => moveOf(b.notes[i], n)), mark: (b, s) => share(s, TYPES.fly.solved(b)),
    run(b, { root, tell, over, onLeave }) {
      const want = TYPES.fly.solved(b), mine = [], skills = {}, low = Math.min(...b.notes), high = Math.max(...b.notes), W = 800, H = 300, gapX = (W - 120) / (b.notes.length - 1);
      const X = i => 60 + i * gapX, Y = m => high === low ? H / 2 : H - 45 - (m - low) / (high - low) * (H - 90);
      const sky = h('div', { class: 'figure flight-sky' }), go = h('button', { class: 'go', onclick: start }, 'Take off');
      const wheel = [['▲ Higher', 1], ['▶ The same', 0], ['▼ Lower', -1]].map(([text, m]) => h('button', { onclick: () => steer(m) }, text));
      let at = 0, timers = [], open = false, gone = false;
      const later = (f, s) => timers.push(setTimeout(() => { if (!gone) f(); }, s * 1000));
      const draw = () => { sky.innerHTML = svg(W, H, `<rect width="${W}" height="${H}" rx="8" fill="#125a9c"/>${b.notes.slice(0, at + 1).map((m, i) => `${i ? `<path d="M${X(i - 1)} ${Y(b.notes[i - 1])}L${X(i)} ${Y(m)}" stroke="#bfe6ec" stroke-width="3" stroke-dasharray="3 7"/>` : ''}`).join('')}${b.notes.slice(1, at + 1).map((m, i) => `<path transform="translate(${X(i + 1) - 14} ${Y(m) - 14}) scale(1.2)" d="${STAR}" fill="${mine[i] === want[i] ? '#ffc929' : '#6c78b4'}"/>`).join('')}<g transform="translate(${X(at) + 4} ${Y(b.notes[at])}) rotate(90) scale(.2)">${ROCKET}${FLAME}</g>`, 'Your rocket follows the tune'); };
      const setOpen = on => { open = on; wheel.forEach(x => { x.disabled = !on; }); };
      function start() { Sound.start(); go.remove(); Sound.phrase([[b.notes[0], 0, 0.7]]); tell('This is the first note.'); later(ask, 1.3); }
      function ask() {
        if (at === b.notes.length - 1) { leave(); return over(share(mine, want), skills); }
        Sound.phrase([[b.notes[at + 1], -0.08, 0.7]]); setOpen(true); tell('Higher, lower or the same?');
        timers = [setTimeout(() => { if (!gone && open) steer(null); }, b.gap * 1000)];
      }
      function steer(m) {
        if (!open) return;
        setOpen(false); timers.forEach(clearTimeout); timers = [];
        const right = m === want[at], id = want[at] > 0 ? 'higher' : want[at] < 0 ? 'lower' : 'same', s = skills[id] ||= [0, 0]; s[0] += right ? 1 : 0; s[1]++;
        mine.push(m); at++; draw(); tell(right ? 'You caught the star!' : `${m === null ? 'Too slow' : 'Missed'}. It was ${id === 'same' ? 'the same' : id}.`); if (!right) Sound.wrong();
        later(ask, right ? 0.55 : 1.5);
      }
      const key = e => { const m = { ArrowUp: 1, ArrowDown: -1, ArrowRight: 0 }[e.key]; if (m !== undefined && open) { e.preventDefault(); if (!e.repeat) steer(m); } };
      const leave = () => { gone = true; timers.forEach(clearTimeout); removeEventListener('keydown', key); };
      addEventListener('keydown', key); onLeave(leave); setOpen(false); draw();
      root.replaceChildren(sky, h('div', { class: 'row' }, go, wheel)); tell('Press Take off, then steer after each note. On a keyboard, use the arrow keys.');
    },
  };

  // ---- Running a mission ----
  function run(tasks, { stage, progress, finish, onLeave }) {
    const skills = {}, possible = tasks.reduce((n, t) => n + (t.worth || 1), 0);
    let earned = 0, leavers = [], keyed = null, gone = false;
    const clean = () => { leavers.forEach(f => f()); leavers = []; if (keyed) removeEventListener('keydown', keyed); keyed = null; Sound.stop(); };
    onLeave(() => { gone = true; clean(); });
    const learn = (key, got, of) => { const s = skills[key] ||= [0, 0]; s[0] = Math.round((s[0] + got) * 100) / 100; s[1] += of; };
    function next(i) {
      if (gone) return;
      clean();
      if (i === tasks.length) return finish({ earned: Math.min(possible, Math.round(earned * 1000) / 1000), possible, skills });
      progress(i / tasks.length);
      const task = tasks[i], b = task.board, type = TYPES[b.type], worth = task.worth || 1;
      const verdict = h('p', { class: 'verdict', role: 'status' }), fact = h('p', { class: 'factline hidden' }, h('b', {}, 'Did you know? '), task.fact || ''), root = h('div', { class: 'stack' }), tools = h('div', { class: 'row' }), end = h('div', { class: 'row' });
      const go = h('button', { class: 'go hidden', onclick: () => next(i + 1) }, i + 1 === tasks.length ? 'See my score' : 'Next');
      const tell = text => { verdict.textContent = text; };
      stage.replaceChildren(h('h2', {}, task.prompt), ...(task.figure ? [h('div', { class: 'figure taskart', html: task.figure })] : []), tools, root, verdict, fact, end);
      window.scrollTo(0, 0);
      if (type.run) { // what happened is told above the board, where the player is looking
        verdict.classList.add('live'); root.before(verdict); tools.remove(); end.append(go);
        if (innerWidth < 700) stage.scrollIntoView();
        return type.run(b, { root, tell, onLeave: f => leavers.push(f), over: (mark, map, text) => {
          earned += mark * worth;
          if (map) for (const [k, [r, o]] of Object.entries(map)) learn(k, r, o); else learn(task.skill, Math.round(mark * 100) / 100, 1);
          tell(`${text || `${Math.round(mark * 100)}% right.`} ${mark >= 0.9 ? 'Great work!' : ''} ${task.explain || ''}`.trim()); go.classList.remove('hidden'); if (task.fact) fact.classList.remove('hidden'); setTimeout(() => { if (go.isConnected) go.focus({ preventScroll: true }); }, 500);
        } });
      }
      let tries = 0, state = type.first(b), done = false;
      const mine = type.sound(b, type.solved(b)).length > 0;
      const changed = now => { check.disabled = !type.ready(b, state); if (tries && !done) tell('Changed. Check it again when you are ready.'); if (now && mine) { clearTimeout(changed.t); changed.t = setTimeout(() => { if (!gone && root.isConnected && !done) play(type.sound(b, state)); }, 180); } };
      const check = h('button', { class: 'go', onclick: () => {
        const mark = type.mark(b, state);
        if (task.skills && !tries) task.skills.forEach((k, i) => learn(k, type.right(b, state, i) ? 1 : 0, 1));
        const note = (got) => { if (!task.skills) learn(task.skill, got, 1); };
        if (mark > 0.999) { earned += WORTH[tries] * worth; note(tries ? 0.5 : 1); Sound.stop(); Sound.right(); return finishTask(`${tries ? 'You fixed it!' : 'Yes!'} ${task.explain}`); }
        Sound.stop(); Sound.wrong(); board.flag(true);
        if (++tries < WORTH.length) return tell(`${mark >= 0.5 ? 'Close!' : 'Not yet.'} ${tries === 1 && task.hint ? task.hint : 'Listen or look again, fix it and check once more.'}`);
        earned += 0.3 * mark * worth; note(0);
        const right = type.solved(b);
        if (Array.isArray(state)) state.splice(0, state.length, ...right); else Object.assign(state, right);
        // the board is made again, because painters and staffs hold lists that were replaced
        board = type.make(b, state, () => {}); root.replaceChildren(board.el);
        finishTask(`Here is one that works. ${task.explain}`);
      } }, 'Check');
      const finishTask = text => { done = true; tell(text); if (task.fact) fact.classList.remove('hidden'); root.inert = true; root.classList.add('settled'); check.remove(); if (mine && !task.hear) play(type.sound(b, state)); go.classList.remove('hidden'); go.focus({ preventScroll: true }); };
      let board = type.make(b, state, changed);
      if (task.hear) tools.append(h('button', { onclick: () => play(task.hear) }, task.hearText || 'Hear it'), ...(task.slow ? [h('button', { onclick: () => play(task.slow) }, task.slowText || 'Slower')] : []));
      if (mine) tools.append(h('button', { onclick: () => play(type.sound(b, state)) }, 'Play mine'));
      root.append(board.el); end.append(check, go); check.disabled = !type.ready(b, state); tell(task.tip || '');
      if (board.key) { keyed = e => { if (!done && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && board.key(e)) e.preventDefault(); }; addEventListener('keydown', keyed); }
      if (task.hear) play(task.hear);
    }
    next(0);
  }
  // Gives each task a fact from a bank of questions, whose first choice is the right answer.
  const withFacts = (tasks, bank) => { const list = shuffle(bank); return tasks.map((t, i) => { const f = list[i % list.length]; return { ...t, fact: `${f.prompt} ${f.choices[0]}. ${f.explain}` }; }); };
  // The same facts to open in a briefing.
  const notes = bank => h('details', { class: 'fieldnotes' }, h('summary', {}, 'Field notes: facts for the unit check'), h('div', { class: 'stack' }, bank.map(f => h('p', {}, h('b', {}, `${f.prompt.replace(/^Listen\. /, '')} `), `${f.choices[0]}. ${f.explain}`))));
  const cycle = (kinds, n) => { const list = []; while (list.length < n) list.push(...shuffle(kinds)); return list.slice(0, n); };
  return { run, play, withFacts, notes, cycle, TYPES, CELLS, CELL_NAMES, COLORS, beatsIn, onsets, rhythmSound, cellPicture, judgeDrums, placeOf, nameOf, midiOf, lengthOf };
})();
