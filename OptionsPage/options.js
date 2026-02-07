/**
  Options Page - Aggregate Root
  Orchestrates multiple domain panels without knowing their internals
*/

import { mountAIModelPanel } from '../AIModel/ui/panel.js';
import { mountUIPreferencesPanel } from '../UIPreferences/ui/panel.js';
import { mountShortcutsPanel } from '../Shortcuts/ui/panel.js'; // ✅ Add this

document.addEventListener('DOMContentLoaded', async () => {
  const statusEl = document.getElementById('status');

  // Shared status helper (available to all panels via window)
  window.showStatus = (msg = 'Saved.') => {
    statusEl.textContent = msg;
    setTimeout(() => statusEl.textContent = '', 900);
  };

  // Mount all domain panels (order doesn't matter)
  await Promise.all([
    mountUIPreferencesPanel(),
    mountAIModelPanel(),
    mountShortcutsPanel() // ✅ Add this
  ]);

  console.log('[Options] All panels mounted');
});
