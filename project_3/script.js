/**
 * NovaPulse — Project 3: Interactive Web Elements
 * DecodeLabs 2026 | Mbamara Joshua
 *
 * Covers: DOM selection, event listeners, state variables,
 * classList manipulation, createElement, textContent, data attributes
 */

'use strict';

/* ================================================
   UTILITY: track total interactions (hero stat)
   ================================================ */
let interactionCount = 0;
const interactionDisplay = document.querySelector('.js-interaction-count');

function recordInteraction() {
  interactionCount++;
  interactionDisplay.textContent = interactionCount;
}

/* ================================================
   1. HERO LIVE STATS
   ================================================ */

// Fake visitor count that counts up on load
const visitorDisplay = document.querySelector('.js-visitor-count');
let visitorTarget = Math.floor(Math.random() * 800) + 200;
let visitorCurrent = 0;

const visitorTimer = setInterval(() => {
  const step = Math.ceil(visitorTarget / 60);
  visitorCurrent = Math.min(visitorCurrent + step, visitorTarget);
  visitorDisplay.textContent = visitorCurrent.toLocaleString();
  if (visitorCurrent >= visitorTarget) clearInterval(visitorTimer);
}, 30);

// Uptime counter
const uptimeDisplay = document.querySelector('.js-uptime');
let seconds = 0;

setInterval(() => {
  seconds++;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  uptimeDisplay.textContent = m > 0 ? `${m}m ${s}s` : `${s}s`;
}, 1000);

/* ================================================
   2. DARK MODE TOGGLE
   ================================================ */
const themeToggle = document.querySelector('.js-theme-toggle');
const themeIcon   = themeToggle.querySelector('.theme-toggle__icon');
const htmlEl      = document.documentElement;

// Read saved preference
const savedTheme = localStorage.getItem('novapulse-theme') || 'light';
htmlEl.setAttribute('data-theme', savedTheme);
themeIcon.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

themeToggle.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  htmlEl.setAttribute('data-theme', next);
  themeIcon.textContent = next === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('novapulse-theme', next);
  recordInteraction();
});

/* ================================================
   3. MOBILE NAV TOGGLE
   ================================================ */
const navToggle = document.querySelector('.js-nav-toggle');
const navMenu   = document.querySelector('.js-nav-menu');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('is-open');
  navMenu.classList.toggle('is-open');
  recordInteraction();
});

// Close nav when a link is clicked
navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('is-open');
    navMenu.classList.remove('is-open');
  });
});

/* ================================================
   4. COUNTER
   ================================================ */
let count = 0;

const counterValue    = document.querySelector('.js-counter-value');
const counterLabel    = document.querySelector('.js-counter-label');
const counterInc      = document.querySelector('.js-counter-inc');
const counterDec      = document.querySelector('.js-counter-dec');
const counterReset    = document.querySelector('.js-counter-reset');

function getCounterLabel(n) {
  if (n === 0) return 'neutral';
  if (n > 0 && n < 5)  return 'rising';
  if (n >= 5 && n < 10) return 'climbing';
  if (n >= 10)          return 'maxed out 🔥';
  if (n < 0 && n > -5) return 'falling';
  if (n <= -5)          return 'rock bottom';
  return 'neutral';
}

function renderCounter() {
  counterValue.textContent = count;
  counterLabel.textContent = getCounterLabel(count);

  // Bump animation
  counterValue.classList.remove('is-bump');
  // Force reflow to restart animation
  void counterValue.offsetWidth;
  counterValue.classList.add('is-bump');
  setTimeout(() => counterValue.classList.remove('is-bump'), 200);
}

counterInc.addEventListener('click', () => {
  count++;
  renderCounter();
  recordInteraction();
});

counterDec.addEventListener('click', () => {
  count--;
  renderCounter();
  recordInteraction();
});

counterReset.addEventListener('click', () => {
  count = 0;
  renderCounter();
  recordInteraction();
});

/* ================================================
   5. QUIZ
   ================================================ */
const questions = [
  {
    q: 'What does DOM stand for?',
    options: ['Data Object Model', 'Document Object Model', 'Dynamic Output Module', 'Design Object Method'],
    answer: 1
  },
  {
    q: 'Which method attaches an event handler?',
    options: ['element.onEvent()', 'element.addEvent()', 'element.addEventListener()', 'element.listen()'],
    answer: 2
  },
  {
    q: 'Which variable declaration should you AVOID in modern JS?',
    options: ['const', 'let', 'var', 'All of the above'],
    answer: 2
  },
  {
    q: 'What does classList.toggle() do?',
    options: [
      'Adds a class permanently',
      'Removes all classes',
      'Adds if absent, removes if present',
      'Replaces an existing class'
    ],
    answer: 2
  }
];

let currentQuestion = 0;
let score = 0;

const quizBody   = document.querySelector('.js-quiz-body');
const quizResult = document.querySelector('.js-quiz-result');

