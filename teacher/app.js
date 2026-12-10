const API_BASE = 'https://enzo-backend-ehdn.onrender.com';
const TOKEN_KEY = 'enzo_teacher_jwt_v1';
const THEME_KEY = 'enzo_teacher_theme';

const LEVELS = [
  { id: 'A1', offset: 0, days: 90 },
  { id: 'A2', offset: 90, days: 84 },
  { id: 'B1', offset: 174, days: 90 },
  { id: 'B2', offset: 264, days: 108 },
  { id: 'C1', offset: 372, days: 78 },
];

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
    if (res.status === 401) { localStorage.removeItem(TOKEN_KEY); state.authed = false; }
    throw new Error(data.message || `Xato (${res.status})`);
  }
  return data;
}

const state = {
  loading: true,
  authed: false,
  me: null,
  status: null,
  writings: null,
  tab: 'today', // today | att | day | writings | risk
  filter: 'red', // red | all
  attGroup: '',
  attDraft: {},
  dayGroup: '',
  dayLevel: 'A1',
  dayNum: 1,
  bonusStudent: '',
  busy: false,
  error: '',
};

async function init() {
  try { window.Telegram?.WebApp?.ready(); window.Telegram?.WebApp?.expand(); } catch {}
  if (localStorage.getItem(TOKEN_KEY)) {
    try {
      state.me = await api('GET', '/api/teacher/me');
      state.authed = true;
      await loadStatus();
    } catch (e) {
      state.error = e.message;
    }
  }
  state.loading = false;
  render();
}

async function loadStatus() {
  const st = await api('GET', '/api/teacher/status');
  state.status = st;
  const gNames = (st.groups || []).map((g) => g.name);
  if (!state.attGroup && gNames.length) state.attGroup = gNames[0];
  if (!state.dayGroup && gNames.length) state.dayGroup = gNames[0];
  for (const g of (st.groups || [])) {
    for (const s of g.students) {
      if (s.attendance_today && !state.attDraft[s.id]) state.attDraft[s.id] = s.attendance_today;
    }
  }
  render();
}

async function loadWritings() {
  try {
    const r = await api('GET', '/api/teacher/writings');
    state.writings = r.writings || [];
    render();
  } catch (e) { toast(e.message); }
}

function payBadge(p) {
  if (!p) return '';
  if (p.state === 'blocked') return `<span class="badge bad">🔒 Blok</span>`;
  if (p.state === 'grace') return `<span class="badge warn">⏳ Qarzdor</span>`;
  return `<span class="badge ok">✅ To‘lagan</span>`;
}

function renderLogin() {
  return `
    <div class="login-wrap">
      <div class="card" style="text-align:center;padding:24px 18px">
        <img src="../app-icon.png" alt="Enzo" style="width:64px;height:64px;border-radius:16px;margin-bottom:10px" />
        <h1 class="h2">Enzo Ustoz Ilovasi</h1>
        <p class="sub" style="margin-bottom:16px">Faqat ustozlar va rahbarlar uchun</p>
        ${state.error ? `<div class="alert-box bad">${esc(state.error)}</div>` : ''}
        <input id="t-name" class="input" placeholder="Ism-familiya" autocomplete="username" style="margin-bottom:10px" />
        <input id="t-pass" class="input" type="password" placeholder="Parol" autocomplete="current-password" style="margin-bottom:12px" />
        <button id="t-login" class="btn btn-primary" ${state.busy ? 'disabled' : ''}>${state.busy ? 'Kirilmoqda...' : '👨‍🏫 Kirish'}</button>
      </div>
    </div>
  `;
}

