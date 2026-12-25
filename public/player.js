// Plays a work from works.js and shows it as a moving picture of its MIDI notes.
const PART_COLORS = ['#d5331f', '#1d74b8', '#17734a', '#8a5200', '#14264a'];
const noteName = (midi, flats) => (flats ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'])[midi % 12];

// Returns { el, load(work, { mystery }) }. A mystery work hides its title for quizzes.
function workPlayer() {
  const width = 800, height = 150, keysX = 10;
  const title = h('h3'), detail = h('p', { class: 'small soft' }), roll = h('div', { class: 'roll' });
  const now = h('b', { class: 'now', 'aria-hidden': 'true' }), parts = h('div', { class: 'parts small' });
  const button = h('button', { class: 'go', onclick: () => { playing ? stop() : start(); } }, 'Play');
  const el = h('section', { class: 'player', 'aria-label': 'Music player' }, h('div', { class: 'head' }, h('div', {}, title, detail), now, button), roll, parts);
  let work = null, playing = false, frame = 0, length = 0, melody = [];

  function load(next, { mystery = false } = {}) {
    stop();
    work = next;
    length = Math.max(...work.notes.map(n => n[1] + n[2]));
    melody = work.notes.filter(n => n[3] === 0);
    title.textContent = mystery ? 'Listen' : work.title;
    detail.textContent = mystery ? 'Press Play as many times as you like.' : `${work.by || PEOPLE[work.composer].name}. ${work.detail}`;
    parts.replaceChildren(...(mystery || work.parts.length < 2 ? [] : work.parts.map((p, i) => h('span', {}, h('i', { style: `background:${PART_COLORS[i]}` }), p))));
    const pitches = work.notes.map(n => n[0]), low = Math.min(...pitches), high = Math.max(...pitches);
    const rowHeight = Math.min(8, (height - 16) / (high - low + 1)), top = (height - rowHeight * (high - low + 1)) / 2;
    // lower parts first, so the melody is drawn on top
    const bars = [...work.notes].sort((a, b) => b[3] - a[3]).map(([p, at, len, part]) =>
      `<rect x="${(keysX + at * scale()).toFixed(1)}" y="${(top + (high - p) * rowHeight).toFixed(1)}" width="${Math.max(3, len * scale() - 1.5).toFixed(1)}" height="${(rowHeight - 0.8).toFixed(1)}" rx="1.500" fill="${PART_COLORS[part]}"/>`).join('');
    roll.innerHTML = svg(width, height, `<defs><clipPath id="played"><rect width="0" height="${height}"/></clipPath></defs><g opacity=".3">${bars}</g><g clip-path="url(#played)">${bars}</g><path id="playhead" d="M0 0V${height}" stroke="#14264a" stroke-width="2.500" style="display:none"/>`);
  }
  const scale = () => (width - keysX * 2) / length;
  function draw(beat) {
    const x = keysX + Math.max(0, beat) * scale();
    roll.querySelector('#played rect').setAttribute('width', beat < 0 ? 0 : x);
    const head = roll.querySelector('#playhead');
    head.style.display = playing ? '' : 'none';
    head.setAttribute('transform', `translate(${x})`);
    const sounding = melody.filter(n => n[1] <= beat && beat < n[1] + n[2]).pop();
    now.textContent = sounding ? noteName(sounding[0], work.flats) : '';
  }
  function start() {
    Sound.start(); Sound.stop();
    const beat = 60 / work.bpm, lead = 0.12;
    Sound.play(work, lead);
    const zero = performance.now() + (lead + Sound.latency()) * 1000;
    playing = true; button.textContent = 'Stop';
    const tick = () => {
      if (!el.isConnected) return stop();
      const at = (performance.now() - zero) / 1000 / beat;
      if (at > length + 0.3) return stop();
      draw(at);
      frame = requestAnimationFrame(tick);
    };
    tick();
  }
  function stop() {
    if (!playing) return;
    playing = false; cancelAnimationFrame(frame); Sound.stop();
    button.textContent = 'Play';
    draw(-1);
  }
  return { el, load, start };
}
