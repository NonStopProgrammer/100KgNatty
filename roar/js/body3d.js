/* ROAR — 3D anatomy viewer for the exercise guide.
   Model: Z-Anatomy (CC BY-SA 4.0), from BodyParts3D (CC BY 4.0), as packed by bodyguide.tech (CC BY-SA 4.0).
   Engine: three.js (MIT). Muscle groups, camera angles and model decoding follow bodyguide.tech. */
import * as T from './vendor/three.module.min.js';

const stage = document.querySelector('.xg-map');
const cv = stage && stage.querySelector('canvas');
if (cv && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })()) start();

function start() {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tip = stage.querySelector('.xg-tip'), bar = stage.querySelector('.xg-load i');

/* muscle group -> parts of the model (regex on part names), camera yaw (deg), framing height, target [x, y] */
const GROUPS = {
  neck:      { s: 'Sternocleidomastoid|Splenius|Semispinalis|Scalenus', yaw: -38, z: .32, at: [0, 1.46] },
  traps:     { s: 'Ascending part of trapezius|Transverse part of trapezius|Descending part of trapezius', yaw: 165, z: .46, at: [0, 1.35] },
  shoulders: { s: 'Clavicular part of deltoid|Acromial part of deltoid|Scapular spinal part of deltoid', yaw: -28, z: .44, at: [0, 1.36] },
  chest:     { s: 'Clavicular head of pectoralis|Sternocostal head of pectoralis|Abdominal part of pectoralis', yaw: -10, z: .42, at: [0, 1.29] },
  biceps:    { s: 'Long head of biceps brachii|Short head of biceps brachii|Brachialis', yaw: -14, z: .36, at: [.19, 1.19] },
  triceps:   { s: 'Long head of triceps|Lateral head of triceps|Medial head of triceps', yaw: 152, z: .36, at: [.19, 1.2] },
  forearms:  { s: 'Brachioradialis|Flexor carpi|Palmaris longus|Extensor carpi radialis|Extensor digitorum(?! longus| brevis)', yaw: -12, z: .36, at: [.26, .98] },
  abs:       { s: 'Rectus abdominis|Linea alba', hide: 'External abdominal oblique', yaw: -8, z: .44, at: [0, 1.09] },
  obliques:  { s: 'External abdominal oblique|Serratus anterior', yaw: -52, z: .46, at: [0, 1.12] },
  lats:      { s: 'Latissimus dorsi|Teres major', yaw: 160, z: .5, at: [0, 1.22] },
  lowback:   { s: 'Longissimus thoracis|Iliocostalis lumborum|Multifidus lumborum|Quadratus lumborum', hide: 'Latissimus|trapezius|Serratus posterior|Rhomboid', yaw: 172, z: .46, at: [0, 1.1] },
  glutes:    { s: 'Gluteus maximus|Gluteus medius', yaw: 155, z: .42, at: [0, .93] },
  hipflex:   { s: 'Psoas major|Iliacus', hide: 'Rectus abdominis|abdominal oblique|Linea alba|Pyramidalis|Inguinal|Sartorius|Rectus femoris|Tensor|Iliopectineal', yaw: -16, z: .42, at: [0, .99] },
  quads:     { s: 'Rectus femoris|Vastus lateralis|Vastus medialis', yaw: -12, z: .56, at: [0, .68] },
  hams:      { s: 'Long head of biceps femoris|Short head of biceps femoris|Semitendinosus|Semimembranosus', yaw: 166, z: .56, at: [0, .66] },
  adductors: { s: 'Adductor longus|Adductor brevis|Gracilis|Adductor magnus', yaw: -6, z: .48, at: [0, .74] },
  calves:    { s: 'gastrocnemius|Soleus|Calcaneal tendon', yaw: 166, z: .5, at: [0, .3] },
  shins:     { s: 'Tibialis anterior|Extensor digitorum longus|Fibularis longus', yaw: -18, z: .5, at: [0, .3] }
};
const ORGANS = /Oesophagus|Diaphragm|Thyroid gland|Suprarenal|Parotid|Submandibular|tonsil|Tonsil|Ureter|ventricle|atrium|coronary|interventricular|aort|Aort|artery|ulmonary|Brachiocephalic|vena cava|lobe of|Liver|Stomach|Duodenum|colon|appendix|Jejunum|Gallbladder|Spleen|Pancreas|Kidney|Urinary|bronch|gyrus|gyri|lobule|pole|Pons|Medulla|Midbrain|Tongue/;
const BONE_COL = [[/disc |meniscus|Meniscus|symphysis|[Cc]artilage/, '#9FB4BC'], [/ligament|membrane/, '#D9D0C0'], [/incisor|canine|molar/, '#F2EEE4'], [/eyeball/, '#E8E4DC'], [/Iris/, '#3B5868']];
const hx = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255);

