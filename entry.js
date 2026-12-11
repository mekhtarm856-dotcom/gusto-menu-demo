// Gusto — a deck of Mexican lotería cards: one card for each section, all on the
// first screen, one tap to get in. No dish photo on the way.

// Line drawings made for this menu, in the colours of the sombrero in the logo.
// Classes: a amber, r red, g green, c cream, o clay, b crust, d dark filling.
const ART = {
  chef: '<path class="c" d="M18 38c-7 0-11-5-11-10s5-10 11-9c1-7 8-11 14-11s13 4 14 11c6-1 11 4 11 9s-4 10-11 10v12H18Z"/><path class="r" d="M18 50h28v7H18Z"/><path d="M25 40v6m7-6v6m7-6v6"/>',
  burger: '<path class="b" d="M9 27C9 15 19 9 32 9s23 6 23 18Z"/><path class="g" d="M7 32c4-4 7 3 11 0s7 3 11 0 7 3 11 0 7 3 11 0 6 0 6 0v5H7Z"/><path class="d" d="M9 37h46a4.5 4.5 0 0 1 0 9H9a4.5 4.5 0 0 1 0-9Z"/><path class="a" d="M14 37h26l-8 8Z"/><path class="b" d="M10 46h44c0 6-4 9-9 9H19c-5 0-9-3-9-9Z"/><path d="M22 18h.1M32 15h.1M42 19h.1M31 22h.1"/>',
  pizza: '<path class="a" d="M10 17c13-8 31-8 44 0L32 58Z"/><path class="b" d="M8 14c15-10 33-10 48 0l-3 6c-13-8-29-8-42 0Z"/><circle class="r" cx="24" cy="27" r="5"/><circle class="r" cx="39" cy="28" r="5"/><circle class="r" cx="31" cy="42" r="4.5"/><circle class="g" cx="32" cy="22" r="2"/><circle class="g" cx="39" cy="39" r="2"/>',
  plats: '<path class="c" d="M9 43c0-14 10-23 23-23s23 9 23 23Z"/><path class="a" d="M5 43h54v4c0 3-3 5-6 5H11c-3 0-6-2-6-5Z"/><circle class="r" cx="32" cy="16" r="4"/><path d="M16 37c1-6 5-10 10-11"/>',
  chika: '<path class="b" d="M6 36c0-11 12-17 28-17 15 0 24 6 24 13Z"/><path class="g" d="M7 36c5-3 7 3 12 1s8 3 13 0 8 3 13 0 8 2 12-3v6H7Z"/><path class="d" d="M10 40h45v5H10Z"/><path class="a" d="M17 40h14l-7 8ZM39 40h12l-6 7Z"/><path class="b" d="M7 45h51c-2 7-12 10-26 10S9 52 7 45Z"/><path d="M20 28l4-4m7 3 4-4m7 5 4-3"/>',
  tacos: '<path class="g" d="M10 36c1-8 5-7 7-11 3-6 7-2 9-7s9-4 11 0c3 4 8 1 9 6s7 4 8 12Z"/><circle class="r" cx="21" cy="29" r="4"/><circle class="r" cx="43" cy="28" r="4"/><path class="d" d="M27 24c4-3 9-2 11 3l-12 3Z"/><path class="a" d="M6 50c0-16 11-24 26-24s26 8 26 24Z"/><path d="M17 43h.1M26 37h.1M37 41h.1M46 45h.1M31 46h.1"/>',
  chawarma: '<path d="M32 4v8M32 54v6"/><path class="o" d="M17 12h30l-4 10 3 8-5 10 2 8-5 6H26l-5-6 2-8-5-10 3-8Z"/><path class="d" d="M21 22h22M18 30h28M23 40h18M25 48h14"/><path class="a" d="M16 58h32v4H16Z"/><path class="c" d="M52 20l8 2-9 24-3-1Z"/><path class="g" d="M9 38c4-2 7 0 7 4-4 2-7 0-7-4Z"/>',
  panzerotti: '<path class="b" d="M6 44C6 27 17 16 32 16s26 11 26 28c0 4-2 6-5 5l-3-3-4 4-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4 4-3-3c-3 1-4-1-4-3Z"/><path d="M14 40c2-10 9-16 18-16s16 6 18 16"/><path class="r" d="M26 33c3-2 7 0 6 3s-8 1-6-3Z"/><path class="g" d="M36 31c4-1 6 1 5 4-4 1-6-1-5-4Z"/><path d="M26 10c-2-3 2-4 0-7m12 7c-2-3 2-4 0-7"/>',
  pasticcio: '<path d="M23 20c-3-4 3-6 0-11m12 11c-3-4 3-6 0-11m12 11c-3-4 3-6 0-11"/><path class="a" d="M10 32c3-6 8-3 11-5s7-3 11 0 8-2 12 1 8 0 10 4Z"/><path class="d" d="M4 32h56v5h-5c-1 11-6 17-13 17H22c-7 0-12-6-13-17H4Z"/><path class="r" d="M12 39h40c-1 6-5 10-10 10H22c-5 0-9-4-10-10Z"/><path d="M19 44h26"/>',
  pates: '<path class="a" d="M12 34c2-13 12-19 20-19s18 6 20 19Z"/><path d="M18 32c4-12 14-13 18-4m-9 6c2-11 15-14 20-2M22 24c8-6 18-2 20 8"/><circle class="r" cx="32" cy="19" r="5"/><path class="c" d="M7 34h50c0 13-11 22-25 22S7 47 7 34Z"/><path class="r" d="M11 42h42l-3 5H14Z"/><path d="M45 4l-6 18M50 6l-6 17M55 8l-8 15"/>',
  salades: '<path class="g" d="M11 34C6 24 15 17 22 21c-2-10 10-15 15-8 4-7 17-3 15 7 8 0 9 10 3 14Z"/><circle class="r" cx="21" cy="29" r="6"/><circle class="a" cx="42" cy="26" r="7"/><path d="M42 19v14m-7-7h14"/><path class="c" d="M7 34h50c0 13-11 22-25 22S7 47 7 34Z"/><path d="M15 41c3 6 8 9 14 9"/>',
  jus: '<path class="c" d="M16 18h30l-4 40H20Z"/><path class="a" d="M18 29h26l-3 26H21Z"/><path d="M33 40 39 6h8"/><circle class="o" cx="48" cy="22" r="11"/><circle class="a" cx="48" cy="22" r="7"/><path d="M48 15v14m-7-7h14m-12-5 10 10m0-10-10 10"/>',
  milkshake: '<path d="M34 24 43 3h8"/><path class="c" d="M16 28c-4-5 1-11 7-9-1-8 8-12 12-6 6-3 12 2 9 8 6 0 8 5 4 7Z"/><circle class="r" cx="29" cy="11" r="5"/><path class="o" d="M17 28h30l-5 28H22Z"/><path class="c" d="M19 38h26l-2 9H21Z"/><path d="M24 60h16M32 56v4"/>',
  fruits: '<path class="g" d="M23 6c7 0 9 9 12 15 4 8 8 12 8 21 0 10-9 17-20 17S3 52 3 42c0-9 4-13 8-21 3-6 5-15 12-15Z"/><path class="c" d="M23 14c4 0 5 7 8 13 3 6 6 9 6 15 0 7-6 12-14 12S9 49 9 42c0-6 3-9 6-15 3-6 4-13 8-13Z"/><circle class="d" cx="23" cy="41" r="8"/><circle class="a" cx="47" cy="45" r="13"/><circle class="c" cx="47" cy="45" r="8"/><path d="M47 37v16m-8-8h16m-14-6 12 12m0-12-12 12"/>'
};
// the double-width card gets two chillies and two sparks beside the hat
const CHILLI = '<path class="r" d="M0 0c9 1 13 9 11 18-2 11-10 17-19 18 6-6 8-11 8-18 0-8-4-12 0-18Z"/><path class="g" d="M-1 1c1-5 4-8 9-8-1 5-3 8-6 10Z"/>';
const SPARK = '<path class="a" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>';
const art = (id, wide) => `<svg class="art" viewBox="${wide ? '-40 0 144 64' : '0 0 64 64'}" aria-hidden="true">${wide ? `<g transform="translate(-16 19) rotate(18)">${CHILLI}</g><g transform="translate(80 19) scale(-1 1) rotate(18)">${CHILLI}</g><g transform="translate(-30 14)">${SPARK}</g><g transform="translate(95 48)">${SPARK}</g>` : ''}${ART[id] || ART.plats}</svg>`;

