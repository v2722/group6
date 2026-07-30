const KEY = 'focusflow-v2';
const today = () => new Date().toISOString().slice(0, 10);
const dateOffset = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return d.toISOString().slice(0, 10); };
const uid = () => Date.now() + Math.floor(Math.random() * 1000);

const seed = {
  user: { name: 'Alex Morgan', email: 'alex@focusflow.demo' },
  theme: 'light',
  dailyTarget: 180,
  dailyPomodoroTarget: 6,
  dailyCompletedGoalTarget: 2,
  pomodoroCycleCount: 0,
  subjects: [
    { id: 1, name: 'Mathematics', icon: '∑', color: '#3b82f6', health: 92, lastStudied: today() },
    { id: 2, name: 'Physics', icon: '⚛', color: '#f59e0b', health: 68, lastStudied: dateOffset(2) },
    { id: 3, name: 'Chemistry', icon: '⚗', color: '#ef4444', health: 38, lastStudied: dateOffset(5) }
  ],
  goals: [
    { id: 1, subjectId: 1, title: 'Complete calculus problem set', description: 'Practice integration techniques', dueDate: today(), priority: 'High', estimatedMinutes: 50, status: 'In progress', done: false },
    { id: 2, subjectId: 2, title: 'Review Newton’s laws', description: 'Read chapters 3–4', dueDate: today(), priority: 'Medium', estimatedMinutes: 25, status: 'Pending', done: false },
    { id: 3, subjectId: 3, title: 'Revise organic reactions', description: 'Make reaction notes', dueDate: dateOffset(-1), priority: 'Low', estimatedMinutes: 30, status: 'Completed', done: true }
  ],
  sessions: [
    { id: 1, subjectId: 1, duration: 50, date: today(), note: 'Calculus practice', timestamp: Date.now() - 3600000 },
    { id: 2, subjectId: 2, duration: 25, date: today(), note: 'Pomodoro focus', timestamp: Date.now() - 7200000 },
    { id: 3, subjectId: 1, duration: 45, date: dateOffset(1), note: 'Revision', timestamp: Date.now() - 90000000 },
    { id: 4, subjectId: 3, duration: 25, date: dateOffset(2), note: 'Pomodoro focus', timestamp: Date.now() - 180000000 },
    { id: 5, subjectId: 2, duration: 70, date: dateOffset(4), note: 'Lecture notes', timestamp: Date.now() - 350000000 }
  ],
  timer: {
    mode: 'work', // 'work', 'shortBreak', 'longBreak'
    remaining: 1500,
    duration: 1500,
    running: false,
    subjectId: 1,
    targetGoalId: null,
    ambient: 'off'
  },
  unlockedBadges: [1]
};

let state = JSON.parse(localStorage.getItem(KEY) || 'null') || structuredClone(seed);
state.theme ??= 'light';
state.dailyPomodoroTarget ??= 6;
state.dailyCompletedGoalTarget ??= 2;
state.pomodoroCycleCount ??= 0;
state.unlockedBadges ??= [1];
state.timer.mode ??= 'work';
state.timer.ambient ??= 'off';

state.subjects = state.subjects.map((s, index) => ({
  icon: ['∑', '⚛', '⚗'][index] || '📚',
  color: ['#3b82f6', '#f59e0b', '#ef4444'][index] || '#3b82f6',
  lastStudied: today(),
  ...s
}));

state.goals = state.goals.map(g => ({
  priority: 'Medium',
  estimatedMinutes: 25,
  status: g.done ? 'Completed' : 'Pending',
  ...g
}));

let page = 'dashboard';
let ticker;
let focusMode = false;
let heatmapSubjectFilter = 'all';
let audioCtx = null;
let ambientSource = null;
let ambientGain = null;

const save = () => {
  localStorage.setItem(KEY, JSON.stringify(state));
  document.documentElement.setAttribute('data-theme', state.theme || 'light');
};

save();

/* ===== WEB AUDIO API SYNTHESIS ===== */
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playChime() {
  try {
    initAudio();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.6); // C6
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
  } catch (e) {}
}

function setAmbientSound(type) {
  state.timer.ambient = type;
  save();
  if (ambientSource) {
    try { ambientSource.stop(); } catch (e) {}
    ambientSource = null;
  }
  if (type === 'off') return;

  try {
    initAudio();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'rain') {
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
      } else if (type === 'waves') {
        output[i] = Math.sin(i / 1000) * 0.3 + (white * 0.1);
      } else { // 'cafe' or 'forest'
        output[i] = white * 0.15;
      }
    }

    ambientSource = audioCtx.createBufferSource();
    ambientSource.buffer = noiseBuffer;
    ambientSource.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = type === 'rain' ? 'lowpass' : type === 'waves' ? 'bandpass' : 'lowpass';
    filter.frequency.value = type === 'rain' ? 800 : type === 'waves' ? 400 : 1200;

    ambientGain = audioCtx.createGain();
    ambientGain.gain.value = 0.15;

    ambientSource.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(audioCtx.destination);

    ambientSource.start();
  } catch (e) {}
}

/* ===== CANVAS CONFETTI ENGINE ===== */
function triggerConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 70 }, () => ({
    x: canvas.width / 2,
    y: canvas.height / 2,
    vx: (Math.random() - 0.5) * 16,
    vy: (Math.random() - 0.7) * 16,
    size: Math.random() * 8 + 4,
    color: ['#3b82f6', '#60a5fa', '#f59e0b', '#ef4444', '#10b981', '#a855f7'][Math.floor(Math.random() * 6)],
    rotation: Math.random() * 360,
    vr: (Math.random() - 0.5) * 10,
    opacity: 1
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.4;
      p.opacity -= 0.015;
      p.rotation += p.vr;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });

    frame++;
    if (frame < 80) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(draw);
}