/* ---------- load + decode ---------- */
async function load() {
  const r = await fetch(stage.dataset.model);
  if (!r.ok) throw Error(r.status);
  const total = +stage.dataset.size || +r.headers.get('content-length') || 2.9e6;
  const rd = r.body.getReader(), chunks = [];
  let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; bar.style.transform = `scaleX(${Math.min(got / total, 1)})`; }
  let b = new Uint8Array(got); { let o = 0; for (const c of chunks) { b.set(c, o); o += c.length; } }
  if (b[0] === 0x22) { /* JSON string of base64: the host serves .json as a page file */
    const s = atob(JSON.parse(new TextDecoder().decode(b)));
    b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  }
  if (b[0] === 0x1f && b[1] === 0x8b) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n = new DataView(b.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), o = 4 + n;
  let base = 0;
  for (const L of H.L) {
    const N = L.nv, P = new Float32Array(N * 3), p = o + L.p;
    for (let a = 0; a < 3; a++) {
      let s = 0;
      for (let i = 0; i < N; i++) {
        const j = p + a * N + i, k = b[j] | b[j + 3 * N] << 8 | b[j + 6 * N] << 16;
        s += (k >>> 1) ^ -(k & 1);
        const v = s / 65535 * H.sp + H.lo[a];
        if (a == 0) P[i * 3] = v; else if (a == 1) P[i * 3 + 2] = -v; else P[i * 3 + 1] = v - .86;
      }
    }
    const M = L.nf * 3, I = new Uint32Array(M), q = o + L.i;
    let hi = 0;
    for (let i = 0; i < M; i++) { const k = b[q + i] | b[q + M + i] << 8 | b[q + 2 * M + i] << 16, x = hi - k; I[i] = x; if (x == hi) hi++; }
    const S = new Float32Array(N);
    let c = 0; L.st = [];
    L.cn.forEach((m, k) => { L.st.push(c); S.fill(base + k, c, c + m); c += m; });
    L.base = base; base += L.cn.length;
    const g = L.g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('sid', new T.BufferAttribute(S, 1));
    g.setAttribute('ao', new T.BufferAttribute(b.slice(o + L.a, o + L.a + N), 1, true));
    g.setIndex(new T.BufferAttribute(I, 1));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    L.P = P;
  }
  H.n = base;
  return H;
}

/* ---------- shaders: dark studio, warm key, orange rim ---------- */
const VS = `attribute float sid,ao;uniform sampler2D tC,tS,tA;uniform float uN;
varying vec3 vN,vP,vV;varying float vA;varying vec4 vC,vS,vX;
void main(){float u=(sid+.5)/uN;vC=texture2D(tC,vec2(u,.5));vS=texture2D(tS,vec2(u,.5));vX=texture2D(tA,vec2(u,.5));
vP=position;vA=ao;vec4 m=modelViewMatrix*vec4(position,1.);vV=m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}`;
const FS = `precision highp float;uniform float uK,uT,uSel;
varying vec3 vN,vP,vV;varying float vA;varying vec4 vC,vS,vX;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 if(vS.g>.5)discard;
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(-vV),c=vC.rgb;float hi=vS.r,hv=vS.b,ao=vA,sp;
 if(uK<.5){ /* muscle: fibres along the main direction, pale tendons */
  vec3 x=normalize(vX.xyz);float t=dot(vP,x);
  float f=ns((vP-x*t)*1500.+x*t*45.),f2=ns((vP-x*t)*520.+x*t*18.);
  c*=.78+.32*f+.16*f2;c=mix(c,vec3(.86,.80,.72)*(.85+.2*f),vC.a);
  ao=mix(.30,1.,pow(ao,.62));sp=.30;
  float dim=uSel*(1.-hi)*(1.-hv*.45);
  c=mix(c,mix(vec3(dot(c,vec3(.33))),c,.55)*.62,dim);
  vec3 hot=mix(vec3(1.,.36,.12),vec3(1.,.55,.25),f);
  c=mix(c,hot,hi*.78);c=mix(c,c*1.1+vec3(.07,.025,0.),hv*(1.-hi));
 }else{ /* bone and the rest */
  ao=mix(.26,1.,pow(ao,.55));sp=.22;c*=.72;
 }
 c=pow(c,vec3(2.2));
 vec3 L1=normalize(vec3(-.55,.75,.62)),L2=normalize(vec3(.85,.25,-.45)),HH=normalize(L1+V);
 float k=max(dot(N,L1),0.),k2=max(dot(N,L2),0.),fr=pow(1.-max(dot(N,V),0.),2.6);
 vec3 o=c*(mix(vec3(.05,.05,.06),vec3(.20,.19,.20),N.y*.5+.5)*ao+vec3(1.,.93,.85)*k*.95*mix(.5,1.,ao));
 o+=c*vec3(1.,.42,.16)*k2*.9;
 o+=sp*pow(max(dot(N,HH),0.),42.)*ao*vec3(1.,.95,.9);
 o+=fr*ao*mix(vec3(.55,.22,.08)*.55,vec3(1.,.45,.15),hi);
 o+=vec3(1.,.38,.12)*hi*(.10+.06*sin(uT*3.2));
 o=o/(1.+.18*o);
 gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);
}`;

