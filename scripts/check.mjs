// Checks every page: files it loads exist, no outside scripts or styles, no emoji, a title and description, valid book links.
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const fail = [];
for (const p of ['index.html', 'thanks.html', '404.html']) {
  const s = readFileSync(new URL(p, root), 'utf8');
  if (!/<title>[^<]{10,}<\/title>/.test(s)) fail.push(`${p}: no title`);
  if (!/name="description" content="[^"]{40,}"/.test(s)) fail.push(`${p}: description too short`);
  for (const [, ref] of s.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) if (ref !== '/' && !existsSync(new URL('.' + ref, root))) fail.push(`${p}: missing ${ref}`);
  if (/<script[^>]+src="https?:|<link[^>]+rel="(stylesheet|preload|icon)"[^>]+href="https?:/.test(s)) fail.push(`${p}: loads something from another site`);
  if (/\p{Extended_Pictographic}/u.test(s)) fail.push(`${p}: emoji`);
}
const idx = readFileSync(new URL('index.html', root), 'utf8');
const { books } = JSON.parse(readFileSync(new URL('books.json', root), 'utf8'));
for (const b of books) if (!idx.includes(`ebooks/${b.id}.html.images`)) fail.push(`book ${b.id} not on the page`);
if (new Set(books.map(b => b.id)).size !== books.length) fail.push('a book is listed twice');
if (!/data-netlify="true"/.test(idx)) fail.push('suggestion form is not a Netlify form');
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
console.log(`checked 3 pages and ${books.length} books: all good`);
