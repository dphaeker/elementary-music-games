// Chord Jam: the song plays, and the student is the band. Play its chords in time with the music. Songs use two to five of the 1, 2, 4, 5 and 6 chords.
const JamGame = (() => {
  const chordsOf = song => [...new Set(song.chords.join(' ').split(' '))].sort();
  const LEVELS = JAM_SONGS.map(s => ({ title: `${s.title} (${chordsOf(s).join('\u00a0')})`, grade: s.grade }));
  const PERFECT = 0.12, CLOSE = 0.25; // seconds either side of the beat
  const COLOR = { 1: '#1d74b8', 2: '#23714a', 4: '#7a3fa8', 5: '#d5331f', 6: '#a85200' }, TINT = { 1: '#d3e6f4', 2: '#d5ecdf', 4: '#e8daf3', 5: '#f8d9d3', 6: '#f8e2c8' }, INK = '#14264a', SUN = '#ffc929', SAND = '#fffdf7';
  const SCALE = [0, 2, 4, 5, 7, 9, 11], TONES = { 1: [0, 4, 7], 2: [2, 5, 9], 4: [5, 9, 12], 5: [7, 11, 14], 6: [9, 12, 16] };
  const NAMES = { C: { 1: 'C', 2: 'Dm', 4: 'F', 5: 'G', 6: 'Am' }, F: { 1: 'F', 2: 'Gm', 4: 'B♭', 5: 'C', 6: 'Dm' }, G: { 1: 'G', 2: 'Am', 4: 'C', 5: 'D', 6: 'Em' }, D: { 1: 'D', 2: 'Em', 4: 'G', 5: 'A', 6: 'Bm' } };
  const ABOUT = { 1: 'The home chord. It sounds settled, like the end of a song.', 2: 'A minor chord that likes to lead to 5.', 4: 'A bright step away from home. It can go to 5 or back to 1.', 5: 'The away chord. It wants to go back to 1.', 6: 'A minor chord that shares two notes with 1. It sounds more thoughtful.' };
  let slow = false;

  const number = text => { const [a, b = 1] = text.split('/'); return a / b; };
  const parse = text => text.trim().split(/\s+/).filter(t => t !== '|').map(t => {
    const [, step, sign, octave, beats, word] = /^(\d)([b#]?)(,|'*):([\d./]+)(?::(.+))?$/.exec(t);
    const bend = { b: -1, '#': 1 }[sign] || 0, up = octave === ',' ? -1 : octave.length;
    return { step: Number(step), bend, up, half: step === '0' ? null : SCALE[step - 1] + bend + 12 * up, beats: number(beats), word };
  });
  // Everything that happens in a song, in beats from the first downbeat.
  function chart(level, random = Math.random) {
    const song = JAM_SONGS[level - 1], used = chordsOf(song), size = song.chords.length * song.beats, total = size * song.passes, notes = [], slots = [];
    const pickup = song.pickup ? parse(song.pickup) : [], early = pickup.reduce((n, p) => n + p.beats, 0);
    for (let pass = 0; pass < song.passes; pass++) {
      let at = pass * size - early;
      for (const n of pickup) { notes.push({ ...n, at }); at += n.beats; }
      for (const n of parse(song.tune)) { if (n.half !== null) notes.push({ ...n, at }); at += n.beats; }
      song.chords.forEach((entry, m) => {
        const parts = entry.split(' ');
        for (const b of song.strum) slots.push({ at: (pass * song.chords.length + m) * song.beats + b, chord: parts[Math.floor(b * parts.length / song.beats)] });
      });
    }
    // Strums of the same chord in the same measure hide together, so a "?" is one choice.
    const groups = [];
    for (const s of slots) { const id = `${Math.floor(s.at / song.beats)}-${s.chord}`; if (groups.at(-1)?.id !== id) groups.push({ id, list: [] }); groups.at(-1).list.push(s); }
    for (const half of [0, 1]) {
      const mine = groups.filter((_, i) => Math.floor(i * 2 / groups.length) === half), order = mine.map(g => [random(), g]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      order.slice(0, Math.round(mine.length * song.hide[half])).forEach(g => {
        const others = used.filter(c => c !== g.list[0].chord), decoy = others[Math.floor(random() * others.length)];
        g.list.forEach(s => { s.hidden = [s.chord, decoy]; }); // the "?" shows in two lanes, and one of them is right
      });
    }
    return { song, used, notes, slots, total };
  }
  // Presses count for the nearest chord that has not been played. Returns its place, or -1 for a press between chords.
  function nearest(slots, t, beat) {
    const gap = Math.min(CLOSE, beat * 0.45);
    let found = -1, best = gap;
    slots.forEach((s, i) => { const d = Math.abs(t - s.at * beat); if (s.points === undefined && d <= best) { found = i; best = d; } });
    return found;
  }
  const grade = (slot, chord, t, beat) => chord !== slot.chord ? 0 : Math.abs(t - slot.at * beat) <= PERFECT ? 1 : 0.8;
  // The 1 chord comes up most often, so it is worth half of the score and the other chords share the rest.
  function score(slots) {
    return [slots.filter(s => s.chord === '1'), slots.filter(s => s.chord !== '1')].reduce((sum, mine) => sum + mine.reduce((n, s) => n + (s.points || 0), 0) / mine.length / 2, 0);
  }

  const chordName = (song, c) => NAMES[song.home][c];
  const list = items => items.length < 3 ? items.join(' or ') : `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`;
  function playChord(song, c, delay = 0, length = 1.1) {
    const root = song.key - 12;
    [TONES[c][0] - 12, ...TONES[c]].forEach((n, i) => Sound.phrase([[root + n, delay - 0.08 + i * 0.012, length, i ? 0.13 : 0.24]]));
  }

  function brief(level) {
    const song = JAM_SONGS[level - 1], used = chordsOf(song), hides = song.hide[1] > 0, hear = c => h('button', { onclick: () => { Sound.start(); Sound.stop(); playChord(song, c, 0.08, 1.8); } }, 'Hear it');
    return h('div', { class: 'stack' }, song.by && h('p', {}, h('b', {}, song.by), `, from ${song.from}. This version is short, with simple chords.`), h('p', {}, 'The band plays the tune, and you play the chords. This whole song needs only ' + ['two', 'three', 'four', 'five'][used.length - 2] + ' of them.'),
      h('div', { class: 'cards' }, used.map(c => [c, ABOUT[c]]).map(([c, text]) => h('div', { class: 'figure stack tight' }, h('h3', { style: `color:${COLOR[c]}` }, `${c} chord: ${chordName(song, c)}`), h('p', {}, text), h('div', {}, hear(c))))),
      h('ol', { class: 'steps' },
        h('li', {}, h('b', {}, 'Listen to the count'), h('span', {}, `${song.beats === 2 ? 4 : song.beats} clicks set the beat. Then the song begins.`)),
        h('li', {}, h('b', {}, 'Play in time'), h('span', {}, `Press ${list(used)} on the keyboard, or tap the pad, when a chord reaches the yellow line.`)),
        h('li', {}, h('b', {}, hides ? 'Use your ears on a "?"' : 'Follow the colors'), h('span', {}, hides ? 'A "?" shows in two lanes, and one of them is right. Pick the chord that fits the tune. If it clashes, switch next time.' : 'Each chord has its own lane, number and color.'))),
      h('p', {}, 'You can hear the song and practice first. Then play it for points. The 1 chord is worth half of the score, and '+ (used.length > 2 ? 'the other chords share' : 'the 5 chord is worth') + ' the other half.'));
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const song = JAM_SONGS[level - 1], used = chordsOf(song), lanes = used.length, clicks = song.beats === 2 ? 4 : song.beats, canvas = h('canvas', { class: 'range jam', role: 'img', 'aria-label': 'A road of chords coming toward you' }), g = canvas.getContext('2d');
    const words = h('p', { class: 'words', 'aria-hidden': 'true' }), verdict = h('p', { class: 'verdict', role: 'status' }, 'Try the pads. Then hear the song, practice, or play it for points.');
    const pads = Object.fromEntries(used.map(c => [c, h('button', { class: 'chordpad', style: `background:${COLOR[c]}`, 'aria-label': `${c} chord, ${chordName(song, c)}` }, h('b', {}, c), h('span', {}, chordName(song, c) + (lanes < 4 ? ' chord' : '')))]));
    const rocket = new Image();
    rocket.src = `data:image/svg+xml,${encodeURIComponent(svg(110, 300, `<g transform="translate(55 155)">${FLAME}${ROCKET}</g>`).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="110" height="300" '))}`;
    let run = null, frame = 0, W = 0, H = 0, flash = {}, line = -1;

    const button = (text, mode, go) => h('button', { class: go ? 'go' : '', onclick: () => begin(mode) }, text);
    const speed = h('div', { class: 'tabs', role: 'group', 'aria-label': 'Speed' }, [['Slower', true], ['Full speed', false]].map(([text, value]) => h('button', { 'aria-pressed': String(slow === value), onclick: e => { slow = value; [...speed.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, text)));
    const controls = h('div', { class: 'row' }, button('Hear the song', 'hear'), button('Practice', 'practice'), button('Play for points', 'play', true), speed);
    const stopper = h('button', { onclick: () => { halt(); idle('Stopped. Start again when you are ready.'); } }, 'Stop the song'), bar = h('div', { class: 'row' }, controls);
    stage.replaceChildren(h('h2', {}, song.title), song.by ? h('p', { class: 'composer' }, song.by) : words, canvas, h('div', { class: 'chordpads', style: `grid-template-columns:repeat(${lanes},minmax(0,1fr))` }, used.map(c => pads[c])), verdict, bar);

    function halt() { cancelAnimationFrame(frame); Sound.stop(); run = null; }
    function idle(text) { verdict.textContent = text; bar.replaceChildren(controls); words.replaceChildren(); line = -1; progress(0); draw(); }
    function begin(mode) {
      halt(); Sound.start();
      const c = chart(level), beat = 60 / song.bpm * (slow ? 1.4 : 1), lead = 0.3, first = lead + clicks * beat;
      if (mode === 'hear') c.slots.forEach(s => { s.hidden = false; });
      for (let b = -clicks; b < c.total; b++) if (b < 0 || b % song.beats === 0) Sound.click(first + b * beat, b < 0 || b % song.beats === 0);
      for (const n of c.notes) Sound.phrase([[song.key + n.half, first - 0.08 + n.at * beat, Math.max(0.1, n.beats * beat * 0.93), 0.3]]);
      if (mode === 'hear') c.slots.forEach((s, i) => playChord(song, s.chord, first + s.at * beat, ((c.slots[i + 1]?.at ?? c.total) - s.at) * beat));
      // time 0 is when the first downbeat is heard, so speaker delay does not count against the player
      run = { ...c, mode, beat, zero: performance.now() + (first + Sound.latency()) * 1000, streak: 0 };
      line = -1; words.replaceChildren(); bar.replaceChildren(stopper);
      verdict.textContent = mode === 'hear' ? 'Listen. Watch how the chords change with the tune.' : `Wait for the ${clicks} clicks.`;
      if (Sound.muted) verdict.textContent += ' Your sound is off, so turn it on at the top.';
      frame = requestAnimationFrame(tick);
    }
    function press(c, stamp) {
      flash[c] = performance.now();
      pads[c].classList.add('down'); setTimeout(() => pads[c].classList.remove('down'), 120);
      Sound.start();
      if (run?.mode === 'hear') return;
      playChord(song, c, 0, run ? Math.min(1.6, run.beat * (song.strum.length > 1 ? 1.3 : song.beats)) : 1.4);
      if (!run) return;
      const t = (stamp - run.zero) / 1000, i = nearest(run.slots, t, run.beat);
      if (i < 0) { if (t > 0) verdict.textContent = 'Wait for the chord to reach the yellow line.'; return; }
      const s = run.slots[i];
      s.points = grade(s, c, t, run.beat); s.hit = performance.now(); s.played = c;
      run.streak = s.points ? run.streak + 1 : 0;
      verdict.textContent = !s.points ? `That one was the ${s.chord} chord (${chordName(song, s.chord)}).` : `${s.points === 1 ? 'Right on the beat!' : t < s.at * run.beat ? 'Right chord, a little early.' : 'Right chord, a little late.'}${run.streak > 3 ? ` ${run.streak} in a row!` : ''}`;
    }
    function done() {
      const { slots, mode } = run, points = score(slots), right = slots.filter(s => s.points).length;
      halt();
      if (mode === 'hear') return idle('Now you be the band. Try it in practice or play it for points.');
      if (mode === 'practice') return idle(`You played ${right} of ${slots.length} chords. ${points >= 0.8 ? 'You are ready to play for points!' : 'Practice again, or try it slower.'}`);
      const skills = {}, add = (key, list) => { if (list.length) skills[key] = [list.filter(s => s.points).length, list.length]; };
      for (const c of used) add(`jam-${c}`, slots.filter(s => s.chord === c && !s.hidden)); add('jam-ear', slots.filter(s => s.hidden));
      finish({ earned: Math.round(points * 1000) / 10, possible: 100, skills });
    }
    function showWords(b) {
      if (song.by) return; // classical works have a melody and no words
      // The words show one line at a time. Notes just before a line (lead) belong to it.
      const lead = (song.lead ?? (song.pickup ? -run.notes[0].at : 0)) + 0.01, size = song.chords.length * song.beats, lines = Math.floor(song.chords.length / song.line);
      const at = b => { const pass = Math.floor(b / size); return pass * lines + Math.min(lines - 1, Math.floor((b - pass * size) / song.line / song.beats)); };
      const of = n => at(n.at + lead), now = Math.max(0, Math.min(of(run.notes.at(-1)), at(b + Math.max(lead, 1))));
      if (now !== line) { line = now; words.replaceChildren(...run.notes.filter(n => of(n) === now).map(n => { n.el = h('span', {}, n.word.replace(/-$/, '') + (n.word.endsWith('-') ? '' : ' ')); return n.el; })); }
      for (const n of run.notes) if (n.el) n.el.classList.toggle('now', b >= n.at && b < n.at + n.beats);
    }
    function tick() {
      if (!run || !canvas.isConnected) return;
      const t = (performance.now() - run.zero) / 1000, b = t / run.beat, late = Math.min(CLOSE, run.beat * 0.45);
      for (const s of run.slots) if (s.points === undefined && t > s.at * run.beat + (run.mode === 'hear' ? 0 : late)) {
        if (run.mode === 'hear') { s.points = 1; s.hit = performance.now(); s.played = s.chord; flash[s.chord] = s.hit; } else { s.points = 0; s.missed = true; run.streak = 0; }
      }
      progress(Math.max(0, Math.min(1, b / run.total)));
      showWords(b); draw(b);
      if (b > run.total) return done();
      frame = requestAnimationFrame(tick);
    }

    // ---- The road of chords: far away at the top, the yellow line near the bottom ----
    function draw(b = null) {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      if (!box.width) return;
      if (canvas.width !== Math.round(box.width * ratio)) { canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio); }
      W = box.width; H = box.height; g.setTransform(ratio, 0, 0, ratio, 0, 0);
      const horizon = H * 0.24, near = H * 0.83, wide = Math.min(W * 0.4, H * 0.75);
      // seconds ahead of the line -> how large and how low things look
      const depth = s => 1 / (1 + Math.max(-0.16, s) * 0.9), yAt = s => horizon + (near - horizon) * depth(s), xAt = (lane, s) => W / 2 + lane * wide * depth(s);
      const sky = g.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, '#125a9c'); sky.addColorStop(1, '#a5dbe8');
      g.fillStyle = sky; g.fillRect(0, 0, W, horizon + 2);
      g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(W * 0.14, H * 0.09, H * 0.045, 0, 7); g.fill();
      g.fillStyle = '#6c78b4'; g.beginPath(); g.moveTo(0, horizon + 2);
      for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, horizon - H * 0.05 * (1 + 0.6 * Math.sin(x / 47) + 0.5 * Math.sin(x / 19)));
      g.lineTo(W, horizon + 2); g.fill();
      g.fillStyle = '#eef0fb'; g.fillRect(0, horizon, W, H - horizon);
      // the rocket climbs as chords are played well
      const got = run && run.mode !== 'hear' ? score(run.slots) : 0, tall = H * 0.42;
      if (rocket.complete && rocket.naturalWidth) g.drawImage(rocket, W * 0.9 - tall * 0.18, H * 0.5 - got * H * 0.42, tall * 0.367, tall);
      const quad = (l1, l2, s1, s2, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(xAt(l1, s1), yAt(s1)); g.lineTo(xAt(l2, s1), yAt(s1)); g.lineTo(xAt(l2, s2), yAt(s2)); g.lineTo(xAt(l1, s2), yAt(s2)); g.closePath(); g.fill(); };
      const edge = i => i * 2 / lanes - 1, middle = c => (edge(used.indexOf(c)) + edge(used.indexOf(c) + 1)) / 2;
      used.forEach((c, i) => quad(edge(i), edge(i + 1), -0.16, 40, TINT[c]));
      g.strokeStyle = INK; g.lineWidth = 2; for (let i = 0; i <= lanes; i++) { const lane = edge(i); g.beginPath(); g.moveTo(xAt(lane, -0.16), yAt(-0.16)); g.lineTo(xAt(lane, 40), yAt(40)); g.stroke(); }
      const beat = run?.beat || 0.6;
      if (b !== null) for (let k = Math.max(0, Math.floor(b)); k <= Math.min(run.total, b + 9); k++) { const s = (k - b) * beat; g.strokeStyle = '#8a94b8'; g.lineWidth = k % song.beats ? 1 : 3; g.beginPath(); g.moveTo(xAt(-1, s), yAt(s)); g.lineTo(xAt(1, s), yAt(s)); g.stroke(); }
      const now = performance.now();
      used.forEach((c, i) => { // the yellow line, one part for each chord
        const lit = now - (flash[c] || -999) < 140;
        g.fillStyle = lit ? COLOR[c] : SUN; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.rect(W / 2 + edge(i) * wide, near - H * 0.035, 2 * wide / lanes, H * 0.07); g.fill(); g.stroke();
      });
      const label = (text, x, y, size, color) => { g.fillStyle = color; g.font = `${size}px "Bowlby One",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
      if (b === null) { used.forEach(c => label(c, W / 2 + middle(c) * wide, near, H * 0.055, INK)); return; }
      for (const s of [...run.slots].reverse()) {
        const ahead = (s.at - b) * beat, since = s.hit ? (now - s.hit) / 1000 : 0;
        if (ahead > 5.5 || ahead < -0.6 || since > 0.4) continue;
        const secret = s.hidden && s.points === undefined, k = depth(ahead), y = s.hit ? near - since * H * 0.35 : yAt(ahead), w = 2 * wide / lanes * 0.82 * (s.hit ? 1 : k), tallness = H * 0.115 * (s.hit ? 1 : k);
        g.globalAlpha = s.hit ? 1 - since / 0.4 : s.missed ? 0.35 : 1;
        g.strokeStyle = INK; g.lineWidth = 1 + 2 * k;
        for (const c of secret ? s.hidden : [s.chord]) {
          const x = xAt(middle(c), s.hit ? 0 : ahead);
          g.fillStyle = secret ? '#fff' : s.hit && !s.points ? '#8a94b8' : COLOR[s.chord]; // every "?" looks the same
          g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - tallness / 2, w, tallness, tallness * 0.3) : g.rect(x - w / 2, y - tallness / 2, w, tallness); g.fill(); g.stroke();
          label(secret ? '?' : s.chord, x, y + tallness * 0.04, tallness * 0.72, secret ? INK : '#fff');
        }
        g.globalAlpha = 1;
      }
      if (b < 0 && b >= -clicks) label(String(Math.floor(b + clicks) + 1), W / 2, H * 0.5, H * 0.24, INK);
    }

    const KEYS = { ...Object.fromEntries(used.map(c => [c, c])), ...(lanes === 2 && { ArrowLeft: '1', ArrowRight: '5' }) };
    const down = e => { const c = KEYS[e.key]; if (!c || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) press(c, e.timeStamp); };
    for (const c of used) {
      pads[c].addEventListener('pointerdown', e => { if (!e.button) press(c, e.timeStamp); });
      pads[c].addEventListener('click', e => { if (e.detail === 0) press(c, e.timeStamp); }); // Enter or space on a focused pad
    }
    const away = () => { if (document.hidden && run) { halt(); idle('The song stopped because you left the page. Start again when you are ready.'); } };
    const resized = () => { if (!run) draw(); };
    addEventListener('keydown', down); addEventListener('resize', resized); document.addEventListener('visibilitychange', away);
    onLeave(() => { halt(); removeEventListener('keydown', down); removeEventListener('resize', resized); document.removeEventListener('visibilitychange', away); });
    rocket.onload = resized;
    draw();
  }

  const SKILLS = { ...Object.fromEntries([1, 2, 4, 5, 6].map(c => [`jam-${c}`, `Playing the ${c} chord`])), 'jam-ear': 'Choosing chords by ear' };
  return { id: 'jam', title: 'Chord Jam', blurb: 'Be the band. Play the chords in time with a song.', levels: LEVELS, brief, start, parse, chart, nearest, grade, score, skillName: key => SKILLS[key] || null };
})();
