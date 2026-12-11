// Display-only cinematic menu. Content and brand come from data/menu.json.
import { createCarousel } from './carousel.js';
import * as brand from './entry.js'; // this restaurant's own design
import { LANGS, T } from './i18n.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
};

let menu;
let media; // gsap.matchMedia, reverted before every re-render
const asked = new URLSearchParams(location.search).get('lang');
let lang = Object.hasOwn(T, asked) ? asked : 'fr'; // French unless this visitor chose otherwise

// a restaurant may override any interface string in menu.json
const t = (k) => menu?.strings?.[lang]?.[k] ?? T[lang][k];
const name = (x) => x.name[lang];
const money = (n) => `<bdi class="money">${n} <small>${menu.currency}</small></bdi>`;
const pad = (n) => String(n).padStart(2, '0');
const badge = () => `<span class="badge">${esc(t('best'))}</span>`;
const src = (i) => `img/dish/${i.img || i.id}.webp`;
const framed = () => menu.brand.photoStyle === 'frame'; // full photographs instead of cut-outs
const illus = (i) => (i.illus || menu.brand.illustrative ? `<span class="illus">${esc(t('illus'))}</span>` : '');
const dishImg = (i, extra = '') => `<img src="${src(i)}" width="${i.size[0]}" height="${i.size[1]}" alt="${esc(name(i))}" decoding="async" ${extra}>`;

/** A giant word that always fills its width, whatever the script or font. */
const giant = (word, cls) => `
  <svg class="giant ${cls}" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <text x="500" y="205" text-anchor="middle" textLength="${cls === 'g-cat' ? 880 : 980}" lengthAdjust="spacingAndGlyphs">${esc(word)}</text>
  </svg>`;

/** Three ingredients or more read as a list, anything else stays a sentence. */
function ingredients(text) {
  const parts = text.split(/[،,]/).map((p) => p.trim()).filter(Boolean);
  return parts.length < 3 ? `<p class="desc">${esc(text)}</p>`
    : `<ul class="ings" aria-label="${esc(t('ingredients'))}">${parts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`;
}

/** What a brand module needs to draw its screens. */
const kit = () => ({ menu, lang, t, name, esc, pad, money, animated, enter, count: (id) => menu.items.filter((i) => i.cat === id).length });

const tags = (i) => [
  i.signature && `<b class="sign">★ ${esc(t('signature'))}</b>`,
  i.spicy && `<b class="hot">🌶 ${esc(t('spicy'))}</b>`
].filter(Boolean).join('');

function sceneHTML(i, n, c) {
  const extra = i.plusGroup ? menu.extras.filter((e) => e.group === i.plusGroup) : [];
  return `
  <article class="scene" data-id="${i.id}" aria-label="${esc(name(i))}">
    <div class="plate">
      ${brand.decor?.(i, n) ?? ''}
      <div class="food">${dishImg(i, 'loading="lazy" draggable="false"')}${framed() ? '<span class="sheen" aria-hidden="true"></span>' : ''}${framed() || i.illus ? illus(i) : ''}</div>
      ${i.best ? badge() : ''}
    </div>
    <div class="info">
      <h3>${esc(name(i))}</h3>
      <p class="price">${money(i.price)}</p>
      ${tags(i) ? `<p class="tags">${tags(i)}</p>` : ''}
      ${i.desc?.[lang] ? ingredients(i.desc[lang]) : ''}
      ${c.note ? `<p class="cnote">${esc(c.note[lang])}</p>` : ''}
      ${i.flavors ? `<p class="flavors"><span class="sr">${esc(t('flavors'))}</span>${i.flavors.map((f) => `<b>${esc(menu.flavors[f][lang])}</b>`).join('')}</p>` : ''}
      ${extra.map((e) => `<p class="plus">+ ${esc(name(e))} ${money(e.price)}</p>`).join('')}
    </div>
  </article>`;
}

const arrow = (kind, path) => `
  <button type="button" class="arrow ${kind}" aria-label="${esc(t(kind))}">
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>
  </button>`;

