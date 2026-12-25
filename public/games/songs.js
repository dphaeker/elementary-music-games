// Well-known song openings for learning intervals by ear.
// notes: [MIDI number or null for a rest, beats]. at: which note starts the interval (0 is the first note).
// Openings are in the public domain. For newer music, "pair" songs play only the two notes that make the interval.
const SONGS = (() => {
  const song = (title, interval, way, bpm, notes, at = 0) => ({ title, interval, way, bpm, notes, at });
  const pair = (title, interval, way, a, b) => ({ ...song(title, interval, way, 90, [[a, 1], [b, 2]]), pair: true });
  const n = (text, ...beats) => text.split(' ').map((m, i) => [m === '-' ? null : Number(m), beats[i % beats.length]]);
  return [
    // going up
    pair('the shark theme from "Jaws"', 'm2', 'up', 52, 53),
    song('"Frère Jacques"', 'M2', 'up', 120, n('60 62 64 60 60 62 64 60', 1)),
    song('"Silent Night"', 'M2', 'up', 100, n('67 69 67 64', 1.5, 0.5, 1, 3)),
    song('"Greensleeves"', 'm3', 'up', 120, n('57 60 62 64 65 64 62', 1, 2, 1, 1.5, 0.5, 1, 2)),
    song('Brahms’s "Lullaby"', 'm3', 'up', 90, n('64 64 67 64 64 67', 0.5, 0.5, 2), 1),
    song('"When the Saints Go Marching In"', 'M3', 'up', 150, n('60 64 65 67', 1, 1, 1, 4)),
    song('"Amazing Grace"', 'P4', 'up', 90, n('60 65 69 65 69 67 65', 1, 2, 0.5, 0.5, 2, 1, 2)),
    song('"Here Comes the Bride"', 'P4', 'up', 80, n('60 65 65 65', 1, 0.75, 0.25, 2)),
    song('"Auld Lang Syne"', 'P4', 'up', 100, n('60 65 65 65 69 67 65 67', 1, 1.5, 0.5, 1, 1, 1.5, 0.5, 2)),
    pair('"The Simpsons" theme', 'TT', 'up', 60, 66),
    song('"Twinkle, Twinkle, Little Star"', 'P5', 'up', 110, n('60 60 67 67 69 69 67', 1, 1, 1, 1, 1, 1, 2), 1),
    pair('the "Star Wars" main theme', 'P5', 'up', 60, 67),
    song('"Go Down, Moses"', 'm6', 'up', 110, n('64 72 72 71 71 72 72 69', 1, 1, 1, 1, 1, 1, 1, 2)),
    song('the NBC chimes', 'M6', 'up', 80, n('55 64 60', 1, 1, 2)),
    song('"My Bonnie Lies over the Ocean"', 'M6', 'up', 130, n('55 64 62 60 62 60 57 55 52', 1, 1.5, 0.5, 1, 1, 1, 1, 1, 3)),
    song('"Jingle Bells" (Dashing through the snow)', 'M6', 'up', 120, n('60 69 67 65 60', 0.5, 0.5, 0.5, 0.5, 2)),
    pair('the original "Star Trek" theme', 'm7', 'up', 58, 68),
    pair('the "Take On Me" chorus', 'M7', 'up', 57, 68),
    song('"Take Me Out to the Ball Game"', 'P8', 'up', 150, n('60 72 69 67 64 67 62', 2, 1, 1, 1, 1, 3, 3)),
    pair('"Over the Rainbow"', 'P8', 'up', 60, 72),
    // going down
    song('"Joy to the World"', 'm2', 'down', 100, n('72 71 69 67 65 64 62 60', 1, 0.75, 0.25, 1.5, 0.5, 1, 1, 2)),
    song('Beethoven’s "For Elise"', 'm2', 'down', 70, n('76 75 76 75 76 71 74 72 69', 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 1)),
    song('"Mary Had a Little Lamb"', 'M2', 'down', 110, n('64 62 60 62 64 64 64', 1, 1, 1, 1, 1, 1, 2)),
    song('"Three Blind Mice"', 'M2', 'down', 100, n('64 62 60', 1, 1, 2)),
    song('"The Star-Spangled Banner"', 'm3', 'down', 90, n('67 64 60 64 67 72', 0.75, 0.25, 1, 1, 1, 2)),
    pair('"Hey Jude"', 'm3', 'down', 72, 69),
    song('Beethoven’s Symphony No. 5', 'M3', 'down', 100, n('67 67 67 63', 0.5, 0.5, 0.5, 3), 2),
    song('"Swing Low, Sweet Chariot"', 'M3', 'down', 80, n('69 65 69 65', 1, 2, 1, 1)),
    song('Mozart’s "A Little Night Music"', 'P4', 'down', 130, n('67 - 62 67 - 62 67 62 67 71 74', 1, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1)),
    song('Minuet in G', 'P5', 'down', 120, n('74 67 69 71 72 74 67 67', 1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1)),
    pair('"The Flintstones" theme', 'P5', 'down', 67, 60),
  ].map(s => {
    const sounding = s.notes.filter(([m]) => m !== null).map(([m]) => m);
    return { ...s, from: sounding[s.at], to: sounding[s.at + 1] };
  });
})();
