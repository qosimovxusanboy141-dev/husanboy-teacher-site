/* ==========================================================================
   LIVE MENTOR + INTERACTIVE OPEN-BOOK HUB — hub.js
   Qosimov Husanboy Madaminjon o'g'li — © Husanboy Teacher.
   Telegram @Qosimov_Xusanboy · Instagram xusanboy__qosimov · +998 88 997 77 46
   Ruxsatsiz nusxalash va tarqatish taqiqlanadi.
   ========================================================================== */
(function () {
  'use strict';
  const root = document.getElementById('bookhub');
  if (!root) return;

  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = window.HUB_CFG || {};
  const BASE = CFG.base || '';          // demo: jonli sayt manzili
  const EXT = !!CFG.external;           // demo: iframe o'rniga havola
  const U = (h) => (/^(https?:|tel:)/.test(h) ? h : BASE + h);
  const A = (CFG.assets || '') + 'assets/hub/';
  const AR = 16 / 9;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isMobile = () => root.clientWidth <= 820;
  /* videoni to'liq xotiraga olamiz: aniq sakrash, oqimda to'xtab qolish yo'q */
  const blobSrc = (url) => (window.fetch && window.URL
    ? fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)).catch(() => url)
    : Promise.resolve(url));
  const SAFARI = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
  const VEXT = (() => { const v = document.createElement('video');
    if (!SAFARI && v.canPlayType('video/webm; codecs="vp9"') === 'probably') return '.webm';
    return v.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm'; })();
  const ic = (id, cls = 'bh-i') => `<svg class="${cls}"><use href="#bh-ic-${id}"/></svg>`;

  /* ------------------------------------------------------------------------
     1. CONTENT — 5 varoq, 10 bet. Barcha havolalar mavjud saytga ulangan.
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

  /* ------------------------------------------------------------------------
     2. XP / STREAK (localStorage, oflayn)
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
     3. GEOMETRY — 9:16 kadr faqat transform orqali joylashtiriladi (60 FPS)
     ------------------------------------------------------------------------ */
  const frame = $('.bh-frame');
  const SP = { top: 0.312, h: 0.44, lx: 0.034, rx: 0.504, pw: 0.465 };
  let W0 = 720, mode = 'mentor', side = 'L', spread = 0, curG = null, dragDx = 0;

  function bookWidth() {
    const vw = root.clientWidth, vh = root.clientHeight;
    if (isMobile()) return Math.min((vw * 0.95) / SP.pw, (vh - 148) / (SP.h * AR));
    return Math.min(vw * 0.9, (vh - 150) / (SP.h * AR), 1500);
  }
  function geom(m) {
    const vw = root.clientWidth, vh = root.clientHeight, mob = isMobile();
    if (m === 'book') {
      const fw = bookWidth(), fh = fw * AR;
      const cx = mob ? fw * ((side === 'L' ? SP.lx : SP.rx) + SP.pw / 2) : fw / 2;
      const top = mob ? 62 : 74, bot = mob ? 74 : 82;
      return { fw, x: vw / 2 - cx, y: top + (vh - top - bot) / 2 - fh * (SP.top + SP.h / 2) };
    }
    let fh, fw, y;
    if (mob) {
      fw = Math.max(vw, vh / AR); fh = fw * AR; y = (vh - fh) * 0.35;
    } else {
      fh = vh * 1.04; fw = fh / AR; y = -vh * 0.02;
    }
    return { fw, x: (vw - fw) / 2, y };
  }
  function apply(g) {
    curG = g;
    const s = g.fw / W0;
    frame.style.transform = `translate3d(${(g.x + dragDx).toFixed(2)}px, ${g.y.toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
  }
  function layout(instant) {
    W0 = bookWidth();
    frame.style.setProperty('--bh-fw', W0 + 'px');
    root.classList.toggle('bh-cover', isMobile());
    if (instant) root.classList.add('bh-instant');
    apply(geom(mode === 'book' ? 'book' : 'mentor'));
    if (instant) { void frame.offsetWidth; root.classList.remove('bh-instant'); }
  }
  let rzT;
  window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => layout(true), 80); }, { passive: true });
  layout(true);

  function setMode(m) { mode = m; root.dataset.mode = m; dust.setMode(m); }

  /* ------------------------------------------------------------------------
     4. DUST — yengil zumrad zarrachalar (canvas)
     ------------------------------------------------------------------------ */
  const dust = (function () {
    const cv = $('.bh-dust'), cx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, ps = [], target = 14, running = false, visible = true;
    const sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
    (function () { const c = sprite.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, 'rgba(209,250,229,.95)'); g.addColorStop(0.35, 'rgba(52,211,153,.45)'); g.addColorStop(1, 'rgba(16,185,129,0)');
      c.fillStyle = g; c.fillRect(0, 0, 32, 32); })();
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = root.clientWidth; H = root.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function mk(x, y, burst) {
      return { x: x ?? Math.random() * W, y: y ?? H * (0.4 + Math.random() * 0.7), r: 0.6 + Math.random() * 2.2,
        vx: burst ? (Math.random() - 0.5) * 3 : (Math.random() - 0.5) * 0.25, vy: burst ? -1 - Math.random() * 3 : -0.15 - Math.random() * 0.45,
        a: 0, life: 0, max: burst ? 50 + Math.random() * 40 : 260 + Math.random() * 260 };
    }
    function tick() {
      if (!running) return;
      cx.clearRect(0, 0, W, H);
      while (ps.length < target) ps.push(mk());
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.life++; p.x += p.vx; p.y += p.vy; p.vx *= 0.995;
        const k = p.life / p.max; p.a = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1;
        if (p.life >= p.max) { ps.splice(i, 1); continue; }
        const d = p.r * 8;
        cx.globalAlpha = p.a; cx.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
      }
      requestAnimationFrame(tick);
    }
    function start() { if (running || RM || !visible || document.hidden) return; running = true; requestAnimationFrame(tick); }
    function stop() { running = false; }
    size(); window.addEventListener('resize', size, { passive: true });
    return {
      start, stop,
      setVisible(v) { visible = v; v ? start() : stop(); },
      setMode(m) { target = m === 'book' ? 18 : m === 'mentor' ? 10 : 22; },
      burst(x, y, n = 26) { if (RM) return; for (let i = 0; i < n; i++) ps.push(mk(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 60, true)); }
    };
  })();

  /* ------------------------------------------------------------------------
     5. LIVE MENTOR — tabiiy vaqt chizig'i: hech qachon pauza qilinmaydi,
        ishora oxirigacha o'ynaydi, sakrashlar faqat neytral pozalarda.
        Klip: 0–2 idle · 2–4 chapga · 4–6.6 o'ngga · 6.6–8.2 CTA · 8.2–10 idle
     ------------------------------------------------------------------------ */
  const mentor = (function () {
    const v = $('.bh-va'), poster = $('.bh-poster');
    const vb = $('.bh-vb'); if (vb) vb.remove();
    const snap = document.createElement('canvas');
    snap.className = 'bh-layer bh-snap'; snap.style.opacity = '0'; snap.width = 360; snap.height = 640; snap.setAttribute('aria-hidden', 'true');
    v.after(snap);
    const sx = snap.getContext('2d');
    const IDLE = [[8.2, 9.92], [0.42, 1.95]];
    const GEST = { L: [2.0, 4.0], R: [4.0, 6.6], C: [6.6, 8.2] };
    const HOT = { L: '.bh-side-l .bh-card', R: '.bh-side-r .bh-card', C: '[data-bh-open]' };
    let ready = false, active = false, raf = 0, swapping = false, starting = false;
    let seg = 'idle', idleIx = 1, from = IDLE[1][0], end = IDLE[1][1], queued = null;
    const lastG = { L: 0, R: 0, C: 0 };

    function load() {
      if (ready || RM || v.src) return;
      v.addEventListener('canplay', () => { ready = true; if (active) start(); }, { once: true });
      blobSrc(A + 'mentor-idle' + VEXT).then((u) => { v.src = u; v.preload = 'auto'; v.load(); });
    }
    const nextFrame = () => new Promise((r) => { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => r()); else setTimeout(r, 50); setTimeout(r, 300); });
    function seek(t) {
      return new Promise((res) => {
        if (Math.abs(v.currentTime - t) < 0.04) { res(); return; }
        const done = () => { v.removeEventListener('seeked', done); res(); };
        v.addEventListener('seeked', done); v.currentTime = t; setTimeout(done, 1200);
      });
    }
    /* sakrash: joriy kadr snimkasi ustida videoni ko'chirib, snimkani yumshoq eritamiz */
    async function jump(t, e, s) {
      swapping = true;
      try { sx.drawImage(v, 0, 0, snap.width, snap.height); snap.style.transition = 'none'; snap.style.opacity = '1'; } catch (_) {}
      await seek(t);
      if (Math.abs(v.currentTime - t) > 0.3) await seek(t);
      v.play().catch(() => {});
      await nextFrame();
      snap.style.transition = 'opacity .26s ease'; snap.style.opacity = '0';
      seg = s; end = e; from = Math.min(t, v.currentTime); swapping = false;
    }
    function hot(g, on) {
      $$('.bh-card.is-hot, .bh-btn.is-hot').forEach((x) => x.classList.remove('is-hot'));
      if (on && HOT[g]) $$(HOT[g]).forEach((x) => x.classList.add('is-hot'));
    }
    function startG(g) {
      lastG[g] = performance.now(); hot(g, true);
      const [s, e] = GEST[g];
      if (Math.abs(v.currentTime - s) < 0.15) { seg = g; from = s; end = e; return; } // tabiiy davomi
      jump(s, e, g);
    }
    function onEnd() {
      if (queued) { const g = queued; queued = null; startG(g); return; }
      if (seg !== 'idle') {
        hot(seg, false);
        if (seg === 'C') { seg = 'idle'; idleIx = 0; from = IDLE[0][0]; end = IDLE[0][1]; return; }
        idleIx = 0; jump(IDLE[0][0], IDLE[0][1], 'idle'); return;
      }
      idleIx = (idleIx + 1) % IDLE.length;
      jump(IDLE[idleIx][0], IDLE[idleIx][1], 'idle');
    }
    function loop() {
      if (!active) return;
      raf = requestAnimationFrame(loop);
      if (swapping) return;
      if (v.paused) { v.play().catch(() => {}); return; }
      const t = v.currentTime;
      if (t >= end - 0.05 || v.ended || t < from - 0.3) onEnd(); // o'z-o'zini tiklash
    }
    function request(g) {
      if (!GEST[g]) { queued = null; return; }
      if (!ready || !active) {
        poster.classList.remove('bh-fallback-left', 'bh-fallback-right');
        if (g !== 'C') poster.classList.add(g === 'L' ? 'bh-fallback-left' : 'bh-fallback-right');
        return;
      }
      if (seg === g || performance.now() - lastG[g] < 2500) return;
      if (seg === 'idle' && !swapping) startG(g); else queued = g;
    }
    async function start() {
      active = true;
      if (!ready || starting) return;
      cancelAnimationFrame(raf);
      if (!v.classList.contains('is-on')) {
        starting = true;
        seg = 'idle'; idleIx = 1; from = IDLE[1][0]; end = IDLE[1][1];
        await seek(IDLE[1][0]); // poster kadri (0.5s) bilan bir xil — sakrash ko'rinmaydi
        v.play().catch(() => {}); await nextFrame();
        starting = false;
        if (!active) return;
        v.classList.add('is-on'); poster.classList.add('is-off');
      } else v.play().catch(() => {});
      cancelAnimationFrame(raf); loop();
    }
    function stop(hide) {
      active = false; cancelAnimationFrame(raf); queued = null;
      v.pause(); hot(null, false);
      if (hide) { v.classList.remove('is-on'); poster.classList.remove('is-off'); }
    }
    return { load, start, stop, request, get ready() { return ready && active; }, dbg: () => v.currentTime.toFixed(2) + ' ' + seg + '/' + end + (swapping ? 'S' : '') + (queued ? ' q' + queued : '') };
  })();

  /* kursor zonasi → ishora (faqat zona o'zgarganda, bir marta) */
  let zone = 'idle';
  function setZone(z) { if (z === zone) return; zone = z; mentor.request(z); }
  root.addEventListener('pointermove', (e) => {
    if (mode !== 'mentor' || e.pointerType !== 'mouse') return;
    const r = root.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    const el = e.target.closest('.bh-side-l, .bh-side-r, .bh-ctas');
    if (el) { setZone(el.classList.contains('bh-side-l') ? 'L' : el.classList.contains('bh-side-r') ? 'R' : 'C'); return; }
    setZone(nx < 0.33 ? 'L' : nx > 0.67 ? 'R' : ny > 0.78 ? 'C' : 'idle');
  }, { passive: true });
  root.addEventListener('pointerleave', () => setZone('idle'));
  /* telefon: ekranni surish → ustoz o'sha tomonga ishora qiladi */
  let tStart = null;
  root.addEventListener('touchstart', (e) => { if (mode === 'mentor') tStart = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchmove', (e) => {
    if (mode !== 'mentor' || tStart == null) return;
    const dx = e.touches[0].clientX - tStart;
    if (Math.abs(dx) > 40) { mentor.request(dx < 0 ? 'L' : 'R'); tStart = null; }
  }, { passive: true });
  /* bitta salomlashish ishorasi (CTA tomonga), keyin faqat foydalanuvchi boshqaradi */
  let greeted = false;
  function greet() {
    if (greeted) return;
    if (!mentor.ready) { setTimeout(greet, 600); return; }
    greeted = true;
    setTimeout(() => { if (mode === 'mentor' && zone === 'idle') mentor.request('C'); }, 2600);
  }

  /* ------------------------------------------------------------------------
     6. OPEN BOOK — render, flip, swipe
     ------------------------------------------------------------------------ */
  const spreadEl = $('.bh-spread'), dotsEl = $('.bh-dots');
  const still = $('.bh-still'), bookV = $('.bh-bookv'), rev = $('.bh-rev'), poster = $('.bh-poster');
  const folio = (s, sd) => s * 2 + (sd === 'L' ? 1 : 2);

  function sheet(p, s, sd) {
    return `<div class="bh-sheet${sd === 'R' ? ' is-right' : ''}">
      <div class="bh-kick"><span>${String(s + 1).padStart(2, '0')} / ${p.kick}</span><b>${sd === 'L' ? 'Chap bet' : 'O‘ng bet'}</b></div>
      <div class="bh-icon">${ic(p.icon)}</div>
      <h3 class="bh-title">${p.title}</h3>
      <p class="bh-desc">${p.desc}</p>
      <div class="bh-stat"><strong>${p.stat[0]}</strong>${p.stat[1]}</div>
      <ul class="bh-list">${p.list.map((x) => `<li>${x}</li>`).join('')}</ul>
      <button class="bh-enter" type="button" data-dive="${s}${sd}">Ichiga kirish ${ic('right')}</button>
      <div class="bh-folio">— ${folio(s, sd)} —</div>
    </div>`;
  }
  function renderSpread() {
    spreadEl.innerHTML =
      `<div class="bh-page bh-page-l" data-side="L">${sheet(PAGE(spread, 'L'), spread, 'L')}</div>` +
      `<div class="bh-page bh-page-r" data-side="R">${sheet(PAGE(spread, 'R'), spread, 'R')}</div>`;
    paintNav();
  }
  function paintNav() {
    if (!dotsEl.children.length) dotsEl.innerHTML = SPREADS.map((_, i) => `<button class="bh-dot" type="button" role="tab" aria-label="${i + 1}-varoq" data-dot="${i}"></button>`).join('');
    $$('.bh-dot').forEach((d, i) => { d.classList.toggle('is-on', i === spread); d.setAttribute('aria-selected', i === spread); });
    const mob = isMobile();
    $('[data-bh-prev]').disabled = spread === 0 && (!mob || side === 'L');
    $('[data-bh-next]').disabled = spread === SPREADS.length - 1 && (!mob || side === 'R');
  }
  function pulse(sd) {
    const pg = $(`.bh-page[data-side="${sd}"]`);
    if (pg) { pg.classList.remove('is-pulse'); void pg.offsetWidth; pg.classList.add('is-pulse'); }
  }

  let busy = false;
  function flip(dir) {
    const to = spread + dir;
    if (busy || to < 0 || to >= SPREADS.length) { apply(geom('book')); return Promise.resolve(); }
    busy = true;
    const mob = isMobile();
    const leaf = document.createElement('div');
    leaf.className = `bh-leaf ${dir > 0 ? 'is-next' : 'is-prev'}`;
    const frontSide = dir > 0 ? 'R' : 'L', backSide = dir > 0 ? 'L' : 'R';
    leaf.innerHTML =
      `<div class="bh-face">${sheet(PAGE(spread, frontSide), spread, frontSide)}<div class="bh-shine" style="position:absolute;inset:0;opacity:0;background:linear-gradient(${dir > 0 ? 90 : 270}deg,rgba(16,185,129,0),rgba(52,211,153,.55) 90%,rgba(236,253,245,.95));mix-blend-mode:screen;pointer-events:none"></div></div>` +
      `<div class="bh-face bh-face-back">${sheet(PAGE(to, backSide), to, backSide)}</div>`;
    // ostidagi bet darhol yangisi bo'ladi
    const under = $(`.bh-page[data-side="${frontSide}"]`);
    under.innerHTML = sheet(PAGE(to, frontSide), to, frontSide);
    spreadEl.appendChild(leaf);
    spread = to;
    if (mob) side = dir > 0 ? 'L' : 'R';
    apply(geom('book'));
    paintNav();
    const r = root.getBoundingClientRect(), sr = spreadEl.getBoundingClientRect();
    dust.burst(sr.left + sr.width / 2 - r.left, sr.top + sr.height / 2 - r.top, 30);
    const D = RM ? 1 : 820;
    const deg = dir > 0 ? -180 : 180;
    const anim = leaf.animate(
      [{ transform: `rotateY(${dir > 0 ? -3 : 3}deg)` }, { transform: `rotateY(${deg / 2}deg) translateZ(30px)`, offset: 0.5 }, { transform: `rotateY(${deg + (dir > 0 ? 3 : -3)}deg)` }],
      { duration: D, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' });
    const sh = leaf.querySelector('.bh-shine');
    sh && sh.animate([{ opacity: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: D * 0.6, fill: 'forwards' });
    return anim.finished.catch(() => {}).then(() => {
      $(`.bh-page[data-side="${backSide}"]`).innerHTML = sheet(PAGE(spread, backSide), spread, backSide);
      leaf.remove(); busy = false;
      addXp(1, 'flip-' + spread);
    });
  }
  function next() {
    if (busy) return;
    if (isMobile() && side === 'L') { side = 'R'; apply(geom('book')); paintNav(); return; }
    flip(1);
  }
  function prev() {
    if (busy) return;
    if (isMobile() && side === 'R') { side = 'L'; apply(geom('book')); paintNav(); return; }
    flip(-1);
  }
  function goTo(s, sd) {
    if (busy) return;
    if (s === spread) { if (isMobile() && sd !== side) { side = sd; apply(geom('book')); paintNav(); } pulse(sd); return; }
    const dir = s > spread ? 1 : -1;
    if (Math.abs(s - spread) > 1) { spread = s - dir; renderSpread(); }
    flip(dir).then(() => { if (isMobile() && side !== sd) { side = sd; apply(geom('book')); paintNav(); } pulse(sd); });
  }

  /* swipe (book) — barmoq ortidan yumshoq ergashadi */
  let ptr = null, dragged = false;
  spreadEl.addEventListener('pointerdown', (e) => {
    if (mode !== 'book' || busy) return;
    ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; dragged = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    if (!dragged && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { dragged = true; root.classList.add('bh-dragging'); }
    if (dragged) { dragDx = dx * 0.42; apply(curG); }
  }, { passive: true });
  window.addEventListener('pointerup', (e) => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const dx = e.clientX - ptr.x, v = dx / Math.max(1, performance.now() - ptr.t);
    ptr = null; root.classList.remove('bh-dragging'); dragDx = 0;
    if (!dragged) return;
    if (dx < -50 || v < -0.45) next(); else if (dx > 50 || v > 0.45) prev(); else apply(geom('book'));
  });
  window.addEventListener('pointercancel', () => { if (ptr) { ptr = null; dragDx = 0; root.classList.remove('bh-dragging'); apply(geom('book')); } });
  spreadEl.addEventListener('click', (e) => {
    if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; return; }
    const b = e.target.closest('[data-dive]');
    const pg = e.target.closest('.bh-page');
    if (b || pg) {
      const key = b ? b.dataset.dive : spread + pg.dataset.side;
      const s = +key[0], sd = key[1];
      if (isMobile() && !b && sd !== side) { side = sd; apply(geom('book')); paintNav(); return; }
      dive(s, sd);
    }
  }, true);

  /* ------------------------------------------------------------------------
     7. OPEN / CLOSE SEQUENCES (video oldinga, kadrlar orqaga)
     ------------------------------------------------------------------------ */
  let bookLoaded = false, frames = null, framesP = null;
  function primeBook() {
    if (bookLoaded) return; bookLoaded = true;
    if (!RM) blobSrc(A + 'book-transition' + VEXT).then((u) => { bookV.src = u; bookV.preload = 'auto'; bookV.load(); });
    still.src = still.dataset.src;
  }
  function loadFrames() {
    if (framesP) return framesP;
    framesP = Promise.all(Array.from({ length: 93 }, (_, i) => new Promise((res) => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
      im.onerror = () => res(null);
      im.src = `${A}book/f${String(i + 1).padStart(3, '0')}.webp`;
    }))).then((a) => (frames = a.filter(Boolean)));
    return framesP;
  }
  function waitBookEnd() {
    return new Promise((res) => {
      let skip = false, done = false;
      const fin = () => { if (done) return; done = true; bookV.removeEventListener('ended', fin); res(); };
      $('[data-bh-skip]').onclick = () => { skip = true; fin(); };
      bookV.addEventListener('ended', fin);
      (function chk() { if (done) return; if (bookV.currentTime >= 6.1 || skip) fin(); else requestAnimationFrame(chk); })();
      setTimeout(fin, 9000);
    });
  }

  async function openBook(s = 0, sd = 'L', doPulse = false, fromPop = false) {
    if (mode !== 'mentor') return;
    primeBook(); checkIn();
    spread = s; side = isMobile() ? sd : 'L';
    renderSpread();
    if (!fromPop) { try { history.pushState({ bh: 'book' }, ''); } catch (_) {} }
    setMode('opening'); mentor.stop(false);
    let played = false;
    if (!RM && bookV.src) {
      try {
        bookV.currentTime = 0; bookV.playbackRate = 1.7;
        const p = bookV.play();
        const ok = await Promise.race([p.then(() => true), sleep(900).then(() => false)]);
        if (ok) {
          played = true;
          bookV.classList.add('is-on'); poster.classList.add('is-off');
          $$('.bh-v').forEach((v) => v.classList.remove('is-on'));
          await waitBookEnd();
        } else bookV.pause();
      } catch (_) { played = false; }
    }
    if (!played) { // CSS fallback: nur + crossfade
      const fl = $('.bh-flash'); fl.style.setProperty('--bh-fx', '50%'); fl.style.setProperty('--bh-fy', '55%');
      fl.classList.add('is-on'); await sleep(RM ? 10 : 380);
    }
    if (still.complete === false) await Promise.race([new Promise((r) => still.addEventListener('load', r, { once: true })), sleep(1200)]);
    still.classList.add('is-on'); poster.classList.add('is-off');
    $$('.bh-v').forEach((v) => v.classList.remove('is-on'));
    setTimeout(() => { bookV.classList.remove('is-on'); bookV.pause(); }, 360);
    $('.bh-flash').classList.remove('is-on');
    setMode('book'); apply(geom('book'));
    $('.bh-hint').classList.remove('is-gone'); setTimeout(() => $('.bh-hint').classList.add('is-gone'), 3200);
    addXp(5, 'book-open');
    if (doPulse) setTimeout(() => pulse(sd), 600);
    setTimeout(() => { const b = $('[data-bh-next]'); b && b.focus({ preventScroll: true }); }, 700);
    (window.requestIdleCallback || setTimeout)(() => loadFrames());
  }

  async function closeBook(fromPop = false) {
    if (mode !== 'book') return;
    if (!fromPop && history.state && history.state.bh === 'book') { history.back(); return; }
    setMode('closing'); apply(geom('mentor'));
    await sleep(RM ? 10 : 650);
    const fr = frames || await Promise.race([loadFrames(), sleep(500).then(() => null)]);
    if (fr && fr.length > 10 && !RM) {
      const cx = rev.getContext('2d');
      cx.drawImage(fr[fr.length - 1], 0, 0, rev.width, rev.height);
      rev.classList.add('is-on'); still.classList.remove('is-on');
      const D = 1700, t0 = performance.now();
      await new Promise((res) => {
        (function step(now) {
          const k = Math.min(1, (now - t0) / D), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const ix = Math.round((1 - e) * (fr.length - 1));
          cx.drawImage(fr[ix], 0, 0, rev.width, rev.height);
          if (k < 1) requestAnimationFrame(step); else res();
        })(t0);
      });
    }
    poster.classList.remove('is-off');
    rev.classList.remove('is-on'); still.classList.remove('is-on');
    setMode('mentor');
    mentor.start(); zone = 'idle';
    setTimeout(() => { const b = $('[data-bh-open]'); b && b.focus({ preventScroll: true }); }, 400);
  }

  /* ------------------------------------------------------------------------
     8. DIVE-IN + FULL-SCREEN CONSOLE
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
    mentor.stop(false); dust.stop();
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
    dust.start();
    if (mode === 'book') { apply(geom('book')); $('.bh-flash').classList.remove('is-on'); }
    else { mentor.start(); }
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

  function dive(s, sd) {
    if (busy || mode !== 'book') return;
    const p = PAGE(s, sd);
    const pg = $(`.bh-page[data-side="${sd}"]`);
    const r = root.getBoundingClientRect(), pr = pg.getBoundingClientRect();
    const px = pr.left + pr.width / 2 - r.left, py = pr.top + pr.height * 0.42 - r.top;
    const k = 2.6, g = curG;
    apply({ fw: g.fw * k, x: px - (px - g.x) * k, y: py - (py - g.y) * k });
    const fl = $('.bh-flash'); fl.style.setProperty('--bh-fx', px + 'px'); fl.style.setProperty('--bh-fy', py + 'px');
    dust.burst(px, py, 40);
    setTimeout(() => fl.classList.add('is-on'), RM ? 0 : 260);
    setTimeout(() => {
      openConsole({ kick: `${String(s + 1).padStart(2, '0')}-varoq · ${p.kick}`, title: p.title, items: p.items }, 0, true);
      root.classList.add('bh-instant'); apply(geom('book')); void frame.offsetWidth; root.classList.remove('bh-instant');
      apply({ fw: g.fw * 1.25, x: px - (px - g.x) * 1.25, y: py - (py - g.y) * 1.25 }); // console yopilganda zoom-out bo'ladi
      fl.classList.remove('is-on');
    }, RM ? 10 : 560);
  }

  /* ------------------------------------------------------------------------
     9. EVENTS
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
    if (d) { goTo(+d.dataset.dot, 'L'); }
  });
  root.addEventListener('pointerenter', primeBook, { once: true });
  root.addEventListener('touchstart', primeBook, { once: true, passive: true });

  window.addEventListener('keydown', (e) => {
    if (conOpen) { if (e.key === 'Escape') { e.preventDefault(); closeConsole(); } return; }
    if (mode !== 'book') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if (e.key === 'Escape') { e.preventDefault(); closeBook(); }
  });
  window.addEventListener('popstate', () => {
    if (conOpen) { closeConsole(true); return; }
    if (mode === 'book') closeBook(true);
  });

  /* viewport / tab visibility → resurslarni tejash */
  let inView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      dust.setVisible(inView && !conOpen);
      if (mode === 'mentor') inView && !conOpen ? mentor.start() : mentor.stop(false);
    }, { threshold: 0.05 }).observe(root);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { mentor.stop(false); dust.stop(); }
    else if (inView && !conOpen) { dust.start(); if (mode === 'mentor') mentor.start(); }
  });

  /* zero-lag: poster darhol; videolar sahifa yuklangach fonda */
  const boot = () => {
    mentor.load(); mentor.start(); dust.start(); greet();
    setTimeout(primeBook, 2500);
  };
  if (document.readyState === 'complete') setTimeout(boot, 50); else window.addEventListener('load', () => setTimeout(boot, 50), { once: true });

  window.HTHub = { openBook, closeBook, openConsole, addXp, get stats() { return Object.assign({}, stats); } };
})();