function chapterHTML(c, n) {
  const items = menu.items.filter((i) => i.cat === c.id);
  return `
  <section class="chapter${framed() ? ' frames' : ''}" id="cat-${c.id}" data-theme="${c.theme}" aria-labelledby="h-${c.id}">
    <div class="stage">
      <h2 class="sr" id="h-${c.id}">${esc(name(c))}</h2>
      <div class="deco" aria-hidden="true">${brand.backdrop?.(c, n, kit()) ?? ''}</div>
      <div class="scenes">${items.map((i, k) => sceneHTML(i, k, c)).join('')}</div>
      ${items.length > 1 ? `${arrow('next', 'M15 4 7 12l8 8')}${arrow('prev', 'M9 4l8 8-8 8')}` : ''}
      <div class="pager">
        <div class="dots${items.length > 8 ? ' many' : ''}">${items.map((i, k) => `<button type="button" class="dot" aria-label="${esc(`${k + 1} / ${items.length} — ${name(i)}`)}"></button>`).join('')}</div>
        <p class="count" dir="ltr" aria-live="polite"><b>01</b> / ${pad(items.length)}</p>
        ${items.length > 1 ? `<p class="swipe" aria-hidden="true">← ${esc(t('swipe'))}</p>` : ''}
      </div>
    </div>
  </section>`;
}

const extraRows = (list) => list.map((e) => `<li><span>${esc(name(e))}</span>${e.price === undefined ? '' : e.price ? money(e.price) : `<b>${esc(t('gratis'))}</b>`}</li>`).join('');

function outroHTML() {
  const offers = menu.offers?.length ? `
    <h2 class="reveal">${esc(t('offersTitle'))}</h2>
    <div class="cols">${menu.offers.map((o) => `
      <article class="offer reveal"><h3>${esc(name(o))}</h3><p class="price">${money(o.price)}</p></article>`).join('')}
    </div>
    <p class="note">${esc(t('offersNote'))}</p>` : '';
  const extras = menu.extras?.length ? `
    <h2 class="reveal">${esc(t('extrasTitle'))}</h2>
    <div class="cols three">
      ${menu.extraGroups.map((g) => `<div class="extras reveal"><h3>${esc(name(g))}</h3><ul>${extraRows(menu.extras.filter((e) => e.group === g.id))}</ul></div>`).join('')}
    </div>` : '';
  return `
  ${offers || extras ? `<section class="board" data-theme="night">${offers}${extras}
  </section>` : ''}
  <section class="qr" data-theme="sun" id="qr">
    <div class="qr-card reveal"><img src="img/qr.png" alt="QR" width="410" height="410" loading="lazy"></div>
    <div class="reveal">
      <h2>${esc(t('qrTitle'))}</h2>
      <p>${esc(t('qrText'))}</p>
      <p><a class="pill dark" href="qr.html" target="_blank" rel="noopener">${esc(t('qrPrint'))}</a></p>
    </div>
  </section>
  <footer data-theme="night">
    ${giant(menu.brand.name.toUpperCase(), 'g-foot')}
    <span class="mascot wave reveal" aria-hidden="true"></span>
    <p class="bye reveal">${esc(t('bye'))}</p>
    ${menu.brand.phone ? `<p>${esc(t('call'))}: <a href="tel:${menu.brand.phoneIntl}"><bdi>${menu.brand.phone}</bdi></a></p>` : ''}
    <p class="note">${esc(t('preview'))}</p>
    ${menu.brand.credits ? `<p class="note"><a href="${menu.brand.credits}">${esc(t('credits'))}</a></p>` : ''}
  </footer>`;
}

function listHTML() {
  return `
    <header><h2 id="listTitle">${esc(t('list'))}</h2><button type="button" class="x" data-close aria-label="${esc(t('close'))}">✕</button></header>
    ${menu.categories.map((c) => `
      <h3>${esc(name(c))}</h3>
      ${c.note ? `<p class="lnote">${esc(c.note[lang])}</p>` : ''}
      <ul>${menu.items.filter((i) => i.cat === c.id).map((i) => `
        <li><img src="${src(i)}" alt="" loading="lazy" width="64" height="64">
          <span>${esc(name(i))}${i.best || i.signature ? ' <em>★</em>' : ''}${i.spicy ? ' 🌶' : ''}${i.desc?.[lang] ? `<small>${esc(i.desc[lang])}</small>` : ''}${i.flavors ? `<small>${i.flavors.map((f) => esc(menu.flavors[f][lang])).join(' • ')}</small>` : ''}</span>
          ${money(i.price)}</li>`).join('')}
      </ul>`).join('')}
    ${(menu.extraGroups || []).map((g) => `
      <h3>${esc(name(g))}</h3>
      <ul class="plainlist">${extraRows(menu.extras.filter((e) => e.group === g.id))}</ul>`).join('')}
    ${menu.offers?.length ? `<h3>${esc(t('offersTitle'))}</h3>
    <ul>${menu.offers.map((o) => `<li class="plain"><span>${esc(name(o))}</span>${money(o.price)}</li>`).join('')}</ul>
    <p class="note">${esc(t('offersNote'))}</p>` : ''}
    ${menu.brand.illustrative ? `<p class="note">${esc(t('preview'))}</p>` : ''}`;
}

