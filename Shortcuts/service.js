/**
 * Shortcuts Service - Single Source of Truth
 */

import * as storage from './storage.js';

const state = {
  toggleShortcut: null, // { key: "k", modifiers: ["ctrl", "shift"], display: "Ctrl+Shift+K" }
  ready: false
};

const subscribers = [];

const notify = (event) => {
  subscribers.forEach(fn => {
    try {
      fn(event);
    } catch (err) {
      console.error('[Shortcuts] Subscriber error:', err);
    }
  });
};

// Self-synchronization
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;

  const shortcutChange = changes['shortcuts.toggleAssistant'];

  if (shortcutChange) {
    state.toggleShortcut = shortcutChange.newValue ?? null;
    console.log('[Shortcuts] Shortcut synced from storage:', state.toggleShortcut);
    notify({ type: 'SHORTCUT_CHANGED', shortcut: state.toggleShortcut });
  }
});

export const ShortcutsService = {
  
  async init() {
    if (state.ready) {
      console.warn('[Shortcuts] Service already initialized');
      return;
    }

    const persisted = await storage.load();
    state.toggleShortcut = persisted.toggleShortcut ?? null;
    state.ready = true;

    notify({ type: 'INITIALIZED', shortcut: state.toggleShortcut });
    console.log('[Shortcuts] Service initialized:', state.toggleShortcut);
  },

  async setShortcut(shortcut) {
    if (!state.ready) throw new Error('Service not initialized');

    // Validation: Must have at least one modifier
    if (shortcut && (!shortcut.modifiers || shortcut.modifiers.length === 0)) {
      throw new Error('Shortcut must include at least one modifier key');
    }

    state.toggleShortcut = shortcut;
    await storage.save({ toggleShortcut: shortcut });
    notify({ type: 'SHORTCUT_CHANGED', shortcut });
  },

  async clearShortcut() {
    if (!state.ready) throw new Error('Service not initialized');

    state.toggleShortcut = null;
    await storage.save({ toggleShortcut: null });
    notify({ type: 'SHORTCUT_CHANGED', shortcut: null });
  },

  getShortcut() {
    return state.toggleShortcut;
  },

  // Check if a keyboard event matches the stored shortcut
  matches(event) {
    if (!state.toggleShortcut) return false;

    const { key, modifiers } = state.toggleShortcut;
    const eventKey = event.key.toLowerCase();
    
    const hasCtrl = modifiers.includes('ctrl') === event.ctrlKey;
    const hasShift = modifiers.includes('shift') === event.shiftKey;
    const hasAlt = modifiers.includes('alt') === event.altKey;
    const hasMeta = modifiers.includes('meta') === event.metaKey;

    return eventKey === key && hasCtrl && hasShift && hasAlt && hasMeta;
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
