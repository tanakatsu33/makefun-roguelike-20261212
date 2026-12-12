import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.env.GAME_ROOT ?? fileURLToPath(new URL('./game', import.meta.url)));
const port = Number(process.env.PORT ?? 8080);
const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
createServer((request, response) => {
  try {
    const name = decodeURIComponent(new URL(request.url ?? '/', 'http://local').pathname);
    const path = resolve(root, '.' + (name.endsWith('/') ? name + 'index.html' : name));
    if (!path.startsWith(root + sep) || !statSync(path).isFile()) throw new Error('Missing file');
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(readFileSync(path));
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Wickward: http://localhost:${port}`));
