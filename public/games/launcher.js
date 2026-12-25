// Note Launcher: a first-person game. Look around the dunes and launch notes at the card that fits the prompt.
const LauncherGame = (() => {
  const LEVELS = ['Note shapes', 'Treble staff targets', 'Sign targets', 'Two clefs', 'Ledger lines up high', 'Sharps and flats', 'Major keys', 'Minor keys'].map(title => ({ title })); // level 4 is grade 4, and so on
  const WAVES = 12, TARGETS = 4;
  const SECONDS = level => level <= 3 ? 30 : 34 - level; // how long the cards stay
  const INK = '#14264a', SUN = '#ffc929', RED = '#d5331f', SAND = '#fffdf7';
  let relaxed = false; // "No time limit", chosen before the mission

  // ---- What to hit. A wave is { skill, prompt, cards: [svg], answer, explain, hear, reward }. ----
  // hear plays before the shot in listening waves. reward plays after a right hit.
  function wave(skill, prompt, right, wrong, explain, extra = {}) {
    const cards = shuffle([right, ...wrong]);
    return { skill, prompt, cards, answer: cards.indexOf(right), explain, ...extra };
  }
  const capital = text => text[0].toUpperCase() + text.slice(1);
  function symbolWaves(types, count) {
    const list = [];
    while (list.length < count) list.push(...shuffle(types));
    return list.slice(0, count).map(type => {
      const name = RhythmGame.VALUES[type][1], wrong = shuffle(types.filter(t => t !== type)).slice(0, TARGETS - 1);
      return wave(type, `Hit the ${name}`, Notation.picture(type), wrong.map(Notation.picture), `${capital(name)}. ${RhythmGame.VALUES[type][2]}`.replace(/([a-z\d])$/, '$1.'));
    });
  }
  const staffCard = (clef, name, mark) => Notation.staff(clef, [{ name, mark, x: 130 }], { width: 210, height: 190, space: 17 }).html;
  function staffWaves(level, count) {
    const { clef, notes } = NotesGame.levels[level - 1], all = notes.map(n => n.includes('-') ? n.split('-') : [clef, n]);
    return shuffle(all).slice(0, count).map(([c, name]) => {
      const seen = new Set([name[0]]), wrong = shuffle(all).filter(([, n]) => !seen.has(n[0]) && seen.add(n[0])).slice(0, TARGETS - 1);
      return wave(`${c}-${name}`, `Hit the note ${name[0]}`, staffCard(c, name), wrong.map(w => staffCard(...w)), `That note is ${name[0]} in the ${c} clef.`, { reward: [[name, 0, 0.9]] });
    });
  }
  function accidentalWaves(count) {
    const marked = [...['F4', 'C5', 'G4', 'D5', 'A4'].map(n => [n, 'sharp']), ...['B4', 'E5', 'A4', 'D5', 'G4'].map(n => [n, 'flat'])];
    return shuffle(marked).slice(0, count).map(([name, mark]) => {
      const other = mark === 'sharp' ? 'flat' : 'sharp', near = `${'CDEFGAB'[('CDEFGAB'.indexOf(name[0]) + 6) % 7]}${name[0] === 'C' ? name[1] - 1 : name[1]}`;
      return wave('sharps-flats', `Hit ${name[0]} ${mark}`, staffCard('treble', name, mark), [staffCard('treble', name, other), staffCard('treble', name), staffCard('treble', near, mark)],
        `The ${mark} sign makes it ${name[0]} ${mark}.`, { reward: [[name[0] + (mark === 'sharp' ? '#' : 'b') + name[1], 0, 0.9]] });
    });
  }
  function keyWaves(minor, count) {
    const all = Object.keys(NotesGame.KEYS).map(Number);
    return shuffle(all).slice(0, count).map(n => {
      const key = NotesGame.KEYS[n][minor ? 1 : 0], mode = minor ? 'minor' : 'major';
      const root = `${key[0]}${key.endsWith('sharp') ? '#' : key.endsWith('flat') ? 'b' : ''}4`, midi = Math.round(69 + 12 * Math.log2(Sound.pitch(root) / 440));
      return wave(`${mode}-keys`, `Hit the key signature of ${key} ${mode}`, NotesGame.keyPicture(n), shuffle(all.filter(x => x !== n)).slice(0, TARGETS - 1).map(NotesGame.keyPicture),
        `${key} ${mode} has ${NotesGame.signs(n)}.`, { reward: [[[midi, midi + (minor ? 3 : 4), midi + 7], 0, 1.2, 0.18]] });
    });
  }
  const signWaves = (level, count) => shuffle(SignalsGame.levels[level - 1].ids).slice(0, count).map(id => {
    const { SIGNS } = SignalsGame, wrong = shuffle(SignalsGame.levels[level - 1].ids.filter(x => x !== id)).slice(0, TARGETS - 1);
    return wave(id, `Hit the sign: ${SIGNS[id].means}`, SIGNS[id].art, wrong.map(w => SIGNS[w].art), `${capital(SIGNS[id].name)}: ${SIGNS[id].means}.`, { reward: SIGNS[id].hear });
  });
  // Listening waves come from the ear training games.
  const earWaves = (id, level, prompt, count) => EarGames.list.find(g => g.id === id).questions(level).slice(0, count)
    .map(q => ({ skill: q.skill, prompt, cards: q.choices.map(c => c.html), answer: q.answer, explain: q.explain, hear: q.autoplay }));
  function rounds(level) {
    if (level === 1) return symbolWaves(['quarter', 'half', 'whole', 'eighth', 'dotted-half', 'quarter-rest'], WAVES);
    if (level === 2) return shuffle([...staffWaves(1, 4), ...staffWaves(2, 8)]);
    if (level === 3) return shuffle([1, 2, 3].flatMap(l => signWaves(l, 4)));
    const reading = level <= 5 ? staffWaves(level, 4) : level === 6 ? accidentalWaves(4) : keyWaves(level === 8, 4);
    return shuffle([...reading, ...symbolWaves(RhythmGame.levels[level - 1].learn, 2), ...signWaves(level, 2),
      ...earWaves('melody', level - 2, 'Listen, then hit the tune you hear', 2), ...earWaves('dictation', level - 2, 'After 4 clicks, hit the rhythm you hear', 2)]);
  }

  // ---- The first-person view ----
  // World units are meters: x is right, y is up, z is ahead. The player stands near 0, 0.
  function makeView(canvas) {
    const g = canvas.getContext('2d'), cam = { x: 0, y: 1.7, z: 0, yaw: 0, pitch: 0.12 };
    let W = 0, H = 0, f = 0;
    function resize() {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      W = box.width; H = box.height; f = Math.max(W * 0.8, H * 0.9);
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function project(x, y, z) {
      const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, across = dx * Math.cos(cam.yaw) - dz * Math.sin(cam.yaw), ahead = dx * Math.sin(cam.yaw) + dz * Math.cos(cam.yaw);
      const depth = dy * Math.sin(cam.pitch) + ahead * Math.cos(cam.pitch), up = dy * Math.cos(cam.pitch) - ahead * Math.sin(cam.pitch);
      return depth < 0.4 ? null : { x: W / 2 + across * f / depth, y: H / 2 - up * f / depth, scale: f / depth };
    }
    // The point `far` meters away along the line of sight through a screen position.
    function pointAt(sx, sy, far) {
      const across = (sx - W / 2) / f, up = (H / 2 - sy) / f, ahead = Math.cos(cam.pitch) - up * Math.sin(cam.pitch), length = Math.hypot(across, up, 1);
      return [cam.x + far * (across * Math.cos(cam.yaw) + ahead * Math.sin(cam.yaw)) / length, cam.y + far * (Math.sin(cam.pitch) + up * Math.cos(cam.pitch)) / length, cam.z + far * (ahead * Math.cos(cam.yaw) - across * Math.sin(cam.yaw)) / length];
    }
    return { g, cam, resize, project, pointAt, get W() { return W; }, get H() { return H; }, get f() { return f; } };
  }
  // Canvas pictures from the same SVG drawings the other games use.
  function sprite(source) {
    const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(source), size = 640 / Math.max(w, h), img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(source.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * size}" height="${h * size}" `))}`;
    return { img, aspect: w / h };
  }
  const drawSprite = (g, s, x, y, w, h) => { if (s.img.complete && s.img.naturalWidth) g.drawImage(s.img, x, y, w, h); };

  const PROPS = () => [ // [picture, x, z, height in meters]
    [sprite(svg(64, 64, AVATAR_ART.radar)), -26, 46, 11], [sprite(svg(110, 300, `<g transform="translate(55 155)">${ROCKET}</g>`)), 21, 62, 24],
    ...[[-9, 17, 2.4], [12, 20, 2.8], [-17, 30, 3], [27, 34, 3.4], [5, 40, 3], [-5, 9, 1.4], [8, 10, 1.6]].map(([x, z, tall]) => [sprite(svg(64, 64, AVATAR_ART.yucca)), x, z, tall]),
  ].sort((a, b) => b[2] - a[2]);
  const trailX = z => 5 * Math.sin(z / 16) - 0.6; // the staff in the sand winds into the distance

  function drawWorld(view, props) {
    const { g, cam, W, H, f, project } = view, horizon = H / 2 + Math.tan(cam.pitch) * f;
    const bearing = angle => W / 2 + Math.tan(Math.max(-1.35, Math.min(1.35, angle - cam.yaw))) * f; // things too far away to walk past
    const sky = g.createLinearGradient(0, horizon - H, 0, horizon);
    sky.addColorStop(0, '#125a9c'); sky.addColorStop(0.65, '#3f9bd0'); sky.addColorStop(1, '#bfe6ec');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(bearing(0.42), horizon - f * 0.52, f * 0.055, 0, 7); g.fill();
    for (const [color, tall, seed] of [['#8f9fd0', 0.13, 1], ['#6c78b4', 0.075, 4]]) {
      g.fillStyle = color; g.beginPath(); g.moveTo(-10, horizon + 2);
      for (let a = -1.3; a <= 1.3; a += 0.065) g.lineTo(bearing(a), horizon - f * tall * (0.55 + 0.3 * Math.sin(a * 9 + seed) + 0.28 * Math.sin(a * 23 + seed * 2)));
      g.lineTo(W + 10, horizon + 2); g.fill();
    }
    const sand = g.createLinearGradient(0, horizon, 0, H);
    sand.addColorStop(0, '#dfe3f5'); sand.addColorStop(0.35, '#fffdf7'); sand.addColorStop(1, '#eef0fb');
    g.fillStyle = sand; g.fillRect(0, horizon, W, H - horizon + 1);
    for (const [z, tall, color] of [[95, 3.6, '#e3e7f7'], [58, 2, '#eef0fb']]) { // rows of dunes
      g.fillStyle = color; g.beginPath(); let started = false;
      for (let x = -150; x <= 150; x += 6) { const p = project(x, tall * (0.6 + 0.4 * Math.sin(x / 13 + z)), z); if (p) { started ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); started = true; } }
      const a = project(150, 0, z), b = project(-150, 0, z); if (a && b) { g.lineTo(a.x, a.y); g.lineTo(b.x, b.y); } g.fill();
    }
    g.strokeStyle = '#a9b1d6';
    for (let i = -2; i <= 2; i++) {
      let last = null;
      for (let z = 1.5; z < 56; z *= 1.13) { const p = project(trailX(z) + i * 0.62, 0, z); if (p && last) { g.lineWidth = Math.max(0.7, Math.min(5, p.scale * 0.045)); g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke(); } last = p; }
    }
    g.fillStyle = '#5b6799';
    [[6, 1], [8.5, -1], [12, 0], [17, 2], [24, -1], [33, 1]].forEach(([z, line]) => { const p = project(trailX(z) + line * 0.62, 0, z); if (p) drawNote(g, p.x, p.y, p.scale * 0.6, 0); });
    for (const [s, x, z, tall] of props) { const p = project(x, 0, z); if (p) drawSprite(g, s, p.x - tall * s.aspect * p.scale / 2, p.y - tall * p.scale * 0.96, tall * s.aspect * p.scale, tall * p.scale); }
    const post = project(-13, 0, 24);
    if (post) {
      const m = post.scale; g.fillStyle = '#6e5638'; g.fillRect(post.x - 2.2 * m, post.y - 2.6 * m, 0.3 * m, 2.6 * m); g.fillRect(post.x + 1.9 * m, post.y - 2.6 * m, 0.3 * m, 2.6 * m);
      g.fillStyle = INK; g.fillRect(post.x - 3.2 * m, post.y - 4.4 * m, 6.4 * m, 2.1 * m);
      g.fillStyle = SAND; g.textAlign = 'center'; g.font = `${0.75 * m}px "Bowlby One",Impact,sans-serif`; g.fillText('White Sands', post.x, post.y - 3.5 * m); g.font = `${0.52 * m}px "Bowlby One",Impact,sans-serif`; g.fillText('Missile Range', post.x, post.y - 2.75 * m);
    }
  }
  // A quarter note about `size` pixels wide, in the current color.
  function drawNote(g, x, y, size, turn) {
    g.save(); g.translate(x, y); g.rotate(turn);
    g.beginPath(); g.ellipse(0, 0, size * 0.5, size * 0.36, -0.35, 0, 7); g.fill();
    g.fillRect(size * 0.36, -size * 1.7, size * 0.13, size * 1.65); g.restore();
  }
  // The launcher is a brass horn that always points at the crosshair.
  function drawLauncher({ g, W, H }, aim, kick) {
    const size = Math.min(W, H * 1.4), bx = W * 0.5 + (aim.x - W / 2) * 0.25 + size * 0.16, by = H + size * 0.05, angle = Math.atan2(aim.y - by, aim.x - bx), long = size * 0.21;
    g.save(); g.translate(bx - Math.cos(angle) * kick * size * 0.06, by - Math.sin(angle) * kick * size * 0.06); g.rotate(angle);
    g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round';
    const r = size * 0.042;
    g.fillStyle = SUN; g.beginPath(); g.moveTo(-long * 0.3, -r * 1.2); g.lineTo(long * 0.7, -r * 0.8); g.quadraticCurveTo(long * 0.92, -r * 0.9, long, -r * 1.8); g.lineTo(long, r * 1.8); g.quadraticCurveTo(long * 0.92, r * 0.9, long * 0.7, r * 0.8); g.lineTo(-long * 0.3, r * 1.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = RED; g.beginPath(); g.rect(long * 0.32, -r * 1.02, long * 0.12, r * 2.04); g.fill(); g.stroke();
    g.fillStyle = SAND; for (const x of [0.5, 0.58, 0.66]) { g.beginPath(); g.arc(long * x, -r * 0.95, r * 0.3, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#a66f00'; g.beginPath(); g.ellipse(long, 0, r * 0.55, r * 1.8, 0, 0, 7); g.fill(); g.stroke();
    g.restore();
    return { x: bx + Math.cos(angle) * long, y: by + Math.sin(angle) * long };
  }

  // Where the cards hang, in meters. Wide cards make two rows, and long rhythms make one column on a narrow screen.
  function layout(aspect, narrow) {
    if (narrow) return aspect > 3 ? { w: 10, at: [[0, 10], [0, 7.2], [0, 4.4], [0, 1.7]] } : { w: aspect < 1.3 ? 4.5 : 5.3, at: [[-2.85, 8.3], [2.85, 8.3], [-2.85, 3.5], [2.85, 3.5]].map(([x, y]) => [x, aspect > 1.9 ? y - 0.4 : y]) };
    if (aspect > 1.9) return { w: Math.min(7.2, 2.5 * aspect), at: [[-4, 6.9], [4, 6.9], [-4, 3.2], [4, 3.2]] };
    return { w: 3.4, at: [[-6.3, 4.5], [-2.1, 5.3], [2.1, 4.6], [6.3, 5.3]] };
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const waves = game.rounds(level), skills = {}, limit = relaxed ? Infinity : SECONDS(level);
    let earned = 0, index = -1, current, targets = [], shots = [], bits = [], phase = 'aim', since = 0, tries = 0, kick = 0, wait = 0, cooldown = 0, frame = 0, last = 0;
    const canvas = h('canvas', { class: 'range', tabindex: 0, role: 'img', 'aria-label': 'First-person view of the dunes with four floating cards' });
    const title = h('h2', { 'aria-live': 'polite' }), again = h('button', { onclick: () => { current.hear && current.hear(); canvas.focus({ preventScroll: true }); } }, 'Hear it again (H)'), verdict = h('p', { class: 'verdict', role: 'status' });
    stage.replaceChildren(h('div', { class: 'row spread' }, title, again), canvas, verdict, h('p', { class: 'small soft' }, 'Mouse or touch: point at a card and press. Keyboard: arrows or 1 to 4 aim, space launches, and A, D, W, S walk.'));
    const view = makeView(canvas), aim = { x: 0, y: 0 }, keys = new Set(), props = PROPS(), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    view.resize(); aim.x = view.W / 2; aim.y = view.H * 0.45;

    const center = t => [t.x + (calm ? 0 : Math.sin(t.clock * 0.7 + t.n * 2) * 0.22), t.y + t.lift + (calm ? 0 : Math.sin(t.clock * 1.1 + t.n) * 0.16), t.z];
    function next() {
      if (++index === waves.length) return finish({ earned, possible: waves.length, skills });
      progress(index / waves.length);
      current = waves[index]; phase = 'aim'; since = 0; tries = 0; shots = [];
      const cards = current.cards.map(sprite), { w, at } = layout(cards[0].aspect, view.W < 520), order = shuffle(at.map((_, i) => i)).slice(0, cards.length).sort((a, b) => a - b);
      targets = cards.map((card, n) => ({ n, card, x: at[order[n]][0], y: at[order[n]][1], z: calm ? 14 : 44, w, h: w / card.aspect, clock: 0, lift: 0, state: 'up', color: [SUN, RED, '#1d74b8', '#2f7a4d'][n] }));
      title.textContent = current.prompt; verdict.textContent = ''; again.classList.toggle('hidden', !current.hear);
      if (current.hear) current.hear();
    }
    function settle(points, text) {
      const s = skills[current.skill] ||= [0, 0]; s[0] += points; s[1]++;
      earned += points; phase = 'done'; wait = points ? 1.7 : 6; verdict.textContent = text;
    }
    function hit(t) {
      const right = t.n === current.answer, [x, y, z] = center(t);
      if (right) {
        t.state = 'popped'; targets.forEach(o => { if (o !== t && o.state === 'up') o.state = 'leaving'; });
        for (let i = 0; i < (calm ? 0 : 26); i++) bits.push({ x, y: y + t.h / 2, z, vx: (Math.random() - 0.5) * 9, vy: Math.random() * 6, vz: (Math.random() - 0.5) * 5, life: 1.3, color: pick([SUN, RED, '#1d74b8', INK]) });
        Sound.stop(); current.reward ? Sound.phrase(current.reward) : Sound.right();
        settle(tries ? 0.5 : 1, `${tries ? 'Got it on the second try!' : 'Direct hit!'} ${current.explain}`);
      } else {
        t.state = 'wrong'; tries++; Sound.wrong();
        if (tries === 1) verdict.textContent = 'Not that one. You have one more try for half the points.';
        else reveal('Not quite.');
      }
    }
    function reveal(lead) {
      targets.forEach(o => { if (o.n !== current.answer) o.state = 'leaving'; });
      settle(0, `${lead} ${current.explain} The right card is glowing. Launch a note at it to go on.`);
    }
    // The card under a screen position, with a little help around the edges.
    function cardAt(sx, sy) {
      return targets.filter(t => t.state === 'up').find(t => { const p = view.project(...center(t)); return p && Math.abs(sx - p.x) < t.w * p.scale / 2 + 8 && Math.abs(sy - p.y) < t.h * p.scale / 2 + 8; });
    }
    function fire() {
      if (cooldown > 0) return;
      Sound.start(); cooldown = 0.32; kick = 1;
      if (!current.hear) Sound.tone(196, 0, 0.09, { type: 'sine', volume: 0.3 });
      const t = cardAt(aim.x, aim.y);
      shots.push({ from: view.pointAt(view.muzzle?.x ?? view.W / 2, view.muzzle?.y ?? view.H, 2), to: t ? null : view.pointAt(aim.x, aim.y, 45), target: t, age: 0, time: t ? 0.3 : 0.7 });
    }
    const place = e => { const box = canvas.getBoundingClientRect(); aim.x = Math.max(0, Math.min(view.W, e.clientX - box.left)); aim.y = Math.max(0, Math.min(view.H, e.clientY - box.top)); };
    canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') place(e); });
    canvas.addEventListener('pointerdown', e => { if (e.button) return; place(e); fire(); });
    const down = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === ' ' && document.activeElement?.tagName === 'BUTTON') return; // let a focused button work
      if (key === ' ') { e.preventDefault(); if (!e.repeat) fire(); }
      else if (/^[1-4]$/.test(key)) { const t = targets[key - 1], p = t && t.state === 'up' && view.project(...center(t)); if (p) { aim.x = Math.max(0, Math.min(view.W, p.x)); aim.y = Math.max(0, Math.min(view.H, p.y)); aim.follow = t; } }
      else if (key === 'h') { if (current.hear && !e.repeat) current.hear(); }
      else if (/^(Arrow(Left|Right|Up|Down)|[wasd])$/.test(key)) { e.preventDefault(); keys.add(key); }
    };
    const up = e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key), clear = () => keys.clear();
    const sized = () => { const x = aim.x / view.W, y = aim.y / view.H; view.resize(); aim.x = x * view.W; aim.y = y * view.H; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear); window.addEventListener('resize', sized);
    onLeave(() => { cancelAnimationFrame(frame); Sound.stop(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); window.removeEventListener('resize', sized); });

    function update(dt) {
      const { cam } = view, held = (a, b) => (keys.has(b) ? 1 : 0) - (keys.has(a) ? 1 : 0), ax = held('ArrowLeft', 'ArrowRight'), ay = held('ArrowUp', 'ArrowDown');
      if (ax || ay) { aim.follow = null; aim.x = Math.max(0, Math.min(view.W, aim.x + ax * view.W * 0.62 * dt)); aim.y = Math.max(0, Math.min(view.H, aim.y + ay * view.H * 0.8 * dt)); }
      cam.x = Math.max(-6, Math.min(6, cam.x + held('a', 'd') * 5 * dt)); cam.z = Math.max(-3, Math.min(4, cam.z + held('s', 'w') * 5 * dt));
      // Looking follows the crosshair, so moving it to an edge turns your head.
      const ease = Math.min(1, dt * 4), turn = calm ? 0 : 0.34;
      cam.yaw += ((aim.x / view.W - 0.5) * 2 * turn - cam.yaw) * ease; cam.pitch += (0.17 - (aim.y / view.H - 0.5) * (calm ? 0 : 0.2) - cam.pitch) * ease;
      kick = Math.max(0, kick - dt * 5); cooldown -= dt; since += dt;
      for (const t of targets) {
        t.clock += dt;
        if (t.state === 'up') t.z += (14 - t.z) * Math.min(1, dt * 2.2);
        else if (t.state === 'popped') t.lift -= dt * 9;
        else if (t.state !== 'gone') { t.lift += dt * (4 + t.lift * 2); if (t.lift > 22) t.state = 'gone'; }
      }
      if (aim.follow?.state === 'up') { const p = view.project(...center(aim.follow)); if (p) { aim.x += (p.x - aim.x) * ease * 2; aim.y += (p.y - aim.y) * ease * 2; } }
      for (const s of shots) if ((s.age += dt) >= s.time && !s.done) {
        s.done = true;
        if (!s.target || s.target.state !== 'up') continue;
        if (phase === 'aim') hit(s.target);
        else if (s.target.n === current.answer) { s.target.state = 'popped'; Sound.right(); wait = 0.5; }
      }
      shots = shots.filter(s => !s.done);
      for (const b of bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 9 * dt; }
      bits = bits.filter(b => b.life > 0);
      if (phase === 'aim' && since > limit && !shots.length) reveal('Time is up.');
      else if (phase === 'done' && (wait -= dt) <= 0) next();
    }
    function draw() {
      const { g, W, H, project } = view;
      drawWorld(view, props);
      for (const t of targets) {
        if (t.state === 'gone') continue;
        const p = project(...center(t)); if (!p) continue;
        const w = t.w * p.scale, tall = t.h * p.scale, x = p.x - w / 2, y = p.y - tall / 2, r = 0.4 * p.scale;
        if (t.state !== 'popped') for (const side of [x + r * 0.9, x + w - r * 0.9]) {
          g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(side, y); g.lineTo(side, y - r * 0.6); g.stroke();
          g.fillStyle = t.color; g.beginPath(); g.ellipse(side, y - r * 1.5, r * 0.8, r, 0, 0, 7); g.fill(); g.stroke();
        }
        const glow = phase === 'done' && t.n === current.answer && t.state === 'up';
        if (glow) { g.fillStyle = SUN; g.fillRect(x - 12, y - 12, w + 24, tall + 24); }
        g.fillStyle = t.state === 'wrong' ? '#ffd9d3' : t.state === 'popped' ? '#c9f0d8' : '#fff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.rect(x, y, w, tall); g.fill(); g.stroke();
        const pad = 0.05; drawSprite(g, t.card, x + w * pad, y + tall * pad, w * (1 - 2 * pad), tall * (1 - 2 * pad));
        if (t.state === 'wrong') { g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 8, y + 8); g.lineTo(x + w - 8, y + tall - 8); g.moveTo(x + w - 8, y + 8); g.lineTo(x + 8, y + tall - 8); g.stroke(); }
      }
      for (const b of bits) { const p = project(b.x, b.y, b.z); if (p) { g.fillStyle = b.color; drawNote(g, p.x, p.y, p.scale * 0.32, b.life * 5); } }
      view.muzzle = drawLauncher(view, aim, kick);
      for (const s of shots) {
        const k = Math.min(1, s.age / s.time), to = s.target ? center(s.target) : s.to, arc = s.target ? Math.sin(k * Math.PI) * 0.7 : -6 * k * k;
        for (let i = 3; i >= 0; i--) { // the note and a short trail
          const q = Math.max(0, k - i * 0.05), p = project(...s.from.map((v, axis) => v + (to[axis] - v) * q + (axis === 1 ? arc * (q / (k || 1)) : 0)));
          if (p) { g.globalAlpha = i ? 0.3 - i * 0.07 : 1; g.fillStyle = i ? SUN : INK; drawNote(g, p.x, p.y, Math.min(H * 0.12, p.scale * 0.75), q * 7); }
        }
        g.globalAlpha = 1;
      }
      const over = cardAt(aim.x, aim.y), size = 17; // crosshair: turns red over a card
      for (const [color, thick] of [[SAND, 7], [over ? RED : INK, 3]]) {
        g.strokeStyle = color; g.lineWidth = thick; g.beginPath(); g.arc(aim.x, aim.y, size, 0, 7);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(aim.x + dx * size * 0.45, aim.y + dy * size * 0.45); g.lineTo(aim.x + dx * size * 1.5, aim.y + dy * size * 1.5); }
        g.stroke();
      }
      if (phase === 'aim' && limit < Infinity) {
        const left = Math.max(0, 1 - since / limit), wide = Math.min(260, W * 0.5);
        g.fillStyle = SAND; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(W / 2 - wide / 2, 12, wide, 12); g.fill();
        g.fillStyle = left < 0.25 ? RED : SUN; g.fillRect(W / 2 - wide / 2, 12, wide * left, 12); g.stroke();
      }
    }
    function tick(now) {
      if (!canvas.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      update(dt);
      if (index < waves.length) { draw(); frame = requestAnimationFrame(tick); }
    }
    next();
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(tick);
  }

  const brief = level => h('div', { class: 'stack' }, h('p', {}, 'You are out on the dunes with a brass horn that launches notes. Four cards float in, held up by balloons. Read the prompt, find the right card and launch a note at it.'),
    h('ol', { class: 'steps' },
      h('li', {}, h('b', {}, 'Read or listen'), h('span', {}, level > 3 ? 'Some prompts are words. For others you listen first, and H plays the music again.' : 'The words above the range tell you what to hit.')),
      h('li', {}, h('b', {}, 'Aim'), h('span', {}, 'Point with the mouse or your finger. On a keyboard, use the arrow keys, or 1 to 4 to aim at a card.')),
      h('li', {}, h('b', {}, 'Launch'), h('span', {}, 'Click, tap or press the space bar. Notes that hit nothing cost nothing.'))),
    h('p', {}, `There are ${WAVES} waves. The first try is worth the most, and a second try earns half.`),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: relaxed, onchange: e => { relaxed = e.target.checked; } }), 'No time limit'));

  const game = { id: 'launcher', title: 'Note Launcher', blurb: 'Look around the dunes and launch notes at the right music.', levels: LEVELS, brief, rounds, start, layout,
    skillName: () => null }; // every skill here belongs to another game
  return game;
})();
