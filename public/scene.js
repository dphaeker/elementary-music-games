// The White Sands backdrop: gypsum dunes, the San Andres Mountains and a launch pad.
// The wind ripples on the front dune are a five-line music staff.
const ROCKET = '<path d="M0-150c22 34 27 62 27 96V60h-54V-54c0-34 5-62 27-96z" fill="#ffc929"/><path d="M0-150c22 34 27 62 27 96V60H4z" fill="#e5a800"/><path d="M-27-40H0V10h-27zM0 10h27v50H0z" fill="#14264a"/><path d="M0-150c10 15 16 29 20 43h-40c4-14 10-28 20-43z" fill="#d5331f"/><path d="M-27 18l-24 50h24zM27 18l24 50H27z" fill="#d5331f"/>';
const FLAME = '<path d="M-20 62h40L0 170z" fill="#ff8a1f"/><path d="M-10 62h20L0 120z" fill="#fff3b0"/>';

function drawScene() {
  // y of the front dune's crest line at x, so ripples and notes follow the sand
  const crest = x => 770 + 34 * Math.sin(x / 210 + 0.6) - x * 0.012;
  const ripple = i => {
    let d = '';
    for (let x = -20; x <= 1620; x += 40) d += `${d ? 'L' : 'M'}${x} ${(crest(x) + 28 + i * 15).toFixed(1)}`;
    return `<path d="${d}" fill="none" stroke="#a9b1d6" stroke-width="2.500"/>`;
  };
  let front = `M-20 ${crest(-20)}`;
  for (let x = 0; x <= 1620; x += 30) front += `L${x} ${crest(x).toFixed(1)}`;
  const note = (x, line) => {
    const y = crest(x) + 28 + line * 15;
    return `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 9} ${y - 3}v-46" stroke="#5b6799" stroke-width="3.500"/>`;
  };
  const yucca = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-92" stroke="#7f7747" stroke-width="4"/><path d="M0 4L-46-22-14-14-36-52-8-20-6-62 4-20 34-54 14-14 46-24z" fill="#2f7a4d"/><path d="M0 4l4-24 30-34-20 40 32-10z" fill="#1f5c3a"/><g fill="#fffdf7"><circle cy="-104" r="8"/><circle cx="-8" cy="-93" r="8"/><circle cx="8" cy="-93" r="8"/><circle cx="-7" cy="-80" r="7"/><circle cx="7" cy="-80" r="7"/></g></g>`;
  $('#scene').innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#125a9c"/><stop offset=".55" stop-color="#3f9bd0"/><stop offset=".8" stop-color="#bfe6ec"/></linearGradient>
  <linearGradient id="sandlight" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dfe3f5"/></linearGradient></defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  <circle cx="1330" cy="130" r="58" fill="#fff3b0"/>
  <g fill="#fff" opacity=".85"><path transform="translate(0 175)" d="M150 210c10-34 60-40 78-12 24-20 66-6 66 20 26 0 34 26 14 32H140c-24-6-16-38 10-40z"/><path d="M1000 96c8-22 40-26 52-8 18-12 44-2 44 14 18 0 22 18 8 22H990c-16-4-10-26 10-28z"/></g>
  <path d="M0 610l90-52 60 22 110-92 70 48 84-70 96 78 70-34 120 72 130-62 90 46 110-88 76 56 98-84 90 76 70-30 96 66 90-52 150 80v180H0z" fill="#8f9fd0"/>
  <path d="M0 640l130-44 110 34 150-66 120 60 170-36 140 44 170-58 160 56 140-40 130 40 180-46v120H0z" fill="#6c78b4"/>
  <path d="M260 488l70 48-30 60-50-30zM414 466l96 78-60 40zM1106 454l76 56-50 60zM1280 426l90 76-70 50z" fill="#7484bf"/>
  <path d="M0 690c200-50 340-46 520-8s330 30 520-12 380-34 560 10v220H0z" fill="#eef0fb"/>
  <path d="M520 682c180 38 330 30 520-12-110 60-260 90-420 70-60-8-90-30-100-58z" fill="#c9cfec"/>
  <g transform="translate(250 700)"><path d="M-30 0l18-70h24L30 0z" fill="#46557a"/><g id="dish"><path d="M-70-150C-60-84-14-54 56-66z" fill="#fffdf7"/><path d="M-70-150C-42-92 0-70 56-66l-30-10z" fill="#c9cfec"/><path d="M-12-98l34-50" stroke="#14264a" stroke-width="5"/><circle cx="24" cy="-151" r="8" fill="#d5331f"/></g></g>
  <g transform="translate(690 700)"><path d="M-150 30h380l-24-22h-330z" fill="#9aa4cf"/>
    <g stroke="#d5331f" stroke-width="7" fill="none"><path d="M78 10V-270M128 10V-270M78-270h50M78 10l50-56-50-56 50-56-50-56 50-36M78-200H38M78-90H40"/></g>
    <g id="rocket"><g transform="translate(0 -52)"><g id="flame">${FLAME}</g>${ROCKET}</g></g></g>
  <g transform="translate(1190 706)"><path d="M0 0v-52l34-22h120l30 22V0z" fill="#e2d9c3"/><path d="M154-74l30 22V0h-30z" fill="#b8ad92"/><path d="M22-42h110v12H22z" fill="#14264a"/></g>
  <path d="M900 730c200-64 420-60 720-12v190H860z" fill="url(#sandlight)"/>
  ${yucca(80, 790, 1)}${yucca(1500, 748, 1.1)}${yucca(1080, 750, .6)}
  <path d="${front}V920H-20z" fill="url(#sandlight)"/>
  ${[0, 1, 2, 3, 4].map(ripple).join('')}
  <g fill="#5b6799">${[[190, 3], [330, 2], [470, 2.5], [600, 1], [890, 3], [1030, 2], [1160, 3.5], [1330, 1.5]].map(([x, l]) => note(x, l)).join('')}</g>
  <g transform="translate(1290 800)"><path d="M-84 0v70M84 0v70" stroke="#6e5638" stroke-width="10"/><rect x="-125" y="-52" width="250" height="78" rx="6" fill="#14264a"/><rect x="-118" y="-45" width="236" height="64" rx="3" fill="none" stroke="#fffdf7" stroke-width="2"/><text text-anchor="middle" fill="#fffdf7" font-family="Bowlby One,Impact,sans-serif" font-size="23"><tspan x="0" y="-15">White Sands</tspan><tspan x="0" y="10" font-size="17">Missile Range</tspan></text></g>
  </svg>`;
}
function launchRocket() {
  const rocket = $('#rocket');
  rocket.classList.remove('launch');
  rocket.getBoundingClientRect(); // restart the animation
  rocket.classList.add('launch');
}
const resetRocket = () => $('#rocket').classList.remove('launch');

const LEVEL_ART = {
  defense: svg(360, 150, `<rect width="360" height="150" fill="#eef0fb"/><path d="M-10 40H280a34 34 0 0 1 0 68H-10" fill="none" stroke="#c9b98a" stroke-width="50"/><path d="M-10 40H280a34 34 0 0 1 0 68H-10" fill="none" stroke="#fffdf7" stroke-width="45"/><path d="M-10 40H280a34 34 0 0 1 0 68H-10" fill="none" stroke="#8a94b8" stroke-width="2"/><path d="M150 74L92 40" stroke="#1d74b8" stroke-width="5"/><path d="M212 74l36-26" stroke="#1d74b8" stroke-width="5"/><g fill="#14264a"><ellipse cx="80" cy="44" rx="10" ry="7" transform="rotate(-20 80 44)"/><path d="M87 8h3v36h-3z"/><ellipse cx="250" cy="48" rx="10" ry="7" transform="rotate(-20 250 48)"/><path d="M257 12h3v36h-3z"/></g><circle cx="80" cy="44" r="17" fill="none" stroke="#1d74b8" stroke-width="4"/><circle cx="250" cy="48" r="17" fill="none" stroke="#1d74b8" stroke-width="4"/><g stroke="#14264a" stroke-width="3.500"><rect x="130" y="58" width="42" height="34" rx="8" fill="#1d74b8"/><rect x="192" y="58" width="42" height="34" rx="8" fill="#1d74b8"/></g><g fill="#fff" font-family="Bowlby One,Impact,sans-serif" font-size="20" text-anchor="middle"><text x="151" y="82">1</text><text x="213" y="82">2</text></g>`),
  jam: svg(360, 150, `<rect width="360" height="150" fill="#3f9bd0"/><path d="M0 48l70-26 60 20 80-28 70 30 80-20v40H0z" fill="#6c78b4"/><path d="M0 46h360v104H0z" fill="#fffdf7"/><path d="M168 46h12v104H70z" fill="#d3e6f4"/><path d="M180 46h12l98 104H180z" fill="#f8d9d3"/><g stroke="#14264a" stroke-width="3.500"><path d="M168 46L70 150M180 46v104M192 46l98 104" fill="none"/><rect x="128" y="78" width="48" height="24" rx="7" fill="#1d74b8"/><rect x="183" y="54" width="28" height="14" rx="4" fill="#d5331f"/><rect x="88" y="118" width="184" height="16" fill="#ffc929"/><rect x="190" y="106" width="70" height="36" rx="10" fill="#d5331f"/></g><g fill="#fff" font-family="Bowlby One,Impact,sans-serif" text-anchor="middle"><text x="152" y="97" font-size="20">1</text><text x="225" y="134" font-size="29">5</text></g>`),
  launcher: svg(360, 150, `<rect width="360" height="150" fill="#3f9bd0"/><path d="M0 92l60-34 50 24 70-40 80 44 50-26 50 28v40H0z" fill="#6c78b4"/><path d="M0 108q90-16 180 0t180 0v42H0z" fill="#fffdf7"/><path d="M0 16Q180 52 360 16V104Q180 76 0 104z" fill="#fffdf7" opacity=".85"/><g fill="none" stroke="#3d4c78" stroke-width="2">${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${30 + i * 15}Q180 ${57 + i * 4.500} 360 ${30 + i * 15}"/>`).join('')}</g><g fill="#14264a"><ellipse cx="60" cy="70" rx="9" ry="6.500" transform="rotate(-20 60 70)"/><path d="M66 36h3v34h-3z"/></g><g fill="#14264a"><ellipse cx="130" cy="62" rx="9" ry="6.500" transform="rotate(-20 130 62)"/><path d="M136 28h3v34h-3z"/></g><g fill="#d5331f"><ellipse cx="262" cy="66" rx="9" ry="6.500" transform="rotate(-20 262 66)"/><path d="M268 32h3v34h-3z"/></g><g fill="#14264a"><ellipse cx="322" cy="56" rx="9" ry="6.500" transform="rotate(-20 322 56)"/><path d="M328 22h3v34h-3z"/></g><g stroke="#14264a" stroke-width="3.500"><circle cx="262" cy="62" r="24" fill="none" stroke="#d5331f"/><path d="M262 28v16M262 80v16M228 62h16M280 62h16" stroke="#d5331f"/><path d="M150 158l46-46-10-16 38 38-16-10-42 46z" fill="#ffc929"/></g>`),
  rhythm: svg(360, 150, `<rect width="360" height="150" fill="#ffc929"/><path d="M0 112q90-26 180 0t180 0v38H0z" fill="#fffdf7"/><g fill="#14264a"><ellipse cx="70" cy="92" rx="17" ry="12" transform="rotate(-20 70 92)"/><path d="M82 28h5v62h-5z"/><ellipse cx="160" cy="92" rx="17" ry="12" transform="rotate(-20 160 92)"/><ellipse cx="230" cy="92" rx="17" ry="12" transform="rotate(-20 230 92)"/><path d="M172 28h5v62h-5zM242 28h5v62h-5zM172 28h75v13h-75z"/></g><g transform="translate(310 88) scale(.36)">${ROCKET}</g>`),
  notes: svg(360, 150, `<rect width="360" height="150" fill="#1d74b8"/><g fill="none" stroke="#a8dced" stroke-width="2.500"><circle cx="180" cy="150" r="50"/><circle cx="180" cy="150" r="90"/><circle cx="180" cy="150" r="130"/><circle cx="180" cy="150" r="170"/></g><path d="M180 150L300 20l30 44z" fill="#a8dced" opacity=".6"/><g fill="#fffdf7"><ellipse cx="110" cy="92" rx="17" ry="12" transform="rotate(-20 110 92)"/><path d="M122 28h5v62h-5z"/><ellipse cx="262" cy="72" rx="17" ry="12" transform="rotate(-20 262 72)"/><path d="M274 8h5v62h-5z"/></g>`),
  echo: svg(360, 150, `<rect width="360" height="150" fill="#ffd98a"/><path d="M0 150V60l40-26 50 10 24 60-10 46zM360 150V50l-44-20-46 16-20 58 12 46z" fill="#d5331f"/><path d="M0 150V96l70 8 30 46zM360 150V92l-66 10-34 48z" fill="#a8261a"/><g fill="none" stroke="#14264a" stroke-width="5" stroke-linecap="round"><path d="M206 62q14 18 0 36M224 50q24 30 0 60M154 62q-14 18 0 36M136 50q-24 30 0 60"/></g><g fill="#14264a"><ellipse cx="176" cy="100" rx="13" ry="9" transform="rotate(-20 176 100)"/><path d="M185 46h5v54h-5z"/></g>`),
  ears: svg(360, 150, `<rect width="360" height="150" fill="#a8dced"/><path d="M0 118q90-26 180 0t180 0v32H0z" fill="#fffdf7"/><path d="M30 104C90 96 110 30 170 34s70 62 160 14" fill="none" stroke="#fffdf7" stroke-width="8" stroke-dasharray="2 16" stroke-linecap="round"/><g transform="translate(330 46) rotate(64) scale(.3)">${FLAME}${ROCKET}</g><g fill="#14264a"><circle cx="72" cy="92" r="9"/><circle cx="124" cy="52" r="9"/><circle cx="176" cy="34" r="9"/><circle cx="230" cy="70" r="9"/></g>`),
  signals: svg(360, 150, `<rect width="360" height="150" fill="#14264a"/><path d="M0 122q90-22 180 0t180 0v28H0z" fill="#fffdf7"/><g stroke="#fffdf7" stroke-width="5"><path d="M70 130V22M180 122V22M290 130V22"/></g><path d="M72 24h70v52H72z" fill="#ffc929"/><path d="M182 24h70v52h-70z" fill="#d5331f"/><path d="M292 24h60v52h-60z" fill="#a8dced"/><g transform="translate(95 60) scale(.07 -.07)" fill="#14264a"><path d="${GLYPHS.f}"/></g><g transform="translate(208 50) scale(.065 -.065)" fill="#fffdf7"><path d="${GLYPHS.sharp}"/></g><g transform="translate(300 60) scale(.07 -.07)" fill="#14264a"><path d="${GLYPHS.fermata}"/></g>`),
  beats: svg(360, 150, `<rect width="360" height="150" fill="#d5331f"/><path d="M0 118q90-26 180 0t180 0v32H0z" fill="#fffdf7"/><g stroke="#14264a" stroke-width="4"><circle cx="70" cy="66" r="34" fill="#ffc929"/><circle cx="146" cy="78" r="19" fill="#fffdf7"/><circle cx="198" cy="78" r="19" fill="#fffdf7"/><circle cx="276" cy="66" r="34" fill="#ffc929"/><circle cx="346" cy="78" r="19" fill="#fffdf7"/></g>`),
  instruments: svg(360, 150, `<rect width="360" height="150" fill="#a8dced"/><path d="M0 150V62Q180-40 360 62v88z" fill="#8f9fd0"/><path d="M30 150V74Q180-14 330 74v76z" fill="#46557a"/><path d="M0 130h360v20H0z" fill="#fffdf7"/><g transform="translate(34 40)">${InstrumentsGame.LIST.violin[1]}</g><g transform="translate(126 40)">${InstrumentsGame.LIST.trumpet[1]}</g><g transform="translate(226 38)">${InstrumentsGame.LIST.drum[1]}</g>`),
  form: svg(360, 150, `<rect width="360" height="150" fill="#1d74b8"/><path d="M0 122q90-26 180 0t180 0v28H0z" fill="#fffdf7"/><g stroke="#14264a" stroke-width="4" font-family="Bowlby One,Impact,sans-serif" font-size="38" text-anchor="middle"><rect x="40" y="34" width="76" height="76" rx="6" fill="#ffc929"/><circle cx="180" cy="72" r="40" fill="#fffdf7"/><rect x="244" y="34" width="76" height="76" rx="6" fill="#ffc929"/><g fill="#14264a" stroke="none"><text x="78" y="86">A</text><text x="180" y="86">B</text><text x="282" y="86">A</text></g></g>`),
  compose: svg(360, 150, `<rect width="360" height="150" fill="#ffc929"/><path d="M0 128q90-20 180 0t180 0v22H0z" fill="#fffdf7"/>${[2, 1, 3, 4, 3, 1, 0].map((r, i) => [0, 1, 2, 3, 4].map(k => `<rect x="${36 + i * 33}" y="${12 + k * 22}" width="29" height="18" rx="4" fill="${k === 4 - r ? ['#d5331f', '#b45309', '#17734a', '#1d74b8', '#5b45a8'][r] : '#fff3c4'}"/>`).join('')).join('')}<g transform="translate(314 86) scale(.5)">${ROCKET}</g>`),
};