/* ---------- scene ---------- */
const re = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
re.setClearAlpha(0);
re.outputColorSpace = T.LinearSRGBColorSpace;
const sc = new T.Scene(), G = new T.Group(), cam = new T.PerspectiveCamera(20, 1, .2, 20);
sc.add(G);
let W = 1, Hh = 1, H = null, St, tS, own = [], muscles, ready = false;
const phone = () => innerWidth < 701;
function size() {
  const r = stage.getBoundingClientRect();
  W = Math.max(1, r.width); Hh = Math.max(1, r.height);
  re.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  re.setSize(W, Hh, false);
  cam.aspect = W / Hh; cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe(stage);
size();

function init() {
  const U = { uT: { value: 0 }, uSel: { value: 0 }, uN: { value: H.n }, tC: {}, tS: {}, tA: {} };
  const tx = (a, f) => { const t = new T.DataTexture(a, H.n, 1, T.RGBAFormat, f); t.needsUpdate = true; return t; };
  const C = new Float32Array(H.n * 4), A = new Float32Array(H.n * 4);
  St = new Uint8Array(H.n * 4);
  H.L.forEach((L, li) => L.names.forEach((n, k) => {
    const i = (L.base + k) * 4;
    let c, tendon = 0;
    if (li == 0) {
      const v = (Math.sin(k * 12.9898) * 43758.5) % 1;
      c = hx('#A3352B').map((x, j) => x * (1 + v * [.10, .16, .14][j]));
      if (/apon|tendon|tract|ligament|tarsus|Linea|arch|fascia/i.test(n)) tendon = 1;
      /* main direction of the muscle, for the fibres */
      const s = L.st[k], m = L.cn[k], P = L.P, c0 = [0, 0, 0], Q = [0, 0, 0, 0, 0, 0];
      for (let q = s; q < s + m; q++) for (let a = 0; a < 3; a++) c0[a] += P[q * 3 + a] / m;
      for (let q = s; q < s + m; q++) { const x = P[q * 3] - c0[0], y = P[q * 3 + 1] - c0[1], z = P[q * 3 + 2] - c0[2]; Q[0] += x * x; Q[1] += x * y; Q[2] += x * z; Q[3] += y * y; Q[4] += y * z; Q[5] += z * z; }
      let v0 = [.3, 1, .2];
      for (let q = 0; q < 24; q++) { const w = [Q[0] * v0[0] + Q[1] * v0[1] + Q[2] * v0[2], Q[1] * v0[0] + Q[3] * v0[1] + Q[4] * v0[2], Q[2] * v0[0] + Q[4] * v0[1] + Q[5] * v0[2]], l = Math.hypot(...w) || 1; v0 = w.map(x => x / l); }
      A.set(v0, i);
    } else {
      c = hx((BONE_COL.find(x => x[0].test(n)) || [0, '#E3D6BE'])[1]);
      if (ORGANS.test(n)) St[i + 1] = 255;
    }
    C.set([...c, tendon], i);
  }));
  U.tC.value = tx(C, T.FloatType); U.tA.value = tx(A, T.FloatType); U.tS.value = tS = tx(St, T.UnsignedByteType);
  H.L.forEach((L, i) => {
    const m = L.m = new T.Mesh(L.g, new T.ShaderMaterial({ uniforms: { ...U, uK: { value: i } }, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide }));
    G.add(m);
  });
  H.U = U;
  muscles = H.L[0];
  /* which group owns each muscle part, and each group's centre */
  for (const [id, g] of Object.entries(GROUPS)) {
    const rx = new RegExp(g.s);
    g.ids = [];
    muscles.names.forEach((n, q) => { if (rx.test(n)) { g.ids.push(q); if (!own[q]) own[q] = id; } });
    g.hideRx = g.hide && new RegExp(g.hide);
    let x = 0, y = 0, z = 0, c = 0;
    for (const q of g.ids) for (let v = muscles.st[q]; v < muscles.st[q] + muscles.cn[q]; v += 5) { x += Math.abs(muscles.P[v * 3]); y += muscles.P[v * 3 + 1]; z += muscles.P[v * 3 + 2]; c++; }
    g.mid = c ? [x / c, y / c, z / c] : [0, 0, 0];
  }
}

/* ---------- state ---------- */
let cur = null, hov = null, yaw = -.35, ty = null, vyaw = 0, dragging = null, live = 0, wide = 0;
const view = { y: 0, z: 1.9 }, vT = { y: 0, z: 1.9 }, tgt = new T.Vector3(), v = new T.Vector3();
let foc = 0, fT = 0;
const full = () => 1.96;

function paint() {
  if (!H) return;
  const g = cur && GROUPS[cur], hg = hov && hov !== cur && GROUPS[hov];
  for (let i = 0; i < St.length; i += 4) { St[i] = 0; St[i + 2] = 0; }
  H.L.forEach((L, li) => L.names.forEach((n, q) => {
    const i = (L.base + q) * 4;
    St[i + 1] = (li == 1 && ORGANS.test(n)) || (g && g.hideRx && g.hideRx.test(n)) ? 255 : 0;
  }));
  g && g.ids.forEach(q => St[(muscles.base + q) * 4] = 255);
  hg && hg.ids.forEach(q => St[(muscles.base + q) * 4 + 2] = 255);
  tS.needsUpdate = true;
  H.U.uSel.value = g ? 1 : 0;
}
function aim() {
  const g = cur && GROUPS[cur];
  if (!g || wide) { vT.y = 0; vT.z = full(); fT = 0; if (g) ty = norm(g.yaw); return; }
  vT.y = g.at[1] - .86;
  vT.z = g.z * (phone() ? 2.5 : 2.15);
  tgt.set(g.at[0], g.at[1] - .86, 0);
  fT = 1;
  ty = norm(g.yaw);
}
const norm = d => { let t = d * Math.PI / 180; return t + Math.round((yaw - t) / 6.2832) * 6.2832; };

function select(id) {
  if (!GROUPS[id]) return;
  cur = id;
  if (!H) return;
  paint(); aim();
  stage.querySelector('.xg-zoom')?.setAttribute('aria-pressed', !!wide);
}

/* ---------- picking ---------- */
const ray = new T.Raycaster();
function pick(x, y) {
  if (!H) return null;
  ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / Hh * 2), cam);
  const sid = muscles.g.attributes.sid.array;
  for (const r of ray.intersectObject(muscles.m)) {
    const q = sid[r.face.a] - muscles.base;
    if (St[(muscles.base + q) * 4 + 1]) continue;
    let z = own[q];
    if (z === 'obliques') { const l = G.worldToLocal(r.point.clone()); if (Math.abs(l.x) < .058 && l.z > 0) z = 'abs'; }
    if (z) return { z, p: r.point };
    const l = G.worldToLocal(r.point.clone());
    let b = null, bd = .12;
    for (const [id, g] of Object.entries(GROUPS)) { const d = Math.hypot(Math.abs(l.x) - g.mid[0], l.y - g.mid[1], l.z - g.mid[2]); if (d < bd) { bd = d; b = id; } }
    return b ? { z: b, p: r.point } : null;
  }
  return null;
}
const name = id => (window.ROAR_EX?.MUS.find(m => m.id === id) || {}).n || id;
function showTip(id, x, y) {
  if (!id) { tip.classList.remove('on'); return; }
  tip.textContent = name(id);
  tip.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  tip.classList.add('on');
}