/* ===== SUBJECT HEALTH DECAY ENGINE ===== */
function calculateSubjectHealth(sub) {
  if (!sub.lastStudied) return sub.health ?? 50;
  const lastDate = new Date(sub.lastStudied);
  const now = new Date();
  const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return sub.health;
  // Decay 6 points per unstudied day after day 1
  const decayed = Math.max(10, sub.health - (diffDays - 1) * 6);
  return decayed;
}

function getSubjectHealthCategory(score) {
  if (score >= 70) return { label: 'Healthy', class: 'healthy' };
  if (score >= 40) return { label: 'Attention Needed', class: 'warning' };
  return { label: 'Neglected', class: 'neglected' };
}

/* ===== ACHIEVEMENTS SYSTEM ===== */
const ALL_BADGES = [
  { id: 1, icon: '🌱', title: 'First Step', desc: 'Log your 1st focus session', check: () => state.sessions.length >= 1 },
  { id: 2, icon: '⚡', title: 'Streak Starter', desc: 'Maintain a 3-day study streak', check: () => streak() >= 3 },
  { id: 3, icon: '🔥', title: 'Streak Master', desc: 'Maintain a 7-day study streak', check: () => streak() >= 7 },
  { id: 4, icon: '🏆', title: 'Goal Crusher', desc: 'Complete at least 5 study goals', check: () => state.goals.filter(g => g.done).length >= 5 },
  { id: 5, icon: '⏱️', title: 'Marathoner', desc: 'Log 10+ total focus hours', check: () => totalMinutes() >= 600 },
  { id: 6, icon: '🦉', title: 'Night Owl', desc: 'Study during late evening (after 9 PM)', check: () => state.sessions.some(s => s.timestamp && new Date(s.timestamp).getHours() >= 21) },
  { id: 7, icon: '📚', title: 'Subject Scholar', desc: 'Log sessions across all subjects', check: () => state.subjects.length > 0 && state.subjects.every(s => state.sessions.some(x => x.subjectId === s.id)) }
];

function checkAchievements() {
  ALL_BADGES.forEach(b => {
    if (!state.unlockedBadges.includes(b.id) && b.check()) {
      state.unlockedBadges.push(b.id);
      save();
      triggerConfetti();
      toast(`🏆 Achievement Unlocked: ${b.title}!`);
    }
  });
}

/* ===== GENERAL HELPERS ===== */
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
const studied = (date = today(), subjectId = null) => state.sessions.filter(s => s.date === date && (!subjectId || s.subjectId === Number(subjectId))).reduce((sum, s) => sum + Number(s.duration), 0);
const totalMinutes = () => state.sessions.reduce((sum, s) => sum + Number(s.duration), 0);

function streak() {
  let count = 0, day = new Date();
  while (studied(day.toISOString().slice(0, 10)) > 0) { count++; day.setDate(day.getDate() - 1); }
  return count;
}

function toast(message) {
  const el = document.querySelector('#toast');
  if (!el) return;
  el.textContent = message; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  save();
  render();
}

/* ===== RENDERING COMPONENTS ===== */
function nav() {
  const links = [
    ['dashboard', '⌂', 'Dashboard'],
    ['subjects', '◫', 'Subjects'],
    ['goals', '✓', 'Study goals'],
    ['timer', '◷', 'Pomodoro'],
    ['history', '≡', 'Study history'],
    ['insights', '⌁', 'Insights']
  ];
  return `<aside class="sidebar">
    <div class="brand"><i>F</i>FocusFlow</div>
    <nav class="nav">
      ${links.map(([id, icon, label]) => `<button class="${page === id ? 'active' : ''}" data-page="${id}"><span>${icon}</span>${label}</button>`).join('')}
    </nav>
    <div class="side-bottom">
      <button data-action="toggle-theme"><sup>${state.theme === 'dark' ? '☀️' : '🌙'}</sup> ${state.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</button>
      <button data-modal="settings">⚙ Settings</button>
      <div class="sidebar-footer-text">Study with intention</div>
    </div>
  </aside>`;
}

function pageHeader(title, subtitle = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })) {
  return `<header class="top">
    <div>
      <p class="eyebrow">${subtitle}</p>
      <h1>${title}</h1>
    </div>
    <div class="top-right">
      <button class="theme-toggle-btn" data-action="toggle-theme" title="Toggle Light/Dark Theme">${state.theme === 'dark' ? '☀️' : '🌙'}</button>
      <div class="avatar" title="${escapeHtml(state.user.email)}">${state.user.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</div>
    </div>
  </header>`;
}

function progress(value, color = 'var(--purple)') {
  return `<div class="progress"><b style="width:${Math.max(0, Math.min(100, value))}%;background:${color}"></b></div>`;
}

function healthColor(health) {
  return health < 40 ? 'var(--red)' : health < 70 ? 'var(--orange-dark)' : 'var(--mint-dark)';
}

function goalRow(goal, controls = false) {
  const s = subject(goal.subjectId);
  const due = goal.dueDate ? (goal.dueDate === today() ? 'Due today' : `Due ${new Date(goal.dueDate + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`) : 'No due date';
  const status = goal.done ? 'Completed' : (goal.status || 'Pending');

  return `<div class="goal-row ${goal.done ? 'is-done' : ''}">
    <button class="check ${goal.done ? 'done' : ''}" aria-label="Toggle goal" data-toggle-goal="${goal.id}">${goal.done ? '✓' : ''}</button>
    <div style="flex:1">
      <div class="row-title">${escapeHtml(goal.title)}</div>
      <div class="row-sub">${escapeHtml(s?.name || 'Subject')} · ${due}${goal.estimatedMinutes ? ` · ${goal.estimatedMinutes}m est` : ''}${goal.description ? ` · ${escapeHtml(goal.description)}` : ''}</div>
    </div>
    <span class="tag priority-${(goal.priority || 'medium').toLowerCase()}">${escapeHtml(goal.priority || 'Medium')}</span>
    <span class="tag">${escapeHtml(status)}</span>
    ${!goal.done ? `<button class="focus-goal-btn" data-focus-goal="${goal.id}" title="Focus on this goal with Pomodoro">🎯 Focus</button>` : ''}
    ${controls ? `<button class="icon-btn" title="Edit goal" data-edit-goal="${goal.id}">✎</button><button class="danger" data-delete-goal="${goal.id}">Delete</button>` : ''}
  </div>`;
}

