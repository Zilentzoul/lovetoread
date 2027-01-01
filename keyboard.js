/* The keyboard on an iPhone and an iPad. The same file is in every app; it does nothing on any other device.
   An app opened from the Home Screen can be left without its keyboard: a tap puts the cursor in the box and nothing comes up. It happens when a page puts the cursor in a box by
   itself before anybody has touched it, and when the app was away and comes back. iOS shows the keyboard only for a cursor that is placed inside a tap. So:
   1. nothing puts the cursor in a box to type in before the first touch (it could only enlarge the page, never bring the keyboard);
   2. a box lets go of the cursor when the app goes to the background;
   3. when a box is tapped and no keyboard is in sight, the cursor is placed again, inside that same tap. Never while somebody is writing. */
(() => {
  'use strict';
  if (!(/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1))) return;
  const TYPED = 'textarea, input:not([type]), ' + ['text', 'search', 'email', 'password', 'tel', 'url', 'number'].map(t => `input[type="${t}"]`).join(', ');
  const own = HTMLElement.prototype.focus, v = window.visualViewport, home = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const box = e => !!e?.matches?.(TYPED) && !e.readOnly && !e.disabled && e.inputMode !== 'none';
  let touched = false, before = null, wrote = null, gone = true, tall = 0, wide = 0;
  // how much of the page is in sight, measured against the most there has been since the phone was last turned
  const away = () => { if (!v) return true; const h = v.height * (v.scale || 1); if (innerWidth !== wide) { wide = innerWidth; tall = 0; } tall = Math.max(tall, h, document.documentElement.clientHeight); return h > tall - 120; };
  HTMLElement.prototype.focus = function (o) { return !touched && box(this) ? undefined : own.call(this, o); };
  addEventListener('keydown', () => { touched = true; }, true);   // a keyboard of its own
  addEventListener('touchstart', () => { touched = true; before = document.activeElement; gone = away(); }, { capture: true, passive: true });
  addEventListener('input', ev => { wrote = ev.target; }, true); addEventListener('focusout', () => { wrote = null; }, true);
  if (home) document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && box(document.activeElement)) document.activeElement.blur(); });
  addEventListener('click', ev => {
    const e = ev.target; if (!box(e) || !gone || wrote === e || !away()) return;
    if (document.activeElement !== e) { own.call(e, { preventScroll: true }); return; }
    if (!home && before !== e) return;   // in Safari the phone's own way works; there only a box that had the cursor already is helped
    let a = null, b = null; try { a = e.selectionStart; b = e.selectionEnd; } catch { /* an email or a number box doesn't tell */ }
    e.blur(); own.call(e, { preventScroll: true }); if (a !== null) try { e.setSelectionRange(a, b); } catch { /* as above */ }
  }, true);
})();
