/**
 * UIPreferences Service - Single Source of Truth (Per Process)
 */

import * as storage from './storage.js';

const state = {
  darkMode: true,
  ready: false
};

const subscribers = [];

const notify = (event) => {
  subscribers.forEach(fn => {
    try {
      fn(event);
    } catch (err) {
      console.error('[UIPreferences] Subscriber error:', err);
    }
  });
};

// Self-synchronization
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;

  const darkModeChange = changes['uiPreferences.darkMode'];

  if (darkModeChange && darkModeChange.newValue !== state.darkMode) {
    state.darkMode = darkModeChange.newValue;
    console.log('[UIPreferences] Dark mode synced from storage:', state.darkMode);
    notify({ type: 'DARK_MODE_CHANGED', darkMode: state.darkMode });
  }
});

export const UIPreferencesService = {
  
  async init() {
    if (state.ready) {
      console.warn('[UIPreferences] Service already initialized');
      return;
    }

    const persisted = await storage.load();
    state.darkMode = persisted.darkMode ?? true;
    state.ready = true;

    notify({ type: 'INITIALIZED', darkMode: state.darkMode });
    console.log('[UIPreferences] Service initialized. Dark mode:', state.darkMode);
  },

  async setDarkMode(enabled) {
    if (!state.ready) throw new Error('Service not initialized');

    const normalized = Boolean(enabled);
    state.darkMode = normalized;
    
    await storage.save({ darkMode: normalized });
    notify({ type: 'DARK_MODE_CHANGED', darkMode: normalized });
  },

  isDarkMode() {
    return state.darkMode;
  },

  getState() {
    return { ...state };
  },

  isReady() {
    return state.ready;
  },

  subscribe(fn) {
    subscribers.push(fn);
    return () => {
      const index = subscribers.indexOf(fn);
      if (index > -1) subscribers.splice(index, 1);
    };
  }
};
