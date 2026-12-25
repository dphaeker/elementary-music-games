// Openings of famous works from other periods, for grades 4 to 8. All are in the public domain.
// These were entered by hand as simple versions: a melody, sometimes with a plain accompaniment.
WORKS.push(...(() => {
  const line = (text, part = 0, from = 0) => { let at = from; return text.trim().split(/\s+/).flatMap(token => { const [pitches, beats] = token.split(':'), start = at; at += Number(beats); return pitches === '-' ? [] : pitches.split('+').map(p => [Number(p), start, Number(beats) * 0.95, part]); }); };
  const work = (id, era, by, title, detail, bpm, flats, parts, ...lines) => ({ id, era, by, title, detail, bpm, flats, parts, notes: lines.flat() });
  return [
    work('canon', 'baroque', 'Johann Pachelbel', 'Canon in D', 'Simple version of the opening', 72, false, ['Violin', 'Bass'],
      line('78:2 76:2 74:2 73:2 71:2 69:2 71:2 73:2'), line('50:2 45:2 47:2 42:2 43:2 38:2 43:2 45:2', 1)),
    work('minuet', 'baroque', 'Christian Petzold', 'Minuet in G', 'From the Notebook for Anna Magdalena Bach (melody)', 116, false, ['Melody'],
      line('74:1 67:0.5 69:0.5 71:0.5 72:0.5 74:1 67:1 67:1 76:1 72:0.5 74:0.5 76:0.5 78:0.5 79:1 67:1 67:1 72:1 74:0.5 72:0.5 71:0.5 69:0.5 71:1 72:0.5 71:0.5 69:0.5 67:0.5 66:1 67:0.5 69:0.5 71:0.5 67:0.5 69:3')),
    work('spring', 'baroque', 'Antonio Vivaldi', 'Spring', 'The Four Seasons, first movement (melody)', 96, false, ['Violin'],
      line('76:0.5 80:0.5 80:0.5 80:0.5 78:0.25 76:0.25 83:1.5 83:0.25 81:0.25 80:0.5 80:0.5 80:0.5 78:0.25 76:0.25 83:1.5 83:0.25 81:0.25 80:0.5 81:0.25 83:0.25 81:0.5 80:0.5 78:1.5 76:0.5 80:0.5 80:0.5 80:0.5 78:0.25 76:0.25 83:2')),
    work('mountain', 'romantic', 'Edvard Grieg', 'In the Hall of the Mountain King', 'Peer Gynt (melody)', 116, false, ['Melody'],
      line('47:0.5 49:0.5 50:0.5 52:0.5 54:0.5 50:0.5 54:1 53:0.5 49:0.5 53:1 52:0.5 48:0.5 52:1 47:0.5 49:0.5 50:0.5 52:0.5 54:0.5 50:0.5 54:0.5 59:0.5 57:0.5 54:0.5 50:0.5 54:0.5 57:2').map(([p, ...rest]) => [p + 12, ...rest])),
    work('largo', 'romantic', 'Antonín Dvořák', 'New World Symphony', 'Symphony No. 9, slow movement (melody)', 66, false, ['English horn'],
      line('64:0.75 67:0.25 67:1 64:0.75 62:0.25 60:1 62:0.75 64:0.25 67:0.75 64:0.25 62:2 64:0.75 67:0.25 67:1 64:0.75 62:0.25 60:1 62:0.5 64:0.5 62:0.75 60:0.25 60:2')),
    work('swan', 'romantic', 'Pyotr Ilyich Tchaikovsky', 'Swan Lake', 'Main theme (melody)', 88, false, ['Oboe'],
      line('78:2 71:0.5 73:0.5 74:0.5 76:0.5 78:1.5 74:0.5 78:1.5 74:0.5 78:1.5 71:0.5 74:0.5 71:0.5 67:0.5 74:0.5 71:3')),
    work('entertainer', 'american', 'Scott Joplin', 'The Entertainer', 'Ragtime piano piece (melody)', 84, false, ['Piano'],
      line('62:0.25 63:0.25 64:0.25 72:0.5 64:0.25 72:0.5 64:0.25 72:1.25 72:0.25 74:0.25 75:0.25 76:0.25 72:0.25 74:0.25 76:0.5 71:0.25 74:0.5 72:1.5 62:0.25 63:0.25 64:0.25 72:0.5 64:0.25 72:0.5 64:0.25 72:1.5')),
    work('saints', 'american', 'Traditional', 'When the Saints Go Marching In', 'A spiritual that became a jazz favorite (melody)', 160, false, ['Trumpet'],
      line('60:1 64:1 65:1 67:5 60:1 64:1 65:1 67:5 60:1 64:1 65:1 67:2 64:2 60:2 64:2 62:4')),
    work('blues', 'american', 'White Sands Music Range', 'Twelve-Bar Blues', 'A plain example made for this site', 150, true, ['Melody', 'Chords'],
      line('72:1 75:0.5 72:0.5 70:1 67:1 -:4 72:1 75:0.5 72:0.5 70:1 67:1 -:4 72:1 75:0.5 72:0.5 70:1 67:1 -:4 72:1 75:0.5 72:0.5 70:1 67:1 -:4 67:1 70:0.5 67:0.5 65:1 63:1 65:1 63:0.5 65:0.5 63:1 60:1 60:4'),
      line('48+55+58:4 48+55+58:4 48+55+58:4 48+55+58:4 53+57+63:4 53+57+63:4 48+55+58:4 48+55+58:4 55+59+65:4 53+57+63:4 48+55+58:4 48+55+58:4', 1)),
    work('gymno', 'modern', 'Erik Satie', 'Gymnopédie No. 1', 'Simple version of the opening', 76, false, ['Piano melody', 'Piano chords'],
      line('-:1 78:1 81:1 79:1 78:1 73:1 71:1 73:1 74:1 69:3 66:3', 0, 6), line('43:1 59+62+66:2 38:1 57+61+66:2 43:1 59+62+66:2 38:1 57+61+66:2 43:1 59+62+66:2 38:1 57+61+66:2 43:1 59+62+66:2', 1)),
    work('jupiter', 'modern', 'Gustav Holst', 'Jupiter', 'The Planets, middle section (melody)', 80, false, ['Strings'],
      line('64:0.5 67:0.5 69:1 72:0.5 71:0.75 67:0.25 72:0.5 74:0.5 72:1 71:1 69:0.5 71:0.5 69:1 67:1 64:2')),
  ];
})());
WORKS.forEach(w => { w.era ||= 'classical'; });
