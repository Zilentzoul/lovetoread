// Builds index.html from books.json. Run: node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const { books } = JSON.parse(readFileSync(new URL('books.json', root), 'utf8'));
const VERSION = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version;
const URL_ = 'https://lovetoread.netlify.app';
const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AGE = { young: 'Ages 6 to 9', middle: 'Ages 9 to 12', older: 'Ages 12 and up' };
const KIND = { folk: 'Folk tales and fables', poems: 'Poems', story: 'Stories', adventure: 'Adventures' };
for (const b of books) {
  if (!Number.isInteger(b.id) || !AGE[b.age] || !KIND[b.kind] || !b.title || !b.author || !b.blurb) throw new Error(`Book ${b.title || b.id} is missing something`);
}
const svg = {
  read: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
};
const cover = b => `<div class="cover m-${h(b.motif)}" style="--c:${h(b.colour)}" aria-hidden="true"><span class="ct">${h(b.title)}</span><span class="ca">${h(b.author)}</span></div>`;
const card = b => `
      <li class="book" data-age="${b.age}" data-kind="${b.kind}" data-id="${b.id}" data-text="${h((b.title + ' ' + b.author + ' ' + b.blurb).toLowerCase())}">
        ${cover(b)}
        <div class="info">
          <h3>${h(b.title)}</h3>
          <p class="by">${h(b.author)}</p>
          <p class="tags"><span>${AGE[b.age]}</span><span>${KIND[b.kind]}</span></p>
          <p class="blurb">${h(b.blurb)}</p>
        </div>
        <div class="acts">
            <a class="btn" href="https://www.gutenberg.org/ebooks/${b.id}.html.images" rel="noopener" aria-label="Read ${h(b.title)} now">${svg.read}<span>Read now</span></a>
            <a class="btn ghost" href="https://www.gutenberg.org/ebooks/${b.id}.epub3.images" rel="noopener" aria-label="Download ${h(b.title)} for an e-reader app (EPUB)">${svg.down}<span>Download (EPUB)</span></a>
            <button class="mark" type="button" aria-pressed="false" aria-label="I have read ${h(b.title)}">${svg.tick}<span>I have read it</span></button>
        </div>
      </li>`;
