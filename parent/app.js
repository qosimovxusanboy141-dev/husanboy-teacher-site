const API_BASE = 'https://enzo-backend-ehdn.onrender.com';
const TOKEN_KEY = 'enzo_parent_jwt_v1';
const THEME_KEY = 'enzo_parent_theme';
const WD = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => (n ? String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' so‘m' : '—');
const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const t = new Date(d.getTime() + 5 * 3600000);
  return `${t.getUTCDate()}-${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
};
const fmtShortDate = (ymd) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ''));
  return m ? `${Number(m[3])}.${m[2]}` : String(ymd || '');
};

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2800);
}

// Theme
const savedTheme = localStorage.getItem(THEME_KEY) || (window.Telegram?.WebApp?.colorScheme === 'dark' ? 'dark' : 'light');
document.documentElement.setAttribute('data-theme', savedTheme);
function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  render();
}

// API helper
async function api(method, path, body) {
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      state.authed = false;
    }
    throw new Error(data.message || `Xato (${res.status})`);
  }
  return data;
}

const state = {
  loading: true,
  authed: false,
  inTelegram: !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData),
  tab: 'today', // today | focus | progress | payments | contact
  data: null,
  kidIdx: 0,
  focusHistory: {},
  quizRevealed: {},
  searchResults: [],
  searching: false,
  busy: false,
  error: '',
};

async function initAuth() {
  state.loading = true;
  render();
  try {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      try { tg.ready(); tg.expand(); } catch {}
    }
    if (tg && tg.initData) {
      const r = await api('POST', '/api/parent/auth/telegram', { initData: tg.initData });
      if (r.token) {
        localStorage.setItem(TOKEN_KEY, r.token);
        state.authed = true;
        await loadDashboard();
        return;
      }
    }
    if (localStorage.getItem(TOKEN_KEY)) {
      state.authed = true;
      await loadDashboard();
      return;
    }
  } catch (e) {
    state.error = e.message || '';
  } finally {
    state.loading = false;
    render();
  }
}

async function loadDashboard() {
  const d = await api('GET', '/api/parent/dashboard');
  state.data = d;
  if (state.kidIdx >= (d.children || []).length) state.kidIdx = 0;
  state.error = '';
  render();
  // Load 7-day focus history for active kid silently
  const kid = (d.children || [])[state.kidIdx];
  if (kid) loadFocusHistory(kid.id);
}

async function loadFocusHistory(kidId) {
  try {
    const r = await api('GET', `/api/parent/student/${encodeURIComponent(kidId)}/focus`);
    state.focusHistory[kidId] = r.logs || [];
    if (state.tab === 'focus') render();
  } catch {}
}

function activeKid() {
  return (state.data && state.data.children && state.data.children[state.kidIdx]) || null;
}

function renderLogin() {
  return `
    <div class="login-wrap">
      <div class="card" style="text-align:center;padding:24px 18px">
        <img src="../app-icon.png" alt="Enzo Academy" style="width:68px;height:68px;border-radius:18px;margin-bottom:10px" />
        <h1 class="h2">Enzo Academy</h1>
        <p class="sub" style="margin-bottom:18px">Ota-onalar Nazorat Ilovasi</p>
        ${state.error ? `<div class="alert-box bad">${esc(state.error)}</div>` : ''}
        <p style="font-size:13px;color:var(--muted);text-align:left;margin:0 0 10px">
          <b>Kirish uchun:</b> <b>@Husanboy_Teacher_Assisstant_bot</b> ga kirib <b>«🔑 Ilovaga kirish kodi»</b> tugmasini bosing va 6 xonali kodni kiriting:
        </p>
        <input id="otp-code" class="input code-input" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code" />
        <button id="btn-otp" class="btn btn-primary" style="margin-top:12px" ${state.busy ? 'disabled' : ''}>
          ${state.busy ? 'Tekshirilmoqda...' : '🔐 Kirish'}
        </button>
        <a href="https://t.me/Husanboy_Teacher_Assisstant_bot" target="_blank" rel="noopener" class="btn btn-alt" style="margin-top:10px;text-decoration:none">
          ✈️ Telegram botni ochish
        </a>
      </div>
      <p style="text-align:center;font-size:12px;color:var(--muted)">
        💡 Bot ichidagi <b>«📱 Ota-ona ilovasi»</b> tugmasini bossangiz, kod ham kiritmasdan avtomatik kirasiz!
      </p>
    </div>
  `;
}

function renderLinkChild() {
  return `
    <div class="content">
      <div class="card">
        <p class="card-title">Farzandni ulash</p>
        <h2 class="h2">Farzandingizni toping</h2>
        <p class="sub" style="margin-bottom:12px">Ism-familiyasini yozing (kamida 3 harf), ro‘yxatdan tanlab ulang:</p>
        <div style="display:flex;gap:8px">
          <input id="link-q" class="input" placeholder="Masalan: Ali Valiyev" />
          <button id="btn-search" class="btn btn-primary btn-sm">${state.searching ? '...' : 'Qidirish'}</button>
        </div>
        <div style="margin-top:12px">
          ${state.searchResults.map((s) => `
            <div class="row-item">
              <div>
                <b>${esc(s.full_name)}</b>
                <div class="sub">${esc(s.group_name)} · To‘lov: ${s.pay_day}-kun</div>
              </div>
              <button class="btn btn-green btn-sm" data-link="${esc(s.id)}">Ulash</button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderTodayTab(k) {
  const t = k.today;
  const p = t.progress;
  let badgeCls = 'info', badgeTxt = t.label;
  let barPct = 0, barCol = 'var(--blue)';

  if (t.status === 'done') {
    badgeCls = 'ok'; badgeTxt = '✅ Bugungi dars bajarildi!'; barPct = 100; barCol = 'var(--green)';
  } else if (t.status === 'excused') {
    badgeCls = 'exc'; badgeTxt = '📝 Bugun sababli'; barPct = 100; barCol = 'var(--violet)';
  } else if (t.status === 'off') {
    badgeCls = 'info'; badgeTxt = '📅 Bugun dam / dars yo‘q'; barPct = 0;
  } else if (p && p.done > 0) {
    badgeCls = 'warn';
    badgeTxt = t.status === 'missed'
      ? `🟠 To‘liq ishlanmagan — ${p.percent}%`
      : `⏳ Jarayonda — ${p.percent}%`;
    barPct = p.percent; barCol = 'var(--amber)';
  } else if (t.status === 'missed') {
    badgeCls = 'bad'; badgeTxt = '❌ Bugun dars qilmadi (0%)'; barPct = 0; barCol = 'var(--red)';
  } else {
    badgeCls = 'warn'; badgeTxt = `⏳ Hali boshlamadi (muddat ${t.deadline_hour}:00)`; barPct = 0;
  }

  const praised = !!(k.focus && k.focus.praised_today);
  const quizOpen = !!state.quizRevealed[k.id];

  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px">
        <div>
          <h2 class="h2">${esc(k.full_name)}</h2>
          <p class="sub">${esc(k.group_name)} · ${esc(k.course.level)} · ${k.course.day}-kun</p>
        </div>
        <span class="badge ${badgeCls}">${esc(badgeTxt)}</span>
      </div>

      ${p && p.done > 0 && t.status !== 'done' ? `
        <div class="pbar-wrap"><div class="pbar-fill" style="width:${barPct}%;background:${barCol}"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--muted)">
          <span>${p.day ? `${p.day}-kun` : 'Joriy kun'}: ${p.done}/${p.total} bosqich</span>
          <span>${p.percent}%</span>
        </div>
        <div class="chips">
          ${(p.done_labels || []).map((l) => `<span class="chip">✔ ${esc(l)}</span>`).join('')}
          ${p.current_label ? `<span class="chip next">👉 ${esc(p.current_label)} (${p.remaining} ta qoldi)</span>` : ''}
        </div>
      ` : ''}

      ${t.missed_in_row > 1 ? `<div class="alert-box bad" style="margin-top:10px;margin-bottom:0">⚠️ Ketma-ket ${t.missed_in_row} kun dars to‘liq bajarilmagan</div>` : ''}
    </div>

    <div class="grid3" style="margin-bottom:12px">
      <div class="stat-box">
        <div class="stat-val">🔥 ${k.course.streak}</div>
        <div class="stat-lbl">Ketma-ketlik</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">⭐ ${k.course.points}</div>
        <div class="stat-lbl">Jami XP</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">🏆 #${k.ranking.rank}</div>
        <div class="stat-lbl">${k.ranking.total} ichida</div>
      </div>
    </div>

    <div class="card">
      <p class="card-title">Farzandni ruhlantirish</p>
      <p class="sub" style="margin-bottom:10px">Maqtov yuborsangiz, farzandingiz telefonida tabrik va <b>+10 Bonus XP</b> chiqadi!</p>
      <button id="btn-praise" class="btn btn-green" ${praised || state.busy ? 'disabled' : ''}>
        ${praised ? '✅ Bugun maqtov yuborilgan' : '👏 Maqtash (+10 Bonus XP)'}
      </button>
    </div>

    ${k.dinner_quiz ? `
      <div class="card">
        <p class="card-title">🗣 Kechki ovqatda 1 ta savol</p>
        <p style="font-size:15px;font-weight:700;margin:0 0 10px">${esc(k.dinner_quiz.q)}</p>
        ${quizOpen
          ? `<div class="quiz-ans">✅ ${esc(k.dinner_quiz.a)}</div>`
          : `<button id="btn-quiz" class="btn btn-alt btn-sm">👁 Javobini ko‘rish</button>`}
      </div>
    ` : ''}
  `;
}

