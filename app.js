// Display-only cinematic menu. Content and brand come from data/menu.json.
import { createCarousel } from './carousel.js';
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
let lang = T[asked] ? asked : 'ar';

// a restaurant may override any interface string in menu.json
const t = (k) => menu?.strings?.[lang]?.[k] ?? T[lang][k];
const name = (x) => x.name[lang];
const money = (n) => `<bdi class="money">${n} <small>${menu.currency}</small></bdi>`;
const pad = (n) => String(n).padStart(2, '0');
const badge = () => `<span class="badge">${esc(t('best'))}</span>`;
const src = (i) => `img/dish/${i.img || i.id}.webp`;
const framed = () => menu.brand.photoStyle === 'frame'; // full photographs instead of cut-outs
const illus = () => (menu.brand.illustrative ? `<span class="illus">${esc(t('illus'))}</span>` : '');
const dishImg = (i, extra = '') => `<img src="${src(i)}" width="${i.size[0]}" height="${i.size[1]}" alt="${esc(name(i))}" decoding="async" ${extra}>`;

/** A giant word that always fills its width, whatever the script or font. */
const giant = (word, cls) => `
  <svg class="giant ${cls}" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <text x="500" y="205" text-anchor="middle" textLength="${cls === 'g-cat' ? 880 : 980}" lengthAdjust="spacingAndGlyphs">${esc(word)}</text>
  </svg>`;

const steam = '<span class="steam" aria-hidden="true"><i></i><i></i><i></i></span>';

/* ---------- markup ---------- */
function heroHTML() {
  const i = menu.items.find((x) => x.id === menu.brand.hero);
  const layer = (part) => `<div class="layer ${part}">${dishImg(i, part === 'mid' || part === 'solo' ? 'fetchpriority="high"' : 'aria-hidden="true"')}</div>`;
  const style = menu.brand.heroStyle || 'layers';
  return `
  <section class="hero" data-theme="sun">
    <div class="light" aria-hidden="true"></div>
    ${giant(menu.brand.name.toUpperCase(), 'g-hero')}
    <div class="hero-brand"><span class="mascot"></span><span class="wordmark"></span></div>
    <div class="burger ${style}"${style === 'layers' ? '' : ` style="aspect-ratio:${i.size[0]} / ${i.size[1]}"`}>${steam}${style === 'layers' ? `${layer('top')}${layer('mid')}${layer('bot')}` : layer('solo')}<span class="ground" aria-hidden="true"></span>${illus()}</div>
    <div class="hero-tag">
      ${i.best ? `<p class="chip-best">★ ${esc(t('best'))}</p>` : ''}
      <h2>${esc(name(i))}</h2>
      <p class="price">${money(i.price)}</p>
    </div>
    <h1 class="kicker">${esc(t('kicker'))}</h1>
    <p class="cue" aria-hidden="true">${esc(t('scroll'))}</p>
  </section>`;
}

const tags = (i) => [
  i.signature && `<b class="sign">★ ${esc(t('signature'))}</b>`,
  i.spicy && `<b class="hot">🌶 ${esc(t('spicy'))}</b>`
].filter(Boolean).join('');

