// Countdown Rhythms: learn what each symbol is worth, then tap the pattern in time.
const RhythmGame = (() => {
  const VALUES = { // symbol -> [beats, name, how to count it]
    whole: [4, 'whole note', 'Hold for 4 beats: 1, 2, 3, 4'],
    'dotted-half': [3, 'dotted half note', 'Hold for 3 beats: 1, 2, 3'],
    half: [2, 'half note', 'Hold for 2 beats: 1, 2'],
    quarter: [1, 'quarter note', '1 beat. Say "ta"'],
    eighth: [0.5, 'eighth note', 'Half a beat. Two make 1 beat: "ti-ti"'],
    'quarter-rest': [1, 'quarter rest', 'Silence for 1 beat. Shh!'],
    'half-rest': [2, 'half rest', 'Silence for 2 beats. Shh!'],
  };
  const LEVELS = [
    { title: 'Long and short', bpm: 72, learn: ['quarter', 'half', 'whole'], parts: ['quarter', 'quarter', 'half', 'whole'] },
    { title: 'Eighths and rests', bpm: 76, learn: ['eighth', 'quarter', 'quarter-rest', 'half'], parts: ['pair', 'pair', 'quarter', 'quarter', 'quarter-rest', 'half'] },
    { title: 'Full countdown', bpm: 84, learn: ['dotted-half', 'eighth', 'half-rest', 'quarter-rest'], parts: ['pair', 'pair', 'quarter', 'quarter-rest', 'half-rest', 'dotted-half', 'half'] },
  ];
  const beatsText = n => n === 0.5 ? 'half a beat' : n === 1 ? '1 beat' : `${n} beats`;
  const PERFECT = 0.1, CLOSE = 0.19; // seconds either side of the beat

  // Two measures of four beats: [{type, at, beats, rest, beam}]
  function makePattern(parts, random = Math.random) {
    for (;;) {
      const out = [];
      for (let measure = 0; measure < 2; measure++) {
        let left = 4;
        while (left > 0) {
          const options = parts.filter(p => (p === 'pair' ? 1 : VALUES[p][0]) <= left);
          const part = options[Math.floor(random() * options.length)], at = measure * 4 + 4 - left;
          if (part === 'pair') {
            out.push({ type: 'eighth', at, beats: 0.5, beam: 1 }, { type: 'eighth', at: at + 0.5, beats: 0.5, beam: 2 });
            left -= 1;
          } else {
            out.push({ type: part, at, beats: VALUES[part][0], rest: part.endsWith('rest') });
            left -= VALUES[part][0];
          }
        }
      }
      const kinds = new Set(out.map(n => n.type));
      if (out.filter(n => !n.rest).length >= 4 && kinds.size >= 2 && !out[0].rest) return out;
    }
  }

  // taps: seconds from the first beat. Each note claims its nearest unclaimed tap.
  function judge(pattern, taps, beat) {
    const used = new Set(), marks = [];
    for (const note of pattern) {
      if (note.rest) { marks.push(null); continue; }
      let best = -1, gap = CLOSE;
      taps.forEach((t, i) => { const d = Math.abs(t - note.at * beat); if (!used.has(i) && d <= gap) { best = i; gap = d; } });
      if (best >= 0) used.add(best);
      marks.push(best < 0 ? 0 : gap <= PERFECT ? 1 : 0.7);
    }
    const extra = taps.filter((_, i) => !used.has(i));
    pattern.forEach((note, i) => {
      if (note.rest) marks[i] = extra.some(t => t > note.at * beat - CLOSE && t < (note.at + note.beats) * beat - CLOSE) ? 0 : 1;
    });
    const notes = pattern.filter(n => !n.rest).length;
    const hits = pattern.reduce((sum, n, i) => sum + (n.rest ? 0 : marks[i]), 0);
    return { marks, extra: extra.length, score: Math.max(0, hits - 0.25 * extra.length) / notes };
  }

  function draw(pattern, wide) {
    const measure = 400, space = 15, left = 26, beatWidth = 90, rowHeight = 130;
    const width = wide ? measure * 2 : measure, height = wide ? rowHeight : rowHeight * 2;
    const spot = at => {
      const m = at >= 4 ? 1 : 0;
      return { x: (wide ? m * measure : 0) + left + (at - m * 4) * beatWidth, y: (wide ? 0 : m * rowHeight) + 80 };
    };
    let body = '';
    for (let m = 0; m < 2; m++) {
      const { x, y } = spot(m * 4);
      body += `<path d="M${x - left + 4} ${y}h${measure - 8}M${x + measure - left - 4} ${y - 30}v60" stroke="#8a94b8" stroke-width="2"/>`;
      for (let b = 0; b < 4; b++) body += `<text x="${x + b * beatWidth + 9}" y="${y + 44}" text-anchor="middle" font-family="Atkinson,sans-serif" font-size="16" fill="#46557a">${b + 1}</text>`;
    }
    pattern.forEach((n, i) => {
      const { x, y } = spot(n.at), mark = `class="n${i}" fill="${Notation.INK}"`;
      if (!n.beam) body += Notation.symbol(n.type, x, n.type === 'quarter-rest' ? y + 15 : y, space, mark);
      else {
        body += Notation.symbol('quarter', x, y, space, mark);
        if (n.beam === 2) body += Notation.beam(spot(n.at - 0.5).x, x, y, space);
      }
    });
    body += `<g id="ship-marker" style="display:none"><path d="M0-4v-74" stroke="#d5331f" stroke-width="3" opacity=".55"/><path d="M0-6l-9 14H9z" fill="#d5331f"/></g>`;
    return { html: svg(width, height, body, 'Two measures of rhythm'), spot };
  }

  function brief(level) {
    return h('div', { class: 'stack' },
      h('p', {}, 'Every note tells you how long to hold a sound. A rest tells you how long to stay quiet.'),
      h('div', { class: 'cards' }, LEVELS[level - 1].learn.map(type =>
        h('div', { class: 'card figure' }, h('div', { html: Notation.picture(type) }), h('div', {}, h('h3', {}, VALUES[type][1]), h('p', { class: 'small' }, VALUES[type][2]))))),
      h('p', {}, 'First answer four questions. Then tap the space bar or the big red button at the start of each note.'));
  }

  function questions(level) {
    const learn = LEVELS[level - 1].learn, list = [];
    for (const type of shuffle(learn).concat(pick(learn)).slice(0, 4)) {
      const [beats, name] = VALUES[type];
      if (list.length % 2 === 0) {
        const choices = shuffle([0.5, 1, 2, 3, 4].filter(b => b !== beats)).slice(0, 3).concat(beats).sort((a, b) => a - b);
        list.push({ skill: type, prompt: `How long does this ${name} last?`, figure: Notation.picture(type), choices: choices.map(b => ({ text: beatsText(b) })), answer: choices.indexOf(beats), explain: `A ${name} lasts ${beatsText(beats)}.`.replace('A eighth', 'An eighth') });
      } else {
        const choices = shuffle(shuffle(Object.keys(VALUES).filter(t => t !== type)).slice(0, 3).concat(type));
        list.push({ skill: type, prompt: `Which one is the ${name}?`, choices: choices.map(t => ({ html: Notation.picture(t) })), answer: choices.indexOf(type), explain: `That sign is the ${name}. It lasts ${beatsText(beats)}.` });
      }
    }
    return list;
  }

  function start(level, { stage, progress, finish, onLeave }) {
    const { bpm, parts } = LEVELS[level - 1], beat = 60 / bpm, PATTERNS = 4;
    const skills = {}; let earned = 0; const possible = 4 * 2 + PATTERNS * 3;
    const addSkill = (key, right) => { const s = skills[key] ||= [0, 0]; s[0] += right; s[1] += 1; };
    let frame = 0, timer = 0, keydown = null, keyup = null, gone = false;
    const release = () => {
      cancelAnimationFrame(frame); clearTimeout(timer); Sound.stop();
      if (keydown) { removeEventListener('keydown', keydown, true); removeEventListener('keyup', keyup, true); keydown = null; }
    };
    onLeave(() => { gone = true; release(); });

    const quiz = questions(level);
    const nextQuestion = i => {
      progress(i / 8);
      if (i === quiz.length) return tapRound(0);
      askQuestion(stage, quiz[i], right => { earned += right ? 2 : 0; addSkill(quiz[i].skill, right ? 1 : 0); nextQuestion(i + 1); });
    };

    function tapRound(round) {
      if (gone) return;
      progress((4 + round) / 8);
      if (round === PATTERNS) return finish({ earned, possible, skills });
      const pattern = makePattern(parts);
      const { html, spot } = draw(pattern, stage.clientWidth > 600);
      const figure = h('div', { class: 'figure', html });
      const lamps = h('div', { class: 'lamps', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(() => h('i')));
      const note = h('p', { class: 'verdict', role: 'status' }, 'Listen first if you like. When you press Start, wait for 4 clicks and then tap.');
      const hear = h('button', { onclick: () => play(false) }, 'Hear it');
      const go = h('button', { class: 'go', onclick: () => play(true) }, 'Start');
      const pad = h('button', { class: 'pad', disabled: true }, 'Tap here');
      stage.replaceChildren(h('h2', {}, `Pattern ${round + 1} of ${PATTERNS}`), figure, h('div', { class: 'row' }, lamps, hear, go), pad, note);
      const marker = figure.querySelector('#ship-marker');

      function play(tapping) {
        release(); Sound.start();
        hear.disabled = go.disabled = true;
        const lead = 0.25, count = tapping ? 4 : 0, taps = [];
        for (let b = 0; b < count + 8; b++) if (tapping || b % 4 === 0) Sound.click(lead + b * beat, b % 4 === 0);
        if (!tapping) for (const n of pattern) if (!n.rest) Sound.tone(440, lead + n.at * beat, n.beats * beat * 0.92);
        // time 0 = the moment the first beat is HEARD, so speaker delay does not count against the child
        const zero = performance.now() + (lead + count * beat + Sound.latency()) * 1000;
        const tap = event => {
          const t = (event.timeStamp - zero) / 1000;
          if (t < -CLOSE || t > 8 * beat) return;
          taps.push(t); Sound.drum();
          const gaps = pattern.map(n => n.rest ? Infinity : Math.abs(t - n.at * beat)), i = gaps.indexOf(Math.min(...gaps));
          if (gaps[i] <= CLOSE) figure.querySelector(`.n${i}`).setAttribute('fill', gaps[i] <= PERFECT ? '#17734a' : '#a66300');
        };
        if (tapping) {
          pad.disabled = false; pad.onpointerdown = tap;
          note.textContent = 'Get ready. 4 clicks first.';
          keydown = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) tap(e); } };
          keyup = e => { if (e.code === 'Space') e.preventDefault(); };
          addEventListener('keydown', keydown, true); addEventListener('keyup', keyup, true);
        }
        const tick = () => {
          const b = (performance.now() - zero) / 1000 / beat;
          [...lamps.children].forEach((l, i) => l.classList.toggle('on', b >= -count && b < 8 && Math.floor(b + 4) % 4 === i));
          if (b >= 0 && b < 8) {
            const { x, y } = spot(b);
            marker.style.display = ''; marker.setAttribute('transform', `translate(${x + 9} ${y + 16})`);
            if (tapping && note.textContent !== 'Tap!') note.textContent = 'Tap!';
          }
          if (b < 8) frame = requestAnimationFrame(tick);
        };
        tick();
        timer = setTimeout(() => done(tapping, taps), zero - performance.now() + 8 * beat * 1000 + 60);
      }
      function done(tapping, taps) {
        release();
        marker.style.display = 'none';
        lamps.childNodes.forEach(l => l.classList.remove('on'));
        hear.disabled = go.disabled = false;
        if (!tapping) return;
        pad.disabled = true;
        const result = judge(pattern, taps, beat);
        pattern.forEach((n, i) => {
          addSkill(n.type, result.marks[i] > 0 ? 1 : 0);
          if (!n.rest || !result.marks[i]) { const el = figure.querySelector(`.n${i}`); el.removeAttribute('fill'); el.setAttribute('class', `n${i} ${result.marks[i] === 1 ? 'hit' : result.marks[i] ? 'near' : 'miss'}`); }
        });
        earned += 3 * result.score;
        const percent = Math.round(result.score * 100);
        note.textContent = `${percent}% on time. ` + (percent >= 90 ? 'Great steady beat!' : percent >= 60 ? 'Good work. Yellow-brown notes were a little early or late.' : 'Listen to the clicks and say "ta" or "ti-ti" as you tap.')
          + (result.extra ? ` You had ${result.extra} extra ${result.extra === 1 ? 'tap' : 'taps'}.` : '');
        if (percent >= 60) Sound.right();
        const next = h('button', { class: 'go', onclick: () => tapRound(round + 1) }, round + 1 === PATTERNS ? 'See my score' : 'Next pattern');
        go.replaceWith(next); hear.remove(); next.focus();
      }
    }
    nextQuestion(0);
  }
  return { id: 'rhythm', title: 'Countdown Rhythms', blurb: 'Tap quarter notes, eighth notes and rests in time.', levels: LEVELS, brief, start, makePattern, judge,
    skillName: key => VALUES[key] ? VALUES[key][1][0].toUpperCase() + VALUES[key][1].slice(1) : null };
})();
