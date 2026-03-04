/* ══════════════════════════════════════════
   NEURALLEARN — app.js
   Adaptive Learning Frontend Logic
   ══════════════════════════════════════════ */

const API = window.location.origin;

// ── STATE ──────────────────────────────────
let state = loadState();

function defaultState() {
  return {
    topics: {},         // { topicKey: { name, source, summary, questions[], level, xp } }
    history: [],        // [ { topic, score, accuracy, date, level } ]
    xpToday: 0,
    streak: 0,
    lastActiveDate: null,
    totalXP: 0,
    level: 1,
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem('neurallearn_v2');
    return saved ? { ...defaultState(), ...JSON.parse(saved) } : defaultState();
  } catch { return defaultState(); }
}

function saveState() {
  localStorage.setItem('neurallearn_v2', JSON.stringify(state));
}

// ── CHART INSTANCES ────────────────────────
let growthChart = null;
let radarChart = null;

// ── QUIZ STATE ─────────────────────────────
let quiz = {
  topic: null,
  questions: [],
  current: 0,
  score: 0,
  correct: 0,
  difficulty: 1, // 1-5
};

// ══════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  setupNav();
  setupHamburger();
  setupAIGenerator();
  setupSourceToggles();
  updateStreak();
  renderDashboard();
  loadChartLib();
});

function setupNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      switchView(link.dataset.view);
    });
  });
}

function setupHamburger() {
  const btn = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  btn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
  document.addEventListener('click', e => {
    if (!sidebar.contains(e.target) && !btn.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

function switchView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('view-' + viewId)?.classList.add('active');
  document.querySelector(`[data-view="${viewId}"]`)?.classList.add('active');
  document.getElementById('sidebar').classList.remove('open');

  if (viewId === 'skills') renderSkillMap();
  if (viewId === 'history') renderHistory();
  if (viewId === 'quiz') renderQuizStart();
  if (viewId === 'dashboard') renderDashboard();
}

// ══════════════════════════════════════════
//  STREAK
// ══════════════════════════════════════════
function updateStreak() {
  const today = new Date().toDateString();
  const last = state.lastActiveDate;
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (last === today) {
    // already active today
  } else if (last === yesterday) {
    state.streak++;
    state.lastActiveDate = today;
    state.xpToday = 0;
    saveState();
  } else if (!last) {
    state.streak = 1;
    state.lastActiveDate = today;
    state.xpToday = 0;
    saveState();
  } else {
    state.streak = 1;
    state.lastActiveDate = today;
    state.xpToday = 0;
    saveState();
  }
}

// ══════════════════════════════════════════
//  AI QUESTION GENERATOR
// ══════════════════════════════════════════
let activeSource = 'wikipedia';

function setupSourceToggles() {
  document.querySelectorAll('.source-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.source-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeSource = btn.dataset.source;
    });
  });
}

function setupAIGenerator() {
  const genBtn = document.getElementById('generate-btn');
  const input = document.getElementById('topic-input');

  genBtn.addEventListener('click', generateQuestions);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') generateQuestions();
  });

  document.getElementById('clear-topics-btn').addEventListener('click', () => {
    state.topics = {};
    saveState();
    renderDashboard();
    toast('Topics cleared', 'success');
  });
}

async function generateQuestions() {
  const topic = document.getElementById('topic-input').value.trim();
  if (!topic) { toast('Please enter a topic', 'error'); return; }

  const genBtn = document.getElementById('generate-btn');
  const spinner = document.getElementById('gen-spinner');
  const status = document.getElementById('ai-status');

  genBtn.disabled = true;
  spinner.classList.remove('hidden');
  status.textContent = `Fetching content from ${activeSource}...`;

  try {
    // Try real endpoint first, fallback to demo
    let resp = await fetch(`${API}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, source: activeSource }),
    });

    // If 500 (missing API key), try demo endpoint
    if (resp.status === 500) {
      status.textContent = 'API key not set — using demo mode...';
      resp = await fetch(`${API}/generate/demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, source: activeSource }),
      });
    }

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || `Server error ${resp.status}`);
    }

    const data = await resp.json();
    const key = Date.now().toString();

    // Handle metadata notes (like demo mode)
    const isDemo = data.metadata && data.metadata.note && data.metadata.note.includes('DEMO MODE');

    state.topics[key] = {
      name: topic,
      source: activeSource,
      summary: data.summary,
      questions: data.questions,
      level: 1,
      xp: 0,
      attempts: 0,
      bestScore: 0,
      isDemo: isDemo
    };
    saveState();

    status.textContent = isDemo ? `✓ Generated via Demo Mode (API Busy)` : `✓ Generated ${data.questions.length} questions on "${topic}"`;
    toast(isDemo ? "Demo mode active - using local questions" : `${data.questions.length} questions ready!`, isDemo ? 'info' : 'success');

    // Update views
    renderLearnContent(key);
    renderDashboard();

    document.getElementById('topic-input').value = '';
  } catch (err) {
    status.textContent = '';
    toast('Error: ' + err.message, 'error');
    console.error(err);
  } finally {
    genBtn.disabled = false;
    spinner.classList.add('hidden');
  }
}

