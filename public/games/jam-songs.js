// Songs for Chord Jam. The tunes and words are traditional or in the public domain, except the ones marked own,
// which were written for this site.
// tune: note:beats:syllable. Notes are steps of the scale, a comma means an octave lower,
// "b" lowers a note a half step, and 0 is a rest. "|" ends a measure.
// chords: one entry per measure, or "1 5" for two chords in a measure. key: MIDI number of the home note.
// A note can also have an apostrophe (an octave higher) and "#" (a half step higher). The syllable is optional.
// by and from: the composer and the piece, for classical works. These play the melody only, with no words.
// strum: the beats in each measure where a chord is played. swing: what one beat splits into (3 in 6/8).
// hide: how many chords show a "?" in the first and second half. grade: the grade the song is for.
// line: measures in each line of words. lead: how many beats early a line can start, if not the length of the pickup.
// Add new songs at the end, because saved scores use a song's place in this list.
const JAM_SONGS = [
  { title: 'Mary Had a Little Lamb', grade: 3, hide: [0, 0], key: 60, home: 'C', beats: 4, bpm: 96, strum: [0], passes: 2, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1'],
    tune: '3:1.5:Ma- 2:.5:ry 1:1:had 2:1:a | 3:1:lit- 3:1:tle 3:2:lamb, | 2:1:lit- 2:1:tle 2:2:lamb, | 3:1:lit- 5:1:tle 5:2:lamb. | 3:1.5:Ma- 2:.5:ry 1:1:had 2:1:a | 3:1:lit- 3:1:tle 3:1:lamb, 3:1:its | 2:1:fleece 2:1:was 3:1:white 2:1:as | 1:4:snow.' },
  { title: 'London Bridge', grade: 3, hide: [0, 0.35], key: 60, home: 'C', beats: 4, bpm: 100, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1'],
    tune: '5:1.5:Lon- 6:.5:don 5:1:Bridge 4:1:is | 3:1:fall- 4:1:ing 5:2:down, | 2:1:fall- 3:1:ing 4:2:down, | 3:1:fall- 4:1:ing 5:2:down. | 5:1.5:Lon- 6:.5:don 5:1:Bridge 4:1:is | 3:1:fall- 4:1:ing 5:2:down, | 2:2:my 5:2:fair | 3:1:la- 1:3:dy.' },
  { title: 'Skip to My Lou', grade: 3, hide: [0, 0.5], key: 65, home: 'F', beats: 4, bpm: 108, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '1', '5', '5', '1', '1', '5', '1'],
    tune: '3:2:Lou, 1:2:Lou, | 3:1:skip 3:.5:to 3:.5:my 5:2:Lou, | 2:2:Lou, 7,:2:Lou, | 2:1:skip 2:.5:to 2:.5:my 4:2:Lou, | 3:2:Lou, 1:2:Lou, | 3:1:skip 3:.5:to 3:.5:my 5:2:Lou, | 2:1:skip 3:.5:to 4:.5:my 3:1:Lou, 2:1:my | 1:2:dar- 1:2:ling.' },
  { title: 'Clementine', grade: 4, hide: [0, 0.5], key: 65, home: 'F', beats: 3, bpm: 112, strum: [0, 1, 2], passes: 2, line: 4,
    chords: ['1', '1', '1', '5', '5', '1', '5', '1'], pickup: '1:.75:Oh 1:.25:my',
    tune: '1:1:dar- 5,:1:ling, 3:.75:oh 3:.25:my | 3:1:dar- 1:1:ling, 1:.75:oh 3:.25:my | 5:1:dar- 5:1:ling 4:.75:Clem- 3:.25:en- | 2:2:tine, 2:.75:you 3:.25:are | 4:1:lost 4:1:and 3:.75:gone 2:.25:for- | 3:1:ev- 1:1:er, 1:.75:dread- 3:.25:ful | 2:1:sor- 5,:1:ry, 7,:.75:Clem- 2:.25:en- | 1:2:tine.' },
  { title: 'Did You Ever See a Lassie?', grade: 5, hide: [0, 0.75], key: 67, home: 'G', beats: 3, bpm: 120, strum: [0, 1, 2], passes: 2, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1'], pickup: '1:.5:Did 1:.5:you',
    tune: '5:1.5:ev- 6:.5:er 5:.5:see 4:.5:a | 3:1:las- 1:1:sie, 1:1:a | 2:1:las- 5,:1:sie, 5,:1:a | 3:1:las- 1:1:sie? 1:.5:Did 1:.5:you | 5:1.5:ev- 6:.5:er 5:.5:see 4:.5:a | 3:1:las- 1:1:sie 1:1:go | 2:1:this 5,:1:way 5,:1:and | 1:2:that?' },
  { title: 'Down in the Valley', grade: 6, hide: [0.25, 0.75], key: 67, home: 'G', beats: 3, bpm: 104, strum: [0, 1, 2], passes: 2, line: 4,
    chords: ['1', '1', '1', '5', '5', '5', '5', '1'],
    tune: '5,:1:Down 1:1:in 2:1:the | 3:1:val- 1:1:ley, 3:1:the | 3:1:val- 2:1:ley 1:1:so | 2:3:low, | 5,:1:hang 7,:1:your 2:1:head | 4:1:o- 2:1:ver, 4:1:hear | 3:1:the 2:2:wind | 1:3:blow.' },
  { title: 'Itsy Bitsy Spider', grade: 7, lead: 0.67, hide: [0.25, 1], key: 65, home: 'F', beats: 2, swing: 3, bpm: 76, strum: [0, 1], passes: 1, line: 4,
    chords: ['1', '1', '5', '1', '1', '1', '5', '1', '1', '1', '5', '1', '1', '1', '5', '1'], pickup: '5,:1/3:The',
    tune: `1:2/3:it- 1:1/3:sy 1:2/3:bit- 2:1/3:sy | 3:1:spi- 3:2/3:der 3:1/3:went | 2:2/3:up 1:1/3:the 2:2/3:wa- 3:1/3:ter | 1:2:spout.
      | 3:1:Down 3:2/3:came 4:1/3:the | 5:5/3:rain 5:1/3:and | 4:2/3:washed 3:1/3:the 4:2/3:spi- 5:1/3:der | 3:2:out.
      | 1:1:Out 1:2/3:came 2:1/3:the | 3:5/3:sun 3:1/3:and | 2:2/3:dried 1:1/3:up 2:2/3:all 3:1/3:the | 1:4/3:rain, 5,:1/3:and 5,:1/3:the
      | 1:2/3:it- 1:1/3:sy 1:2/3:bit- 2:1/3:sy | 3:1:spi- 3:2/3:der 3:1/3:went | 2:2/3:up 1:1/3:the 2:2/3:spout 3:1/3:a- | 1:2:gain.` },
  { title: 'Alouette', grade: 8, hide: [0.5, 1], key: 67, home: 'G', beats: 4, bpm: 116, strum: [0, 2], passes: 2, line: 2,
    chords: ['1', '5 1', '1', '5 1', '1', '5 1', '1', '5 1'],
    tune: '1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:gen- 1:.5:tille 2:.5:a- 3:.5:lou- 1:1:et- 5,:1:te, | 1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:je 1:.5:te 2:.5:plu- 3:.5:me- 1:2:rai. | 1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:gen- 1:.5:tille 2:.5:a- 3:.5:lou- 1:1:et- 5,:1:te, | 1:1.5:A- 2:.5:lou- 3:1:et- 3:1:te, | 2:.5:je 1:.5:te 2:.5:plu- 3:.5:me- 1:2:rai.' },

  // ---- Songs with the 4 chord ----
  { title: 'Twinkle, Twinkle, Little Star', grade: 3, hide: [0, 0], key: 60, home: 'C', beats: 4, bpm: 92, strum: [0, 2], passes: 1, line: 4,
    chords: ['1', '4 1', '4 1', '5 1', '1 4', '1 5', '1 4', '1 5', '1', '4 1', '4 1', '5 1'],
    tune: `1:1:Twin- 1:1:kle, 5:1:twin- 5:1:kle, | 6:1:lit- 6:1:tle 5:2:star, | 4:1:how 4:1:I 3:1:won- 3:1:der | 2:1:what 2:1:you 1:2:are.
      | 5:1:Up 5:1:a- 4:1:bove 4:1:the | 3:1:world 3:1:so 2:2:high, | 5:1:like 5:1:a 4:1:dia- 4:1:mond | 3:1:in 3:1:the 2:2:sky.
      | 1:1:Twin- 1:1:kle, 5:1:twin- 5:1:kle, | 6:1:lit- 6:1:tle 5:2:star, | 4:1:how 4:1:I 3:1:won- 3:1:der | 2:1:what 2:1:you 1:2:are.` },
  { title: 'This Old Man', grade: 3, hide: [0, 0.25], key: 65, home: 'F', beats: 4, bpm: 112, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '1', '4', '5', '1', '1', '5', '1'],
    tune: '5:1:This 3:1:old 5:2:man, | 5:1:he 3:1:played 5:2:one, | 6:1:he 5:1:played 4:1:knick- 3:1:knack | 2:1:on 3:1:my 4:1:thumb, 3:.5:with 4:.5:a | 5:1:knick- 1:1:knack, 1:.5:pad- 1:.5:dy 1:1:whack, | 1:.5:give 2:.5:a 3:.5:dog 4:.5:a 5:2:bone, | 5:1:this 2:1:old 2:1:man 4:1:came | 3:1:roll- 2:1:ing 1:2:home.' },
  { title: 'Old MacDonald', grade: 3, lead: 1, hide: [0, 0.4], key: 67, home: 'G', beats: 4, bpm: 116, strum: [0, 2], passes: 1, line: 4,
    chords: ['1', '4 1', '1 5', '1', '1', '4 1', '1 5', '1', '1', '1', '1', '1', '1', '4 1', '1 5', '1'],
    tune: `1:1:Old 1:1:Mac- 1:1:Don- 5,:1:ald | 6,:1:had 6,:1:a 5,:2:farm, | 3:1:E-- 3:1:I-- 2:1:E-- 2:1:I-- | 1:3:O. 5,:1:And
      | 1:1:on 1:1:that 1:1:farm 5,:1:he | 6,:1:had 6,:1:a 5,:2:cow, | 3:1:E-- 3:1:I-- 2:1:E-- 2:1:I-- | 1:3:O. 5,:.5:With 5,:.5:a
      | 1:1:moo 1:1:moo 1:1:here 5,:.5:and 5,:.5:a | 1:1:moo 1:1:moo 1:2:there, | 1:.5:here 1:.5:a 1:1:moo, 1:.5:there 1:.5:a 1:1:moo, | 1:.5:ev- 1:.5:ery- 1:.5:where 1:.5:a 1:.5:moo 1:1.5:moo,
      | 1:1:old 1:1:Mac- 1:1:Don- 5,:1:ald | 6,:1:had 6,:1:a 5,:2:farm, | 3:1:E-- 3:1:I-- 2:1:E-- 2:1:I-- | 1:4:O.` },
  { title: 'Yankee Doodle', grade: 4, hide: [0, 0.4], key: 67, home: 'G', beats: 4, bpm: 126, strum: [0, 2], passes: 1, line: 4,
    chords: ['1', '1 5', '1', '1 5', '1', '4', '5', '1', '4', '4', '1', '1', '4', '4', '1 5', '1'],
    tune: `1:1:Yan- 1:1:kee 2:1:Doo- 3:1:dle | 1:1:went 3:1:to 2:1:town 5,:1:a- | 1:1:rid- 1:1:ing 2:1:on 3:1:a | 1:2:po- 7,:2:ny,
      | 1:1:stuck 1:1:a 2:1:feath- 3:1:er | 4:1:in 3:1:his 2:1:cap 1:1:and | 7,:1:called 5,:1:it 6,:1:mac- 7,:1:a- | 1:2:ro- 1:2:ni.
      | 6,:1.5:Yan- 7,:.5:kee 6,:1:Doo- 5,:1:dle | 6,:1:keep 7,:1:it 1:2:up, | 5,:1.5:Yan- 6,:.5:kee 5,:1:Doo- 4,:1:dle | 3,:2:dan- 5,:2:dy,
      | 6,:1.5:mind 7,:.5:the 6,:1:mu- 5,:1:sic | 6,:1:and 7,:1:the 1:1:step, 6,:1:and | 5,:1:with 1:1:the 7,:1:folks 2:1:be | 1:2:han- 1:2:dy.` },
  { title: 'When the Saints Go Marching In', grade: 4, hide: [0, 0.6], key: 60, home: 'C', beats: 4, bpm: 138, strum: [0, 2], passes: 1, line: 8, pickup: '1:1:Oh 3:1:when 4:1:the',
    chords: ['1', '1', '1', '1', '1', '1', '5', '5', '1', '1', '4', '4', '1', '5', '1', '1'],
    tune: `5:4:saints | 0:1:_ 1:1:go 3:1:march- 4:1:ing | 5:4:in, | 0:1:_ 1:1:oh 3:1:when 4:1:the | 5:2:saints 3:2:go | 1:2:march- 3:2:ing | 2:4:in, | 0:1:_ 3:1:oh 3:1:how 2:1:I
      | 1:3:want 1:1:to | 3:2:be 5:1:in 5:1:that | 5:1:num- 4:3:ber | 0:2:_ 3:1:when 4:1:the | 5:2:saints 3:2:go | 1:2:march- 2:2:ing | 1:4:in. | 0:1:_` },

  // ---- Songs with the 2 chord ----
  { title: 'Jingle Bells', grade: 5, hide: [0, 0.4], key: 65, home: 'F', beats: 4, bpm: 126, strum: [0, 2], passes: 1, line: 4,
    chords: ['1', '1', '1', '1', '4', '1', '2', '5', '1', '1', '1', '1', '4', '1', '5', '1'],
    tune: `3:1:Jin- 3:1:gle 3:2:bells, | 3:1:jin- 3:1:gle 3:2:bells, | 3:1:jin- 5:1:gle 1:1.5:all 2:.5:the | 3:4:way. | 4:1:Oh 4:1:what 4:1.5:fun 4:.5:it | 4:1:is 3:1:to 3:1:ride 3:.5:in 3:.5:a | 3:1:one- 2:1:horse 2:1:o- 3:1:pen | 2:2:sleigh, 5:2:hey!
      | 3:1:Jin- 3:1:gle 3:2:bells, | 3:1:jin- 3:1:gle 3:2:bells, | 3:1:jin- 5:1:gle 1:1.5:all 2:.5:the | 3:4:way. | 4:1:Oh 4:1:what 4:1.5:fun 4:.5:it | 4:1:is 3:1:to 3:1:ride 3:.5:in 3:.5:a | 5:1:one- 5:1:horse 4:1:o- 2:1:pen | 1:4:sleigh.` },
  { title: 'My Bonnie', grade: 5, hide: [0, 0.5], key: 67, home: 'G', beats: 3, bpm: 138, strum: [0], passes: 2, line: 4, pickup: '5,:1:My',
    chords: ['1', '4', '1', '1', '1', '2', '5', '5', '1', '4', '1', '1', '2', '5', '1', '1'],
    tune: `3:1:Bon- 2:1:nie 1:1:lies | 2:1:o- 1:1:ver 6,:1:the | 5,:1:o- 3,:2:cean, | 0:2:_ 5,:1:my | 3:1:Bon- 2:1:nie 1:1:lies | 1:1:o- 7,:1:ver 1:1:the | 2:3:sea, | 0:2:_ 5,:1:my
      | 3:1:Bon- 2:1:nie 1:1:lies | 2:1:o- 1:1:ver 6,:1:the | 5,:1:o- 3,:2:cean, | 0:2:_ 5,:1:oh | 6,:1:bring 2:1:back 1:1:my | 7,:1:Bon- 6,:1:nie 7,:1:to | 1:3:me. | 0:2:_` },

  // ---- Songs with the 6 chord ----
  { title: 'Roadrunner Run', own: true, grade: 5, hide: [0, 0.4], key: 60, home: 'C', beats: 4, bpm: 112, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '6', '4', '5', '1', '6', '4 5', '1'],
    tune: `5:1:Road- 5:.5:run- 5:.5:ner, 3:1:run- 3:1:ning, | 6:1:fast- 6:.5:er 5:.5:than 3:1:the 1:1:sun, | 4:1:o- 4:.5:ver 4:.5:the 6:1:white 6:1:sand, | 5:1:look 4:.5:at 3:.5:him 2:2:run!
      | 5:1:Beep 5:1:beep, 3:.5:he's 3:.5:com- 1:1:ing, | 6:1:beep 6:1:beep, 3:1:he's 1:1:gone, | 4:1:dust 4:.5:on 6:.5:the 5:1:high- 4:1:way, | 3:1:un- 2:1:til 1:2:dawn.` },
  { title: 'Bingo', grade: 6, hide: [0, 0.4], key: 65, home: 'F', beats: 4, bpm: 116, strum: [0, 2], passes: 2, line: 4, pickup: '5,:1:There',
    chords: ['1', '4 1', '1 5', '1', '1 4', '5 1', '6 2', '5', '1'],
    tune: '1:1:was 1:1:a 5,:1:farm- 5,:1:er | 6,:1:had 6,:1:a 5,:1:dog 5,:1:and | 1:1:Bin- 1:1:go 2:1:was 2:1:his | 3:2:name-- 1:2:o. | 3:1:B, 3:1:I, 4:.5:N, 4:.5:G, 4:1:O, | 2:1:B, 2:1:I, 3:.5:N, 3:.5:G, 3:1:O, | 1:1:B, 1:1:I, 2:.5:N, 2:.5:G, 2:.5:O, 2:.5:and | 7,:1:Bin- 5,:1:go 6,:1:was 7,:1:his | 1:2:name-- 1:1:o.' },
  { title: 'Home on the Range', grade: 6, hide: [0, 0.5], key: 67, home: 'G', beats: 3, bpm: 120, strum: [0], passes: 2, line: 4, pickup: '5,:1:Oh,',
    chords: ['1', '1', '4', '4', '1', '2', '5', '5', '1', '1', '4', '4', '1', '5', '1', '1'],
    tune: `5,:1:give 1:1:me 2:1:a | 3:2:home 1:.5:where 7,:.5:the | 6,:1:buf- 4:1:fa- 4:1:lo | 4:2:roam, 4:.5:where 4:.5:the | 5:1:deer 1:1:and 1:1:the | 1:1:an- 7,:1:te- 1:1:lope | 2:3:play, | 0:2:_ 5,:1:where
      | 5,:1:sel- 1:1:dom 2:1:is | 3:2:heard 1:.5:a 7,:.5:dis- | 6,:1:cour- 4:1:ag- 4:1:ing | 4:2:word, 4:.5:and 4:.5:the | 3:1:skies 2:1:are 1:1:not | 7,:1:cloud- 1:1:y 2:1:all | 1:3:day. | 0:2:_` },
  { title: 'Auld Lang Syne', grade: 7, hide: [0.2, 0.6], key: 65, home: 'F', beats: 4, bpm: 92, strum: [0, 2], passes: 2, line: 4, pickup: '5,:1:Should',
    chords: ['1 6', '2 5', '1', '4', '1 6', '2 5', '4 5', '1'],
    tune: '1:1.5:auld 1:.5:ac- 1:1:quain- 3:1:tance | 2:1.5:be 1:.5:for- 2:1:got 3:1:and | 1:1.5:nev- 1:.5:er 3:1:brought 5:1:to | 6:3:mind? 6:1:Should | 5:1.5:auld 3:.5:ac- 3:1:quain- 1:1:tance | 2:1.5:be 1:.5:for- 2:1:got 3:1:and | 1:1.5:days 6,:.5:of 6,:1:auld 5,:1:lang | 1:3:syne?' },
  { title: 'Radar Blues', own: true, grade: 7, hide: [0.25, 0.75], key: 60, home: 'C', beats: 4, bpm: 116, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '1', '1', '1', '4', '4', '1', '1', '5', '4', '1', '1'],
    tune: `1:1:Got 1:1:the 3b:1:ra- 3:1:dar | 5:3:blues, 0:1:_ | 5:1:watch- 5:.5:ing 5:.5:the 3b:1:sky 1:1:all | 1:3:night, 0:1:_ | 1:1:got 1:1:the 3b:1:ra- 1:1:dar | 4:3:blues, 0:1:_ | 5:1:watch- 5:.5:ing 5:.5:the 3b:1:sky 1:1:all | 1:3:night. 0:1:_
      | 5:1:All 5:.5:I 4:.5:hear 2:1:is 2:1:an | 4:1:owl 4:.5:and 4:.5:a 3b:1:small 1:1:coy- | 1:1:o- 5,:1:te's 1:2:cry. | 0:4:_` },
  { title: 'Moonlight on the Dunes', own: true, grade: 8, hide: [0.3, 0.7], key: 65, home: 'F', beats: 4, bpm: 88, strum: [0, 2], passes: 2, line: 4,
    chords: ['1', '5', '6', '4', '1', '5', '4', '1'],
    tune: `3:1:Moon- 3:.5:light 2:.5:on 1:1:the 5:1:dunes, | 5:1:sil- 4:.5:ver 2:.5:and 2:2:bright, | 3:1:stars 3:.5:are 1:.5:sing- 6,:1:ing 1:1:tunes | 4:1:all 3:.5:through 2:.5:the 1:2:night.
      | 3:1:Close 3:.5:your 2:.5:eyes 1:1:and 5:1:dream, | 5:1:let 4:.5:the 2:.5:soft 2:1:wind 7,:1:sway, | 6,:1:white 1:.5:sand 1:.5:all 4:1:a- 4:1:round | 3:1:lights 2:1:your 1:2:way.` },
  { title: 'Night Flight', own: true, grade: 8, hide: [0.3, 0.8], key: 60, home: 'C', beats: 4, bpm: 108, strum: [0, 2], passes: 2, line: 4,
    chords: ['1 6', '2 5', '1 6', '2 5', '4', '1 6', '2 5', '1'],
    tune: `5:1.5:Fly- 3:.5:ing 1:1:high 3:1:to- | 4:1.5:night 4:.5:a- 2:1:bove 2:1:the | 3:1.5:dunes, 5:.5:the 6:1:cit- 5:1:y | 4:1:lights 4:1:look 2:2:small.
      | 6:1.5:Turn 6:.5:the 4:1:ra- 4:1:dar | 5:1.5:on 3:.5:and 1:1:find 3:1:the | 4:1:way 4:1:to 2:1:bring 7,:1:us | 1:4:home.` },

  // ---- Classical works, melody only. Notes were checked against free scores (see the README). Keys and chords are simplified. ----
  { title: 'Ode to Joy', by: 'Ludwig van Beethoven', from: 'Symphony No. 9, last movement', grade: 3, hide: [0, 0.3], key: 60, home: 'C', beats: 4, bpm: 112, strum: [0, 2], passes: 1,
    chords: ['1', '1 5', '1', '1 5', '1', '1 5', '1', '5 1', '5 1', '5 1', '5', '1 5', '1', '1 5', '1', '5 1'],
    tune: `3:1 3:1 4:1 5:1 | 5:1 4:1 3:1 2:1 | 1:1 1:1 2:1 3:1 | 3:1.5 2:.5 2:2 | 3:1 3:1 4:1 5:1 | 5:1 4:1 3:1 2:1 | 1:1 1:1 2:1 3:1 | 2:1.5 1:.5 1:2
      | 2:1 2:1 3:1 1:1 | 2:1 3:.5 4:.5 3:1 1:1 | 2:1 3:.5 4:.5 3:1 2:1 | 1:1 2:1 5,:2 | 3:1 3:1 4:1 5:1 | 5:1 4:1 3:1 2:1 | 1:1 1:1 2:1 3:1 | 2:1.5 1:.5 1:2` },
  { title: 'Surprise Symphony', by: 'Joseph Haydn', from: 'Symphony No. 94, slow movement', grade: 3, hide: [0, 0.3], key: 60, home: 'C', beats: 2, bpm: 88, strum: [0], passes: 3,
    chords: ['1', '1', '5', '5', '1', '1', '1', '5'],
    tune: "1:.5 1:.5 3:.5 3:.5 | 5:.5 5:.5 3:1 | 4:.5 4:.5 2:.5 2:.5 | 7,:.5 7,:.5 5,:1 | 1:.5 1:.5 3:.5 3:.5 | 5:.5 5:.5 3:1 | 1':.5 1':.5 4#:.5 4#:.5 | 5:1 5':1" },
  { title: 'La donna è mobile', by: 'Giuseppe Verdi', from: 'the opera Rigoletto', grade: 3, hide: [0, 0.35], key: 65, home: 'F', beats: 3, bpm: 132, strum: [0], passes: 4,
    chords: ['1', '5', '5', '1', '1', '5', '5', '1'],
    tune: '3:1 3:1 3:1 | 5:.75 4:.25 2:2 | 2:1 2:1 2:1 | 4:.75 3:.25 1:2 | 3:1 2:1 1:1 | 1:.75 7,:.25 7,:2 | 2:1 1:1 6,:1 | 6,:.75 5,:.25 5,:2' },
  { title: 'A Little Night Music', by: 'Wolfgang Amadeus Mozart', from: 'Eine kleine Nachtmusik, first movement', grade: 4, hide: [0, 0.35], key: 67, home: 'G', beats: 4, bpm: 126, strum: [0, 2], passes: 2,
    chords: ['1', '1', '5', '5', '1', '5', '1', '5', '1', '1'],
    tune: `1:1 0:.5 5,:.5 1:1 0:.5 5,:.5 | 1:.5 5,:.5 1:.5 3:.5 5:1 0:1 | 4:1 0:.5 2:.5 4:1 0:.5 2:.5 | 4:.5 2:.5 7,:.5 2:.5 5,:1 0:1
      | 1:.5 0:.5 1:1.5 3:.5 2:.5 1:.5 | 1:.5 7,:.5 7,:1.5 2:.5 4:.5 7,:.5 | 2:.5 1:.5 1:1.5 3:.5 2:.5 1:.5 | 1:.5 7,:.5 7,:1.5 2:.5 4:.5 7,:.5
      | 1:.5 1:.5 7,:.5 6,:.25 7,:.25 1:.5 1:.5 2:.5 1:.25 2:.25 | 3:.5 3:.5 4:.5 3:.25 4:.25 5:2` },
  { title: 'Brahms\u2019 Lullaby', by: 'Johannes Brahms', from: 'the song Wiegenlied, Op. 49', grade: 4, hide: [0, 0.4], key: 60, home: 'C', beats: 3, bpm: 88, strum: [0], passes: 2, pickup: '3:.5 3:.5',
    chords: ['1', '1', '1', '5', '5', '5', '5', '1', '4', '1', '5', '1', '4', '1', '5', '1'],
    tune: `5:1.5 3:.5 3:1 | 5:1 0:1 3:.5 5:.5 | 1':1 7:1.5 6:.5 | 6:1 5:1 2:.5 3:.5 | 4:1 2:1 2:.5 3:.5 | 4:1 0:1 2:.5 4:.5 | 7:.5 6:.5 5:1 7:1 | 1':1 0:1 1:.5 1:.5
      | 1':2 6:.5 4:.5 | 5:2 3:.5 1:.5 | 4:1 5:1 6:1 | 5:2 1:.5 1:.5 | 1':2 6:.5 4:.5 | 5:2 3:.5 1:.5 | 4:1 3:1 2:1 | 1:2` },
  { title: 'The Trout', by: 'Franz Schubert', from: 'the song Die Forelle', grade: 4, hide: [0, 0.4], key: 65, home: 'F', beats: 2, bpm: 80, strum: [0], passes: 2, pickup: '5,:.5',
    chords: ['1', '1', '5', '5', '5', '1', '5', '1', '4', '1', '5', '1'],
    tune: `1:.75 1:.25 3:.5 3:.5 | 1:1 5,:.5 1:.5 | 7,:.5 6,:.25 7,:.25 1:.5 4#,:.5 | 5,:1 0:.5 5,:.5 | 7,:.5 7,:.5 1:.25 7,:.25 6,:.25 7,:.25 | 1:1 5,:.5 1:.5
      | 7,:.5 7,:.5 7,:.25 4:.25 2:.25 7,:.25 | 1:1.5 1:.5 | 6,:.5 6,:.5 6,:.5 1:.5 | 1:1 5,:.5 5,:.5 | 5,:.75 5,:.25 2:.5 7,:.5 | 1:1.5` },
  { title: 'Sonata in C', by: 'Wolfgang Amadeus Mozart', from: 'Piano Sonata No. 16, first movement', grade: 5, hide: [0, 0.4], key: 60, home: 'C', beats: 4, bpm: 112, strum: [0, 2], passes: 2,
    chords: ['1', '5 1', '4 1', '5 1', '4', '1', '5', '1'],
    tune: `1:2 3:1 5:1 | 7,:1.5 1:.25 2:.25 1:1 0:1 | 6:2 5:1 1':1 | 5:1 4:.5 3:.25 4:.25 3:1 0:1
      | 6,:.5 7,:.25 1:.25 2:.25 3:.25 4:.25 5:.25 6:.25 5:.25 4:.25 3:.25 2:.25 1:.25 7,:.25 6,:.25
      | 5,:.5 6,:.25 7,:.25 1:.25 2:.25 3:.25 4:.25 5:.25 4:.25 3:.25 2:.25 1:.25 7,:.25 6,:.25 5,:.25
      | 4,:.5 5,:.25 6,:.25 7,:.25 1:.25 2:.25 3:.25 4:.25 3:.25 2:.25 1:.25 7,:.25 6,:.25 5,:.25 4,:.25
      | 3,:.5 4,:.25 5,:.25 6,:.25 7,:.25 1:.25 2:.25 3:.25 2:.25 1:.25 7,:.25 6,:.25 5,:.25 4,:.25 3,:.25` },
  { title: 'The Happy Farmer', by: 'Robert Schumann', from: 'Album for the Young', grade: 5, hide: [0, 0.4], key: 65, home: 'F', beats: 4, bpm: 112, strum: [0, 2], passes: 2, pickup: '5,:.5',
    chords: ['1', '4 1', '5 1', '5', '5', '5', '1', '4 1', '5 1', '5 1'],
    tune: `1:1.5 3:.5 5:1.5 1:.5 | 4:.5 6:.5 1':.5 6:.5 5:1.5 3:.5 | 4:.5 2:.5 5,:.5 4:.5 3:.5 1:.5 5,:.5 3:.5 | 7,:1 6,:1 5,:1 0:.5 5,:.5
      | 2:1.5 1:.5 7,:1.5 5,:.5 | 2:.5 1:.5 7,:.5 6,:.5 7,:1.5 5,:.5 | 1:1.5 3:.5 5:1.5 1:.5 | 4:.5 6:.5 1':.5 6:.5 5:1.5 3:.5 | 4:.5 2:.5 5,:.5 4:.5 3:.5 1:.5 5,:.5 3:.5 | 2:1 7,:1 1:1 0:.5` },
  { title: 'The Blue Danube', by: 'Johann Strauss II', from: 'the waltz for orchestra', grade: 5, hide: [0, 0.4], key: 60, home: 'C', beats: 3, bpm: 160, strum: [0], passes: 1, pickup: '1:1',
    chords: ['1', '1', '1', '1', '1', '5', '5', '5', '5', '5', '5', '5', '5', '1', '1', '1', '1', '1', '1', '1', '1', '2', '2', '2', '2', '2', '5', '1', '1', '1', '5', '1', '1'],
    tune: `1:1 3:1 5:1 | 5:2 5':1 | 5':2 3':1 | 3':2 1:1 | 1:1 3:1 5:1 | 5:2 5':1 | 5':2 4':1 | 4':2 7,:1 | 7,:1 2:1 6:1 | 6:2 6':1 | 6':2 4':1 | 4':2 7,:1 | 7,:1 2:1 6:1 | 6:2 6':1 | 6':2 3':1 | 3':2 1:1
      | 1:1 3:1 5:1 | 1':2 1'':1 | 1'':2 5':1 | 5':2 1:1 | 1:1 3:1 5:1 | 1':2 1'':1 | 1'':2 6':1 | 6':2 2:1 | 2:1 4:1 6:1 | 6:3 | 6:1 4#:1 5:1 | 3':3 | 3':1 1':1 3:1 | 3:2 2:1 | 6:2 5:1 | 1:1.5 1':.5 1':1 | 1':1 0:1` },
  { title: 'Toreador Song', by: 'Georges Bizet', from: 'the opera Carmen', grade: 6, hide: [0.1, 0.45], key: 65, home: 'F', beats: 4, bpm: 104, strum: [0, 2], passes: 2,
    chords: ['1', '1', '5 1', '6 5', '2', '6', '1', '1', '5 1'],
    tune: `5:1 6:.75 5:.25 3:1 3:1 | 3:.75 2:.25 3:.75 4:.25 3:1.5 0:.5 | 4:1 2:.75 5:.25 3:1.5 0:.5 | 1:1 6,:.75 2:.25 5,:1.5 0:.5 | 2:2 2:.5 6:.5 5:.5 4:.5 | 3:.5 2:.5 3:.5 4:.5 3:1.5 0:.5
      | 5:1 6:.75 5:.25 3:1 3:1 | 3:.75 2:.25 3:.75 4:.25 3:1.5 0:.5 | 4:1 2:.75 5:.25 3:1.5 0:.5` },
  { title: 'New World Symphony', by: 'Antonín Dvořák', from: 'Symphony No. 9, slow movement', grade: 6, hide: [0.1, 0.5], key: 60, home: 'C', beats: 4, bpm: 69, strum: [0, 2], passes: 1,
    chords: ['1', '5', '1', '5 1', '4', '4', '4', '4', '1', '5', '1', '5 1'],
    tune: `3:.75 5:.25 5:1 3:.75 2:.25 1:1 | 2:.75 3:.25 5:.75 3:.25 2:2 | 3:.75 5:.25 5:1 3:.75 2:.25 1:1 | 2:.5 3:.5 2:.75 1:.25 1:2
      | 6:.75 1':.25 1':1 7:.5 5:.5 6:1 | 6:.5 1':.5 7:.5 5:.5 6:2 | 6:.75 1':.25 1':1 7:.5 5:.5 6:1 | 6:.5 1':.5 7:.5 5:.5 6:2
      | 3:.75 5:.25 5:1 3:.5 2:.5 1:1 | 2:.75 3:.25 5:.75 3:.25 2:2 | 3:.75 5:.25 5:1 1':.75 2':.25 3':1 | 2':.75 1':.25 2':.5 6:.5 1':2` },
  { title: 'Minuet in G', by: 'Christian Petzold', from: 'the Notebook for Anna Magdalena Bach', grade: 7, hide: [0.2, 0.55], key: 67, home: 'G', beats: 3, bpm: 120, strum: [0], passes: 2,
    chords: ['1', '1', '4', '1', '2', '1', '5', '5', '1', '1', '4', '1', '2', '1', '5', '1'],
    tune: `5:1 1:.5 2:.5 3:.5 4:.5 | 5:1 1:1 1:1 | 6:1 4:.5 5:.5 6:.5 7:.5 | 1':1 1:1 1:1 | 4:1 5:.5 4:.5 3:.5 2:.5 | 3:1 4:.5 3:.5 2:.5 1:.5 | 7,:1 1:.5 2:.5 3:.5 1:.5 | 2:3
      | 5:1 1:.5 2:.5 3:.5 4:.5 | 5:1 1:1 1:1 | 6:1 4:.5 5:.5 6:.5 7:.5 | 1':1 1:1 1:1 | 4:1 5:.5 4:.5 3:.5 2:.5 | 3:1 4:.5 3:.5 2:.5 1:.5 | 2:1 3:.5 2:.5 1:.5 7,:.5 | 1:3` },
  { title: 'Canon in D', by: 'Johann Pachelbel', from: 'the Canon and Gigue in D', grade: 7, hide: [0.2, 0.6], key: 62, home: 'D', beats: 4, bpm: 76, strum: [0, 2], passes: 2,
    chords: ['1 5', '6 5', '4 1', '4 5', '1 5', '6 5', '4 1', '4 5', '1'],
    tune: `3':2 2':2 | 1':2 7:2 | 6:2 5:2 | 6:2 7:2 | 1':.5 7:.5 1':.5 1:.5 7,:.5 5:.5 2:.5 3:.5 | 1:.5 1':.5 7:.5 6:.5 7:.5 3:.5 5:.5 6:.5
      | 4:.5 3:.5 2:.5 4:.5 3:.5 2:.5 1:.5 7:.5 | 6:.5 5:.5 4:.5 3:.5 2:.5 4:.5 3:.5 2:.5 | 1:4` },
  { title: 'Emperor Quartet', by: 'Joseph Haydn', from: 'String Quartet, Op. 76 No. 3, slow movement', grade: 8, hide: [0.25, 0.6], key: 67, home: 'G', beats: 4, bpm: 80, strum: [0, 1, 2, 3], passes: 1,
    chords: ['1 1 1 5', '5 1 5 1', '4 1 5 1', '2 5', '5 1 5 5', '5 1 5 5', '1 5 6 6', '6 5', '1 1 4 1', '4 4 5 1', '5 5 1 2', '1 5 1 1'],
    tune: `1:1.5 2:.5 3:1 2:1 | 4:1 3:1 2:.5 7,:.5 1:1 | 6:1 5:1 4:1 3:1 | 2:1 3:.5 1:.5 5:2 | 2:1 3:1 2:.5 7,:.5 5,:1 | 4:1 3:1 2:.5 7,:.5 5,:1
      | 5:1 4:1 3:1.5 3:.5 | 4#:1.5 4#:.5 5:2 | 1':1.5 7:.5 6:1 5:1 | 6:1.5 5:.5 5:.5 4:.5 3:1 | 2:1 3:.5 4:.5 5:.5 6:.5 4:.5 2:.5 | 1:1 3:.5 2:.5 1:2` },
  { title: 'Sonata in A', by: 'Wolfgang Amadeus Mozart', from: 'Piano Sonata No. 11, first movement', grade: 8, hide: [0.2, 0.6], key: 67, home: 'G', beats: 6, bpm: 138, strum: [0, 2, 3, 5], passes: 1,
    chords: ['1', '5', '6 5', '1 1 1 1 1 5', '1', '5', '6 6 5 1 1 2', '1 1 5 1 1 1', '1 4', '4 1', '1 5', '1 1 1 1 1 5', '1', '5', '6 6 5 1 1 2', '1 1 5 1 1 1'],
    tune: `3:1.5 4:.5 3:1 5:2 5:1 | 2:1.5 3:.5 2:1 4:2 4:1 | 1:2 1:1 2:2 2:1 | 3:2 5:.5 4:.5 3:2 2:1 | 3:1.5 4:.5 3:1 5:2 5:1 | 2:1.5 3:.5 2:1 4:2 4:1 | 1:2 2:1 3:2 4:1 | 3:2 2:1 1:2 0:1
      | 5:1.5 6:.5 5:1 6:2 6:1 | 1':1.5 7:.5 6:1 6:1 5:1 5:1 | 5:1 3:1 1:1 5:1 4:1 2:1 | 5:1 3:1 1:1 3:2 2:1 | 3:1.5 4:.5 3:1 5:2 5:1 | 2:1.5 3:.5 2:1 4:2 4:1 | 1:2 2:1 3:2 4:1 | 3:2 2:1 1:2 0:1` },
];