function renderToday() {
  const st = state.status;
  if (!st) return `<div class="card"><p class="sub">Yuklanmoqda...</p></div>`;
  const t = st.total || {};
  return `
    <div class="grid3" style="margin-bottom:12px">
      <div class="stat-box"><div class="stat-val" style="color:var(--green)">${t.done || 0}</div><div class="stat-lbl">✅ Bajardi</div></div>
      <div class="stat-box"><div class="stat-val" style="color:var(--amber)">${t.partial || 0}</div><div class="stat-lbl">🟠 Qisman</div></div>
      <div class="stat-box"><div class="stat-val" style="color:var(--red)">${t.missed || 0}</div><div class="stat-lbl">❌ Qizil</div></div>
    </div>
    <div class="grid2">
      <button class="btn ${state.filter === 'red' ? 'btn-primary' : 'btn-alt'} btn-sm" style="width:100%" data-flt="red">Qizil & Jarayon</button>
      <button class="btn ${state.filter === 'all' ? 'btn-primary' : 'btn-alt'} btn-sm" style="width:100%" data-flt="all">Hammasi</button>
    </div>
    ${!(st.groups || []).length ? `<div class="card"><p class="sub">Sizga hali guruh biriktirilmagan. Rahbarga murojaat qiling.</p></div>` : ''}
    ${(st.groups || []).map((g) => {
      const rows = g.students.filter((s) => state.filter === 'all' || s.status === 'missed' || s.status === 'pending');
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
            <div>
              <b style="font-size:16px">🏷 ${esc(g.name)}</b>
              <div class="sub">${g.lesson_today ? `Muddat ${g.deadline_hour}:00` : g.off_today ? 'Bugun dars yo‘q' : 'Dam kuni'} · ${g.students.length} nafar</div>
            </div>
            ${g.id ? `<button class="btn btn-alt btn-sm" data-off="${esc(g.id)}" data-offval="${g.off_today ? '0' : '1'}">${g.off_today ? 'Darsni qaytar' : 'Dars yo‘q'}</button>` : ''}
          </div>
          ${!rows.length ? `<p class="sub">✅ Hamma joyida!</p>` : rows.map((s) => {
            const p = s.progress;
            const statusText = s.status === 'done'
              ? '✅ Bajardi'
              : s.status === 'excused'
                ? '📝 Sababli'
                : p && p.done > 0
                  ? `🟠 ${p.percent}% (${p.done}/${p.total} · 👉 ${esc(p.current_label)})`
                  : s.status === 'missed'
                    ? '❌ Boshlamagan (0%)'
                    : '⏳ Kutilmoqda (0%)';
            return `
              <div class="row-item" style="align-items:flex-start">
                <div style="min-width:0;flex:1">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <b>${esc(s.full_name)}</b>
                    ${payBadge(s.payment)}
                  </div>
                  <div class="sub" style="margin-top:2px">${esc(s.level_label)} ${s.course_day}-kun · ${statusText}</div>
                  ${s.missed_in_row >= 3 ? `<div style="font-size:11px;font-weight:800;color:var(--red);margin-top:2px">🚨 ${s.missed_in_row} kun ketma-ket!</div>` : ''}
                </div>
                ${(s.status === 'missed' || s.status === 'pending')
                  ? `<button class="btn btn-alt btn-sm" data-exc="${esc(s.id)}" data-excon="1">Sababli</button>`
                  : s.status === 'excused'
                    ? `<button class="btn btn-alt btn-sm" data-exc="${esc(s.id)}" data-excon="0">Bekor</button>`
                    : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('')}
  `;
}

function renderAtt() {
  const groups = (state.status && state.status.groups) || [];
  const g = groups.find((x) => x.name === state.attGroup) || groups[0];
  if (!g) return `<div class="card"><p class="sub">Guruh topilmadi.</p></div>`;
  const opts = [['present', '✔', 'var(--green)'], ['late', '⏰', 'var(--amber)'], ['excused', '📝', 'var(--violet)'], ['absent', '✖', 'var(--red)']];
  return `
    <div class="card">
      <p class="card-title">✅ 15-soniyalik davomat (${esc(state.status.date)})</p>
      <select id="att-grp" class="input" style="margin-bottom:12px">
        ${groups.map((x) => `<option value="${esc(x.name)}" ${x.name === g.name ? 'selected' : ''}>${esc(x.name)} (${x.students.length})</option>`).join('')}
      </select>
      ${g.students.map((s) => {
        const cur = state.attDraft[s.id] || s.attendance_today || '';
        return `
          <div class="row-item">
            <b style="font-size:13.5px;min-width:0;flex:1">${esc(s.full_name)}</b>
            <div style="display:flex;gap:4px">
              ${opts.map(([code, ic, col]) => `
                <button data-att-s="${esc(s.id)}" data-att-v="${code}" style="min-width:38px;min-height:38px;border-radius:10px;border:1.5px solid ${cur === code ? col : 'var(--line)'};background:${cur === code ? col : 'var(--bg)'};color:${cur === code ? '#fff' : 'var(--ink)'};font-weight:800;cursor:pointer">${ic}</button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
      <button id="btn-save-att" class="btn btn-green" style="margin-top:14px" ${state.busy ? 'disabled' : ''}>💾 Davomatni saqlash</button>
    </div>
  `;
}

function renderDayBonus() {
  const groups = (state.status && state.status.groups) || [];
  const g = groups.find((x) => x.name === state.dayGroup) || groups[0];
  const lv = LEVELS.find((l) => l.id === state.dayLevel) || LEVELS[0];
  const dNum = Math.max(1, Math.min(lv.days, Number(state.dayNum) || 1));
  const globalDay = lv.offset + dNum;
  const allStu = groups.flatMap((x) => x.students);
  const selStu = state.bonusStudent || (allStu[0] && allStu[0].id) || '';

  return `
    <div class="card">
      <p class="card-title">📌 Guruhga Dars Kuni (A1–C1 aniq jadval)</p>
      <select id="day-grp" class="input" style="margin-bottom:10px">
        ${groups.map((x) => `<option value="${esc(x.name)}" ${g && x.name === g.name ? 'selected' : ''}>${esc(x.name)} (${x.students.length})</option>`).join('')}
      </select>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
        ${LEVELS.map((l) => `<button data-lv="${l.id}" class="btn btn-sm ${l.id === lv.id ? 'btn-primary' : 'btn-alt'}">${l.id}</button>`).join('')}
      </div>
      <label class="sub" style="display:block;margin-bottom:4px">Kun raqami (1–${lv.days}) → Umumiy <b>${globalDay}-kun</b></label>
      <input id="day-num" class="input" type="number" min="1" max="${lv.days}" value="${dNum}" style="margin-bottom:12px" />
      <button id="btn-set-day" class="btn btn-green" ${state.busy || !g ? 'disabled' : ''}>📌 ${g ? esc(g.name) : ''} guruhiga belgilash</button>
    </div>

    <div class="card">
      <p class="card-title">⭐ Tezkor Bonus Ball (+ / −)</p>
      <select id="bonus-stu" class="input" style="margin-bottom:10px">
        ${allStu.map((s) => `<option value="${esc(s.id)}" ${s.id === selStu ? 'selected' : ''}>${esc(s.full_name)} (${esc(s.group_name)})</option>`).join('')}
      </select>
      <div class="grid2" style="margin-bottom:0">
        <button class="btn btn-green btn-sm" style="width:100%" data-bonus="10">+10 XP</button>
        <button class="btn btn-green btn-sm" style="width:100%" data-bonus="25">+25 XP</button>
        <button class="btn btn-primary btn-sm" style="width:100%" data-bonus="50">+50 XP</button>
        <button class="btn btn-alt btn-sm" style="width:100%;color:var(--red)" data-bonus="-10">−10 XP</button>
      </div>
    </div>
  `;
}

function renderWritings() {
  if (state.writings === null) return `<div class="card"><p class="sub">Yuklanmoqda...</p></div>`;
  return `
    <div class="card">
      <p class="card-title">✍️ Oxirgi Writing & Speaking javoblari</p>
      ${!state.writings.length ? `<p class="sub">Hali yozma yoki og‘zaki javoblar yo‘q.</p>` : state.writings.map((w) => `
        <div class="row-item" style="display:block">
          <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
            <b>${esc(w.student_name)} <span class="sub">(${esc(w.group_name)})</span></b>
            <span class="badge ${w.kind === 'speaking' ? 'info' : 'ok'}">${w.kind === 'speaking' ? '🎙 Speaking' : '✍️ Writing'} · ${w.day_number}-kun</span>
          </div>
          <p style="margin:4px 0 0;font-size:13.5px;white-space:pre-wrap">${esc(w.text)}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function renderRisk() {
  const groups = (state.status && state.status.groups) || [];
  const riskList = groups.flatMap((g) => g.students.filter((s) => s.missed_in_row >= 3));
  return `
    <div class="card">
      <p class="card-title">🚨 3+ kun ketma-ket dars qoldirganlar (${riskList.length})</p>
      ${!riskList.length ? `<p class="sub">✅ Ajoyib! Xavf ostidagi o‘quvchi yo‘q.</p>` : riskList.map((s) => `
        <div class="row-item">
          <div>
            <b>${esc(s.full_name)}</b>
            <div class="sub">${esc(s.group_name)} · ${esc(s.level_label)} ${s.course_day}-kun</div>
          </div>
          <span class="badge bad">${s.missed_in_row} kun</span>
        </div>
      `).join('')}
    </div>
    ${state.me && state.me.is_admin ? `
      <div class="card">
        <p class="card-title">Rahbar tezkor o‘tish</p>
        <div class="grid2" style="margin-bottom:0">
          <a href="../ceo/" class="btn btn-primary" style="text-decoration:none">👑 CEO Panel</a>
          <a href="../cabinet/" class="btn btn-alt" style="text-decoration:none">🛠 Admin Panel</a>
        </div>
      </div>
    ` : ''}
    <div class="card"><button id="t-logout" class="btn btn-alt">🚪 Chiqish</button></div>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (state.loading) {
    root.innerHTML = `<div class="login-wrap"><div class="card" style="text-align:center;padding:34px"><b>Enzo Ustoz Ilovasi</b><p class="sub">Yuklanmoqda...</p></div></div>`;
    return;
  }
  if (!state.authed || !state.me) {
    root.innerHTML = renderLogin();
    const btn = document.getElementById('t-login');
    if (btn) btn.onclick = async () => {
      const full_name = (document.getElementById('t-name')?.value || '').trim();
      const password = document.getElementById('t-pass')?.value || '';
      if (!full_name || !password) return toast('Ism va parolni kiriting');
      state.busy = true; state.error = ''; render();
      try {
        const r = await api('POST', '/api/auth/login', { full_name, password });
        if (!r.user || !['teacher', 'admin'].includes(r.user.role)) throw new Error('Bu ilova faqat Ustoz va Admin uchun!');
        localStorage.setItem(TOKEN_KEY, r.token);
        state.me = await api('GET', '/api/teacher/me');
        state.authed = true;
        await loadStatus();
      } catch (e) { state.error = e.message; }
      finally { state.busy = false; render(); }
    };
    return;
  }

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const body = state.tab === 'today' ? renderToday()
    : state.tab === 'att' ? renderAtt()
    : state.tab === 'day' ? renderDayBonus()
    : state.tab === 'writings' ? renderWritings()
    : renderRisk();

  root.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="topbar-row">
          <div class="brand">
            <img src="../app-icon.png" alt="Enzo" />
            <div><b>Enzo Ustoz</b><small>${esc(state.me.full_name)} · ${state.me.assigned_groups.length} guruh</small></div>
          </div>
          <div style="display:flex;gap:8px">
            <button id="t-ref" class="icon-btn">🔄</button>
            <button id="t-th" class="icon-btn">${isDark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </header>
      <div class="content">${body}</div>
    </div>
    <nav class="bnav"><div class="bnav-in">
      ${[['today', '📊', 'Bugun'], ['att', '✅', 'Davomat'], ['day', '📌', 'Dars/Ball'], ['writings', '✍️', 'Tekshir'], ['risk', '🚨', 'Nazorat']].map(([id, ic, lbl]) => `
        <button class="btab ${state.tab === id ? 'on' : ''}" data-tab="${id}"><span class="ic">${ic}</span><span>${lbl}</span></button>
      `).join('')}
    </div></nav>
  `;
  wire();
}

function wire() {
  document.getElementById('t-ref')?.addEventListener('click', () => { toast('Yangilanmoqda...'); loadStatus().then(() => toast('✅ Yangilandi')); });
  document.getElementById('t-th')?.addEventListener('click', toggleTheme);
  document.getElementById('t-logout')?.addEventListener('click', () => { localStorage.removeItem(TOKEN_KEY); state.authed = false; state.me = null; render(); });

  document.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => {
    state.tab = b.dataset.tab;
    render();
    if (state.tab === 'writings' && state.writings === null) loadWritings();
  });
  document.querySelectorAll('[data-flt]').forEach((b) => b.onclick = () => { state.filter = b.dataset.flt; render(); });
  document.querySelectorAll('[data-exc]').forEach((b) => b.onclick = async () => {
    try {
      await api('POST', `/api/teacher/students/${b.dataset.exc}/excuse`, { on: b.dataset.excon === '1' });
      toast('✅ Saqlandi');
      await loadStatus();
    } catch (e) { toast(e.message); }
  });
  document.querySelectorAll('[data-off]').forEach((b) => b.onclick = async () => {
    try {
      await api('POST', `/api/teacher/groups/${b.dataset.off}/off`, { off: b.dataset.offval === '1' });
      toast('✅ Guruh holati yangilandi');
      await loadStatus();
    } catch (e) { toast(e.message); }
  });

  document.getElementById('att-grp')?.addEventListener('change', (e) => { state.attGroup = e.target.value; render(); });
  document.querySelectorAll('[data-att-s]').forEach((b) => b.onclick = () => { state.attDraft[b.dataset.attS] = b.dataset.attV; render(); });
  document.getElementById('btn-save-att')?.addEventListener('click', async () => {
    const g = (state.status.groups || []).find((x) => x.name === state.attGroup);
    if (!g) return;
    const marks = g.students.filter((s) => state.attDraft[s.id]).map((s) => ({ student_id: s.id, date: state.status.date, status: state.attDraft[s.id] }));
    if (!marks.length) return toast('Hech kim belgilanmagan');
    state.busy = true; render();
    try {
      const r = await api('POST', '/api/teacher/attendance/bulk', { marks });
      toast(`✅ ${r.saved} ta davomat saqlandi!`);
      await loadStatus();
    } catch (e) { toast(e.message); }
    finally { state.busy = false; render(); }
  });

  document.getElementById('day-grp')?.addEventListener('change', (e) => { state.dayGroup = e.target.value; render(); });
  document.querySelectorAll('[data-lv]').forEach((b) => b.onclick = () => { state.dayLevel = b.dataset.lv; state.dayNum = 1; render(); });
  document.getElementById('day-num')?.addEventListener('input', (e) => { state.dayNum = e.target.value; });
  document.getElementById('btn-set-day')?.addEventListener('click', async () => {
    const lv = LEVELS.find((l) => l.id === state.dayLevel) || LEVELS[0];
    const day = lv.offset + Math.max(1, Math.min(lv.days, Number(state.dayNum) || 1));
    state.busy = true; render();
    try {
      const r = await api('POST', '/api/teacher/group-day', { group_name: state.dayGroup, day });
      toast(r.message);
      await loadStatus();
    } catch (e) { toast(e.message); }
    finally { state.busy = false; render(); }
  });

  document.getElementById('bonus-stu')?.addEventListener('change', (e) => { state.bonusStudent = e.target.value; });
  document.querySelectorAll('[data-bonus]').forEach((b) => b.onclick = async () => {
    const sid = document.getElementById('bonus-stu')?.value || state.bonusStudent;
    if (!sid) return;
    try {
      const r = await api('POST', '/api/teacher/bonus', { student_id: sid, delta: Number(b.dataset.bonus) });
      toast(r.message);
    } catch (e) { toast(e.message); }
  });
}

init();