/* ---------- motion ---------- */
// ?motion=off, reduced-motion or a missing library: dishes still change, without tweens
const motionOff = new URLSearchParams(location.search).get('motion') === 'off';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const animated = () => Boolean(window.gsap && window.ScrollTrigger) && !motionOff && !reduced.matches;

function animate() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || motionOff) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    document.documentElement.classList.add('motion');
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    $$('.chapter').forEach((chapter) => gsap.fromTo($('.deco', chapter), { yPercent: 14 }, {
      yPercent: -10, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true }
    }));
    $$('.reveal').forEach((el) => gsap.from(el, {
      y: 70, autoAlpha: 0, scale: 0.94, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    }));
    gsap.from('.g-foot', { xPercent: -25 * dir, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    return () => document.documentElement.classList.remove('motion');
  });
}

/** `.in` while a screen is visible: it plays the entrance and keeps idle animations running. */
let seen;
function watchScreens() {
  seen?.disconnect();
  seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.intersectionRatio >= 0.35) e.target.classList.add('in');
    else if (!e.isIntersecting) e.target.classList.remove('in');
  }), { threshold: [0, 0.35] });
  $$('.lobby, .chapter').forEach((el) => seen.observe(el));
}

/* ---------- page ---------- */
let spy;
let leave; // cleanup of the brand's opening screen
let carousels = new Map(); // category id -> carousel
const positions = {}; // remembered dish per category, so a language switch keeps it

function render() {
  media?.revert();
  media = undefined;
  spy?.disconnect();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  $('#langs').innerHTML = Object.entries(LANGS).map(([k, v]) =>
    `<button type="button" lang="${k}" data-lang="${k}" aria-pressed="${k === lang}" aria-label="${v}">${k.toUpperCase()}</button>`).join('');
  $('#chapters').innerHTML = `<button type="button" class="home" data-home aria-label="${esc(t('sections'))}"><svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg></button>` + menu.categories.map((c, n) =>
    `<button type="button" data-go="${c.id}"><i>${pad(n + 1)}</i>${esc(name(c))}</button>`).join('');
  leave?.();
  $('#top').innerHTML = brand.lobby(kit()) + menu.categories.map(chapterHTML).join('') + outroHTML();
  leave = brand.mount($('.lobby'), kit());
  $('#listDialog').innerHTML = listHTML();
  carousels.forEach((c) => c.destroy());
  carousels = new Map(menu.categories.map((c) => [c.id, createCarousel($(`#cat-${c.id}`), {
    start: positions[c.id], animated, pose: brand.pose, onChange: (n) => { positions[c.id] = n; }
  })]));
  animate();
  watchScreens();
  watchChapters();
}

