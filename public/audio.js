// All sounds are made in the browser, so there are no audio files to load.
const Sound = (() => {
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('wsmr-muted') === '1'; } catch { /* storage may be blocked */ }

  // Must first be called from a click or key press.
  function start() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.8;
        const limiter = ctx.createDynamicsCompressor(); // keeps full chords from crackling
        master.connect(limiter).connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch { ctx = null; } // no audio device: games still work silently
  }
  const live = new Set();
  function tone(freq, delay, length, { type = 'triangle', volume = 0.35 } = {}) {
    if (!ctx) return;
    const at = ctx.currentTime + Math.max(0, delay), osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(volume * 0.45, at + Math.max(0.03, length * 0.6));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.05, length));
    osc.connect(gain).connect(master);
    osc.start(at); osc.stop(at + length + 0.05);
    live.add(osc); osc.onended = () => live.delete(osc);
  }
  const stop = () => { live.forEach(o => { try { o.stop(); } catch { /* already ended */ } }); live.clear(); };

  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pitch = name => { // 'C4', 'F#4', 'Eb4'
    const [, letter, mark, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
    return 440 * 2 ** ((SEMITONES[letter] + (mark === '#' ? 1 : mark === 'b' ? -1 : 0) + (Number(octave) - 4) * 12 - 9) / 12);
  };
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  return {
    start, stop, tone, pitch,
    click: (delay, strong) => tone(strong ? 1500 : 1050, delay, 0.05, { type: 'square', volume: 0.1 }),
    drum: () => tone(190, 0, 0.12, { type: 'sine', volume: 0.7 }),
    note: (name, delay = 0, length = 0.8) => tone(pitch(name), delay, length),
    right: () => { tone(784, 0, 0.12); tone(1047, 0.1, 0.22); },
    wrong: () => tone(170, 0, 0.25, { volume: 0.3 }),
    fanfare: () => ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(pitch(n), i * 0.13, i === 3 ? 0.7 : 0.16)),
    // steps: [[note or list of notes, start in seconds, length, volume], ...]. A note is a name, a MIDI number or 'tick'.
    phrase(steps) {
      for (const [names, at, length, volume = 0.3] of steps) for (const n of [].concat(names))
        n === 'tick' ? this.click(0.08 + at) : tone(typeof n === 'number' ? midi(n) : pitch(n), 0.08 + at, length, { volume });
    },
    // work: an entry of WORKS. The first part is the melody, so it plays louder.
    play(work, delay) {
      const beat = 60 / work.bpm;
      for (const [note, at, length, part] of work.notes)
        tone(midi(note), delay + at * beat, Math.max(0.09, length * beat * 0.95), { volume: part === 0 ? 0.26 : 0.1 });
    },
    latency: () => Math.min(0.25, (ctx && ctx.outputLatency) || 0),
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.8;
      try { localStorage.setItem('wsmr-muted', muted ? '1' : '0'); } catch { /* fine */ }
    },
  };
})();
