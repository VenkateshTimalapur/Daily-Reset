/**
 * breathing.js — Breathing Room module
 *
 * Implements a 1-minute, 4-cycle box-breathing pattern:
 *   Inhale (4s) → Hold (4s) → Exhale (6s) → Rest (2s)
 *   Total per cycle: 16s → 4 cycles ≈ 64s (capped at 60s display)
 *
 * Visual outputs:
 *   - Conic-gradient ring showing elapsed time %
 *   - Orb that scales up on inhale/hold, down on exhale
 *   - Phase text with countdown
 *   - 4 cycle progress dots
 */

const Breathing = (() => {
  // ── Breath pattern definition ────────────────────────────
  const PATTERN = [
    { phase: 'Inhale', duration: 4,  scale: 1.25 },
    { phase: 'Hold',   duration: 4,  scale: 1.25 },
    { phase: 'Exhale', duration: 6,  scale: 1.0  },
    { phase: 'Rest',   duration: 2,  scale: 1.0  },
  ];

  const TOTAL_SECS  = 60;
  const TOTAL_CYCLES = 4;

  // ── State ────────────────────────────────────────────────
  let interval     = null;
  let elapsed      = 0;
  let cyclesDone   = 0;
  let phaseIdx     = 0;
  let phaseElapsed = 0;
  let running      = false;

  // ── DOM refs (resolved lazily) ────────────────────────────
  const el = () => ({
    ring:      document.getElementById('breath-ring'),
    orb:       document.getElementById('breath-orb'),
    word:      document.getElementById('breath-word'),
    timer:     document.getElementById('breath-timer'),
    phase:     document.getElementById('breath-phase'),
    startBtn:  document.getElementById('breath-start-btn'),
    cycleDots: document.querySelectorAll('.cycle-dot'),
  });

  // ── Public API ────────────────────────────────────────────

  function reset() {
    stop();
    elapsed      = 0;
    cyclesDone   = 0;
    phaseIdx     = 0;
    phaseElapsed = 0;
    running      = false;

    const e = el();
    if (!e.ring) return;

    e.ring.style.background = 'conic-gradient(var(--accent-sage) 0%, transparent 0%)';
    e.orb.style.transform   = 'scale(1)';
    e.word.textContent      = 'Inhale';
    e.timer.textContent     = '1:00';
    e.phase.textContent     = 'Tap start to begin';
    e.startBtn.textContent  = 'Start';
    e.cycleDots.forEach(d => d.classList.remove('done'));
  }

  function toggle() {
    running ? pause() : start();
  }

  function start() {
    if (running) return;
    running = true;
    el().startBtn.textContent = 'Pause';

    interval = setInterval(_tick, 1000);
  }

  function pause() {
    running = false;
    clearInterval(interval);
    el().startBtn.textContent = 'Resume';
  }

  function stop() {
    running = false;
    clearInterval(interval);
    interval = null;
  }

  // ── Private tick ─────────────────────────────────────────
  function _tick() {
    elapsed++;
    phaseElapsed++;

    const e = el();
    if (!e.ring) return;

    // Update timer display
    const rem   = Math.max(0, TOTAL_SECS - elapsed);
    const mins  = Math.floor(rem / 60);
    const secs  = String(rem % 60).padStart(2, '0');
    e.timer.textContent = `${mins}:${secs}`;

    // Update ring progress
    const pct = (elapsed / TOTAL_SECS) * 100;
    e.ring.style.background =
      `conic-gradient(var(--accent-sage) ${pct.toFixed(1)}%, transparent ${pct.toFixed(1)}%)`;

    // Current phase
    const cur = PATTERN[phaseIdx];

    // Phase label + countdown
    const remaining = cur.duration - phaseElapsed;
    e.phase.textContent = `${cur.phase} · ${remaining}s`;
    e.word.textContent  = cur.phase;

    // Orb scale: interpolate from previous to target
    const progress = phaseElapsed / cur.duration;
    let scale;
    if (cur.phase === 'Inhale') {
      scale = 1 + (0.25 * progress);
    } else if (cur.phase === 'Exhale') {
      scale = 1.25 - (0.25 * progress);
    } else {
      scale = cur.scale;
    }
    e.orb.style.transform = `scale(${scale.toFixed(3)})`;

    // Advance phase
    if (phaseElapsed >= cur.duration) {
      phaseIdx     = (phaseIdx + 1) % PATTERN.length;
      phaseElapsed = 0;

      // Completed one full cycle
      if (phaseIdx === 0) {
        cyclesDone++;
        const dots = document.querySelectorAll('.cycle-dot');
        if (dots[cyclesDone - 1]) dots[cyclesDone - 1].classList.add('done');
      }
    }

    // Session complete
    if (elapsed >= TOTAL_SECS) {
      stop();
      e.phase.textContent = 'Session complete · Well done 🌿';
      e.word.textContent  = '✓';
      e.orb.style.transform = 'scale(1)';
      e.startBtn.textContent = 'Restart';
      // Mark all dots done
      document.querySelectorAll('.cycle-dot').forEach(d => d.classList.add('done'));
      App.showToast('🌿 Breathing session complete!');
    }
  }

  return { reset, toggle, start, pause, stop };
})();
