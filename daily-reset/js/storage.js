/**
 * storage.js — LocalStorage abstraction layer
 *
 * Provides a typed, error-safe API over localStorage.
 * All app state that must survive page reloads goes through here.
 *
 * Schema:
 *   dr_streak      : number  — day streak count
 *   dr_lastActive  : string  — last active date (toDateString)
 *   dr_totalResets : number  — total mood selections ever
 *   dr_water       : number  — today's glass count (0-8)
 *   dr_waterDate   : string  — date water count belongs to
 *   dr_pom         : number  — total completed pomodoros (mod 4 for display)
 *   dr_lastMood    : string  — last selected mood
 *   dr_focusTotal  : number  — cumulative focus minutes
 */

const Storage = (() => {
  const PREFIX = 'dr_';

  /** Raw get with JSON parse */
  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  /** Raw set with JSON stringify */
  function set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage write failed:', e);
    }
  }

  /** Remove a key */
  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  /** Clear all app data */
  function clearAll() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k));
  }

  // ── Typed accessors ────────────────────────────────────────

  const streak = {
    get:  ()    => get('streak', 0),
    set:  (n)   => set('streak', n),
    inc:  ()    => set('streak', get('streak', 0) + 1),
  };

  const lastActive = {
    get: ()  => get('lastActive', null),
    set: (d) => set('lastActive', d),
  };

  const totalResets = {
    get: ()  => get('totalResets', 0),
    inc: ()  => set('totalResets', get('totalResets', 0) + 1),
  };

  const water = {
    /** Returns today's count, resets if date changed */
    get() {
      const saved = get('waterDate', null);
      const today = new Date().toDateString();
      if (saved !== today) {
        set('waterDate', today);
        set('water', 0);
        return 0;
      }
      return get('water', 0);
    },
    set: (n) => {
      set('waterDate', new Date().toDateString());
      set('water', Math.max(0, Math.min(8, n)));
    },
    inc() {
      const n = this.get();
      this.set(n + 1);
      return this.get();
    },
    dec() {
      const n = this.get();
      this.set(n - 1);
      return this.get();
    },
  };

  const pom = {
    get:  ()  => get('pom', 0),
    inc:  ()  => { set('pom', get('pom', 0) + 1); },
  };

  const lastMood = {
    get: ()  => get('lastMood', null),
    set: (m) => set('lastMood', m),
  };

  const focusTotal = {
    get:     ()  => get('focusTotal', 0),
    addMins: (n) => set('focusTotal', get('focusTotal', 0) + n),
  };

  return {
    get, set, remove, clearAll,
    streak, lastActive, totalResets,
    water, pom, lastMood, focusTotal,
  };
})();
