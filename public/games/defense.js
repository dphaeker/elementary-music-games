// Melody Defense: an endless tower defense game on a metronome. Melodies come down the road to the rocket, one after another,
// and towers wear their notes down. A tower fires in time with its note length: an eighth note tower fires every eighth note.
// Every hit does damage, and a tower with the same length as the note does more.
const DefenseGame = (() => {
  const LEVELS = [{ title: 'Endless rhythms', grade: 'all' }]; // one level, for every grade
  // The melodies in order: [song, first measure, last measure]. After the last one, they start again at LOOP. Tunes come from JAM_SONGS.
  const SONGS = [['Twinkle, Twinkle, Little Star', 1, 4], ['Mary Had a Little Lamb', 1, 4], ['When the Saints Go Marching In', 5, 8], ['This Old Man', 1, 4], ['Ode to Joy', 1, 4], ['Jingle Bells', 1, 4], ['Old MacDonald', 5, 8], ['London Bridge', 5, 8],
    ['Yankee Doodle', 9, 12], ['Brahms\u2019 Lullaby', 1, 4], ['Skip to My Lou', 5, 8], ['Emperor Quartet', 1, 4], ['Minuet in G', 5, 8], ['Roadrunner Run', 1, 4], ['Auld Lang Syne', 1, 4], ['Bingo', 5, 8], ['Alouette', 1, 4], ['A Little Night Music', 5, 8], ['The Happy Farmer', 1, 4], ['Canon in D', 5, 8]], LOOP = 8;
  const TYPES = { 0.5: 'eighth', 1: 'quarter', 1.5: 'dotted-quarter', 2: 'half', 3: 'dotted-half', 4: 'whole' }, LENGTHS = Object.keys(TYPES).sort((a, b) => a - b);
  // What towers cost, and the damage of one shot. Short notes fire most often, so they cost the most.
  const COST = { 0.5: 30, 1: 20, 1.5: 16, 2: 12, 3: 10, 4: 8 }, DAMAGE = { 0.5: 3, 1: 4, 1.5: 5, 2: 5, 3: 6, 4: 7 }, MATCH = 5; // MATCH: how much stronger a hit is on a note of the same length
  const LOUD = ['mp', 'mf', 'f', 'ff', 'fff'], COINS = 60, PRIZE = 10, SHIELD = 10, FULL = 20; // the loudness steps, coins at the start, coins for a perfect melody, notes the rocket can take, and melodies for a full score
  const INK = '#14264a', RED = '#d5331f', SUN = '#ffc929', SAND = '#fffdf7';
  // How each melody gets harder. round counts from 0.
  const bpmOf = round => Math.min(168, 92 + 4 * round), toughOf = round => 1.4 * 1.17 ** round;

  // ---- The melodies ----
  function melody(round) {
    const [title, from, to] = SONGS[round < SONGS.length ? round : LOOP + (round - SONGS.length) % (SONGS.length - LOOP)], song = JAM_SONGS.find(s => s.title === title), notes = [], bars = [];
    let at = 0;
    song.tune.split('|').slice(from - 1, to).forEach(measure => {
      for (const n of JamGame.parse(measure)) { if (n.step) notes.push({ at, beats: n.beats, length: String(n.beats), pitch: song.key + n.half }); at += n.beats; }
      bars.push(at);
    });
    return { title, notes, bars, beats: at, meter: song.beats };
  }
  const typeName = key => TYPES[key].replace('-', ' ');
  const label = key => typeName(key)[0].toUpperCase() + typeName(key).slice(1);

  // ---- The road, in a world 1000 wide and 600 high: right, down, left, down and right to the rocket ----
  const LANES = [100, 300, 500], BEND = Math.PI * 100, PARTS = [910, BEND, 740, BEND, 770], END = PARTS.reduce((a, b) => a + b);
  function road(d) {
    if (d < PARTS[0]) return { x: d - 40, y: LANES[0] }; d -= PARTS[0];
    if (d < BEND) return { x: 870 + 100 * Math.sin(d / 100), y: 200 - 100 * Math.cos(d / 100) }; d -= BEND;
    if (d < PARTS[2]) return { x: 870 - d, y: LANES[1] }; d -= PARTS[2];
    if (d < BEND) return { x: 130 - 100 * Math.sin(d / 100), y: 400 - 100 * Math.cos(d / 100) }; d -= BEND;
    return { x: 130 + d, y: LANES[2] };
  }
  const PADS = [200, 400].flatMap(y => [190, 345, 500, 655, 810].map(x => ({ x, y })));
  const RANGE = 172, GAP = 110; // how far a tower reaches, and how much road one beat takes

  // ---- The battle. It moves in ticks of a sixteenth note and knows nothing about the screen, so tests can run it. ----
  const TICKS = 4; // in one beat
  const louder = t => COST[t.length] * t.loud; // each loudness step costs more than the one before
  const resale = t => Math.floor(COST[t.length] * (1 + t.loud * (t.loud - 1) / 2) / 2); // half of everything spent on it
  // Each round is one measure of clicks, the melody, and one more measure to breathe. The next one starts while the last notes are still on the road.
  const roundOf = (round, start) => { const tune = melody(round); return { round, tune, start, first: start + tune.meter, end: start + tune.beats + 2 * tune.meter, bpm: bpmOf(round), left: tune.notes.length, lost: 0 }; };
  const battle = () => ({ rounds: [roundOf(0, 0)], notes: [], tick: -1, shield: SHIELD, done: 0 });
  const place = (n, beat) => (beat - n.at) * GAP;
  // towers: [{ pad, length, loud }]. Returns what happened: { round } when a melody starts, { note, tower, same, out } for a hit,
  // { note } for a note that got through, and { finished } when all notes of a melody are gone.
  function step(war, towers) {
    war.tick++;
    const events = [], beat = war.tick / TICKS;
    if (beat >= war.rounds.at(-1).end) war.rounds.push(roundOf(war.rounds.length, war.rounds.at(-1).end));
    const now = war.rounds.at(-1);
    if (beat === now.start) {
      for (const n of now.tune.notes) { const full = Math.round((5 + 4 * n.beats) * toughOf(now.round)); war.notes.push({ ...n, at: now.first + n.at, round: now.round, full, health: full }); }
      events.push({ round: now });
    }
    const gone = n => { const r = war.rounds[n.round]; if (!--r.left) { war.done++; events.push({ finished: r }); } };
    for (const n of war.notes) if (n.health > 0 && place(n, beat) >= END) { n.through = true; war.shield--; war.rounds[n.round].lost++; events.push({ note: n }); gone(n); }
    war.notes = war.notes.filter(n => n.health > 0 && !n.through);
    for (const t of towers) {
      if ((war.tick - now.start * TICKS) % (t.length * TICKS)) continue;
      const pad = PADS[t.pad];
      let target = null, best = 0;
      for (const n of war.notes) { // the strongest hit first, then the note closest to the rocket
        const d = place(n, beat);
        if (d < 0) break;
        if (n.health <= 0) continue;
        const p = road(d);
        if (Math.hypot(p.x - pad.x, p.y - pad.y) > RANGE) continue;
        const force = n.length === t.length ? MATCH : 1; if (force > best) { best = force; target = n; }
      }
      if (!target) continue;
      target.health -= DAMAGE[t.length] * t.loud * best;
      const out = target.health <= 0;
      events.push({ note: target, tower: t, same: best > 1, out });
      if (out) gone(target);
    }
    return events;
  }
  const reward = n => n.beats < 2 ? 2 : 3; // coins for stopping a note
  const pay = e => e.out ? reward(e.note) : e.finished && !e.finished.lost ? PRIZE : 0;

  // ---- Drawing rhythms on a road with one line. The same parts make the SVG strip and the notes on the road. ----
  // Parts of a note whose head has its left edge at x. y is the line.
  function parts(n, x, y, s) {
    const type = TYPES[n.length], head = 1.18 * s, thin = Math.max(1.3, s * 0.13), stem = x + head - thin, out = [{ glyph: type === 'whole' ? 'whole' : type.endsWith('half') ? 'half' : 'black', x, y, s }];
    if (type !== 'whole') out.push({ box: [stem, y - 3.5 * s, thin, 3.4 * s] });
    if (type === 'eighth') out.push({ glyph: 'flag8', x: stem, y: y - 3.5 * s, s });
    if (type.startsWith('dotted')) out.push({ dot: [x + s * 1.75, y - s / 2, s * 0.22] });
    return out;
  }
  const svgParts = list => list.map(p => p.box ? `<rect x="${p.box[0]}" y="${p.box[1]}" width="${p.box[2]}" height="${p.box[3]}"/>` : p.dot ? `<circle cx="${p.dot[0]}" cy="${p.dot[1]}" r="${p.dot[2]}"/>`
    : `<path d="${GLYPHS[p.glyph]}" transform="translate(${p.x} ${p.y}) scale(${p.s / 250} ${-p.s / 250})"/>`).join('');
  function strip(tune) {
    const s = 11, y = 56, bar = x => `<rect x="${x}" y="${y - 20}" width="1.8" height="40"/>`;
    let x = 14, out = '', at = 0, m = 0;
    const rest = until => { for (let r = until - at; r > 0.01; r -= r % 1 > 0.01 ? 0.5 : 1) { // rests keep the measures full
      out += r % 1 > 0.01 ? `<circle cx="${x + 3}" cy="${y - 7}" r="2.8"/><path d="M${x + 3} ${y - 4}q5 2 9-3l-5 20" stroke="${INK}" stroke-width="1.8" fill="none"/>` : svgParts([{ glyph: 'restQ', x, y, s }]); x += 26; } };
    tune.bars.forEach(end => {
      for (const n of tune.notes.filter(n => n.at < end - 0.001 && n.at >= (tune.bars[m - 1] || 0) - 0.001)) { rest(n.at); out += svgParts(parts(n, x, y, s)); x += Math.max(26, 14 + n.beats * 20); at = n.at + n.beats; }
      rest(end); at = Math.max(at, end); m++;
      if (m < tune.bars.length) { out += bar(x); x += 14; }
    });
    return { width: x + 14, art: svg(x + 14, 84, `<path d="M4 ${y}H${x + 6}" stroke="#8a94b8" stroke-width="1.6"/><g fill="${INK}">${out}${bar(x + 5)}</g>`, `The rhythm of ${tune.title}: ${tune.notes.length} notes`) };
  }

  function brief() {
    return h('div', { class: 'stack' }, h('p', {}, 'Melodies race down the road to the rocket, one after another, and everything moves with the metronome. Wear the notes down before they get there. How long can you last?'),
      h('ol', { class: 'steps' },
        h('li', {}, h('b', {}, 'Every tower keeps time'), h('span', {}, 'An eighth note tower fires every half beat and costs the most. A whole note tower is cheap, but it fires only once in 4 beats.')),
        h('li', {}, h('b', {}, 'Match the rhythm'), h('span', {}, `Every hit does damage. A tower hits ${MATCH} times as hard when the note has the same length. Look at the next rhythm to see what is coming.`)),
        h('li', {}, h('b', {}, 'Spend your coins'), h('span', {}, 'Each note you stop pays coins. Build more towers or make them louder. Tap a tower to change it.'))),
      h('p', {}, `The first melodies are easy. Then they get faster and tougher. The game ends when ${SHIELD} notes have reached the rocket. Finish ${FULL} melodies for a full score of 1,000.`));
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const canvas = h('canvas', { class: 'field', role: 'img', 'aria-label': 'A road for the melodies, with ten pads for towers' }), g = canvas.getContext('2d');
    const heading = h('h2', { class: 'wide' }), coming = h('b'), sheet = h('div', { class: 'sheet' }), verdict = h('p', { class: 'verdict', role: 'status' }), purse = h('p', { class: 'energy' }), shield = h('p', { class: 'energy' }), actions = h('div', { class: 'row' }), controls = h('div', { class: 'row' });
    const towers = [], sparks = [], skill = [0, 0];
    let war = battle(), coins = COINS, length = null, picked = -1, hover = -1, frame = 0, state = 'ready', beat = -1; // state: ready, playing, paused, over
    let clock = null; // clock: { beat, time, pace } ties beats to the time on the screen

    const tell = text => { verdict.textContent = text; };
    const cards = LENGTHS.map(key => ({ key, b: h('button', { class: 'tool', 'aria-pressed': 'false', 'aria-label': `${label(key)} note tower, ${COST[key]} coins`, onclick: () => { Sound.start(); length = key; picked = -1; refresh(); } }, label(key), h('small', {}, String(COST[key]))) }));
    const look = i => { hover = i; if (state !== 'playing') draw(); };
    const pads = PADS.map((p, i) => h('button', { class: 'towerpad', style: `left:${p.x / 10}%;top:${p.y / 6}%`, onclick: () => tapPad(i), onpointerenter: () => look(i), onpointerleave: () => look(-1), onfocus: () => look(i), onblur: () => look(-1) }));
    const field = h('div', { class: 'battle' }, canvas, pads);
    stage.replaceChildren(heading, h('div', { class: 'coming' }, coming, sheet), h('div', { class: 'racks' }, purse, shield, h('div', { class: 'rack', role: 'group', 'aria-label': 'Towers' }, cards.map(c => c.b))), verdict, h('div', { class: 'row orders' }, controls, actions), field);

    const spend = cost => { if (coins < cost) { tell(`That costs ${cost} coins, and you have ${coins}. Stop more notes to earn some.`); return false; } coins -= cost; return true; };
    const next = () => state === 'ready' ? war.rounds[0].tune : melody(war.rounds.length);
    function tapPad(i) {
      Sound.start();
      if (state === 'over') return;
      if (towers.some(t => t.pad === i)) { picked = picked === i ? -1 : i; return refresh(); }
      if (!length) return tell('Choose a tower. Then tap a pad.');
      if (!spend(COST[length])) return;
      towers.push({ pad: i, length, loud: 1 }); picked = -1;
      const seen = [...war.rounds.at(-1).tune.notes, ...next().notes].some(n => n.length === length); // did the student read the rhythms before building?
      skill[0] += seen ? 1 : 0; skill[1]++;
      Sound.drum(); tell(`${label(length)} note tower built.`); refresh();
    }
    function refresh() {
      purse.textContent = `Coins: ${coins}`; shield.textContent = `Shield: ${Math.max(0, war.shield)}`;
      cards.forEach(c => { c.b.setAttribute('aria-pressed', String(c.key === length)); c.b.classList.toggle('poor', COST[c.key] > coins); });
      pads.forEach((b, i) => {
        const t = towers.find(t => t.pad === i);
        b.className = `towerpad${t ? ' built' : ''}${picked === i ? ' picked' : ''}`;
        b.setAttribute('aria-label', t ? `Pad ${i + 1}: ${typeName(t.length)} note tower, loudness ${LOUD[t.loud - 1]}` : `Pad ${i + 1}: empty`);
        b.replaceChildren(...(t ? [h('span', {}, label(t.length)), h('i', {}, LOUD[t.loud - 1])] : ['+']));
      });
      const t = towers.find(t => t.pad === picked);
      actions.replaceChildren(...(t ? [h('b', {}, `${label(t.length)} tower`),
        t.loud < LOUD.length && h('button', { onclick: () => { if (spend(louder(t))) { t.loud++; Sound.right(); tell(`Now it plays ${LOUD[t.loud - 1]} and hits harder.`); refresh(); } } }, `Louder (${louder(t)})`),
        h('button', { onclick: () => { coins += resale(t); towers.splice(towers.indexOf(t), 1); picked = -1; tell('Tower sold for half of what you spent on it.'); refresh(); } }, `Sell (+${resale(t)})`)].filter(Boolean) : []));
      controls.replaceChildren(...(state === 'ready' ? [h('button', { class: 'go', onclick: begin }, 'Start the music')] : state === 'paused' ? [h('button', { class: 'go', onclick: resume }, 'Keep going'), h('button', { onclick: save }, 'Stop and save my score')] : state === 'playing' ? [h('button', { onclick: pause }, 'Pause')] : []));
      if (state !== 'playing') draw();
    }
    function show() {
      const now = war.rounds.at(-1), tune = next(), { width, art } = strip(tune);
      heading.textContent = `Melody ${now.round + 1}: ${now.tune.title}`;
      coming.textContent = state === 'ready' ? 'First rhythm' : 'Next rhythm';
      sheet.innerHTML = art; sheet.firstChild.style.minWidth = `${Math.round(width * 0.62)}px`; sheet.firstChild.style.maxWidth = `${width}px`; sheet.scrollLeft = 0;
    }

    // ---- Time ----
    const timeOf = b => clock.time + (b - clock.beat) * clock.pace;
    // Sets the clicks and the melody of one round ahead of time, so they stay steady. from: the beat to start at.
    function sound(round, from) {
      const pace = 60000 / round.bpm, base = timeOf(clock.beat), now = performance.now() + Sound.latency() * 1000, when = b => (base + (b - clock.beat) * pace - now) / 1000;
      for (let b = Math.ceil(Math.max(from, round.start)); b < round.end; b++) Sound.click(when(b), (b - round.start) % round.tune.meter === 0);
      for (const n of round.tune.notes) if (round.first + n.at >= from) Sound.phrase([[n.pitch, when(round.first + n.at) - 0.08, Math.max(0.1, n.beats * pace / 1000 * 0.92), 0.26]]);
    }
    function begin() {
      if (!towers.length) return tell('Build at least one tower first.');
      tell(`${war.rounds[0].tune.meter} clicks, then here it comes! Keep building while the music plays.`);
      field.scrollIntoView({ block: 'nearest' }); resume();
    }
    function resume() {
      Sound.start(); Sound.stop(); state = 'playing';
      const round = war.rounds.at(-1), from = Math.max(0, Math.floor(war.tick / TICKS + 1)); // on a whole beat
      clock = { beat: from, time: performance.now() + 150 + Sound.latency() * 1000, pace: 60000 / round.bpm };
      sound(round, from); show(); refresh(); frame = requestAnimationFrame(tick);
    }
    function pause() { if (state !== 'playing') return; state = 'paused'; cancelAnimationFrame(frame); Sound.stop(); tell('Paused.'); refresh(); }
    function shot(t) { // each kind of tower has its own drum sound, so the towers play a rhythm together
      const long = Number(t.length);
      long < 1 ? Sound.tone(3600, 0, 0.04, { type: 'square', volume: 0.035 }) : Sound.tone(long < 2 ? 260 : long < 4 ? 150 : 95, 0, 0.12, { type: 'sine', volume: 0.3 });
    }
    function tick(now) {
      if (!canvas.isConnected || state !== 'playing') return;
      let earned = false;
      for (;;) {
        beat = clock.beat + (now - clock.time) / clock.pace;
        if (war.tick + 1 > beat * TICKS) break;
        for (const e of step(war, towers)) {
          coins += pay(e);
          if (e.round) { // a new melody starts, a little faster
            if (e.round.round) { clock = { beat: e.round.start, time: timeOf(e.round.start), pace: 60000 / e.round.bpm }; sound(e.round, e.round.start); }
            show();
          } else if (e.finished) { if (!e.finished.lost) { earned = true; tell(`You stopped every note of ${e.finished.tune.title} and won ${PRIZE} coins!`); } }
          else if (!e.tower) { earned = true; Sound.tone(70, 0, 0.3, { type: 'sine', volume: 0.6 }); tell(`A${TYPES[e.note.length] === 'eighth' ? 'n' : ''} ${typeName(e.note.length)} note hit the rocket!`); }
          else {
            e.tower.fired = now; shot(e.tower);
            sparks.push({ from: PADS[e.tower.pad], d: place(e.note, war.tick / TICKS), same: e.same, out: e.out, until: now + 220 });
            if (e.out) { earned = true; Sound.tone(1568, 0, 0.12, { volume: 0.16 }); }
          }
        }
        if (war.shield <= 0) return end();
      }
      if (earned) refresh();
      progress(Math.min(1, war.done / FULL)); draw(now);
      frame = requestAnimationFrame(tick);
    }
    const save = () => finish({ earned: Math.min(war.done, FULL), possible: FULL, skills: skill[1] ? { 'defense-length': skill } : {} });
    function end() {
      state = 'over'; Sound.stop(); refresh();
      tell(`The rocket is out of shield. You finished ${war.done} melod${war.done === 1 ? 'y' : 'ies'}!`);
      Sound.tone(110, 0, 0.6, { type: 'sine', volume: 0.6 });
      controls.replaceChildren(h('button', { class: 'go', onclick: save }, 'See my score'));
      controls.firstChild.focus();
    }

    // ---- The field ----
    const rocket = new Image();
    rocket.src = `data:image/svg+xml,${encodeURIComponent(svg(110, 300, `<g transform="translate(55 155)">${ROCKET}</g>`).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="110" height="300" '))}`;
    const shapes = {}, shape = name => shapes[name] ||= new Path2D(GLYPHS[name]);
    function draw(now = performance.now()) {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      if (!box.width) return;
      if (canvas.width !== Math.round(box.width * ratio) || canvas.height !== Math.round(box.height * ratio)) { canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio); }
      const W = box.width, H = box.height, X = x => x * W / 1000, Y = y => y * H / 600, s = Math.min(12.5, H / 32, W / 34); // s: the size of the notes
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.fillStyle = '#eef0fb'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#d9ddf2'; g.lineWidth = 3;
      for (let y = 30; y < H; y += 46) { g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, y + 6 * Math.sin(x / 60 + y)); g.stroke(); } // ripples in the white sand
      const trace = () => {
        g.beginPath(); g.moveTo(-10, Y(LANES[0])); g.lineTo(X(870), Y(LANES[0])); g.ellipse(X(870), Y(200), X(100), Y(100), 0, -Math.PI / 2, Math.PI / 2);
        g.lineTo(X(130), Y(LANES[1])); g.ellipse(X(130), Y(400), X(100), Y(100), 0, -Math.PI / 2, Math.PI / 2, true); g.lineTo(X(915), Y(LANES[2])); g.stroke();
      };
      const wide = Math.min(H * 0.13, s * 4.6);
      g.lineCap = 'butt'; g.strokeStyle = '#c9b98a'; g.lineWidth = wide + 6; trace(); g.strokeStyle = SAND; g.lineWidth = wide; trace(); g.strokeStyle = '#8a94b8'; g.lineWidth = 2; trace();
      const paint = (list, color) => { g.fillStyle = color; for (const p of list) {
        if (p.box) g.fillRect(...p.box); else if (p.dot) { g.beginPath(); g.arc(...p.dot, 0, 7); g.fill(); }
        else { g.save(); g.translate(p.x, p.y); g.scale(p.s / 250, -p.s / 250); g.fill(shape(p.glyph)); g.restore(); }
      } };
      if (rocket.complete && rocket.naturalWidth) { const tall = H * 0.27; g.drawImage(rocket, X(955) - tall * 0.183, Y(500) - tall * 0.6, tall * 0.367, tall); }
      const reach = picked >= 0 ? picked : hover >= 0 && (length || towers.some(t => t.pad === hover)) ? hover : -1;
      if (reach >= 0) { g.fillStyle = 'rgba(255,201,41,.25)'; g.strokeStyle = SUN; g.lineWidth = 3; g.beginPath(); g.ellipse(X(PADS[reach].x), Y(PADS[reach].y), X(RANGE), Y(RANGE), 0, 0, 7); g.fill(); g.stroke(); }
      const at = d => { const p = road(Math.max(0, d)); return { x: X(p.x), y: Y(p.y) }; };
      const ring = (x, y, r, color, part = 1) => { g.strokeStyle = color; g.lineWidth = Math.max(2, s * 0.3); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + part * Math.PI * 2); g.stroke(); };
      // Notes jump every half beat, with the metronome.
      const half = Math.floor(beat * 2), ease = Math.min(1, (beat * 2 - half) / 0.6), hop = (half + ease * ease * (3 - 2 * ease)) / 2;
      for (const n of [...war.notes].reverse()) {
        const d = place(n, hop);
        if (n.health <= 0 || d <= 0 || d >= END) continue;
        const { x, y } = at(d), left = n.health / n.full;
        paint(parts(n, x - s * 0.6, y, s), INK);
        ring(x, y, s * 1.15, '#d9ddf2'); ring(x, y, s * 1.15, left > 0.6 ? '#23714a' : left > 0.3 ? '#a85200' : RED, left);
      }
      // The metronome, and the count before the first melody.
      const first = war.rounds[0].tune.meter;
      if (state === 'playing' && beat >= 0 && beat < first) { g.fillStyle = INK; g.font = `${H * 0.14}px "Bowlby One",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(Math.floor(beat) + 1), X(500), Y(300)); }
      g.save(); g.translate(s * 3, H - s * 1.2); g.fillStyle = '#a85200'; g.beginPath(); g.moveTo(-s * 1.7, 0); g.lineTo(-s * 0.7, -s * 4.4); g.lineTo(s * 0.7, -s * 4.4); g.lineTo(s * 1.7, 0); g.fill();
      g.rotate(state === 'playing' ? Math.sin((beat - 0.5) * Math.PI) * 0.5 : 0); g.strokeStyle = SUN; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -s * 0.6); g.lineTo(0, -s * 4.8); g.stroke(); g.fillStyle = INK; g.fillRect(-s * 0.5, -s * 3.9, s, s * 0.9); g.restore();
      for (const t of towers) { const since = (now - (t.fired || -999)) / 220; if (since < 1) { g.globalAlpha = 1 - since; ring(X(PADS[t.pad].x), Y(PADS[t.pad].y), s * (3 + since * 2.4), SUN); g.globalAlpha = 1; } }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const k = sparks[i], left = (k.until - now) / 220;
        if (left <= 0) { sparks.splice(i, 1); continue; }
        const { x, y } = at(k.d);
        g.globalAlpha = Math.min(1, left * 1.5); g.strokeStyle = k.same ? RED : '#8a94b8'; g.lineWidth = k.same ? 5 : 2; g.beginPath(); g.moveTo(X(k.from.x), Y(k.from.y)); g.lineTo(x, y); g.stroke();
        if (k.out) ring(x, y, s * (1 + (1 - left) * 2.6), SUN);
        g.globalAlpha = 1;
      }
    }
    const resized = () => { if (state !== 'playing') draw(); }, away = () => { if (document.hidden) pause(); };
    addEventListener('resize', resized); document.addEventListener('visibilitychange', away);
    onLeave(() => { cancelAnimationFrame(frame); Sound.stop(); removeEventListener('resize', resized); document.removeEventListener('visibilitychange', away); });
    rocket.onload = resized;
    show(); refresh();
    tell('Choose a tower and tap a pad. Then start the music.');
  }

  return { id: 'defense', title: 'Melody Defense', blurb: 'Build rhythm towers, keep the beat and see how many melodies you can stop.', levels: LEVELS, brief, start, melody, battle, step, pay, louder, SONGS, COST, COINS, PADS, FULL, TICKS, verdict: points => { const n = Math.round(points * FULL / 1000); return n >= FULL ? `You finished ${FULL} melodies or more!` : `You finished ${n} melod${n === 1 ? 'y' : 'ies'}. A full score takes ${FULL}.`; }, skillName: key => key === 'defense-length' ? 'Matching towers to note lengths' : null };
})();
