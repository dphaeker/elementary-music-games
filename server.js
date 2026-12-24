// Zero-dependency classroom server: node server.js
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const createBackend = require('./public/backend.js');

const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };

const platform = {
  hash(secret) {
    const salt = crypto.randomBytes(16);
    return `${salt.toString('hex')}:${crypto.scryptSync(secret, salt, 32).toString('hex')}`;
  },
  verify(secret, stored) {
    const [salt, key] = stored.split(':').map(part => Buffer.from(part, 'hex'));
    return crypto.timingSafeEqual(crypto.scryptSync(secret, salt, 32), key);
  },
  token: () => crypto.randomBytes(24).toString('hex'),
  digest: token => crypto.createHash('sha256').update(token).digest('hex'),
  random: n => crypto.randomInt(n),
};

function openStore(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const state = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const save = () => { // write then rename, so a crash never leaves half a file
    fs.writeFileSync(file + '.tmp', JSON.stringify(state), { mode: 0o600 });
    fs.renameSync(file + '.tmp', file);
  };
  return createBackend({ state, save, platform });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 20000) { reject(Object.assign(new Error('Too much data.'), { status: 413 })); req.pause(); } else chunks.push(chunk);
    });
    req.on('error', reject);
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('Bad request.'), { status: 400 })); }
    });
  });
}

function createServer(backend) {
  return http.createServer(async (req, res) => {
    const send = (status, type, body) => {
      res.writeHead(status, {
        'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-cache',
        'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
        ...(status === 413 ? { Connection: 'close' } : {}),
      });
      res.end(body);
    };
    const json = (status, data) => send(status, 'application/json', JSON.stringify(data));
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (pathname === '/api/ping') return json(200, { app: 'white-sands-music-range' });
      if (pathname.startsWith('/api/')) {
        if (req.method !== 'POST') return json(405, { error: 'Use POST.' });
        const token = (req.headers.authorization || '').replace(/^Bearer /, '');
        return json(200, backend.call(pathname.slice(5), await readBody(req), token));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'text/plain', 'Not allowed');
      const file = path.join(PUBLIC, pathname === '/' ? 'index.html' : pathname);
      if (!file.startsWith(PUBLIC + path.sep) || !TYPES[path.extname(file)] || !fs.existsSync(file)) return send(404, 'text/plain', 'Not found');
      send(200, TYPES[path.extname(file)], fs.readFileSync(file));
    } catch (error) {
      if (error instanceof URIError) return json(400, { error: 'Bad request.' });
      if (!error.status) console.error(error);
      json(error.status || 500, { error: error.status ? error.message : 'Something went wrong. Try again.' });
    }
  });
}

if (require.main === module) {
  const backend = openStore(process.env.DATA_FILE || path.join(__dirname, 'data', 'classes.json'));
  const [flag, code, password] = process.argv.slice(2);
  if (flag === '--set-password') { // stop the server first, then restart it
    try { backend.setTeacherPassword(code, password); console.log(`Password changed for class ${code}.`); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  } else {
    const port = Number(process.env.PORT) || 3000;
    createServer(backend).listen(port, () => {
      console.log(`White Sands Music Range is running.\n  This computer:     http://localhost:${port}`);
      for (const list of Object.values(os.networkInterfaces()))
        for (const a of list) if (a.family === 'IPv4' && !a.internal) console.log(`  Student computers: http://${a.address}:${port}`);
    });
  }
}
module.exports = { createServer, openStore, platform };