const pick = books.find(b => b.pick) || books[0];
const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'LoveToRead', url: URL_ + '/', description: 'Free classic books for young readers in Ghana and everywhere: stories, Anansi folk tales, fables, poems and adventures to read online or download.', creator: { '@type': 'Person', name: 'Felix Freeman Asante', url: 'https://ffasante.netlify.app' } };
const html = `<!doctype html>
<html lang="en-GH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LoveToRead: free classic books for young readers</title>
<meta name="description" content="Free classic books for young readers: Anansi stories from the Gold Coast, Aesop's fables, poems and adventures. Read online or download, tick off what you have read, and suggest a book.">
<link rel="canonical" href="${URL_}/">
<meta property="og:type" content="website"><meta property="og:url" content="${URL_}/"><meta property="og:title" content="LoveToRead: free classic books for young readers">
<meta property="og:description" content="${books.length} free books to read online or download, from Anansi stories to Treasure Island."><meta property="og:image" content="${URL_}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14321f">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/literata-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=${VERSION}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#books">Skip to the books</a>
<header class="top">
  <div class="wrap top-in">
    <a class="logo" href="/" aria-label="LoveToRead home"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8"/><path d="M6 10c3-1.6 6.5-1.6 10 .6 3.5-2.2 7-2.2 10-.6v13c-3-1.6-6.5-1.6-10 .6-3.5-2.2-7-2.2-10-.6z"/><path d="M16 10.6v13"/></svg><span>LoveToRead</span></a>
    <nav aria-label="Sections"><a href="#books">Books</a><a href="#how">How to read</a><a href="#suggest">Suggest a book</a></nav>
  </div>
</header>
<main>
<section class="hero">
  <div class="wrap hero-in">
    <div>
      <h1>Free books for readers who are just getting started, and readers who never stop.</h1>
      <p class="lead">${books.length} classic books you can read on a phone, a tablet or a lab computer, all free from Project Gutenberg. Tick each one you finish and watch your shelf fill up.</p>
      <p class="shelf" id="progress" aria-live="polite">${svg.star}<span>You have read <b id="read-n">0</b> of ${books.length} books.</span></p>
    </div>
    <aside class="pick" aria-labelledby="pick-h">
      ${cover(pick)}
      <div>
        <p class="pick-k" id="pick-h">Start here</p>
        <h2>${h(pick.title)}</h2>
        <p>${h(pick.blurb)}</p>
        <a class="btn" href="https://www.gutenberg.org/ebooks/${pick.id}.html.images" rel="noopener">${svg.read}<span>Read the first story</span></a>
      </div>
    </aside>
  </div>
</section>

<section class="books" id="books" aria-labelledby="books-h">
  <div class="wrap">
    <h2 id="books-h">The books</h2>
    <form class="filters" role="search" onsubmit="return false">
      <label class="search">${svg.search}<span class="sr">Search the books</span><input id="q" type="search" placeholder="Search by title, writer or animal" autocomplete="off"></label>
      <fieldset><legend>Age</legend>
        <label><input type="radio" name="age" value="" checked><span>All ages</span></label>
        ${Object.entries(AGE).map(([k, v]) => `<label><input type="radio" name="age" value="${k}"><span>${v.replace('Ages ', '')}</span></label>`).join('')}
      </fieldset>
      <fieldset><legend>Kind</legend>
        <label><input type="radio" name="kind" value="" checked><span>Every kind</span></label>
        ${Object.entries(KIND).map(([k, v]) => `<label><input type="radio" name="kind" value="${k}"><span>${v}</span></label>`).join('')}
      </fieldset>
      <label class="unread"><input type="checkbox" id="unread"><span>Only books I have not read</span></label>
    </form>
    <p class="count" id="count" aria-live="polite">Showing all ${books.length} books.</p>
    <ul class="grid" id="grid">${books.map(card).join('')}
    </ul>
    <p class="none" id="none" hidden>No book matches. <button type="button" id="reset">Show every book</button></p>
  </div>
</section>

<section class="how" id="how" aria-labelledby="how-h">
  <div class="wrap how-in">
    <h2 id="how-h">How to read</h2>
    <ol>
      <li><b>Read now</b> opens the whole book in your browser. It works on any phone; turn it sideways for bigger words.</li>
      <li><b>Download (EPUB)</b> saves the book for an e-reader app such as Google Play Books or Apple Books, so you can read it with no data.</li>
      <li>Finished? Press <b>I have read it</b>. Your shelf is kept on this phone or computer only; nobody else can see it.</li>
    </ol>
    <p class="note">Every book here is out of copyright and comes from <a href="https://www.gutenberg.org" rel="noopener">Project Gutenberg</a>, a free library of more than 70,000 books. Some were written over a hundred years ago, so a few words and ideas are old-fashioned: talk about them with a teacher or a grown-up.</p>
  </div>
</section>

<section class="suggest" id="suggest" aria-labelledby="sug-h">
  <div class="wrap sug-in">
    <div>
      <h2 id="sug-h">Suggest a book</h2>
      <p>Loved a book that should be here, or want more like one you finished? Tell us. Please do not write your full name, phone number or email.</p>
    </div>
    <form name="suggest" method="POST" action="/thanks.html" data-netlify="true" netlify-honeypot="website" class="sug-form">
      <input type="hidden" name="form-name" value="suggest">
      <p class="hp"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
      <label>Book title, or the kind of book you want<input name="book" required maxlength="120"></label>
      <label>Your class (optional)<input name="class" maxlength="30" placeholder="For example Basic 5"></label>
      <label>Why? (optional)<textarea name="why" rows="3" maxlength="500"></textarea></label>
      <button class="btn" type="submit">Send my suggestion</button>
    </form>
  </div>
</section>
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <p>Made for young readers by <a href="https://ffasante.netlify.app" rel="noopener">Felix Freeman Asante</a>, Computing teacher in Accra.</p>
    <p class="small">Books from Project Gutenberg. Version ${VERSION}.</p>
  </div>
</footer>
<script src="/app.js?v=${VERSION}" defer></script>
</body>
</html>
`;
writeFileSync(new URL('index.html', root), html);
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL_}/</loc></url></urlset>\n`);
console.log(`built ${books.length} books, version ${VERSION}`);
