// Packs public/ into dist/white-sands-music-range.html, one file that opens anywhere.
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, 'public', f), 'utf8');
const css = read('style.css').replace(/url\(fonts\/([\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'public/fonts', f)).toString('base64')})`);
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${read(f)}</script>`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/white-sands-music-range.html'), html);
console.log('Wrote dist/white-sands-music-range.html');