document.addEventListener('keydown', (ev) => {
  if ((ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') || ev.repeat || $('#listDialog').open || ev.altKey || ev.metaKey || ev.ctrlKey) return;
  const id = $$('.chapter').find((c) => { const r = c.getBoundingClientRect(); return r.top <= innerHeight / 2 && r.bottom > innerHeight / 2; })?.id.slice(4);
  if (!id) return;
  ev.preventDefault();
  carousels.get(id)[ev.key === 'ArrowLeft' ? 'next' : 'prev']();
});

/** Marks the chapter under the middle of the screen and tints the header to match. */
function watchChapters() {
  const update = () => {
    const under = (y) => $$('#top [data-theme]').find((s) => { const r = s.getBoundingClientRect(); return r.top <= y + 1 && r.bottom > y + 1; });
    const mid = under(innerHeight / 2);
    $$('#chapters button').forEach((b) => {
      const on = mid?.id === `cat-${b.dataset.go}`;
      if (on && b.getAttribute('aria-current') !== 'true') {
        // keep the active tab in view on narrow screens, without moving the page
        const nav = b.parentElement.getBoundingClientRect();
        const tab = b.getBoundingClientRect();
        b.parentElement.scrollLeft += tab.left + tab.width / 2 - (nav.left + nav.width / 2);
      }
      b.setAttribute('aria-current', String(on));
    });
    $('#chapters').classList.toggle('hidden', !mid?.classList.contains('chapter'));
    const kind = under(40);
    document.body.dataset.view = kind?.classList.contains('lobby') ? 'lobby' : kind?.classList.contains('chapter') ? 'menu' : 'end';
    document.body.dataset.bar = under(40)?.dataset.theme || 'night';
    // the phone's own bars take the colour of the section under them
    // (older iOS reads theme-color, newer Safari reads the page background)
    const top = under(40);
    const tint = top && getComputedStyle(top).backgroundColor;
    if (tint) $('meta[name="theme-color"]').content = document.body.style.backgroundColor = tint;
  };
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  addEventListener('scroll', onScroll, { passive: true });
  spy = { disconnect: () => removeEventListener('scroll', onScroll) };
  update();
}

const chapterTop = (id) => Math.ceil(document.getElementById(`cat-${id}`).getBoundingClientRect().top + scrollY);

const jumpTo = (id) => {
  scrollTo({ top: chapterTop(id), behavior: 'instant' });
  document.getElementById(`cat-${id}`).classList.add('in');
};

/** From the opening screen into a section, through the brand's own transition. */
function enter(id, point) {
  if (!(animated() && brand.travel)) { jumpTo(id); return; }
  let arrived = false;
  const jump = () => { if (!arrived) { arrived = true; jumpTo(id); } };
  const busy = document.querySelector('.veil');
  brand.travel(id, point, jump, kit());
  // a transition that stalls (a throttled or backgrounded phone) must never trap the menu
  const veil = !busy && document.querySelector('.veil');
  if (veil) setTimeout(() => { jump(); veil.remove(); }, 2200);
}

document.addEventListener('click', (ev) => {
  const el = ev.target;
  if (el.closest('[data-home], .brand')) { ev.preventDefault(); scrollTo({ top: 0, behavior: animated() ? 'smooth' : 'instant' }); return; }
  const langBtn = el.closest('[data-lang]');
  if (langBtn) {
    const current = $('#chapters [aria-current="true"]')?.dataset.go;
    lang = langBtn.dataset.lang;
    store.set(`${menu.brand.id}-lang`, lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    scrollTo({ top: 0, behavior: 'instant' });
    render();
    if (current) scrollTo({ top: chapterTop(current), behavior: 'instant' });
    $(`[data-lang="${lang}"]`).focus({ preventScroll: true });
    return;
  }
  const go = el.closest('[data-go]');
  if (go) { jumpTo(go.dataset.go); return; }
  if (el.closest('[data-list]')) { ev.preventDefault(); $('#listDialog').showModal(); $('#listDialog').scrollTop = 0; return; }
  if (el.closest('[data-close]') || el.id === 'listDialog') $('#listDialog').close();
});

function applyBrand() {
  const root = document.documentElement.style;
  const { colors, mascot, wordmark } = menu.brand;
  for (const [k, v] of Object.entries(colors)) root.setProperty(`--${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, v);
  root.setProperty('--mascot', `url("${new URL(mascot, location.href)}")`);
  root.setProperty('--wordmark', `url("${new URL(wordmark, location.href)}")`);
}

try {
  const res = await fetch('data/menu.json');
  if (!res.ok) throw new Error(res.status);
  menu = await res.json();
  const saved = store.get(`${menu.brand.id}-lang`);
  if (!Object.hasOwn(T, asked ?? '') && Object.hasOwn(T, saved ?? '')) lang = saved;
  applyBrand();
  render();
} catch (err) {
  console.error(err);
  $('#top').innerHTML = `<p style="padding:90px 20px">${T[lang].loadError}</p>`;
}

// keeps the whole menu on the phone, so it opens without a connection
// and says so once, when every file is stored: only then is it safe to go offline
if ('serviceWorker' in navigator) {
  // A newer menu takes over by itself. The page then reloads, so a customer never
  // browses a mix of old and new: at once if nothing was touched yet, otherwise
  // as soon as the menu is put away.
  const sw = navigator.serviceWorker;
  const hadWorker = Boolean(sw.controller);
  let stale = false;
  let touched = false;
  const refresh = () => {
    if (!stale || (touched && !document.hidden)) return;
    stale = false;
    location.reload();
  };
  addEventListener('pointerdown', () => { touched = true; }, { once: true, capture: true });
  sw.addEventListener('controllerchange', () => { if (hadWorker) { stale = true; refresh(); } });
  // ask the server for a newer version at every opening and every return
  sw.register('sw.js', { updateViaCache: 'none' }).then((registration) => {
    const check = () => registration.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden) refresh(); else check(); });
    addEventListener('online', check);
    check();
  }).catch((err) => console.warn(err));
  sw.ready.then(() => {
    const key = `${menu?.brand.id}-offline`;
    if (!menu || store.get(key)) return;
    store.set(key, '1');
    const note = Object.assign(document.createElement('p'), { className: 'toast', textContent: t('saved') });
    note.setAttribute('role', 'status');
    document.body.append(note);
    setTimeout(() => note.remove(), 5000);
  });
}
