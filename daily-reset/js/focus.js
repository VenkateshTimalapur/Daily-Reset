/**
 * focus.js — Focus Pulse module
 *
 * Pomodoro-style timer with configurable durations.
 * Default: 25 minutes. Presets: 25, 45, 90.
 *
 * Tracks:
 *   - Countdown display (MM:SS)
 *   - Progress bar (width %)
 *   - Completed pomodoro dots (4 dot ring, wraps on 4)
 *   - Cumulative focus minutes in Storage
 */

const Focus = (() => {
  // ── State ────────────────────────────────────────────────
  let interval  = null;
  let secsLeft  = 25 * 60;
  let secsTotal = 25 * 60;
  let running   = false;
  let currentPresetMins = 25;

  // ── DOM ──────────────────────────────────────────────────
  const el = () => ({
    timeDisplay: document.getElementById('focus-time'),
    labelTxt:    document.getElementById('focus-label-txt'),
    bar:         document.getElementById('focus-bar'),
    startBtn:    document.getElementById('focus-start-btn'),
  });

  // ── Public API ────────────────────────────────────────────

  function setPreset(mins, btn) {
    if (running) return;   // don't change mid-session

    currentPresetMins = mins;
    secsLeft  = mins * 60;
    secsTotal = mins * 60;

    // Update preset button styling
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
    if (btn) btn.classList.add('selected');

    _renderTime();
    _renderBar();

    const e = el();
    if (e.labelTxt) e.labelTxt.textContent = 'Ready to focus';
    if (e.startBtn) e.startBtn.textContent = 'Start';
  }

  function toggle() {
    running ? _pause() : _start();
  }

  function reset() {
    stop();
    secsLeft  = currentPresetMins * 60;
    secsTotal = currentPresetMins * 60;
    running   = false;

    _renderTime();
    _renderBar();

    const e = el();
    if (e.labelTxt) e.labelTxt.textContent = 'Ready to focus';
    if (e.startBtn) e.startBtn.textContent = 'Start';
  }

  function stop() {
    running = false;
    clearInterval(interval);
    interval = null;
  }

  function renderDots() {
    const pomCount = Storage.pom.get();
    document.querySelectorAll('.pom-dot').forEach((dot, i) => {
      dot.classList.toggle('filled', i < (pomCount % 4));
    });
  }

  // ── Private ───────────────────────────────────────────────

  function _start() {
    running = true;
    const e = el();
    if (e.startBtn) e.startBtn.textContent = 'Pause';
    if (e.labelTxt) e.labelTxt.textContent = 'Deep focus mode';

    interval = setInterval(_tick, 1000);
  }

  function _pause() {
    stop();
    const e = el();
    if (e.startBtn) e.startBtn.textContent = 'Resume';
    if (e.labelTxt) e.labelTxt.textContent = 'Paused';
  }

  function _tick() {
    secsLeft = Math.max(0, secsLeft - 1);
    _renderTime();
    _renderBar();

    if (secsLeft <= 0) {
      _complete();
    }
  }

  function _complete() {
    stop();

    // Record completed pomodoro
    Storage.pom.inc();
    Storage.focusTotal.addMins(Math.round(secsTotal / 60));

    renderDots();

    const e = el();
    if (e.labelTxt) e.labelTxt.textContent = 'Session complete!';
    if (e.startBtn) e.startBtn.textContent = 'Start';

    App.showToast('⏱ Focus session done! Take a break.');
  }

  function _renderTime() {
    const e = el();
    if (!e.timeDisplay) return;
    const m = Math.floor(secsLeft / 60);
    const s = String(secsLeft % 60).padStart(2, '0');
    e.timeDisplay.textContent = `${String(m).padStart(2, '0')}:${s}`;
  }

  function _renderBar() {
    const e = el();
    if (!e.bar) return;
    const pct = secsTotal > 0 ? (secsLeft / secsTotal) * 100 : 0;
    e.bar.style.width = `${pct.toFixed(2)}%`;
  }

  return { setPreset, toggle, reset, stop, renderDots };
})();