function timerCard(expanded = false) {
  const t = state.timer.remaining;
  const time = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  const percent = Math.round((1 - t / state.timer.duration) * 100);
  const durationMinutes = Math.ceil(state.timer.duration / 60);
  const dashArray = 283;
  const dashOffset = dashArray - (dashArray * percent) / 100;

  const presets = state.timer.mode === 'work'
    ? [{ sec: 600, label: '10 min' }, { sec: 1500, label: '25 min' }, { sec: 3000, label: '50 min' }]
    : state.timer.mode === 'shortBreak'
    ? [{ sec: 300, label: '5 min' }, { sec: 600, label: '10 min' }]
    : [{ sec: 900, label: '15 min' }, { sec: 1800, label: '30 min' }];

  const activeGoal = state.timer.targetGoalId ? state.goals.find(g => g.id === state.timer.targetGoalId) : null;

  if (!expanded) {
    return `<div class="timer-card-compact">
      <div class="section-title">
        <h2>Pomodoro timer</h2>
        <button class="link-btn" data-page="timer">Expand</button>
      </div>
      <div style="margin-bottom:12px">
        <select id="timer-subject" aria-label="Study subject">${state.subjects.map(s => `<option value="${s.id}" ${s.id === state.timer.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select>
      </div>
      <div class="timer-time" style="text-align:center;font-size:36px;margin:12px 0;">${time}</div>
      <div class="timer-controls">
        <button class="primary-btn" data-timer="${state.timer.running ? 'pause' : 'start'}">${state.timer.running ? 'Pause' : 'Start'}</button>
        <button class="alt-btn" data-timer="reset">Reset</button>
        <button class="complete-btn" data-timer="complete">✓ Log</button>
      </div>
    </div>`;
  }

  return `<div class="timer-card-full">
    <div class="timer-mode-tabs">
      <button class="${state.timer.mode === 'work' ? 'active' : ''}" data-timer-mode="work">🧠 Focus (Work)</button>
      <button class="${state.timer.mode === 'shortBreak' ? 'active' : ''}" data-timer-mode="shortBreak">☕ Short Break</button>
      <button class="${state.timer.mode === 'longBreak' ? 'active' : ''}" data-timer-mode="longBreak">🌴 Long Break</button>
    </div>

    <div class="field" style="margin-bottom:16px">
      <label>Target Subject</label>
      <select id="timer-subject" aria-label="Study subject">${state.subjects.map(s => `<option value="${s.id}" ${s.id === state.timer.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select>
    </div>

    ${activeGoal ? `<div class="target-goal-badge" style="background:var(--purple-bg);border:1px solid var(--purple-light);padding:8px 12px;border-radius:var(--radius-md);margin-bottom:16px;font-size:13px;display:flex;justify-content:space-between;align-items:center;"><span>🎯 Goal: <strong>${escapeHtml(activeGoal.title)}</strong></span><button class="link-btn" data-action="clear-target-goal">✕ Clear</button></div>` : ''}

    <div class="timer-display">
      <svg viewBox="0 0 100 100" class="timer-ring">
        <circle cx="50" cy="50" r="45" class="ring-bg"/>
        <circle cx="50" cy="50" r="45" class="ring-progress" stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}"/>
      </svg>
      <div class="timer-time-inner">
        <div class="timer-time">${time}</div>
        <div class="timer-state">${state.timer.running ? `${percent}% complete` : state.timer.remaining === state.timer.duration ? 'Ready' : 'Paused'}</div>
      </div>
    </div>

    <div class="timer-presets">${presets.map(p => `<button class="preset-btn ${state.timer.duration === p.sec ? 'active' : ''}" data-preset="${p.sec}">${p.label}</button>`).join('')}</div>

    <div class="timer-controls">
      ${state.timer.running ? `<button class="primary-btn" data-timer="pause">Pause</button>` : `<button class="primary-btn" data-timer="start">Start Focus</button>`}
      <button class="alt-btn" data-timer="reset">Reset</button>
      <button class="complete-btn" data-timer="complete">✓ Complete & Log</button>
    </div>

    <div class="focus-mode-launch">
      <button class="fullscreen-focus-btn" data-action="enter-focus-mode">✨ Distraction-Free Focus Mode</button>
    </div>

    <p class="timer-help">Session automatically logs ${durationMinutes} minutes to your history upon completion.</p>
  </div>`;
}

function heatmap() {
  const filteredSessions = state.sessions.filter(s => heatmapSubjectFilter === 'all' || s.subjectId === Number(heatmapSubjectFilter));
  let cells = '';
  for (let i = 83; i >= 0; i--) {
    const date = dateOffset(i);
    const daySessions = filteredSessions.filter(s => s.date === date);
    const value = daySessions.reduce((sum, s) => sum + Number(s.duration), 0);
    const level = value >= 90 ? 4 : value >= 50 ? 3 : value >= 25 ? 2 : value ? 1 : 0;
    cells += `<span class="l${level}" title="${date}: ${mins(value)} across ${daySessions.length} session(s)"></span>`;
  }
  return `<div class="heatmap-container">
    <div class="heatmap-filters">
      <button class="heatmap-filter-btn ${heatmapSubjectFilter === 'all' ? 'active' : ''}" data-heatmap-filter="all">All Subjects</button>
      ${state.subjects.map(s => `<button class="heatmap-filter-btn ${heatmapSubjectFilter === String(s.id) ? 'active' : ''}" data-heatmap-filter="${s.id}">${escapeHtml(s.name)}</button>`).join('')}
    </div>
    <div class="heatmap">${cells}</div>
  </div>`;
}

function dashboard() {
  const focused = studied();
  const percent = Math.min(100, Math.round(focused / state.dailyTarget * 100));
  const recent = [...state.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const greeting = (() => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; })();

  checkAchievements();

  return `${pageHeader(`${greeting}, ${escapeHtml(state.user.name.split(' ')[0])}.`)}

  <section class="grid stats">
    <div class="card">
      <div class="stat-label">TODAY’S FOCUS</div>
      <div class="stat-value">${mins(focused)}</div>
      <div class="delta">Target: ${mins(state.dailyTarget)} (${percent}%)</div>
      ${progress(percent)}
    </div>
    <div class="card">
      <div class="stat-label">DAILY GOAL PROGRESS</div>
      <div class="stat-value">${percent}%</div>
      <div class="delta ${percent < 50 ? 'orange' : 'green'}">${Math.max(0, state.dailyTarget - focused)} min remaining</div>
      <button class="mini-link" data-modal="settings">Adjust daily target</button>
    </div>
    <div class="card">
      <div class="stat-label">CURRENT STREAK</div>
      <div class="stat-value">🔥 ${streak()} days</div>
      <div class="delta">Consistent effort builds mastery</div>
    </div>
  </section>

  <section class="quick-actions">
    <button data-page="timer"><span>◷</span> Pomodoro Timer</button>
    <button data-modal="session"><span>＋</span> Log Study Time</button>
    <button data-modal="goal"><span>✓</span> Add Goal</button>
  </section>

  <section class="grid two-col">
    <div class="grid">
      <div class="card">
        <div class="section-title">
          <h2>Today’s Study Goals</h2>
          <button class="link-btn" data-page="goals">View all</button>
        </div>
        ${state.goals.filter(g => !g.done).slice(0, 3).map(g => goalRow(g)).join('') || '<p class="empty">All clear — no pending goals for today.</p>'}
      </div>

      <div class="card">
        <div class="section-title">
          <h2>Study Activity Heatmap</h2>
          <span class="row-sub">Last 12 weeks</span>
        </div>
        ${heatmap()}
        <div class="legend">Less <i></i><i></i><i></i><i></i><i></i> More</div>
      </div>

      <div class="card">
        <div class="section-title">
          <h2>Recent Sessions</h2>
          <button class="link-btn" data-page="history">View history</button>
        </div>
        ${recent.map(s => sessionRow(s)).join('') || '<p class="empty">No study sessions logged yet.</p>'}
      </div>
    </div>

    <div class="grid">
      <div class="card timer">${timerCard()}</div>

      <div class="card">
        <div class="section-title">
          <h2>Subject Health</h2>
          <button class="link-btn" data-page="subjects">Manage</button>
        </div>
        <div class="health">
          ${state.subjects.map(s => {
            const currentHealth = calculateSubjectHealth(s);
            const cat = getSubjectHealthCategory(currentHealth);
            return `<div>
              <div class="health-top">
                <span>${escapeHtml(s.name)}</span>
                <div>
                  <span class="subject-health-badge ${cat.class}">${cat.label}</span>
                  <span style="margin-left:6px;font-size:12px;">${currentHealth}%</span>
                </div>
              </div>
              ${progress(currentHealth, healthColor(currentHealth))}
              ${currentHealth < 50 ? `<div style="margin-top:6px;text-align:right"><button class="quick-revive-btn" data-revive-subject="${s.id}">⚡ Quick Revive (Focus Now)</button></div>` : ''}
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="section-title">
          <h2>Achievements</h2>
          <span class="row-sub">${state.unlockedBadges.length}/${ALL_BADGES.length} unlocked</span>
        </div>
        <div class="badges">
          ${ALL_BADGES.map(b => {
            const unlocked = state.unlockedBadges.includes(b.id);
            return `<div class="badge ${unlocked ? '' : 'locked'}" title="${escapeHtml(b.desc)}">
              <b>${b.icon}</b>
              <small>${escapeHtml(b.title)}</small>
              <span class="badge-desc">${escapeHtml(b.desc)}</span>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

function subjects() {
  return `${pageHeader('Your Subjects', 'Organize and balance your learning')}
  <div class="section-title">
    <h2>Subject Management</h2>
    <button class="primary" data-modal="subject">+ Add Subject</button>
  </div>
  <div class="card">
    ${state.subjects.map(s => {
      const minutes = state.sessions.filter(x => x.subjectId === s.id).reduce((n, x) => n + x.duration, 0);
      const pending = state.goals.filter(g => g.subjectId === s.id && !g.done).length;
      const currentHealth = calculateSubjectHealth(s);
      const cat = getSubjectHealthCategory(currentHealth);
      return `<div class="subject-row">
        <div class="subject-dot" style="background:${s.color || healthColor(currentHealth)}">${escapeHtml(s.icon || '📚')}</div>
        <div style="flex:1">
          <div class="row-title">${escapeHtml(s.name)}</div>
          <div class="row-sub">${mins(minutes)} studied · ${pending} pending goals · Health ${currentHealth}% (${cat.label})</div>
        </div>
        <div class="progress push" style="width:140px"><b style="width:${currentHealth}%;background:${healthColor(currentHealth)}"></b></div>
        <button class="quick-revive-btn" data-revive-subject="${s.id}">🎯 Study</button>
        <button class="icon-btn" title="Edit subject" data-edit-subject="${s.id}">✎</button>
        <button class="danger" data-delete-subject="${s.id}">Delete</button>
      </div>`;
    }).join('') || '<p class="empty">No subjects added. Add your first subject to start tracking.</p>'}
  </div>`;
}

function goals() {
  const active = state.goals.filter(g => !g.done), done = state.goals.filter(g => g.done);
  return `${pageHeader('Study Goals', `${active.length} active · ${done.length} completed`)}
  <div class="section-title">
    <h2>Target Goals</h2>
    <button class="primary" data-modal="goal">+ Add Goal</button>
  </div>
  <div class="card">
    <div class="section-title"><h2>In Progress</h2><span class="row-sub">${active.length} goals</span></div>
    ${active.map(g => goalRow(g, true)).join('') || '<p class="empty">No active goals right now. Set a goal to stay focused!</p>'}
  </div>
  ${done.length ? `<div class="card" style="margin-top:20px">
    <div class="section-title"><h2>Completed</h2><span class="row-sub">${done.length} goals</span></div>
    ${done.map(g => goalRow(g, true)).join('')}
  </div>` : ''}`;
}

function timerPage() {
  return `${pageHeader('Pomodoro Timer', 'Structured focus blocks & rest cycles')}
  <div class="grid two-col">
    <div class="card">${timerCard(true)}</div>
    <div class="grid">
      <div class="card">
        <div class="section-title"><h2>Ambient Noise Generator</h2></div>
        <p class="row-sub" style="margin-top:-8px;margin-bottom:14px">Native Web Audio API background soundscapes to deepen concentration.</p>
        <div class="field">
          <label>Soundscape</label>
          <select id="ambient-sound-select">
            <option value="off" ${state.timer.ambient === 'off' ? 'selected' : ''}>Off (Silence)</option>
            <option value="rain" ${state.timer.ambient === 'rain' ? 'selected' : ''}>🌧 Rain Sound</option>
            <option value="waves" ${state.timer.ambient === 'waves' ? 'selected' : ''}>🌊 Ocean Waves</option>
            <option value="cafe" ${state.timer.ambient === 'cafe' ? 'selected' : ''}>☕ Pink Noise (Focus)</option>
          </select>
        </div>
      </div>
      <div class="card">
        <div class="section-title"><h2>Productivity Tips</h2></div>
        <div style="display:flex;flex-direction:column;gap:12px;font-size:13px">
          <div>🎯 <strong>Single-Task Focus</strong>: Focus on one goal per Pomodoro session without context-switching.</div>
          <div>☕ <strong>Honor Breaks</strong>: Take a 5-minute break between sessions to clear mental fatigue.</div>
          <div>🔥 <strong>Protect Streaks</strong>: Consistent daily effort builds deep learning habits over time.</div>
        </div>
      </div>
    </div>
  </div>`;
}

function sessionRow(s, controls = false) {
  const sub = subject(s.subjectId);
  return `<div class="goal-row" style="background:var(--paper);border:1px solid var(--line)">
    <div class="subject-dot" style="width:32px;height:32px;font-size:14px;background:var(--purple-bg);color:var(--purple)">◷</div>
    <div style="flex:1">
      <div class="row-title">${escapeHtml(sub?.name || 'Subject')}</div>
      <div class="row-sub">${new Date(s.date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}${s.note ? ` · ${escapeHtml(s.note)}` : ''}</div>
    </div>
    <span class="tag green">${mins(s.duration)}</span>
    ${controls ? `<button class="danger" data-delete-session="${s.id}">Delete</button>` : ''}
  </div>`;
}

function historyList(filter = '', date = '') {
  const filtered = state.sessions.filter(s => (!filter || s.subjectId === Number(filter)) && (!date || s.date === date)).sort((a, b) => b.date.localeCompare(a.date));
  return filtered.map(s => sessionRow(s, true)).join('') || '<p class="empty">No sessions found for the selected filters.</p>';
}

function history() {
  return `${pageHeader('Study History', `${mins(totalMinutes())} logged across ${state.sessions.length} sessions`)}
  <div class="section-title">
    <h2>Logged Sessions</h2>
    <div>
      <button class="secondary" data-export>Export CSV</button>
      <button class="primary" data-modal="session">+ Log Session</button>
    </div>
  </div>
  <div style="display:flex;gap:12px;margin-bottom:16px;">
    <select id="history-filter" style="padding:8px 12px;border-radius:var(--radius-sm);border:1px solid var(--line);background:var(--card)">
      <option value="">All subjects</option>
      ${state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}
    </select>
    <input type="date" id="history-date" style="padding:8px 12px;border-radius:var(--radius-sm);border:1px solid var(--line);background:var(--card)" aria-label="Filter by date">
  </div>
  <div class="card" id="history-list">${historyList()}</div>`;
}

function insights() {
  const days = Array.from({ length: 7 }, (_, i) => dateOffset(6 - i));
  const max = Math.max(...days.map(d => studied(d)), 1);
  const fav = state.subjects.map(s => ({ ...s, minutes: state.sessions.filter(x => x.subjectId === s.id).reduce((sum, x) => sum + x.duration, 0) })).sort((a, b) => b.minutes - a.minutes)[0];

  return `${pageHeader('Your Insights', 'Analytics and study pattern breakdown')}
  <section class="grid stats">
    <div class="card">
      <div class="stat-label">TOTAL FOCUS TIME</div>
      <div class="stat-value">${mins(totalMinutes())}</div>
      <div class="delta">Across ${state.sessions.length} sessions</div>
    </div>
    <div class="card">
      <div class="stat-label">THIS WEEK</div>
      <div class="stat-value">${mins(days.reduce((sum, d) => sum + studied(d), 0))}</div>
      <div class="delta">Last 7 days</div>
    </div>
    <div class="card">
      <div class="stat-label">TOP SUBJECT</div>
      <div class="stat-value">${escapeHtml(fav?.name || '—')}</div>
      <div class="delta">${mins(fav?.minutes || 0)} total</div>
    </div>
  </section>

  <section class="grid two-col" style="margin-top:20px">
    <div class="card">
      <div class="section-title"><h2>Last 7 Days Trend</h2><span class="row-sub">Minutes focused</span></div>
      <div class="week-chart">
        ${days.map(d => `<div><span style="height:${Math.max(8, Math.round(studied(d) / max * 140))}px" title="${d}: ${mins(studied(d))}"></span><small>${new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'short' })}</small></div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="section-title"><h2>Subject Balance</h2><span class="row-sub">Time distribution</span></div>
      <div class="health">
        ${state.subjects.map(s => {
          const n = state.sessions.filter(x => x.subjectId === s.id).reduce((sum, x) => sum + x.duration, 0);
          const percent = totalMinutes() ? Math.round(n / totalMinutes() * 100) : 0;
          return `<div>
            <div class="health-top"><span>${escapeHtml(s.name)}</span><span>${mins(n)} (${percent}%)</span></div>
            ${progress(percent, s.color || 'var(--purple)')}
          </div>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}

/* ===== FULLSCREEN FOCUS MODE OVERLAY RENDERER ===== */
function renderFocusOverlay() {
  if (!focusMode) {
    document.querySelector('.focus-overlay')?.remove();
    return;
  }

  const activeSubject = subject(state.timer.subjectId);
  const activeGoal = state.timer.targetGoalId ? state.goals.find(g => g.id === state.timer.targetGoalId) : null;
  const t = state.timer.remaining;
  const time = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;

  let overlay = document.querySelector('.focus-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'focus-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `<div class="focus-overlay-head">
    <div class="focus-brand"><i>F</i> FocusFlow Workspace</div>
    <button class="focus-exit-btn" data-action="exit-focus-mode">✕ Exit Focus Mode</button>
  </div>
  <div class="focus-overlay-body">
    <div class="focus-subject-tag">${escapeHtml(activeSubject?.icon || '📚')} ${escapeHtml(activeSubject?.name || 'General Study')}</div>
    ${activeGoal ? `<div style="color:#93c5fd;font-size:16px;margin-bottom:12px">Goal: <strong>${escapeHtml(activeGoal.title)}</strong></div>` : ''}
    <div class="focus-timer-large timer-time">${time}</div>
    <p class="focus-quote">"Deep work is the ability to focus without distraction on a demanding task."</p>

    <div class="timer-controls">
      ${state.timer.running ? `<button class="primary-btn" data-timer="pause">Pause</button>` : `<button class="primary-btn" data-timer="start">Start Focus</button>`}
      <button class="alt-btn" data-timer="reset">Reset</button>
      <button class="complete-btn" data-timer="complete">✓ Complete Session</button>
    </div>

    <div class="ambient-sound-bar">
      <label>🔊 Ambient Sound:</label>
      <select id="focus-ambient-select">
        <option value="off" ${state.timer.ambient === 'off' ? 'selected' : ''}>Off</option>
        <option value="rain" ${state.timer.ambient === 'rain' ? 'selected' : ''}>🌧 Rain</option>
        <option value="waves" ${state.timer.ambient === 'waves' ? 'selected' : ''}>🌊 Ocean Waves</option>
        <option value="cafe" ${state.timer.ambient === 'cafe' ? 'selected' : ''}>☕ Pink Noise</option>
      </select>
    </div>
  </div>`;

  overlay.querySelector('[data-action="exit-focus-mode"]').onclick = () => { focusMode = false; renderFocusOverlay(); };
  overlay.querySelector('#focus-ambient-select').onchange = (e) => setAmbientSound(e.target.value);
  overlay.querySelectorAll('[data-timer]').forEach(el => el.onclick = () => handleTimerAction(el.dataset.timer));
}

function handleTimerAction(action) {
  if (action === 'start') {
    state.timer.running = true;
    clearInterval(ticker);
    ticker = setInterval(() => {
      state.timer.remaining--;
      if (state.timer.remaining <= 0) finishTimer();
      else {
        save();
        updateTimerDisplay();
      }
    }, 1000);
  }
  if (action === 'pause') {
    state.timer.running = false;
    clearInterval(ticker);
    save();
    render();
    if (focusMode) renderFocusOverlay();
  }
  if (action === 'reset') {
    state.timer.remaining = state.timer.duration;
    state.timer.running = false;
    clearInterval(ticker);
    save();
    render();
    if (focusMode) renderFocusOverlay();
  }
  if (action === 'complete') finishTimer();
}

function finishTimer() {
  const completedDuration = Math.ceil(state.timer.duration / 60);

  if (state.timer.mode === 'work') {
    logSession({
      subjectId: Number(state.timer.subjectId),
      duration: completedDuration,
      date: today(),
      note: state.timer.targetGoalId ? `Completed goal session` : 'Pomodoro focus'
    });
    state.pomodoroCycleCount++;

    if (state.timer.targetGoalId) {
      const g = state.goals.find(x => x.id === state.timer.targetGoalId);
      if (g) { g.done = true; g.status = 'Completed'; }
      state.timer.targetGoalId = null;
    }

    triggerConfetti();
    playChime();
    toast(`🎉 ${completedDuration}-minute focus block completed & logged!`);
  } else {
    playChime();
    toast(`☕ Break complete — time to focus!`);
  }

  state.timer.remaining = state.timer.duration;
  state.timer.running = false;
  clearInterval(ticker);
  save();
  render();
  if (focusMode) renderFocusOverlay();
}

function logSession(data) {
  state.sessions.push({ id: uid(), timestamp: Date.now(), ...data });
  const s = subject(data.subjectId);
  if (s) {
    s.health = Math.min(100, (s.health || 50) + 15);
    s.lastStudied = today();
  }
  save();
  checkAchievements();
}

function render() {
  document.querySelector('#app').innerHTML = `<div class="shell">${nav()}<main class="main">${({ dashboard, subjects, goals, timer: timerPage, history, insights }[page])()}</main></div>`;
  bind();
}

function closeModal() { document.querySelector('.modal')?.remove(); }

function modal(type, id) {
  const current = id ? (type === 'subject' ? subject(id) : state.goals.find(g => g.id === Number(id))) : null;

  let body = '';
  if (type === 'subject') {
    body = `<div class="modal-head"><h2>${current ? 'Edit Subject' : 'Add Subject'}</h2><button class="close" data-close>×</button></div>
    <form id="subject-form" class="form-grid">
      <label class="field full">Subject Name<input name="name" maxlength="40" required value="${escapeHtml(current?.name || '')}" placeholder="e.g. Biology" autofocus></label>
      <label class="field">Icon<input name="icon" maxlength="2" value="${escapeHtml(current?.icon || '📚')}"></label>
      <label class="field">Color<input name="color" type="color" value="${current?.color || '#3b82f6'}"></label>
      <label class="field full">Health Score<input name="health" type="number" min="0" max="100" required value="${current?.health ?? 80}"></label>
      <div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">${current ? 'Save Changes' : 'Add Subject'}</button></div>
    </form>`;
  } else if (type === 'goal') {
    body = `<div class="modal-head"><h2>${current ? 'Edit Study Goal' : 'Add Study Goal'}</h2><button class="close" data-close>×</button></div>
    <form id="goal-form" class="form-grid">
      <label class="field full">Goal Title<input name="title" maxlength="80" required value="${escapeHtml(current?.title || '')}" placeholder="What will you focus on?" autofocus></label>
      <label class="field">Subject<select name="subjectId" required>${state.subjects.map(s => `<option value="${s.id}" ${s.id === current?.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select></label>
      <label class="field">Due Date<input name="dueDate" type="date" value="${current?.dueDate || today()}"></label>
      <label class="field">Priority<select name="priority"><option ${current?.priority === 'High' ? 'selected' : ''}>High</option><option ${!current || current?.priority === 'Medium' ? 'selected' : ''}>Medium</option><option ${current?.priority === 'Low' ? 'selected' : ''}>Low</option></select></label>
      <label class="field">Estimated Minutes<input name="estimatedMinutes" type="number" min="1" max="1440" value="${current?.estimatedMinutes || 25}"></label>
      <label class="field full">Description<input name="description" maxlength="120" value="${escapeHtml(current?.description || '')}" placeholder="Optional details"></label>
      <div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">${current ? 'Save Goal' : 'Add Goal'}</button></div>
    </form>`;
  } else if (type === 'session') {
    body = `<div class="modal-head"><h2>Log Study Time</h2><button class="close" data-close>×</button></div>
    <form id="session-form" class="form-grid">
      <label class="field">Subject<select name="subjectId" required>${state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}</select></label>
      <label class="field">Minutes<input name="duration" type="number" min="1" max="1440" value="25" required></label>
      <label class="field">Date<input name="date" type="date" value="${today()}" required></label>
      <label class="field">Note<input name="note" maxlength="80" placeholder="e.g. Exam preparation"></label>
      <div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">Log Session</button></div>
    </form>`;
  } else {
    body = `<div class="modal-head"><h2>Settings & Data</h2><button class="close" data-close>×</button></div>
    <form id="settings-form" class="form-grid">
      <label class="field full">Your Name<input name="name" maxlength="40" required value="${escapeHtml(state.user.name)}"></label>
      <label class="field full">Daily Focus Target (Minutes)<input name="target" type="number" min="15" max="960" required value="${state.dailyTarget}"></label>
      <div class="field full" style="margin-top:10px;">
        <label>Backup & Restore Data</label>
        <div style="display:flex;gap:10px;margin-top:6px;">
          <button type="button" class="secondary" id="export-json-btn">📥 Export Data JSON</button>
          <label class="secondary" style="cursor:pointer;display:inline-block;">
            📤 Import Data JSON
            <input type="file" id="import-json-input" accept=".json" style="display:none">
          </label>
        </div>
      </div>
      <div class="modal-actions field full"><button type="button" class="secondary" data-close>Cancel</button><button class="primary">Save Settings</button></div>
    </form>`;
  }

  document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="modal-box">${body}</div></div>`);
  document.querySelectorAll('[data-close]').forEach(el => el.onclick = closeModal);

  document.querySelector('#subject-form')?.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), data = { name: f.get('name').trim(), icon: f.get('icon').trim() || '📚', color: f.get('color'), health: Number(f.get('health')) };
    if (current) Object.assign(current, data); else state.subjects.push({ id: uid(), lastStudied: today(), ...data });
    save(); closeModal(); render(); toast(current ? 'Subject updated' : 'Subject added');
  });

  document.querySelector('#goal-form')?.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), data = { title: f.get('title').trim(), subjectId: Number(f.get('subjectId')), dueDate: f.get('dueDate'), priority: f.get('priority'), estimatedMinutes: Number(f.get('estimatedMinutes')), description: f.get('description').trim(), done: false, status: 'Pending' };
    if (current) Object.assign(current, data); else state.goals.push({ id: uid(), ...data });
    save(); closeModal(); render(); toast(current ? 'Goal updated' : 'Goal added');
  });

  document.querySelector('#session-form')?.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target);
    logSession({ subjectId: Number(f.get('subjectId')), duration: Number(f.get('duration')), date: f.get('date'), note: f.get('note').trim() });
    closeModal(); render(); toast('Study session logged!');
  });

  document.querySelector('#settings-form')?.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target);
    state.user.name = f.get('name').trim();
    state.dailyTarget = Number(f.get('target'));
    save(); closeModal(); render(); toast('Settings saved!');
  });

  document.querySelector('#export-json-btn')?.addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const a = document.createElement('a'); a.href = dataStr; a.download = 'focusflow-backup.json'; a.click(); toast('Data exported as JSON');
  });

  document.querySelector('#import-json-input')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (parsed.subjects && parsed.sessions) {
          state = parsed; save(); closeModal(); render(); toast('Backup data restored successfully!');
        } else { toast('Invalid JSON format'); }
      } catch (err) { toast('Failed to parse JSON file'); }
    };
    reader.readAsText(file);
  });
}

