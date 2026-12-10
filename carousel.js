// One dish at a time inside a section. The customer is the only one who moves it.
// Direction is physical and the same in every language: swipe left (or the left
// arrow) = next dish, which comes in from the right.
//
// There is a single number, `pos` (2.4 = 40% of the way from dish 3 to dish 4).
// Picture, name, price and background are all drawn from it in the same frame,
// so they cannot drift apart. A finger sets it directly; on release a critically
// damped spring carries it home, starting at the speed the finger had.

const $ = (s, root) => root.querySelector(s);
const $$ = (s, root) => [...root.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, '0');

const OMEGA = (2 * Math.PI) / 0.45; // spring stiffness: settles in about half a second
const LOCK = 8; // px before a touch is declared horizontal or vertical
const FLICK = 300; // px/s that turns a short swipe into a page turn
const COMMIT = 0.22; // share of a page that a slow drag must cross

export function createCarousel(chapter, { start = 0, animated, onChange }) {
  const stage = $('.stage', chapter);
  const scenes = $$('.scene', chapter).map((el) => ({ el, plate: $('.plate', el), food: $('.food', el), info: $('.info', el), num: $('.num', el), img: $('img', el), shown: false }));
  const deep = chapter.classList.contains('frames'); // framed photographs get an inner parallax
  const dots = $$('.dot', chapter);
  const count = $('.count b', chapter);
  const prev = $('.arrow.prev', chapter);
  const next = $('.arrow.next', chapter);
  const word = $('.g-cat', chapter);
  const crumbs = $$('.crumbs i', chapter);
  const last = scenes.length - 1;
  const clamp = (n) => Math.max(0, Math.min(last, n));

  let index = clamp(start); // the dish being shown, or travelled to
  let pos = index;
  let velocity = 0; // dishes per second
  let pitch = 1; // px between two dishes
  let spring = null;
  let frame = 0;
  let jump = null; // a dot jump borrows the neighbouring slot for the outgoing dish

  const measure = () => { pitch = Math.max(1, Math.min(stage.clientWidth * 0.94, 760)); };

  function draw() {
    scenes.forEach((s, n) => {
      // during a jump only the outgoing and incoming dishes exist
      const d = (jump && n === jump.n ? jump.slot : n) - pos;
      const a = Math.abs(d);
      const shown = a < 0.999 && !(jump && n === jump.slot);
      if (shown !== s.shown) { s.shown = shown; s.el.classList.toggle('shown', shown); }
      if (!shown) return;
      const x = d * pitch;
      s.plate.style.transform = `translate3d(${x}px,0,0) rotate(${d * 8}deg) scale(${1 - a * 0.22})`;
      s.plate.style.opacity = 1 - a * a;
      s.food.style.transform = `translate3d(0,${-a * 32}px,0)`;
      // the photograph trails inside its frame, like a camera panning past the dish
      if (deep) s.img.style.transform = `translate3d(${-d * 13}%,0,0) scale(${1.04 + Math.min(a, 1) * 0.26})`;
      s.info.style.transform = `translate3d(${x}px,0,0)`;
      s.info.style.opacity = Math.max(0, 1 - a * 1.5);
      s.num.style.transform = `translate3d(${x * 0.45}px,0,0)`;
      s.num.style.opacity = Math.max(0, 1 - a * 1.5);
    });
    // background layers travel less, which reads as depth
    word.style.transform = `translate3d(${4.5 - (9 * pos) / Math.max(last, 1)}%,0,0)`;
    crumbs.forEach((el, i) => { el.style.transform = `translate3d(${-pos * (30 + i * 14)}px,0,0) rotate(${pos * (40 + i * 12)}deg)`; });
  }

  const request = () => { if (!frame) frame = requestAnimationFrame(tick); };

  function tick(now) {
    frame = 0;
    if (spring) {
      spring.t0 ??= now - 1000 / 60; // the first frame already moves
      const t = Math.max(0, (now - spring.t0) / 1000);
      const decay = Math.exp(-OMEGA * t);
      const k = spring.c1 + spring.c2 * t;
      pos = index + k * decay;
      velocity = (spring.c2 - OMEGA * k) * decay;
      if (Math.abs(pos - index) * pitch < 0.5 && Math.abs(velocity) * pitch < 12) finish();
      else request();
    }
    draw();
  }

  function finish() {
    spring = null;
    jump = null;
    velocity = 0;
    pos = index;
    stage.classList.remove('moving');
    prepare();
  }

  /** Paints and decodes the neighbours while nothing is moving, so no swipe pays for it. */
  function prepare() {
    scenes.forEach((s, n) => {
      const away = Math.abs(n - index);
      s.el.classList.toggle('near', away <= 1);
      if (away <= 2 && s.img.loading === 'lazy') { s.img.loading = 'eager'; s.img.decode?.().catch(() => {}); }
    });
  }

  /** Travels to `index` from wherever `pos` is now. */
  function release(speed) {
    if (!animated()) { finish(); draw(); return; }
    const c1 = pos - index;
    // never faster than what would carry the dish past its resting place
    const limit = OMEGA * Math.abs(c1);
    const v = Math.max(-limit, Math.min(limit, speed));
    spring = { t0: null, c1, c2: v + OMEGA * c1 };
    stage.classList.add('moving');
    request();
  }

  function mark() {
    scenes.forEach((s, n) => {
      s.el.classList.toggle('is-active', n === index);
      s.el.inert = n !== index;
    });
    dots.forEach((dot, n) => dot.setAttribute('aria-current', String(n === index)));
    count.textContent = pad(index + 1);
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === last;
    onChange?.(index);
  }

  function go(target) {
    const n = clamp(target);
    if (n === index) return;
    const from = index;
    index = n;
    mark();
    jump = null;
    if (Math.abs(n - from) > 1 && animated()) {
      // a dot jump slides straight there instead of flashing every dish between
      jump = { n: from, slot: n - Math.sign(n - from) };
      pos = jump.slot;
      velocity = 0;
    }
    release(velocity);
  }

  /* ---------- finger and mouse ---------- */
  let drag = null;

  /** The gesture is ours: measure from here, so the dish does not jump by the lock distance. */
  function begin(e) {
    Object.assign(drag, { axis: 'x', x: e.clientX, from: pos, base: index, trail: [[e.clientX, e.timeStamp]] });
    try { stage.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    stage.classList.add('dragging', 'moving');
  }

  stage.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button > 0 || e.target.closest('button, a')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null, dx: 0 };
    // touching a moving dish catches it
    if (spring) {
      if (jump) { finish(); draw(); } else { spring = null; velocity = 0; }
      begin(e);
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) { end(e); return; }
    if (!drag.axis) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) < LOCK) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.15) { drag = null; return; } // vertical belongs to the page
      begin(e);
      return;
    }
    drag.dx = e.clientX - drag.x;
    drag.trail.push([e.clientX, e.timeStamp]);
    while (drag.trail.length > 2 && e.timeStamp - drag.trail[0][1] > 100) drag.trail.shift();
    if (!animated()) return;
    // one gesture reaches one neighbour at most; past that, and past the ends, it resists
    const low = Math.max(0, drag.base - 1);
    const high = Math.min(last, drag.base + 1);
    const want = drag.from - drag.dx / pitch;
    const soft = (over) => (over * 0.3) / (1 + over * 1.6);
    pos = want < low ? low - soft(low - want) : want > high ? high + soft(want - high) : want;
    request();
  });

  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { axis, dx, trail, base } = drag;
    drag = null;
    stage.classList.remove('dragging');
    if (axis !== 'x') return;
    const [x0, t0] = trail[0];
    const [x1] = trail[trail.length - 1];
    // a pause before lifting the finger counts: the time runs to the release
    const speed = ((x1 - x0) / Math.max(e.timeStamp - t0, 16)) * 1000; // px/s
    let step = 0;
    if (e.type !== 'pointercancel') {
      if (Math.abs(speed) > FLICK && Math.abs(dx) > 12) step = Math.sign(speed) === Math.sign(dx) ? -Math.sign(dx) : 0; // flicking back cancels
      else if (Math.abs(dx) > pitch * COMMIT) step = -Math.sign(dx);
    }
    const target = clamp(base + step);
    if (target !== index) { index = target; mark(); }
    release(-speed / pitch);
  }
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  // iOS: once the swipe is ours, the page must not creep up or down under it
  stage.addEventListener('touchmove', (e) => { if (drag?.axis === 'x' && e.cancelable) e.preventDefault(); }, { passive: false });
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- trackpad: one gesture, one dish ---------- */
  const idle = () => ({ time: 0, axis: null, sum: 0, spent: false, size: 0, fired: 0 });
  let wheel = idle();
  stage.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    const size = Math.abs(e.deltaX);
    const quiet = e.timeStamp - wheel.time > 180;
    // a second swipe made while the first is still coasting shows up as a sudden surge
    const surge = wheel.spent && e.timeStamp - wheel.fired > 350 && size > wheel.size * 1.7 + 10;
    if (quiet || surge) wheel = idle();
    wheel.time = e.timeStamp;
    wheel.size = size;
    wheel.axis ??= size > Math.abs(e.deltaY) ? 'x' : 'y'; // decided once per gesture
    if (wheel.axis !== 'x') return;
    e.preventDefault();
    wheel.sum += e.deltaX;
    if (!wheel.spent && Math.abs(wheel.sum) > 36) {
      wheel.spent = true;
      wheel.fired = e.timeStamp;
      go(index + Math.sign(wheel.sum));
    }
  }, { passive: false });

  prev?.addEventListener('click', () => go(index - 1));
  next?.addEventListener('click', () => go(index + 1));
  dots.forEach((dot, n) => dot.addEventListener('click', () => go(n)));

  const resize = new ResizeObserver(() => { measure(); draw(); });
  resize.observe(stage);

  measure();
  mark();
  prepare();
  draw();
  return {
    go,
    next: () => go(index + 1),
    prev: () => go(index - 1),
    get index() { return index; },
    destroy() { resize.disconnect(); cancelAnimationFrame(frame); }
  };
}
