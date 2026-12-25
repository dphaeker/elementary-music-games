// Melody Defense: a tower defense game. A melody comes down the road to the rocket, and towers stop its notes.
// A length tower only hits notes of its length. A name tower only hits notes with its letter name.
const DefenseGame = (() => {
  // locks: what a note needs to be hit by. waves: [song, first measure, last measure, home note, clef]. Tunes come from JAM_SONGS.
  // beats: length towers show a number of beats, not the name of the note. pace: how fast the notes move. reload: how slow the towers are, so later levels need speed and good pads.
  // gap: how much road one beat takes. Sixteenth notes need more room.
  const LEVELS = [
    { title: 'Note lengths', reload: 1, locks: ['length'], pace: 115, waves: [['Twinkle, Twinkle, Little Star', 1, 4, 'C4'], ['When the Saints Go Marching In', 5, 8, 'C4'], ['This Old Man', 1, 4, 'C4'], ['Old MacDonald', 5, 8, 'F4']] },
    { title: 'Note names', reload: 1.2, locks: ['name'], pace: 115, waves: [['Mary Had a Little Lamb', 1, 4, 'C4'], ['Twinkle, Twinkle, Little Star', 5, 8, 'C4'], ['Ode to Joy', 5, 8, 'C4'], ['London Bridge', 1, 4, 'C4']] },
    { title: 'Lengths and names', reload: 1.6, locks: ['length', 'name'], pace: 110, waves: [['Twinkle, Twinkle, Little Star', 5, 8, 'C4'], ['Old MacDonald', 1, 4, 'F4'], ['This Old Man', 5, 8, 'C4']] },
    { title: 'Dotted notes', reload: 2, locks: ['length', 'name'], pace: 115, waves: [['Yankee Doodle', 5, 8, 'C5'], ['Ode to Joy', 1, 4, 'G4'], ['Jingle Bells', 1, 4, 'C4']] },
    { title: 'Bass clef', reload: 2.4, locks: ['length', 'name'], pace: 120, waves: [['Surprise Symphony', 1, 4, 'C3', 'bass'], ['Ode to Joy', 9, 12, 'C3', 'bass'], ['Roadrunner Run', 1, 4, 'C3', 'bass'], ['The Happy Farmer', 1, 4, 'C3', 'bass']] },
    { title: 'Sharps and flats', reload: 2.8, locks: ['length', 'name'], beats: true, pace: 125, waves: [['Surprise Symphony', 5, 8, 'C4'], ['A Little Night Music', 1, 4, 'G4'], ['Brahms’ Lullaby', 13, 16, 'F4'], ['Minuet in G', 5, 8, 'G4']] },
    { title: 'Sixteenth notes', reload: 3, locks: ['length', 'name'], beats: true, pace: 155, gap: 155, waves: [['New World Symphony', 1, 4, 'C4'], ['La donna è mobile', 1, 4, 'D4'], ['The Trout', 1, 4, 'C5'], ['Toreador Song', 1, 4, 'F4']] },
    { title: 'Final defense', reload: 2.6, locks: ['length', 'name'], beats: true, pace: 155, gap: 150, waves: [['Sonata in A', 5, 8, 'A4'], ['The Happy Farmer', 7, 10, 'F3', 'bass'], ['Emperor Quartet', 5, 8, 'G4'], ['Canon in D', 5, 8, 'D4']] },
  ];
  const TYPES = { 0.25: 'sixteenth', 0.5: 'eighth', 0.75: 'dotted-eighth', 1: 'quarter', 1.5: 'dotted-quarter', 2: 'half', 3: 'dotted-half', 4: 'whole' };
  const BEATS = { 0.25: '¼', 0.5: '½', 0.75: '¾', 1: '1', 1.5: '1½', 2: '2', 3: '3', 4: '4' };
  const SHARPS = { C: '', F: '', G: 'F', D: 'FC', A: 'FCG' }, INK = '#14264a', BLUE = '#1d74b8', RED = '#d5331f', SUN = '#ffc929', SAND = '#fffdf7';

  // ---- The melodies ----
  function melody(level, wave) {
    const [title, from, to, home, clef = 'treble'] = LEVELS[level - 1].waves[wave], song = JAM_SONGS.find(s => s.title === title), unit = song.beats === 6 ? 0.5 : 1; // 6/8 songs count eighth notes
    const notes = [], bars = [];
    let at = 0;
    song.tune.split('|').slice(from - 1, to).forEach(measure => {
      for (const n of JamGame.parse(measure)) {
        const beats = n.beats * unit;
        if (n.step) {
          const place = 'CDEFGAB'.indexOf(home[0]) + n.step - 1, letter = 'CDEFGAB'[place % 7], octave = Number(home[1]) + Math.floor(place / 7) + n.up;
          const bend = n.bend + (SHARPS[home[0]].includes(letter) ? 1 : home[0] === 'F' && letter === 'B' ? -1 : 0), mark = ['b', '', '#'][bend + 1];
          notes.push({ at, beats, length: String(beats), name: letter + mark, letter, octave, mark, pitch: letter + mark + octave, clef });
        }
        at += beats;
      }
      bars.push(at);
    });
    return { title, by: song.by, clef, notes, bars, beats: at };
  }
  const needs = (level, tune) => LEVELS[level - 1].locks.flatMap(kind => [...new Set(tune.notes.map(n => n[kind]))].map(key => ({ kind, key })));
  // Enough energy for every tower the melody needs, and three more for speed.
  const energyFor = (level, wave) => needs(level, melody(level, wave)).length + 3;
  function toolbox(level) {
    const all = LEVELS[level - 1].waves.flatMap((_, i) => needs(level, melody(level, i))), keys = kind => all.filter(n => n.kind === kind).map(n => n.key);
    const lengths = [...new Set([...keys('length'), '0.5', '1', '2'])].sort((a, b) => a - b), names = [...new Set([...'CDEFGAB', ...keys('name')])].sort();
    return LEVELS[level - 1].locks.flatMap(kind => (kind === 'length' ? lengths : names).map(key => ({ kind, key })));
  }
  const spoken = name => name[0] + ({ '#': ' sharp', b: ' flat' }[name[1]] || '');
  const typeName = key => TYPES[key].replace('-', ' ');
  const sign = name => name.replace('#', '♯').replace('b', '♭');
  function label(level, { kind, key }) {
    if (kind === 'name') return sign(key);
    if (LEVELS[level - 1].beats) return `${BEATS[key]} beat${key > 1 ? 's' : ''}`;
    return typeName(key)[0].toUpperCase() + typeName(key).slice(1);
  }
  const plain = ({ kind, key }) => kind === 'name' ? spoken(key) : `${typeName(key)} note`;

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
  const RANGE = 172, WAIT = [0.85, 0.48, 0.27]; // seconds between shots at speed 1, 2 and 3

  // ---- The battle. It knows nothing about the screen, so tests can run it. ----
  const battle = (level, tune) => ({ pace: LEVELS[level - 1].pace, reload: LEVELS[level - 1].reload, notes: tune.notes.map(n => ({ ...n, d: -n.at * (LEVELS[level - 1].gap || 110), left: [...LEVELS[level - 1].locks] })) });
  // towers: [{ pad, kind, key, speed, wait }]. Returns what happened: { note, tower } for a hit or { note } for a note that got through.
  function step(war, towers, dt) {
    const events = [];
    for (const n of war.notes) if (n.left.length && !n.through) {
      n.d += war.pace * dt;
      if (n.d >= END) { n.through = true; events.push({ note: n }); }
    }
    for (const t of towers) {
      t.wait = Math.max(0, (t.wait || 0) - dt);
      if (t.wait) continue;
      const pad = PADS[t.pad];
      const target = war.notes.find(n => { // notes are in order, so the first match is the closest to the rocket
        if (n.through || n.d < 0 || n[t.kind] !== t.key || !n.left.includes(t.kind)) return false;
        const p = road(n.d); return Math.hypot(p.x - pad.x, p.y - pad.y) <= RANGE;
      });
      if (!target) continue;
      target.left = target.left.filter(k => k !== t.kind); t.wait = WAIT[t.speed - 1] * war.reload;
      events.push({ note: target, tower: t });
    }
    return events;
  }
  const over = war => war.notes.every(n => n.through || !n.left.length);

  // ---- Drawing notes. The same parts make the SVG preview and the notes on the road. ----
  const staffStep = n => n.octave * 7 + 'CDEFGAB'.indexOf(n.letter) - (n.clef === 'bass' ? 18 : 30); // 0 is the bottom line
  // Parts of a note whose head has its left edge at x. y is the bottom line of the staff.
  function parts(n, x, y, s) {
    const place = staffStep(n), at = y - place * s / 2, type = TYPES[n.beats], down = place >= 4, head = 1.18 * s, thin = Math.max(1.3, s * 0.13), stem = down ? x : x + head - thin, tip = at + (down ? 3.5 : -3.5) * s, out = [];
    for (let l = -2; l >= place; l -= 2) out.push({ box: [x - s * 0.4, y - l * s / 2 - 0.8, s * 2, 1.6] });
    for (let l = 10; l <= place; l += 2) out.push({ box: [x - s * 0.4, y - l * s / 2 - 0.8, s * 2, 1.6] });
    if (n.mark) out.push({ glyph: n.mark === '#' ? 'sharp' : 'flat', x: x - s * 1.25, y: at, s });
    out.push({ glyph: type === 'whole' ? 'whole' : type.endsWith('half') ? 'half' : 'black', x, y: at, s });
    if (type !== 'whole') out.push({ box: [stem, Math.min(at, tip), thin, 3.5 * s - s * 0.1] });
    const flags = type.endsWith('eighth') ? 1 : type === 'sixteenth' ? 2 : 0;
    for (let i = 0; i < flags; i++) out.push({ glyph: 'flag8', x: stem, y: tip + (down ? -1 : 1) * i * s * 0.85, s, flip: down });
    if (type.startsWith('dotted')) out.push({ dot: [x + s * (flags && !down ? 2.5 : 1.75), at - (place % 2 ? 0 : s / 2), s * 0.22] });
    return out;
  }
  const svgParts = list => list.map(p => p.box ? `<rect x="${p.box[0]}" y="${p.box[1]}" width="${p.box[2]}" height="${p.box[3]}"/>` : p.dot ? `<circle cx="${p.dot[0]}" cy="${p.dot[1]}" r="${p.dot[2]}"/>`
    : `<path d="${GLYPHS[p.glyph]}" transform="translate(${p.x} ${p.y}) scale(${p.s / 250} ${(p.flip ? 1 : -1) * p.s / 250})"/>`).join('');
  function preview(tune) {
    const s = 11, bottom = 88, wide = n => Math.max(n.mark ? 40 : 30, n.beats * 34);
    let x = 62, out = '', bar = 0;
    tune.notes.forEach((n, i) => {
      if (n.at >= tune.bars[bar] - 0.001) { while (n.at >= tune.bars[bar] - 0.001) bar++; out += `<rect x="${x - 4}" y="${bottom - 4 * s}" width="1.6" height="${4 * s}"/>`; x += 10; }
      if (n.mark) x += 10;
      out += svgParts(parts(n, x, bottom, s)); x += wide(n);
      const rest = (tune.notes[i + 1]?.at ?? tune.beats) - n.at - n.beats;
      if (rest > 0.01) for (let r = rest; r > 0.01;) { // rests keep the measures full
        const half = r % 1 > 0.01;
        out += half ? `<g fill="#46557a"><circle cx="${x + 3}" cy="${bottom - 2.6 * s}" r="2.6"/><path d="M${x + 3} ${bottom - 2.3 * s}q5 2 9-3l-5 19" stroke="#46557a" stroke-width="1.8" fill="none"/></g>` : svgParts([{ glyph: 'restQ', x, y: bottom - 2 * s, s }]);
        x += 24; r -= half ? 0.5 : 1;
      }
    });
    const lines = [0, 1, 2, 3, 4].map(i => `<path d="M6 ${bottom - i * s}H${x + 4}" stroke="#46557a" stroke-width="1.4"/>`).join('');
    const clef = svgParts([{ glyph: tune.clef, x: 14, y: bottom - (tune.clef === 'bass' ? 3 : 1) * s, s }]);
    return { width: x + 10, art: svg(x + 10, 132, `<g fill="${INK}">${lines}${clef}${out}<rect x="${x + 1}" y="${bottom - 4 * s}" width="3" height="${4 * s}"/></g>`, `${tune.notes.length} notes of ${tune.title} in the ${tune.clef} clef`) };
  }
  const hear = (tune, bpm = 100) => tune.notes.forEach(n => Sound.phrase([[n.pitch, n.at * 60 / bpm, Math.max(0.12, n.beats * 60 / bpm * 0.92), 0.3]]));

  function brief(level) {
    const { locks, beats, waves } = LEVELS[level - 1], both = locks.length > 1;
    const about = both ? 'Every note has two rings. A length tower breaks the blue ring and a name tower breaks the red ring. Break both to stop the note.'
      : locks[0] === 'length' ? 'Each tower hits only one note length. A half note tower stops half notes and lets the others pass.' : 'Each tower hits only one letter name. A G tower stops every G and lets the others pass.';
    return h('div', { class: 'stack' }, h('p', {}, 'A melody is coming down the road to the rocket. Read its notes, build the right towers and stop them all.'), h('p', {}, about),
      beats && h('p', {}, 'On this level, length towers show beats. Think about how many beats each note lasts.'),
      h('ol', { class: 'steps' },
        h('li', {}, h('b', {}, 'Read the melody'), h('span', {}, `Look at every ${both ? 'length and letter name' : locks[0] === 'length' ? 'note length' : 'letter name'} in the music.`)),
        h('li', {}, h('b', {}, 'Build towers'), h('span', {}, 'Choose a tower, then tap a pad next to the road. Each one costs 1 energy.')),
        h('li', {}, h('b', {}, 'Send the melody'), h('span', {}, 'Towers fire by themselves. You can still build and speed up towers while the notes move.'))),
      h('p', {}, `There are ${waves.length} melodies. Your score is how many ${both ? 'rings you break' : 'notes you stop'}. Stop a whole melody to win 1 extra energy.`));
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const { locks, waves } = LEVELS[level - 1], canvas = h('canvas', { class: 'field', role: 'img', 'aria-label': 'A road for the melody, with ten pads for towers' }), g = canvas.getContext('2d');
    const heading = h('h2', { class: 'wide' }), sheet = h('div', { class: 'sheet' }), verdict = h('p', { class: 'verdict', role: 'status' }), energyBox = h('p', { class: 'energy', role: 'status' }), actions = h('div', { class: 'row' }), controls = h('div', { class: 'row' });
    const towers = [], skills = {}, sparks = [];
    let wave = 0, tune = null, war = null, bonus = 0, chosen = null, picked = -1, hover = -1, frame = 0, last = 0, fast = false, earned = 0, possible = 0, missed = {};
    const used = () => towers.reduce((n, t) => n + t.speed, 0), energy = () => energyFor(level, wave) + bonus - used();

    const cards = toolbox(level).map(tool => {
      const b = h('button', { class: `tool ${tool.kind}`, 'aria-pressed': 'false', 'aria-label': `${plainLabel(tool)} tower`, onclick: () => { Sound.start(); chosen = chosen === tool ? null : tool; picked = -1; refresh(); } }, label(level, tool));
      return { tool, b };
    });
    // On beats levels the spoken label must not give away the note name.
    function plainLabel(tool) { return tool.kind === 'name' ? spoken(tool.key) : label(level, tool); }
    const pads = PADS.map((p, i) => h('button', { class: 'towerpad', style: `left:${p.x / 10}%;top:${p.y / 6}%`, onclick: () => tapPad(i), onpointerenter: () => { hover = i; if (!war) draw(); }, onpointerleave: () => { hover = -1; if (!war) draw(); }, onfocus: () => { hover = i; if (!war) draw(); }, onblur: () => { hover = -1; if (!war) draw(); } }));
    const rack = kind => h('div', { class: 'rack', role: 'group', 'aria-label': kind === 'length' ? 'Length towers' : 'Name towers' }, h('b', {}, kind === 'length' ? 'Length towers' : 'Name towers'), cards.filter(c => c.tool.kind === kind).map(c => c.b));
    const field = h('div', { class: 'battle' }, canvas, pads);
    stage.replaceChildren(heading, sheet, h('div', { class: 'racks' }, energyBox, locks.map(rack)), verdict, h('div', { class: 'row' }, controls, actions), field);

    function tapPad(i) {
      Sound.start();
      const t = towers.find(t => t.pad === i);
      if (t) { picked = picked === i ? -1 : i; return refresh(); }
      if (!chosen) { verdict.textContent = 'Choose a tower first. Then tap a pad.'; return; }
      if (energy() < 1) { verdict.textContent = war ? 'You are out of energy for this melody.' : 'You are out of energy. Tap a tower to take it down.'; return; }
      towers.push({ pad: i, ...chosen, speed: 1, wait: 0 }); picked = -1;
      Sound.drum();
      verdict.textContent = `${plainLabel(chosen)} tower built.`;
      refresh();
    }
    function refresh() {
      const left = energy();
      energyBox.textContent = `Energy: ${left}`;
      cards.forEach(({ tool, b }) => { b.setAttribute('aria-pressed', String(tool === chosen)); });
      pads.forEach((b, i) => {
        const t = towers.find(t => t.pad === i);
        b.className = `towerpad${t ? ` ${t.kind}` : ''}${picked === i ? ' picked' : ''}`;
        b.setAttribute('aria-label', t ? `Pad ${i + 1}: ${plainLabel(t)} tower, speed ${t.speed}` : `Pad ${i + 1}: empty`);
        b.replaceChildren(...(t ? [h('span', {}, label(level, t)), h('i', {}, '•'.repeat(t.speed))] : ['+']));
      });
      const t = towers.find(t => t.pad === picked);
      actions.replaceChildren(...(t ? [
        h('b', {}, `${plainLabel(t)} tower`),
        t.speed < 3 && h('button', { disabled: left < 1, onclick: () => { t.speed++; Sound.right(); verdict.textContent = 'This tower fires faster now.'; refresh(); } }, 'Speed up (1 energy)'),
        !war && h('button', { onclick: () => { towers.splice(towers.indexOf(t), 1); picked = -1; verdict.textContent = 'Tower taken down. You got its energy back.'; refresh(); } }, 'Take it down'),
      ].filter(Boolean) : []));
      controls.replaceChildren(...(war ? [h('button', { 'aria-pressed': String(fast), onclick: () => { fast = !fast; refresh(); } }, fast ? 'Normal speed' : 'Double speed')] : [
        h('button', { class: 'go', onclick: send }, 'Send the melody'), h('button', { onclick: () => { Sound.start(); Sound.stop(); hear(tune); } }, 'Hear it'),
        towers.length > 0 && h('button', { onclick: () => { towers.length = 0; picked = -1; verdict.textContent = 'All towers are down.'; refresh(); } }, 'Clear the towers')].filter(Boolean)));
      sheet.hidden = !!war; // more room for the road while the notes move
      if (!war) draw();
    }
    function plan() {
      tune = melody(level, wave); war = null; picked = -1;
      const { width, art } = preview(tune);
      heading.textContent = `Melody ${wave + 1} of ${waves.length}: ${tune.title}`;
      sheet.innerHTML = art; sheet.firstChild.style.minWidth = `${Math.round(width * 0.72)}px`; sheet.firstChild.style.maxWidth = `${Math.round(width * 1.05)}px`; sheet.scrollLeft = 0;
      progress(wave / waves.length);
      // A smaller budget than last time can leave too many towers standing, so the newest ones come down.
      while (energy() < 0) { const t = towers.at(-1); if (t.speed > 1) t.speed--; else towers.pop(); }
      refresh();
    }
    function send() {
      if (!towers.length) { verdict.textContent = 'Build at least one tower first.'; return; }
      Sound.start(); Sound.stop();
      war = battle(level, tune); missed = {}; sparks.length = 0; towers.forEach(t => { t.wait = 0; });
      verdict.textContent = 'Here it comes!';
      last = performance.now(); refresh();
      field.scrollIntoView({ block: 'nearest' });
      frame = requestAnimationFrame(tick);
    }
    const skillOf = (n, kind) => kind === 'length' ? TYPES[n.beats] : n.mark ? 'sharps-flats' : `${n.clef}-${n.pitch}`;
    function tick(now) {
      if (!canvas.isConnected) return;
      let dt = Math.min(0.1, (now - last) / 1000) * (fast ? 2 : 1); last = now; // a hidden page pauses the battle
      while (dt > 0) {
        const part = Math.min(dt, 1 / 60); dt -= part;
        for (const { note, tower } of step(war, towers, part)) {
          if (tower) {
            sparks.push({ from: PADS[tower.pad], note, d: note.d, kind: tower.kind, until: now + 260, last: !note.left.length });
            if (tower.kind === 'name' || locks.length === 1) Sound.phrase([[note.pitch, -0.08, Math.max(0.25, note.beats * 0.5), 0.32]]); else Sound.click(0, false);
          } else { Sound.tone(120, 0, 0.3, { type: 'sine', volume: 0.5 }); verdict.textContent = 'A note got through!'; for (const kind of note.left) (missed[kind] ||= new Set()).add(note[kind]); }
        }
      }
      const gone = war.notes.filter(n => n.through || !n.left.length).length;
      progress((wave + gone / war.notes.length) / waves.length);
      draw(now);
      if (over(war) && !sparks.some(s => s.until > now)) return settle();
      frame = requestAnimationFrame(tick);
    }
    function settle() {
      let hits = 0, all = 0;
      for (const n of war.notes) for (const kind of locks) {
        const hit = n.left.includes(kind) ? 0 : 1, s = skills[skillOf(n, kind)] ||= [0, 0];
        s[0] += hit; s[1]++; hits += hit; all++;
      }
      earned += hits; possible += all;
      const through = war.notes.filter(n => n.through).length, perfect = !through;
      if (perfect) bonus++;
      wave++;
      const lacking = Object.entries(missed).flatMap(([kind, keys]) => [...keys].map(key => ({ kind, key }))), none = lacking.filter(m => !towers.some(t => t.kind === m.kind && t.key === m.key));
      const names = list => list.slice(0, 3).map(plain).join(', ');
      const report = perfect ? 'You stopped the whole melody and won 1 energy!' : `${through} of ${war.notes.length} notes got through. ${none.length ? `You had no tower for: ${names(none)}.` : `These towers needed more speed or a better pad: ${names(lacking)}.`}`;
      if (wave === waves.length) { progress(1); return finish({ earned, possible, skills }); }
      const heard = tune;
      plan();
      verdict.textContent = `${report} Read the next melody and change your towers.`;
      if (perfect) hear(heard, 140);
    }

    // ---- The field ----
    const rocket = new Image();
    rocket.src = `data:image/svg+xml,${encodeURIComponent(svg(110, 300, `<g transform="translate(55 155)">${ROCKET}</g>`).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="110" height="300" '))}`;
    const shapes = {}, shape = name => shapes[name] ||= new Path2D(GLYPHS[name]);
    function draw(now = performance.now()) {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      if (!box.width) return;
      if (canvas.width !== Math.round(box.width * ratio) || canvas.height !== Math.round(box.height * ratio)) { canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio); }
      const W = box.width, H = box.height, X = x => x * W / 1000, Y = y => y * H / 600, s = Math.min(10.5, H / 47); // s: the space between staff lines
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.fillStyle = '#eef0fb'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#d9ddf2'; g.lineWidth = 3;
      for (let y = 30; y < H; y += 46) { g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, y + 6 * Math.sin(x / 60 + y)); g.stroke(); } // ripples in the white sand
      const trace = shift => { // the road, or one staff line at some distance from its middle
        g.beginPath(); g.moveTo(-10, Y(LANES[0]) + shift); g.lineTo(X(870), Y(LANES[0]) + shift);
        g.ellipse(X(870), Y(200), X(100) - shift, Y(100) - shift, 0, -Math.PI / 2, Math.PI / 2);
        g.lineTo(X(130), Y(LANES[1]) - shift);
        g.ellipse(X(130), Y(400), X(100) + shift, Y(100) + shift, 0, -Math.PI / 2, Math.PI / 2, true);
        g.lineTo(X(915), Y(LANES[2]) + shift); g.stroke();
      };
      g.lineCap = 'butt'; g.strokeStyle = '#c9b98a'; g.lineWidth = s * 6.4; trace(0); g.strokeStyle = SAND; g.lineWidth = s * 5.8; trace(0);
      g.strokeStyle = '#7f8bb0'; g.lineWidth = 1.2; for (let i = -2; i <= 2; i++) trace(i * s);
      const paint = (list, color) => { g.fillStyle = color; for (const p of list) {
        if (p.box) g.fillRect(...p.box); else if (p.dot) { g.beginPath(); g.arc(...p.dot, 0, 7); g.fill(); }
        else { g.save(); g.translate(p.x, p.y); g.scale(p.s / 250, (p.flip ? 1 : -1) * p.s / 250); g.fill(shape(p.glyph)); g.restore(); }
      } };
      for (const y of LANES) paint([{ glyph: tune.clef, x: X(135), y: Y(y) + 2 * s - (tune.clef === 'bass' ? 3 : 1) * s, s }], '#a9b2cf');
      if (rocket.complete && rocket.naturalWidth) { const tall = H * 0.27; g.drawImage(rocket, X(955) - tall * 0.183, Y(500) - tall * 0.6, tall * 0.367, tall); }
      const show = picked >= 0 ? picked : hover >= 0 && (chosen || towers.some(t => t.pad === hover)) ? hover : -1;
      if (show >= 0) { g.fillStyle = 'rgba(255,201,41,.25)'; g.strokeStyle = SUN; g.lineWidth = 3; g.beginPath(); g.ellipse(X(PADS[show].x), Y(PADS[show].y), X(RANGE), Y(RANGE), 0, 0, 7); g.fill(); g.stroke(); }
      const place = d => { const p = road(d); return { x: X(p.x), y: Y(p.y) }; };
      const ring = (x, y, r, color) => { g.strokeStyle = color; g.lineWidth = Math.max(2, s * 0.26); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
      if (war) for (const n of [...war.notes].reverse()) {
        if (n.through || n.d < 0 || !n.left.length) continue;
        const { x, y } = place(n.d), bottom = y + 2 * s, middle = bottom - staffStep(n) * s / 2;
        paint(parts(n, x - s * 0.6, bottom, s), INK);
        if (n.left.includes('name')) ring(x, middle, s * 1.05, RED);
        if (n.left.includes('length')) ring(x, middle, s * 1.42, BLUE);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const k = sparks[i], left = (k.until - now) / 260;
        if (left <= 0) { sparks.splice(i, 1); continue; }
        const { x, y } = place(k.d), middle = y + 2 * s - staffStep(k.note) * s / 2, color = k.kind === 'length' ? BLUE : RED;
        g.globalAlpha = Math.min(1, left * 1.5); g.strokeStyle = color; g.lineWidth = 4; g.beginPath(); g.moveTo(X(k.from.x), Y(k.from.y)); g.lineTo(x, middle); g.stroke();
        ring(x, middle, s * (1 + (1 - left) * 2.4), k.last ? SUN : color);
        g.globalAlpha = 1;
      }
    }
    const resized = () => { if (!war) draw(); };
    addEventListener('resize', resized);
    onLeave(() => { cancelAnimationFrame(frame); Sound.stop(); removeEventListener('resize', resized); });
    rocket.onload = resized;
    plan();
    verdict.textContent = 'Read the melody. Which towers will stop every note?';
  }

  return { id: 'defense', title: 'Melody Defense', blurb: 'Build note towers and stop the melody before it reaches the rocket.', levels: LEVELS, brief, start, melody, needs, energyFor, toolbox, battle, step, over, PADS, skillName: () => null }; // its skills belong to the rhythm and note games
})();
