// LoveToRead: search, filters and the "I have read it" shelf (kept on this device only).
(() => {
  const KEY = 'ltr-read-v1';
  const $ = s => document.querySelector(s);
  const cards = [...document.querySelectorAll('.book')];
  let read = new Set();
  try { read = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* storage blocked: the shelf lasts for this visit only */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...read])); } catch {} };

  function paint() {
    for (const c of cards) {
      const on = read.has(c.dataset.id);
      c.classList.toggle('done', on);
      const b = c.querySelector('.mark');
      b.setAttribute('aria-pressed', on);
      b.querySelector('span').textContent = on ? 'Read' : 'I have read it';
    }
    const n = cards.filter(c => read.has(c.dataset.id)).length;
    $('#read-n').textContent = n;
  }

  function filter() {
    const q = $('#q').value.trim().toLowerCase();
    const age = document.querySelector('input[name=age]:checked').value;
    const kind = document.querySelector('input[name=kind]:checked').value;
    const unread = $('#unread').checked;
    let shown = 0;
    for (const c of cards) {
      const ok = (!q || c.dataset.text.includes(q)) && (!age || c.dataset.age === age) && (!kind || c.dataset.kind === kind) && (!unread || !read.has(c.dataset.id));
      c.hidden = !ok; if (ok) shown++;
    }
    $('#count').textContent = shown === cards.length ? `Showing all ${cards.length} books.` : `Showing ${shown} of ${cards.length} books.`;
    $('#none').hidden = shown > 0;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('.mark'); if (!b) return;
    const id = b.closest('.book').dataset.id;
    read.has(id) ? read.delete(id) : read.add(id);
    save(); paint(); if ($('#unread').checked) filter();
  });
  $('.filters').addEventListener('input', filter);
  $('#reset').addEventListener('click', () => { $('.filters').reset(); filter(); });
  paint(); filter();
})();
