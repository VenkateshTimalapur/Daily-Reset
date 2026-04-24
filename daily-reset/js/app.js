/**
 * app.js — Core application controller
 *
 * Responsibilities:
 *  - Mood selection and routing to modules
 *  - Module show/hide navigation
 *  - Streak tracking
 *  - Toast notifications
 *  - Global UI utilities
 */

const App = (() => {
  // ── Mood → Module routing map ────────────────────────────
  const MOOD_MAP = {
    stressed:   'breathing',
    distracted: 'focus',
    tired:      'tired',
    normal:     'normal',
  };

  // ── Toast state ──────────────────────────────────────────
  let toastTimer = null;

  // ── Init ─────────────────────────────────────────────────
  function init() {
    _renderStreak();
    _populateWakeHours();
    _setGreeting();
  }

  // ── Mood Selection ────────────────────────────────────────
  function selectMood(mood) {
    // Track streak (once per calendar day)
    _updateStreak();

    // Persist last mood
    Storage.lastMood.set(mood);
    Storage.totalResets.inc();

    // Route to module
    const target = MOOD_MAP[mood] || 'normal';
    showModule(target);
  }

  // ── Module Navigation ─────────────────────────────────────
  function showModule(name) {
    // Hide mood section
    const moodSection = document.getElementById('mood-section');
    if (moodSection) moodSection.style.display = 'none';

    // Hide all modules
    document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));

    // Show target
    const target = document.getElementById('mod-' + name);
    if (target) target.classList.add('active');

    // Module-specific on-show hooks
    if (name === 'breathing') Breathing.reset();
    if (name === 'focus')     Focus.renderDots();
    if (name === 'hydro')     Hydro.render();
    if (name === 'normal')    _updateFlowView();
  }

  function goHome() {
    // Stop any running timers
    Breathing.stop();
    Focus.stop();
    Nap.stop();

    // Show mood section
    document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
    const moodSection = document.getElementById('mood-section');
    if (moodSection) moodSection.style.display = '';
  }

  // ── Toast ─────────────────────────────────────────────────
  function showToast(message, duration = 2600) {
    const el = document.getElementById('toast');
    if (!el) return;

    el.textContent = message;
    el.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  }

  // ── Private helpers ───────────────────────────────────────
  function _updateStreak() {
    const today = new Date().toDateString();
    const last  = Storage.lastActive.get();

    if (last !== today) {
      // Check if yesterday — if not, streak resets
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const wasYesterday = last === yesterday.toDateString();

      if (wasYesterday || last === null) {
        Storage.streak.inc();
      } else {
        // Gap > 1 day: reset
        Storage.streak.set(1);
      }
      Storage.lastActive.set(today);
      _renderStreak(true);
    }
  }

  function _renderStreak(animate = false) {
    const el = document.getElementById('streak-count');
    if (el) el.textContent = Storage.streak.get();

    if (animate) {
      const badge = document.querySelector('.streak-badge');
      if (badge) {
        badge.classList.remove('bumped');
        // Force reflow
        void badge.offsetWidth;
        badge.classList.add('bumped');
        setTimeout(() => badge.classList.remove('bumped'), 500);
      }
    }
  }

  function _populateWakeHours() {
    const sel = document.getElementById('wake-hour');
    if (!sel) return;
    for (let h = 1; h <= 12; h++) {
      const opt = document.createElement('option');
      opt.value = h;
      opt.textContent = String(h).padStart(2, '0');
      if (h === 7) opt.selected = true;
      sel.appendChild(opt);
    }
  }

  function _setGreeting() {
    const sub = document.getElementById('greeting-sub');
    if (!sub) return;
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    sub.textContent = greet + ' · How are you feeling?';
  }

  function _updateFlowView() {
    // Greeting
    const el = document.getElementById('flow-greeting');
    if (el) {
      const h = new Date().getHours();
      const g = h < 12 ? 'Good morning.' : h < 17 ? 'Good afternoon.' : 'Good evening.';
      el.textContent = g + ' Let\'s build momentum.';
    }
    // Hydro status
    const hs = document.getElementById('hydro-status-flow');
    if (hs) hs.textContent = `${Storage.water.get()} / 8 glasses today`;
  }

  // ── Public API ────────────────────────────────────────────
  return { init, selectMood, showModule, goHome, showToast };
})();