// field colour of each card, chosen so that no two neighbours match
const FIELD = { chef: 'night', burger: 'amber', pizza: 'teal', plats: 'cream', chika: 'navy', tacos: 'amber', chawarma: 'red', panzerotti: 'teal', pasticcio: 'navy', pates: 'clay', salades: 'cream', jus: 'teal', milkshake: 'red', fruits: 'amber' };

const at = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
};
/** A ring of triangles pointing outwards (or inwards when r1 < r0). */
const teeth = (n, r0, r1, colors) => Array.from({ length: n }, (_, i) => {
  const s = 360 / n;
  return `<path d="M${at(r0, i * s - s / 2)}L${at(r1, i * s)}L${at(r0, i * s + s / 2)}Z" fill="${colors[i % colors.length]}"/>`;
}).join('');

const medallion = `
  <circle r="102" fill="#8f1613"/>
  ${teeth(36, 90, 102, ['#ffb41f', '#1f7f78', '#fff3e4'])}
  <circle r="90" fill="#2b0809"/>
  <circle r="84" fill="none" stroke="#ee6c44" stroke-width="5" stroke-dasharray="9 5.6"/>
  ${teeth(18, 66, 80, ['#1f7f78', '#e2473a'])}
  <circle r="67" fill="#a8201a"/>
  <circle r="61" fill="none" stroke="#ffd37a" stroke-width="1.4" stroke-dasharray="2 5"/>`;

let last = ''; // the section last opened stays marked when the visitor comes back