// ══════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════
function renderDashboard() {
  // Stats
  document.getElementById('stat-level').textContent = state.level;
  document.getElementById('streak-count').textContent = state.streak;
  document.getElementById('stat-questions').textContent = state.history.reduce((a, h) => a + (h.total || 0), 0);
  document.getElementById('stat-topics').textContent = Object.keys(state.topics).length;

  const totalAccuracy = calcOverallAccuracy();
  document.getElementById('stat-accuracy').textContent = totalAccuracy !== null ? totalAccuracy + '%' : '–';

  // XP bar
  const xpMax = 200;
  const pct = Math.min((state.xpToday / xpMax) * 100, 100);
  document.getElementById('xp-fill').style.width = pct + '%';
  document.getElementById('xp-count').textContent = `${state.xpToday} / ${xpMax}`;

  // Topics list
  renderTopicsList();

  // Growth chart
  renderGrowthChart();
}

function calcOverallAccuracy() {
  if (!state.history.length) return null;
  const total = state.history.reduce((a, h) => a + (h.correct || 0), 0);
  const questions = state.history.reduce((a, h) => a + (h.total || 0), 0);
  return questions ? Math.round((total / questions) * 100) : null;
}

function renderTopicsList() {
  const container = document.getElementById('topics-list');
  const keys = Object.keys(state.topics);
  if (!keys.length) {
    container.innerHTML = '<div class="empty-state">No topics yet — generate some questions above!</div>';
    return;
  }

  container.innerHTML = keys.map(key => {
    const t = state.topics[key];
    const score = t.bestScore || 0;
    const scoreClass = score >= 80 ? 'high' : score >= 50 ? 'mid' : 'low';
    const srcIcon = t.source === 'wikipedia' ? 'W' : '▶';
    return `
      <div class="topic-item" onclick="switchViewToQuizWith('${key}')">
        <div class="topic-info">
          <div class="topic-name">${t.name}</div>
          <div class="topic-meta">${srcIcon} ${t.source} · ${t.questions.length} questions · Level ${t.level || 1}</div>
        </div>
        <div class="topic-score ${scoreClass}">${score ? score + '%' : 'New'}</div>
      </div>`;
  }).join('');
}

// ══════════════════════════════════════════
//  GROWTH CHART
// ══════════════════════════════════════════
function loadChartLib() {
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
  script.onload = () => {
    renderGrowthChart();
    renderSkillMap();
  };
  document.head.appendChild(script);
}

function renderGrowthChart() {
  if (typeof Chart === 'undefined') return;
  const canvas = document.getElementById('growth-chart');
  const empty = document.getElementById('chart-empty');

  if (!state.history.length) {
    canvas.style.display = 'none';
    empty.style.display = 'block';
    return;
  }

  canvas.style.display = 'block';
  empty.style.display = 'none';

  const labels = state.history.slice(-20).map((h, i) => `#${i + 1}`);
  const scores = state.history.slice(-20).map(h => h.accuracy || 0);
  const diffs = state.history.slice(-20).map(h => ((h.difficulty || 1) / 5) * 100);

  if (growthChart) growthChart.destroy();

  growthChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Score %',
          data: scores,
          borderColor: '#00e5ff',
          backgroundColor: 'rgba(0,229,255,0.08)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#00e5ff',
          pointRadius: 4,
        },
        {
          label: 'Difficulty %',
          data: diffs,
          borderColor: '#ffd54f',
          backgroundColor: 'rgba(255,213,79,0.05)',
          tension: 0.4,
          fill: false,
          pointBackgroundColor: '#ffd54f',
          pointRadius: 4,
          borderDash: [4, 3],
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { color: '#1f2330' },
          ticks: { color: '#6b7280', font: { family: 'DM Mono', size: 11 } }
        },
        y: {
          min: 0, max: 100,
          grid: { color: '#1f2330' },
          ticks: { color: '#6b7280', font: { family: 'DM Mono', size: 11 }, callback: v => v + '%' }
        }
      }
    }
  });
}

