/**
 * AIModel Options UI
 * Thin adapter - just wires DOM to the service
 */

import { AIModelService } from '../service.js';
import { getGroups } from '../catalog.js';
import { UIPreferencesService } from '../../UIPreferences/service.js';

document.addEventListener('DOMContentLoaded', async () => {
  const modelSelect = document.getElementById('model-select');
  const apiKeyInput = document.getElementById('api-key');
  const statusEl = document.getElementById('status');
  const darkModeToggle = document.getElementById('dark-mode');

  const showStatus = (msg = 'Saved.') => {
    statusEl.textContent = msg;
    setTimeout(() => statusEl.textContent = '', 900);
  };

  // Helper function for theme switching (outside DOMContentLoaded)
  const applyTheme = (isDark) => {
  document.body.classList.toggle('light-theme', !isDark);
  console.log('[Options] Theme applied. isDark:', isDark, 'body classes:', document.body.className);
};

  // Populate dropdown
  getGroups().forEach(group => {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.group;
    group.models.forEach(m => {
      optgroup.appendChild(new Option(m.label, m.id));
    });
    modelSelect.appendChild(optgroup);
  });

  // Wait for service to be ready (background script initializes it)
  if (!AIModelService.isReady()) {
    await AIModelService.init();
  }
  if (!UIPreferencesService.isReady()) {
    await UIPreferencesService.init();
  }
  // Render current state
  const state = AIModelService.getState();
  modelSelect.value = state.modelId;
  apiKeyInput.value = state.apiKey ?? '';

  // Render UIPreferences state (THIS WAS MISSING!)
  const uiState = UIPreferencesService.getState();
  darkModeToggle.checked = uiState.darkMode;
  applyTheme(uiState.darkMode);  // ← Apply theme on load

  // Wire events to service
  modelSelect.addEventListener('change', async () => {
    try {
      await AIModelService.setModel(modelSelect.value);
      showStatus();
    } catch (err) {
      showStatus(`Error: ${err.message}`);
    }
  });

  apiKeyInput.addEventListener('change', async () => {
    try {
      await AIModelService.setApiKey(apiKeyInput.value);
      showStatus();
    } catch (err) {
      showStatus(`Error: ${err.message}`);
    }
  });

  // Wire UIPreferences events to service
  darkModeToggle.addEventListener('change', async () => {
    try {
      await UIPreferencesService.setDarkMode(darkModeToggle.checked);
      applyTheme(darkModeToggle.checked);
      showStatus();
    } catch (err) {
      showStatus(`Error: ${err.message}`);
    }
  });

  // Listen to changes from other parts of the extension
  AIModelService.subscribe(event => {
    console.log('[Options] AIModel event:', event);
    
    // If model changed elsewhere, update UI
    if (event.type === 'MODEL_CHANGED') {
      modelSelect.value = event.modelId;
    }
  });

  // Listen to UIPreferences changes
  UIPreferencesService.subscribe(event => {
    console.log('[Options] UIPreferences event:', event);
    
    if (event.type === 'DARK_MODE_CHANGED') {
      darkModeToggle.checked = event.darkMode;
      applyTheme(event.darkMode);
    }
  });

});
