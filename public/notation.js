// Draws music as SVG strings. "space" is the gap between two staff lines in pixels.
const Notation = (() => {
  const INK = '#14264a';
  const glyph = (name, x, y, space, extra = '') =>
    `<path d="${GLYPHS[name]}" transform="translate(${x} ${y}) scale(${space / 250} ${-space / 250})" ${extra}/>`;

  // One symbol standing alone or in a rhythm. x is the left edge of the note head.
  function symbol(type, x, y, space, extra = `fill="${INK}"`) {
    const head = 1.18 * space, stem = `<rect x="${x + head - space * 0.13}" y="${y - space * 3.5}" width="${space * 0.13}" height="${space * 3.35}"/>`;
    const parts = {
      whole: () => glyph('whole', x, y, space),
      half: () => glyph('half', x, y, space) + stem,
      'dotted-half': () => glyph('half', x, y, space) + stem + `<circle cx="${x + space * 1.75}" cy="${y - space * 0.5}" r="${space * 0.22}"/>`,
      quarter: () => glyph('black', x, y, space) + stem,
      eighth: () => glyph('black', x, y, space) + stem + glyph('flag8', x + head - space * 0.13, y - space * 3.5, space),
      'quarter-rest': () => glyph('restQ', x, y - space, space),
      'half-rest': () => glyph('restH', x, y, space) + `<rect x="${x - space * 0.4}" y="${y - space * 0.05}" width="${space * 1.95}" height="${space * 0.1}"/>`,
    };
    return `<g ${extra}>${parts[type]()}</g>`;
  }
  const beam = (x1, x2, y, space) => {
    const head = 1.18 * space;
    return `<rect x="${x1 + head - space * 0.13}" y="${y - space * 3.5}" width="${x2 - x1 + space * 0.13}" height="${space * 0.5}" fill="${INK}"/>`;
  };
  const picture = type => {
    const label = { whole: 'one open oval with no stem', half: 'open oval with a stem', 'dotted-half': 'open oval with a stem and a dot', quarter: 'filled oval with a stem', eighth: 'filled oval with a stem and a flag', 'quarter-rest': 'zigzag rest sign', 'half-rest': 'small block sitting on a line' }[type];
    return svg(90, 90, symbol(type, type === 'whole' ? 31 : 33, type.endsWith('rest') ? 56 : 72, 15), label);
  };

  // Staff with one or more pitches. notes: [{name:'G4', sharp, x, label, fill}]
  const step = name => Number(name[1]) * 7 + 'CDEFGAB'.indexOf(name[0]);
  function staff(clef, notes, { width = 560, height = 230, space = 22, over = '' } = {}) {
    const bottom = height / 2 + space * 2, low = step(clef === 'treble' ? 'E4' : 'G2');
    const yOf = name => bottom - (step(name) - low) * space / 2;
    let out = '';
    for (let i = 0; i < 5; i++) out += `<path d="M10 ${bottom - i * space}H${width - 10}" stroke="#46557a" stroke-width="2"/>`;
    out += clef === 'treble' ? glyph('treble', 20, bottom - space, space, `fill="${INK}"`) : glyph('bass', 20, bottom - 3 * space, space, `fill="${INK}"`);
    for (const n of notes) {
      if (n.rest) { out += glyph('restQ', n.x, bottom - 2 * space, space, `fill="${INK}"`); continue; }
      const y = yOf(n.name), s = step(n.name) - low;
      for (let l = -2; l >= s; l -= 2) out += `<path d="M${n.x - space * 0.5} ${bottom - l * space / 2}h${space * 2.2}" stroke="${INK}" stroke-width="2.500"/>`;
      for (let l = 10; l <= s; l += 2) out += `<path d="M${n.x - space * 0.5} ${bottom - l * space / 2}h${space * 2.2}" stroke="${INK}" stroke-width="2.500"/>`;
      if (n.sharp) out += glyph('sharp', n.x - space * 1.25, y, space, `fill="${INK}"`);
      out += glyph('black', n.x, y, space, `fill="${n.fill || INK}"`);
      out += s >= 4 ? `<rect x="${n.x}" y="${y}" width="3" height="${space * 3.2}" fill="${n.fill || INK}"/>`
        : `<rect x="${n.x + space * 1.18 - 3}" y="${y - space * 3.2}" width="3" height="${space * 3.2}" fill="${n.fill || INK}"/>`;
      if (n.label) out += `<text x="${n.x + space * 0.6}" y="${height - 6}" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="${space}" fill="${INK}">${n.label}</text>`;
    }
    return { html: svg(width, height, out + over, `${clef} clef staff`), yOf };
  }
  return { glyph, symbol, beam, picture, staff, INK };
})();
