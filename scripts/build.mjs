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
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  read: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
};
const SK = JSON.parse(readFileSync(new URL('sketches.json', root), 'utf8')), QZ = JSON.parse(readFileSync(new URL('quiz.json', root), 'utf8'));
for (const b of books) if (!SK[b.id] || !QZ[b.id] || !b.short || !b.mood) throw new Error(`${b.title} needs a drawing, a quiz, a short name and a mood`);
const HEIGHT = [166, 150, 164, 170, 162, 150, 160, 168, 154, 162, 146, 172, 164, 166, 170];
const cover = b => `<span class="cover c-${b.id}" aria-hidden="true"><b class="ct">${h(b.title)}</b><svg class="sk" viewBox="-4 -2 128 124"><use href="#s${b.id}"/></svg><span class="ca">${h(b.author)}</span></span>`;
const link = b => `https://www.gutenberg.org/ebooks/${b.id}.html.images`;
const spine = b => `<li><a class="spine c-${b.id}" href="${link(b)}" data-open="${b.id}" aria-label="${h(b.title)}"><span>${h(b.short)}</span></a></li>`;
const card = b => `
      <li class="book" data-age="${b.age}" data-kind="${b.kind}" data-id="${b.id}" data-text="${h((b.title + ' ' + b.author + ' ' + b.blurb).toLowerCase())}"><a href="${link(b)}" data-open="${b.id}">${cover(b)}<span class="sr">${h(b.title)}</span><span class="by">${AGE[b.age]}</span><span class="got" hidden></span></a></li>`;
