// Two-chord songs for Chord Jam. All of the tunes and words here are traditional or in the public domain.
// tune: note:beats:syllable. Notes are steps of the scale, and a comma means an octave lower. "|" ends a measure.
// chords: one entry per measure, or "1 5" for two chords in a measure. key: MIDI number of the home note.
// strum: the beats in each measure where a chord is played. swing: what one beat splits into (3 in 6/8).
const JAM_SONGS = [
  { title: 'Mary Had a Little Lamb', key: 60, home: 'C', five: 'G', beats: 4, bpm: 96, strum: [0], passes: 2, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1'],
    tune: '3:1.5:Ma- 2:.5:ry 1:1:had 2:1:a | 3:1:lit- 3:1:tle 3:2:lamb, | 2:1:lit- 2:1:tle 2:2:lamb, | 3:1:lit- 5:1:tle 5:2:lamb. | 3:1.5:Ma- 2:.5:ry 1:1:had 2:1:a | 3:1:lit- 3:1:tle 3:1:lamb, 3:1:its | 2:1:fleece 2:1:was 3:1:white 2:1:as | 1:4:snow.' },
  { title: 'London Bridge', key: 60, home: 'C', five: 'G', beats: 4, bpm: 100, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1'],
    tune: '5:1.5:Lon- 6:.5:don 5:1:Bridge 4:1:is | 3:1:fall- 4:1:ing 5:2:down, | 2:1:fall- 3:1:ing 4:2:down, | 3:1:fall- 4:1:ing 5:2:down. | 5:1.5:Lon- 6:.5:don 5:1:Bridge 4:1:is | 3:1:fall- 4:1:ing 5:2:down, | 2:2:my 5:2:fair | 3:1:la- 1:3:dy.' },
  { title: 'Skip to My Lou', key: 65, home: 'F', five: 'C', beats: 4, bpm: 108, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '1', '5', '5', '1', '1', '5', '1'],
    tune: '3:2:Lou, 1:2:Lou, | 3:1:skip 3:.5:to 3:.5:my 5:2:Lou, | 2:2:Lou, 7,:2:Lou, | 2:1:skip 2:.5:to 2:.5:my 4:2:Lou, | 3:2:Lou, 1:2:Lou, | 3:1:skip 3:.5:to 3:.5:my 5:2:Lou, | 2:1:skip 3:.5:to 4:.5:my 3:1:Lou, 2:1:my | 1:2:dar- 1:2:ling.' },
  { title: 'Clementine', key: 65, home: 'F', five: 'C', beats: 3, bpm: 112, strum: [0, 1, 2], passes: 2, line: 4,
    chords: ['1', '1', '1', '5', '5', '1', '5', '1'], pickup: '1:.75:Oh 1:.25:my',
    tune: '1:1:dar- 5,:1:ling, 3:.75:oh 3:.25:my | 3:1:dar- 1:1:ling, 1:.75:oh 3:.25:my | 5:1:dar- 5:1:ling 4:.75:Clem- 3:.25:en- | 2:2:tine, 2:.75:you 3:.25:are | 4:1:lost 4:1:and 3:.75:gone 2:.25:for- | 3:1:ev- 1:1:er, 1:.75:dread- 3:.25:ful | 2:1:sor- 5,:1:ry, 7,:.75:Clem- 2:.25:en- | 1:2:tine.' },
  { title: 'Did You Ever See a Lassie?', key: 67, home: 'G', five: 'D', beats: 3, bpm: 120, strum: [0, 1, 2], passes: 2, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1'], pickup: '1:.5:Did 1:.5:you',
    tune: '5:1.5:ev- 6:.5:er 5:.5:see 4:.5:a | 3:1:las- 1:1:sie, 1:1:a | 2:1:las- 5,:1:sie, 5,:1:a | 3:1:las- 1:1:sie? 1:.5:Did 1:.5:you | 5:1.5:ev- 6:.5:er 5:.5:see 4:.5:a | 3:1:las- 1:1:sie 1:1:go | 2:1:this 5,:1:way 5,:1:and | 1:2:that?' },
  { title: 'Down in the Valley', key: 67, home: 'G', five: 'D', beats: 3, bpm: 104, strum: [0, 1, 2], passes: 2, line: 4,
    chords: ['1', '1', '1', '5', '5', '5', '5', '1'],
    tune: '5,:1:Down 1:1:in 2:1:the | 3:1:val- 1:1:ley, 3:1:the | 3:1:val- 2:1:ley 1:1:so | 2:3:low, | 5,:1:hang 7,:1:your 2:1:head | 4:1:o- 2:1:ver, 4:1:hear | 3:1:the 2:2:wind | 1:3:blow.' },
  { title: 'Itsy Bitsy Spider', key: 65, home: 'F', five: 'C', beats: 2, swing: 3, bpm: 76, strum: [0, 1], passes: 1, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1', '1', '1', '5', '1', '1', '1', '5', '1'], pickup: '5,:1/3:The',
    tune: `1:2/3:it- 1:1/3:sy 1:2/3:bit- 2:1/3:sy | 3:1:spi- 3:2/3:der 3:1/3:went | 2:2/3:up 1:1/3:the 2:2/3:wa- 3:1/3:ter | 1:2:spout.
      | 3:1:Down 3:2/3:came 4:1/3:the | 5:5/3:rain 5:1/3:and | 4:2/3:washed 3:1/3:the 4:2/3:spi- 5:1/3:der | 3:2:out.
      | 1:1:Out 1:2/3:came 2:1/3:the | 3:5/3:sun 3:1/3:and | 2:2/3:dried 1:1/3:up 2:2/3:all 3:1/3:the | 1:4/3:rain, 5,:1/3:and 5,:1/3:the
      | 1:2/3:it- 1:1/3:sy 1:2/3:bit- 2:1/3:sy | 3:1:spi- 3:2/3:der 3:1/3:went | 2:2/3:up 1:1/3:the 2:2/3:spout 3:1/3:a- | 1:2:gain.` },
  { title: 'Alouette', key: 67, home: 'G', five: 'D', beats: 4, bpm: 116, strum: [0, 2], passes: 2, line: 2,
    chords: ['1', '5 1', '1', '5 1', '1', '5 1', '1', '5 1'],
    tune: '1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:gen- 1:.5:tille 2:.5:a- 3:.5:lou- 1:1:et- 5,:1:te, | 1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:je 1:.5:te 2:.5:plu- 3:.5:me- 1:2:rai. | 1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:gen- 1:.5:tille 2:.5:a- 3:.5:lou- 1:1:et- 5,:1:te, | 1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:je 1:.5:te 2:.5:plu- 3:.5:me- 1:2:rai.' },
];