export function lobby(x) {
  const cards = x.menu.categories.map((c, i) => `
      <button type="button" class="card ${FIELD[c.id] || 'red'}${i === 0 ? ' wide' : ''}${c.id === last ? ' last' : ''}" data-enter="${c.id}" style="--i:${i}">
        <span class="field"><i aria-hidden="true">${x.pad(i + 1)}</i>${art(c.id, i === 0)}</span>
        <b>${x.esc(x.name(c))}</b>
      </button>`).join('');
  return `
  <section class="lobby" data-theme="sun">
    <div class="picado top" aria-hidden="true"></div>
    <div class="crest" data-in style="--i:0">
      <svg class="rays" viewBox="-104 -104 208 208" aria-hidden="true">${teeth(28, 34, 102, ['#ffd37a'])}</svg>
      <span class="mascot"></span>
      <h1 class="sr">${x.esc(x.menu.brand.name)}</h1>
    </div>
    <p class="ask" data-in style="--i:1">${x.esc(x.t('pick'))}</p>
    <nav class="deck" aria-label="${x.esc(x.t('sections'))}">${cards}
    </nav>
    <div class="picado bottom" aria-hidden="true"></div>
  </section>`;
}

export function mount(el, x) {
  // a card leans towards the finger while it is pressed
  const rest = () => el.querySelectorAll('.card.down').forEach((c) => c.classList.remove('down'));
  el.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--rx', `${((r.top + r.height / 2 - e.clientY) / r.height) * 18}deg`);
    card.style.setProperty('--ry', `${((e.clientX - r.left - r.width / 2) / r.width) * 18}deg`);
    card.classList.add('down');
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, rest);
  el.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    last = card.dataset.enter;
    el.querySelector('.card.last')?.classList.remove('last');
    card.classList.add('last');
    x.enter(last, { el: card });
  });
}

/** The tapped card is drawn from the deck: it flips towards you, a sun opens behind it, and you are in. */
export function travel(id, from, jump, x) {
  if (document.querySelector('.veil')) return;
  const card = from?.el;
  if (!card) { jump(); return; }
  const r = card.getBoundingClientRect();
  const veil = document.createElement('div');
  veil.className = 'veil';
  veil.innerHTML = `<svg class="sun" viewBox="-104 -104 208 208" aria-hidden="true">${medallion}</svg>`;
  const flying = card.cloneNode(true);
  flying.classList.remove('down', 'last');
  flying.classList.add('flying');
  Object.assign(flying.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  veil.append(flying);
  document.body.append(veil);

  const sun = veil.querySelector('.sun');
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  Object.assign(sun.style, { left: `${cx}px`, top: `${cy}px` });
  const reach = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
  const grow = (reach * 2) / sun.getBoundingClientRect().width * 1.5;
  const zoom = Math.min((innerWidth * 0.62) / r.width, (innerHeight * 0.4) / r.height);
  const ease = 'cubic-bezier(.65,0,.2,1)';

  sun.animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: `scale(${grow}) rotate(30deg)` }], { duration: 420, fill: 'both', easing: ease });
  flying.animate([
    { transform: 'perspective(900px) translate(0, 0) scale(1) rotateY(0deg)' },
    { transform: `perspective(900px) translate(${innerWidth / 2 - cx}px, ${innerHeight / 2 - cy}px) scale(${zoom}) rotateY(360deg)` }
  ], { duration: 440, fill: 'both', easing: ease }).finished
    .then(() => new Promise((done) => setTimeout(done, 120)))
    .then(() => {
      jump();
      return veil.animate([
        { clipPath: 'polygon(50% -70%, 220% 50%, 50% 170%, -120% 50%)', opacity: 1 },
        { clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)', opacity: 0.6 }
      ], { duration: 330, fill: 'both', easing: 'cubic-bezier(.7,0,.3,1)' }).finished;
    })
    .finally(() => veil.remove());
}

export const decor = () => `<svg class="fx" viewBox="-104 -104 208 208" aria-hidden="true">${medallion}</svg>`;

export function backdrop(c, n, x) {
  return `
    <p class="over" data-depth="46">${x.esc(x.name(c))}</p>
    <i class="strip s1" data-depth="26"></i>
    <i class="strip s2" data-depth="-26"></i>`;
}

/** Dishes rise into place along an arc and the medallion turns with the finger. */
export function pose(s, d, a, pitch) {
  s.plate.style.transform = `translate3d(${d * pitch * 0.96}px,${a * a * 130}px,${-a * 150}px) rotate(${d * 28}deg)`;
  s.plate.style.opacity = 1 - a * a * a;
  s.fx.style.transform = `rotate(${d * 190}deg) scale(${1 - a * 0.3})`;
  s.food.style.transform = `rotate(${-d * 20}deg) scale(${1 - a * 0.12})`;
  s.info.style.transform = `translate3d(${d * pitch}px,0,0) rotateY(${d * 55}deg)`;
  s.info.style.opacity = Math.max(0, 1 - a * 1.5);
}