// ══════════════════════════════════════════
//  LEARN VIEW
// ══════════════════════════════════════════
function renderLearnContent(key) {
  const t = state.topics[key];
  if (!t) return;
  const card = document.getElementById('learn-card');
  card.innerHTML = `
    <div class="learn-content">
      <div class="source-header">
        <div class="source-tag">${t.source === 'wikipedia' ? 'W Wikipedia' : '▶ YouTube'} · Auto-fetched</div>
        ${t.isDemo ? '<div class="demo-badge">DEMO MODE</div>' : ''}
      </div>
      <h2>${t.name}</h2>
      ${t.summary.split('\n\n').map(p => `<p>${p}</p>`).join('')}
      <button class="btn-primary" onclick="switchViewToQuizWith('${key}')">Start Quiz on This Topic →</button>
    </div>`;
}

// ══════════════════════════════════════════
//  QUIZ
// ══════════════════════════════════════════
function renderQuizStart() {
  const startScreen = document.getElementById('quiz-start-screen');
  const activeScreen = document.getElementById('quiz-active-screen');
  const resultsScreen = document.getElementById('quiz-results-screen');

  startScreen.classList.remove('hidden');
  activeScreen.classList.add('hidden');
  resultsScreen.classList.add('hidden');

  const picker = document.getElementById('topic-picker');
  const keys = Object.keys(state.topics);

  if (!keys.length) {
    picker.innerHTML = '<div class="empty-state">Generate topics from the Dashboard first.</div>';
    return;
  }

  picker.innerHTML = keys.map(key => {
    const t = state.topics[key];
    return `<button class="topic-pick-btn" onclick="startQuiz('${key}')">${t.name}</button>`;
  }).join('');
}

function switchViewToQuizWith(key) {
  switchView('quiz');
  setTimeout(() => startQuiz(key), 50);
}

function startQuiz(key) {
  const t = state.topics[key];
  if (!t || !t.questions.length) { toast('No questions available', 'error'); return; }

  quiz.topic = key;
  quiz.current = 0;
  quiz.score = 0;
  quiz.correct = 0;
  quiz.difficulty = t.level || 1;

  // Shuffle and filter questions by difficulty
  quiz.questions = shuffleQuestions(t.questions, quiz.difficulty);

  document.getElementById('quiz-topic-title').textContent = t.name;
  document.getElementById('quiz-start-screen').classList.add('hidden');
  document.getElementById('quiz-results-screen').classList.add('hidden');
  document.getElementById('quiz-active-screen').classList.remove('hidden');

  updateDifficultyUI();
  renderQuestion();
}

function shuffleQuestions(all, difficulty) {
  // Filter by difficulty bands and shuffle
  const diff = Math.ceil(difficulty);
  const easy = all.filter(q => q.difficulty === 'easy');
  const med = all.filter(q => q.difficulty === 'medium');
  const hard = all.filter(q => q.difficulty === 'hard');

  let pool = [];
  if (diff <= 1) pool = [...easy, ...med.slice(0, 2)];
  else if (diff <= 2) pool = [...easy.slice(0, 2), ...med, ...hard.slice(0, 2)];
  else if (diff <= 3) pool = [...med, ...hard];
  else pool = [...hard, ...med.slice(0, 3)];

  if (pool.length < 5) pool = [...all]; // fallback

  // Shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 10);
}

function renderQuestion() {
  const q = quiz.questions[quiz.current];
  if (!q) { showResults(); return; }

  const total = quiz.questions.length;
  const idx = quiz.current;

  // Progress
  document.getElementById('quiz-progress-fill').style.width = ((idx / total) * 100) + '%';
  document.getElementById('quiz-q-counter').textContent = `Question ${idx + 1} / ${total}`;
  document.getElementById('quiz-score-live').textContent = `Score: ${quiz.score}`;

  // Difficulty tag
  const tag = document.getElementById('q-diff-tag');
  tag.textContent = q.difficulty || 'medium';
  tag.className = 'question-difficulty-tag ' + (q.difficulty || 'medium');

  // Question text
  document.getElementById('question-text').textContent = q.question;

  // Options
  const grid = document.getElementById('options-grid');
  const shuffled = shuffleArr([...q.options]);
  grid.innerHTML = shuffled.map((opt, i) => `
    <button class="option-btn" onclick="selectOption(this, '${escHtml(opt)}', '${escHtml(q.answer)}', ${i})">
      ${opt}
    </button>`).join('');

  // Hide explanation & next
  document.getElementById('explanation-box').classList.add('hidden');
  document.getElementById('next-btn').classList.add('hidden');
}

