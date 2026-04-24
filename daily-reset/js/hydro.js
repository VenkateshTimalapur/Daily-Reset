/**
 * hydro.js — Hydro Log module
 *
 * Tracks daily water intake (0–8 glasses, 250ml each).
 * Visual: SVG ring progress + dot grid.
 * Data resets automatically when a new day starts (via Storage.water).
 */

const Hydro = (() => {
  const GOAL_GLASSES = 8;
  const ML_PER_GLASS = 250;
  const RING_CIRCUMFERENCE = 427; // 2π × r68

  // ── DOM ──────────────────────────────────────────────────
  const el = () => ({
    display:  document.getElementById('hydro-display'),
    circle:   document.getElementById('hydro-circle'),
    ml:       document.getElementById('hydro-ml'),
    goalText: document.getElementById('hydro-goal-text'),
    dots:     document.getElementById('hydro-dots'),
    statusFlow: document.getElementById('hydro-status-flow'),
  });

  // ── Public API ────────────────────────────────────────────

  function add() {
    const current = Storage.water.get();
    if (current >= GOAL_GLASSES) {
      App.showToast('🎉 Daily goal reached! Amazing work.');
      return;
    }
    Storage.water.inc();
    render();
    _updateFlowStatus();
    App.showToast(`💧 +${ML_PER_GLASS}ml logged!`);
  }

  function remove() {
    const current = Storage.water.get();
    if (current <= 0) return;
    Storage.water.dec();
    render();
    _updateFlowStatus();
  }

  function render() {
    const n  = Storage.water.get();
    const e  = el();
    if (!e.display) return;

    // Count + ml
    e.display.textContent = n;
    if (e.ml) e.ml.textContent = `${n * ML_PER_GLASS}ml`;

    // Ring
    const pct    = n / GOAL_GLASSES;
    const offset = RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * pct);
    if (e.circle) e.circle.style.strokeDashoffset = offset.toFixed(1);

    // Dot grid
    if (e.dots) {
      e.dots.innerHTML = '';
      for (let i = 0; i < GOAL_GLASSES; i++) {
        const dot = document.createElement('div');
        dot.className = 'h-dot' + (i < n ? ' filled' : '');
        dot.setAttribute('aria-label', i < n ? 'Logged' : 'Empty');
        e.dots.appendChild(dot);
      }
    }
  }

  function _updateFlowStatus() {
    const e = el();
    if (e.statusFlow) {
      e.statusFlow.textContent = `${Storage.water.get()} / ${GOAL_GLASSES} glasses today`;
    }
  }

  return { add, remove, render };
})();
