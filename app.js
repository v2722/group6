const TIMER_KEY = 'focusflow-timer';
const toDateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => toDateKey(new Date());
const dateOffset = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return toDateKey(d); };

function loadTimer() {
  const saved = JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
  return saved || { remaining: 1500, duration: 1500, running: false, subjectId: null };
}
function saveTimer() { localStorage.setItem(TIMER_KEY, JSON.stringify(state.timer)); }

let state = {
  user: null,
  dailyTarget: 180, dailyPomodoroTarget: 6, dailyCompletedGoalTarget: 2,
  subjects: [], goals: [], sessions: [],
  timer: loadTimer()
};
let page = 'loading';
let authError = '';
let ticker;

async function api(method, url, body) {
  const opts = { method, headers: {} };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.error || 'Request failed'); err.status = res.status; throw err; }
  return data;
}

function applyBootstrap(data) {
  state.user = { name: data.user.name, email: data.user.email };
  state.dailyTarget = data.user.dailyTarget;
  state.dailyPomodoroTarget = data.user.dailyPomodoroTarget;
  state.dailyCompletedGoalTarget = data.user.dailyCompletedGoalTarget;
  state.subjects = data.subjects;
  state.goals = data.goals;
  state.sessions = data.sessions;
  if (!state.subjects.some(s => s.id === state.timer.subjectId)) state.timer.subjectId = state.subjects[0]?.id ?? null;
}
async function loadBootstrapAndRender(message) {
  const data = await api('GET', '/api/bootstrap');
  applyBootstrap(data);
  page = 'dashboard';
  render();
  if (message) toast(message);
}
async function boot() {
  try { await loadBootstrapAndRender(); }
  catch { page = 'landing'; render(); }
}