function sceneHTML(i, n, c) {
  const art = `<div class="food" style="--ar:${(i.size[0] / i.size[1]).toFixed(3)}">${c.cold || framed() ? '' : steam}${dishImg(i, 'loading="lazy" draggable="false"')}${framed() ? illus() : ''}${i.best ? badge() : ''}</div>`;
  const extra = i.plusGroup ? menu.extras.filter((e) => e.group === i.plusGroup) : [];
  return `
  <article class="scene" data-id="${i.id}" aria-label="${esc(name(i))}">
    <span class="num" aria-hidden="true">${pad(n + 1)}</span>
    <div class="plate">
      <div class="tilt">${framed() ? art : `
        <span class="tray" aria-hidden="true"><span class="liner"></span></span>
        <span class="ground" aria-hidden="true"></span>
        ${art}`}
      </div>
    </div>
    <div class="info">
      <h3>${esc(name(i))}</h3>
      <p class="price">${money(i.price)}</p>
      ${tags(i) ? `<p class="tags">${tags(i)}</p>` : ''}
      ${i.desc?.[lang] ? `<p class="desc">${esc(i.desc[lang])}</p>` : ''}
      ${c.note ? `<p class="cnote">${esc(c.note[lang])}</p>` : ''}
      ${i.flavors ? `<p class="flavors"><span>${esc(t('flavors'))}</span>${i.flavors.map((f) => `<b>${esc(menu.flavors[f][lang])}</b>`).join('')}</p>` : ''}
      ${extra.map((e) => `<p class="plus">+ ${esc(name(e))} ${money(e.price)}</p>`).join('')}
    </div>
  </article>`;
}

const arrow = (kind, path) => `
  <button type="button" class="arrow ${kind}" aria-label="${esc(t(kind))}">
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>
  </button>`;

