const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg'
};
const files = new Set([
  'index.html', 'contacts.html', 'games.html', 'schedule.html', 'css/style.css',
  'registration.js', 'schedule.js', 'images/meeple.svg', 'images/photo_2026-05-12_20-10-39.jpg'
]);

http.createServer(async (request, response) => {
  const route = request.url.split('?')[0];
  const file = route === '/' ? 'index.html' : route.slice(1);
  if (request.method !== 'GET' || !files.has(file)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = await fs.readFile(path.join(__dirname, file));
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] });
    response.end(content);
  } catch {
    response.writeHead(500).end();
  }
}).listen(3000, '127.0.0.1', () => console.log('Гильдия: http://127.0.0.1:3000'));
