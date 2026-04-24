# Daily Reset — Setup & Testing Guide

## What It Is

**Daily Reset** is an Action-First wellness PWA.  
Select your current mood → get an instant, singular action to recalibrate.

No login. No backend. Fully offline. All data stored in `localStorage`.

---

## Project Structure

```
daily-reset/
├── index.html              ← App shell (entry point)
├── css/
│   ├── reset.css           ← CSS reset
│   ├── variables.css       ← Design tokens (colors, spacing, radii)
│   ├── base.css            ← Body, typography
│   ├── layout.css          ← App shell, header, module containers
│   ├── components.css      ← Reusable UI components
│   ├── modules.css         ← Per-module styles
│   └── animations.css      ← Keyframes, transitions
└── js/
    ├── storage.js          ← localStorage abstraction layer
    ├── app.js              ← Core controller (routing, streak, toast)
    ├── breathing.js        ← Breathing Room module
    ├── focus.js            ← Focus Pulse (Pomodoro) module
    ├── hydro.js            ← Hydro Log module
    ├── nap.js              ← Power Nap timer module
    ├── sleep.js            ← Sleep Calculator module
    └── main.js             ← Bootstrap / DOMContentLoaded
```

---

## How to Run

### Option 1 — VS Code Live Server (Recommended)

1. Install **VS Code** → https://code.visualstudio.com
2. Install the **Live Server** extension (Ritwick Dey)
3. Open the `daily-reset/` folder in VS Code
4. Right-click `index.html` → **"Open with Live Server"**
5. Browser opens at `http://127.0.0.1:5500`

### Option 2 — Python (built-in, no install needed)

```bash
# Python 3
cd daily-reset
python3 -m http.server 8080

# Python 2
cd daily-reset
python -m SimpleHTTPServer 8080
```

Then open: http://localhost:8080

### Option 3 — Node.js serve

```bash
npm install -g serve
cd daily-reset
serve .
```