function renderFocusTab(k) {
  const f = k.focus;
  const logs = state.focusHistory[k.id] || [];
  const score = f && typeof f.focus_score === 'number' ? f.focus_score : null;
  const scoreCol = score == null ? 'var(--muted)' : score >= 85 ? 'var(--green)' : score >= 65 ? 'var(--amber)' : 'var(--red)';

  return `
    <div class="card">
      <p class="card-title">Bugungi telefon va diqqat nazorati</p>
      ${!f ? `<p class="sub">ℹ️ Bugun uchun hali telefon statistikasi kelmagan (farzandingiz ilovaga kirishi bilan yangilanadi).</p>` : `
        ${!f.usage_access ? `<div class="alert-box warn">⚠️ Farzand telefonida ota-ona nazorati (Usage Access) ruxsati o‘chirilgan.</div>` : ''}
        <div class="grid2">
          <div class="stat-box">
            <div class="stat-val" style="color:${scoreCol}">${score != null ? `${score}%` : '—'}</div>
            <div class="stat-lbl">🎯 Diqqat bahosi</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--green)">${f.study_minutes || 0} daq</div>
            <div class="stat-lbl">📚 Enzo Academy</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:${(f.games_minutes || 0) > 15 ? 'var(--red)' : 'var(--ink)'}">${f.games_minutes || 0} daq</div>
            <div class="stat-lbl">🎮 O‘yinlar</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:${(f.other_apps_minutes || 0) > 15 ? 'var(--amber)' : 'var(--ink)'}">${f.other_apps_minutes || 0} daq</div>
            <div class="stat-lbl">📱 Boshqa ilovalar</div>
          </div>
        </div>
        ${(f.left_count || 0) > 0 ? `<div class="alert-box warn">🔄 Dars paytida ilovadan chiqib ketish: <b>${f.left_count} marta</b></div>` : ''}
        ${(f.top_games || []).length ? `
          <p class="card-title" style="margin-top:12px">🎮 Eng ko‘p o‘ynalgan o‘yinlar</p>
          ${f.top_games.slice(0, 5).map((g) => `<div class="row-item"><span>${esc(g.name)}</span><b>${g.minutes} daq</b></div>`).join('')}
        ` : ''}
        ${(f.top_apps || []).length ? `
          <p class="card-title" style="margin-top:12px">📱 Boshqa ilovalar</p>
          ${f.top_apps.slice(0, 5).map((a) => `<div class="row-item"><span>${esc(a.name)}</span><b>${a.minutes} daq</b></div>`).join('')}
        ` : ''}
      `}
    </div>

    ${logs.length ? `
      <div class="card">
        <p class="card-title">Oxirgi 7 kun tarixi</p>
        ${logs.map((l) => `
          <div class="row-item">
            <div>
              <b>${fmtShortDate(l.date)}</b>
              <div class="sub">📚 ${l.study_minutes || 0}d · 🎮 ${l.games_minutes || 0}d · 📱 ${l.other_apps_minutes || 0}d</div>
            </div>
            <span class="badge ${(l.focus_score || 0) >= 85 ? 'ok' : (l.focus_score || 0) >= 65 ? 'warn' : 'bad'}">${l.focus_score ?? 100}%</span>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

function renderProgressTab(k) {
  const c = k.course;
  const w = k.weekly;
  const a = k.attendance;
  return `
    <div class="card">
      <p class="card-title">Kurs progressi (${esc(c.level)})</p>
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span style="font-size:26px;font-weight:900">${c.percent}%</span>
        <span class="sub"><b>${c.days_done}</b> / ${c.total_days} kun tugatilgan</span>
      </div>
      <div class="pbar-wrap"><div class="pbar-fill" style="width:${c.percent}%;background:var(--blue)"></div></div>
      <div class="grid2" style="margin-top:12px;margin-bottom:0">
        <div class="stat-box">
          <div class="stat-val">${c.day}-kun</div>
          <div class="stat-lbl">Hozirgi kun</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${c.accuracy != null ? `${c.accuracy}%` : '—'}</div>
          <div class="stat-lbl">Test aniqligi</div>
        </div>
      </div>
    </div>

    <div class="card">
      <p class="card-title">Oxirgi 7 kunlik darslar</p>
      <p class="sub">Bajarildi: <b>${w.done}/${w.lesson}</b>${w.excused ? ` · Sababli: ${w.excused}` : ''}</p>
      <div class="week-strip">
        ${(w.days || []).map((d) => {
          const ico = d.status === 'done' ? '✔' : d.status === 'missed' ? '✖' : d.status === 'excused' ? '📝' : d.status === 'pending' ? '⏳' : '·';
          return `<div class="day-dot ${d.status}"><div>${WD[(d.weekday || 1) - 1]}</div><div style="font-size:14px;margin-top:2px">${ico}</div></div>`;
        }).join('')}
      </div>
    </div>

    <div class="card">
      <p class="card-title">Davomat (oxirgi 30 kun)</p>
      ${a.total === 0 ? `<p class="sub">Hali davomat belgilanmagan.</p>` : `
        <div class="grid3" style="margin-bottom:10px">
          <div class="stat-box"><div class="stat-val" style="color:var(--green)">${a.percent != null ? `${a.percent}%` : '—'}</div><div class="stat-lbl">Davomat</div></div>
          <div class="stat-box"><div class="stat-val">${a.present}</div><div class="stat-lbl">Keldi</div></div>
          <div class="stat-box"><div class="stat-val" style="color:var(--red)">${a.absent}</div><div class="stat-lbl">Kelmadi</div></div>
        </div>
        ${a.recent.slice(0, 6).map((r) => {
          const map = { present: ['ok', '✔ Keldi'], late: ['warn', '⏰ Kechikdi'], excused: ['exc', '📝 Sababli'], absent: ['bad', '✖ Kelmadi'] };
          const [cls, lbl] = map[r.status] || ['info', r.status];
          return `<div class="row-item"><span>${fmtShortDate(r.date)}</span><span class="badge ${cls}">${lbl}</span></div>`;
        }).join('')}
      `}
    </div>
  `;
}

function renderPaymentsTab(k) {
  const s = k.subscription;
  const stMap = {
    paid: ['ok', `✅ Faol (${s.days_left} kun qoldi)`],
    grace: ['warn', `⏳ Muddat o‘tdi (${s.grace_days_left} kun muhlat)`],
    blocked: ['bad', '🔒 Bloklangan (to‘lov kutilmoqda)'],
  };
  const [bCls, bTxt] = stMap[s.state] || ['info', s.state];

  return `
    <div class="card">
      <p class="card-title">Obuna va To‘lov holati</p>
      <div style="margin-bottom:10px"><span class="badge ${bCls}">${bTxt}</span></div>
      <div class="row-item"><span class="sub">Keyingi to‘lov sanasi</span><b>${fmtDate(s.next_due)}</b></div>
      <div class="row-item"><span class="sub">Oylik to‘lov</span><b>${money(s.monthly_fee)}</b></div>
      <div class="row-item"><span class="sub">To‘lov kuni</span><b>Har oyning ${s.pay_day}-kuni</b></div>
    </div>

    <div class="card">
      <p class="card-title">🧾 To‘lov haqida xabar yuborish</p>
      <p class="sub" style="margin-bottom:10px">To‘lov qilganingizdan so‘ng izoh yozib yuboring — ustoz tasdiqlashi bilan rasmiy chek chiqadi (rasm yuborish uchun botdan foydalanishingiz mumkin):</p>
      <textarea id="rcpt-note" class="textarea" placeholder="Masalan: 250 000 so‘m Click orqali o‘tkazdim, Ali Valiyev"></textarea>
      <button id="btn-rcpt" class="btn btn-primary" style="margin-top:10px" ${state.busy ? 'disabled' : ''}>📨 Ustozga yuborish</button>
    </div>

    <div class="card">
      <p class="card-title">Rasmiy to‘lovlar tarixi</p>
      ${!(k.payments || []).length ? `<p class="sub">Hali to‘lov yozuvlari yo‘q.</p>` : k.payments.map((p) => `
        <div class="row-item">
          <div>
            <b>${money(p.amount)}</b>
            <div class="sub">${fmtDate(p.paid_at)} · ${fmtDate(p.paid_through)} gacha</div>
          </div>
          <span class="badge ok">✔ To‘landi</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderContactTab(k) {
  return `
    <div class="card">
      <p class="card-title">📝 Darsga sabab yuborish</p>
      <p class="sub" style="margin-bottom:10px">Farzandingiz bugun betob yoki uzrli sabab bilan dars qila olmasa, ustozga xabar yuboring:</p>
      <textarea id="excuse-txt" class="textarea" placeholder="Masalan: Bugun biroz isitmasi bor edi, ertaga bajaradi..."></textarea>
      <button id="btn-excuse" class="btn btn-primary" style="margin-top:10px" ${state.busy ? 'disabled' : ''}>📨 Sababni yuborish</button>
    </div>

    <div class="card">
      <p class="card-title">📞 Ustoz bilan bog‘lanish</p>
      <p class="sub" style="margin-bottom:10px">Savolingiz bo‘lsa, ustoz sizga o‘zi qo‘ng‘iroq qilishi uchun so‘rov yuboring:</p>
      <button id="btn-call" class="btn btn-green" ${state.busy ? 'disabled' : ''}>📞 Ustoz bog‘lansin</button>
      <div class="grid2" style="margin-top:10px;margin-bottom:0">
        <a href="https://t.me/Qosimov_Xusanboy" target="_blank" rel="noopener" class="btn btn-alt" style="text-decoration:none">✈️ Telegram</a>
        <a href="tel:+998889977746" class="btn btn-alt" style="text-decoration:none">📱 Qo‘ng‘iroq</a>
      </div>
    </div>

    <div class="card">
      <p class="card-title">Sozlamalar</p>
      <button id="btn-logout" class="btn btn-alt">🚪 Chiqish</button>
    </div>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (state.loading) {
    root.innerHTML = `<div class="login-wrap"><div class="card" style="text-align:center;padding:36px 20px"><div style="font-size:34px;margin-bottom:8px">🎓</div><b>Enzo Ota-ona ilovasi</b><p class="sub" style="margin-top:6px">Yuklanmoqda...</p></div></div>`;
    return;
  }
  if (!state.authed || !state.data) {
    root.innerHTML = renderLogin();
    wireLogin();
    return;
  }

  const kids = state.data.children || [];
  const k = activeKid();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  let bodyHtml = '';
  if (!kids.length) {
    bodyHtml = renderLinkChild();
  } else {
    const inner = state.tab === 'today' ? renderTodayTab(k)
      : state.tab === 'focus' ? renderFocusTab(k)
      : state.tab === 'progress' ? renderProgressTab(k)
      : state.tab === 'payments' ? renderPaymentsTab(k)
      : renderContactTab(k);
    bodyHtml = `<div class="content">${inner}</div>`;
  }

  root.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="topbar-row">
          <div class="brand">
            <img src="../app-icon.png" alt="Enzo" />
            <div>
              <b>Enzo Ota-ona</b>
              <small>${esc(state.data.parent?.name || 'Ota-ona kabineti')}</small>
            </div>
          </div>
          <div style="display:flex;gap:8px">
            <button id="btn-refresh" class="icon-btn" title="Yangilash">🔄</button>
            <button id="btn-theme" class="icon-btn" title="Mavzu">${isDark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </header>
      ${kids.length > 1 ? `
        <div class="kid-tabs">
          ${kids.map((c, idx) => `<button class="kid-pill ${idx === state.kidIdx ? 'on' : ''}" data-kid="${idx}">👤 ${esc(c.full_name.split(' ')[0])}</button>`).join('')}
        </div>
      ` : ''}
      ${bodyHtml}
    </div>
    ${kids.length ? `
      <nav class="bnav">
        <div class="bnav-in">
          ${[
            ['today', '🏠', 'Bugun'],
            ['focus', '📱', 'Nazorat'],
            ['progress', '📊', 'Progress'],
            ['payments', '💳', 'To‘lov'],
            ['contact', '💬', 'Aloqa'],
          ].map(([id, ic, lbl]) => `<button class="btab ${state.tab === id ? 'on' : ''}" data-tab="${id}"><span class="ic">${ic}</span><span>${lbl}</span></button>`).join('')}
        </div>
      </nav>
    ` : ''}
  `;
  wireMain();
}

function wireLogin() {
  const btn = document.getElementById('btn-otp');
  const inp = document.getElementById('otp-code');
  if (!btn || !inp) return;
  const submit = async () => {
    const code = inp.value.replace(/\D+/g, '');
    if (code.length !== 6) return toast('6 xonali kodni kiriting');
    state.busy = true; state.error = ''; render();
    try {
      const r = await api('POST', '/api/parent/auth/code', { code });
      localStorage.setItem(TOKEN_KEY, r.token);
      state.authed = true;
      await loadDashboard();
    } catch (e) {
      state.error = e.message;
    } finally {
      state.busy = false; render();
    }
  };
  btn.onclick = submit;
  inp.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
}

function wireMain() {
  const ref = document.getElementById('btn-refresh');
  if (ref) ref.onclick = () => { toast('Yangilanmoqda...'); loadDashboard().then(() => toast('✅ Yangilandi')).catch((e) => toast(e.message)); };
  const th = document.getElementById('btn-theme');
  if (th) th.onclick = toggleTheme;

  document.querySelectorAll('[data-kid]').forEach((b) => {
    b.onclick = () => {
      state.kidIdx = Number(b.dataset.kid);
      render();
      const k = activeKid();
      if (k && !state.focusHistory[k.id]) loadFocusHistory(k.id);
    };
  });
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.onclick = () => {
      state.tab = b.dataset.tab;
      render();
      window.scrollTo(0, 0);
      const k = activeKid();
      if (state.tab === 'focus' && k && !state.focusHistory[k.id]) loadFocusHistory(k.id);
    };
  });

  // Search & Link child
  const bs = document.getElementById('btn-search');
  if (bs) {
    bs.onclick = async () => {
      const q = (document.getElementById('link-q')?.value || '').trim();
      if (q.length < 3) return toast('Kamida 3 ta harf yozing');
      state.searching = true; render();
      try {
        const r = await api('GET', `/api/parent/search?q=${encodeURIComponent(q)}`);
        state.searchResults = r.students || [];
        if (!state.searchResults.length) toast('Bunday ism topilmadi');
      } catch (e) { toast(e.message); }
      finally { state.searching = false; render(); }
    };
  }
  document.querySelectorAll('[data-link]').forEach((b) => {
    b.onclick = async () => {
      try {
        await api('POST', '/api/parent/link', { student_id: b.dataset.link });
        toast('🎉 Farzand ulandi!');
        await loadDashboard();
      } catch (e) { toast(e.message); }
    };
  });

  const k = activeKid();
  if (!k) return;

  const bp = document.getElementById('btn-praise');
  if (bp) {
    bp.onclick = async () => {
      state.busy = true; render();
      try {
        const r = await api('POST', `/api/parent/student/${encodeURIComponent(k.id)}/praise`);
        toast(r.message || '👏 Maqtov yuborildi!');
        await loadDashboard();
      } catch (e) { toast(e.message); }
      finally { state.busy = false; render(); }
    };
  }
  const bq = document.getElementById('btn-quiz');
  if (bq) bq.onclick = () => { state.quizRevealed[k.id] = true; render(); };

  const br = document.getElementById('btn-rcpt');
  if (br) {
    br.onclick = async () => {
      const note = (document.getElementById('rcpt-note')?.value || '').trim();
      if (!note) return toast('To‘lov haqida ma’lumot yozing');
      state.busy = true; render();
      try {
        const r = await api('POST', `/api/parent/student/${encodeURIComponent(k.id)}/receipt`, { note });
        toast(r.message);
        const ta = document.getElementById('rcpt-note'); if (ta) ta.value = '';
      } catch (e) { toast(e.message); }
      finally { state.busy = false; render(); }
    };
  }
  const be = document.getElementById('btn-excuse');
  if (be) {
    be.onclick = async () => {
      const reason = (document.getElementById('excuse-txt')?.value || '').trim();
      if (reason.length < 3) return toast('Sababni qisqacha yozing');
      state.busy = true; render();
      try {
        const r = await api('POST', `/api/parent/student/${encodeURIComponent(k.id)}/excuse`, { reason });
        toast(r.message);
        const ta = document.getElementById('excuse-txt'); if (ta) ta.value = '';
      } catch (e) { toast(e.message); }
      finally { state.busy = false; render(); }
    };
  }
  const bc = document.getElementById('btn-call');
  if (bc) {
    bc.onclick = async () => {
      state.busy = true; render();
      try {
        const r = await api('POST', `/api/parent/student/${encodeURIComponent(k.id)}/call`);
        toast(r.message);
      } catch (e) { toast(e.message); }
      finally { state.busy = false; render(); }
    };
  }
  const bl = document.getElementById('btn-logout');
  if (bl) {
    bl.onclick = () => {
      localStorage.removeItem(TOKEN_KEY);
      state.authed = false; state.data = null;
      render();
    };
  }
}

initAuth();
