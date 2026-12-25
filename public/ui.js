// Small DOM helpers shared by every screen.
const $ = selector => document.querySelector(selector);

// h('button', {class:'go', onclick}, 'Text') - text is always inserted as text, never as HTML.
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'html') el.innerHTML = value; // drawings from this code only, never user text
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  return el;
}
const svg = (width, height, body, label) =>
  `<svg viewBox="0 0 ${width} ${height}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

let screenCleanup = null;
// Swap the main screen. cleanup() runs when the player leaves it.
function show(content, cleanup = null) {
  if (screenCleanup) screenCleanup();
  screenCleanup = cleanup;
  $('#app').replaceChildren(content);
  window.scrollTo(0, 0);
}

let sayTimer;
function say(message) {
  const box = $('#say');
  box.textContent = message;
  box.classList.remove('hidden');
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => box.classList.add('hidden'), 3500);
}

// In-page dialog. fields: [{id,label,...input attributes}]; onSave(values) may throw to show an error.
function ask({ title, text, fields = [], action, danger, onSave }) {
  const error = h('p', { class: 'error', role: 'alert' });
  const inputs = fields.map(({ label, ...attrs }) => [attrs.id, label, h('input', { autocomplete: 'off', ...attrs })]);
  const submit = h('button', { class: danger ? 'danger' : 'go' }, action);
  const box = h('dialog', { onclose: () => box.remove() },
    h('form', {
      onsubmit: async event => {
        event.preventDefault();
        submit.disabled = true;
        try { await onSave(Object.fromEntries(inputs.map(([id, , el]) => [id, el.value]))); box.close(); }
        catch (e) { error.textContent = e.message; }
        submit.disabled = false;
      },
    }, h('h2', {}, title), text && h('p', {}, text), inputs.map(([, label, el]) => h('label', {}, label, el)), error,
    h('div', { class: 'row' }, submit, h('button', { type: 'button', onclick: () => box.close() }, 'Cancel'))));
  document.body.append(box);
  box.showModal();
}

const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = list => list[Math.floor(Math.random() * list.length)];

const starCount = points => points >= 950 ? 3 : points >= 800 ? 2 : points >= 600 ? 1 : 0;
const STAR = 'M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.900l-6.400 3.500 1.400-7.100-5.300-5 7.200-.9z';
function stars(points) {
  const n = starCount(points || 0);
  return h('span', { class: 'stars', role: 'img', 'aria-label': `${n} of 3 stars`,
    html: [0, 1, 2].map(i => svg(24, 24, `<path d="${STAR}" fill="${i < n ? '#ffc929' : '#fff'}" stroke="#14264a" stroke-width="1.600"/>`)).join('') });
}

const AVATAR_ART = {
  rocket: '<path d="M32 6c9 8 11 19 9 34H23C21 25 23 14 32 6z" fill="#fff"/><path d="M23 30l-9 13 9-2zM41 30l9 13-9-2z" fill="#d5331f"/><circle cx="32" cy="24" r="5" fill="#1d74b8"/><path d="M27 42h10l-5 15z" fill="#ffc929"/>',
  roadrunner: '<path d="M8 22l22 12-4 8z" fill="#6b4a33"/><ellipse cx="32" cy="36" rx="13" ry="8" fill="#8f6a4b"/><path d="M38 33l5-15 7 2-5 17z" fill="#8f6a4b"/><path d="M42 18l-7-8 13 3 5 6z" fill="#3b2a20"/><path d="M50 18l11 3-11 3z" fill="#14264a"/><circle cx="48" cy="19" r="2" fill="#fff"/><path d="M29 43l-4 14h6M36 43l5 14h6" fill="none" stroke="#14264a" stroke-width="3"/>',
  lizard: '<path d="M10 50c12 6 14-8 22-16 6-6 8-14 16-20 6-1 9 5 6 9-8 2-8 10-13 17-8 10-16 20-31 10z" fill="#fffdf7"/><path d="M30 36l-10-5M36 42l5 9M40 26l-9-7M47 31l9 5" stroke="#fffdf7" stroke-width="4" stroke-linecap="round"/><circle cx="49" cy="18" r="2" fill="#14264a"/>',
  yucca: '<path d="M32 58V20" stroke="#8a7a4d" stroke-width="3"/><path d="M32 58L10 38l18 10L16 28l15 18L32 26l3 20 13-18-10 20 17-10z" fill="#2f7a4d"/><g fill="#fffdf7"><circle cx="32" cy="9" r="5"/><circle cx="27" cy="16" r="5"/><circle cx="37" cy="16" r="5"/><circle cx="32" cy="22" r="5"/></g>',
  radar: '<path d="M12 18c2 20 14 28 32 26z" fill="#fffdf7"/><path d="M28 31L44 14" stroke="#d5331f" stroke-width="3"/><circle cx="45" cy="13" r="4" fill="#d5331f"/><path d="M30 42l-8 16h22l-7-16z" fill="#14264a"/>',
  moon: '<circle cx="32" cy="32" r="23" fill="#fffdf7"/><g fill="#c7cce4"><circle cx="24" cy="24" r="6"/><circle cx="41" cy="36" r="8"/><circle cx="25" cy="43" r="4"/></g>',
  oryx: '<path d="M27 26L20 3M37 26l7-23" stroke="#14264a" stroke-width="4" stroke-linecap="round"/><path d="M20 24l12-4 12 4-4 26c-3 8-13 8-16 0z" fill="#fffdf7"/><path d="M28 24h8l-2 18h-4zM22 32l6 2-3 8zM42 32l-6 2 3 8z" fill="#3b2a20"/><path d="M20 25L9 22l9 9zM44 25l11-3-9 9z" fill="#b59a80"/><ellipse cx="32" cy="53" rx="5" ry="3" fill="#3b2a20"/>',
  star: `<path transform="translate(5 5) scale(2.250)" d="${STAR}" fill="#ffc929"/>`,
};
const AVATAR_BG = { rocket: '#1d74b8', roadrunner: '#ffd98a', lizard: '#d5331f', yucca: '#a8dced', radar: '#1d74b8', moon: '#14264a', oryx: '#e08a4f', star: '#14264a' };
const face = id => h('span', { class: 'face', html: svg(64, 64, `<rect width="64" height="64" rx="14" fill="${AVATAR_BG[id] || '#1d74b8'}"/>${AVATAR_ART[id] || AVATAR_ART.rocket}`) });
function avatarPicker(selected, onPick) {
  const box = h('div', { class: 'avatars', role: 'group', 'aria-label': 'Pick a badge' });
  for (const id of Object.keys(AVATAR_ART)) {
    const f = face(id); f.style.margin = 'auto'; f.style.display = 'block';
    const b = h('button', { type: 'button', 'aria-label': id, 'aria-pressed': String(id === selected), onclick: () => {
      box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      onPick(id);
    } }, f);
    box.append(b);
  }
  return box;
}

// A question written by hand: the first choice is the right answer, and choices are shuffled when shown.
// extra: { figure, wide, tool, autoplay, tune }.
const fact = (skill, prompt, choices, explain, extra = {}) => ({ skill, prompt, choices, explain, ...extra });
function factQuestion(item) {
  const order = shuffle(item.choices.map((_, i) => i)), of = c => typeof c === 'string' ? { text: c } : c;
  return { ...item, choices: order.map(i => of(item.choices[i])), answer: order.indexOf(0) };
}
