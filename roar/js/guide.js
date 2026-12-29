/* ROAR — exercise guide: body map + muscle details. Data lives in js/exercises.js */
{
const D = window.ROAR_EX, root = document.getElementById('xg');
if (D && root) {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EQ = { h: 'At home', d: 'Dumbbells', g: 'Gym' };
const byId = Object.fromEntries(D.MUS.map(m => [m.id, m]));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---- Body map: right half of each muscle is drawn, the left half is mirrored ---- */
const SIL = 'M100 8C112 8 118 18 118 30C118 42 112 50 108 52L108 58C118 62 130 66 140 70C152 74 157 88 155 104L157 150C159 172 159 194 155 212C153 222 151 230 147 232C141 232 139 226 141 214L140 158L133 112L129 150C131 170 133 186 131 200C139 230 139 270 133 300C131 312 131 318 129 326C133 350 131 380 125 404C127 414 131 420 127 425L110 425C108 400 108 370 110 330C108 318 108 310 108 300L104 240L100 236Z';
const ARM = { up: 'M128 68C144 68 154 80 152 98L148 112C142 102 134 96 126 92C126 84 126 76 128 68Z',
  arm: 'M148 114C154 126 154 142 150 152L140 152C137 140 136 126 140 112Z',
  fore: 'M150 158C156 174 156 192 152 210L144 210C140 192 138 174 140 158Z' };
const FRONT = [
  ['neck', 'M100 50L108 52L110 64L100 66Z'], ['traps', 'M110 60L126 68L112 70Z'],
  ['shoulders', ARM.up], ['chest', 'M101 74L124 72C130 82 132 98 124 108C116 113 108 113 101 110Z'],
  ['biceps', ARM.arm], ['forearms', ARM.fore],
  ['abs', 'M102 114H115V130H102Z'], ['abs', 'M102 133H115V149H102Z'], ['abs', 'M102 152H115V168H102Z'], ['abs', 'M102 171H115L113 198L102 202Z'],
  ['obliques', 'M119 112C127 120 129 142 127 168L120 192L118 170L118 114Z'],
  ['hipflex', 'M116 196L127 189L130 204L119 214Z'],
  ['quads', 'M120 216L131 206C138 232 138 264 131 298L113 302C107 272 107 242 113 220Z'],
  ['adductors', 'M102 214L111 218C107 242 107 262 109 282L103 272C101 252 101 232 102 214Z'],
  ['shins', 'M112 324L120 324C121 352 119 380 117 404L112 404C110 380 110 352 112 324Z'],
  ['calves', 'M122 324C130 338 130 366 124 396L120 396C122 366 122 344 122 324Z']
];
const BACK = [
  ['neck', 'M100 50L108 52L109 60L100 62Z'], ['traps', 'M100 58L110 58L134 70L120 82L106 114L100 116Z'],
  ['shoulders', ARM.up], ['lats', 'M108 112L122 86C134 100 136 128 126 158L110 170Z'],
  ['triceps', ARM.arm], ['forearms', ARM.fore],
  ['lowback', 'M100 120L105 118L110 172L113 194L100 198Z'],
  ['glutes', 'M100 200L114 194C130 200 135 222 126 236C116 242 106 238 100 232Z'],
  ['hams', 'M103 242L126 240C132 264 130 290 124 306L109 306C104 286 102 264 103 242Z'],
  ['calves', 'M110 326L126 326C133 344 131 368 123 388L112 388C106 368 106 344 110 326Z']
];
const MIR = 'matrix(-1 0 0 1 200 0)';
const fig = (list, dx, label) => `<g transform="translate(${dx} 0)">
  <path d="${SIL}" class="sil"/><path d="${SIL}" class="sil" transform="${MIR}"/>
  <ellipse cx="100" cy="30" rx="17" ry="21" class="head"/>
  ${list.map(([m, d]) => `<path d="${d}" class="mu" data-m="${m}"/><path d="${d}" class="mu" data-m="${m}" transform="${MIR}"/>`).join('')}
  <text x="100" y="446" class="lbl">${label}</text></g>`;
const map = root.querySelector('.xg-map svg.flat');
map.innerHTML = `<defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a5c"/><stop offset="1" stop-color="#e2440f"/></linearGradient>
  <filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  ${fig(FRONT, 0, 'Front')}${fig(BACK, 210, 'Back')}`;

/* ---- Muscle chips ---- */
const chips = root.querySelector('.xg-chips');
chips.innerHTML = D.MUS.map(m => `<button class="chip glass-c" data-m="${m.id}" aria-pressed="false">${esc(m.n)}</button>`).join('');

/* ---- Details ---- */
const info = root.querySelector('.xg-info');
let cur = null, eqf = 'all';
const exCard = id => {
  const e = D.EX[id]; if (!e) return '';
  return `<article class="xc">
    <div class="xc-pic"><img src="images/ex/${id}.webp" alt="${esc(e[0])}, start and finish positions" loading="lazy" width="720" height="260"></div>
    <div class="xc-body"><div class="xc-h"><h5>${esc(e[0])}</h5><span class="eq eq-${e[2]}">${EQ[e[2]]}</span></div><p>${esc(e[1])}</p></div>
  </article>`;
};
const renderEx = () => {
  const m = byId[cur];
  const list = m.ex.filter(id => D.EX[id] && (eqf === 'all' || D.EX[id][2] === eqf));
  const grid = info.querySelector('.xg-grid');
  grid.innerHTML = list.map(exCard).join('') || '<p class="muted">No exercises with this equipment for this muscle.</p>';
  if (!calm) [...grid.children].forEach((c, i) => { c.style.setProperty('--i', i); c.classList.add('xin'); });
};
const render = () => {
  const m = byId[cur];
  const counts = { all: m.ex.length, h: 0, d: 0, g: 0 };
  m.ex.forEach(id => D.EX[id] && counts[D.EX[id][2]]++);
  if (eqf !== 'all' && !counts[eqf]) eqf = 'all';
  info.innerHTML = `
    <div class="xg-top xin" style="--i:0">
      <p class="eyebrow">${m.v === 'back' ? 'Back of the body' : 'Front of the body'}</p>
      <h3>${esc(m.n)}</h3>
      <p class="line">${esc(m.line)}</p>
    </div>
    <p class="does xin" style="--i:1"><b>What it does.</b> ${esc(m.does)}</p>
    <div class="parts xin" style="--i:2">${m.parts.map(([a, b]) => `<div class="part glass-c"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
    <div class="seg glass-c xin" style="--i:3" role="group" aria-label="Filter by equipment">
      ${['all', 'h', 'd', 'g'].map(k => `<button data-eq="${k}" aria-pressed="${eqf === k}" ${counts[k] ? '' : 'disabled'}>${k === 'all' ? 'All' : EQ[k]}<i>${counts[k]}</i></button>`).join('')}
    </div>
    <div class="xg-grid"></div>
    <div class="xg-foot xin" style="--i:4">
      <div class="stretch"><span class="k">Stretch</span><h5>${esc(m.st[0])}</h5><p>${esc(m.st[1])}</p></div>
      <div class="mistakes"><span class="k">Common mistakes</span>
        <ul>${m.no.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul></div>
    </div>`;
  renderEx();
};
const select = (id, scroll) => {
  if (!byId[id]) return;
  cur = id;
  map.querySelectorAll('.mu').forEach(p => p.classList.toggle('on', p.dataset.m === id));
  chips.querySelectorAll('.chip').forEach(c => {
    const on = c.dataset.m === id; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on);
    if (on && scroll) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  });
  render();
  window.RoarGuide.current = id;
  window.RoarBody?.select(id);
};
window.RoarGuide = { select, current: null };

map.addEventListener('click', e => { const p = e.target.closest('.mu'); if (p) select(p.dataset.m, true); });
map.addEventListener('pointerover', e => {
  const p = e.target.closest('.mu');
  map.querySelectorAll('.mu').forEach(x => x.classList.toggle('hov', !!p && x.dataset.m === p.dataset.m));
});
map.addEventListener('pointerleave', () => map.querySelectorAll('.mu.hov').forEach(x => x.classList.remove('hov')));
chips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) select(c.dataset.m, true); });
info.addEventListener('click', e => {
  const b = e.target.closest('[data-eq]'); if (!b || b.disabled) return;
  eqf = b.dataset.eq;
  info.querySelectorAll('[data-eq]').forEach(x => x.setAttribute('aria-pressed', x === b));
  renderEx();
});
select('chest');
}
}
