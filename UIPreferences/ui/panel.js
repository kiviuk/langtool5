/**
  UIPreferences Panel - Domain-specific UI component
*/

import { UIPreferencesService } from '../service.js';

const applyTheme = (isDark) => {
  document.body.classList.toggle('light-theme', !isDark);
  console.log('[UIPreferences Panel] Theme applied:', isDark ? 'dark' : 'light');
};

export async function mountUIPreferencesPanel() {
  const darkModeToggle = document.getElementById('ui-dark-mode');

  console.log('[UIPreferences Panel] darkModeToggle element:', darkModeToggle); // ✅ ADD THIS

  // Initialize service
  if (!UIPreferencesService.isReady()) {
    await UIPreferencesService.init();
  }

  // Load state
  const state = UIPreferencesService.getState();
  console.log('[UIPreferences Panel] Initial state:', state); // ✅ ADD THIS

  darkModeToggle.checked = state.darkMode;
  applyTheme(state.darkMode);

  // Wire events
  darkModeToggle.addEventListener('change', async () => {

    console.log('[UIPreferences Panel] Toggle changed to:', darkModeToggle.checked); // ✅ ADD THIS
    try {
      await UIPreferencesService.setDarkMode(darkModeToggle.checked);
      applyTheme(darkModeToggle.checked);
      window.showStatus?.();
    } catch (err) {
      window.showStatus?.(`Error: ${err.message}`);
    }
  });

  // Subscribe to changes
  UIPreferencesService.subscribe(event => {
    console.log('[UIPreferences Panel] Event:', event);
    if (event.type === 'DARK_MODE_CHANGED') {
      darkModeToggle.checked = event.darkMode;
      applyTheme(event.darkMode);
    }
  });
}