function selectOption(btn, selected, answer, idx) {
  const grid = document.getElementById('options-grid');
  grid.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

  const isCorrect = selected === answer;

  btn.classList.add(isCorrect ? 'correct' : 'wrong');

  if (!isCorrect) {
    grid.querySelectorAll('.option-btn').forEach(b => {
      if (b.textContent.trim() === answer) b.classList.add('correct');
    });
  } else {
    quiz.score += getDifficultyScore();
    quiz.correct++;
  }

  // Show explanation
  const q = quiz.questions[quiz.current];
  if (q.explanation) {
    const box = document.getElementById('explanation-box');
    document.getElementById('explanation-text').textContent = q.explanation;
    box.classList.remove('hidden');
  }

  document.getElementById('next-btn').classList.remove('hidden');
  document.getElementById('next-btn').onclick = nextQuestion;

  document.getElementById('quiz-score-live').textContent = `Score: ${quiz.score}`;
}

function getDifficultyScore() {
  const d = quiz.difficulty;
  if (d <= 1) return 10;
  if (d <= 2) return 15;
  if (d <= 3) return 20;
  if (d <= 4) return 25;
  return 30;
}

function nextQuestion() {
  quiz.current++;
  if (quiz.current >= quiz.questions.length) {
    showResults();
  } else {
    renderQuestion();
    adaptDifficulty();
  }
}

function adaptDifficulty() {
  const answered = quiz.current;
  if (answered < 3) return;
  const recentCorrect = quiz.correct / answered;

  if (recentCorrect >= 0.8 && quiz.difficulty < 5) {
    quiz.difficulty = Math.min(5, quiz.difficulty + 0.5);
    updateDifficultyUI();
  } else if (recentCorrect < 0.4 && quiz.difficulty > 1) {
    quiz.difficulty = Math.max(1, quiz.difficulty - 0.5);
    updateDifficultyUI();
  }
}

function updateDifficultyUI() {
  const level = Math.ceil(quiz.difficulty);
  const pips = document.querySelectorAll('.pip');
  pips.forEach((pip, i) => {
    pip.classList.toggle('active', i < level);
    pip.classList.toggle('hard', i >= 3 && i < level);
  });
  const labels = ['–', 'Beginner', 'Easy', 'Medium', 'Hard', 'Expert'];
  document.getElementById('diff-text').textContent = labels[level] || '–';
}

function showResults() {
  document.getElementById('quiz-active-screen').classList.add('hidden');
  document.getElementById('quiz-results-screen').classList.remove('hidden');

  const total = quiz.questions.length;
  const accuracy = Math.round((quiz.correct / total) * 100);

  // Compute new level for topic
  const t = state.topics[quiz.topic];
  const prevLevel = t.level || 1;
  const newLevel = computeNewLevel(prevLevel, accuracy, quiz.difficulty);
  const leveledUp = newLevel > prevLevel;

  // Update topic state
  t.level = newLevel;
  t.xp = (t.xp || 0) + quiz.score;
  t.attempts = (t.attempts || 0) + 1;
  t.bestScore = Math.max(t.bestScore || 0, accuracy);

  // Global state
  const xpGain = quiz.score;
  state.xpToday += xpGain;
  state.totalXP += xpGain;
  state.level = Math.max(state.level, Math.floor(state.totalXP / 500) + 1);
  state.lastActiveDate = new Date().toDateString();

  // History
  state.history.push({
    topic: t.name,
    topicKey: quiz.topic,
    score: quiz.score,
    correct: quiz.correct,
    total,
    accuracy,
    difficulty: quiz.difficulty,
    level: newLevel,
    date: new Date().toISOString(),
  });

  saveState();

  // UI
  const emoji = accuracy >= 80 ? '🎉' : accuracy >= 50 ? '👍' : '💪';
  document.getElementById('results-emoji').textContent = emoji;
  document.getElementById('results-title').textContent = accuracy >= 80 ? 'Excellent!' : accuracy >= 50 ? 'Good Work!' : 'Keep Going!';
  document.getElementById('results-subtitle').textContent = `You answered ${quiz.correct} of ${total} correctly on "${t.name}"`;
  document.getElementById('r-score').textContent = quiz.score;
  document.getElementById('r-accuracy').textContent = accuracy + '%';
  document.getElementById('r-level').textContent = newLevel;

  if (leveledUp) {
    const banner = document.getElementById('level-up-banner');
    document.getElementById('new-level-text').textContent = newLevel;
    banner.classList.remove('hidden');
  }

  document.getElementById('retry-btn').onclick = () => startQuiz(quiz.topic);

  // Update charts
  renderGrowthChart();
}

