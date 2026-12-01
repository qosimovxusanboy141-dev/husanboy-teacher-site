/* ==========================================================================
   HUSANBOY TEACHER — LIVE MENTOR 3D + INTERACTIVE 3D BOOK  (hub3d.js)
   Three.js (WebGL) + GSAP · 60 FPS · zaxira: hub/hub.js
   Qosimov Husanboy Madaminjon o'g'li — © Husanboy Teacher.
   Telegram @Qosimov_Xusanboy · Instagram xusanboy__qosimov · +998 88 997 77 46
   Ruxsatsiz nusxalash va tarqatish taqiqlanadi.
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';

const CFG = window.HUB_CFG || {};
const ASSET_ROOT = CFG.assets || '';
const root = document.getElementById('bookhub');

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (_) { return false; }
}
function loadV1() {
  if (window.__bhV1) return; window.__bhV1 = true;
  const s = document.createElement('script'); s.src = ASSET_ROOT + 'hub/hub.js'; s.defer = true; document.body.appendChild(s);
}

if (root && (!webglOK() || !window.gsap || CFG.forceV1 || /[?&]hub=v1/.test(location.search))) loadV1();
else if (root) { try { init(); } catch (err) { console.error('[hub3d]', err); root.classList.remove('bh-3d'); loadV1(); } }

function init() {
  'use strict';
  const gsap = window.gsap;
  root.classList.add('bh-3d');
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = CFG.base || '';
  const EXT = !!CFG.external;
  const U = (h) => (/^(https?:|tel:)/.test(h) ? h : BASE + h);
  const A1 = ASSET_ROOT + 'assets/hub/';
  const A3 = ASSET_ROOT + 'assets/hub3d/';
  const isMobile = () => root.clientWidth <= 820;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const SAFARI = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
  const VEXT = (() => { const v = document.createElement('video');
    if (!SAFARI && v.canPlayType('video/webm; codecs="vp9"') === 'probably') return '.webm';
    return v.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm'; })();
  const blobSrc = (url) => (window.fetch && window.URL
    ? fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)).catch(() => url)
    : Promise.resolve(url));
  const ic = (id, cls = 'bh-i') => `<svg class="${cls}"><use href="#bh-ic-${id}"/></svg>`;
  let mode = 'mentor';
  function setMode(m) { mode = m; root.dataset.mode = m; }

  /* ------------------------------------------------------------------------
     0. QURILMA DARAJASI — eski/kuchsiz telefonda avtomatik yengil rejim
        hi:  kompyuter — 1080p video, 2560px kadr, to'liq effektlar
        mid: telefon/planshet — 720p video, 2560px kadr
        lite: eski telefon, kam xotira, "Trafikni tejash", sekin internet —
              video yuklanmaydi (faqat tiniq kadrlar orasida silliq o'tish),
              zarrachalar yo'q, pixel ratio 1.
     ------------------------------------------------------------------------ */
  const TIER = (() => {
    const q = /[?&]tier=(hi|mid|lite)/.exec(location.search); if (q) return q[1];
    if (CFG.tier) return CFG.tier;
    const nav = navigator, con = nav.connection || {}, mem = nav.deviceMemory || 4, cores = nav.hardwareConcurrency || 4;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (con.saveData || /(^|-)2g$/.test(con.effectiveType || '') || mem <= 2 || cores <= 2) return 'lite';
    if (touch && (mem <= 3 || cores <= 4)) return 'lite';
    try { const gl = document.createElement('canvas').getContext('webgl'); if (gl) {
      if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096) return 'lite';
      const di = gl.getExtension('WEBGL_debug_renderer_info'), rn = di ? String(gl.getParameter(di.UNMASKED_RENDERER_WEBGL)) : '';
      const lose = gl.getExtension('WEBGL_lose_context'); lose && lose.loseContext();
      if (/swiftshader|llvmpipe|software|mali-4|adreno \(tm\) [23]\d\d\b|powervr sgx/i.test(rn)) return 'lite';   // dasturiy/eski GPU
    } } catch (_) {}
    return touch || root.clientWidth <= 820 ? 'mid' : 'hi';
  })();
  root.dataset.tier = TIER;
  const LITE = TIER === 'lite';

  /* ------------------------------------------------------------------------
     1. CONTENT — 5 varoq, 10 bet (mavjud saytga ulangan)
     ------------------------------------------------------------------------ */
  const L = (label, href, sub) => ({ t: 'page', label, href, sub });
  const LAB = (label, tab, sub) => ({ t: 'lab', label, tab, sub });
  const SPREADS = [
    [
      { id: 'ielts', icon: 'award', kick: 'IELTS · CEFR', title: 'IELTS 8+ &amp; <em>Multilevel</em>',
        desc: 'Band 8.0+ va CEFR C1 uchun 7 ta flagship dastur — barcha ko‘nikmalar bitta tizimda.',
        stat: ['7', 'flagship dastur'],
        list: ['IELTS 8+ to‘liq dasturi va strategiyalar', 'Multilevel Writing va Speaking', '450 kunlik lug‘at, 500 ta suhbat'],
        items: [
          L('IELTS 8+ To‘liq Dasturi', 'library/ielts/ielts-8-plus.html', 'Band 8.0+'),
          L('450 Kunlik Lug‘at Testi', 'library/vocab/test-450.html', 'A1–C1 · 80%'),
          L('450 Kunlik So‘z Darslari', 'library/vocab/kunlik-450.html', 'A1–C1 · Audio'),
          L('Multilevel Speaking: 40 savol', 'library/speaking/multilevel-40.html', 'B1–C1'),
          L('Multilevel Writing', 'library/writing/multilevel.html', 'Task 1 & 2 · 12 mock'),
          L('500 ta Kundalik Suhbat', 'library/speaking/suhbat-500.html', '20 mavzu · Audio'),
          L('Kundalik Iboralar (30+)', 'library/vocab/iboralar-30.html', 'B1–C1')
        ] },
      { id: 'reading', icon: 'read', kick: 'A1 → C1', title: 'A1–C1 <em>Reading</em> bazasi',
        desc: '60 ta interaktiv matn, savollar va tahlillar — Starterdan Upper-Intermediategacha.',
        stat: ['60', 'interaktiv matn'],
        list: ['CEFR / Multilevel 5 part formati', 'IELTS Reading: 6 daraja', 'Har matnda tahlil va izoh'],
        items: [
          LAB('Interaktiv Reading', 'reading', 'Trenajyor'),
          L('CEFR Reading · Starter', 'library/cefr-reading/starter.html', 'A1'),
          L('CEFR Reading · Elementary', 'library/cefr-reading/elementary.html', 'A2'),
          L('CEFR Reading · Pre-Int', 'library/cefr-reading/pre-intermediate.html', 'B1'),
          L('CEFR Reading · Intermediate', 'library/cefr-reading/intermediate.html', 'B1+'),
          L('CEFR Reading · Upper-Int', 'library/cefr-reading/upper-intermediate.html', 'B2'),
          L('Reading · Beginner', 'library/reading/beginner.html', 'IELTS'),
          L('Reading · Starter', 'library/reading/starter.html', 'IELTS'),
          L('Reading · Elementary', 'library/reading/elementary.html', 'IELTS'),
          L('Reading · Pre-Int', 'library/reading/pre-intermediate.html', 'IELTS'),
          L('Reading · Intermediate', 'library/reading/intermediate.html', 'IELTS'),
          L('Reading · Upper-Int', 'library/reading/upper-intermediate.html', 'IELTS')
        ] }
    ],
    [
      { id: 'writing', icon: 'pen', kick: 'Yozuv', title: 'Writing &amp; <em>Essay</em> Lab',
        desc: 'Task 1 / Task 2 shablonlari, kuchli namunalar va baholash mezonlari bo‘yicha tekshiruv.',
        stat: ['12', 'mock writing'],
        list: ['IELTS Task 1 va Task 2 shablonlari', 'Multilevel 12 ta mock to‘plami', 'Daraja bo‘yicha 5 ta darslik'],
        items: [
          LAB('Writing kutubxonasi', 'writing', 'Shablon + tekshiruv'),
          L('Multilevel Writing', 'library/writing/multilevel.html', '12 mock'),
          L('Writing · Starter', 'library/writing/starter.html', 'A1'),
          L('Writing · Elementary', 'library/writing/elementary.html', 'A2'),
          L('Writing · Pre-Int', 'library/writing/pre-intermediate.html', 'B1'),
          L('Writing · Intermediate', 'library/writing/intermediate.html', 'B1+'),
          L('Writing · Upper-Int', 'library/writing/upper-intermediate.html', 'B2')
        ] },
      { id: 'grammar', icon: 'layers', kick: 'Grammatika', title: 'Grammar &amp; <em>12 zamon</em>',
        desc: 'Zamonlar, noto‘g‘ri fe’llar va tipik grammatik tuzoqlar bo‘yicha interaktiv trenajyor.',
        stat: ['12', 'zamon'],
        list: ['12 zamon: formula va misollar', 'Noto‘g‘ri fe’llar jadvali', 'Grammar Traps — tipik xatolar'],
        items: [
          LAB('12 Zamon', 'tenses', 'Formula va misol'),
          LAB('Noto‘g‘ri fe’llar', 'verbs', 'Jadval + mashq'),
          LAB('Grammar Traps', 'errors', 'Tipik xatolar')
        ] }
    ],
    [
      { id: 'speaking', icon: 'mic', kick: 'Nutq', title: 'Speaking · <em>40 savol</em>',
        desc: 'Multilevel Part 1–3 savollari, namuna javoblar va ovozli mashqlar.',
        stat: ['40', 'imtihon savoli'],
        list: ['Part 1, 1.2, 2 va 3 savollari', 'Namuna javob va talaffuz', '500 ta kundalik suhbat'],
        items: [
          LAB('Speaking mashqi', 'speaking', 'Ovozli'),
          L('Multilevel Speaking: 40 savol', 'library/speaking/multilevel-40.html', 'B1–C1'),
          L('500 ta Kundalik Suhbat', 'library/speaking/suhbat-500.html', 'Audio')
        ] },
      { id: 'listening', icon: 'head', kick: 'Eshitish', title: 'Listening &amp; <em>Dictation</em>',
        desc: 'Audio diktantlar, transkripsiya va IELTS Map Labeling mashqlari.',
        stat: ['19K+', 'MP3 audio'],
        list: ['CEFR diktant — eshit va yoz', 'Listening savollari', 'IELTS Map Labeling'],
        items: [
          LAB('CEFR Dictation', 'dictation', 'Eshit va yoz'),
          LAB('Listening', 'listening', 'Savollar'),
          LAB('Map Labeling', 'map', 'IELTS')
        ] }
    ],
    [
      { id: 'sprint', icon: 'zap', kick: 'O‘yin · 60s', title: 'Word <em>Sprint</em>',
        desc: '60 soniyada maksimal so‘z: tezkor lug‘at o‘yini va aylanadigan flashcards.',
        stat: ['60s', 'tezkor raund'],
        list: ['Shaxsiy rekord saqlanadi', 'Flashcards: kartani aylantiring', '450 kunlik so‘z darslari'],
        items: [
          LAB('Word Sprint (60s)', 'sprint', 'Rekord'),
          LAB('Flashcards', 'flashcards', '3D kartalar'),
          L('450 Kunlik So‘z Darslari', 'library/vocab/kunlik-450.html', 'Audio')
        ] },
      { id: 'test', icon: 'target', kick: 'Diagnostika', title: 'Daraja testi &amp; <em>ball</em>',
        desc: '15 daqiqalik CEFR/IELTS diagnostika, mini-mock va ball kalkulyatori.',
        stat: ['15', 'daqiqa'],
        list: ['Daraja testi va sertifikat', '15 daqiqalik Mini-Mock', 'CEFR / IELTS ball kalkulyatori'],
        items: [
          LAB('Daraja testi', 'placement', 'Sertifikat bilan'),
          LAB('15 daq Mini-Mock', 'mock', 'Imtihon formati'),
          LAB('Ball kalkulyatori', 'calc', 'CEFR / IELTS')
        ] }
    ],
    [
      { id: 'cabinet', icon: 'qr', kick: 'Tizim', title: '450 kunlik <em>tizim</em> &amp; QR kabinet',
        desc: 'Shaxsiy progress, kunlik reja va ota-ona nazorati — oflayn ilova bilan birga.',
        stat: ['450', 'kunlik reja'],
        list: ['QR-kod orqali kabinetga kirish', 'Telegram orqali ota-ona nazorati', 'XP va streak — har kungi intizom'],
        items: [
          { t: 'progress', label: 'Mening progressim', sub: 'XP · streak' },
          L('Shaxsiy kabinet', 'cabinet/index.html', 'Login / QR')
        ] },
      { id: 'enroll', icon: 'send', kick: 'Aloqa', title: 'Bepul <em>1-sinov</em> darsi',
        desc: 'Ism va telefon raqamingizni qoldiring — ustoz Telegram orqali bog‘lanadi.',
        stat: ['0', 'so‘m · 1-dars'],
        list: ['General English, Multilevel, IELTS, Kids', 'Daraja aniqlanadi, reja beriladi', 'Javob Telegramda: @sakinatim_bol'],
        items: [
          { t: 'enroll', label: 'Sinov darsiga yozilish', sub: 'Telegram' },
          LAB('Daraja testi', 'placement', '15 daqiqa')
        ] }
    ]
  ];
  const PAGE = (s, side) => SPREADS[s][side === 'L' ? 0 : 1];

  /*     2. XP / STREAK (localStorage, oflayn)
     ------------------------------------------------------------------------ */
  const STATS_KEY = 'ht_hub_stats_v1';
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  let stats = { xp: 0, streak: 0, best: 0, last: '', seen: {}, opened: 0 };
  try { stats = Object.assign(stats, JSON.parse(localStorage.getItem(STATS_KEY) || '{}')); } catch (_) {}
  const saveStats = () => { try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (_) {} };
  function paintStats(bump) {
    $$('[data-bh-xp]', document).forEach((e) => { e.textContent = stats.xp; });
    $$('[data-bh-streak]', document).forEach((e) => { e.textContent = stats.streak; });
    if (bump) $$('.bh-xp', document).forEach((e) => { e.classList.remove('is-bump'); void e.offsetWidth; e.classList.add('is-bump'); });
  }
  function checkIn() {
    const today = dayStr();
    if (stats.last === today) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    stats.streak = stats.last === dayStr(y) ? stats.streak + 1 : 1;
    stats.best = Math.max(stats.best || 0, stats.streak);
    stats.last = today; stats.seen = {}; stats.xp += 10;
    saveStats(); paintStats(true);
  }
  function addXp(n, key) {
    if (key) { if (stats.seen[key]) return; stats.seen[key] = 1; }
    stats.xp += n; stats.opened = (stats.opened || 0) + 1;
    saveStats(); paintStats(true);
  }
  checkIn(); paintStats(false);


  /* ------------------------------------------------------------------------
     3. RENDERER · SCENE · CAMERA
     ------------------------------------------------------------------------ */
  const canvas = document.createElement('canvas');
  canvas.className = 'bh-gl'; canvas.setAttribute('aria-hidden', 'true');
  root.insertBefore(canvas, $('.bh-ui'));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: TIER === 'hi', alpha: false, powerPreference: TIER === 'hi' ? 'high-performance' : 'default', stencil: false, depth: true, preserveDrawingBuffer: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // video ranglari o'zgarmasdan chiqadi
  renderer.setClearColor(0xe9eef0, 1);
  const PR_MAX = LITE ? 1 : Math.min(window.devicePixelRatio || 1, TIER === 'hi' ? 2 : 1.75);
  let PR = PR_MAX;
  renderer.setPixelRatio(PR);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const TAN = Math.tan(THREE.MathUtils.degToRad(15));
  const raw = (t) => { t.colorSpace = THREE.NoColorSpace; return t; };
  const texLoader = new THREE.TextureLoader();
  const loadTex = (url) => new Promise((res) => texLoader.load(url, (t) => res(raw(t)), undefined, () => res(null)));

  const FW = 16, FH = 9;             // ustoz kadri (16:9) dunyo birliklarida
  const Z_WIDE = -4;

  /* --- kadrdan tashqi joylar uchun: videoning xira davomi ↔ kitob sahnasi --- */
  const wideMat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: null }, uB: { value: null }, uMix: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D uA,uB;uniform float uMix;varying vec2 vUv;
      void main(){vec2 q=(vUv-.5)*vec2(2.6,3.2)/1.17+.5;q=1.-abs(mod(q,2.)-1.);vec3 a=texture2D(uA,q).rgb;
        vec3 b=a*0.36+vec3(.03,.02,.01);
        vec3 c=mix(a,b,uMix);float v=smoothstep(0.9,0.25,distance(vUv,vec2(.5,.48)));c*=mix(1.,0.62+0.38*v,uMix*0.6);
        gl_FragColor=vec4(c,1.);}`,
    depthWrite: false
  });
  const wide = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wideMat);
  wide.position.z = Z_WIDE; wide.renderOrder = -10; scene.add(wide);

  /* --- ustoz WebGL'da EMAS: oddiy <img>/<video> qatlamida (brauzer videoni apparat orqali o'ynaydi —
     eng yengil yo'l, telefonda qotmaydi). Bu tekislik faqat koordinata uchun (ko'rinmaydi). --- */
  const mentorMesh = new THREE.Object3D(); scene.add(mentorMesh);
  const mlayer = document.createElement('div'); mlayer.className = 'bh-mlayer'; mlayer.setAttribute('aria-hidden', 'true');
  canvas.insertAdjacentElement('afterend', mlayer);

  /* --- zumrad zarrachalar (chuqurlikda) --- */
  const PN = 0;   // zarrachalar olib tashlandi (tabiiy ko'rinish)
  const pg = new THREE.BufferGeometry();
  const pp = new Float32Array(PN * 3), ps = new Float32Array(PN);
  for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - 0.5) * 16; pp[i * 3 + 1] = (Math.random() - 0.5) * 14; pp[i * 3 + 2] = -6 + Math.random() * 9.5; ps[i] = Math.random(); }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aSeed', new THREE.BufferAttribute(ps, 1));
  const partMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: PR }, uOpacity: { value: 0 }, uBoost: { value: 0 } },
    vertexShader: `attribute float aSeed;uniform float uTime,uPR,uBoost;varying float vA;
      void main(){vec3 p=position;float t=uTime*(0.12+aSeed*0.1);p.y=mod(p.y+t*2.+7.,14.)-7.;p.x+=sin(uTime*.4+aSeed*20.)*.35;
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=(14.+aSeed*26.)*(1.+uBoost)*uPR/max(1.,-mv.z*0.35);
        vA=(0.35+0.65*abs(sin(uTime*(0.6+aSeed)+aSeed*40.)))*smoothstep(-7.,-5.,p.y)*smoothstep(7.,5.,p.y);}`,
    fragmentShader: `uniform float uOpacity;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);a*=a;
      gl_FragColor=vec4(mix(vec3(.2,.8,.58),vec3(.9,1.,.95),a),a*vA*uOpacity);}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(pg, partMat); particles.renderOrder = 30; particles.frustumCulled = false; particles.visible = false; if (PN) scene.add(particles);

  /* ------------------------------------------------------------------------
     3b. OVOZ — Web Audio sintez (fayl yo'q, sayt og'irlashmaydi). Boshida o'chiq.
     ------------------------------------------------------------------------ */
  const sfx = (() => {
    /* Yumshoq, qisqa, past ovozli effektlar. Fon musiqasi yo'q (bezdirmaydi).
       Hammasi bitta yumshatuvchi zanjirdan o'tadi: gain → lowpass 5.5 kHz → kompressor. */
    const KEY = 'ht_hub_sound';
    let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (_) {}
    let ac = null, master = null, noiseBuf = null; const last = {};
    function ctx() {
      if (ac) return ac;
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { ac = new C(); } catch (_) { return null; }
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5500; lp.Q.value = 0.5;
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      master = ac.createGain(); master.gain.value = 0.55; master.connect(lp); lp.connect(comp); comp.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate >> 1, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return ac;
    }
    const ok = (name, gap) => { if (!on || !ac || ac.state !== 'running') return false; const n = ac.currentTime; if (last[name] && n - last[name] < gap) return false; last[name] = n; return true; };
    function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
    function noise(dur, type, f0, f1, q, peak, a = 0.006) {
      const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      s.connect(f); f.connect(g); g.connect(master); env(g, t, a, peak, dur); s.start(t, Math.random() * 0.3); s.stop(t + dur + a + 0.05);
    }
    function tone(freq, dur, peak, delay = 0, glide, type = 'sine') {
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + Math.min(dur, 0.06));
      o.connect(g); g.connect(master); env(g, t, 0.006, peak, dur); o.start(t); o.stop(t + dur + 0.05);
    }
    const safe = (fn) => (...a) => { try { fn(...a); } catch (_) {} };
    const api = {
      get on() { return on; },
      unlock() { if (on && ctx() && ac.state !== 'running') ac.resume().catch(() => {}); },
      set(v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (_) {}
        if (v && ctx()) ac.resume().then(() => api.pick()).catch(() => {});
        $$('[data-bh-sound]', document).forEach((b) => { b.setAttribute('aria-pressed', v); b.classList.toggle('is-on', v); }); },
      pause() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); },
      resume() { if (on && ac && ac.state === 'suspended') ac.resume().catch(() => {}); },
      /* g'ildirak: yog'och "tik" — juda qisqa va past */
      tick: safe(() => { if (ok('tick', 0.055)) tone(1250, 0.028, 0.03, 0, 820); }),
      /* kaft ko'tarildi: bitta mayin qo'ng'iroqcha */
      hold: safe(() => { if (ok('hold', 0.8)) { tone(784, 0.45, 0.022); tone(1175, 0.35, 0.01, 0.03); } }),
      /* tanlash: ikki notali yumshoq "pling" */
      pick: safe(() => { if (ok('pick', 0.25)) { tone(659, 0.28, 0.04); tone(988, 0.34, 0.032, 0.07); } }),
      /* varaq: qog'oz shitirlashi */
      page: safe(() => { if (ok('page', 0.3)) noise(0.2, 'bandpass', 1400, 2600, 0.9, 0.045, 0.02); }),
      /* ochilish/yopilish: havo — deyarli eshitilmaydi */
      whoosh: safe(() => { if (ok('whoosh', 0.5)) noise(0.4, 'lowpass', 350, 1100, 0.7, 0.03, 0.1); })
    };
    api.chime = api.pick;
    // karnay tugmasi (ustoz va kitob rejimida)
    [['.bh-ui', 'bh-snd'], ['.bh-bookui', 'bh-snd bh-snd-b']].forEach(([host, cls]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = cls + ' bh-glass'; b.setAttribute('data-bh-sound', ''); b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', 'Ovozni yoqish yoki o‘chirish'); b.title = 'Ovoz';
      b.innerHTML = '<svg class="bh-i bh-snd-on" viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><svg class="bh-i bh-snd-off" viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
      b.classList.toggle('is-on', on);
      b.addEventListener('click', (e) => { e.stopPropagation(); api.set(!on); });
      const h = $(host); h && h.appendChild(b);
    });
    // birinchi bosishda (brauzer talabi) — ovoz yoqilgan bo'lsa ishga tushadi
    const first = () => { if (on) ctx(); api.unlock(); window.removeEventListener('pointerdown', first, true); window.removeEventListener('keydown', first, true); };
    window.addEventListener('pointerdown', first, true); window.addEventListener('keydown', first, true);
    return api;
  })();

  /* ------------------------------------------------------------------------
     4. 3D KITOB — haqiqiy kitob: qog'oz, bosma matn, mato muqova, lenta, stol
     ------------------------------------------------------------------------ */
  const W = 3, H = 4.9, TEX_W = LITE ? 640 : isMobile() ? 768 : 1024, TEX_H = Math.round(TEX_W * H / W);
  const NPAGES = SPREADS.length * 2;
  const PG = (pg) => SPREADS[pg >> 1][pg & 1];                 // mantiqiy bet (0..9)
  const zPage = (d) => 0.11 * (1 - Math.pow(1 - clamp(d / W, 0, 1), 5));
  const LIGHT = new THREE.Vector3(-0.35, 0.55, 0.76).normalize();
  const PAPER = new THREE.Color(0xf1e9d6);
  const pageVS = `varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  /* uShow: varaq orqasi — qog'oz orqali matn xira ko'rinadi; uShade: ustidan varaq o'tayotgandagi soya */
  const pageFS = `uniform sampler2D uMap;uniform float uFlip,uGlow,uFade,uShow,uShade;uniform vec3 uL,uPaper;varying vec2 vUv;varying vec3 vN;
    void main(){vec2 uv=vec2(uFlip>.5?1.-vUv.x:vUv.x,vUv.y);vec3 c=texture2D(uMap,uv).rgb;if(uShow<.999)c=mix(uPaper,c,uShow);
      vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=max(dot(n,uL),0.);c*=(0.8+0.26*d)*vec3(1.,.985,.955);
      c*=1.-uShade;c+=uGlow*vec3(.045,.03,.0);gl_FragColor=vec4(c,uFade);}`;
  const mkPageMat = (side = THREE.FrontSide, flip = 0, show = 1) => new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uFlip: { value: flip }, uGlow: { value: 0 }, uFade: { value: 1 }, uShow: { value: show }, uShade: { value: 0 }, uL: { value: LIGHT }, uPaper: { value: PAPER } },
    vertexShader: pageVS, fragmentShader: pageFS, side, transparent: true });
  const solidFS = `uniform vec3 uC;uniform sampler2D uMap;uniform float uUseMap,uFade;uniform vec3 uL;varying vec2 vUv;varying vec3 vN;
    void main(){vec3 c=uC;if(uUseMap>.5)c*=texture2D(uMap,vUv).rgb;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=max(dot(n,uL),0.);
      c*=0.5+0.62*d;gl_FragColor=vec4(c,uFade);}`;
  const mkSolid = (hex, map) => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(hex) }, uMap: { value: map || null }, uUseMap: { value: map ? 1 : 0 }, uFade: { value: 1 }, uL: { value: LIGHT } },
    vertexShader: pageVS, fragmentShader: solidFS, side: THREE.DoubleSide, transparent: true });
  const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const rnd = (() => { let z = 1234567; return () => ((z = (z * 16807) % 2147483647) / 2147483647); })();   // barqaror tasodif

  /* betlar qatlami (kitob qirrasi): mayda qog'oz chiziqlari */
  const stripeTex = (() => { const [c, x] = cnv(8, 128);
    x.fillStyle = '#efe5cf'; x.fillRect(0, 0, 8, 128);
    for (let i = 0; i < 128; i += 2) { x.fillStyle = `rgba(110,90,55,${0.08 + rnd() * 0.16})`; x.fillRect(0, i, 8, 1); }
    const t = raw(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  /* muqova: to'q yashil kitob matosi (to'qima) */
  const clothTex = (() => { const S = LITE ? 128 : 256, [c, x] = cnv(S, S);
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 2) { x.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.06})`; x.fillRect(0, i, S, 1); x.fillRect(i, 0, 1, S); }
    for (let i = 0; i < S * 6; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`; x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1); }
    const t = raw(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 5); return t; })();

  const book = new THREE.Group(); book.visible = false; scene.add(book);
  const rightHalf = new THREE.Group(); book.add(rightHalf);
  const fadeMats = [];
  function bentPlane(sign) { // sign: +1 o'ng bet, -1 chap bet
    const g = new THREE.PlaneGeometry(W, H, 40, 1); g.translate(sign * W / 2, 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, zPage(Math.abs(p.getX(i))));
    g.computeVertexNormals(); return g;
  }
  const pageL = new THREE.Mesh(bentPlane(-1), mkPageMat()); pageL.userData.side = 'L'; book.add(pageL);
  const pageR = new THREE.Mesh(bentPlane(1), mkPageMat()); pageR.userData.side = 'R'; rightHalf.add(pageR);
  fadeMats.push(pageL.material, pageR.material);
  function stackStrips(sign, parent) {
    const mat = mkSolid(0xffffff, stripeTex); fadeMats.push(mat);
    const mk = (y) => { const g = new THREE.PlaneGeometry(W, 0.24, 40, 1); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = (p.getX(i) + W / 2) * sign, top = p.getY(i) > 0; p.setXYZ(i, x, y, top ? zPage(Math.abs(x)) : -0.2); }
      g.computeVertexNormals(); return new THREE.Mesh(g, mat); };
    parent.add(mk(H / 2)); parent.add(mk(-H / 2));
    const og = new THREE.PlaneGeometry(0.31, H); og.rotateY(Math.PI / 2); const o = new THREE.Mesh(og, mat); o.position.set(sign * W, 0, -0.045); parent.add(o);
  }
  stackStrips(-1, book); stackStrips(1, rightHalf);
  const coverMat = mkSolid(0x1f3a2c, clothTex); fadeMats.push(coverMat);
  const coverG = new THREE.BoxGeometry(W + 0.12, H + 0.22, 0.075);
  const coverL = new THREE.Mesh(coverG, coverMat); coverL.position.set(-(W + 0.12) / 2, 0, -0.24); book.add(coverL);
  const coverR = new THREE.Mesh(coverG, coverMat); coverR.position.set((W + 0.12) / 2, 0, -0.24); rightHalf.add(coverR);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.36, H + 0.22, 0.075), mkSolid(0x17301f, clothTex)); spine.position.set(0, 0, -0.275); book.add(spine); fadeMats.push(spine.material);
  /* lenta-xatcho'p (atlas lenta): o'ng betda, pastdan osilib turadi */
  const ribbon = (() => {
    const g = new THREE.PlaneGeometry(0.06, H + 0.5, 1, 40), p = g.attributes.position, x0 = 0.16;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + (H / 2 + 0.05) - (H + 0.5) / 2, x = p.getX(i) + x0 + Math.sin(y * 1.3) * 0.02;
      const over = y < -H / 2 ? -H / 2 - y : 0;                        // pastki qirradan osilgan qismi
      p.setXYZ(i, x + over * 0.05, over ? -H / 2 - over * 0.55 : y, over ? zPage(x0) + 0.006 - over * 0.85 : zPage(x0) + 0.006);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mkSolid(0xb02a3c)); fadeMats.push(m.material); return m;
  })();
  rightHalf.add(ribbon);
  /* kitob ostidagi yumshoq soya (stolda) */
  const shadowTex = (() => { const [c, x] = cnv(256, 256); const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.55, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return raw(new THREE.CanvasTexture(c)); })();
  const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * W + 1.6, H + 1.3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false }));
  shadowMesh.position.set(0.15, -0.18, -0.33); shadowMesh.renderOrder = -1; book.add(shadowMesh);
  fadeMats.push({ uniforms: { uFade: { set value(v) { shadowMesh.material.opacity = 0.85 * v; }, get value() { return shadowMesh.material.opacity / 0.85; } } } });
  /* muqova rasmi: mato ustida tilla bosma */
  const coverArt = (() => { const w = 512, h = Math.round(512 * (H + 0.22) / (W + 0.12)), [c, x] = cnv(w, h);
    x.fillStyle = '#1f3a2c'; x.fillRect(0, 0, w, h);
    x.drawImage(clothTex.image, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#2b4d3b'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
    const gold = x.createLinearGradient(0, h * 0.3, 0, h * 0.6); gold.addColorStop(0, '#f3dc8f'); gold.addColorStop(0.5, '#c9a24a'); gold.addColorStop(1, '#e8cf7a');
    const deboss = (fn) => { x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 2; x.shadowOffsetY = 1.5; fn(); x.restore(); };
    deboss(() => { x.strokeStyle = gold; x.lineWidth = 2.5; x.strokeRect(30, 30, w - 60, h - 60); x.lineWidth = 1; x.strokeRect(40, 40, w - 80, h - 80); });
    x.fillStyle = gold; x.textAlign = 'center';
    deboss(() => { x.font = '400 66px "Instrument Serif", Georgia, serif'; x.fillText('Husanboy', w / 2, h * 0.43); x.font = 'italic 400 66px "Instrument Serif", Georgia, serif'; x.fillText('Teacher', w / 2, h * 0.43 + 66); });
    deboss(() => { x.font = '600 16px "JetBrains Mono", monospace'; x.fillText('A1 → C1 · IELTS · MULTILEVEL', w / 2, h * 0.62); });
    deboss(() => { x.beginPath(); x.moveTo(w / 2 - 60, h * 0.3); x.lineTo(w / 2 + 60, h * 0.3); x.strokeStyle = gold; x.lineWidth = 1.5; x.stroke(); });
    return raw(new THREE.CanvasTexture(c)); })();
  const artMat = new THREE.MeshBasicMaterial({ map: coverArt, transparent: true, side: THREE.FrontSide });
  const art = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.12, H + 0.22), artMat); art.rotation.y = Math.PI; art.position.set((W + 0.12) / 2, 0, -0.28); rightHalf.add(art);
  fadeMats.push({ uniforms: { uFade: { set value(v) { artMat.opacity = v; }, get value() { return artMat.opacity; } } } });

  /* yog'och stol (kitob ochilganda) — kitob bilan bir tekislikda */
  const deskTex = (() => { const w = LITE ? 512 : 1024, h = w / 2, [c, x] = cnv(w, h);
    x.fillStyle = '#7a4e2c'; x.fillRect(0, 0, w, h);
    for (let yy = 0; yy < h; yy++) { const v = Math.sin(yy * 0.045 + Math.sin(yy * 0.011) * 4) * 0.5 + 0.5, k = Math.sin(yy * 0.31) * 0.5 + 0.5;
      x.fillStyle = `rgba(${40 + v * 30},${22 + v * 16},${8 + v * 8},${0.18 + k * 0.12})`; x.fillRect(0, yy, w, 1); }
    for (let i = 0; i < w * 2; i++) { x.fillStyle = `rgba(30,15,5,${rnd() * 0.12})`; x.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 40, 1); }
    const t = raw(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const deskMat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: deskTex }, uOp: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv;varying vec2 vP;void main(){vUv=uv;vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D uMap;uniform float uOp;varying vec2 vUv;varying vec2 vP;void main(){vec3 c=texture2D(uMap,vUv*vec2(2.,1.6)).rgb;
      float l=smoothstep(14.,1.5,length(vP*vec2(.55,.8)));c*=.42+.78*l;gl_FragColor=vec4(c,uOp);}` });
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), deskMat); desk.position.set(0, 0, -0.36); desk.renderOrder = -5; desk.visible = false; scene.add(desk);

  /* varaq (flip leaf): oldi + orqa yuz, bitta geometriya */
  const LS = LITE ? 24 : 36, LR = LITE ? 6 : 8;
  const leafGeo = new THREE.PlaneGeometry(W, H, LS, LR); leafGeo.translate(W / 2, 0, 0);
  const leafRest = Float32Array.from(leafGeo.attributes.position.array);
  const leafFront = new THREE.Mesh(leafGeo, mkPageMat(THREE.FrontSide, 0));
  const leafBack = new THREE.Mesh(leafGeo, mkPageMat(THREE.BackSide, 1));
  const leaf = new THREE.Group(); leaf.add(leafFront, leafBack); leaf.visible = false; book.add(leaf);
  leafFront.renderOrder = leafBack.renderOrder = 5;
  fadeMats.push(leafFront.material, leafBack.material);
  function bendLeaf(p, dir) {
    const pos = leafGeo.attributes.position, n = LS + 1;
    const th = dir > 0 ? p * Math.PI : (1 - p) * Math.PI;
    const lag = 1.05 * Math.sin(Math.PI * p), sg = dir > 0 ? 1 : -1, lift = Math.sin(Math.PI * p);
    for (let r = 0; r <= LR; r++) {
      const y = leafRest[(r * n) * 3 + 1], yn = y / (H / 2);
      let x = 0, z = 0;
      for (let c = 0; c <= LS; c++) {
        const s = c / LS, i = r * n + c;
        if (c > 0) { const sm = (c - 0.5) / LS; const a = th - sg * lag * sm * sm * (1 - 0.28 * yn * sg); x += Math.cos(a) * W / LS; z += Math.sin(a) * W / LS; }
        pos.setXYZ(i, x, y, z + zPage(s * W) * (1 - lift) + 0.006 + lift * 0.02);
      }
    }
    pos.needsUpdate = true; leafGeo.computeVertexNormals();
  }

  /* --- bet teksturasi: bosma kitob sahifasi (canvas 2D) --- */
  const ICONS = {
    book: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
    award: 'M6 8a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M15.5 13 17 22l-5-3-5 3 1.5-9',
    read: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h5',
    pen: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
    layers: 'M12 2 22 7 12 12 2 7z M2 17l10 5 10-5 M2 12l10 5 10-5',
    mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3',
    head: 'M3 18v-6a9 9 0 0 1 18 0v6 M21 19a2 2 0 0 1-2 2h-1v-6h3z M3 19a2 2 0 0 0 2 2h1v-6H3z',
    zap: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
    target: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M6 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    qr: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M20 14v.01 M14 20h.01 M17 20h4v-3',
    send: 'M22 2 15 22 11 13 2 9z M22 2 11 13'
  };
  const FS = { serif: '"Instrument Serif", Georgia, "Times New Roman", serif', body: 'Georgia, "Noto Serif", "Times New Roman", serif', mono: '"JetBrains Mono", ui-monospace, monospace' };
  const INK = '#2a241d', SEPIA = '#7a5a34', GREEN = '#2f5a45';
  const decode = (s) => s.replace(/&amp;/g, '&');
  function runs(html) { // "IELTS 8+ &amp; <em>Multilevel</em>" -> [{t,it}]
    const out = []; html.split(/(<em>.*?<\/em>)/).forEach((part) => { if (!part) return; const it = part.startsWith('<em>'); const t = decode(part.replace(/<\/?em>/g, ''));
      t.split(/(\s+)/).forEach((w) => { if (w) out.push({ t: w, it }); }); }); return out;
  }
  function wrapRich(x, toks, maxW, size) {
    const lines = [[]]; let w = 0;
    toks.forEach((tk) => { x.font = `${tk.it ? 'italic ' : ''}400 ${size}px ${FS.serif}`; const tw = x.measureText(tk.t).width;
      if (/^\s+$/.test(tk.t)) { if (w > 0) { lines[lines.length - 1].push({ ...tk, w: tw }); w += tw; } return; }
      if (w + tw > maxW && w > 0) { const L = lines[lines.length - 1]; while (L.length && /^\s+$/.test(L[L.length - 1].t)) L.pop(); lines.push([]); w = 0; }
      lines[lines.length - 1].push({ ...tk, w: tw }); w += tw; });
    return lines;
  }
  function wrapText(x, text, maxW, first) {
    const words = text.split(' '), lines = []; let cur = '';
    words.forEach((wd) => { const lim = lines.length < 2 && first ? first : maxW; const t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > lim && cur) { lines.push(cur); cur = wd; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  /* qog'oz: bir marta chiziladi, har betga nusxa (tola, dog', chekka sarg'ayishi) */
  const paperBase = (() => { const [c, x] = cnv(TEX_W, TEX_H), w = TEX_W, h = TEX_H;
    x.fillStyle = '#f3ecdc'; x.fillRect(0, 0, w, h);
    const [m, mx] = cnv(32, 52); for (let i = 0; i < 32 * 52; i++) { mx.fillStyle = `rgba(${150 + rnd() * 40},${120 + rnd() * 30},${70 + rnd() * 30},${rnd() * 0.07})`; mx.fillRect(i % 32, (i / 32) | 0, 1, 1); }
    x.imageSmoothingEnabled = true; x.drawImage(m, 0, 0, w, h);                      // yirik dog'lar (silliq)
    for (let i = 0; i < (LITE ? 900 : 2600); i++) { x.strokeStyle = `rgba(120,100,70,${0.03 + rnd() * 0.05})`; x.lineWidth = 0.6; const a = rnd() * 6.3, l = 3 + rnd() * 9, px = rnd() * w, py = rnd() * h;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }          // tolalar
    const e = 0.06 * w; [[0, 0, e, 0], [w, 0, w - e, 0]].forEach(([x0, , x1]) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(160,120,60,.10)'); g.addColorStop(1, 'rgba(160,120,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    [[0, e], [h, h - e]].forEach(([y0, y1]) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(160,120,60,.09)'); g.addColorStop(1, 'rgba(160,120,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    return c; })();
  const btnRects = {};
  function drawPage(pg, phys, hover) {
    const p = PG(pg), [cv, x] = cnv(TEX_W, TEX_H);
    const k = TEX_W / 1024, Wd = TEX_W, Hd = TEX_H, fk = isMobile() ? 1.2 : 1;
    x.drawImage(paperBase, 0, 0);
    // o'rtadagi (gutter) soya — bet qaysi tomonda turganiga qarab
    const gx = phys === 'L' ? Wd : 0, g = x.createLinearGradient(gx, 0, phys === 'L' ? Wd * 0.8 : Wd * 0.2, 0);
    g.addColorStop(0, 'rgba(70,50,25,.42)'); g.addColorStop(0.18, 'rgba(70,50,25,.16)'); g.addColorStop(1, 'rgba(70,50,25,0)');
    x.fillStyle = g; x.fillRect(0, 0, Wd, Hd);
    const outer = 112 * k, inner = 150 * k, L0 = phys === 'L' ? outer : inner, R0 = Wd - (phys === 'L' ? inner : outer), CW = R0 - L0, MID = (L0 + R0) / 2;
    x.textBaseline = 'alphabetic'; x.fillStyle = INK;
    // ustki kolontitul
    let y = 112 * k;
    x.font = `400 ${24 * k * fk}px ${FS.mono}`; x.fillStyle = 'rgba(42,36,29,.55)';
    const head = pg % 2 === 0 ? 'HUSANBOY TEACHER' : p.kick.toUpperCase(), hw = x.measureText(head).width;
    x.fillText(head, phys === 'L' ? L0 : R0 - hw, y);
    x.fillRect(L0, y + 18 * k, CW, 1.4 * k);
    // bob belgisi
    y += 150 * k;
    x.font = `400 ${26 * k * fk}px ${FS.mono}`; x.fillStyle = SEPIA;
    const ch = `BOB ${String(pg + 1).padStart(2, '0')}  ·  ${p.kick.toUpperCase()}`; x.fillText(ch, L0, y);
    x.save(); x.translate(R0 - 44 * k, y - 34 * k); x.scale(40 * k / 24, 40 * k / 24); x.strokeStyle = SEPIA; x.globalAlpha = 0.75; x.lineWidth = 1.4; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(ICONS[p.icon])); x.restore();
    // sarlavha
    y += 116 * k;
    const TS = 100 * k; const lines = wrapRich(x, runs(p.title), CW, TS);
    lines.forEach((ln) => { let cx = L0; ln.forEach((tk) => { x.font = `${tk.it ? 'italic ' : ''}400 ${TS}px ${FS.serif}`; x.fillStyle = tk.it ? GREEN : INK; x.fillText(tk.t, cx, y); cx += tk.w; }); y += TS * 0.98; });
    // bezak chizig'i
    y += 6 * k; x.fillStyle = SEPIA; x.fillRect(L0, y, 70 * k, 2 * k); y += 70 * k;
    // matn: bosh harf (drop cap) bilan
    const BS = 33 * k * fk, LH = 50 * k * fk; x.font = `400 ${BS}px ${FS.body}`;
    const dm = p.desc.match(/^(\d+\S*)\s+(.*)$/);
    const first = dm ? dm[1] : p.desc[0], rest = dm ? dm[2] : p.desc.slice(1);
    const capScale = first.length > 2 ? 2.1 : first.length > 1 ? 2.45 : 3.1;
    x.font = `400 ${BS * capScale}px ${FS.serif}`; const dw = x.measureText(first).width + 14 * k;
    x.fillStyle = GREEN; x.fillText(first, L0, y + LH * 1.55); const capBottom = y + LH * 1.55;
    x.font = `400 ${BS}px ${FS.body}`; x.fillStyle = INK;
    const dl = wrapText(x, rest, CW, CW - dw); let li = 0;
    dl.forEach((l) => { x.fillText(l, L0 + (li < 2 ? dw : 0), y); y += LH; li++; });
    y = Math.max(y, capBottom + LH * 0.75);
    // raqam — chekka izoh kabi
    y += 34 * k;
    x.font = `italic 400 ${70 * k}px ${FS.serif}`; x.fillStyle = GREEN; x.fillText(p.stat[0], L0, y);
    const sw = x.measureText(p.stat[0]).width; x.font = `italic 400 ${34 * k * fk}px ${FS.body}`; x.fillStyle = SEPIA; x.fillText('— ' + p.stat[1], L0 + sw + 16 * k, y);
    y += 64 * k;
    // ro'yxat
    x.font = `400 ${31 * k * fk}px ${FS.body}`;
    p.list.forEach((b) => { const ls = wrapText(x, b, CW - 40 * k);
      x.fillStyle = SEPIA; x.fillText('—', L0, y); x.fillStyle = INK;
      ls.forEach((l) => { x.fillText(l, L0 + 40 * k, y); y += 44 * k * fk; }); y += 8 * k; });
    // mundarija — bo'lim ichidagi darslar (nuqtali chiziq bilan, kitobdagidek)
    const tocEnd = Hd - 360 * k, RH2 = 46 * k * fk;
    if (tocEnd - y > RH2 * 3) {
      y += 40 * k; x.font = `400 ${22 * k * fk}px ${FS.mono}`; x.fillStyle = SEPIA; x.fillText('MUNDARIJA', L0, y);
      x.fillRect(L0, y + 14 * k, CW, 1 * k); y += 58 * k;
      const rows = Math.min(p.items.length, Math.floor((tocEnd - y) / RH2) + 1);
      for (let i = 0; i < rows; i++) {
        const it = p.items[i]; x.font = `400 ${27 * k * fk}px ${FS.body}`; x.fillStyle = INK;
        let lab = it.label; while (x.measureText(lab).width > CW * 0.62 && lab.length > 4) lab = lab.slice(0, -2);
        if (lab !== it.label) lab = lab.trim() + '…';
        x.fillText(lab, L0, y); const lw2 = x.measureText(lab).width;
        x.font = `italic 400 ${25 * k * fk}px ${FS.body}`; x.fillStyle = SEPIA; const sub = it.sub || '', sw2 = x.measureText(sub).width;
        x.fillText(sub, R0 - sw2, y);
        x.fillStyle = 'rgba(42,36,29,.35)'; for (let dx = L0 + lw2 + 12 * k; dx < R0 - sw2 - 12 * k; dx += 11 * k) x.fillRect(dx, y - 4 * k, 2.2 * k, 2.2 * k);
        y += RH2;
      }
      if (p.items.length > rows) { x.font = `italic 400 ${24 * k * fk}px ${FS.body}`; x.fillStyle = SEPIA; x.fillText(`va yana ${p.items.length - rows} ta…`, L0, y); }
    }
    // "Ichiga kirish" — bosma havola (chiziq ostida, o'q bilan)
    const by = Hd - 250 * k, LS2 = 33 * k * fk; x.font = `italic 400 ${LS2 * 1.25}px ${FS.serif}`;
    const label = 'Ichiga kirish', lw = x.measureText(label).width, bw = lw + 70 * k, bh = 64 * k * fk;
    if (hover) { x.fillStyle = 'rgba(47,90,69,.10)'; x.fillRect(L0 - 14 * k, by - bh * 0.78, bw + 28 * k, bh * 1.15); }
    x.fillStyle = hover ? '#1f4534' : GREEN; x.fillText(label, L0, by);
    x.fillRect(L0, by + 12 * k, lw + 52 * k, 2 * k);
    x.save(); x.translate(L0 + lw + 16 * k, by - 26 * k); x.scale(32 * k / 24, 32 * k / 24); x.strokeStyle = x.fillStyle; x.lineWidth = 2; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D('M5 12h14 M12 5l7 7-7 7')); x.restore();
    btnRects[pg + phys] = [(L0 - 20 * k) / Wd, 1 - (by + 30 * k) / Hd, (L0 + bw + 20 * k) / Wd, 1 - (by - bh) / Hd];
    // bet raqami
    x.font = `italic 400 ${32 * k}px ${FS.serif}`; x.fillStyle = 'rgba(42,36,29,.6)'; const fo = String(pg + 1);
    x.fillText(fo, phys === 'L' ? L0 : R0 - x.measureText(fo).width, Hd - 96 * k);
    x.fillText('❦', MID - 10 * k, Hd - 96 * k);
    return cv;
  }
  const texCache = new Map();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  function pageTex(pg, phys, hover = false) {
    const key = pg + phys + (hover ? 'h' : '');
    if (texCache.has(key)) { const t = texCache.get(key); texCache.delete(key); texCache.set(key, t); return t; }
    const t = raw(new THREE.CanvasTexture(drawPage(pg, phys, hover))); t.anisotropy = Math.min(LITE ? 2 : 8, maxAniso); t.minFilter = THREE.LinearMipmapLinearFilter;
    texCache.set(key, t);
    if (texCache.size > 10) {                     // eng eski, hozir ishlatilmayotgan teksturani bo'shatish
      const used = new Set([pageL, pageR, leafFront, leafBack].map((m) => m.material.uniforms.uMap.value));
      for (const [k0, t0] of texCache) { if (texCache.size <= 10) break; if (k0 !== key && !used.has(t0)) { texCache.delete(k0); t0.dispose(); } }
    }
    return t;
  }
  function invalidatePages() { texCache.forEach((t) => t.dispose()); texCache.clear(); if (book.visible) showSpread(); }
  if (document.fonts) {
    Promise.all(['400 60px "Instrument Serif"', 'italic 400 60px "Instrument Serif"', '400 24px "JetBrains Mono"'].map((f) => document.fonts.load(f).catch(() => {})))
      .then(() => invalidatePages());
  }

  /* ------------------------------------------------------------------------
     5. KAMERA KADRLARI (ustoz / kitob / mobil bitta bet)
     ------------------------------------------------------------------------ */
  let vw = 1, vh = 1, aspect = 1, spread = 0, cur = 0;   // spread: ikki betli ko'rinish; cur: telefondagi bitta bet
  const single = () => isMobile() && aspect < 1.05;
  const cam = { x: 0, y: 0, z: 30, tx: 0, ty: 0, tz: 0 };   // GSAP shu obyektni animatsiya qiladi
  const par = { x: 0, y: 0, cx: 0, cy: 0 };                  // parallaks (kursor)
  const BOOK_TILT = -0.3;
  desk.rotation.x = BOOK_TILT; desk.position.set(0, 0.36 * Math.sin(BOOK_TILT), -0.36 * Math.cos(BOOK_TILT));
  const distFor = (visH) => (visH / 2) / TAN;
  /* ustoz kadri: bosh HECH QACHON kesilmaydi — kadr tepaga tekislanadi.
     Ekran kadrdan kengroq bo'lsa ham kamida MINV qismi ko'rinadi (bosh → kitob),
     yonlar xona fonining xira davomi bilan to'ladi. */
  const OVER = 0.985, MINV = 0.78;
  function mentorView() {
    const fitW = FW * OVER / aspect;
    if (fitW >= FH * OVER) return { hv: FH * OVER, y: 0 };            // tor/tik ekran: balandlik bo'yicha
    const hv = Math.max(fitW, FH * MINV);
    return { hv, y: FH / 2 * OVER - hv / 2 };                          // keng ekran: tepadan, faqat pastdan kesiladi
  }
  function coverH() { return mentorView().hv; }
  function mentorFrame() {
    const v = mentorView();
    return { x: 0, y: v.y, z: distFor(v.hv), tx: 0, ty: v.y, tz: 0 };
  }
  /* JS ishga tushguncha ko'rinadigan poster aynan shu kadrda turadi (sakrash yo'q) */
  function placePoster() {
    const img = $('.bh-p3d'); if (!img) return;
    const f = mentorFrame(), hv = 2 * TAN * f.z, k = vh / hv, w = FW * k, h = FH * k;
    img.style.cssText = `width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;left:${(vw / 2 - w / 2 - f.x * k).toFixed(1)}px;top:${(vh / 2 - h / 2 + f.y * k).toFixed(1)}px;inset:auto;transform:none;object-fit:fill`;
  }
  const mobCam = { k: 0, cx: 0, hv: 0 };   // telefon kamerasining joriy holati (silliqlangan)
  function mobileMentorFrame(dt) {
    const idleH = coverH(), idleX = 0;
    let tgtH = idleH, tgtX = idleX, k = 0;
    const hs = handState();
    if (hs) {
      k = hs.ext;
      const pw = (hs.u - 0.5) * FW, nw = (hs.nu - 0.5) * FW, sgn = hs.sd === 'L' ? 1 : -1;
      const a = pw - sgn * 0.45, b = nw + sgn * 1.0;                 // kaft va yuz to'liq ko'rinsin
      tgtH = Math.max(idleH, Math.abs(b - a) / aspect);
      tgtX = (a + b) / 2;
    }
    const hv = idleH + (tgtH - idleH) * k, cx = idleX + (tgtX - idleX) * k;
    const e = Math.min(1, dt * 5);
    mobCam.hv = mobCam.hv ? mobCam.hv + (hv - mobCam.hv) * e : hv; mobCam.cx += (cx - mobCam.cx) * e; mobCam.k = k;
    const maxX = Math.max(0, (FW - mobCam.hv * aspect) / 2);
    const x = mobCam.hv * aspect <= FW ? clamp(mobCam.cx, -maxX, maxX) : mobCam.cx;
    const y = mentorView().y * (1 - mobCam.k);
    return { x, y, z: distFor(mobCam.hv), tx: x, ty: y, tz: 0 };
  }
  function bookFrame() {
    const mob = isMobile();
    const top = mob ? 62 : 66, bot = mob ? 76 : 78, avail = (vh - top - bot) / vh;
    const one = single();
    const needH = (H * 0.98) / avail, needW = (one ? (W + 0.12) / 0.97 : (2 * W + 0.3) / 0.92) / aspect;
    const hv = Math.max(needH, needW), d = distFor(hv);
    const off = ((top - bot) / 2 / vh) * hv;
    const tx = one ? W / 2 : 0;               // telefon: bitta (o'ng) bet doim markazda — kamera siljimaydi
    return { x: tx, y: -0.35 + off, z: d + 0.25, tx, ty: off, tz: 0 };
  }
  /* ustoz qo'lidagi kitob: 3D kitob aynan shu yerdan "uchib chiqadi" */
  const BOOK_MATCH = { s: 0.6, x: 0.08, y: -0.7, z: 0.15, r: -1.05 };
  function setBook(t) { book.scale.setScalar(t.s); book.position.set(t.x, t.y, t.z); book.rotation.x = t.r; }
  function snapCam(f) { Object.assign(cam, f); }
  function tweenCam(f, dur = 0.9, ease = 'power3.inOut') { return gsap.to(cam, { ...f, duration: RM ? 0.01 : dur, ease, overwrite: true }); }

  function layout() {
    vw = root.clientWidth; vh = root.clientHeight; aspect = vw / vh;
    renderer.setSize(vw, vh, false); camera.aspect = aspect; camera.updateProjectionMatrix();
    wide.scale.set(FW * 2.6, FH * 3.2, 1);
    const mob = isMobile();
    const mvw = mentorView(); mlayer.classList.toggle('is-wide', mvw.hv * aspect > FW * OVER); mlayer.classList.toggle('is-mob', mob);
    placePoster(); lastLayer = '';
    if (book.visible && !flipS.busy) showSpread();
    if (mode === 'book' || mode === 'dive') snapCam(bookFrame()); else if (mode === 'mentor' || mode === 'opening') snapCam(mentorFrame());
    mobCam.hv = 0;
    alignSides();
    paintNav();
    placeLayer();
    redraw(4);
  }

  /* ------------------------------------------------------------------------
     6. JONLI USTOZ — tinch, lekin tirik
        Holatlar: I (qarab turadi) ⇄ Lin → L (chap kaft) → Lout → I,  Rin → R → Rout → I
        I holatida har 3.5–7 s da tabiiy pirpiratish yoki qisqa "nafas" klipi.
        Har bir klip ALOHIDA kichik video, oldindan yuklangan va 0-kadrda tayyor turadi →
        bosilganda darhol o'ynaydi (qidirish/seek yo'q). Klipning birinchi va oxirgi kadri
        aynan qotgan HD rasm bilan bir xil → o'tishlar choksiz.
     ------------------------------------------------------------------------ */
  let ATL = null, FPS = 48;
  const RES = (TIER === 'hi' && Math.min(screen.width, screen.height) * (window.devicePixelRatio || 1) >= 900) ? 1080 : 720;
  const NOVID = !!((navigator.connection || {}).saveData);
  const mctl = { n: { video: 0, fade: 0 }, ready: false, active: false, busy: false, state: 'I', want: null, clip: null, frame: 0, nextIdle: 0, shown: false, token: 0 };
  const stills = {}, clips = {};
  const curFrame = () => mctl.frame;
  function showStill(k, dur = 0) {
    Object.entries(stills).forEach(([kk, el]) => { el.style.transition = dur ? `opacity ${dur}s ease` : 'none'; el.classList.toggle('is-on', kk === k); });
  }
  const twoFrames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  function waitFrame(v) {   // video haqiqatan ekranga chiqqanini kutish
    return new Promise((res) => { let d = false; const f = (ok) => { if (!d) { d = true; res(ok); } };
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => f(true)); else v.addEventListener('timeupdate', () => f(true), { once: true });
      setTimeout(() => f(v.currentTime > 0), 900); });
  }
  /* klipni o'ynatish; tugaganda end-kadrga o'tadi. false = video tayyor emas */
  let misc = null;
  /* umumiy video elementiga kerakli klipni qo'yish (blob'dan — tez) */
  function useMisc(name, wait = 1500) {
    const c = clips[name]; if (!c || !misc) return Promise.resolve(false);
    if (misc.dataset.n === name && misc.readyState >= 2) return Promise.resolve(true);
    if (misc.classList.contains('is-on') || mctl.clip && clips[mctl.clip] && clips[mctl.clip].v === misc) return Promise.resolve(false);   // band
    return new Promise((res) => { let d = false; const f = (ok) => { if (!d) { d = true; res(ok); } };
      misc.addEventListener('loadeddata', () => f(true), { once: true }); setTimeout(() => f(misc.readyState >= 2 && misc.dataset.n === name), wait);
      misc.dataset.n = name; misc.src = c.url; misc.load(); });
  }
  async function playClip(name, endStill, keep = false, rate = 1) {
    const c = clips[name]; if (!c) return false;
    if (c.v === misc) { if (!(await useMisc(name, name === 'open' || name === 'close' ? 900 : 1500))) return false; }
    else if (!c.ok || c.v.readyState < 2) return false;
    const v = c.v, tok = ++mctl.token;
    try { if (v.currentTime > 0.01) v.currentTime = 0; } catch (_) {}
    v.playbackRate = rate;
    let ok = true; try { await v.play(); } catch (_) { ok = false; }
    if (!ok) return false;
    if (!(await waitFrame(v)) || tok !== mctl.token) { if (tok === mctl.token) { v.pause(); } return tok !== mctl.token; }
    mctl.clip = name; v.classList.add('is-on');
    await new Promise((res) => {
      const done = () => { v.removeEventListener('ended', done); clearInterval(wd); res(); };
      let last = -1, still = 0;
      const wd = setInterval(() => {   // qo'riqchi: video to'xtab qolsa — darhol oxirgi kadrga
        if (tok !== mctl.token) return done();
        if (v.currentTime === last) { if (++still > 6) done(); } else { still = 0; last = v.currentTime; }
      }, 200);
      v.addEventListener('ended', done);
      const track = (now, meta) => { if (tok !== mctl.token || v.paused) return; mctl.frame = Math.round(meta.mediaTime * FPS); v.requestVideoFrameCallback(track); };
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(track);
    });
    if (keep && tok === mctl.token) { v.pause(); mctl.clip = null; return true; }   // oxirgi kadr ekranda qoladi
    if (tok === mctl.token) { if (endStill) showStill(endStill); await twoFrames(); }
    v.classList.remove('is-on'); v.pause(); v.playbackRate = 1; mctl.clip = null;
    setTimeout(() => { try { v.currentTime = 0; } catch (_) {} }, 60);    // keyingi safar uchun 0-kadrda tayyor
    return true;
  }
  function frameNow() { const c = mctl.clip && clips[mctl.clip]; if (c && c.v.requestVideoFrameCallback === undefined) mctl.frame = Math.round(c.v.currentTime * FPS); return mctl.frame; }
  /* to'xtatish (yangi buyruq kelganda): video yo'qoladi, qotgan kadr qoladi */
  function cutClip(toStill, dur = 0.15) {
    mctl.token++;
    if (toStill) showStill(toStill);
    Object.values(clips).forEach((c) => { if (c.v.classList.contains('is-on')) { c.v.style.transition = `opacity ${dur}s ease`; c.v.classList.remove('is-on'); setTimeout(() => { c.v.style.transition = ''; c.v.pause(); try { c.v.currentTime = 0; } catch (_) {} }, dur * 1000 + 30); } });
    mctl.clip = null;
  }
  const END = { Lin: 'L', Rin: 'R', Lout: 'I', Rout: 'I', blink: 'I', idle: 'I' };
  async function go(name) {
    mctl.busy = true; mctl.state = name;
    const tok0 = mctl.token;
    const ok = await playClip(name, END[name]);
    if (mctl.token > tok0 + 1 || mode !== 'mentor' || !mctl.active) return;
    mctl.n[ok ? 'video' : 'fade']++;
    if (!ok) {
      showStill(END[name], name === 'blink' || name === 'idle' ? 0 : 0.4);
      await sleep(name === 'blink' || name === 'idle' ? 0 : 420);
      if (mctl.token > tok0 + 1 || mode !== 'mentor' || !mctl.active) return;
    }
    settle(END[name]);
  }
  function settle(st) {
    mctl.state = st; mctl.busy = false; mctl.clip = null;
    if (st === 'L' || st === 'R') sfx.hold();
    if (st === 'I') { mctl.nextIdle = performance.now() + 3500 + Math.random() * 3500; mctl.nextKind = Math.random() < 0.68 ? 'blink' : 'idle'; setTimeout(() => { if (mctl.state === 'I' && !mctl.busy) useMisc(mctl.nextKind); }, 400); }
    react();
  }
  function react() {
    if (!mctl.ready || !mctl.active || mode !== 'mentor') return;
    const st = mctl.state, w = mctl.want;
    if (mctl.busy) {   // pirpiratish/nafas paytida buyruq kelsa — kutmaymiz
      if ((st === 'blink' || st === 'idle') && w) { cutClip('I'); mctl.busy = false; mctl.state = 'I'; } else return;
    }
    if (mctl.state === 'I') { if (w === 'L' || w === 'R') go(w + 'in'); }
    else if ((mctl.state === 'L' || mctl.state === 'R') && w !== mctl.state) go(mctl.state + 'out');
  }
  function mTick() {
    if (!mctl.active || !mctl.ready || mode !== 'mentor') return;
    if (mctl.busy) { frameNow(); return; }
    if (mctl.want || mctl.state === 'L' || mctl.state === 'R') { react(); return; }   // g'ildirak yopilsa — qo'l albatta tushadi
    if (mctl.state === 'I' && performance.now() > mctl.nextIdle && !RM && !document.hidden) go(mctl.nextKind || 'blink');   // tiriklik
  }
  function mentorStart() {
    mctl.active = true;
    if (!mctl.ready) return;
    if (!mctl.shown) { mctl.shown = true; root.classList.add('bh-m-on'); mctl.nextIdle = performance.now() + 2500; }
    react();
  }
  function mentorStop() { mctl.active = false; if (mctl.clip === 'blink' || mctl.clip === 'idle') { cutClip('I', 0.01); mctl.busy = false; mctl.state = 'I'; } }
  function mentorReset() { cutClip('I', 0.01); mctl.busy = false; mctl.state = 'I'; mctl.want = null; mctl.nextIdle = performance.now() + 3000; }
  const STILL_W = LITE ? 1280 : TIER === 'hi' ? 2560 : 2048;
  function loadMentor() {
    fetch(A3 + 'atlas.json').then((r) => r.json()).then((j) => {
      ATL = j; FPS = j.fps || 48;
      return Promise.all(['I', 'L', 'R'].map((k) => {
        const im = new Image(); im.className = 'bh-m-st'; im.alt = ''; im.decoding = 'async';
        im.src = `${A3}still-${k}-${STILL_W}.jpg`; mlayer.appendChild(im); stills[k] = im;
        return (im.decode ? im.decode() : new Promise((r, e) => { im.onload = r; im.onerror = e; }));
      }));
    }).then(() => {
      showStill('I'); mctl.ready = true; alignSides();
      if (mctl.active) mentorStart();
      if (NOVID) return;
      /* kliplar bir marta xotiraga (blob) yuklanadi. Video elementlari kam: 4 ta tezkor (qo'l harakatlari —
         doim 0-kadrda tayyor) + 1 ta umumiy (pirpiratish, nafas, kitob ochilish/yopilish — kerakda almashtiriladi).
         Telefon dekoderlari tugab qolmaydi. */
      const mkV = () => { const v = document.createElement('video'); v.className = 'bh-m-cl'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true;
        ['muted', 'playsinline', 'webkit-playsinline'].forEach((a) => v.setAttribute(a, '')); mlayer.appendChild(v); return v; };
      misc = mkV();
      const order = ['Lin', 'Rin', 'blink', 'Lout', 'Rout', 'idle', 'open', 'close'].filter((n) => ATL.clips[n]);
      const load = (i) => { if (i >= order.length) return; const n = order[i];
        blobSrc(`${A3}m-${n}-${RES}.mp4`).then((u) => {
          const fast = /^[LR](in|out)$/.test(n);
          const c = clips[n] = { v: fast ? mkV() : misc, ok: !fast, n: ATL.clips[n].n, track: ATL.clips[n].track, url: u };
          if (fast) { c.v.addEventListener('loadeddata', () => { c.ok = true; }, { once: true }); c.v.src = u; c.v.load(); }
          else if (n === 'blink') useMisc('blink');
        }).catch(() => {}).then(() => load(i + 1));
      };
      (window.requestIdleCallback || ((f) => setTimeout(f, 600)))(() => load(0), { timeout: 1500 });
    }).catch((e) => { console.warn('[hub3d] ustoz kadrlari yuklanmadi', e); });
  }
  function handState() {
    if (!ATL || !mctl.ready || mode !== 'mentor') return null;
    let sd, t, ext;
    if (mctl.state === 'L' || mctl.state === 'R') { sd = mctl.state; t = ATL.stills[sd]; ext = 1; }
    else if (/^[LR](in|out)$/.test(mctl.state)) {
      sd = mctl.state[0]; const c = clips[mctl.state];
      if (mctl.clip === mctl.state && c && c.track) { t = c.track[clamp(mctl.frame, 0, c.track.length - 1)]; ext = null; }
      else { t = ATL.stills[sd]; ext = mctl.state.endsWith('in') ? 0 : 1; }
    } else return null;
    const u = sd === 'L' ? t[0] : t[2], v = sd === 'L' ? t[1] : t[3];
    if (ext === null) ext = sd === 'L' ? sstep(0.70, 0.47, v) : sstep(0.69, 0.53, v);
    return { sd, u, v, nu: t[4], ext };
  }
  /* qatlamni virtual kameraga moslab joylash (faqat o'zgarganda yoziladi) */
  let lastLayer = '', baseW = 0;
  function placeLayer() {
    const hv = 2 * TAN * cam.z, k = vh / hv, w = FW * k, h = FH * k, lx = vw / 2 - w / 2 - cam.x * k, ty = vh / 2 - h / 2 + cam.y * k;
    if (!lastLayer) { const f = mentorFrame(); baseW = FW * vh / (2 * TAN * f.z); mlayer.style.width = baseW.toFixed(1) + 'px'; mlayer.style.height = (baseW * FH / FW).toFixed(1) + 'px'; }
    const sig = `translate3d(${lx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${(w / baseW).toFixed(4)})`;
    if (sig === lastLayer) return; lastLayer = sig; mlayer.style.transform = sig;   // faqat transform — qayta joylashtirish (layout) yo'q
  }

  /* ------------------------------------------------------------------------
     7. KAFT USTIDAGI G'ILDIRAK — kaftdan chiqqan nur ustida suzadi
        Qo'l ko'tarilgani sari o'sadi, tushganda kaftga "singib" ketadi.
     ------------------------------------------------------------------------ */
  const WHEEL_ITEMS = {
    L: [['0L', 'award', 'IELTS 8+ & Multilevel'], ['0R', 'read', 'A1–C1 Reading'], ['1L', 'pen', 'Writing & Essay'], ['2L', 'mic', 'Speaking · 40 savol'], ['4L', 'qr', 'QR Kabinet · 450 kun']],
    R: [['1R', 'layers', 'Grammar · 12 zamon'], ['2R', 'head', 'Listening & Dictation'], ['3L', 'zap', 'Word Sprint · 60s'], ['3R', 'target', 'Daraja testi & ball'], ['4R', 'send', 'Bepul 1-dars']]
  };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'bh-beam'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs>
      <linearGradient id="bhCone" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d1fae5" stop-opacity=".95"/><stop offset=".55" stop-color="#34d399" stop-opacity=".3"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></linearGradient>
      <radialGradient id="bhPalm"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="#a7f3d0" stop-opacity=".8"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></radialGradient>
      <filter id="bhSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <polygon class="bh-cone" fill="url(#bhCone)" filter="url(#bhSoft)" points="0,0 0,0 0,0 0,0"/>
    <ellipse class="bh-palm" fill="url(#bhPalm)" rx="40" ry="12" opacity="0"/>`;
  root.insertBefore(svg, $('.bh-ui'));
  const cone = svg.querySelector('.bh-cone'), palm = svg.querySelector('.bh-palm');
  const v3 = new THREE.Vector3();
  function frameToScreen(u, v) { v3.set((u - 0.5) * FW, (0.5 - v) * FH, 0).applyMatrix4(mentorMesh.matrixWorld).project(camera); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; }
  function frameToScreenSafe(u, v) { const f = mentorFrame(); const hv = 2 * TAN * f.z; return [vw / 2 + ((u - 0.5) * FW - f.tx) / (hv * aspect) * vw, vh / 2 - (((0.5 - v) * FH) - f.ty) / hv * vh]; }
  function alignSides() {   // yon kartalar kaft ko'tariladigan balandlikda
    if (!ATL || isMobile()) return;
    const yl = frameToScreenSafe(ATL.stills.L[0], ATL.stills.L[1])[1];
    const yr = frameToScreenSafe(ATL.stills.R[2], ATL.stills.R[3])[1];
    root.style.setProperty('--bh-hand-l', clamp(yl, 220, vh - 200) + 'px');
    root.style.setProperty('--bh-hand-r', clamp(yr, 220, vh - 200) + 'px');
  }
  const ROWS = 7, ROW_H = () => (isMobile() ? 46 : 52);
  const mod = (a, n) => ((a % n) + n) % n;
  function makeWheel(sd) {
    const items = WHEEL_ITEMS[sd];
    const el = document.createElement('div');
    el.className = `bh-wheel bh-wheel-${sd.toLowerCase()}`; el.setAttribute('role', 'listbox'); el.tabIndex = -1;
    el.setAttribute('aria-label', sd === 'L' ? 'Bo‘limlar' : 'Laboratoriya'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="bh-wheel-hd">${sd === 'L' ? 'Bo‘limlar' : 'Laboratoriya'}</div><div class="bh-wheel-drum"><div class="bh-wheel-band"></div></div><div class="bh-wheel-ft">Aylantiring · markazdagini bosing</div>`;
    const drum = el.querySelector('.bh-wheel-drum');
    const rows = Array.from({ length: ROWS }, () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bh-wheel-it'; b.tabIndex = -1; drum.appendChild(b); return b; });
    root.appendChild(el);
    const W = { sd, el, drum, rows, items, pos: 0, vel: 0, drag: null, open: 0, shown: false, cx: 0, cy: 0, last: -1, live: false, dh: 0,
      center() { return mod(Math.round(this.pos), items.length); },
      draw() {
        const base = Math.round(this.pos), RH = ROW_H(), sig = this.pos.toFixed(4) + RH;
        if (sig === this.sig) return; this.sig = sig;                   // o'zgarmagan bo'lsa qayta chizilmaydi
        rows.forEach((b, j) => {
          const i = base + j - 3, off = i - this.pos, a = Math.abs(off), it = items[mod(i, items.length)];
          if (b.dataset.k !== it[0]) { b.dataset.k = it[0]; b.innerHTML = `<svg class="bh-i"><use href="#bh-ic-${it[1]}"/></svg><span>${it[2]}</span>`; }
          const ang = clamp(off * 22, -80, 80);
          b.style.transform = `translate3d(0,${(Math.sin(ang * Math.PI / 180) * RH * 2.6).toFixed(1)}px,0) rotateX(${(-ang).toFixed(1)}deg) scale(${(1.08 - Math.min(a, 3) * 0.1).toFixed(3)})`;
          b.style.opacity = Math.max(0, 1 - a * 0.36).toFixed(2);
          b.style.zIndex = String(10 - Math.min(9, Math.round(a * 2)));
          b.setAttribute('aria-hidden', a > 2.2 ? 'true' : 'false');
          b.classList.toggle('is-c', a < 0.5);
        });
        const c = this.center();
        if (c !== this.last) {
          if (this.last !== -1) { sfx.tick(); if (sfx.on && navigator.vibrate && isMobile()) { try { navigator.vibrate(5); } catch (_) {} } }
          this.last = c; el.setAttribute('aria-label', `${sd === 'L' ? 'Bo‘limlar' : 'Laboratoriya'}: ${items[c][2]}`);
        }
      },
      step(dt) {
        if (!this.drag) {
          if (Math.abs(this.vel) > 0.0015) { this.pos += this.vel * dt * 60; this.vel *= Math.pow(0.9, dt * 60); }
          else { this.vel = 0; const r = Math.round(this.pos); this.pos = Math.abs(r - this.pos) < 0.002 ? r : this.pos + (r - this.pos) * Math.min(1, dt * 14); }
        }
        this.draw();
      },
      go(idx) { this.vel = 0; const n = items.length, cur = this.center(); let d = mod(idx - cur, n); if (d > n / 2) d -= n; gsap.to(this, { pos: Math.round(this.pos) + d, duration: 0.42, ease: 'power3.out' }); },
      pick() { const it = items[this.center()]; sfx.chime(); closeWheel(true); openBook(+it[0][0], it[0][1], true); }
    };
    let lastNotch = 0;
    el.addEventListener('wheel', (e) => {
      if (!W.live) return; e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
      if (Math.abs(d) >= 50) { const now = performance.now(); if (now - lastNotch > 110) { lastNotch = now; W.go(W.center() + Math.sign(d)); } }
      else W.vel = clamp(W.vel + d * 0.0012, -0.5, 0.5);
    }, { passive: false });
    el.addEventListener('pointerdown', (e) => { if (!W.live) return; W.drag = { y: e.clientY, p: W.pos, ly: e.clientY, t: performance.now(), moved: 0 }; try { el.setPointerCapture(e.pointerId); } catch (_) {} gsap.killTweensOf(W); });
    el.addEventListener('pointermove', (e) => { if (!W.drag) return; const now = performance.now(), RH = ROW_H();
      W.vel = ((W.drag.ly - e.clientY) / RH) / Math.max(1, (now - W.drag.t) / 16.7); W.drag.t = now; W.drag.ly = e.clientY;
      W.drag.moved = Math.max(W.drag.moved, Math.abs(e.clientY - W.drag.y)); W.pos = W.drag.p + (W.drag.y - e.clientY) / RH; });
    el.addEventListener('pointerup', (e) => { const d = W.drag; W.drag = null; if (!d) return;
      if (d.moved < 6) { const hit = document.elementFromPoint(e.clientX, e.clientY), b = hit && hit.closest('.bh-wheel-it'); W.vel = 0; if (!b || !el.contains(b)) return;
        if (b.classList.contains('is-c')) W.pick(); else W.go(W.items.findIndex((x) => x[0] === b.dataset.k)); } });
    el.addEventListener('pointercancel', () => { W.drag = null; });
    return W;
  }
  const wheels = { L: makeWheel('L'), R: makeWheel('R') };
  let openSide = null;
  /* kitob ochilishi videosini oldindan tayyorlash: tugmaga yaqinlashganda yoki g'ildirak ochilganda */
  root.addEventListener('pointerover', (e) => { if (e.target.closest && e.target.closest('[data-bh-open],[data-go]') && mode === 'mentor' && !mctl.busy) useMisc('open'); }, { passive: true });
  root.addEventListener('touchstart', (e) => { if (e.target.closest && e.target.closest('[data-bh-open],[data-go]') && mode === 'mentor' && !mctl.busy) useMisc('open'); }, { passive: true });
  function openWheel(sd, key) {
    if (mode !== 'mentor') return;
    openSide = sd; mctl.want = sd; sfx.unlock();
    setTimeout(() => { if (openSide && misc && !misc.classList.contains('is-on')) useMisc('open'); }, 1500);   // tanlash ehtimoli — kitob videosi tayyor tursin
    root.classList.toggle('bh-wl', sd === 'L'); root.classList.toggle('bh-wr', sd === 'R');
    if (key) { const W = wheels[sd], i = W.items.findIndex((x) => x[0] === key); if (i >= 0) { if (!W.shown) { W.pos = i; W.vel = 0; } else W.go(i); } }
  }
  function closeWheel(silent) {
    if (!openSide) return;
    wheels[openSide].live = false; openSide = null; mctl.want = null;
    root.classList.remove('bh-wl', 'bh-wr', 'bh-wl-live', 'bh-wr-live');
    if (!silent) { const b = $('[data-bh-open]'); b && b.focus({ preventScroll: true }); }
  }
  /* har kadrda: g'ildirak kaftning haqiqiy joyiga ergashadi */
  function updateHand(dt) {
    const hs = handState(), mob = isMobile();
    let pxy = null;
    if (hs) pxy = frameToScreen(hs.u, hs.v);
    ['L', 'R'].forEach((sd) => {
      const W = wheels[sd], ext = hs && hs.sd === sd ? hs.ext : 0;
      const target = openSide === sd ? ext : Math.min(ext, W.open);
      W.open += (target - W.open) * Math.min(1, dt * 12);
      const on = W.open > 0.02;
      if (on !== W.shown) { W.shown = on; W.el.classList.toggle('is-on', on); W.el.setAttribute('aria-hidden', on ? 'false' : 'true'); }
      const live = on && openSide === sd && W.open > 0.52;
      if (live !== W.live) { W.live = live; W.el.classList.toggle('is-live', live); root.classList.toggle(sd === 'L' ? 'bh-wl-live' : 'bh-wr-live', live); }
      if (!on) return;
      if (pxy && hs.sd === sd) {
        // yuqoridagi muallif bloki / ovoz tugmasini to'smaslik
        let top = mob ? 70 : 64; const gap = mob ? 10 : 14;
        if (!W.topCache || performance.now() - W.topCache.t > 600) {
          const R = root.getBoundingClientRect(); let t2 = top;
          $$('.bh-author, .bh-snd, .bh-ui > .bh-xp').forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width) return;
            const l = r.left - R.left, rr = r.right - R.left, wx = pxy[0] - 130, wx2 = pxy[0] + 130;
            if (rr > wx && l < wx2) t2 = Math.max(t2, r.bottom - R.top + 8); });
          W.topCache = { t: performance.now(), v: t2 };
        }
        top = W.topCache.v;
        const want = clamp(pxy[1] - gap - top - 54, mob ? 150 : 170, mob ? 240 : 300);   // baraban balandligi kaftdan yuqoridagi joyga moslanadi
        if (Math.abs(want - W.dh) > 4) { W.dh = want; W.drum.style.height = want + 'px'; }
        const ww = W.el.offsetWidth || 230, wh = W.el.offsetHeight || 340;
        const x = clamp(pxy[0] - ww / 2, 8, vw - ww - 8), y = Math.max(top, pxy[1] - gap - wh);
        const k = W.cx ? Math.min(1, dt * 16) : 1; W.cx += (x - W.cx) * k; W.cy += (y - W.cy) * k;
      }
      const s = 0.35 + 0.65 * W.open;
      const tf = `translate3d(${W.cx.toFixed(1)}px,${W.cy.toFixed(1)}px,0) perspective(900px) rotateX(7deg) scale(${s.toFixed(3)})`, op = sstep(0.05, 0.7, W.open).toFixed(2);
      if (tf !== W.tf) { W.tf = tf; W.el.style.transform = tf; }          // o'zgarmasa DOM'ga yozilmaydi (layout/paint yo'q)
      if (op !== W.op) { W.op = op; W.el.style.opacity = op; }
      W.step(dt);
    });
    // kaftdagi nur va gologramma konusi
    const ex = hs ? hs.ext : 0;
    svg.style.opacity = ex > 0.02 ? 1 : 0;
    if (hs && ex > 0.02) {
      const W = wheels[hs.sd], ww = W.el.offsetWidth || 230, wh = W.el.offsetHeight || 340, s = 0.35 + 0.65 * W.open;
      palm.setAttribute('cx', pxy[0].toFixed(1)); palm.setAttribute('cy', (pxy[1] - 6).toFixed(1));
      palm.setAttribute('rx', (22 + 22 * ex).toFixed(1)); palm.setAttribute('ry', (7 + 6 * ex).toFixed(1)); palm.setAttribute('opacity', (0.35 + 0.65 * ex).toFixed(3));
      const wb = W.cy + wh, half = (ww * s) / 2 * 0.86, cx = W.cx + ww / 2;
      cone.setAttribute('points', `${(pxy[0] - 10).toFixed(1)},${(pxy[1] - 6).toFixed(1)} ${(pxy[0] + 10).toFixed(1)},${(pxy[1] - 6).toFixed(1)} ${(cx + half).toFixed(1)},${wb.toFixed(1)} ${(cx - half).toFixed(1)},${wb.toFixed(1)}`);
      cone.setAttribute('opacity', (W.open * 0.95).toFixed(3));
    }
  }

  /* ------------------------------------------------------------------------
     8. KITOB HOLATI — betlar, varaqlash, swipe, raycast
        Kompyuter: ikki betli ochiq kitob (spread). Telefon (tik): bitta bet joyida turadi,
        varaq burchagidan ko'tarilib ag'dariladi — kamera surilmaydi.
     ------------------------------------------------------------------------ */
  const dotsEl = $('.bh-dots');
  const setPage = (mesh, pg, phys, hover) => { mesh.userData.pg = pg; mesh.material.uniforms.uMap.value = pageTex(pg, phys, hover); };
  function showSpread() {
    if (single()) { spread = cur >> 1; setPage(pageR, cur, 'R', hoverKey === cur + 'R'); setPage(pageL, Math.max(0, cur - 1), 'L', false); }
    else { cur = spread * 2; setPage(pageL, spread * 2, 'L', hoverKey === spread * 2 + 'L'); setPage(pageR, spread * 2 + 1, 'R', hoverKey === spread * 2 + 1 + 'R'); }
    pageL.material.uniforms.uShade.value = pageR.material.uniforms.uShade.value = 0;
    paintNav(); redraw(3);
  }
  function paintNav() {
    if (!dotsEl) return;
    if (!dotsEl.children.length) dotsEl.innerHTML = SPREADS.map((_, i) => `<button class="bh-dot" type="button" role="tab" aria-label="${i + 1}-varoq" data-dot="${i}"></button>`).join('');
    const sp = single() ? cur >> 1 : spread;
    $$('.bh-dot').forEach((d, i) => { d.classList.toggle('is-on', i === sp); d.setAttribute('aria-selected', i === sp); });
    const pv = $('[data-bh-prev]'), nx = $('[data-bh-next]');
    if (pv) pv.disabled = single() ? cur === 0 : spread === 0;
    if (nx) nx.disabled = single() ? cur === NPAGES - 1 : spread === SPREADS.length - 1;
  }
  const flipS = { p: 0, dir: 0, busy: false };
  function prepFlip(dir) {
    if (single()) {
      const to = cur + dir; if (to < 0 || to >= NPAGES) return false;
      flipS.to = to;
      if (dir > 0) {   // joriy bet ko'tarilib chapga ag'dariladi, ostidan keyingi bet chiqadi
        leafFront.material.uniforms.uMap.value = pageTex(cur, 'R'); leafBack.material.uniforms.uMap.value = pageTex(cur, 'R');
        setPage(pageR, to, 'R');
      } else {         // oldingi bet chapdan kelib ustiga yopiladi
        leafFront.material.uniforms.uMap.value = pageTex(to, 'R'); leafBack.material.uniforms.uMap.value = pageTex(to, 'R');
      }
      leafBack.material.uniforms.uShow.value = 0.1;          // varaq orqasi: matn qog'oz orqali xira ko'rinadi
    } else {
      const to = spread + dir; if (to < 0 || to >= SPREADS.length) return false;
      flipS.to = to;
      if (dir > 0) {
        leafFront.material.uniforms.uMap.value = pageTex(spread * 2 + 1, 'R'); leafBack.material.uniforms.uMap.value = pageTex(to * 2, 'L');
        setPage(pageR, to * 2 + 1, 'R');
      } else {
        leafBack.material.uniforms.uMap.value = pageTex(spread * 2, 'L'); leafFront.material.uniforms.uMap.value = pageTex(to * 2 + 1, 'R');
        setPage(pageL, to * 2, 'L');
      }
      leafBack.material.uniforms.uShow.value = 1;
    }
    flipS.dir = dir; flipS.p = 0; flipS.busy = true;
    bendLeaf(0, dir); leaf.visible = true; sfx.page(); redraw(3);
    return true;
  }
  function shadeFor(p, dir) {       // varaq ostidagi betga tushadigan soya
    const v = Math.sin(Math.PI * p) * 0.22;
    if (dir > 0) { pageR.material.uniforms.uShade.value = v * (1 - p); pageL.material.uniforms.uShade.value = single() ? 0 : v * p; }
    else { pageL.material.uniforms.uShade.value = single() ? 0 : v * (1 - p); pageR.material.uniforms.uShade.value = v * p; }
  }
  function finishFlip(commit) {
    const dir = flipS.dir;
    return new Promise((res) => {
      gsap.to(flipS, { p: commit ? 1 : 0, duration: RM ? 0.01 : (commit ? 0.8 : 0.42) * (commit ? 1 - flipS.p * 0.5 : 0.5 + flipS.p), ease: commit ? 'power2.inOut' : 'power2.out',
        onUpdate: () => { bendLeaf(flipS.p, dir); shadeFor(flipS.p, dir); },
        onComplete: () => {
          leaf.visible = false;
          if (commit) { if (single()) cur = flipS.to; else spread = flipS.to; addXp(1, 'flip-' + (single() ? cur : spread)); }
          flipS.busy = false; flipS.dir = 0; showSpread();
          res(commit);
        } });
    });
  }
  function flip(dir) { if (flipS.busy || mode !== 'book') return Promise.resolve(false); if (!prepFlip(dir)) { nudge(dir); return Promise.resolve(false); } return finishFlip(true); }
  function nudge(dir) { gsap.fromTo(book.rotation, { y: 0 }, { y: -dir * 0.04, duration: 0.18, yoyo: true, repeat: 1, ease: 'sine.inOut' }); }
  function next() { if (mode === 'book' && !flipS.busy) flip(1); }
  function prev() { if (mode === 'book' && !flipS.busy) flip(-1); }
  async function goTo(target) {      // target: telefonda bet, kompyuterda varoq
    if (flipS.busy) return;
    let guard = 12;
    while ((single() ? cur : spread) !== target && guard--) { const ok = await flip(target > (single() ? cur : spread) ? 1 : -1); if (!ok) break; }
  }
  function pulse(mesh) { const m = mesh.material.uniforms.uGlow; gsap.fromTo(m, { value: 0 }, { value: 1, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut', onUpdate: () => redraw(2) }); }

  /* raycast: hover + bosish */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hoverKey = null;
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect(); ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(single() ? [pageR] : [pageL, pageR], false)[0];
    if (!hit) return null;
    const sd = hit.object.userData.side, pg = hit.object.userData.pg, b = btnRects[pg + sd], uv = hit.uv;
    return { sd, pg, mesh: hit.object, onBtn: !!(b && uv.x >= b[0] && uv.x <= b[2] && uv.y >= b[1] && uv.y <= b[3]) };
  }
  function setHover(key) {
    if (key === hoverKey) return; hoverKey = key; canvas.style.cursor = key ? 'pointer' : '';
    if (!flipS.busy) showSpread();
  }

  /* swipe / drag — varaq barmoq ortidan egiladi; sahifa yuqoriga-pastga siljimaydi */
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'book' || flipS.busy) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), on: false, kind: null };
  });
  canvas.addEventListener('touchmove', (e) => { if (drag && drag.on && e.cancelable) e.preventDefault(); }, { passive: false });
  window.addEventListener('pointermove', (e) => {
    if (mode === 'book' && e.pointerType === 'mouse' && !drag) { const h = pick(e.clientX, e.clientY); setHover(h && h.onBtn ? h.pg + h.sd : null); }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      drag.on = true; const dir = dx < 0 ? 1 : -1;
      drag.kind = prepFlip(dir) ? 'flip' : 'none'; drag.dir = dir;
    }
    if (drag.kind === 'flip') { flipS.p = clamp((drag.dir > 0 ? -dx : dx) / (vw * (single() ? 0.75 : 0.45)), 0, 1); bendLeaf(flipS.p, drag.dir); shadeFor(flipS.p, drag.dir); redraw(2); }
  }, { passive: true });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.on) return;
    const v = (e.clientX - d.x) / Math.max(1, performance.now() - d.t);
    if (d.kind === 'flip') finishFlip(e.type !== 'pointercancel' && (flipS.p > 0.3 || Math.abs(v) > 0.45));
    canvas.dataset.dragged = '1'; setTimeout(() => { delete canvas.dataset.dragged; }, 60);
  };
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('click', (e) => {
    if (mode !== 'book' || canvas.dataset.dragged || flipS.busy) return;
    const h = pick(e.clientX, e.clientY); if (!h) return;
    dive(h.pg, h.mesh);
  });

  /* ------------------------------------------------------------------------
     9. OCHISH / YOPISH / ICHIGA KIRISH (GSAP ketma-ketliklari)
     ------------------------------------------------------------------------ */
  function primeBook() {}
  function setFade(v) { fadeMats.forEach((m) => { m.uniforms.uFade.value = v; }); }
  /* ochish: 3D kitob ustozning qo'lidagi kitobdan "uchib chiqadi" va ochiladi */
  /* kitob ochilishi: ustoz kitobni kameraga uzatadi (haqiqiy video) → kamera kitobga kiradi →
     3D kitob (matnli betlar) silliq paydo bo'ladi. Yopilishi — teskari video. */
  /* videoning oxirgi kadridagi kitob bilan 3D kitob ekranda bir joyga tushadi (o'tish sezilmaydi) */
  function bookIntroFrame() {
    const m = mentorFrame(), hvm = 2 * TAN * m.z, hv = (2 * W + 0.24) * hvm / (FW * 1.12), y = m.y * hv / hvm;
    return { x: 0, y, z: distFor(hv), tx: 0, ty: y, tz: 0 };
  }
  function prepBook() {
    setBook({ s: 1, x: 0, y: 0, z: 0, r: BOOK_TILT }); rightHalf.rotation.y = 0; setFade(1); book.visible = true;
    desk.visible = true; deskMat.uniforms.uOp.value = 1; wideMat.uniforms.uMix.value = 1;
  }
  /* ochilish videosini bosib o'tkazib yuborish mumkin */
  root.addEventListener('pointerdown', () => {
    if (mode === 'opening' && mctl.clip === 'open') { glHold = false; redraw(30); root.classList.add('bh-book-on'); mlayer.classList.add('is-out'); mctl.token++; }
  }, true);
  async function openBook(s = 0, sd = 'L', doPulse = false, fromPop = false) {
    if (mode !== 'mentor') return;
    checkIn(); sfx.unlock();
    spread = s; cur = s * 2 + (sd === 'R' ? 1 : 0); hoverKey = null;
    if (!fromPop) { try { history.pushState({ bh: 'book' }, ''); } catch (_) {} }
    closeWheel(true); setMode('opening');
    const D = RM ? 0.01 : 1;
    const prevState = mctl.state;
    mctl.want = null; mctl.active = false;
    if (mctl.busy) { cutClip('I', 0.01); mctl.busy = false; }
    // qo'l to'liq ko'tarilgan bo'lsa — avval tushiradi, yarim yo'lda bo'lsa darhol o'tadi
    if (prevState === 'L' || prevState === 'R') { if (!(await playClip(prevState + 'out', 'I', false, 2))) showStill('I', 0.25); }
    else showStill('I', 0.15);
    mctl.state = 'I';
    prepBook(); showSpread(); snapCam(bookIntroFrame());
    sfx.whoosh();
    glHold = true;                                                        // video ekranni to'liq qoplaganda 3D chizilmaydi (GPU bo'sh)
    const played = RM ? false : await playClip('open', null, true, 1.5);     // oxirgi kadr (ochiq kitob) ekranda qoladi
    glHold = false; redraw(30); root.classList.add('bh-book-on');        // 3D kitob qatlam ostida tayyor
    await twoFrames();
    mlayer.classList.add('is-out');                                       // video qatlami eriydi → 3D kitob
    setTimeout(() => { if (clips.open) { clips.open.v.classList.remove('is-on'); } showStill('I'); useMisc('close'); }, 600);
    setTimeout(() => sfx.page(), 120);
    await tweenCam(bookFrame(), (played ? 0.9 : 0.7) * D, 'power2.out');
    setMode('book'); redraw(4);
    const hint = $('.bh-hint'); if (hint) { hint.classList.remove('is-gone'); setTimeout(() => hint.classList.add('is-gone'), 3200); }
    addXp(5, 'book-open');
    if (doPulse) setTimeout(() => pulse(single() || sd === 'R' ? pageR : pageL), 250);
    setTimeout(() => { const b = $('[data-bh-next]'); b && b.focus({ preventScroll: true }); }, 300);
  }
  async function closeBook(fromPop = false) {
    if (mode !== 'book') return;
    if (!fromPop && history.state && history.state.bh === 'book') { history.back(); return; }
    setMode('closing'); setHover(null); sfx.whoosh();
    if (flipS.busy) { gsap.killTweensOf(flipS); leaf.visible = false; flipS.busy = false; showSpread(); }
    const D = RM ? 0.01 : 1;
    mobCam.hv = 0;
    await tweenCam(bookIntroFrame(), 0.45 * D, 'power2.in');
    const c = clips.close, ready = !RM && c && misc && misc.dataset.n === 'close' && misc.readyState >= 2;
    if (ready) { try { misc.currentTime = 0; } catch (_) {} misc.classList.add('is-on'); showStill(null); } else showStill('I');
    mlayer.classList.remove('is-out');                                     // qatlam qaytadi (yopilish videosining 1-kadri = ochiq kitob)
    await sleep(380 * D);
    glHold = true; root.classList.remove('bh-book-on');
    snapCam(mentorFrame()); lastLayer = ''; placeLayer();
    if (ready) { if (!(await playClip('close', 'I', false, 1.7))) { misc.classList.remove('is-on'); showStill('I'); } }
    setTimeout(() => useMisc('blink'), 800);
    book.visible = false; desk.visible = false; glHold = false;
    mentorReset(); setMode('mentor'); mctl.active = true; react();
    setTimeout(() => { const b = $('[data-bh-open]'); b && b.focus({ preventScroll: true }); }, 200);
  }
  async function dive(pg, mesh) {
    if (mode !== 'book' || flipS.busy) return;
    setMode('dive'); setHover(null);
    const p = PG(pg), sd = mesh.userData.side;
    const c = mesh.localToWorld(new THREE.Vector3(sd === 'L' ? -W / 2 : W / 2, 0.2, 0.12));
    const f = bookFrame(), back = { ...f };
    const fl = $('.bh-flash'); const sp = c.clone().project(camera);
    fl.style.setProperty('--bh-fx', ((sp.x + 1) / 2 * 100) + '%'); fl.style.setProperty('--bh-fy', ((1 - sp.y) / 2 * 100) + '%');
    sfx.whoosh();
    tweenCam({ x: c.x, y: c.y - 0.3, z: c.z + 2.2, tx: c.x, ty: c.y, tz: c.z }, RM ? 0.01 : 0.62, 'power2.in');
    setTimeout(() => fl.classList.add('is-on'), RM ? 0 : 330);
    await sleep(RM ? 20 : 600);
    openConsole({ kick: `${String(pg + 1).padStart(2, '0')}-bet · ${p.kick}`, title: p.title, items: p.items }, 0, true);
    snapCam({ ...back, z: back.z * 0.72, y: back.y * 0.72 + c.y * 0.28, x: back.x * 0.72 + c.x * 0.28 });
    fl.classList.remove('is-on');
    setMode('book');
  }

  /* ------------------------------------------------------------------------
     10. KURSOR ZONALARI · PARALLAKS · TELEFON
     ------------------------------------------------------------------------ */
  root.addEventListener('pointermove', (e) => {
    const r = root.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    if (e.pointerType === 'mouse') { par.x = nx * 2 - 1; par.y = ny * 2 - 1; }
    if (mode !== 'mentor' || e.pointerType !== 'mouse') return;
    const card = e.target.closest('.bh-side-l .bh-card, .bh-side-r .bh-card');
    if (card) openWheel(card.closest('.bh-side-l') ? 'L' : 'R', card.dataset.go);   // qo'l shu tomonga, g'ildirak shu mavzuda
  }, { passive: true });
  root.addEventListener('pointerleave', () => { par.x = par.y = 0; });
  /* g'ildirakdan tashqarini bosish — qo'l tushadi (tanlanmaguncha qo'l turaveradi) */
  document.addEventListener('pointerdown', (e) => {
    if (!openSide || mode !== 'mentor') return;
    if (e.target.closest('.bh-wheel, .bh-side-l, .bh-side-r, .bh-handle')) return;
    closeWheel();
  }, true);
  /* telefon: chetdagi tutqichlar va chetdan surish */
  [['L', 'book', 'Bo‘limlar'], ['R', 'layers', 'Laboratoriya']].forEach(([sd, icon, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `bh-handle bh-handle-${sd.toLowerCase()} bh-glass`;
    b.innerHTML = `<svg class="bh-i"><use href="#bh-ic-${icon}"/></svg><span class="bh-handle-tx">${label}</span>`; b.setAttribute('aria-label', label + ' g‘ildiragini ochish');
    b.addEventListener('click', () => { if (openSide === sd) closeWheel(); else openWheel(sd); });
    $('.bh-ui').appendChild(b);
  });
  let tStart = null;
  root.addEventListener('touchstart', (e) => { if (mode === 'mentor' && !e.target.closest('.bh-wheel')) tStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  root.addEventListener('touchmove', (e) => {
    if (mode !== 'mentor' || !tStart) return;
    const dx = e.touches[0].clientX - tStart.x, dy = e.touches[0].clientY - tStart.y; par.x = clamp(dx / vw * 2, -1, 1);
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { openWheel(dx < 0 ? 'L' : 'R'); tStart = null; }
  }, { passive: true });
  root.addEventListener('touchend', () => { tStart = null; gsap.to(par, { x: 0, y: 0, duration: 0.8 }); }, { passive: true });

  /* ------------------------------------------------------------------------
     11. RENDER SIKLI — moslashuvchan sifat, ko'rinmasa to'xtaydi
     ------------------------------------------------------------------------ */
  const clock = new THREE.Clock();
  let running = false, inView = true, firstFrame = false;
  const look = new THREE.Vector3();
  function tick() {
    const rawDt = clock.getDelta(), dt = Math.min(rawDt, 0.05), t = clock.elapsedTime;
    mTick();
    const k = 1 - Math.exp(-dt * 5);
    par.cx += (par.x - par.cx) * k; par.cy += (par.y - par.cy) * k;
    // ustoz rejimida kamera QIMIRLAMAYDI (tebranish/parallaks yo'q); kitobda yengil parallaks
    const mob = isMobile(), amp = mode === 'book' && !mob && !RM ? 0.12 : 0;
    if (mob && aspect < 1.05 && mode === 'mentor') Object.assign(cam, mobileMentorFrame(dt));   // telefon: kamera faqat qo'l ko'tarilganda kaftga suriladi
    const ox = par.cx * amp, oy = -par.cy * amp * 0.55;
    camera.position.set(cam.x + ox, cam.y + oy, cam.z);
    look.set(cam.tx + ox * 0.18, cam.ty + oy * 0.18, cam.tz); camera.lookAt(look); camera.updateMatrixWorld();
    if (mode === 'mentor') placeLayer();
    partMat.uniforms.uTime.value = t; particles.visible = partMat.uniforms.uOpacity.value > 0.01;
    if (mode === 'book' && !drag) book.rotation.y += ((par.cx * 0.035) - book.rotation.y) * k;
    // kadr o'zgarmasa qayta chizilmaydi — ustoz qotib turganda GPU/batareya tinch
    if (needRender(t)) { renderer.render(scene, camera); lastDraw = t; }
    updateHand(dt);
    governor(rawDt);
  }
  /* kerak bo'lgandagina chizish */
  let lastDraw = -1, forceDraw = 30, lastCam = '';
  let glHold = false;
  function needRender(t) {
    if (mode === 'mentor' || glHold) return false;                // ustoz — DOM qatlamida; WebGL umuman chizmaydi
    if (forceDraw > 0) { forceDraw--; return true; }
    if (mode !== 'book' || flipS.busy || drag) return true;
    const ck = camera.position.x.toFixed(4) + camera.position.y.toFixed(4) + camera.position.z.toFixed(4) + book.rotation.y.toFixed(4);
    if (ck !== lastCam) { lastCam = ck; return true; }
    return t - lastDraw > 1;
  }
  const redraw = (n = 3) => { forceDraw = Math.max(forceDraw, n); };
  /* FPS nazoratchisi: sekinlashsa avval aniqlik, keyin effektlar, keyin video o'chadi — sayt qotmaydi */
  let ema = 16.7, slowT = 0, level = 0;
  function governor(dt) {
    if (!running || dt <= 0 || dt > 0.25) return;
    if (mode === 'mentor' || !(flipS.busy || drag || gsap.isTweening(cam))) { slowT = 0; return; }   // faqat 3D harakat paytida o'lchanadi
    ema += (dt * 1000 - ema) * 0.08;
    slowT = ema > 28 ? slowT + dt : Math.max(0, slowT - dt * 0.5);
    if (slowT < (PR > 1.01 ? 1.5 : 3)) return;
    slowT = 0; ema = 18;
    if (PR > 1.01) { PR = Math.max(1, PR - 0.25); renderer.setPixelRatio(PR); renderer.setSize(vw, vh, false); partMat.uniforms.uPR.value = PR; }
    else if (level === 0) { level = 1; partMat.uniforms.uOpacity.value = 0; scene.remove(particles); }
    else if (level === 1) { level = 2; root.dataset.tier = 'lite'; }
  }
  /* bo'sh vaqtda: 1-varoq teksturalari + 3D shaderlarini oldindan tayyorlash (kitob birinchi ochilganda qotmaydi) */
  function warmBook() {
    try {
      [pageTex(0, 'L'), pageTex(0, 'R'), pageTex(1, 'R')].forEach((t) => renderer.initTexture(t));
      const bv = book.visible, dv = desk.visible; book.visible = desk.visible = leaf.visible = true;
      renderer.compile(scene, camera); book.visible = bv; desk.visible = dv; leaf.visible = false;
    } catch (_) {}
  }
  function startLoop() { if (running || !inView || document.hidden || conOpen) return; running = true; clock.getDelta(); renderer.setAnimationLoop(tick); if (mode === 'mentor') mentorStart(); }
  function stopLoop() { running = false; renderer.setAnimationLoop(null); mentorStop(); sfx.pause(); if (openSide && !inView) closeWheel(true); }
  /* WebGL konteksti yo'qolsa (eski telefon, fon rejimi) — poster ko'rinadi, qaytganda davom etadi */
  let ctxLost = 0;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ctxLost++; if (mode !== 'mentor') { root.classList.remove('bh-book-on'); } stopLoop(); }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    if (ctxLost > 2) { root.classList.add('bh-gl-off'); return; }      // tez-tez yo'qolsa — oddiy poster rejimida qoladi
    layout(); redraw(10); startLoop();
  }, false);
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; inView ? startLoop() : stopLoop(); }, { threshold: 0.02 }).observe(root);
  document.addEventListener('visibilitychange', () => { document.hidden ? stopLoop() : (startLoop(), sfx.resume()); });
  let rzT; window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(layout, 60); }, { passive: true });
  /* ------------------------------------------------------------------------
     14. TO'LIQ EKRANLI KONSOL (mavjud Lab va darsliklar)
     ------------------------------------------------------------------------ */
  const con = document.querySelector('.bhc');
  const conMain = con.querySelector('.bhc-main'), conTabs = con.querySelector('.bhc-tabs'), conExt = con.querySelector('.bhc-ext');
  let conOpen = false, conEntry = null, labHome = null, lastFocus = null, cameFromBook = false, closeTimer = null;

  function restoreLab() {
    if (!labHome) return;
    const st = document.getElementById('hub-stage');
    if (st && labHome.parent) labHome.parent.insertBefore(st, labHome.next);
    labHome = null;
  }
  function renderItem(i) {
    const it = conEntry.items[i];
    $$('.bhc-tab', con).forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', k === i); });
    restoreLab();
    conMain.scrollTop = 0;
    conExt.hidden = true;
    addXp(5, 'item-' + (it.href || it.tab || it.t));
    if (it.t === 'lab') {
      const st = document.getElementById('hub-stage');
      if (!EXT && st && typeof window.HT_SELECT_TAB === 'function') {
        labHome = { parent: st.parentNode, next: st.nextSibling };
        conMain.innerHTML = '<div class="bhc-lab"></div>';
        conMain.firstChild.appendChild(st);
        window.HT_SELECT_TAB(it.tab);
        const tb = document.querySelector(`#hub-tabs .tab-btn[data-tab="${it.tab}"]`); tb && tb.click();
      } else {
        conMain.innerHTML = EXT
          ? `<div class="bhc-pane"><h3>${it.label}</h3><p>Bu interaktiv mashq saytning «Amaliy mashqlar» laboratoriyasida ishlaydi. Saytga joylanganda shu oynaning o‘zida ochiladi.</p><a class="bhc-go" href="${U('#lab')}" target="_blank" rel="noopener">${ic('ext')}Jonli saytda ochish</a></div>`
          : `<div class="bhc-pane"><h3>${it.label}</h3><p>Mashq sahifaning «Amaliy mashqlar» bo‘limida ochiladi.</p><a class="bhc-go" href="#lab" data-bhc-close>Mashqqa o‘tish</a></div>`;
      }
    } else if (it.t === 'page' && EXT) {
      conMain.innerHTML = `<div class="bhc-pane"><h3>${it.label}</h3><p>${it.sub ? it.sub + ' · ' : ''}Darslik saytda shu oynaning ichida to‘liq ochiladi. Demo sahifada esa yangi oynada ochiladi.</p><a class="bhc-go" href="${U(it.href)}" target="_blank" rel="noopener">${ic('ext')}Darslikni ochish</a></div>`;
    } else if (it.t === 'page') {
      conMain.innerHTML = '<div class="bhc-load">Yuklanmoqda…</div>';
      const fr = document.createElement('iframe');
      fr.title = it.label; fr.src = U(it.href); fr.loading = 'eager';
      fr.setAttribute('allow', 'autoplay; microphone; clipboard-write; fullscreen');
      fr.addEventListener('load', () => {
        const l = conMain.querySelector('.bhc-load'); l && l.remove();
        const th = document.documentElement.getAttribute('data-theme') || 'light';
        try { fr.contentWindow?.postMessage({ type: 'HT_THEME', theme: th }, '*'); } catch (_) {}
      }, { once: true });
      conMain.appendChild(fr);
      conExt.hidden = false; conExt.href = U(it.href);
    } else if (it.t === 'enroll') {
      conMain.innerHTML = `<div class="bhc-pane">
        <h3>Bepul 1-sinov darsiga yozilish</h3>
        <p>Ma’lumotlaringizni qoldiring — ustozning qabul Telegram sahifasiga tayyor xabar yuboriladi.</p>
        <form class="bhc-form" novalidate>
          <label>Ism va familiya<input name="n" autocomplete="name" placeholder="Ali Valiyev" required></label>
          <label>Telefon raqamingiz<input name="p" type="tel" autocomplete="tel" inputmode="tel" placeholder="+998 90 123 45 67" required></label>
          <label>O‘quv yo‘nalishi<select name="c">
            <option>A1–C1 General English (450 kun)</option><option>Multilevel / CEFR (B2–C1)</option>
            <option>IELTS 7.0–8.5 Tayyorgarlik</option><option>Kids English (Bolalar uchun)</option></select></label>
          <button class="bhc-go" type="submit">${ic('send')}Telegram orqali ariza yuborish</button>
        </form></div>`;
      conMain.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target, n = f.n.value.trim(), p = f.p.value.trim();
        if (!n || p.replace(/\D/g, '').length < 9) { (n ? f.p : f.n).focus(); (n ? f.p : f.n).setCustomValidity('To‘ldiring'); f.reportValidity(); (n ? f.p : f.n).setCustomValidity(''); return; }
        const msg = encodeURIComponent(`Assalomu alaykum! Bepul 1-sinov darsiga yozilmoqchiman.\nIsm: ${n}\nTel: ${p}\nYo'nalish: ${f.c.value}`);
        addXp(20, 'enroll');
        const url = `https://t.me/sakinatim_bol?text=${msg}`;
        let w = null; try { w = window.open(url, '_blank', 'noopener'); } catch (_) {}
        f.insertAdjacentHTML('afterend', `<p style="margin-top:14px">Ariza tayyor. Telegram ochilmagan bo‘lsa, shu tugmani bosing:</p><a class="bhc-go" href="${url}" target="_blank" rel="noopener">${ic('send')}Telegramda yuborish</a>`);
        f.querySelector('button[type=submit]').disabled = true;
      });
    } else if (it.t === 'progress') {
      conMain.innerHTML = `<div class="bhc-pane">
        <h3>Mening progressim</h3>
        <p>Har kuni kirib, bitta bo‘lim ochsangiz streak uzilmaydi. Har yangi mashq +5 XP, har kungi kirish +10 XP.</p>
        <div class="bhc-stats">
          <div class="bhc-stat"><b>${stats.xp}</b><span>jami XP</span></div>
          <div class="bhc-stat"><b>${stats.streak}</b><span>kunlik streak</span></div>
          <div class="bhc-stat"><b>${stats.best || stats.streak}</b><span>eng uzun streak</span></div>
        </div>
        <div class="bhc-links">
          <a href="${U('cabinet/index.html')}" target="_blank" rel="noopener"><span>Shaxsiy kabinet (Login / QR)<small>450 kunlik reja, darslar va natijalar</small></span>${ic('ext')}</a>
          <a href="https://t.me/Husanboy_Teacher_Assisstant_bot" target="_blank" rel="noopener"><span>Ota-ona nazorati boti<small>Natijalar Telegram orqali ota-onaga</small></span>${ic('ext')}</a>
          <a href="https://t.me/xusanboy_teacher" target="_blank" rel="noopener"><span>Telegram kanal<small>Android ilova va yangiliklar</small></span>${ic('ext')}</a>
        </div></div>`;
    }
  }
  function openConsole(entry, startIx = 0, fromBook = false) {
    clearTimeout(closeTimer); closeTimer = null;
    conEntry = entry; cameFromBook = fromBook; lastFocus = document.activeElement;
    con.querySelector('.bhc-k').textContent = entry.kick;
    con.querySelector('.bhc-t').innerHTML = entry.title;
    conTabs.innerHTML = entry.items.map((it, i) => `<button class="bhc-tab" type="button" role="tab" data-ix="${i}">${it.label}${it.sub ? `<small>${it.sub}</small>` : ''}</button>`).join('');
    conTabs.hidden = entry.items.length < 2;
    renderItem(startIx);
    con.classList.add('is-open'); con.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('bh-lock');
    conOpen = true;
    try { history.pushState({ bh: 'console' }, ''); } catch (_) {}
    stopLoop();
    setTimeout(() => con.querySelector('.bhc-back').focus({ preventScroll: true }), 60);
  }
  function closeConsole(fromPop = false) {
    if (!conOpen) return;
    if (!fromPop && history.state && history.state.bh === 'console') { history.back(); return; }
    conOpen = false;
    con.classList.remove('is-open'); con.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('bh-lock');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => { if (!conOpen) { restoreLab(); conMain.innerHTML = ''; } }, 420);
    $('.bh-flash').classList.remove('is-on');
    startLoop();
    if (mode === 'book') tweenCam(bookFrame(), 0.75, 'power2.out');
    if (lastFocus && lastFocus.focus) setTimeout(() => lastFocus.focus({ preventScroll: true }), 50);
  }
  conTabs.addEventListener('click', (e) => { const b = e.target.closest('.bhc-tab'); if (b) renderItem(+b.dataset.ix); });
  con.addEventListener('click', (e) => {
    const cl = e.target.closest('[data-bhc-close]');
    if (cl) {
      const href = cl.getAttribute('href');
      e.preventDefault();
      closeConsole();
      if (href && href.startsWith('#')) setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }), 450);
    }
  });

  /* ------------------------------------------------------------------------
     12. HODISALAR
     ------------------------------------------------------------------------ */
  root.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go && mode === 'mentor') { const k = go.dataset.go; openBook(+k[0], k[1], true); return; }
    if (e.target.closest('[data-bh-open]')) { openBook(0, 'L'); return; }
    if (e.target.closest('[data-bh-free]')) {
      checkIn();
      openConsole({ kick: 'Bepul start', title: 'Bepul <em>1-dars</em> / Daraja testi',
        items: [{ t: 'enroll', label: 'Sinov darsiga yozilish', sub: 'Telegram' }, LAB('Daraja testi', 'placement', '15 daqiqa'), LAB('Ball kalkulyatori', 'calc', 'CEFR / IELTS')] });
      return;
    }
    if (e.target.closest('[data-bh-close]')) { closeBook(); return; }
    if (e.target.closest('[data-bh-next]')) { next(); return; }
    if (e.target.closest('[data-bh-prev]')) { prev(); return; }
    const d = e.target.closest('[data-dot]');
    if (d && mode === 'book') goTo(single() ? +d.dataset.dot * 2 : +d.dataset.dot);
  });
  root.addEventListener('pointerenter', () => primeBook(), { once: true });
  window.addEventListener('keydown', (e) => {
    const tg = e.target, typing = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
    if (typing || e.altKey || e.ctrlKey || e.metaKey) return;      // forma to'ldirilayotganda klaviaturani tortib olmaydi
    if (!conOpen && !inView) return;
    if (openSide && mode === 'mentor' && !conOpen) {
      const W = wheels[openSide];
      if (e.key === 'ArrowDown') { e.preventDefault(); W.go(W.center() + 1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); W.go(W.center() - 1); return; }
      if (e.key === 'Enter') { e.preventDefault(); W.pick(); return; }
      if (e.key === 'Escape') { e.preventDefault(); closeWheel(); return; }
    }
    if (conOpen) { if (e.key === 'Escape') { e.preventDefault(); closeConsole(); } return; }
    if (mode !== 'book') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if (e.key === 'Escape') { e.preventDefault(); closeBook(); }
  });
  window.addEventListener('popstate', () => { if (conOpen) { closeConsole(true); return; } if (mode === 'book') closeBook(true); });

  /* ------------------------------------------------------------------------
     13. ISHGA TUSHIRISH — poster darhol, keyin 3D
     ------------------------------------------------------------------------ */
  layout();
  loadTex(A3 + 'bg16.jpg').then((a) => {
    wideMat.uniforms.uA.value = a; wideMat.uniforms.uB.value = a; redraw(3);
    startLoop();
  });
  loadMentor();
  (window.requestIdleCallback || ((f) => setTimeout(f, 2500)))(warmBook, { timeout: 5000 });
  window.HTHub = { openBook, closeBook, openConsole, addXp, version: '3d', get stats() { return Object.assign({}, stats); },
    _dbg: () => ({ g: mctl.n, f: curFrame(), state: mctl.state, busy: mctl.busy, clip: mctl.clip, vid: Object.keys(clips).length, tier: TIER, want: mctl.want, open: openSide, live: !!(openSide && wheels[openSide].live), mode, pr: PR }) };
}
