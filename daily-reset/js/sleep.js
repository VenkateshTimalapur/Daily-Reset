/**
 * sleep.js — Sleep Calculator module
 *
 * Given a wake-up time, calculates optimal bedtimes based on
 * 90-minute sleep cycles, accounting for ~14 minutes to fall asleep.
 *
 * Shows 4 windows: 6, 5, 4, and 3 cycles (9h, 7.5h, 6h, 4.5h).
 */

const Sleep = (() => {
  const CYCLE_MINS      = 90;
  const SLEEP_ONSET_MINS = 14; // average time to fall asleep
  const QUALITY_LABELS  = ['Ideal', 'Good', 'Okay', 'Minimal'];
  const CYCLES_SHOWN    = [6, 5, 4, 3];

  // ── Public API ────────────────────────────────────────────

  function calculate() {
    const wakeMinutes = _readWakeTime();
    if (wakeMinutes === null) {
      App.showToast('⚠️ Please set a valid wake-up time.');
      return;
    }

    const resultsEl = document.getElementById('sleep-results');
    if (!resultsEl) return;

    resultsEl.innerHTML = '';

    // Title
    const title = document.createElement('p');
    title.className = 'sleep-results-title';
    title.textContent = 'Recommended bedtimes';
    resultsEl.appendChild(title);

    CYCLES_SHOWN.forEach((cycles, index) => {
      const bedMinutes = ((wakeMinutes - (cycles * CYCLE_MINS) - SLEEP_ONSET_MINS) + 1440) % 1440;
      const { hour12, minute, ampm } = _minutesToDisplay(bedMinutes);

      const window = document.createElement('div');
      window.className = 'sleep-window' + (index === 0 ? ' recommended' : '');
      window.innerHTML = `
        <div>
          <span class="sleep-time">
            ${String(hour12).padStart(2,'0')}:${String(minute).padStart(2,'0')} ${ampm}
          </span>
          <span class="sleep-quality">${QUALITY_LABELS[index]}</span>
        </div>
        <span class="sleep-cycles-badge">
          ${cycles} cycles · ${(cycles * CYCLE_MINS / 60).toFixed(1)}h
        </span>
      `;
      resultsEl.appendChild(window);
    });

    resultsEl.style.display = 'block';
    App.showToast('🌙 Bedtimes calculated!');
  }

  // ── Private ───────────────────────────────────────────────

  /** Returns total minutes since midnight from the three selects */
  function _readWakeTime() {
    const hourEl  = document.getElementById('wake-hour');
    const minEl   = document.getElementById('wake-min');
    const ampmEl  = document.getElementById('wake-ampm');

    if (!hourEl || !minEl || !ampmEl) return null;

    let hour = parseInt(hourEl.value, 10);
    const min  = parseInt(minEl.value, 10);
    const ampm = ampmEl.value;

    if (isNaN(hour) || isNaN(min)) return null;

    // Convert 12-hour → 24-hour
    if (ampm === 'PM' && hour !== 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour  = 0;

    return hour * 60 + min;
  }

  /** Converts total minutes to 12-hour display components */
  function _minutesToDisplay(totalMins) {
    const h24   = Math.floor(totalMins / 60) % 24;
    const minute = totalMins % 60;
    const ampm   = h24 >= 12 ? 'PM' : 'AM';
    const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return { hour12, minute, ampm };
  }

  return { calculate };
})();