cv.addEventListener('pointerdown', e => {
  dragging = { x: e.clientX, y: e.clientY, m: 0, t: performance.now() };
  cv.setPointerCapture(e.pointerId);
  live = performance.now();
});
cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (dragging) {
    const dx = e.clientX - dragging.x;
    dragging.m += Math.abs(dx) + Math.abs(e.clientY - dragging.y);
    dragging.x = e.clientX; dragging.y = e.clientY;
    if (dragging.m > 6) { yaw += dx * .0095; vyaw = dx * .55; ty = null; cv.classList.add('grab'); showTip(null); }
    live = performance.now();
    return;
  }
  if (e.pointerType !== 'mouse') return;
  const h = pick(x, y), z = h && h.z;
  if (z !== hov) { hov = z; paint(); }
  cv.style.cursor = z ? 'pointer' : 'grab';
  showTip(z, x, y);
});
const end = e => {
  if (!dragging) return;
  const moved = dragging.m > 6;
  dragging = null; cv.classList.remove('grab');
  if (moved) return;
  const r = cv.getBoundingClientRect(), h = pick(e.clientX - r.left, e.clientY - r.top);
  if (h) { wide = 0; window.RoarGuide?.select(h.z, true); }
};
cv.addEventListener('pointerup', end);
cv.addEventListener('pointercancel', () => { dragging = null; cv.classList.remove('grab'); });
cv.addEventListener('pointerleave', () => { if (hov) { hov = null; paint(); } showTip(null); });
cv.addEventListener('keydown', e => {
  if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); ty = null; vyaw = e.key === 'ArrowLeft' ? -2.6 : 2.6; live = performance.now(); }
});
stage.querySelector('.xg-zoom')?.addEventListener('click', e => { wide = wide ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!wide); aim(); });
stage.querySelector('.xg-turn')?.addEventListener('click', () => { ty = yaw + Math.PI; live = performance.now(); });

