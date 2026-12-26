// Note Launcher: a first-person hunting game. The player walks around inside a giant ring of music staff.
// A melody writes itself on the staff as it plays, and the player launches notes at the right notes only.
const LauncherGame = (() => {
  const LEVELS = ['Hunt the note shapes', 'Hunt on the treble staff', 'Loud, soft, short and strong', 'Hunt in two clefs', 'Ledger lines up high', 'Sharps and flats', 'Major keys', 'Minor keys'].map(title => ({ title })); // level 4 is grade 4, and so on
  const HUNTS = 6, MISS = 0.5; // melodies in a mission, and what a wrong shot costs, in notes
  const BPM = [84, 84, 84, 90, 96, 104, 112, 116]; // the fastest melodies in each level
  const STAY = [12, 11, 11, 10, 10, 9, 8, 8]; // how many beats a note stays before it gets away
  const RUN = [0, 0, 0, 0.1, 0.2, 0.3, 0.4, 0.4]; // how far notes run along the staff in one beat, in meters
  const RING = 18, WALK = 10, REACH = 15, LINE = 2.2, SPACE = 1, BEAT = 3.5; // meters: radius of the staff, how far the player can walk from the middle, reach of the launcher, height of the lowest line, gap between lines, length of a beat
  const INK = '#14264a', SUN = '#ffc929', RED = '#d5331f', SAND = '#fffdf7', GREEN = '#2f7a4d';
  let relaxed = false; // "Easy pace", chosen before the mission

  // ---- The hunts. A hunt is { title, prompt, explain, clef, key, bpm, meter, beats, notes }. ----
  // A note is { at, beats, midi, type, letter, octave, sign, spot, name, mark, loud, right, skill }. spot: steps above the lowest line.
  const TYPES = { 0.5: 'eighth', 1: 'quarter', 1.5: 'dotted-quarter', 2: 'half', 3: 'dotted-half', 4: 'whole' };
  const SCALE = [0, 2, 4, 5, 7, 9, 11], LOW = { treble: 30, bass: 18 }; // LOW: E4 and G2, counted in letters
  // Minor tunes, in the public domain. Steps count from the home note of the relative major, as in JAM_SONGS.
  const MINOR = [
    { title: 'God Rest Ye Merry, Gentlemen', beats: 4, bpm: 112, tune: '6,:1 6,:1 3:1 3:1 | 2:1 1:1 7,:1 6,:1 | 5,:1 6,:1 7,:1 1:1 | 2:1 3:3' },
    { title: 'We Three Kings', beats: 3, bpm: 116, tune: '3:2 2:1 | 1:2 6,:1 | 7,:1 1:1 7,:1 | 6,:3 | 3:2 2:1 | 1:2 6,:1 | 7,:1 1:1 7,:1 | 6,:3' },
    { title: 'Greensleeves', beats: 3, bpm: 112, tune: '1:2 2:1 | 3:1.5 4:.5 3:1 | 2:2 7,:1 | 5,:1.5 6,:.5 7,:1 | 1:2 6,:1 | 6,:1.5 5#,:.5 6,:1 | 7,:2 5#,:1 | 3,:3' },
    { title: 'Swan Lake', beats: 4, bpm: 96, tune: '3:2 6,:.5 7,:.5 1:.5 2:.5 | 3:1.5 1:.5 3:1.5 1:.5 | 3:1.5 6,:.5 1:.5 6,:.5 4,:.5 1:.5 | 6,:4' },
  ];
  // Phrases of a song that fit the staff ring: whole measures, no rests and no notes shorter than an eighth.
  function phrases(song) {
    const size = song.beats < 3 ? 8 : song.beats < 4 ? 6 : 4, all = [];
    let at = 0;
    if (song.swing || song.beats > 4) return all;
    const notes = JamGame.parse(song.tune).map(n => { const note = { ...n, at }; at += n.beats; return note; });
    const step = song.title === 'We Three Kings' || song.title === 'Greensleeves' ? 2 : 4;
    for (let from = 0; (from + size) * song.beats <= at + 0.01; from += step) {
      const start = from * song.beats, end = start + size * song.beats, part = notes.filter(n => n.at > start - 0.01 && n.at < end - 0.01).map(n => ({ ...n, at: n.at - start }));
      if (part[0]?.at < 0.01 && part.every(n => n.half !== null && TYPES[n.beats] && n.at * 2 % 1 === 0) && Math.abs(part.reduce((sum, n) => sum + n.beats, 0) - size * song.beats) < 0.01) all.push({ title: song.title, bpm: song.bpm, meter: song.beats, beats: size * song.beats, notes: part });
    }
    return all;
  }
  const KEY_NOTES = { sharp: 'FCGDAEB', flat: 'BEADGCF' };
  const signOf = (letter, key) => KEY_NOTES[key < 0 ? 'flat' : 'sharp'].slice(0, Math.abs(key)).includes(letter) ? Math.sign(key) : 0;
  const spoken = (letter, bend) => `${letter}${bend ? bend > 0 ? ' sharp' : ' flat' : ''}`;
  // Writes a phrase on a staff. key: sharps (above 0) or flats (below 0). middle: the spot the tune should sit around.
  function write(phrase, clef, key, middle, signature) {
    const home = NotesGame.KEYS[key][0], letter = 'CDEFGAB'.indexOf(home[0]), bend = home.endsWith('flat') ? -1 : home.endsWith('sharp') ? 1 : 0;
    const steps = phrase.notes.map(n => n.step - 1 + 7 * n.up), center = (Math.min(...steps) + Math.max(...steps)) / 2;
    const octave = Math.round((middle + LOW[clef] - letter - center) / 7), base = 12 * (octave + 1) + SCALE[letter] + bend;
    const notes = phrase.notes.map((n, i) => {
      const place = octave * 7 + letter + steps[i], name = 'CDEFGAB'[place % 7], high = Math.floor(place / 7), midi = base + n.half, change = midi - (12 * (high + 1) + SCALE[place % 7]), usual = signature ? signOf(name, key) : 0;
      return { at: n.at, beats: n.beats, midi, type: TYPES[n.beats], step: n.step, letter: name, octave: high, bend: change, sign: change === usual ? null : change ? change > 0 ? 'sharp' : 'flat' : 'natural', spot: place - LOW[clef], name: spoken(name, change), mark: null, loud: null };
    });
    return { ...phrase, clef, key: signature ? key : 0, notes };
  }
  // A hunt from a written tune: right(n) says which notes to catch, and skill(n) is what a note counts for.
  const hunt = (tune, prompt, right, skill, explain, call) => ({ ...tune, prompt, explain, notes: tune.notes.map(n => ({ ...n, right: right(n), skill: skill(n), call: call(n) })) });
  const byName = tune => n => `${tune.clef}-${n.letter}${n.octave}`;
  // Every hunt that a phrase can give in a level.
  function options(level, phrase) {
    if (level === 1 || level === 3) {
      const tune = write(phrase, 'treble', pick([0, 0, 1, -1]), 4, true);
      if (level === 1) return ['quarter', 'half', 'eighth', 'whole', 'dotted-half', 'dotted-quarter'].map(type => {
        const name = t => RhythmGame.VALUES[t][1];
        return { kind: type, ...hunt(tune, `Hunt the ${name(type)}s`, n => n.type === type, n => n.type, `${RhythmGame.VALUES[type][2]}`.replace(/([a-z\d])$/, '$1.'), n => name(n.type)) };
      });
      const chosen = shuffle(tune.notes.map((_, i) => i)), few = Math.max(3, Math.round(chosen.length * 0.35));
      const dress = mark => ({ ...tune, notes: tune.notes.map((n, i) => ({ ...n, mark: chosen.indexOf(i) < few ? mark : chosen.indexOf(i) < few * 1.6 ? mark === 'accent' ? 'staccato' : 'accent' : null })) });
      const first = Math.random() < 0.5, volume = { ...tune, notes: tune.notes.map(n => ({ ...n, loud: (Math.floor(n.at / tune.beats * 4) % 2 === 0) === first })) };
      const marked = (mark, text, explain) => ({ kind: mark, ...hunt(dress(mark), text, n => n.mark === mark, n => n.mark || mark, explain, n => n.mark || 'no sign') });
      const level3 = (loud, text, explain) => ({ kind: loud ? 'f' : 'p', ...hunt(volume, text, n => n.loud === loud, n => n.loud ? 'f' : 'p', explain, n => n.loud ? 'forte' : 'piano') });
      return [marked('staccato', 'Hunt the staccato notes', 'A dot above or below the note means short and bouncy.'), marked('accent', 'Hunt the notes with an accent', 'The sideways v means play this note stronger.'),
        level3(true, 'Hunt the forte notes', 'The sign f means loud, until the next sign.'), level3(false, 'Hunt the piano notes', 'The sign p means soft, until the next sign.')];
    }
    if (level <= 5) {
      const clef = level === 2 ? 'treble' : pick(['treble', 'bass']), tune = write(phrase, clef, 0, level === 5 ? clef === 'treble' ? 8.5 : pick([0, 8.5]) : 4, false), low = level === 5 ? -4 : level === 2 ? -2 : 0, high = level === 5 ? 13 : 9;
      if (tune.notes.some(n => n.spot < low || n.spot > high || n.bend) || (level === 5 && tune.notes.filter(n => n.spot < -1 || n.spot > 9).length < 3)) return [];
      const list = [...new Set(tune.notes.map(n => n.letter))].map(letter => ({ kind: `${clef}-${letter}`, ...hunt(tune, `Hunt every ${letter}`, n => n.letter === letter, byName(tune), `Those were the ${letter}s in the ${clef} clef.`, n => n.name) }));
      if (level === 5) list.push({ kind: 'ledger', ...hunt(tune, 'Hunt the notes on ledger lines', n => ledger(n.spot) && n.spot % 2 === 0, byName(tune), 'Ledger lines are the short extra lines above and below the staff.', n => n.name) });
      return list;
    }
    if (level === 6) {
      const tune = write(phrase, 'treble', pick([1, 2, 2, 3, -1, -2, -3]), 4, false), names = [...new Set(tune.notes.filter(n => n.bend).map(n => n.name))], flat = tune.notes.some(n => n.bend < 0);
      const list = names.map(name => ({ kind: name, ...hunt(tune, `Hunt every ${name}`, n => n.name === name, () => 'sharps-flats', `${name} is a half step ${flat ? 'lower' : 'higher'} than ${name[0]}.`, n => n.name) }));
      if (names.length > 1) list.push({ kind: flat ? 'flats' : 'sharps', ...hunt(tune, `Hunt every note with a ${flat ? 'flat' : 'sharp'}`, n => n.bend !== 0, () => 'sharps-flats', `They were ${names.join(' and ')}.`, n => n.name) });
      return list;
    }
    const minor = level === 8, key = pick([1, 2, 3, -1, -2, -3]), tune = write(phrase, 'treble', key, 4, true), mode = minor ? 'minor' : 'major', skill = () => `${mode}-keys`;
    const home = NotesGame.KEYS[key][minor ? 1 : 0], title = `The key was ${home} ${mode}, with ${NotesGame.signs(key)}.`, fifth = minor ? 3 : 5, sort = key > 0 ? 'sharp' : 'flat', signed = n => signOf(n.letter, key) !== 0 && !n.sign;
    return [{ kind: 'home', ...hunt(tune, `Hunt the home note of this ${mode} key`, n => n.step === (minor ? 6 : 1), skill, `${title} ${home} is home.`, n => n.name) },
      { kind: 'fifth', ...hunt(tune, `Hunt the 5th note of this ${mode} scale`, n => n.step === fifth, skill, `${title} Count up from ${home} to find the 5th.`, n => n.name) },
      { kind: 'signed', ...hunt(tune, `Hunt the notes this key makes ${sort}`, signed, skill, title, n => n.name) }];
  }
  const ledger = spot => spot <= -2 || spot >= 10;
  function rounds(level) {
    const songs = level === 8 ? MINOR : JAM_SONGS.filter(s => s.grade <= Math.max(5, level) && !(level === 1 && s.own)), pool = shuffle(songs.flatMap(phrases)), list = [], kinds = {}, titles = {}, most = level === 8 ? 2 : 1;
    for (let pass = 0; list.length < HUNTS && pass < 40; pass++) for (const phrase of shuffle(pool)) {
      if (list.length === HUNTS) break;
      if ((titles[phrase.title] || 0) >= most + Math.floor(pass / 10)) continue;
      const good = options(level, phrase).filter(o => {
        if (o.notes.some(n => n.spot < -4 || n.spot > (level === 5 ? 13 : 11))) return false;
        const right = o.notes.filter(n => n.right).length, share = right / o.notes.length;
        return right >= 3 && share <= (level === 3 ? 0.62 : 0.55) && (kinds[o.kind] || 0) < (level === 8 ? 3 : 2) + Math.floor(pass / 10);
      });
      if (!good.length) continue;
      const fewest = Math.min(...good.map(o => kinds[o.kind] || 0)), chosen = pick(good.filter(o => (kinds[o.kind] || 0) === fewest));
      kinds[chosen.kind] = (kinds[chosen.kind] || 0) + 1; titles[phrase.title] = (titles[phrase.title] || 0) + 1;
      list.push({ ...chosen, bpm: Math.min(chosen.bpm, BPM[level - 1]) });
    }
    return list;
  }
  // From 0 to 1: the part of the right notes that were caught, less half a note for each wrong shot.
  const score = (caught, wrong, total) => Math.round(1000 * Math.max(0, caught - wrong * MISS) / total) / 1000;

  // ---- The first-person view ----
  // World units are meters: x is right, y is up, z is ahead at the start. The middle of the ring is 0, 0.
  function makeView(canvas) {
    const g = canvas.getContext('2d'), cam = { x: 0, y: 1.7, z: 0, yaw: 0, pitch: 0.14 };
    let W = 0, H = 0, f = 0;
    function resize() {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      W = box.width; H = box.height; f = Math.max(W * 0.72, H * 0.8);
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function project(x, y, z) {
      const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, across = dx * Math.cos(cam.yaw) - dz * Math.sin(cam.yaw), ahead = dx * Math.sin(cam.yaw) + dz * Math.cos(cam.yaw);
      const depth = dy * Math.sin(cam.pitch) + ahead * Math.cos(cam.pitch), up = dy * Math.cos(cam.pitch) - ahead * Math.sin(cam.pitch);
      return depth < 0.4 ? null : { x: W / 2 + across * f / depth, y: H / 2 - up * f / depth, scale: f / depth, depth };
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


  const PROPS = () => { // around the outside of the ring: [picture, x, z, height in meters]
    const around = (art, turn, far, tall) => [art, Math.sin(turn) * far, Math.cos(turn) * far, tall], yucca = sprite(svg(64, 64, AVATAR_ART.yucca)), radar = sprite(svg(64, 64, AVATAR_ART.radar)), rocket = sprite(svg(110, 300, `<g transform="translate(55 155)">${ROCKET}</g>`));
    return [around(rocket, 0.5, 62, 24), around(radar, -0.6, 54, 11), around(radar, 2.5, 60, 11), around(rocket, 3.9, 80, 24), ...Array.from({ length: 15 }, (_, i) => around(yucca, i * 0.42 + 0.17 * (i % 3), 23 + (i * 7) % 16, 2 + (i % 4) * 0.4))];
  };
  function drawWorld(view, props) {
    const { g, cam, W, H, f, project } = view, horizon = H / 2 + Math.tan(cam.pitch) * f, facing = x => cam.yaw + Math.atan((x - W / 2) / f);
    const sky = g.createLinearGradient(0, horizon - H, 0, horizon);
    sky.addColorStop(0, '#125a9c'); sky.addColorStop(0.65, '#3f9bd0'); sky.addColorStop(1, '#bfe6ec');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const sun = Math.atan2(Math.sin(0.9 - cam.yaw), Math.cos(0.9 - cam.yaw));
    if (Math.abs(sun) < 1.2) { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(W / 2 + Math.tan(sun) * f, horizon - f * 0.56, f * 0.055, 0, 7); g.fill(); }
    for (const [color, tall, seed] of [['#8f9fd0', 0.13, 1], ['#6c78b4', 0.075, 4], ['#e3e7f7', 0.03, 2]]) { // mountains, then dunes, all the way around
      g.fillStyle = color; g.beginPath(); g.moveTo(-10, horizon + 2);
      for (let x = -10; x <= W + 10; x += 9) { const a = facing(x); g.lineTo(x, horizon - f * tall * (0.55 + 0.3 * Math.sin(a * 9 + seed) + 0.28 * Math.sin(a * 23 + seed * 2))); }
      g.lineTo(W + 10, horizon + 2); g.fill();
    }
    const sand = g.createLinearGradient(0, horizon, 0, H);
    sand.addColorStop(0, '#dfe3f5'); sand.addColorStop(0.35, '#fffdf7'); sand.addColorStop(1, '#eef0fb');
    g.fillStyle = sand; g.fillRect(0, horizon, W, H - horizon + 1);
    // Ripples in the sand show how the player moves.
    g.strokeStyle = '#d3d9f0'; g.lineWidth = 2;
    for (let r = 3; r <= 15; r += 3) for (let i = 0; i < 24; i += 2) {
      const a = project(Math.sin((i + r) * 0.2618) * r, 0, Math.cos((i + r) * 0.2618) * r), b = project(Math.sin((i + r + 1) * 0.2618) * r, 0, Math.cos((i + r + 1) * 0.2618) * r);
      if (a && b) { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    const post = [Math.sin(-1.5) * 30, Math.cos(-1.5) * 30], seen = props.map(p => [project(p[1], 0, p[2]), p]).filter(([p]) => p).sort((a, b) => b[0].depth - a[0].depth);
    for (const [p, [s, , , tall]] of seen) drawSprite(g, s, p.x - tall * s.aspect * p.scale / 2, p.y - tall * p.scale * 0.96, tall * s.aspect * p.scale, tall * p.scale);
    const p = project(post[0], 0, post[1]);
    if (p) {
      const m = p.scale * 1.3; g.fillStyle = '#6e5638'; g.fillRect(p.x - 2.2 * m, p.y - 2.6 * m, 0.3 * m, 2.6 * m); g.fillRect(p.x + 1.9 * m, p.y - 2.6 * m, 0.3 * m, 2.6 * m);
      g.fillStyle = INK; g.fillRect(p.x - 3.2 * m, p.y - 4.4 * m, 6.4 * m, 2.1 * m);
      g.fillStyle = SAND; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${0.75 * m}px "Bowlby One",Impact,sans-serif`; g.fillText('White Sands', p.x, p.y - 3.5 * m); g.font = `${0.52 * m}px "Bowlby One",Impact,sans-serif`; g.fillText('Missile Range', p.x, p.y - 2.75 * m);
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


  // Music signs on the canvas. (x, y) is the left end of the sign on its line, and s is the gap between two lines in pixels.
  const shapes = {};
  function drawGlyph(g, name, x, y, s, flip = 1) {
    shapes[name] ||= new Path2D(GLYPHS[name]);
    g.save(); g.translate(x, y); g.scale(s / 250, -s / 250 * flip); g.fill(shapes[name]); g.restore();
  }
  // A whole note sign with its center at (x, y): ledger lines, sharp or flat, stem, flag, dot and mark.
  function drawPrey(g, n, x, y, s, color) {
    const wide = n.type === 'whole' ? 1.7 * s : 1.18 * s, left = x - wide / 2, thin = Math.max(1.5, s * 0.13), down = n.spot >= 4, dir = down ? 1 : -1, stem = down ? left : left + wide - thin;
    g.fillStyle = INK;
    for (let l = -2; l >= n.spot; l -= 2) g.fillRect(left - s * 0.45, y + (n.spot - l) * s / 2 - thin / 2, wide + s * 0.9, thin);
    for (let l = 10; l <= n.spot; l += 2) g.fillRect(left - s * 0.45, y + (n.spot - l) * s / 2 - thin / 2, wide + s * 0.9, thin);
    g.fillStyle = color;
    drawGlyph(g, n.type === 'whole' ? 'whole' : n.type.endsWith('half') ? 'half' : 'black', left, y, s);
    if (n.type !== 'whole') g.fillRect(stem, down ? y : y - 3.4 * s, thin, 3.4 * s);
    if (n.type === 'eighth') drawGlyph(g, 'flag8', stem, y + dir * 3.4 * s, s, down ? -1 : 1);
    if (n.type.startsWith('dotted')) { g.beginPath(); g.arc(left + wide + s * 0.5, y - (n.spot % 2 ? 0 : s / 2), s * 0.22, 0, 7); g.fill(); }
    if (n.sign) drawGlyph(g, n.sign, left - s * 1.25, y, s);
    const under = y - dir * s * 1.25; // marks sit on the other side of the stem
    if (n.mark === 'staccato') { g.beginPath(); g.arc(x, under, s * 0.24, 0, 7); g.fill(); }
    if (n.mark === 'accent') { g.strokeStyle = color; g.lineWidth = thin * 1.5; g.beginPath(); g.moveTo(x - s * 0.7, under - s * 0.42); g.lineTo(x + s * 0.7, under); g.lineTo(x - s * 0.7, under + s * 0.42); g.stroke(); }
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const hunts = game.rounds(level), skills = {}, slow = relaxed ? 0.72 : 1, stay = STAY[level - 1] * (relaxed ? 1.5 : 1), reach = relaxed ? 21 : REACH, run = relaxed ? 0 : RUN[level - 1];
    let earned = 0, index = -1, hunt, notes = [], shots = [], bits = [], labels = [], beat = 0, over = 0, caught = 0, wrong = 0, kick = 0, cooldown = 0, frame = 0, last = 0, played = 0, clicked = 0, origin = 0, held = 0;
    const canvas = h('canvas', { class: 'range', tabindex: 0, role: 'img', 'aria-label': 'First-person view from inside a giant ring of music staff on the dunes' });
    const title = h('h2', { 'aria-live': 'polite' }), tally = h('p', { class: 'energy' }), verdict = h('p', { class: 'verdict', role: 'status' }), keys = new Set();
    const pad = (key, text, label) => { const b = h('button', { 'aria-label': label }, text), off = () => keys.delete(key); b.addEventListener('pointerdown', e => { e.preventDefault(); keys.add(key); }); for (const type of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(type, off); b.addEventListener('contextmenu', e => e.preventDefault()); return b; };
    stage.replaceChildren(h('div', { class: 'row spread' }, title, tally), canvas, h('div', { class: 'walkpads', role: 'group', 'aria-label': 'Walk' }, pad('a', '◀', 'Walk left'), pad('w', '▲', 'Walk ahead'), pad('s', '▼', 'Walk back'), pad('d', '▶', 'Walk right')), verdict,
      h('p', { class: 'small soft desk' }, 'Walk with W, A, S and D. Look with the mouse: move it toward an edge to turn. Click to launch. Without a mouse, the arrow keys look and the space bar launches.'), h('p', { class: 'small soft touch' }, 'Hold the arrows to walk. Drag the picture to look around. Tap a note to launch.'));
    const view = makeView(canvas), aim = { x: 0, y: 0, mouse: false }, props = PROPS(), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    view.resize(); aim.x = view.W / 2; aim.y = view.H * 0.45;

    const turnOf = meters => origin + meters / RING, heightOf = spot => LINE + spot * SPACE / 2, onRing = (turn, y) => [Math.sin(turn) * RING, y, Math.cos(turn) * RING];
    const lead = () => 3.6 + Math.abs(hunt.key) * 1.1; // meters from the clef to the first note
    const age = n => beat - n.at, live = n => n.state === 'up' && age(n) >= -0.5;
    function center(n) {
      const old = Math.max(0, age(n)), rise = Math.min(0, age(n)) * 3, bounce = calm ? 0 : Math.abs(Math.sin(beat * Math.PI)) * 0.1;
      return onRing(turnOf(lead() + n.at * BEAT + (n.stopped ?? old) * run), heightOf(n.spot) + rise + (n.state === 'up' ? bounce : 0) + n.lift);
    }
    function next() {
      if (++index === hunts.length) return finish({ earned, possible: hunts.length, skills });
      const before = hunt && turnOf(lead() + hunt.beats * BEAT + 5);
      hunt = hunts[index]; if (before) origin = before; else origin = -0.35; // each melody goes on around the ring
      notes = hunt.notes.map(n => ({ ...n, state: 'up', lift: 0 })); labels = []; caught = 0; wrong = 0; over = 0; played = 0;
      beat = -hunt.meter - (index ? 4 : 5); clicked = -hunt.meter; // time to read, then one measure of clicks
      title.textContent = `${hunt.prompt}`; verdict.textContent = `Melody ${index + 1} of ${hunts.length}: ${hunt.title}. Find the clef and get ready.`; count();
    }
    const count = () => { tally.textContent = `Caught: ${caught}${wrong ? `  Wrong: ${wrong}` : ''}`; };
    const learn = (n, point) => { const s = skills[n.skill] ||= [0, 0]; s[0] += point; s[1]++; };
    function hit(n) {
      const [x, y, z] = center(n); n.stopped = Math.max(0, age(n));
      labels.push({ x, y: y + 1.2, z, text: n.right ? '+1' : n.call, color: n.right ? GREEN : RED, life: n.right ? 0.9 : 1.8 });
      if (n.right) {
        n.state = 'caught'; caught++; learn(n, 1);
        for (let i = 0; i < (calm ? 0 : 16); i++) bits.push({ x, y, z, vx: (Math.random() - 0.5) * 9, vy: Math.random() * 6, vz: (Math.random() - 0.5) * 9, life: 1, color: pick([SUN, RED, '#1d74b8', INK]) });
        Sound.tone(1568, 0, 0.1, { volume: 0.16 });
      } else { n.state = 'wrong'; wrong++; learn(n, 0); Sound.wrong(); verdict.textContent = `Not that one: ${n.call}. A wrong shot costs half a note.`; }
      count();
    }
    function close() { // the melody is over: show what got away
      const total = notes.filter(n => n.right).length, points = score(caught, wrong, total);
      notes.forEach(n => { if (n.right && n.state === 'missed') n.lift = 0; });
      earned = Math.round((earned + points) * 1000) / 1000; over = caught === total && !wrong ? 3 : 5; progress((index + 1) / hunts.length);
      verdict.textContent = `${caught === total ? wrong ? `You caught all ${total}` : `Perfect hunt! You caught all ${total}` : `You caught ${caught} of ${total}`}${wrong ? `, with ${wrong} wrong shot${wrong > 1 ? 's' : ''}` : ''}. ${hunt.explain}`;
    }
    // The note under a screen position, with some help around the edges. The nearest one wins.
    function noteAt(sx, sy) {
      let best = null, least = Infinity;
      for (const n of notes) {
        if (!live(n)) continue;
        const [x, y, z] = center(n), p = view.project(x, y, z); if (!p) continue;
        const s = p.scale, stem = n.type === 'whole' ? 0 : n.spot >= 4 ? 1 : -1, help = Math.max(6, s * 0.25), top = Math.min(0, stem * 3.4) * s - s * 0.5, low = Math.max(0, stem * 3.4) * s + s * 0.5;
        if (Math.abs(sx - p.x) > s * 0.75 + help || sy - p.y < top - help || sy - p.y > low + help) continue;
        const far = Math.abs(sx - p.x) + Math.max(0, Math.abs(sy - p.y) - s) * 0.2;
        if (far < least) { least = far; best = { n, near: Math.hypot(x - view.cam.x, z - view.cam.z) <= reach }; }
      }
      return best;
    }
    function fire() {
      if (cooldown > 0 || over) return;
      Sound.start(); cooldown = 0.25; kick = 1;
      const t = noteAt(aim.x, aim.y), n = t && t.near ? t.n : null;
      Sound.tone(196, 0, 0.07, { type: 'sine', volume: 0.22 });
      if (t && !t.near) verdict.textContent = 'Too far away. Walk closer to that note.';
      shots.push({ from: view.pointAt(view.muzzle?.x ?? view.W / 2, view.muzzle?.y ?? view.H, 2), to: n ? null : view.pointAt(aim.x, aim.y, reach), target: n, age: 0, time: n ? 0.18 : 0.6 });
    }
    // Mouse: the crosshair follows it. Touch: drag to look, tap to launch.
    let finger = null;
    const place = e => { const box = canvas.getBoundingClientRect(); aim.x = Math.max(0, Math.min(view.W, e.clientX - box.left)); aim.y = Math.max(0, Math.min(view.H, e.clientY - box.top)); };
    canvas.addEventListener('pointermove', e => {
      if (e.pointerType !== 'touch') { place(e); aim.mouse = true; }
      else if (finger?.id === e.pointerId) {
        const dx = e.clientX - finger.x, dy = e.clientY - finger.y; finger.moved += Math.abs(dx) + Math.abs(dy); finger.x = e.clientX; finger.y = e.clientY;
        if (finger.moved > 10) { view.cam.yaw -= dx / view.f * 1.5; view.cam.pitch = Math.max(-0.1, Math.min(0.5, view.cam.pitch + dy / view.f)); aim.x = view.W / 2; aim.y = view.H * 0.45; }
      }
    });
    // Leaving over the left or right edge keeps turning. Leaving over the top or bottom stops.
    canvas.addEventListener('pointerleave', e => { const box = canvas.getBoundingClientRect(); if (e.clientX > box.left + 4 && e.clientX < box.right - 4) aim.mouse = false; });
    canvas.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (e.pointerType === 'touch') { aim.mouse = false; finger = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); }
      else { place(e); aim.mouse = true; fire(); }
    });
    canvas.addEventListener('pointerup', e => { if (finger?.id === e.pointerId) { if (finger.moved <= 10) { place(e); fire(); } finger = null; } });
    canvas.addEventListener('pointercancel', () => { finger = null; });
    const down = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === ' ' && document.activeElement?.tagName === 'BUTTON') return; // let a focused button work
      if (key === ' ') { e.preventDefault(); if (!e.repeat) fire(); }
      else if (/^(Arrow(Left|Right|Up|Down)|[wasd])$/.test(key)) { e.preventDefault(); keys.add(key); }
    };
    const up = e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key), clear = () => { keys.clear(); aim.mouse = false; };
    const sized = () => { const x = aim.x / view.W, y = aim.y / view.H; view.resize(); aim.x = x * view.W; aim.y = y * view.H; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear); window.addEventListener('resize', sized);
    onLeave(() => { cancelAnimationFrame(frame); Sound.stop(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); window.removeEventListener('resize', sized); });

    function update(dt) {
      const { cam } = view, pull = (a, b) => (keys.has(b) ? 1 : 0) - (keys.has(a) ? 1 : 0), ax = pull('ArrowLeft', 'ArrowRight'), ay = pull('ArrowUp', 'ArrowDown');
      // Looking. Arrow keys start slowly, so small moves are easy.
      held = ax ? held + dt : 0;
      if (ax) { aim.mouse = false; cam.yaw += ax * Math.min(2.2, 0.5 + held * 3) * dt; aim.x += (view.W / 2 - aim.x) * Math.min(1, dt * 8); }
      if (ay) { aim.mouse = false; aim.y = Math.max(0, Math.min(view.H, aim.y + ay * view.H * 0.6 * dt)); }
      if (aim.mouse) {
        const side = (aim.x / view.W - 0.5) * 2, past = Math.max(0, Math.abs(side) - 0.4) / 0.6;
        cam.yaw += Math.sign(side) * past ** 1.4 * 2.6 * dt; cam.pitch += (0.16 - (aim.y / view.H - 0.5) * 0.24 - cam.pitch) * Math.min(1, dt * 4);
      }
      // Walking, always inside the ring.
      const ahead = pull('s', 'w'), across = pull('a', 'd'), speed = (ahead || across ? 7.5 / Math.hypot(ahead, across) : 0) * dt;
      cam.x += (Math.sin(cam.yaw) * ahead + Math.cos(cam.yaw) * across) * speed; cam.z += (Math.cos(cam.yaw) * ahead - Math.sin(cam.yaw) * across) * speed;
      const far = Math.hypot(cam.x, cam.z); if (far > WALK) { cam.x *= WALK / far; cam.z *= WALK / far; }
      kick = Math.max(0, kick - dt * 5); cooldown -= dt;

      // The melody. Sounds are set a moment early, so they stay steady.
      const pace = 60 / (hunt.bpm * slow), soon = 0.12 / pace;
      beat += dt / pace;
      while (clicked < 0 && clicked <= beat + soon) { Sound.click(Math.max(0, (clicked - beat) * pace), clicked === -hunt.meter); if (clicked === -hunt.meter) verdict.textContent = 'Here it comes!'; clicked++; }
      while (played < notes.length && notes[played].at <= beat + soon) {
        const n = notes[played++], volume = (n.loud === null ? 0.28 : n.loud ? 0.5 : 0.1) * (n.mark === 'accent' ? 1.7 : 1);
        Sound.phrase([[n.midi, Math.max(0, (n.at - beat) * pace) - 0.08, n.mark === 'staccato' ? 0.1 : Math.max(0.12, n.beats * pace * 0.94), volume]]);
      }
      for (const n of notes) if (n.state === 'up' && age(n) > stay && !shots.some(s => s.target === n)) { n.stopped = age(n); n.state = 'missed'; if (n.right) learn(n, 0); }
      for (const n of notes) if (n.state === 'missed' && !over) n.lift = Math.max(-12, n.lift - dt * 9); // it dives into the sand

      for (const s of shots) if ((s.age += dt) >= s.time && !s.done) { s.done = true; if (s.target?.state === 'up') hit(s.target); }
      shots = shots.filter(s => !s.done);
      for (const b of bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 9 * dt; }
      bits = bits.filter(b => b.life > 0);
      for (const l of labels) { l.life -= dt; l.y += dt * 0.7; }
      labels = labels.filter(l => l.life > 0);
      if (over) { if ((over -= dt) <= 0) next(); }
      else if (!shots.length && beat >= hunt.beats && !notes.some(n => n.right && n.state === 'up')) close();
    }

    function drawStaff() {
      const { g, project } = view, thick = p => Math.max(1, Math.min(4, p.scale * 0.05));
      const line = (y, color) => { // one line all the way around the ring
        g.strokeStyle = color;
        let a = null;
        for (let i = 0; i <= 120; i++) { const b = project(...onRing(i * Math.PI / 60, y)); if (a && b && Math.max(a.x, b.x) > -50 && Math.min(a.x, b.x) < view.W + 50) { g.lineWidth = thick(b); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } a = b; }
      };
      // A strip of paper behind the lines makes the notes easy to read.
      g.fillStyle = 'rgba(255,253,247,.84)';
      for (let i = 0; i < 90; i++) {
        const [a, b, c, d] = [[i, 1.1], [i, 7.3], [i + 1.02, 7.3], [i + 1.02, 1.1]].map(([k, y]) => project(...onRing(k * Math.PI / 45, y)));
        if (!a || !b || !c || !d || Math.max(a.x, d.x) < 0 || Math.min(a.x, d.x) > view.W) continue;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.fill();
      }
      for (let i = 0; i < 5; i++) line(LINE + i * SPACE, '#3d4c78');
      g.fillStyle = INK;
      const sign = (name, meters, spot, size = 1) => { const p = project(...onRing(turnOf(meters), heightOf(spot))); if (p) drawGlyph(g, name, p.x, p.y, p.scale * SPACE * size); };
      sign(hunt.clef, 0, hunt.clef === 'treble' ? 2 : 6);
      const spots = hunt.key > 0 ? [8, 5, 9, 6, 3, 7, 4] : [4, 7, 3, 6, 2, 5, 1];
      spots.slice(0, Math.abs(hunt.key)).forEach((spot, i) => sign(hunt.key > 0 ? 'sharp' : 'flat', 3.1 + i * 1.1, spot));
      let before = null;
      for (const n of hunt.notes) { if (n.loud !== null && n.loud !== before) sign(n.loud ? 'f' : 'p', lead() + n.at * BEAT - 0.6, -3.2, 1.5); before = n.loud; }
      for (let b = hunt.meter; b <= hunt.beats; b += hunt.meter) for (const extra of b === hunt.beats ? [0, 0.35] : [0]) { // bar lines
        const low = project(...onRing(turnOf(lead() + b * BEAT - 1 + extra), LINE)), high = project(...onRing(turnOf(lead() + b * BEAT - 1 + extra), LINE + 4 * SPACE));
        if (low && high) { g.strokeStyle = INK; g.lineWidth = thick(low) * (extra ? 2.5 : 1.3); g.beginPath(); g.moveTo(low.x, low.y); g.lineTo(high.x, high.y); g.stroke(); }
      }
    }
    // The radar shows the ring from above. The top is straight ahead.
    function drawRadar() {
      const { g, cam, W, H } = view, r = Math.min(62, H * 0.15), cx = r + 14, cy = H - r - 14, k = r * 0.88 / RING;
      const spot = (x, z) => [cx + (x * Math.cos(cam.yaw) - z * Math.sin(cam.yaw)) * k, cy - (x * Math.sin(cam.yaw) + z * Math.cos(cam.yaw)) * k];
      g.fillStyle = 'rgba(20,38,74,.88)'; g.strokeStyle = SAND; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = '#8a94b8'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, RING * k, 0, 7); g.stroke();
      const [px, py] = spot(cam.x, cam.z), view2 = Math.atan(W / 2 / view.f);
      g.fillStyle = 'rgba(191,230,236,.3)'; g.beginPath(); g.moveTo(px, py); g.arc(px, py, reach * k, -Math.PI / 2 - view2, -Math.PI / 2 + view2); g.fill();
      const [sx, sy] = spot(...onRing(turnOf(0), 0).filter((_, i) => i !== 1)); g.fillStyle = SAND; g.fillRect(sx - 3, sy - 5, 6, 10); // the clef
      for (const n of notes) if (live(n)) { const [x, , z] = center(n), [a, b] = spot(x, z); g.fillStyle = SUN; g.beginPath(); g.arc(a, b, 3.5, 0, 7); g.fill(); }
      g.fillStyle = RED; g.beginPath(); g.moveTo(px, py - 7); g.lineTo(px + 5, py + 5); g.lineTo(px - 5, py + 5); g.fill();
    }
    function text(words, x, y, size, color, most = Infinity) {
      const { g } = view; g.font = `${size}px "Bowlby One",Impact,sans-serif`; const wide = g.measureText(words).width; if (wide > most) g.font = `${size * most / wide}px "Bowlby One",Impact,sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = SAND; g.lineWidth = Math.max(4, size * 0.28); g.strokeText(words, x, y); g.fillStyle = color; g.fillText(words, x, y);
    }
    function draw() {
      const { g, W, H, project } = view;
      drawWorld(view, props); drawStaff();
      const target = over ? null : noteAt(aim.x, aim.y);
      for (const n of notes) {
        if (age(n) < -0.5 || n.state === 'caught') continue;
        const escaped = n.state === 'missed'; if (escaped && (!n.right || !over) && n.lift <= -9) continue;
        const p = project(...center(n)); if (!p || p.x < -200 || p.x > W + 200) continue;
        const s = p.scale * SPACE, leaving = n.state === 'up' && stay - age(n) < 2 && Math.floor(beat * 4) % 2;
        if (over && escaped && n.right) { g.fillStyle = SUN; g.beginPath(); g.arc(p.x, p.y, s * 1.3, 0, 7); g.fill(); }
        g.globalAlpha = leaving ? 0.45 : over && !n.right ? 0.35 : 1;
        drawPrey(g, n, p.x, p.y, s, n.state === 'wrong' ? RED : INK); g.globalAlpha = 1;
      }
      for (const b of bits) { const p = project(b.x, b.y, b.z); if (p) { g.fillStyle = b.color; drawNote(g, p.x, p.y, p.scale * 0.4, b.life * 5); } }
      for (const l of labels) { const p = project(l.x, l.y, l.z); if (p) text(l.text, p.x, p.y, 24, l.color); }
      view.muzzle = drawLauncher(view, aim, kick);
      for (const s of shots) {
        const k = Math.min(1, s.age / s.time), to = s.target ? center(s.target) : s.to, arc = s.target ? 0 : -4 * k * k;
        for (let i = 3; i >= 0; i--) { // the note and a short trail
          const q = Math.max(0, k - i * 0.07), p = project(...s.from.map((v, axis) => v + (to[axis] - v) * q + (axis === 1 ? arc * (q / (k || 1)) : 0)));
          if (p) { g.globalAlpha = i ? 0.3 - i * 0.07 : 1; g.fillStyle = i ? SUN : RED; drawNote(g, p.x, p.y, Math.min(H * 0.1, p.scale * 0.6), q * 7); }
        }
        g.globalAlpha = 1;
      }
      drawRadar();
      // Before the first note, the job is written large. During the count, the numbers show too.
      if (beat < 0) { text(hunt.prompt, W / 2, H * 0.12, Math.min(34, H * 0.08), INK, W * 0.94); if (beat >= -hunt.meter) text(String(Math.floor(beat) + hunt.meter + 1), W / 2, H * 0.27, H * 0.13, RED); }
      const size = 17, color = target ? target.near ? RED : '#6b7391' : INK; // crosshair: red on a note, gray when it is too far
      for (const [c, thick] of [[SAND, 7], [color, 3]]) {
        g.strokeStyle = c; g.lineWidth = thick; g.beginPath(); g.arc(aim.x, aim.y, size, 0, 7);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(aim.x + dx * size * 0.45, aim.y + dy * size * 0.45); g.lineTo(aim.x + dx * size * 1.5, aim.y + dy * size * 1.5); }
        g.stroke();
      }
      if (target && !target.near) text('Walk closer', aim.x, Math.min(H - 14, aim.y + 40), 16, INK);
    }
    function tick(now) {
      if (!canvas.isConnected) return;
      const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
      update(dt);
      if (index < hunts.length) { draw(); frame = requestAnimationFrame(tick); }
    }
    next();
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(tick);
  }

  const TIPS = ['The words above the picture name one kind of note, such as the half notes. Leave the others alone.', 'You hunt one letter at a time, such as every G. Read the lines and spaces.', 'You hunt notes by their signs: f for loud, p for soft, a dot for short, or an accent.', 'You hunt one letter at a time. Look for the clef first, because it may be treble or bass.',
    'You hunt one letter, or the notes on ledger lines. Look for the clef first.', 'You hunt sharps or flats. The sign sits just before the note.', 'Read the key signature after the clef. It tells you which note is home.', 'Read the key signature after the clef. Go down three half steps from the major home note to find the minor one.'];
  const brief = level => h('div', { class: 'stack' }, h('p', {}, 'You are standing inside a giant ring of music staff. A melody writes itself on the staff while it plays. Hunt the right notes before they get away, and leave the wrong ones alone.'),
    h('ol', { class: 'steps' },
      h('li', {}, h('b', {}, 'Know your notes'), h('span', {}, TIPS[level - 1])),
      h('li', {}, h('b', {}, 'Follow the melody'), h('span', {}, 'Walk with W, A, S and D, and turn by moving the mouse toward an edge. Get close, because your launcher does not reach across the ring. The radar shows where the notes are.')),
      h('li', {}, h('b', {}, 'Launch'), h('span', {}, 'Click, or press the space bar. On a touch screen, drag to look, tap a note to launch and hold the arrows to walk.'))),
    h('p', {}, `There are ${HUNTS} melodies. Each wrong shot costs half a note. Shots that hit nothing are free.`),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: relaxed, onchange: e => { relaxed = e.target.checked; } }), 'Easy pace: slower melodies, and notes wait longer'));

  const game = { id: 'launcher', title: 'Note Launcher', blurb: 'Walk around a giant staff and hunt the right notes while a melody plays.', levels: LEVELS, brief, rounds, score, start,
    skillName: () => null }; // every skill here belongs to another game
  return game;
})();
