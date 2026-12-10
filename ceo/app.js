const API_BASE = 'https://enzo-backend-ehdn.onrender.com';
const TOKEN_KEY = 'enzo_ceo_jwt_v1';
const THEME_KEY = 'enzo_ceo_theme';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' so‘m';

let toastT = null;
function toast(m) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = m;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2800);
}

const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
function toggleTheme() {
  const n = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', n);
  try { localStorage.setItem(THEME_KEY, n); } catch {}
  render();
}

async function api(method, path, body) {
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      if (res.status === 401) localStorage.removeItem(TOKEN_KEY);
      state.authed = false;
    }
    throw new Error(data.message || `Xato (${res.status})`);
  }
  return data;
}

const state = {
  loading: true,
  authed: false,
  data: null,
  tab: 'finance', // finance | teachers | groups | add
  selectedGroups: [],
  busy: false,
  error: '',
};

async function init() {
  if (localStorage.getItem(TOKEN_KEY)) {
    try {
      state.data = await api('GET', '/api/ceo/overview');
      state.authed = true;
    } catch (e) { state.error = e.message; }
  }
  state.loading = false;
  render();
}

async function loadOverview() {
  state.data = await api('GET', '/api/ceo/overview');
  render();
}

function renderLogin() {
  return `
    <div class="login-wrap">
      <div class="card" style="text-align:center;padding:24px 18px">
        <div style="font-size:40px;margin-bottom:6px">👑</div>
        <h1 class="h2">Enzo CEO Paneli</h1>
        <p class="sub" style="margin-bottom:16px">Faqat Rahbar / Admin kirishi uchun</p>
        ${state.error ? `<div class="alert-box bad">${esc(state.error)}</div>` : ''}
        <input id="c-name" class="input" placeholder="Admin login (ism)" autocomplete="username" style="margin-bottom:10px" />
        <input id="c-pass" class="input" type="password" placeholder="Parol" autocomplete="current-password" style="margin-bottom:12px" />
        <button id="c-login" class="btn btn-primary" ${state.busy ? 'disabled' : ''}>${state.busy ? 'Tekshirilmoqda...' : '👑 CEO Panelga kirish'}</button>
      </div>
    </div>
  `;
}

function renderFinance() {
  const f = state.data.finance;
  const s = state.data.students;
  return `
    <div class="card" style="background:linear-gradient(135deg,#0B2A4A,#1d4ed8);color:#fff;border:none">
      <div style="font-size:12px;opacity:0.8;font-weight:700">SHU OYLIK JAMI TUSHUM</div>
      <div style="font-size:28px;font-weight:900;margin:4px 0 10px">${money(f.collected_this_month)}</div>
      <div style="display:flex;gap:14px;font-size:12px;opacity:0.92;flex-wrap:wrap">
        <span>📅 Bugun: <b>${money(f.collected_today)}</b></span>
      </div>
    </div>

    <div class="grid2">
      <div class="stat-box">
        <div class="stat-val" style="font-size:16px;color:var(--green)">${money(f.collected_academy)}</div>
        <div class="stat-lbl">🏫 Markaz tushumi</div>
      </div>
      <div class="stat-box">
        <div class="stat-val" style="font-size:16px;color:var(--blue)">${money(f.collected_public)}</div>
        <div class="stat-lbl">🏦 Tashqi (Bank hisobi)</div>
      </div>
    </div>

    <div class="card">
      <p class="card-title">💳 Obuna holati (${s.total} o‘quvchi)</p>
      <div class="grid2" style="margin-bottom:0">
        <div class="stat-box"><div class="stat-val" style="color:var(--green)">${f.paid}</div><div class="stat-lbl">✅ Faol</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--amber)">${f.soon}</div><div class="stat-lbl">🔔 3 kunda tugaydi</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--red)">${f.late}</div><div class="stat-lbl">⏳ Qarzdor</div></div>
        <div class="stat-box"><div class="stat-val">${f.blocked}</div><div class="stat-lbl">🔒 Bloklangan</div></div>
      </div>
    </div>

    <div class="card">
      <p class="card-title">🎓 O‘quvchilar va Faollik</p>
      <div class="grid3">
        <div class="stat-box"><div class="stat-val" style="color:var(--green)">${s.done_percent}%</div><div class="stat-lbl">Bugun bajardi</div></div>
        <div class="stat-box"><div class="stat-val">+${s.new_this_month}</div><div class="stat-lbl">Shu oy yangi</div></div>
        <div class="stat-box"><div class="stat-val" style="color:var(--red)">${s.risk3}</div><div class="stat-lbl">🚨 3+ kun xavf</div></div>
      </div>
      <div class="row-item" style="margin-top:8px"><span class="sub">🏫 Markaz o‘quvchilari</span><b>${s.academy} nafar</b></div>
      <div class="row-item"><span class="sub">🌐 Tashqi obunachilar (Public)</span><b>${s.public} nafar</b></div>
    </div>

    <div class="card">
      <p class="card-title">Tezkor panellar</p>
      <div class="grid2" style="margin-bottom:0">
        <a href="../cabinet/" class="btn btn-primary" style="text-decoration:none">🛠 Admin Panel</a>
        <a href="../teacher/" class="btn btn-alt" style="text-decoration:none">👨‍🏫 Teacher App</a>
      </div>
    </div>
  `;
}

