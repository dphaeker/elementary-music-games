// Melody Defense: a tower defense game on a metronome. A melody comes down the road to the rocket, and towers wear its notes down.
// A tower fires in time with its note length: an eighth note tower fires every eighth note. Every hit does damage.
// Hits do more damage when the tower has the same length or the same letter name as the note.
const DefenseGame = (() => {
  // match: which matches count. waves: [song, first measure, last measure, home note, clef]. Tunes come from JAM_SONGS.
  // bpm: the metronome. tough: how much damage notes can take. coins: money at the start. beats: length towers show a number of beats, not a name.
  // gap: how much road one beat takes. Sixteenth notes need more room.
  const EASY = ['0.5', '1', '2', '4'], DOTTED = ['0.5', '1', '1.5', '2', '3', '4'], ALL = ['0.25', '0.5', '0.75', '1', '1.5', '2', '3', '4'];
  const LEVELS = [
    { title: 'Note lengths', match: ['length'], lengths: EASY, bpm: 108, tough: 2.6, coins: 90, waves: [['Twinkle, Twinkle, Little Star', 1, 4, 'C4'], ['When the Saints Go Marching In', 5, 8, 'C4'], ['This Old Man', 1, 4, 'C4'], ['Old MacDonald', 5, 8, 'F4']] },
    { title: 'Note names', match: ['name'], lengths: EASY, bpm: 108, tough: 2.5, coins: 90, waves: [['Mary Had a Little Lamb', 1, 4, 'C4'], ['Twinkle, Twinkle, Little Star', 5, 8, 'C4'], ['Ode to Joy', 5, 8, 'C4'], ['London Bridge', 1, 4, 'C4']] },
    { title: 'Lengths and names', match: ['length', 'name'], lengths: EASY, bpm: 116, tough: 3.2, coins: 90, waves: [['Twinkle, Twinkle, Little Star', 5, 8, 'C4'], ['Old MacDonald', 1, 4, 'F4'], ['This Old Man', 5, 8, 'C4'], ['Skip to My Lou', 5, 8, 'C4']] },
    { title: 'Dotted notes', match: ['length', 'name'], lengths: DOTTED, bpm: 120, tough: 3.5, coins: 90, waves: [['Yankee Doodle', 5, 8, 'C5'], ['Ode to Joy', 1, 4, 'G4'], ['Jingle Bells', 1, 4, 'C4'], ['London Bridge', 5, 8, 'C4']] },
    { title: 'Bass clef', match: ['length', 'name'], lengths: DOTTED, bpm: 126, tough: 3.4, coins: 90, waves: [['Surprise Symphony', 1, 4, 'C3', 'bass'], ['Ode to Joy', 9, 12, 'C3', 'bass'], ['Roadrunner Run', 1, 4, 'C3', 'bass'], ['The Happy Farmer', 1, 4, 'C3', 'bass']] },
    { title: 'Sharps and flats', match: ['length', 'name'], lengths: DOTTED, beats: true, bpm: 132, tough: 3.5, coins: 90, waves: [['Surprise Symphony', 5, 8, 'C4'], ['A Little Night Music', 1, 4, 'G4'], ['Brahms’ Lullaby', 13, 16, 'F4'], ['Minuet in G', 5, 8, 'G4']] },
    { title: 'Sixteenth notes', match: ['length', 'name'], lengths: ALL, beats: true, bpm: 112, gap: 150, tough: 2.8, coins: 90, waves: [['New World Symphony', 1, 4, 'C4'], ['La donna è mobile', 1, 4, 'D4'], ['The Trout', 1, 4, 'C5'], ['Toreador Song', 1, 4, 'F4']] },
    { title: 'Final defense', match: ['length', 'name'], lengths: ALL, beats: true, bpm: 120, gap: 150, tough: 2.4, coins: 90, waves: [['Sonata in A', 5, 8, 'A4'], ['The Happy Farmer', 7, 10, 'F3', 'bass'], ['Emperor Quartet', 5, 8, 'G4'], ['Canon in D', 5, 8, 'D4']] },
  ];
  const TYPES = { 0.25: 'sixteenth', 0.5: 'eighth', 0.75: 'dotted-eighth', 1: 'quarter', 1.5: 'dotted-quarter', 2: 'half', 3: 'dotted-half', 4: 'whole' };
  const BEATS = { 0.25: '¼', 0.5: '½', 0.75: '¾', 1: '1', 1.5: '1½', 2: '2', 3: '3', 4: '4' };
  // Towers by note length: what they cost, and the damage of one shot. Short notes fire most often, so they cost the most.
  const COST = { 0.25: 65, 0.5: 40, 0.75: 32, 1: 25, 1.5: 20, 2: 15, 3: 12, 4: 10 }, DAMAGE = { 0.25: 2, 0.5: 2, 0.75: 3, 1: 3, 1.5: 4, 2: 4, 3: 5, 4: 6 };
  const RETUNE = 5, LOUD = ['mf', 'f', 'ff'], SAVED = 20; // cost of a new letter name, the loudness steps, and the prize for a perfect melody
  const SHARPS = { C: '', F: '', G: 'F', D: 'FC', A: 'FCG' }, INK = '#14264a', RED = '#d5331f', SUN = '#ffc929', SAND = '#fffdf7';

  // ---- The melodies ----
  function melody(level, wave) {
    const [title, from, to, home, clef = 'treble'] = LEVELS[level - 1].waves[wave], song = JAM_SONGS.find(s => s.title === title), unit = song.beats === 6 ? 0.5 : 1; // 6/8 songs count eighth notes
    const notes = [], bars = [];
    let at = 0;
    const times = wave < 2 ? 1 : 2; // the last two melodies play twice
    for (let time = 0; time < times; time++) song.tune.split('|').slice(from - 1, to).forEach(measure => {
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
    return { title, clef, notes, bars, beats: at, times, meter: song.beats * unit };
  }
  const namesFor = level => LEVELS[level - 1].match.includes('name') ? [...new Set([...'CDEFGAB', ...LEVELS[level - 1].waves.flatMap((_, i) => melody(level, i).notes.map(n => n.name))])].sort() : [];
  const spoken = name => name[0] + ({ '#': ' sharp', b: ' flat' }[name[1]] || '');
  const typeName = key => TYPES[key].replace('-', ' ');
  const sign = name => name.replace('#', '♯').replace('b', '♭');
  function lengthLabel(level, key) {
    if (LEVELS[level - 1].beats) return `${BEATS[key]} beat${key > 1 ? 's' : ''}`;
    return typeName(key)[0].toUpperCase() + typeName(key).slice(1);
  }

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
  const RANGE = 172;

  // ---- The battle. It moves in ticks of a sixteenth note and knows nothing about the screen, so tests can run it. ----
  const TICKS = 4; // in one beat
  const price = t => COST[t.length] * t.loud, resale = t => Math.floor(price(t) / 2); // each loudness step costs as much as the tower
  const gapOf = level => LEVELS[level - 1].gap || 110;
  function battle(level, wave, tune) {
    const { tough, match } = LEVELS[level - 1], notes = tune.notes.map(n => { const full = Math.round((5 + 4 * n.beats) * tough * (1 + wave * 0.35)); return { ...n, full, health: full }; });
    return { gap: gapOf(level), match, notes, tick: -tune.meter * TICKS - 1 }; // one measure of clicks first
  }
  const matches = (war, t, n) => war.match.filter(kind => t[kind] === n[kind]);
  // One match, by length or by letter name, does 3 times the damage. Both together do 6 times.
  const power = same => [1, 3, 6][same.length];
  const place = (war, n, beat = war.tick / TICKS) => (beat - n.at) * war.gap;
  // towers: [{ pad, length, name, loud }]. Returns what happened: { note, tower, same, out } for a hit or { note } for a note that got through.
  function step(war, towers) {
    war.tick++;
    const events = [];
    for (const n of war.notes) if (n.health > 0 && !n.through && place(war, n) >= END) { n.through = true; events.push({ note: n }); }
    if (war.tick < 0) return events;
    for (const t of towers) {
      if (war.tick % (t.length * TICKS)) continue;
      const pad = PADS[t.pad];
      let target = null, best = 0;
      for (const n of war.notes) { // the strongest hit first, then the note closest to the rocket
        const d = place(war, n);
        if (d < 0) break;
        if (n.through || n.health <= 0) continue;
        const p = road(d);
        if (Math.hypot(p.x - pad.x, p.y - pad.y) > RANGE) continue;
        const force = power(matches(war, t, n)); if (force > best) { best = force; target = n; }
      }
      if (!target) continue;
      target.health -= DAMAGE[t.length] * t.loud * best;
      events.push({ note: target, tower: t, same: best > 1, out: target.health <= 0 });
    }
    return events;
  }
  const over = war => war.notes.every(n => n.through || n.health <= 0);
  const reward = n => n.beats < 2 ? 2 : 3; // coins for stopping a note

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
    const once = tune.beats / tune.times, shown = tune.notes.filter(n => n.at < once);
    shown.forEach((n, i) => {
      if (n.at >= tune.bars[bar] - 0.001) { while (n.at >= tune.bars[bar] - 0.001) bar++; out += `<rect x="${x - 4}" y="${bottom - 4 * s}" width="1.6" height="${4 * s}"/>`; x += 10; }
      if (n.mark) x += 10;
      out += svgParts(parts(n, x, bottom, s)); x += wide(n);
      const rest = (shown[i + 1]?.at ?? once) - n.at - n.beats;
      if (rest > 0.01) for (let r = rest; r > 0.01;) { // rests keep the measures full
        const half = r % 1 > 0.01;
        out += half ? `<g fill="#46557a"><circle cx="${x + 3}" cy="${bottom - 2.6 * s}" r="2.6"/><path d="M${x + 3} ${bottom - 2.3 * s}q5 2 9-3l-5 19" stroke="#46557a" stroke-width="1.8" fill="none"/></g>` : svgParts([{ glyph: 'restQ', x, y: bottom - 2 * s, s }]);
        x += 24; r -= half ? 0.5 : 1;
      }
    });
    const lines = [0, 1, 2, 3, 4].map(i => `<path d="M6 ${bottom - i * s}H${x + 4}" stroke="#46557a" stroke-width="1.4"/>`).join('');
    const clef = svgParts([{ glyph: tune.clef, x: 14, y: bottom - (tune.clef === 'bass' ? 3 : 1) * s, s }]);
    return { width: x + 10, art: svg(x + 10, 132, `<g fill="${INK}">${lines}${clef}${out}<rect x="${x + 1}" y="${bottom - 4 * s}" width="3" height="${4 * s}"/></g>`, `${shown.length} notes of ${tune.title} in the ${tune.clef} clef`) };
  }
  const hear = (tune, bpm) => tune.notes.filter(n => n.at < tune.beats / tune.times).forEach(n => Sound.phrase([[n.pitch, n.at * 60 / bpm, Math.max(0.12, n.beats * 60 / bpm * 0.92), 0.3]]));

  function brief(level) {
    const { match, beats, lengths, waves } = LEVELS[level - 1], both = match.length > 1;
    const about = both ? 'If the length or the letter name matches the note, the hit is 3 times as strong. If both match, it is 6 times as strong.'
      : match[0] === 'length' ? 'If the tower and the note have the same length, the hit is 3 times as strong.' : 'If the tower has the same letter name as the note, the hit is 3 times as strong.';
    return h('div', { class: 'stack' }, h('p', {}, 'A melody is racing down the road to the rocket, and everything moves with the metronome. Wear the notes down before they get there.'),
      h('ol', { class: 'steps' },
        h('li', {}, h('b', {}, 'Every tower keeps time'), h('span', {}, `${beats ? 'A ½ beat tower' : 'An eighth note tower'} fires every half beat and costs the most${lengths.includes('0.25') ? ', after sixteenths' : ''}. ${beats ? 'A 4 beat tower' : 'A whole note tower'} is cheap, but it fires only once in 4 beats.`)),
        h('li', {}, h('b', {}, 'Match the melody'), h('span', {}, `Every hit does damage. ${about}`)),
        h('li', {}, h('b', {}, 'Spend your coins well'), h('span', {}, `Each note you stop pays coins. Build, make towers louder${match.includes('name') ? ', or change their letter names for the next melody' : ''}. You can do it all while the music plays.`))),
      h('p', {}, `There are ${waves.length} melodies, and each one is tougher. Your towers and coins stay with you. Your score is how many notes you stop.`));
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const { match, waves, lengths, bpm, coins: purse } = LEVELS[level - 1], named = match.includes('name'), names = namesFor(level), beatTime = 60 / bpm, tickTime = beatTime / TICKS;
    const canvas = h('canvas', { class: 'field', role: 'img', 'aria-label': 'A road for the melody, with ten pads for towers' }), g = canvas.getContext('2d');
    const heading = h('h2', { class: 'wide' }), sheet = h('div', { class: 'sheet' }), verdict = h('p', { class: 'verdict', role: 'status' }), purseBox = h('p', { class: 'energy' }), actions = h('div', { class: 'row' }), controls = h('div', { class: 'row' });
    const towers = [], sparks = [], skills = {};
    let coins = purse, wave = 0, tune = null, war = null, length = null, name = null, picked = -1, hover = -1, frame = 0, zero = 0, beat = 0, hidden = false, earned = 0, possible = 0;

    const say = text => { verdict.textContent = text; };
    const choose = (kind, key) => { Sound.start(); if (kind === 'length') { length = key; picked = -1; } else name = key; refresh(); };
    const cards = [...lengths.map(key => ['length', key]), ...names.map(key => ['name', key])].map(([kind, key]) => ({ kind, key, b: h('button', { class: `tool ${kind}`, 'aria-pressed': 'false', 'aria-label': kind === 'length' ? `${lengthLabel(level, key)} tower, ${COST[key]} coins` : spoken(key), onclick: () => choose(kind, key) },
      kind === 'length' ? [lengthLabel(level, key), h('small', {}, String(COST[key]))] : sign(key)) }));
    const pads = PADS.map((p, i) => h('button', { class: 'towerpad', style: `left:${p.x / 10}%;top:${p.y / 6}%`, onclick: () => tapPad(i), onpointerenter: () => look(i), onpointerleave: () => look(-1), onfocus: () => look(i), onblur: () => look(-1) }));
    const look = i => { hover = i; if (!war) draw(); };
    const rack = (kind, title) => h('div', { class: 'rack', role: 'group', 'aria-label': title }, h('b', {}, title), cards.filter(c => c.kind === kind).map(c => c.b));
    const field = h('div', { class: 'battle' }, canvas, pads);
    stage.replaceChildren(heading, sheet, h('div', { class: 'racks' }, purseBox, rack('length', 'Tower'), named ? rack('name', 'Note it plays') : ''), verdict, h('div', { class: 'row orders' }, controls, actions), field);

    const title = t => `${lengthLabel(level, t.length)}${t.name ? ` ${sign(t.name)}` : ''} tower`;
    const spend = cost => { if (coins < cost) { say(`That costs ${cost} coins, and you have ${coins}. ${war ? 'Stop more notes to earn some.' : ''}`); return false; } coins -= cost; return true; };
    function tapPad(i) {
      Sound.start();
      if (towers.some(t => t.pad === i)) { picked = picked === i ? -1 : i; return refresh(); }
      if (!length || (named && !name)) return say(named ? 'Choose a tower and the letter name it plays. Then tap a pad.' : 'Choose a tower. Then tap a pad.');
      if (!spend(COST[length])) return;
      const t = { pad: i, length, name: named ? name : undefined, loud: 1 };
      towers.push(t); picked = -1; Sound.drum(); say(`${title(t)} built.`); refresh();
    }
    function refresh() {
      purseBox.textContent = `Coins: ${coins}`;
      cards.forEach(c => { c.b.setAttribute('aria-pressed', String(c.key === (c.kind === 'length' ? length : name))); c.b.classList.toggle('poor', c.kind === 'length' && COST[c.key] > coins); });
      pads.forEach((b, i) => {
        const t = towers.find(t => t.pad === i), short = t && (LEVELS[level - 1].beats ? BEATS[t.length] : lengthLabel(level, t.length));
        b.className = `towerpad${t ? ' built' : ''}${picked === i ? ' picked' : ''}`;
        b.setAttribute('aria-label', t ? `Pad ${i + 1}: ${title(t)}, loudness ${LOUD[t.loud - 1]}` : `Pad ${i + 1}: empty`);
        b.replaceChildren(...(t ? [h('span', {}, t.name && h('b', {}, sign(t.name)), h('i', {}, LOUD[t.loud - 1])), h('span', {}, short)] : ['+']));
      });
      const t = towers.find(t => t.pad === picked);
      actions.replaceChildren(...(t ? [h('b', {}, title(t)),
        t.loud < 3 && h('button', { onclick: () => { if (spend(COST[t.length])) { t.loud++; Sound.right(); say(`Louder! It does ${t.loud} times its first damage now.`); refresh(); } } }, `Louder (${COST[t.length]})`),
        named && name && name !== t.name && h('button', { onclick: () => { if (spend(RETUNE)) { t.name = name; Sound.drum(); say(`Now it plays ${spoken(name)}.`); refresh(); } } }, `Change to ${sign(name)} (${RETUNE})`),
        h('button', { onclick: () => { coins += resale(t); towers.splice(towers.indexOf(t), 1); picked = -1; say('Tower sold for half of its price.'); refresh(); } }, `Sell (+${resale(t)})`)].filter(Boolean) : []));
      controls.replaceChildren(...(war ? [] : [h('button', { class: 'go', onclick: send }, 'Send the melody'), h('button', { onclick: () => { Sound.start(); Sound.stop(); hear(tune, bpm); } }, 'Hear it')]));
      sheet.hidden = !!war; // more room for the road while the notes move
      if (!war) draw();
    }
    function plan() {
      tune = melody(level, wave); war = null; picked = -1;
      const { width, art } = preview(tune);
      heading.textContent = `Melody ${wave + 1} of ${waves.length}: ${tune.title}${tune.times > 1 ? ' (plays twice)' : ''}`;
      sheet.innerHTML = art; sheet.firstChild.style.minWidth = `${Math.round(width * 0.72)}px`; sheet.firstChild.style.maxWidth = `${Math.round(width * 1.05)}px`; sheet.scrollLeft = 0;
      progress(wave / waves.length);
      refresh();
    }
    // The clicks and the melody are set ahead of time, so they stay steady. from: the beat to start at.
    function score(from) {
      const lead = 0.12; zero = performance.now() + (lead - from * beatTime + Sound.latency()) * 1000;
      const when = b => lead + (b - from) * beatTime, last = tune.beats + Math.ceil(END / war.gap);
      for (let b = Math.ceil(from); b <= last; b++) Sound.click(when(b), ((b % tune.meter) + tune.meter) % tune.meter === 0);
      for (const n of tune.notes) if (n.at >= from) Sound.phrase([[n.pitch, when(n.at) - 0.08, Math.max(0.1, n.beats * beatTime * 0.92), 0.26]]);
    }
    function send() {
      if (!towers.length) return say('Build at least one tower first.');
      Sound.start(); Sound.stop();
      const right = kind => towers.filter(t => tune.notes.some(n => n[kind] === t[kind])).length;
      for (const kind of match) { const s = skills[`defense-${kind}`] ||= [0, 0]; s[0] += right(kind); s[1] += towers.length; } // did the student read the melody before building?
      war = battle(level, wave, tune); sparks.length = 0; beat = -tune.meter;
      say(`${tune.meter} clicks, then here it comes! Spend your coins as you earn them.`);
      refresh(); field.scrollIntoView({ block: 'nearest' });
      score(beat); frame = requestAnimationFrame(tick);
    }
    function shot(t) { // each kind of tower has its own drum sound, so the towers play a rhythm together
      const long = Number(t.length);
      long < 1 ? Sound.tone(3200 + long * 800, 0, 0.04, { type: 'square', volume: 0.035 }) : Sound.tone(long < 2 ? 260 : long < 4 ? 150 : 95, 0, 0.12, { type: 'sine', volume: 0.3 });
    }
    function tick(now) {
      if (!canvas.isConnected || !war || hidden) return;
      beat = (now - zero) / 1000 / beatTime;
      let paid = 0;
      while (war.tick + 1 <= beat * TICKS && !over(war)) {
        for (const { note, tower, same, out } of step(war, towers)) {
          if (!tower) { Sound.tone(70, 0, 0.3, { type: 'sine', volume: 0.6 }); say('A note got through!'); continue; }
          tower.fired = now; shot(tower);
          sparks.push({ from: PADS[tower.pad], note, d: place(war, note), same, out, until: now + 220 });
          if (out) { paid += reward(note); Sound.tone(1568, 0, 0.12, { volume: 0.16 }); }
        }
      }
      if (paid) { coins += paid; refresh(); }
      progress((wave + war.notes.filter(n => n.through || n.health <= 0).length / war.notes.length) / waves.length);
      draw(now);
      if (over(war) && !sparks.some(s => s.until > now)) return settle();
      frame = requestAnimationFrame(tick);
    }
    function settle() {
      Sound.stop();
      const all = war.notes.length, lost = war.notes.filter(n => n.through), stopped = all - lost.length;
      earned += stopped; possible += all; wave++;
      if (wave === waves.length) { progress(1); return finish({ earned, possible, skills }); }
      let report = `You stopped all ${all} notes and won ${SAVED} extra coins!`;
      if (lost.length) {
        const most = kind => { const n = {}; lost.forEach(x => { n[x[kind]] = (n[x[kind]] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; };
        report = `You stopped ${stopped} of ${all} notes. Watch out for ${[named && `the note ${spoken(most('name'))}`, match.includes('length') && `${typeName(most('length'))} notes`].filter(Boolean).join(' and ')}.`;
      } else { coins += SAVED; Sound.right(); }
      plan(); say(`${report} Read the next melody and get ready.`);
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
      const show = picked >= 0 ? picked : hover >= 0 && (length || towers.some(t => t.pad === hover)) ? hover : -1;
      if (show >= 0) { g.fillStyle = 'rgba(255,201,41,.25)'; g.strokeStyle = SUN; g.lineWidth = 3; g.beginPath(); g.ellipse(X(PADS[show].x), Y(PADS[show].y), X(RANGE), Y(RANGE), 0, 0, 7); g.fill(); g.stroke(); }
      const at = d => { const p = road(Math.max(0, d)); return { x: X(p.x), y: Y(p.y) }; };
      const ring = (x, y, r, color, part = 1) => { g.strokeStyle = color; g.lineWidth = Math.max(2, s * 0.3); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + part * Math.PI * 2); g.stroke(); };
      if (war) {
        // Notes jump every half beat, with the metronome.
        const half = Math.floor(beat * 2), ease = Math.min(1, (beat * 2 - half) / 0.6), hop = (half + ease * ease * (3 - 2 * ease)) / 2;
        for (const n of [...war.notes].reverse()) {
          const d = place(war, n, hop);
          if (n.through || n.health <= 0 || d <= 0 || d >= END) continue;
          const { x, y } = at(d), bottom = y + 2 * s, middle = bottom - staffStep(n) * s / 2, left = n.health / n.full;
          paint(parts(n, x - s * 0.6, bottom, s), INK);
          ring(x, middle, s * 1.15, '#d9ddf2'); ring(x, middle, s * 1.15, left > 0.6 ? '#23714a' : left > 0.3 ? '#a85200' : RED, left);
        }
        // The metronome, and the count before the melody starts.
        const swing = Math.sin((beat - 0.5) * Math.PI) * 0.5, mx = s * 3;
        g.save(); g.translate(X(500), Y(300)); if (beat < 0) { g.fillStyle = INK; g.font = `${H * 0.14}px "Bowlby One",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(Math.floor(beat + tune.meter) + 1), 0, 0); } g.restore();
        g.save(); g.translate(mx, H - s * 1.2); g.fillStyle = '#a85200'; g.beginPath(); g.moveTo(-s * 1.7, 0); g.lineTo(-s * 0.7, -s * 4.4); g.lineTo(s * 0.7, -s * 4.4); g.lineTo(s * 1.7, 0); g.fill();
        g.rotate(swing); g.strokeStyle = SUN; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -s * 0.6); g.lineTo(0, -s * 4.8); g.stroke(); g.fillStyle = INK; g.fillRect(-s * 0.5, -s * 3.9, s, s * 0.9); g.restore();
      }
      for (const t of towers) { const since = (now - (t.fired || -999)) / 220; if (since < 1) { g.globalAlpha = 1 - since; ring(X(PADS[t.pad].x), Y(PADS[t.pad].y), s * (3.4 + since * 2.4), SUN); g.globalAlpha = 1; } }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const k = sparks[i], left = (k.until - now) / 220;
        if (left <= 0) { sparks.splice(i, 1); continue; }
        const { x, y } = at(k.d), middle = y + 2 * s - staffStep(k.note) * s / 2;
        g.globalAlpha = Math.min(1, left * 1.5); g.strokeStyle = k.same ? RED : '#8a94b8'; g.lineWidth = k.same ? 5 : 2; g.beginPath(); g.moveTo(X(k.from.x), Y(k.from.y)); g.lineTo(x, middle); g.stroke();
        if (k.out) ring(x, middle, s * (1 + (1 - left) * 2.6), SUN);
        g.globalAlpha = 1;
      }
    }
    const resized = () => { if (!war) draw(); };
    const away = () => { // leaving the page pauses the battle, and coming back starts it on the next beat
      if (!war) return;
      if (document.hidden) { hidden = true; cancelAnimationFrame(frame); Sound.stop(); } else if (hidden) { hidden = false; score(Math.floor(beat)); frame = requestAnimationFrame(tick); }
    };
    addEventListener('resize', resized); document.addEventListener('visibilitychange', away);
    onLeave(() => { cancelAnimationFrame(frame); Sound.stop(); removeEventListener('resize', resized); document.removeEventListener('visibilitychange', away); });
    rocket.onload = resized;
    plan();
say('Read the melody. Which towers fit it best?');
  }

  const SKILLS = { 'defense-length': 'Matching towers to note lengths', 'defense-name': 'Matching towers to note names' };
  return { id: 'defense', title: 'Melody Defense', blurb: 'Build towers that keep the beat, and stop the melody before it reaches the rocket.', levels: LEVELS, brief, start, melody, namesFor, battle, step, over, reward, COST, SAVED, PADS, skillName: key => SKILLS[key] || null };
})();