function renderQuestion() {
  const q = questions[currentQuestion];
  quizBody.innerHTML = '';

  // Progress
  const progress = document.createElement('p');
  progress.className = 'quiz__progress';
  progress.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
  quizBody.appendChild(progress);

  // Question text
  const qText = document.createElement('p');
  qText.className = 'quiz__question';
  qText.textContent = q.q;
  quizBody.appendChild(qText);

  // Options
  const optionsList = document.createElement('div');
  optionsList.className = 'quiz__options';

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz__option';
    btn.textContent = opt;
    btn.addEventListener('click', () => handleAnswer(i, btn, optionsList));
    optionsList.appendChild(btn);
  });

  quizBody.appendChild(optionsList);
}

function handleAnswer(selected, btn, optionsList) {
  const correct = questions[currentQuestion].answer;

  // Disable all options
  optionsList.querySelectorAll('.quiz__option').forEach(b => b.setAttribute('disabled', true));

  if (selected === correct) {
    btn.classList.add('is-correct');
    score++;
  } else {
    btn.classList.add('is-wrong');
    optionsList.querySelectorAll('.quiz__option')[correct].classList.add('is-correct');
  }

  recordInteraction();

  setTimeout(() => {
    currentQuestion++;
    if (currentQuestion < questions.length) {
      renderQuestion();
    } else {
      showResult();
    }
  }, 900);
}

function showResult() {
  quizBody.classList.add('is-hidden');
  quizResult.classList.remove('is-hidden');

  const pct = Math.round((score / questions.length) * 100);
  const badge = pct === 100 ? '🏆' : pct >= 75 ? '🛡️' : pct >= 50 ? '✅' : '📖';

  quizResult.innerHTML = `
    <h3>${badge} ${score}/${questions.length} — ${pct}%</h3>
    <p>${pct === 100 ? 'Perfect score! You\'ve earned your badge.' : pct >= 75 ? 'Great work! You understand the DOM.' : 'Keep studying — you\'ll get there!'}</p>
    <button class="btn btn--outline js-quiz-restart">Try Again</button>
  `;

  document.querySelector('.js-quiz-restart').addEventListener('click', () => {
    currentQuestion = 0;
    score = 0;
    quizBody.classList.remove('is-hidden');
    quizResult.classList.add('is-hidden');
    renderQuestion();
    recordInteraction();
  });
}

renderQuestion();

/* ================================================
   6. TASK MANAGER
   ================================================ */
const taskInput  = document.querySelector('.js-task-input');
const taskAddBtn = document.querySelector('.js-task-add');
const taskList   = document.querySelector('.js-task-list');
const taskCount  = document.querySelector('.js-task-count');
const taskClear  = document.querySelector('.js-task-clear');

function updateTaskCount() {
  const total = taskList.querySelectorAll('.task__item').length;
  const done  = taskList.querySelectorAll('.task__item.is-done').length;
  taskCount.textContent = `${total} task${total !== 1 ? 's' : ''} · ${done} done`;
}

function createTaskItem(text) {
  const li = document.createElement('li');
  li.className = 'task__item';

  const checkBtn = document.createElement('button');
  checkBtn.className = 'task__check';
  checkBtn.setAttribute('aria-label', 'Mark done');
  checkBtn.addEventListener('click', () => {
    li.classList.toggle('is-done');
    updateTaskCount();
    recordInteraction();
  });

  const span = document.createElement('span');
  span.className = 'task__text';
  span.textContent = text;

  const delBtn = document.createElement('button');
  delBtn.className = 'task__delete';
  delBtn.textContent = '×';
  delBtn.setAttribute('aria-label', 'Delete task');
  delBtn.addEventListener('click', () => {
    li.remove();
    updateTaskCount();
    recordInteraction();
  });

  li.appendChild(checkBtn);
  li.appendChild(span);
  li.appendChild(delBtn);

  return li;
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  const item = createTaskItem(text);
  taskList.appendChild(item);
  taskInput.value = '';
  taskInput.focus();
  updateTaskCount();
  recordInteraction();
}

taskAddBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

taskClear.addEventListener('click', () => {
  taskList.querySelectorAll('.task__item.is-done').forEach(item => item.remove());
  updateTaskCount();
  recordInteraction();
});

// Pre-populate a couple of tasks
['Read the DecodeLabs brief', 'Build the interactive page', 'Push to GitHub'].forEach(t => {
  taskList.appendChild(createTaskItem(t));
});
updateTaskCount();

/* ================================================
   7. GALLERY FILTER
   ================================================ */
const filterBtns = document.querySelectorAll('.js-filter-btn');
const galleryCards = document.querySelectorAll('.gallery__card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active button
    filterBtns.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    const filter = btn.dataset.filter;

    // Show/hide cards
    galleryCards.forEach(card => {
      if (filter === 'all' || card.dataset.cat === filter) {
        card.classList.remove('is-hidden');
      } else {
        card.classList.add('is-hidden');
      }
    });

    recordInteraction();
  });
});

/* ================================================
   SCROLL REVEAL (Intersection Observer)
   ================================================ */
const sections = document.querySelectorAll('.section, .hero');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
    }
  });
}, { threshold: 0.1 });

sections.forEach(s => {
  s.style.animationPlayState = 'paused';
  observer.observe(s);
});