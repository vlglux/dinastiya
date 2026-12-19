// Обновить общие фрагменты статических страниц после правок главной.
import { readFileSync, writeFileSync } from 'node:fs';

const path = slug => new URL('../' + slug + '.html', import.meta.url);
const read = slug => readFileSync(path(slug), 'utf8').replaceAll('\r\n', '\n');
const home = read('index');
const header = /<header>[\s\S]*?<\/header>/;
const footer = /<footer class="site-footer">[\s\S]*?<\/footer>/;
const consult = /<section class="consult section band"[\s\S]*?<\/section>/;
const banner = home.match(consult)[0].replace(/        <div class="postscript">[\s\S]*?<\/div>\n/, '');

for (const slug of ['services', 'projects', 'about', 'contacts', '404']) {
  const original = read(slug);
  const nav = home.match(header)[0].replace('href="#top"', 'href="index.html"')
    .replace(' aria-current="page"', '')
    .replace('href="' + slug + '.html"', '$& aria-current="page"');
  const updated = original.replace(header, nav).replace(footer, home.match(footer)[0]).replace(consult, banner);
  if (updated !== original) writeFileSync(path(slug), updated);
}