function computeNewLevel(current, accuracy, difficulty) {
  if (accuracy >= 80 && difficulty >= current) return Math.min(5, current + 1);
  if (accuracy < 40 && current > 1) return Math.max(1, current - 1);
  return current;
}

// ══════════════════════════════════════════
//  SKILL MAP
// ══════════════════════════════════════════
function renderSkillMap() {
  if (typeof Chart === 'undefined') return;

  const keys = Object.keys(state.topics);
  const empty = document.getElementById('radar-empty');
  const canvas = document.getElementById('radar-chart');

  if (keys.length < 2) {
    canvas.style.display = 'none';
    empty.style.display = 'block';
    renderSkillBreakdown(keys);
    return;
  }

  canvas.style.display = 'block';
  empty.style.display = 'none';

  const labels = keys.map(k => state.topics[k].name);
  const data = keys.map(k => state.topics[k].bestScore || 0);

  if (radarChart) radarChart.destroy();

  radarChart = new Chart(canvas, {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        label: 'Best Score',
        data,
        borderColor: '#00e5ff',
        backgroundColor: 'rgba(0,229,255,0.12)',
        pointBackgroundColor: '#00e5ff',
        pointRadius: 5,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        r: {
          min: 0, max: 100,
          grid: { color: '#1f2330' },
          angleLines: { color: '#1f2330' },
          ticks: { display: false },
          pointLabels: { color: '#6b7280', font: { family: 'DM Mono', size: 11 } }
        }
      }
    }
  });

  renderSkillBreakdown(keys);
}

function renderSkillBreakdown(keys) {
  const container = document.getElementById('skills-breakdown');
  if (!keys.length) { container.innerHTML = ''; return; }

  container.innerHTML = keys.map(key => {
    const t = state.topics[key];
    const score = t.bestScore || 0;
    return `
      <div class="skill-item">
        <div class="skill-name">${t.name}</div>
        <div class="skill-bar"><div class="skill-fill" style="width:${score}%"></div></div>
        <div class="skill-score"><span>Level ${t.level || 1}</span><span>${score}%</span></div>
      </div>`;
  }).join('');
}

// ══════════════════════════════════════════
//  HISTORY
// ══════════════════════════════════════════
function renderHistory() {
  const container = document.getElementById('history-list');
  if (!state.history.length) {
    container.innerHTML = '<div class="empty-state">No history yet. Complete a quiz to get started!</div>';
    return;
  }

  container.innerHTML = [...state.history].reverse().map(h => {
    const d = new Date(h.date);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const scoreClass = h.accuracy >= 80 ? 'good' : h.accuracy >= 50 ? 'ok' : 'bad';
    const emoji = h.accuracy >= 80 ? '🎉' : h.accuracy >= 50 ? '👍' : '💪';
    return `
      <div class="history-item">
        <div class="history-icon">${emoji}</div>
        <div class="history-info">
          <div class="history-topic">${h.topic}</div>
          <div class="history-meta">${dateStr} · ${h.correct}/${h.total} correct · Difficulty Lv${Math.ceil(h.difficulty || 1)}</div>
        </div>
        <div class="history-score ${scoreClass}">${h.accuracy}%</div>
      </div>`;
  }).join('');

  document.getElementById('clear-history-btn').onclick = () => {
    state.history = [];
    saveState();
    renderHistory();
    renderGrowthChart();
    toast('History cleared', 'success');
  };
}

// ══════════════════════════════════════════
//  UTILITIES
// ══════════════════════════════════════════
function shuffleArr(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escHtml(str) {
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

let toastTimer;
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}