/* ---------- loop, only while on screen ---------- */
let vis = false, raf = 0, t0 = 0, born = 0;
const mix = (a, b, k) => a + (b - a) * k;
function frame(t) {
  raf = vis ? requestAnimationFrame(frame) : 0;
  const dt = Math.min((t - (t0 || t)) / 1000, .05); t0 = t;
  if (!H) return;
  if (!born) born = t;
  const k = 1 - Math.exp(-dt * (RM ? 60 : 4.6));
  foc = mix(foc, fT, k);
  if (ty != null && !dragging) {
    yaw = mix(yaw, ty + (RM ? 0 : Math.sin((t - born) / 2000) * .09), k);
  } else if (!dragging) {
    yaw += vyaw * dt; vyaw *= Math.exp(-dt * 3);
    if (!RM && t - live > 2600 && Math.abs(vyaw) < .05) { const g = cur && GROUPS[cur]; if (g) ty = norm(g.yaw); }
  }
  view.y = mix(view.y, vT.y, k); view.z = mix(view.z, vT.z, k);
  G.rotation.y = yaw; G.updateMatrixWorld();
  v.copy(tgt).applyMatrix4(G.matrixWorld);
  const cx = foc * v.x, di = view.z / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect * 1.35);
  cam.position.set(cx, view.y, di);
  cam.lookAt(cx, view.y, 0);
  cam.updateMatrixWorld();
  H.U.uT.value = t / 1000;
  re.render(sc, cam);
}
new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) { t0 = 0; raf = requestAnimationFrame(frame); } }).observe(stage);

/* ---------- start loading when the section gets close ---------- */
const go = async () => {
  try {
    H = await load();
    init();
    ready = true;
    stage.classList.add('ready');
    cur = window.RoarGuide?.current || cur || 'chest';
    paint(); aim();
    yaw = norm(GROUPS[cur].yaw) - 1.1; view.z = full(); view.y = 0;
  } catch (err) {
    stage.classList.add('failed');
    console.warn('3D body could not load', err);
  }
};
const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '900px 0px' });
io.observe(stage);

window.RoarBody = { select };
stage.classList.add('webgl');
}
