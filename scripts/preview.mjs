// Локальный просмотр статических страниц с адресами из карты сайта.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const routes = new Map(['index', 'services', 'projects', 'about', 'contacts'].map(name =>
  [name === 'index' ? '/' : '/' + name, name + '.html']
));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'
};
const resources = /^\/(?:robots\.txt|sitemap\.xml|assets\/(?:fonts\/\w+\.woff2|[\w-]+\.(?:css|js|svg))|images\/(?:photo\.jpg|og-preview\.jpg|call-us-banner\.webp|homelander-advantages\.webp)|files\/resume\.pdf)$/;

createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const slug = path.replace(/\.html$/, '').replace(/^\/index$/, '/');
  const page = routes.get(slug);
  if (page && path !== slug) {
    res.writeHead(302, { Location: slug }).end();
    return;
  }
  const file = page || (resources.test(path) ? path.slice(1) : '404.html');
  try {
    let data = await readFile(new URL(file, root));
    if (file.endsWith('.html')) {
      // Файловые ссылки остаются рабочими и при открытии HTML с диска.
      data = data.toString().replace(/href="(index|services|projects|about|contacts)\.html/g,
        (_, name) => 'href="/' + (name === 'index' ? '' : name))
        .replace(/(href|src)="(assets|images|files)\//g, '$1="/$2/');
    }
    res.writeHead(file === '404.html' ? 404 : 200, {
      'Content-Type': types[extname(file)], 'Cache-Control': 'no-store'
    }).end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4753, '127.0.0.1', () => console.log('http://127.0.0.1:4753/'));
