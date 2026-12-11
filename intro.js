// The opening animation: at most two seconds, and one touch skips it.
// A plain script, so it plays while the menu itself is still loading.
(() => {
  const root = document.documentElement;
  const el = document.getElementById('intro');
  const query = new URLSearchParams(location.search);
  // the language is settled here, so even the opening speaks it: French,
  // unless the link asks for another or this visitor chose one before
  const SKIP = { fr: 'Passer', ar: 'تخطّي', en: 'Skip' };
  let saved = null;
  try { saved = localStorage.getItem(`${root.dataset.brand}-lang`); } catch { /* private mode */ }
  const lang = [query.get('lang'), saved, 'fr'].find((l) => l && Object.hasOwn(SKIP, l));
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  el.querySelector('.intro-skip').textContent = SKIP[lang];
  const still = query.get('motion') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let done = false;
  const finish = (now) => {
    if (done) return;
    done = true;
    if (!still) root.classList.add('entered'); // the opening screen starts its own entrance
    if (now) { el.remove(); return; }
    el.classList.add('out');
    setTimeout(() => el.remove(), 480);
  };
  if (still || query.get('intro') === 'off') {
    finish(true);
    return;
  }
  el.addEventListener('click', () => finish(false));
  addEventListener('keydown', () => finish(false), { once: true });
  setTimeout(() => finish(false), 1500); // plus the 0.48 s exit
})();