Then open the URL shown in terminal (usually http://localhost:3000).

### Option 4 — Browser direct open (limited)

You can open `index.html` directly in Chrome/Firefox.  
⚠️ Some browsers block `localStorage` on `file://` URLs — use a local server if data doesn't persist.

---

## Testing Procedures

### 1. Mood Routing Tests

| Action | Expected Result |
|--------|----------------|
| Tap **Stressed** | Breathing Room module opens |
| Tap **Distracted** | Focus Pulse timer opens |
| Tap **Tired** | Recovery module (Nap / Hydrate) opens |
| Tap **Normal** | Daily Flow grid opens |
| Tap **← back** in any module | Returns to mood selection |

### 2. Breathing Module Tests

| Test | Steps | Expected |
|------|-------|----------|
| Start session | Tap **Stressed** → **Start** | Orb expands, ring fills, timer counts down from 1:00 |
| Pause/Resume | Tap **Pause** mid-session | Timer halts; tap **Resume** to continue |
| Phase labels | Watch phase text | Cycles: Inhale(4s) → Hold(4s) → Exhale(6s) → Rest(2s) |
| Cycle dots | Watch 4 dots below timer | Each dot fills after one full 16s cycle |
| Completion | Wait for 1:00 to reach 0:00 | "Session complete" message + toast |
| Restart | After complete, tap **Restart** | All state resets |

### 3. Focus Timer Tests

| Test | Steps | Expected |
|------|-------|----------|
| Default start | Open → tap **Start** | Counts down from 25:00, progress bar shrinks |
| Preset switch | Tap **45 min** | Resets to 45:00 (only when not running) |
| Pause | Tap **Pause** | Timer freezes, label says "Paused" |
| Reset | Tap **Reset** | Returns to last preset duration |
| Completion | Let timer reach 00:00 | Toast fires, pomodoro dot fills |
| 4 pomodoros | Complete 4 sessions | All 4 dots fill; 5th resets the ring |

### 4. Tired / Nap Tests

| Test | Steps | Expected |
|------|-------|----------|
| Show nap | Open Tired → tap **Power Nap** | Nap timer view appears, choices hidden |
| Start nap | Tap **Start Nap** | 20:00 countdown begins |
| Pause nap | Tap **Stop** | Timer pauses |
| Back navigation | Tap ← while in nap view | Returns home, nap timer resets |
| Hydrate shortcut | Tap **Hydrate Now** | +1 water logged, toast fires |

### 5. Hydro Log Tests

| Test | Steps | Expected |
|------|-------|----------|
| Add water | Tap **+** button | Count increments, ring grows, dot fills |
| Remove last | Tap **Remove last** | Count decrements, ring shrinks |
| Goal cap | Add 8 glasses | Toast: "Daily goal reached!" |
| Daily reset | Change system clock to tomorrow (or clear `dr_water` in DevTools) | Count resets to 0 |
| Persistence | Add 3 glasses → refresh page | Still shows 3 |

### 6. Sleep Calculator Tests

| Test | Steps | Expected |
|------|-------|----------|
| Calculate | Set wake time 07:00 AM → **Calculate** | 4 bedtimes appear |
| Values check (7AM) | Wake: 07:00 AM | Ideal: ~9:46 PM (6 cycles), Good: ~11:16 PM (5 cycles), Okay: ~12:46 AM (4 cycles) |
| PM wake time | Set 02:00 PM | Bedtimes shift correctly to morning hours |
| Recommended badge | First result | Has lavender border + "Ideal" label |

### 7. Streak Tests

| Test | Steps | Expected |
|------|-------|----------|
| First use | Select any mood | Streak increments to 1 |
| Same day | Select another mood | Streak stays the same |
| Day gap | In DevTools console: `localStorage.setItem('dr_lastActive', JSON.stringify('Mon Jan 01 2024'))` → select mood | Streak resets to 1 (gap > 1 day) |
| Consecutive day | Set lastActive to yesterday's date string → select mood | Streak increments |
| Badge animation | Any streak increment | Flame badge briefly scales up |

### 8. Persistence / Storage Tests

Open **DevTools → Application → Local Storage** and verify these keys:

| Key | Type | Description |
|-----|------|-------------|
| `dr_streak` | number | Current day streak |
| `dr_lastActive` | string | Date string of last session |
| `dr_totalResets` | number | Lifetime mood selections |
| `dr_water` | number | Today's glass count |
| `dr_waterDate` | string | Date the water count belongs to |
| `dr_pom` | number | Total completed pomodoros |
| `dr_lastMood` | string | Most recently selected mood |
| `dr_focusTotal` | number | Cumulative focus minutes |

**To clear all data (fresh start):**
```javascript
// In DevTools Console:
Object.keys(localStorage).filter(k => k.startsWith('dr_')).forEach(k => localStorage.removeItem(k));
location.reload();
```

### 9. Responsive / Mobile Tests

| Test | How |
|------|-----|
| Mobile viewport | DevTools → Toggle device toolbar → iPhone 14 |
| Touch targets | All buttons ≥ 44×44px tap area |
| No overflow | Check horizontal scroll doesn't appear |

### 10. Accessibility Tests

| Test | How |
|------|-----|
| Keyboard navigation | Tab through all elements; Enter triggers buttons |
| Screen reader | Enable VoiceOver/NVDA; aria-labels should read correctly |
| Reduced motion | Enable OS reduced motion preference; animations should be instant |
| Focus ring | Tab to any button; blue focus outline should appear |

---

## DevTools Quick Commands

```javascript
// View all stored data
Object.entries(localStorage).filter(([k]) => k.startsWith('dr_'))

// Set streak to 7 for testing
localStorage.setItem('dr_streak', '7'); location.reload();

// Simulate yesterday (test streak increment)
const y = new Date(); y.setDate(y.getDate()-1);
localStorage.setItem('dr_lastActive', JSON.stringify(y.toDateString()));

// Force water goal reached (7 glasses)
localStorage.setItem('dr_water', '7');
localStorage.setItem('dr_waterDate', JSON.stringify(new Date().toDateString()));

// Clear everything
Object.keys(localStorage).filter(k=>k.startsWith('dr_')).forEach(k=>localStorage.removeItem(k));
```

---

## Browser Support

| Browser | Status |
|---------|--------|
| Chrome 90+ | ✅ Full support |
| Firefox 88+ | ✅ Full support |
| Safari 14+ | ✅ Full support |
| Edge 90+ | ✅ Full support |
| IE 11 | ❌ Not supported |

---

## Known Limitations (MVP)

- No push notifications (browser APIs require HTTPS; add via Service Worker for production)
- No cloud sync (by design — offline-first, no login)
- Water count resets daily at midnight (by design)
- Pomodoro count is cumulative, not daily (dots cycle every 4)
