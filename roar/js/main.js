/* ROAR — interactions */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
if (calm) document.documentElement.classList.remove('js');

/* ---- Navigation ----
   On desktop the bar starts inside the top of the hero card, rides up with it,
   then sticks to the top of the screen and turns to glass. */
const nav = $('#nav'), stage = $('#stage'), hero = $('#hero');
const wide = matchMedia('(min-width: 1001px)');
let navStart = 0;
const measureNav = () => {
  navStart = wide.matches ? Math.max(0, stage.getBoundingClientRect().top + scrollY + 16 - 12) : 0;
};
const onScrollNav = () => {
  const y = Math.max(0, navStart - scrollY);
  nav.style.setProperty('--navY', y + 'px');
  nav.classList.toggle('scrolled', y === 0 && scrollY > 20);
};
measureNav(); onScrollNav();
addEventListener('scroll', onScrollNav, { passive: true });
addEventListener('resize', () => { measureNav(); onScrollNav(); });

const burger = $('#burger'), sheet = $('#sheet');
const setMenu = open => {
  sheet.classList.toggle('open', open);
  nav.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
};
burger.addEventListener('click', () => setMenu(!sheet.classList.contains('open')));
$$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---- Hero: staggered entrance ---- */
$$('.hero .h-in').forEach((el, i) => el.style.setProperty('--i', i));
$$('.pills li').forEach((el, i) => el.style.setProperty('--i', i));

/* ---- Hero depth: mouse, scroll and phone tilt ---- */
let tx = 0, ty = 0, x = 0, y = 0, sc = 0, tsc = 0, running = false;
const tick = () => {
  x += (tx - x) * 0.07; y += (ty - y) * 0.07; sc += (tsc - sc) * 0.12;
  stage.style.setProperty('--px', x.toFixed(4));
  stage.style.setProperty('--py', y.toFixed(4));
  stage.style.setProperty('--sc', sc.toFixed(4));
  if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tsc - sc) > 0.0005) requestAnimationFrame(tick);
  else running = false;
};
const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
if (!calm) {
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    kick();
  }, { passive: true });
  const onScrollHero = () => { tsc = Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1); kick(); };
  addEventListener('scroll', onScrollHero, { passive: true });
  onScrollHero();

  /* Phone tilt. iPhone asks for permission on the first tap. */
  let base = null;
  const onTilt = e => {
    if (e.beta == null) return;
    if (!base) base = { b: e.beta, g: e.gamma };
    tx = Math.max(-1, Math.min(1, (e.gamma - base.g) / 20));
    ty = Math.max(-1, Math.min(1, (e.beta - base.b) / 20));
    kick();
  };
  const startTilt = () => addEventListener('deviceorientation', onTilt, { passive: true });
  if (typeof DeviceOrientationEvent !== 'undefined' && matchMedia('(pointer: coarse)').matches) {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      addEventListener('touchend', function ask() {
        removeEventListener('touchend', ask);
        DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') startTilt(); }).catch(() => {});
      });
    } else startTilt();
  }
}

/* ---- Sections: each element blurs and rises in, one after another ---- */
$$('.rv-sec').forEach(sec => $$('.rv', sec).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 9))));
const revealer = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('vu');
    revealer.unobserve(en.target);
  });
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.02 });
$$('.rv-sec').forEach(s => revealer.observe(s));

/* ---- Count-up numbers ---- */
const counter = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count;
    counter.unobserve(el);
    if (calm) { el.textContent = end; return; }
    const t0 = performance.now() + 250, dur = 1700;
    const step = now => {
      const p = Math.min(Math.max((now - t0) / dur, 0), 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => counter.observe(el));

/* ---- Magnetic buttons (mouse only) ---- */
if (finePointer && !calm) {
  $$('.cta, .circle').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 8 + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 8 + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); });
  });
}

/* ---- Services slider ---- */
const track = $('#track'), prev = $('#prev'), next = $('#next');
const cardW = () => track.firstElementChild.getBoundingClientRect().width + 16;
const go = dir => track.scrollBy({ left: dir * cardW(), behavior: calm ? 'auto' : 'smooth' });
prev.addEventListener('click', () => go(-1));
next.addEventListener('click', () => go(1));
const updArrows = () => {
  prev.disabled = track.scrollLeft < 8;
  next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
};
track.addEventListener('scroll', updArrows, { passive: true });
track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
track.tabIndex = 0;
updArrows();

/* ---- Accordion (one open at a time) ---- */
$$('#acc .item').forEach(item => {
  $('button', item).addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('#acc .item').forEach(i => { i.classList.remove('open'); $('button', i).setAttribute('aria-expanded', 'false'); });
    if (open) { item.classList.add('open'); $('button', item).setAttribute('aria-expanded', 'true'); }
  });
});

/* ---- Location markers: [city, latitude, longitude] ----
   Add or remove cities here; they are placed automatically. */