function exportCsv() {
  const header = 'Date,Subject,Minutes,Note';
  const rows = state.sessions.sort((a, b) => b.date.localeCompare(a.date)).map(s => [s.date, subject(s.subjectId)?.name || 'Subject', s.duration, s.note || ''].map(v => `"${String(v).replaceAll('"', '""')}"`).join(','));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[header, ...rows].join('\n')], { type: 'text/csv' }));
  a.download = 'focusflow-study-history.csv'; a.click(); URL.revokeObjectURL(a.href); toast('Exported CSV history');
}

function bind() {
  document.querySelectorAll('[data-page]').forEach(el => el.onclick = () => { page = el.dataset.page; render(); });
  document.querySelectorAll('[data-action="toggle-theme"]').forEach(el => el.onclick = toggleTheme);
  document.querySelectorAll('[data-modal]').forEach(el => el.onclick = () => modal(el.dataset.modal));
  document.querySelectorAll('[data-edit-subject]').forEach(el => el.onclick = () => modal('subject', el.dataset.editSubject));
  document.querySelectorAll('[data-edit-goal]').forEach(el => el.onclick = () => modal('goal', el.dataset.editGoal));

  document.querySelectorAll('[data-toggle-goal]').forEach(el => el.onclick = () => {
    const goal = state.goals.find(g => g.id === Number(el.dataset.toggleGoal));
    goal.done = !goal.done; goal.status = goal.done ? 'Completed' : 'Pending';
    if (goal.done) triggerConfetti();
    save(); render(); toast(goal.done ? 'Goal completed — great work!' : 'Goal reopened');
  });

  document.querySelectorAll('[data-focus-goal]').forEach(el => el.onclick = () => {
    const goal = state.goals.find(g => g.id === Number(el.dataset.focusGoal));
    if (goal) {
      state.timer.subjectId = goal.subjectId;
      state.timer.targetGoalId = goal.id;
      if (goal.estimatedMinutes) {
        state.timer.duration = goal.estimatedMinutes * 60;
        state.timer.remaining = goal.estimatedMinutes * 60;
      }
      page = 'timer'; save(); render(); toast(`Timer configured for: ${goal.title}`);
    }
  });

  document.querySelectorAll('[data-revive-subject]').forEach(el => el.onclick = () => {
    const subId = Number(el.dataset.revive-subject);
    state.timer.subjectId = subId;
    page = 'timer'; save(); render(); toast(`Timer ready to revive subject!`);
  });

  document.querySelectorAll('[data-heatmap-filter]').forEach(el => el.onclick = () => {
    heatmapSubjectFilter = el.dataset.heatmapFilter; render();
  });

  document.querySelectorAll('[data-delete-goal]').forEach(el => el.onclick = () => {
    state.goals = state.goals.filter(g => g.id !== Number(el.dataset.deleteGoal)); save(); render(); toast('Goal deleted');
  });

  document.querySelectorAll('[data-delete-session]').forEach(el => el.onclick = () => {
    state.sessions = state.sessions.filter(s => s.id !== Number(el.dataset.deleteSession)); save(); render(); toast('Session deleted');
  });

  document.querySelectorAll('[data-delete-subject]').forEach(el => el.onclick = () => {
    const id = Number(el.dataset.deleteSubject);
    if (state.subjects.length === 1) return toast('Keep at least one subject.');
    state.subjects = state.subjects.filter(s => s.id !== id);
    state.goals = state.goals.filter(g => g.subjectId !== id);
    state.sessions = state.sessions.filter(s => s.subjectId !== id);
    save(); render(); toast('Subject removed');
  });

  document.querySelector('#history-filter')?.addEventListener('change', updateHistory);
  document.querySelector('#history-date')?.addEventListener('change', updateHistory);
  document.querySelector('[data-export]')?.addEventListener('click', exportCsv);

  document.querySelector('#timer-subject')?.addEventListener('change', e => { state.timer.subjectId = Number(e.target.value); save(); });

  document.querySelectorAll('[data-timer-mode]').forEach(el => el.onclick = () => {
    const mode = el.dataset.timerMode;
    state.timer.mode = mode;
    const defaultSecs = mode === 'work' ? 1500 : mode === 'shortBreak' ? 300 : 900;
    state.timer.duration = defaultSecs;
    state.timer.remaining = defaultSecs;
    state.timer.running = false;
    clearInterval(ticker);
    save(); render();
  });

  document.querySelectorAll('[data-preset]').forEach(el => el.onclick = () => {
    const seconds = Number(el.dataset.preset);
    state.timer.duration = seconds;
    state.timer.remaining = seconds;
    state.timer.running = false;
    clearInterval(ticker); save(); render();
  });

  document.querySelectorAll('[data-timer]').forEach(el => el.onclick = () => handleTimerAction(el.dataset.timer));
  document.querySelector('[data-action="enter-focus-mode"]')?.addEventListener('click', () => { focusMode = true; renderFocusOverlay(); });
  document.querySelector('#ambient-sound-select')?.addEventListener('change', (e) => setAmbientSound(e.target.value));
  document.querySelector('[data-action="clear-target-goal"]')?.addEventListener('click', () => { state.timer.targetGoalId = null; save(); render(); });
}

function updateHistory() {
  document.querySelector('#history-list').innerHTML = historyList(document.querySelector('#history-filter').value, document.querySelector('#history-date').value);
  bind();
}

render();
