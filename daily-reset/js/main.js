/**
 * main.js — Application bootstrap
 *
 * Runs after all scripts are loaded.
 * Initializes all modules and sets up global event listeners.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Boot core app controller
  App.init();

  // Initial hydro render (in case user lands on hydro directly)
  Hydro.render();

  // Focus dots
  Focus.renderDots();

  console.info('[Daily Reset] App initialized successfully.');
});