const cities = [
  ['New York',40.7,-74],['Los Angeles',34,-118.2],['Chicago',41.9,-87.6],['Miami',25.8,-80.2],['Toronto',43.7,-79.4],['Vancouver',49.3,-123.1],
  ['Mexico City',19.4,-99.1],['São Paulo',-23.5,-46.6],['Buenos Aires',-34.6,-58.4],['Bogotá',4.7,-74.1],
  ['London',51.5,-0.1],['Paris',48.9,2.35],['Berlin',52.5,13.4],['Madrid',40.4,-3.7],['Milan',45.5,9.2],['Stockholm',59.3,18.1],['Warsaw',52.2,21],
  ['Istanbul',41,29],['Cairo',30,31.2],['Lagos',6.5,3.4],['Nairobi',-1.3,36.8],['Cape Town',-33.9,18.4],
  ['Dubai',25.2,55.3],['Mumbai',19.1,72.9],['Bengaluru',12.97,77.6],['Delhi',28.6,77.2],['Singapore',1.35,103.8],['Bangkok',13.75,100.5],
  ['Hong Kong',22.3,114.2],['Shanghai',31.2,121.5],['Seoul',37.6,127],['Tokyo',35.7,139.7],['Sydney',-33.9,151.2],['Melbourne',-37.8,145],['Auckland',-36.8,174.8]
];
/* the map image covers longitude -170…190 and latitude 80…-56 */
$('#map').insertAdjacentHTML('beforeend', cities.map(([c, lat, lon], i) =>
  `<span class="pin" tabindex="0" data-city="${c}" style="left:${((lon + 170) / 360 * 100).toFixed(2)}%;top:${((80 - lat) / 136 * 100).toFixed(2)}%;--d:${(i % 7) * 0.45}s"></span>`
).join(''));

/* ---- Modals ---- */
let lastFocus = null;
const openModal = id => {
  const m = $('#m-' + id);
  lastFocus = document.activeElement;
  m.classList.add('show');
  document.body.style.overflow = 'hidden';
  setMenu(false);
  setTimeout(() => { ($('input', m) || $('.x', m)).focus(); refract(); }, 80);
};
const closeModal = m => {
  m.classList.remove('show');
  document.body.style.overflow = '';
  const v = $('video', m); if (v) v.pause();
  if (lastFocus) lastFocus.focus();
};
$$('[data-open]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.plan) $('#t-plan').textContent = `You picked ${b.dataset.plan}. Coach Aravindh will review your goals and book a free 15-minute video call.`;
  openModal(b.dataset.open);
}));
$$('.modal').forEach(m => m.addEventListener('click', e => {
  if (e.target === m || e.target.closest('[data-close]')) closeModal(m);
}));
addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal.show').forEach(closeModal); });

/* Free-trial form: not connected to a backend yet (see README) */
$('#trial-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = new FormData(e.target).get('name').toString().trim();
  const done = $('#t-done');
  done.textContent = `Thanks, ${name}! This form isn't connected yet — link it to your email or booking system to receive requests.`;
  done.hidden = false;
  e.target.reset();
});

$('#yr').textContent = new Date().getFullYear();

/* ---- Liquid glass refraction ----
   Chrome and Edge can bend what's behind a panel with an SVG displacement map,
   so the edges of glass curve the background like a real lens.
   Safari and Firefox keep the frosted blur from the CSS. */
const lgEls = $$('[data-lg]');
const canRefract = /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'blur(1px)');
const NS = 'http://www.w3.org/2000/svg';
let lgSvg = null;
const lensMap = (w, h, r, edge) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'), img = cx.createImageData(w, h), p = img.data;
  const bx = w / 2 - r, by = h / 2 - r;
  let k = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2;
    const qx = Math.abs(px) - bx, qy = Math.abs(py) - by, sx = Math.sign(px) || 1, sy = Math.sign(py) || 1;
    let dist, nx, ny;
    if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = l - r; nx = qx / l * sx; ny = qy / l * sy; }
    else if (qx > qy) { dist = qx - r; nx = sx; ny = 0; }
    else { dist = qy - r; nx = 0; ny = sy; }
    let t = Math.min(Math.max(1 + dist / edge, 0), 1); t *= t;           // strongest right at the rim
    p[k++] = 128 - nx * t * 127; p[k++] = 128 - ny * t * 127; p[k++] = 128; p[k++] = 255;
  }
  cx.putImageData(img, 0, 0);
  return cv.toDataURL();
};
const refract = () => {
  if (!canRefract || calm) return;
  if (!lgSvg) {
    lgSvg = document.createElementNS(NS, 'svg');
    lgSvg.setAttribute('aria-hidden', 'true');
    lgSvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.appendChild(lgSvg);
  }
  lgEls.forEach((el, n) => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h || w * h > 360000 || el._lg === w + 'x' + h) return;
    el._lg = w + 'x' + h;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    const edge = Math.min(22, Math.min(w, h) * 0.5), amp = Math.min(28, edge * 1.3);
    const id = 'lg' + n;
    lgSvg.querySelector('#' + id)?.remove();
    lgSvg.insertAdjacentHTML('beforeend',
      `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">` +
      `<feImage href="${lensMap(w, h, r, edge)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="m" scale="${amp * 2}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    el.style.setProperty('--lg', `url(#${id})`);
  });
};
let rz;
refract();
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(refract, 200); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(refract);
}