function updateTimerDisplay() {
  const t = state.timer.remaining;
  const time = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  const percent = Math.round((1 - t / state.timer.duration) * 100);
  const dashArray = 283;
  const dashOffset = dashArray - (dashArray * percent) / 100;
  document.querySelectorAll('.timer-time').forEach(el => { el.textContent = time; });
  const ring = document.querySelector('.ring-progress');
  if (ring) ring.setAttribute('stroke-dashoffset', dashOffset);
  const stateEl = document.querySelector('.timer-state');
  if (stateEl) stateEl.textContent = state.timer.running ? `${percent}% complete` : 'Paused';
}
const subject = id => state.subjects.find(s => s.id === Number(id));
const mins = n => `${Math.floor(n / 60)}h${n % 60 ? ` ${n % 60}m` : ''}`;
const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const studied = (date = today()) => state.sessions.filter(s => s.date === date).reduce((sum, s) => sum + Number(s.duration), 0);
const totalMinutes = () => state.sessions.reduce((sum, s) => sum + Number(s.duration), 0);
function streak() {
  let count = 0, day = new Date();
  while (studied(day.toISOString().slice(0, 10)) > 0) { count++; day.setDate(day.getDate() - 1); }
  return count;
}
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}
function nav() {
  const links = [['dashboard', '⌂', 'Dashboard'], ['subjects', '◫', 'Subjects'], ['goals', '✓', 'Study goals'], ['timer', '◷', 'Pomodoro'], ['history', '≡', 'Study history'], ['insights', '⌁', 'Insights']];
  return `<aside class="sidebar"><div class="brand"><i>F</i>FocusFlow</div><nav class="nav">${links.map(([id, icon, label]) => `<button class="${page === id ? 'active' : ''}" data-page="${id}"><span>${icon}</span>${label}</button>`).join('')}</nav><div class="side-bottom"><button data-modal="settings">⚙ Settings</button><button data-action="logout">⎋ Logout</button><br>Study with intention</div></aside>`;
}
function pageHeader(title, subtitle = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })) {
  return `<header class="top"><div><p class="eyebrow">${subtitle}</p><h1>${title}</h1></div><div class="avatar" title="${escapeHtml(state.user.email)}">${state.user.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</div></header>`;
}
function progress(value, color = 'var(--purple)') { return `<div class="progress"><b style="width:${Math.max(0, Math.min(100, value))}%;background:${color}"></b></div>`; }
function healthColor(health) { return health < 45 ? 'var(--red)' : health < 70 ? 'var(--orange)' : '#4ecb8d'; }
function goalRow(goal, controls = false) {
  const s = subject(goal.subjectId);
  const due = goal.dueDate ? (goal.dueDate === today() ? 'Due today' : `Due ${new Date(goal.dueDate + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`) : 'No due date';
  const status = goal.done ? 'Completed' : (goal.status || 'Pending');
  return `<div class="goal-row ${goal.done ? 'is-done' : ''}"><button class="check ${goal.done ? 'done' : ''}" aria-label="Toggle goal" data-toggle-goal="${goal.id}">${goal.done ? '✓' : ''}</button><div><div class="row-title">${escapeHtml(goal.title)}</div><div class="row-sub">${escapeHtml(s?.name || 'Deleted subject')} · ${due}${goal.estimatedMinutes ? ` · ${goal.estimatedMinutes} min` : ''}${goal.description ? ` · ${escapeHtml(goal.description)}` : ''}</div></div><span class="tag priority-${(goal.priority || 'medium').toLowerCase()} push">${escapeHtml(goal.priority || 'Medium')}</span><span class="tag">${escapeHtml(status)}</span>${controls ? `<button class="icon-btn" title="Edit goal" data-edit-goal="${goal.id}">✎</button><button class="danger" data-delete-goal="${goal.id}">Delete</button>` : ''}</div>`;
}
function timerCard(expanded = false) {
  const t = state.timer.remaining;
  const time = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  const percent = Math.round((1 - t / state.timer.duration) * 100);
  const durationMinutes = Math.ceil(state.timer.duration / 60);
  const dashArray = 283;
  const dashOffset = dashArray - (dashArray * percent) / 100;
  const presets = [
    { sec: 600, label: '10 min' },
    { sec: 1500, label: '25 min' },
    { sec: 3000, label: '50 min' }
  ];
  const compact = !expanded ? `
    <select id="timer-subject" aria-label="Study subject">${state.subjects.map(s => `<option value="${s.id}" ${s.id === state.timer.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select>
    <div class="timer-time">${time}</div>
    <small>${state.timer.running ? `${percent}% complete` : 'Pick a duration, then begin.'}</small>
    <div class="timer-controls">
      <button data-timer="${state.timer.running ? 'pause' : 'start'}">${state.timer.running ? 'Pause' : 'Start'}</button>
      <button class="alt" data-timer="reset">Reset</button>
    </div>` : `
    <div class="timer-subject-row">
      <label>Study subject</label>
      <select id="timer-subject" aria-label="Study subject">${state.subjects.map(s => `<option value="${s.id}" ${s.id === state.timer.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select>
    </div>
    <div class="timer-display">
      <svg viewBox="0 0 100 100" class="timer-ring">
        <circle cx="50" cy="50" r="45" class="ring-bg"/>
        <circle cx="50" cy="50" r="45" class="ring-progress" stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}"/>
      </svg>
      <div class="timer-time-inner">
        <div class="timer-time">${time}</div>
        <div class="timer-state">${state.timer.running ? `${percent}% complete` : state.timer.remaining === state.timer.duration ? 'Ready to focus' : 'Paused'}</div>
      </div>
    </div>
    <div class="timer-presets">${presets.map(p => `<button class="preset-btn ${state.timer.duration === p.sec ? 'active' : ''}" data-preset="${p.sec}">${p.label}</button>`).join('')}</div>
    <div class="timer-controls">
      ${state.timer.running ? `<button class="primary-btn pause-btn" data-timer="pause">Pause</button>` : `<button class="primary-btn start-btn" data-timer="start">Start</button>`}
      <button class="alt-btn" data-timer="reset">Reset</button>
      <button class="complete-btn" data-timer="complete">✓ Done</button>
    </div>
    <p class="timer-help">Completing logs ${durationMinutes} min to today's history.</p>`; return compact; }
function heatmap() {
  let cells = '';
  for (let i = 83; i >= 0; i--) { const date = dateOffset(i), value = studied(date), level = value >= 90 ? 4 : value >= 50 ? 3 : value >= 25 ? 2 : value ? 1 : 0; cells += `<span class="l${level}" title="${date}: ${mins(value)}"></span>`; }
  return cells;
}
function dashboard() {
  const focused = studied(), percent = Math.min(100, Math.round(focused / state.dailyTarget * 100));
  const achieved = [totalMinutes() > 0, streak() >= 5, state.goals.length > 0 && state.goals.every(g => g.done)];
  const recent = [...state.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const greeting = (() => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; })();
  return `${pageHeader(`${greeting}, ${escapeHtml(state.user.name.split(' ')[0])}.`)}
  <section class="grid stats"><div class="card"><div class="stat-label">TODAY’S FOCUS</div><div class="stat-value">${mins(focused)}</div><div class="delta">of ${mins(state.dailyTarget)} daily target</div>${progress(percent)}</div><div class="card"><div class="stat-label">DAILY PROGRESS</div><div class="stat-value">${percent}%</div><div class="delta ${percent < 50 ? 'orange' : ''}">${Math.max(0, state.dailyTarget - focused)} min remaining</div><button class="mini-link" data-modal="settings">Edit target</button></div><div class="card"><div class="stat-label">CURRENT STREAK</div><div class="stat-value">🔥 ${streak()} days</div><div class="delta">Study today to keep it alive</div></div></section>
  <section class="quick-actions"><button data-page="timer"><span>◷</span> Start a focus session</button><button data-modal="session"><span>＋</span> Log study time</button><button data-modal="goal"><span>✓</span> Add a study goal</button></section>
  <section class="grid two-col"><div class="grid"><div class="card"><div class="section-title"><h2>Today’s study goals</h2><button class="link-btn" data-page="goals">View all</button></div>${state.goals.filter(g => !g.done).slice(0, 3).map(g => goalRow(g)).join('') || '<p class="empty">All clear — your goals are complete.</p>'}</div><div class="card"><div class="section-title"><h2>Study activity</h2><span class="row-sub">Last 12 weeks</span></div><div class="heatmap">${heatmap()}</div><div class="legend">Less <i></i><i></i><i></i><i style="background:#278c61"></i> More</div></div><div class="card"><div class="section-title"><h2>Recent sessions</h2><button class="link-btn" data-page="history">View history</button></div>${recent.map(s => sessionRow(s)).join('')}</div></div><div class="grid"><div class="card timer">${timerCard()}</div><div class="card"><div class="section-title"><h2>Subject health</h2><button class="link-btn" data-page="subjects">Manage</button></div><div class="health">${state.subjects.map(s => `<div><div class="health-top"><span>${escapeHtml(s.name)}</span><span>${s.health}%</span></div>${progress(s.health, healthColor(s.health))}</div>`).join('')}</div></div><div class="card"><div class="section-title"><h2>Achievements</h2><span class="row-sub">${achieved.filter(Boolean).length}/3 unlocked</span></div><div class="badges"><div class="badge ${achieved[0] ? '' : 'locked'}"><b>🌱</b><small>First session</small></div><div class="badge ${achieved[1] ? '' : 'locked'}"><b>🔥</b><small>5-day streak</small></div><div class="badge ${achieved[2] ? '' : 'locked'}"><b>🏆</b><small>Goal crusher</small></div></div></div></div></section>`;
}
function subjects() {
  return `${pageHeader('Your subjects', 'Create a balanced study routine')}<div class="page-head"><h2>Organize what you’re learning</h2><button class="primary" data-modal="subject">+ Add subject</button></div><div class="card">${state.subjects.map(s => { const minutes = state.sessions.filter(x => x.subjectId === s.id).reduce((n, x) => n + x.duration, 0); const pending = state.goals.filter(g => g.subjectId === s.id && !g.done).length; return `<div class="subject-row"><div class="subject-dot" style="background:${s.color || healthColor(s.health)}">${escapeHtml(s.icon || '•')}</div><div><div class="row-title">${escapeHtml(s.name)}</div><div class="row-sub">${mins(minutes)} studied · ${pending} pending goals · Health ${s.health}%</div></div><div class="progress push" style="width:180px"><b style="width:${s.health}%;background:${healthColor(s.health)}"></b></div><button class="icon-btn" title="Edit subject" data-edit-subject="${s.id}">✎</button><button class="danger" data-delete-subject="${s.id}">Delete</button></div>`; }).join('') || '<p class="empty">Add a subject to begin planning.</p>'}</div>`;
}
function goals() {
  const active = state.goals.filter(g => !g.done), done = state.goals.filter(g => g.done);
  return `${pageHeader('Study goals', `${active.length} active · ${done.length} completed`)}<div class="page-head"><h2>Small steps, real momentum</h2><button class="primary" data-modal="goal">+ Add goal</button></div><div class="card"><div class="section-title"><h2>In progress</h2><span class="row-sub">${active.length} goals</span></div>${active.map(g => goalRow(g, true)).join('') || '<p class="empty">No active goals. Add something meaningful.</p>'}</div>${done.length ? `<div class="card completed-card"><div class="section-title"><h2>Completed</h2><span class="row-sub">${done.length} goals</span></div>${done.map(g => goalRow(g, true)).join('')}</div>` : ''}`;
}
function timerPage() { return `${pageHeader('Pomodoro timer', 'Protect your attention, one block at a time')}<div class="timer-layout"><div class="card timer-page-card">${timerCard(true)}</div><div class="timer-tips"><div class="tip"><span class="tip-icon">🎯</span><div><strong>Pick one task</strong><p class="tip-text">Choose a single clear goal before you start.</p></div></div><div class="tip"><span class="tip-icon">🔇</span><div><strong>Silence distractions</strong><p class="tip-text">Put your phone away and close extra tabs.</p></div></div><div class="tip"><span class="tip-icon">☕</span><div><strong>Take breaks</strong><p class="tip-text">Step away when the timer ends. Rest resets focus.</p></div></div></div></div>`; }
function sessionRow(s, controls = false) {
  const sub = subject(s.subjectId);
  return `<div class="session-row"><div class="session-icon">◷</div><div><div class="row-title">${escapeHtml(sub?.name || 'Deleted subject')}</div><div class="row-sub">${new Date(s.date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}${s.note ? ` · ${escapeHtml(s.note)}` : ''}</div></div><span class="tag green push">${mins(s.duration)}</span>${controls ? `<button class="danger" data-delete-session="${s.id}">Delete</button>` : ''}</div>`;
}
function historyList(filter = '', date = '') {
  return state.sessions.filter(s => (!filter || s.subjectId === Number(filter)) && (!date || s.date === date)).sort((a, b) => b.date.localeCompare(a.date)).map(s => sessionRow(s, true)).join('') || '<p class="empty">No sessions match these filters.</p>';
}
function history() {
  return `${pageHeader('Study history', `${mins(totalMinutes())} logged in total`)}<div class="page-head"><h2>Every focused minute counts</h2><div class="page-actions"><button class="secondary" data-export>Export CSV</button><button class="primary" data-modal="session">+ Log session</button></div></div><div class="filters"><select class="history-filter" id="history-filter"><option value="">All subjects</option>${state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}</select><input class="history-filter" type="date" id="history-date" aria-label="Filter by date"></div><div class="card" id="history-list">${historyList()}</div>`;
}
function insights() {
  const days = Array.from({ length: 7 }, (_, i) => dateOffset(6 - i));
  const max = Math.max(...days.map(studied), 1);
  const fav = state.subjects.map(s => ({ ...s, minutes: state.sessions.filter(x => x.subjectId === s.id).reduce((sum, x) => sum + x.duration, 0) })).sort((a, b) => b.minutes - a.minutes)[0];
  return `${pageHeader('Your insights', 'A clear view of your study rhythm')}<section class="grid stats"><div class="card"><div class="stat-label">TOTAL FOCUS TIME</div><div class="stat-value">${mins(totalMinutes())}</div><div class="delta">Across ${state.sessions.length} sessions</div></div><div class="card"><div class="stat-label">THIS WEEK</div><div class="stat-value">${mins(days.reduce((sum, d) => sum + studied(d), 0))}</div><div class="delta">Last 7 days</div></div><div class="card"><div class="stat-label">FAVORITE SUBJECT</div><div class="stat-value">${escapeHtml(fav?.name || '—')}</div><div class="delta">${mins(fav?.minutes || 0)} logged</div></div><div class="card"><div class="stat-label">CONSISTENCY</div><div class="stat-value">${days.filter(d => studied(d)).length}/7</div><div class="delta">Days studied this week</div></div></section><section class="grid two-col"><div class="card"><div class="section-title"><h2>Last 7 days</h2><span class="row-sub">Minutes focused</span></div><div class="week-chart">${days.map(d => `<div><span style="height:${Math.max(7, Math.round(studied(d) / max * 150))}px" title="${d}: ${mins(studied(d))}"></span><small>${new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1)}</small></div>`).join('')}</div></div><div class="card"><div class="section-title"><h2>Subject balance</h2><span class="row-sub">All time</span></div><div class="health">${state.subjects.map(s => { const n = state.sessions.filter(x => x.subjectId === s.id).reduce((sum, x) => sum + x.duration, 0); return `<div><div class="health-top"><span>${escapeHtml(s.name)}</span><span>${mins(n)}</span></div>${progress(totalMinutes() ? n / totalMinutes() * 100 : 0, healthColor(s.health))}</div>`; }).join('')}</div></div></section>`;
}
function loadingPage() { return `<div class="auth-shell"><div class="card auth-card"><div class="brand"><i>F</i>FocusFlow</div><p class="auth-tagline">Loading…</p></div></div>`; }
function landingPage() {
  return `<div class="auth-shell"><div class="card auth-card">
    <div class="brand"><i>F</i>FocusFlow</div>
    <p class="auth-tagline">Stay consistent. Study smarter.</p>
    <div class="landing-actions"><button class="secondary" data-page="login">Login</button><button class="primary" data-page="register">Register</button></div>
  </div></div>`;
}
function authPage(mode) {
  const isLogin = mode === 'login';
  return `<div class="auth-shell"><div class="card auth-card">
    <div class="brand"><i>F</i>FocusFlow</div>
    <h2>${isLogin ? 'Welcome back' : 'Create your account'}</h2>
    ${authError ? `<p class="form-error">${escapeHtml(authError)}</p>` : ''}
    <form id="auth-form" class="form-grid">
      ${isLogin ? '' : `<label class="field full">Name<input name="name" required maxlength="100" placeholder="Alex Morgan" autofocus></label>`}
      <label class="field full">Email<input name="email" type="email" required placeholder="you@example.com"${isLogin ? ' autofocus' : ''}></label>
      <label class="field full">Password<input name="password" type="password" required minlength="6" placeholder="At least 6 characters"></label>
      <div class="modal-actions field full" style="justify-content:center"><button class="primary" type="submit">${isLogin ? 'Login' : 'Create account'}</button></div>
    </form>
    <p class="auth-switch">${isLogin ? 'New to FocusFlow?' : 'Already have an account?'} <button data-page="${isLogin ? 'register' : 'login'}">${isLogin ? 'Register' : 'Login'}</button></p>
    <p class="auth-switch"><button data-page="landing">← Back</button></p>
  </div></div>`;
}
function render() {
  const el = document.querySelector('#app');
  if (page === 'loading') el.innerHTML = loadingPage();
  else if (page === 'landing') el.innerHTML = landingPage();
  else if (page === 'login' || page === 'register') el.innerHTML = authPage(page);
  else el.innerHTML = `<div class="shell">${nav()}<main class="main">${({ dashboard, subjects, goals, timer: timerPage, history, insights }[page])()}</main></div>`;
  bind();
}
function closeModal() { document.querySelector('.modal')?.remove(); }
function modal(type, id) {
  const current = id ? (type === 'subject' ? subject(id) : state.goals.find(g => g.id === Number(id))) : null;
  const body = type === 'subject' ? `<div class="modal-head"><h2>${current ? 'Edit subject' : 'Add subject'}</h2><button class="close" data-close>×</button></div><form id="subject-form" class="form-grid"><label class="field full">Subject name<input name="name" maxlength="40" required value="${escapeHtml(current?.name || '')}" placeholder="e.g. Biology" autofocus></label><label class="field">Icon<input name="icon" maxlength="2" value="${escapeHtml(current?.icon || '📚')}"></label><label class="field">Color<input name="color" type="color" value="${current?.color || '#6651db'}"></label><label class="field full">Health score <span class="field-help">Set this based on how current the subject feels.</span><input name="health" type="number" min="0" max="100" required value="${current?.health ?? 50}"></label><div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">${current ? 'Save changes' : 'Add subject'}</button></div></form>` : type === 'goal' ? `<div class="modal-head"><h2>${current ? 'Edit study goal' : 'Add study goal'}</h2><button class="close" data-close>×</button></div><form id="goal-form" class="form-grid"><label class="field full">Goal title<input name="title" maxlength="80" required value="${escapeHtml(current?.title || '')}" placeholder="What will you accomplish?" autofocus></label><label class="field">Subject<select name="subjectId" required>${state.subjects.map(s => `<option value="${s.id}" ${s.id === current?.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select></label><label class="field">Due date<input name="dueDate" type="date" value="${current?.dueDate || today()}"></label><label class="field">Priority<select name="priority"><option ${current?.priority === 'High' ? 'selected' : ''}>High</option><option ${!current || current?.priority === 'Medium' ? 'selected' : ''}>Medium</option><option ${current?.priority === 'Low' ? 'selected' : ''}>Low</option></select></label><label class="field">Estimated time (min)<input name="estimatedMinutes" type="number" min="1" max="1440" value="${current?.estimatedMinutes || 25}"></label><label class="field full">Status<select name="status"><option ${current?.status === 'Pending' ? 'selected' : ''}>Pending</option><option ${current?.status === 'In progress' ? 'selected' : ''}>In progress</option><option ${current?.done ? 'selected' : ''}>Completed</option></select></label><label class="field full">Description (optional)<input name="description" maxlength="120" value="${escapeHtml(current?.description || '')}" placeholder="A helpful detail"></label><div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">${current ? 'Save changes' : 'Add goal'}</button></div></form>` : type === 'session' ? `<div class="modal-head"><h2>Log study time</h2><button class="close" data-close>×</button></div><form id="session-form" class="form-grid"><label class="field">Subject<select name="subjectId" required>${state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}</select></label><label class="field">Minutes<input name="duration" type="number" min="1" max="1440" value="25" required></label><label class="field">Date<input name="date" type="date" value="${today()}" required></label><label class="field">Note (optional)<input name="note" maxlength="80" placeholder="e.g. Chapter 2 review"></label><div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">Log session</button></div></form>` : `<div class="modal-head"><h2>Settings</h2><button class="close" data-close>×</button></div><form id="settings-form" class="form-grid"><label class="field full">Your name<input name="name" maxlength="40" required value="${escapeHtml(state.user.name)}"></label><label class="field">Daily focus target (minutes)<input name="target" type="number" min="15" max="960" required value="${state.dailyTarget}"></label><label class="field">Daily Pomodoros<input name="pomodoros" type="number" min="1" max="30" required value="${state.dailyPomodoroTarget || 6}"></label><label class="field full">Daily completed goals<input name="goals" type="number" min="1" max="30" required value="${state.dailyCompletedGoalTarget || 2}"></label><p class="form-note field full">Your data is stored in FocusFlow's database under your account.</p><div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">Save settings</button></div></form>`;
  document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="modal-box">${body}</div></div>`);
  document.querySelectorAll('[data-close]').forEach(el => el.onclick = closeModal);
  document.querySelector('#subject-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const data = { name: f.get('name').trim(), icon: f.get('icon').trim() || '📚', color: f.get('color'), health: Number(f.get('health')) };
    try {
      const saved = current ? await api('PUT', `/api/subjects/${current.id}`, data) : await api('POST', '/api/subjects', data);
      if (current) Object.assign(current, saved); else state.subjects.push(saved);
      closeModal(); render(); toast(current ? 'Subject updated' : 'Subject added');
    } catch (err) { toast(err.message); }
  });
  document.querySelector('#goal-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const data = { subjectId: Number(f.get('subjectId')), title: f.get('title').trim(), dueDate: f.get('dueDate'), priority: f.get('priority'), estimatedMinutes: Number(f.get('estimatedMinutes')), status: f.get('status'), description: f.get('description').trim(), done: f.get('status') === 'Completed' };
    try {
      const saved = current ? await api('PUT', `/api/goals/${current.id}`, data) : await api('POST', '/api/goals', data);
      if (current) Object.assign(current, saved); else state.goals.push(saved);
      closeModal(); render(); toast(current ? 'Goal updated' : 'Goal added');
    } catch (err) { toast(err.message); }
  });
  document.querySelector('#session-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      await logSession({ subjectId: Number(f.get('subjectId')), duration: Number(f.get('duration')), date: f.get('date'), note: f.get('note').trim() });
      closeModal(); render(); toast('Study session logged');
    } catch (err) { toast(err.message); }
  });
  document.querySelector('#settings-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const saved = await api('PUT', '/api/settings', { name: f.get('name').trim(), dailyTarget: Number(f.get('target')), dailyPomodoroTarget: Number(f.get('pomodoros')), dailyCompletedGoalTarget: Number(f.get('goals')) });
      state.user.name = saved.name; state.dailyTarget = saved.dailyTarget; state.dailyPomodoroTarget = saved.dailyPomodoroTarget; state.dailyCompletedGoalTarget = saved.dailyCompletedGoalTarget;
      closeModal(); render(); toast('Settings saved');
    } catch (err) { toast(err.message); }
  });
}
async function logSession(data) {
  const { session, subject: updatedSubject } = await api('POST', '/api/sessions', data);
  state.sessions.push(session);
  const s = subject(updatedSubject.id);
  if (s) Object.assign(s, updatedSubject);
}
async function finishTimer() {
  const completedDuration = Math.ceil(state.timer.duration / 60);
  try {
    await logSession({ subjectId: Number(state.timer.subjectId), duration: completedDuration, date: today(), note: 'Pomodoro' });
    state.timer = { ...state.timer, remaining: state.timer.duration, running: false };
    saveTimer();
    clearInterval(ticker);
    render();
    toast(`${completedDuration}-minute focus session logged — great job!`);
  } catch (err) {
    state.timer.running = false;
    clearInterval(ticker);
    saveTimer();
    render();
    toast(err.message);
  }
}
function exportCsv() { const header = 'Date,Subject,Minutes,Note'; const rows = state.sessions.sort((a, b) => b.date.localeCompare(a.date)).map(s => [s.date, subject(s.subjectId)?.name || 'Deleted subject', s.duration, s.note || ''].map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })); a.download = 'focusflow-study-history.csv'; a.click(); URL.revokeObjectURL(a.href); toast('Study history exported'); }
function bind() {
  document.querySelectorAll('[data-page]').forEach(el => el.onclick = () => { page = el.dataset.page; authError = ''; render(); });
  document.querySelectorAll('[data-modal]').forEach(el => el.onclick = () => modal(el.dataset.modal));
  document.querySelectorAll('[data-edit-subject]').forEach(el => el.onclick = () => modal('subject', el.dataset.editSubject));
  document.querySelectorAll('[data-edit-goal]').forEach(el => el.onclick = () => modal('goal', el.dataset.editGoal));
  document.querySelector('#auth-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      if (page === 'login') await api('POST', '/api/auth/login', { email: f.get('email'), password: f.get('password') });
      else await api('POST', '/api/auth/register', { name: f.get('name'), email: f.get('email'), password: f.get('password') });
      authError = '';
      await loadBootstrapAndRender('Welcome to FocusFlow!');
    } catch (err) { authError = err.message; render(); }
  });
  document.querySelector('[data-action="logout"]')?.addEventListener('click', async () => {
    await api('POST', '/api/auth/logout').catch(() => {});
    state = { user: null, dailyTarget: 180, dailyPomodoroTarget: 6, dailyCompletedGoalTarget: 2, subjects: [], goals: [], sessions: [], timer: loadTimer() };
    page = 'landing';
    render();
  });
  document.querySelectorAll('[data-toggle-goal]').forEach(el => el.onclick = async () => {
    const goal = state.goals.find(g => g.id === Number(el.dataset.toggleGoal));
    try {
      const saved = await api('PATCH', `/api/goals/${goal.id}/toggle`);
      Object.assign(goal, saved);
      render(); toast(goal.done ? 'Goal completed — nice work!' : 'Goal reopened');
    } catch (err) { toast(err.message); }
  });
  document.querySelectorAll('[data-delete-goal]').forEach(el => el.onclick = async () => {
    const id = Number(el.dataset.deleteGoal);
    try {
      await api('DELETE', `/api/goals/${id}`);
      state.goals = state.goals.filter(g => g.id !== id);
      render(); toast('Goal deleted');
    } catch (err) { toast(err.message); }
  });
  document.querySelectorAll('[data-delete-session]').forEach(el => el.onclick = async () => {
    const id = Number(el.dataset.deleteSession);
    try {
      await api('DELETE', `/api/sessions/${id}`);
      state.sessions = state.sessions.filter(s => s.id !== id);
      render(); toast('Session deleted');
    } catch (err) { toast(err.message); }
  });
  document.querySelectorAll('[data-delete-subject]').forEach(el => el.onclick = async () => {
    const id = Number(el.dataset.deleteSubject);
    if (state.subjects.length === 1) return toast('Keep at least one subject.');
    try {
      await api('DELETE', `/api/subjects/${id}`);
      state.subjects = state.subjects.filter(s => s.id !== id);
      state.goals = state.goals.filter(g => g.subjectId !== id);
      state.sessions = state.sessions.filter(s => s.subjectId !== id);
      render(); toast('Subject and its related data removed');
    } catch (err) { toast(err.message); }
  });
  document.querySelector('#history-filter')?.addEventListener('change', updateHistory); document.querySelector('#history-date')?.addEventListener('change', updateHistory);
  document.querySelector('[data-export]')?.addEventListener('click', exportCsv);
  document.querySelector('#timer-subject')?.addEventListener('change', e => { state.timer.subjectId = Number(e.target.value); saveTimer(); });
  document.querySelectorAll('[data-preset]').forEach(el => el.onclick = () => { const seconds = Number(el.dataset.preset); state.timer = { ...state.timer, duration: seconds, remaining: seconds, running: false }; clearInterval(ticker); saveTimer(); render(); });
  document.querySelectorAll('[data-timer]').forEach(el => el.onclick = () => { const action = el.dataset.timer; if (action === 'start') { state.timer.running = true; clearInterval(ticker); ticker = setInterval(() => { state.timer.remaining--; if (state.timer.remaining <= 0) finishTimer(); else { saveTimer(); updateTimerDisplay(); } }, 1000); } if (action === 'pause') { state.timer.running = false; clearInterval(ticker); saveTimer(); render(); } if (action === 'reset') { state.timer = { ...state.timer, remaining: state.timer.duration, running: false }; clearInterval(ticker); saveTimer(); render(); } if (action === 'complete') finishTimer(); });
}
function updateHistory() { document.querySelector('#history-list').innerHTML = historyList(document.querySelector('#history-filter').value, document.querySelector('#history-date').value); bind(); }
render();
boot();