function renderTeachers() {
  const list = state.data.teachers || [];
  return `
    <div class="card">
      <p class="card-title">👨‍🏫 Ustozlar samaradorligi (KPI · ${list.length} nafar)</p>
      ${!list.length ? `<p class="sub">Hali ustoz akkaunti yaratilmagan. «➕ Ustoz» bo‘limidan 10 soniyada qo‘shing!</p>` : list.map((t) => `
        <div class="row-item" style="display:block">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <b>${esc(t.full_name)}</b>
            <span class="badge ${t.done_percent >= 70 ? 'ok' : t.done_percent >= 40 ? 'warn' : 'bad'}">${t.done_percent}% bugun</span>
          </div>
          <div class="sub" style="margin:4px 0">Guruhlar: <b>${t.assigned_groups.length ? t.assigned_groups.map(esc).join(', ') : 'Biriktirilmagan'}</b></div>
          <div class="sub">🎓 ${t.students} o‘quvchi · ✅ ${t.done_today} bajardi · 🚨 ${t.risk3} xavf</div>
          <div style="margin-top:8px;display:flex;gap:8px">
            <button class="btn btn-alt btn-sm" style="color:var(--red)" data-del-t="${esc(t.id)}" data-del-n="${esc(t.full_name)}">🗑 O‘chirish</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderGroups() {
  const list = state.data.groups || [];
  return `
    <div class="card">
      <p class="card-title">🏷 Guruhlar reytingi (${list.length} ta)</p>
      ${list.map((g) => `
        <div class="row-item">
          <div>
            <b>${esc(g.name)}</b>
            <div class="sub">${g.total} o‘quvchi · O‘rtacha ${g.avg_day}-kun · 💳 ${g.debtors} qarzdor${g.risk3 ? ` · 🚨 ${g.risk3}` : ''}</div>
          </div>
          <span class="badge ${g.done_percent >= 70 ? 'ok' : g.done_percent >= 40 ? 'warn' : 'bad'}">${g.done_percent}%</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderAddTeacher() {
  const allG = state.data.all_group_names || [];
  return `
    <div class="card">
      <p class="card-title">➕ Yangi Ustoz qo‘shish</p>
      <p class="sub" style="margin-bottom:10px">Ustoz faqat belgilangan guruhlarni ko‘radi, pul summalarini va o‘chirish tugmalarini ko‘rmaydi.</p>
      <input id="nt-name" class="input" placeholder="Ustoz ism-familiyasi" style="margin-bottom:10px" />
      <input id="nt-pass" class="input" placeholder="Kirish paroli (kamida 4 belgi)" style="margin-bottom:10px" />
      <input id="nt-tg" class="input" placeholder="Telegram ID (ixtiyoriy)" style="margin-bottom:12px" />
      <p class="card-title">Biriktiriladigan guruhlarni tanlang:</p>
      <div class="chips" style="margin-bottom:14px">
        ${allG.map((gn) => {
          const on = state.selectedGroups.includes(gn);
          return `<button type="button" data-pick-g="${esc(gn)}" class="kid-pill ${on ? 'on' : ''}">${on ? '✔ ' : ''}${esc(gn)}</button>`;
        }).join('')}
      </div>
      <button id="btn-add-t" class="btn btn-green" ${state.busy ? 'disabled' : ''}>✅ Ustoz akkauntini yaratish</button>
    </div>
    <div class="card"><button id="c-logout" class="btn btn-alt">🚪 Chiqish</button></div>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (state.loading) {
    root.innerHTML = `<div class="login-wrap"><div class="card" style="text-align:center;padding:34px"><b>👑 Enzo CEO Paneli</b><p class="sub">Yuklanmoqda...</p></div></div>`;
    return;
  }
  if (!state.authed || !state.data) {
    root.innerHTML = renderLogin();
    document.getElementById('c-login')?.addEventListener('click', async () => {
      const full_name = (document.getElementById('c-name')?.value || '').trim();
      const password = document.getElementById('c-pass')?.value || '';
      if (!full_name || !password) return toast('Login va parolni kiriting');
      state.busy = true; state.error = ''; render();
      try {
        const r = await api('POST', '/api/auth/login', { full_name, password });
        if (!r.user || r.user.role !== 'admin') throw new Error('Faqat Rahbar (Admin) kira oladi!');
        localStorage.setItem(TOKEN_KEY, r.token);
        state.data = await api('GET', '/api/ceo/overview');
        state.authed = true;
      } catch (e) { state.error = e.message; }
      finally { state.busy = false; render(); }
    });
    return;
  }

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const body = state.tab === 'finance' ? renderFinance()
    : state.tab === 'teachers' ? renderTeachers()
    : state.tab === 'groups' ? renderGroups()
    : renderAddTeacher();

  root.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="topbar-row">
          <div class="brand">
            <img src="../app-icon.png" alt="Enzo" />
            <div><b>👑 Enzo CEO</b><small>Rahbar boshqaruv paneli · ${esc(state.data.date)}</small></div>
          </div>
          <div style="display:flex;gap:8px">
            <button id="c-ref" class="icon-btn">🔄</button>
            <button id="c-th" class="icon-btn">${isDark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </header>
      <div class="content">${body}</div>
    </div>
    <nav class="bnav"><div class="bnav-in" style="grid-template-columns:repeat(4,1fr)">
      ${[['finance', '💰', 'Moliya'], ['teachers', '👨‍🏫', 'Ustozlar'], ['groups', '🏷', 'Guruhlar'], ['add', '➕', 'Ustoz']].map(([id, ic, lbl]) => `
        <button class="btab ${state.tab === id ? 'on' : ''}" data-tab="${id}"><span class="ic">${ic}</span><span>${lbl}</span></button>
      `).join('')}
    </div></nav>
  `;
  wire();
}

function wire() {
  document.getElementById('c-ref')?.addEventListener('click', () => { toast('Yangilanmoqda...'); loadOverview().then(() => toast('✅ Yangilandi')); });
  document.getElementById('c-th')?.addEventListener('click', toggleTheme);
  document.getElementById('c-logout')?.addEventListener('click', () => { localStorage.removeItem(TOKEN_KEY); state.authed = false; state.data = null; render(); });
  document.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { state.tab = b.dataset.tab; render(); });

  document.querySelectorAll('[data-pick-g]').forEach((b) => b.onclick = () => {
    const g = b.dataset.pickG;
    state.selectedGroups = state.selectedGroups.includes(g) ? state.selectedGroups.filter((x) => x !== g) : [...state.selectedGroups, g];
    render();
  });

  document.getElementById('btn-add-t')?.addEventListener('click', async () => {
    const full_name = (document.getElementById('nt-name')?.value || '').trim();
    const password = document.getElementById('nt-pass')?.value || '';
    const teacher_telegram_id = (document.getElementById('nt-tg')?.value || '').trim();
    if (full_name.length < 2 || password.length < 4) return toast('Ism va kamida 4 belgili parol kiriting');
    state.busy = true; render();
    try {
      await api('POST', '/api/ceo/teachers', { full_name, password, assigned_groups: state.selectedGroups, teacher_telegram_id });
      toast(`✅ Ustoz "${full_name}" yaratildi!`);
      state.selectedGroups = [];
      state.tab = 'teachers';
      await loadOverview();
    } catch (e) { toast(e.message); }
    finally { state.busy = false; render(); }
  });

  document.querySelectorAll('[data-del-t]').forEach((b) => b.onclick = async () => {
    if (!confirm(`"${b.dataset.delN}" ustoz akkaunti o‘chirilsinmi?`)) return;
    try {
      await api('DELETE', `/api/ceo/teachers/${b.dataset.delT}`);
      toast('✅ O‘chirildi');
      await loadOverview();
    } catch (e) { toast(e.message); }
  });
}

init();