writeFileSync(new URL('books.css', root), '/* Made by scripts/build.mjs from books.json: each book\'s colour. The site\'s safety rule allows no colours written inside the page. */\n' + books.map((b, i) => `.c-${b.id}{background-color:${b.colour}}.spine.c-${b.id}{height:${HEIGHT[i % HEIGHT.length]}px}`).join('\n') + '\n');
const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'LoveToRead', url: URL_ + '/', description: 'Free classic books for young readers in Ghana and everywhere: stories, Anansi folk tales, fables, poems and adventures to read online or download.', creator: { '@type': 'Person', name: 'Felix Freeman Asante', url: 'https://ffasante.netlify.app' } };
const html = `<!doctype html>
<html lang="en-GH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LoveToRead: free classic books for young readers</title>
<meta name="description" content="Free classic books for young readers: Anansi stories from the Gold Coast, Aesop's fables, poems and adventures. Read online or download, take a quiz on each book, and fill your own shelf.">
<link rel="canonical" href="${URL_}/">
<meta property="og:type" content="website"><meta property="og:url" content="${URL_}/"><meta property="og:title" content="LoveToRead: free classic books for young readers">
<meta property="og:description" content="${books.length} free books to read online or download, from Anansi stories to Treasure Island."><meta property="og:image" content="${URL_}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14321f">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/literata-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=${VERSION}"><link rel="stylesheet" href="/books.css?v=${VERSION}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#books">Skip to the books</a>
<header class="top">
  <div class="wrap top-in">
    <a class="logo" href="/" aria-label="LoveToRead home"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8"/><path d="M6 10c3-1.6 6.5-1.6 10 .6 3.5-2.2 7-2.2 10-.6v13c-3-1.6-6.5-1.6-10 .6-3.5-2.2-7-2.2-10-.6z"/><path d="M16 10.6v13"/></svg><span>LoveToRead</span></a>
    <nav aria-label="Sections"><a href="#books">Books</a><a href="#play">Play</a><a href="#suggest">Suggest</a></nav>
  </div>
</header>
<svg class="defs" aria-hidden="true"><defs>${books.map(b => `<g id="s${b.id}">${SK[b.id].map(d => `<path d="${d}"/>`).join('')}</g>`).join('')}</defs></svg>
<main>
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap">
    <h1 id="hero-h">Pick a book. It’s free.</h1>
    <p class="lead">${books.length} classic stories to read on a phone, a tablet or a lab computer. Tap one to open it.</p>
    <ul class="shelf">${books.map(spine).join('')}<li class="today"><a href="${link(books[0])}" data-open="${books[0].id}" id="today">${cover(books[0])}<span class="tw"><span>Today’s book</span><b>${h(books[0].title)}</b></span></a></li></ul>
    <p class="mine" id="mine" aria-live="polite">Finish a book and it gets a gold ribbon. Your shelf stays on this device.</p>
  </div>
</section>

<section class="books" id="books" aria-labelledby="books-h">
  <div class="wrap">
    <h2 id="books-h">All the books</h2>
    <form class="filters" role="search">
      <label class="search">${svg.search}<span class="sr">Search the books</span><input id="q" type="search" placeholder="Title, writer or animal" autocomplete="off"></label>
      <fieldset><legend>Age</legend>
        <label><input type="radio" name="age" value="" checked><span>All</span></label>
        ${Object.entries(AGE).map(([k, v]) => `<label><input type="radio" name="age" value="${k}"><span>${v.replace('Ages ', '')}</span></label>`).join('')}
      </fieldset>
      <fieldset><legend>Kind</legend>
        <label><input type="radio" name="kind" value="" checked><span>All</span></label>
        ${Object.entries(KIND).map(([k, v]) => `<label><input type="radio" name="kind" value="${k}"><span>${v}</span></label>`).join('')}
      </fieldset>
      <label class="unread"><input type="checkbox" id="unread"><span>Only books I have not read</span></label>
    </form>
    <p class="count" id="count" aria-live="polite">All ${books.length} books</p>
    <ul class="grid" id="grid">${books.map(card).join('')}
    </ul>
    <p class="none" id="none" hidden>No book matches. <button type="button" id="reset">Show every book</button></p>
  </div>
</section>

<section class="play" id="play" aria-labelledby="play-h">
  <div class="wrap">
    <h2 id="play-h">Play</h2>
    <p>For before you read, and after.</p>
    <div class="games">
      <a class="game" href="#next"><svg viewBox="-4 -2 128 124" aria-hidden="true"><use href="#s55"/></svg><b>Which book next?</b><span>Three quick questions, then three books for you.</span></a>
      <a class="game" href="#guess"><svg viewBox="-4 -2 128 124" aria-hidden="true"><use href="#s1874"/></svg><b>Guess the book</b><span>A picture draws itself. Name the story before it is finished.</span></a>
      <a class="game" href="#quizzes"><svg viewBox="-4 -2 128 124" aria-hidden="true"><use href="#s120"/></svg><b>Book quizzes</b><span>Read it already? Show what you remember and win stars.</span></a>
    </div>
  </div>
</section>

<section class="how" id="how" aria-labelledby="how-h">
  <div class="wrap how-in">
    <h2 id="how-h">How to read</h2>
    <ol>
      <li><b>Read now</b> opens the whole book. Turn the phone sideways for bigger words.</li>
      <li><b>Save it</b> keeps the book on your phone, for an app such as Google Play Books or Apple Books. Then you can read with no data.</li>
      <li>Finished? Press <b>I have read it</b>, then take the quiz. Your shelf and stars stay on this phone or computer. Nobody else can see them.</li>
      <li>Teachers: open a book’s quiz and press <b>Copy the link</b> to send it to a class.</li>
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
<dialog id="sheet" aria-labelledby="sheet-h"><button type="button" class="x" id="x" aria-label="Close">${svg.x}</button><div id="body"></div></dialog>
<script src="/data.js?v=${VERSION}" defer></script>
<script src="/keyboard.js?v=${VERSION}" defer></script>
<script src="/app.js?v=${VERSION}" defer></script>
</body>
</html>
`;
writeFileSync(new URL('index.html', root), html);
writeFileSync(new URL('data.js', root), '// Made by scripts/build.mjs from books.json\nwindow.LTR=' + JSON.stringify({ v: VERSION, books: books.map(b => ({ id: b.id, title: b.title, author: b.author, age: b.age, ages: AGE[b.age], kind: KIND[b.kind], blurb: b.blurb, mood: b.mood, bits: b.bits })) }) + ';\n');
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL_}/</loc></url></urlset>\n`);
writeFileSync(new URL('version.json', root), JSON.stringify({ app: 'LoveToRead', version: VERSION, title: 'A shelf of books, a drawing and a quiz for each' }) + '\n');
console.log(`built ${books.length} books, version ${VERSION}`);