function chapterHTML(c) {
  const items = menu.items.filter((i) => i.cat === c.id);
  return `
  <section class="chapter${framed() ? ' frames' : ''}" id="cat-${c.id}" data-theme="${c.theme}" aria-labelledby="h-${c.id}">
    <div class="stage">
      <div class="light" aria-hidden="true"></div>
      <h2 class="sr" id="h-${c.id}">${esc(name(c))}</h2>
      ${giant(name(c).toLocaleUpperCase(lang), 'g-cat')}
      <div class="crumbs" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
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
  media.add({
    ok: '(prefers-reduced-motion: no-preference)',
    wide: '(min-width: 821px)',
    fine: '(pointer: fine)'
  }, (ctx) => {
    const { ok, wide, fine } = ctx.conditions;
    if (!ok) return undefined;
    document.documentElement.classList.add('motion');
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;

    heroTimeline(gsap, wide, dir);
    $$('.chapter').forEach((chapter) => chapterEntrance(gsap, chapter));

    $$('.reveal').forEach((el) => gsap.from(el, {
      y: 70, autoAlpha: 0, scale: 0.94, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    }));
    gsap.from('.g-foot', { xPercent: -25 * dir, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // desktop: the plate leans towards the pointer
    let off;
    if (fine) {
      const move = (e) => {
        if (e.buttons) return; // a dish being dragged must not wobble
        const x = e.clientX / innerWidth - 0.5;
        const y = e.clientY / innerHeight - 0.5;
        gsap.to('.scene.is-active .tilt, .hero .burger',{ rotationY: x * 12, rotationX: -y * 8, duration: 0.8, ease: 'power2.out', overwrite: 'auto' });
      };
      addEventListener('pointermove', move, { passive: true });
      off = () => removeEventListener('pointermove', move);
    }
    return () => { off?.(); document.documentElement.classList.remove('motion'); };
  });
}

function heroTimeline(gsap, wide, dir) {
  // entrance
  gsap.from('.g-hero', { scale: 1.5, autoAlpha: 0, duration: 1.1, ease: 'power4.out' });
  gsap.from('.hero .layer', { y: (n) => [-260, -140, -60][n], autoAlpha: 0, duration: 1, stagger: { each: 0.09, from: 'end' }, ease: 'back.out(1.3)' });

  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=250%', pin: true, scrub: 0.7 } });
  const sliced = Boolean($('.hero .top'));
  if (sliced) tl.to('.hero .top', { yPercent: -21, rotation: -5 }, 0).to('.hero .bot', { yPercent: 17, rotation: 3 }, 0);
  else tl.to('.hero .solo', { rotation: -6, yPercent: -3 }, 0);
  tl.to('.cue, .kicker', { autoAlpha: 0, duration: 0.3 }, 0)
    .to('.hero .burger', { scale: wide ? 0.86 : 0.8, x: wide ? () => -innerWidth * 0.17 * dir : 0, y: wide ? 0 : () => -innerHeight * 0.07 }, 0)
    .fromTo('.g-hero', { scale: 1, yPercent: 0, opacity: 1 }, { scale: 1.18, yPercent: -28, opacity: 0.12, immediateRender: false }, 0)
    .to('.hero-brand', { y: -40, autoAlpha: 0, duration: 0.4 }, 0)
    .fromTo('.hero-tag > *', { x: 90 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.1, duration: 0.4, ease: 'power3.out' }, 0.35)
    .to(sliced ? '.hero .top, .hero .bot' : '.hero .solo', { yPercent: 0, rotation: 0, duration: 0.45, ease: 'back.in(1.4)' }, 1.25)
    // the dish stays on screen and the first section slides up over it, so there is never a blank screen
    .to({}, { duration: 1.13 }, 1.7);
}

/** Vertical scrolling only brings a section in; it never changes the dish. */
function chapterEntrance(gsap, chapter) {
  const trigger = { trigger: chapter, start: 'top bottom', end: 'top top', scrub: true };
  const stage = $('.stage', chapter);
  gsap.fromTo(stage, { clipPath: 'inset(12% 9% 0% 9% round 56px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: trigger,
    // once fully in, drop the mask: Safari pays for it on every frame of a swipe
    onUpdate() { if (this.progress() > 0.995) stage.style.clipPath = 'none'; }
  });
  gsap.fromTo($('.scenes', chapter), { y: 110, scale: 0.86 }, { y: 0, scale: 1, ease: 'power1.out', scrollTrigger: { ...trigger } });
}

/* ---------- page ---------- */
let spy;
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
    `<button type="button" lang="${k}" data-lang="${k}" aria-pressed="${k === lang}" aria-label="${v}">${k === 'ar' ? 'ع' : k.toUpperCase()}</button>`).join('');
  $('#chapters').innerHTML = menu.categories.map((c, n) =>
    `<button type="button" data-go="${c.id}"><i>${pad(n + 1)}</i>${esc(name(c))}</button>`).join('');
  $('#top').innerHTML = heroHTML() + menu.categories.map(chapterHTML).join('') + outroHTML();
  $('#listDialog').innerHTML = listHTML();
  carousels.forEach((c) => c.destroy());
  carousels = new Map(menu.categories.map((c) => [c.id, createCarousel($(`#cat-${c.id}`), {
    start: positions[c.id], animated, onChange: (n) => { positions[c.id] = n; }
  })]));
  animate();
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
    // the pinned hero lives inside a spacer, which carries its real height
    // last match wins: the first section slides over the pinned hero, so both cover the same spot
    const under = (y) => $$('#top [data-theme]').findLast((s) => { const r = (s.closest('.pin-spacer') || s).getBoundingClientRect(); return r.top <= y + 1 && r.bottom > y + 1; });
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
    document.body.dataset.bar = under(40)?.dataset.theme || 'night';
    // the phone's status bar takes the colour of the section under it
    $('meta[name="theme-color"]').content = menu.brand.colors[document.body.dataset.bar];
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

document.addEventListener('click', (ev) => {
  const el = ev.target;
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
  if (go) { scrollTo({ top: chapterTop(go.dataset.go), behavior: 'instant' }); return; }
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
  if (!T[asked] && T[saved]) lang = saved;
  applyBrand();
  render();
} catch (err) {
  console.error(err);
  $('#top').innerHTML = `<p style="padding:90px 20px">${T[lang].loadError}</p>`;
}

// keeps the whole menu on the phone, so it opens without a connection
// and says so once, when every file is stored: only then is it safe to go offline
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn(err));
  navigator.serviceWorker.ready.then(() => {
    const key = `${menu?.brand.id}-offline`;
    if (!menu || store.get(key)) return;
    store.set(key, '1');
    const note = Object.assign(document.createElement('p'), { className: 'toast', textContent: t('saved') });
    note.setAttribute('role', 'status');
    document.body.append(note);
    setTimeout(() => note.remove(), 5000);
  });
}
