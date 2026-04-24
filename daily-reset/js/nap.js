/**
 * nap.js — Power Nap Timer module
 *
 * 20-minute countdown timer within the Tired module.
 * Shows/hides within the Tired module view.
 */

const Nap = (() => {
  const NAP_DURATION_SECS = 20 * 60;

  // ── State ────────────────────────────────────────────────
  let interval = null;
  let secsLeft = NAP_DURATION_SECS;
  let running  = false;

  // ── DOM ──────────────────────────────────────────────────
  const el = () => ({
    choices:     document.getElementById('tired-choices'),
    napTimer:    document.getElementById('nap-timer'),
    timeDisplay: document.getElementById('nap-time-display'),
    phase:       document.getElementById('nap-phase'),
    btn:         document.getElementById('nap-btn'),
  });

  // ── Public API ────────────────────────────────────────────

  function show() {
    const e = el();
    if (e.choices)  e.choices.style.display  = 'none';
    if (e.napTimer) e.napTimer.style.display = 'block';
    _resetState();
    _renderTime();
  }

  function stop() {
    running = false;
    clearInterval(interval);
    interval = null;

    // Restore choices view
    const e = el();
    if (e.choices)  e.choices.style.display  = '';
    if (e.napTimer) e.napTimer.style.display = 'none';

    _resetState();
  }

  function toggle() {
    running ? _pause() : _start();
  }

  // ── Private ───────────────────────────────────────────────

  function _start() {
    running = true;
    const e = el();
    if (e.btn)   e.btn.textContent   = 'Stop';
    if (e.phase) e.phase.textContent = 'Close your eyes · rest';

    interval = setInterval(_tick, 1000);
  }

  function _pause() {
    running = false;
    clearInterval(interval);
    interval = null;
    const e = el();
    if (e.btn) e.btn.textContent = 'Resume';
  }

  function _tick() {
    secsLeft = Math.max(0, secsLeft - 1);
    _renderTime();

    if (secsLeft <= 0) {
      _complete();
    }
  }

  function _complete() {
    running = false;
    clearInterval(interval);
    interval = null;

    const e = el();
    if (e.phase) e.phase.textContent = 'Nap complete! Rise gently 🌤';
    if (e.btn)   e.btn.textContent   = 'Done';

    App.showToast('😴 Power nap complete! Rise slowly.');
  }

  function _resetState() {
    secsLeft = NAP_DURATION_SECS;
    running  = false;

    const e = el();
    if (e.btn)   e.btn.textContent   = 'Start Nap';
    if (e.phase) e.phase.textContent = 'Close your eyes · rest';
    _renderTime();
  }

  function _renderTime() {
    const e = el();
    if (!e.timeDisplay) return;
    const m = Math.floor(secsLeft / 60);
    const s = String(secsLeft % 60).padStart(2, '0');
    e.timeDisplay.textContent = `${String(m).padStart(2, '0')}:${s}`;
  }

  return { show, stop, toggle };
})();
