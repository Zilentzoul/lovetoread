// LoveToRead: the shelf, the book that opens, the games and the quizzes. What a reader has done stays on their own device.
(() => {
  'use strict';
  const { books, v } = window.LTR, by = id => books.find(b => b.id === +id);
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };   // storage blocked: this visit only
  const keep = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch { /* same */ } };
  const read = new Set(load('ltr-read-v1', []).map(String)), stars = load('ltr-stars-v1', {});
  const mix = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const I = { read: S('<path d="M2 5.500C4.500 4 8 4 12 6c4-2 7.500-2 10-.5V19c-2.500-1.500-6-1.500-10 .5-4-2-7.500-2-10-.5z"/><path d="M12 6v13.500"/>'), down: S('<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>'), tick: S('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), link: S('<path d="M10 14a4 4 0 0 0 5.700 0l2.800-2.800a4 4 0 0 0-5.700-5.700L11.500 6.800M14 10a4 4 0 0 0-5.700 0l-2.800 2.800a4 4 0 0 0 5.700 5.700l1.300-1.300"/>'), next: S('<path d="M5 12h14m-6-6 6 6-6 6"/>'), quiz: S('<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.700 2.700 0 1 1 3.900 2.400c-.8.400-1.200 1-1.200 1.800M12 17v.01"/>') };
  const star = on => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/></svg>`;
  const row = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`;
  const url = b => `https://www.gutenberg.org/ebooks/${b.id}.html.images`, cover = b => `<span class="cover c-${b.id}" aria-hidden="true"><b class="ct">${h(b.title)}</b>${art(b.id)}<span class="ca">${h(b.author)}</span></span>`;

  // a drawing that draws itself: every line takes its turn, then it rests
  const art = (id, cls = '') => `<svg class="sk ${cls}" viewBox="-4 -2 128 124" aria-hidden="true">${$(`#s${id}`).innerHTML.replace(/<path /g, '<path pathLength="1" ')}</svg>`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function draw(svg, secs) {
    if (!svg || calm.matches || !svg.animate) return;
    const P = $$('path', svg), len = P.map(p => Math.max(8, p.getTotalLength())), all = len.reduce((a, b) => a + b, 0); let at = 0;
    P.forEach((p, i) => { const d = len[i] / all * secs * 1000; p.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 }, { strokeDasharray: '1 1', strokeDashoffset: .97, opacity: 1, offset: .02 }, { strokeDasharray: '1 1', strokeDashoffset: 0, opacity: 1 }], { duration: d, delay: at, fill: 'backwards', easing: 'ease-in-out' }); at += d; });
  }

  // ---------- the shelf and the list ----------
  const cards = $$('.book');
  function paint() {
    const n = books.filter(b => read.has(String(b.id))).length, s = books.reduce((t, b) => t + (stars[b.id] || 0), 0);
    for (const e of $$('[data-open]')) e.classList.toggle('done', read.has(e.dataset.open));
    for (const c of cards) { const g = $('.got', c), k = stars[c.dataset.id]; g.hidden = !k; g.innerHTML = k ? row(k) : ''; }
    if (n || s) $('#mine').textContent = `You have read ${n} of ${books.length} books${s ? ` and won ${s} ${s === 1 ? 'star' : 'stars'}` : ''}.${n === books.length ? ' The whole shelf!' : ''}`;
    else $('#mine').textContent = 'Finish a book and it gets a gold ribbon. Your shelf stays on this device.';
  }
  function filter() {
    const q = $('#q').value.trim().toLowerCase(), age = $('input[name=age]:checked').value, kind = $('input[name=kind]:checked').value, un = $('#unread').checked; let n = 0;
    for (const c of cards) { const ok = (!q || c.dataset.text.includes(q)) && (!age || c.dataset.age === age) && (!kind || c.dataset.kind === kind) && (!un || !read.has(c.dataset.id)); c.hidden = !ok; if (ok) n++; }
    $('#count').textContent = n === cards.length ? `All ${n} books` : `${n} of ${cards.length} books`; $('#none').hidden = n > 0;
  }
  const F = $('.filters'); F.addEventListener('input', filter); F.addEventListener('submit', e => e.preventDefault());
  $('#reset').addEventListener('click', () => { F.reset(); filter(); });
  // one book a day, the same for everybody
  const today = books[Math.floor(Date.now() / 864e5) % books.length], T = $('#today'); T.dataset.open = today.id; T.href = url(today); T.innerHTML = `${cover(today)}<span class="tw"><span>Today’s book</span><b>${h(today.title)}</b></span>`;

  // ---------- the window: a book, a game or a quiz, each with its own link ----------
  const W = $('#sheet'), B = $('#body'); let mineToClose = false, from = null, timer = 0;
  const put = (html, cls = '') => { clearTimeout(timer); W.className = cls; B.innerHTML = html; W.scrollTop = 0; if (!W.open) W.showModal(); $('#sheet-h', W)?.focus({ preventScroll: true }); };
  const go = hash => { if (!W.open) mineToClose = true; location.hash = hash; };
  function shut() { if (mineToClose) { mineToClose = false; history.back(); } else { history.replaceState(null, '', location.pathname); route(); } }
  function route() {
    const [, k, id] = /^#(book|quiz)-(\d+)$/.exec(location.hash) || [, location.hash.slice(1)], b = id && by(id);
    if (k === 'book' && b) book(b); else if (k === 'quiz' && b) quiz(b); else if (k === 'guess') guess(); else if (k === 'next') next(); else if (k === 'quizzes') quizzes();
    else { clearTimeout(timer); if (W.open) W.close(); from?.focus({ preventScroll: true }); from = null; }
  }
  addEventListener('hashchange', route);
  W.addEventListener('cancel', e => { e.preventDefault(); shut(); }); $('#x').addEventListener('click', shut);
  W.addEventListener('click', e => { if (e.target === W) shut(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-open], a.game'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (!W.open) from = a;
    if (W.open) { const t = a.dataset.open ? `#book-${a.dataset.open}` : a.hash; history.replaceState(null, '', t); return route(); }
    go(a.dataset.open ? `book-${a.dataset.open}` : a.hash.slice(1));
  });
  const swap = hash => { history.replaceState(null, '', '#' + hash); route(); };

  function book(b) {
    const mark = () => { const on = read.has(String(b.id)); return `<button type="button" class="btn mark" aria-pressed="${on}">${I.tick}<span>${on ? 'You have read it' : 'I have read it'}</span></button>`; };
    put(`<div class="open"><div class="left c-${b.id}">${art(b.id)}<div class="flap c-${b.id}" aria-hidden="true"><b>${h(b.title)}</b></div></div>
      <div class="right"><h2 id="sheet-h" tabindex="-1">${h(b.title)}</h2><p class="by">${h(b.author)}</p><p class="tags"><span>${b.ages}</span><span>${b.kind}</span>${b.bits ? '<span>Good in small bits</span>' : ''}</p><p class="blurb">${h(b.blurb)}</p>
      <div class="acts"><a class="btn main" href="${url(b)}" target="_blank" rel="noopener">${I.read}<span>Read now</span></a><a class="btn" href="https://www.gutenberg.org/ebooks/${b.id}.epub3.images" rel="noopener">${I.down}<span>Save it</span></a>${mark()}<button type="button" class="btn quizb">${I.quiz}<span>Take the quiz</span></button></div>
      <p class="won">${stars[b.id] ? `Your best quiz: ${row(stars[b.id])}` : ''}</p></div></div>`, 'wide');
    draw($('.left .sk', B), 2.6);
    $('.quizb', B).onclick = () => swap(`quiz-${b.id}`);
    $('.mark', B).onclick = function () { const k = String(b.id), on = !read.has(k); on ? read.add(k) : read.delete(k); keep('ltr-read-v1', [...read]); paint(); if ($('#unread').checked) filter(); this.setAttribute('aria-pressed', on); $('span', this).textContent = on ? 'You have read it' : 'I have read it'; if (on) paper($('.right', B)); };
  }

  let Q = null; const questions = async () => Q || (Q = await fetch(`/quiz.json?v=${v}`).then(r => { if (!r.ok) throw 0; return r.json(); }));
  const paper = el => { if (calm.matches || !el.animate) return; for (let i = 0; i < 18; i++) { const s = document.createElement('i'); s.className = `bit b${i % 4}`; el.append(s); const x = (i - 8.5) * 17; s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${x * .8}px,${-70 - (i % 5) * 16}px) rotate(${i * 50}deg)`, opacity: 1, offset: .4 }, { transform: `translate(${x}px,120px) rotate(${i * 90}deg)`, opacity: 0 }], { duration: 950, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => s.remove(); } };

  // one round after another: what is asked, the choices, whether it was right, and why
  function rounds({ title, colour, list, ask, after, done }) {
    let i = 0, right = 0;
    const step = () => {
      const r = list[i], C = mix(r.choices.map((t, k) => ({ t, ok: !k })));
      put(`<div class="round ${colour(r)}"><p class="where"><span id="sheet-h" tabindex="-1">${h(title)}</span><span>${i + 1} of ${list.length}</span></p>${ask(r)}<div class="choices">${C.map((c, k) => `<button type="button" class="choice" data-k="${k}">${h(c.t)}</button>`).join('')}</div><div class="say" aria-live="polite"></div></div>`, 'slim');
      after?.(r);
      B.onclick = e => { const t = e.target.closest('.choice'); if (!t || t.disabled) return; const c = C[t.dataset.k]; if (c.ok) right++;
        clearTimeout(timer); $$('.sk path', B).forEach(p => p.getAnimations?.().forEach(a => a.finish()));
        $$('.choice', B).forEach((x, k) => { x.disabled = true; if (C[k].ok) { x.classList.add('yes'); x.innerHTML = `${I.tick}<span>${h(C[k].t)}</span>`; } else if (x === t) x.classList.add('no'); else x.classList.add('rest'); });
        if (!calm.matches && t.animate) t.animate(c.ok ? [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }] : [{ transform: 'translateX(0)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], 380);
        $('.say', B).innerHTML = `<p><b>${c.ok ? 'Yes.' : 'Not this time.'}</b> ${r.why ? h(r.why) : ''}</p><button type="button" class="btn main go">${i + 1 < list.length ? 'Next' : 'See how you did'}${I.next}</button>`;
        const n = $('.go', B); n.onclick = () => { if (++i < list.length) step(); else { B.onclick = null; done(right, list.length); } }; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); };
    };
    step();
  }
  const word = p => p >= 80 ? ['Excellent', 3] : p >= 60 ? ['Well done', 2] : p >= 40 ? ['Good try', 1] : ['Keep practising', 0];
  function result(right, all, line, buttons) {
    const [w, n] = word(right / all * 100);
    put(`<div class="end"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="fill" cx="60" cy="60" r="50" pathLength="1"/></svg><p class="score"><b>${right}</b> of ${all}</p><h2 id="sheet-h" tabindex="-1">${w}</h2>${row(n)}<p>${line}</p><div class="acts">${buttons}</div></div>`, 'slim');
    const f = $('.fill', B); f.style.strokeDashoffset = 1 - right / all; if (!calm.matches && f.animate) f.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1 - right / all }], { duration: 900, easing: 'ease-out' });
    if (n > 1) paper($('.end', B)); return n;
  }
  const wait = async fn => { try { fn(await questions()); } catch { put('<div class="end"><h2 id="sheet-h" tabindex="-1">No connection</h2><p>The quiz could not be fetched. Check your data, then try again.</p><div class="acts"><button type="button" class="btn main again">Try again</button></div></div>', 'slim'); $('.again', B).onclick = route; } };

  const quiz = b => wait(all => { if (location.hash !== `#quiz-${b.id}`) return;
    const L = all[b.id].map(([q, choices, why]) => ({ q, choices, why }));
    const start = () => rounds({ title: b.title, colour: () => `c-${b.id}`, list: mix(L), ask: r => `<h2 class="q">${h(r.q)}</h2>`, done: (right, n) => {
      const got = result(right, n, right === n ? 'You know this one inside out.' : 'The answers are all in the book.', `<button type="button" class="btn main again">Try again</button><button type="button" class="btn share">${I.link}<span>Copy the link</span></button><button type="button" class="btn back">Open the book</button>`);
      if (got > (stars[b.id] || 0)) { stars[b.id] = got; keep('ltr-stars-v1', stars); paint(); } $('.again', B).onclick = start; $('.back', B).onclick = () => swap(`book-${b.id}`); share(b); } });
    put(`<div class="end"><span class="mini">${cover(b)}</span><h2 id="sheet-h" tabindex="-1">${h(b.title)}</h2><p>${L.length} questions. They give away parts of the story, so read the book first.</p><div class="acts"><button type="button" class="btn main begin">Start the quiz</button><button type="button" class="btn share">${I.link}<span>Copy the link</span></button><button type="button" class="btn back">Open the book</button></div></div>`, 'slim');
    draw($('.mini .sk', B), 1.8); $('.begin', B).onclick = start; $('.back', B).onclick = () => swap(`book-${b.id}`); share(b); });
  const share = b => { $('.share', B).onclick = async function () { const u = `${location.origin}/#quiz-${b.id}`, s = $('span', this); try { await navigator.clipboard.writeText(u); s.textContent = 'Link copied'; } catch { s.textContent = u; } }; };

  function guess() {
    const list = mix(books).slice(0, 8).map(b => ({ b, choices: [b.title, ...mix(books.filter(x => x !== b)).slice(0, 2).map(x => x.title)] }));
    rounds({ title: 'Guess the book', colour: r => `c-${r.b.id}`, list, ask: r => `<h2 class="sr">Which book is this?</h2><div class="pic">${art(r.b.id)}</div>`, after: r => draw($('.pic .sk', B), 7),
      done: (right, n) => { result(right, n, right === n ? 'Every one of them.' : 'Open any book on the shelf to see its picture again.', '<button type="button" class="btn main again">Play again</button><button type="button" class="btn shutb">Back to the shelf</button>'); $('.again', B).onclick = guess; $('.shutb', B).onclick = shut; } });
  }

  function next() {
    const ASK = [['How old are you?', 'age', [['young', '6 to 9'], ['middle', '9 to 12'], ['older', '12 and up']]], ['What do you feel like?', 'mood', [['laugh', 'Something funny'], ['brave', 'Danger and adventure'], ['wonder', 'Magic and strange places'], ['animals', 'Animals'], ['heart', 'Friends and family']]], ['How do you like to read?', 'bits', [['yes', 'A little at a time'], ['no', 'One long story']]]], A = {}; let i = 0;
    const step = () => { const [q, key, opts] = ASK[i]; put(`<div class="round plain"><p class="where"><span id="sheet-h" tabindex="-1">Which book next?</span><span>${i + 1} of 3</span></p><h2 class="q">${q}</h2><div class="choices">${opts.map(([k, t]) => `<button type="button" class="choice" data-v="${k}">${t}</button>`).join('')}</div></div>`, 'slim');
      B.onclick = e => { const t = e.target.closest('[data-v]'); if (!t) return; A[key] = t.dataset.v; if (++i < 3) step(); else { B.onclick = null; show(); } }; };
    const near = { young: { young: 4, middle: 1, older: -6 }, middle: { young: 1, middle: 4, older: 2 }, older: { young: -3, middle: 2, older: 4 } };
    const show = () => { const L = books.map(b => ({ b, s: near[A.age][b.age] + (b.mood.includes(A.mood) ? 5 - b.mood.indexOf(A.mood) : 0) + (b.bits === (A.bits === 'yes') ? 2 : 0) - (read.has(String(b.id)) ? 6 : 0) })).sort((x, y) => y.s - x.s).slice(0, 3);
      put(`<div class="end"><h2 id="sheet-h" tabindex="-1">Three for you</h2><div class="three">${L.map(({ b }) => `<a href="${url(b)}" data-open="${b.id}">${cover(b)}<span class="sr">${h(b.title)}</span></a>`).join('')}</div><div class="acts"><button type="button" class="btn again">Choose again</button></div></div>`, 'slim'); $$('.sk', B).forEach(s => draw(s, 1.8)); $('.again', B).onclick = next; };
    step();
  }
  const quizzes = () => { put(`<div class="list"><h2 id="sheet-h" tabindex="-1">Book quizzes</h2><p>Choose a book you have read.</p>${books.map(b => `<button type="button" class="line" data-q="${b.id}"><span class="dot c-${b.id}"><svg class="sk" viewBox="-4 -2 128 124" aria-hidden="true"><use href="#s${b.id}"/></svg></span><b>${h(b.title)}</b>${stars[b.id] ? row(stars[b.id]) : ''}</button>`).join('')}</div>`, 'slim'); B.onclick = e => { const t = e.target.closest('[data-q]'); if (t) { B.onclick = null; swap(`quiz-${t.dataset.q}`); } }; };

  paint(); filter(); if (location.hash.length > 1) route();
  if (!W.open) requestAnimationFrame(() => draw($('.sk', T), 3));
})();
