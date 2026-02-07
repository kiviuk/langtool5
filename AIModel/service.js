/**
 * AIModel Service - Single Source of Truth (Per Process)
 * Handles cross-process synchronization internally
 */

import { DEFAULT_MODEL_ID, exists } from './catalog.js';
import * as storage from './storage.js';

// Single state object (not per-instance)
const state = {
  modelId: DEFAULT_MODEL_ID,
  apiKey: null,
  ready: false
};

const subscribers = [];

const notify = (event) => {
  subscribers.forEach(fn => {
    try {
      fn(event);
    } catch (err) {
      console.error('[AIModel] Subscriber error:', err);
    }
  });
};

// ═══════════════════════════════════════════
// SELF-SYNCHRONIZATION (Hidden Implementation Detail)
// ═══════════════════════════════════════════

// In the storage.onChanged listener:
browser.storage.onChanged.addListener((changes, area) => {
  console.log('[AIModel] storage.onChanged fired:', { area, changes }); // ← ADD THIS
  
  if (area !== 'local') return;

  const modelChange = changes['aiModel.modelId'];
  const keyChange = changes['aiModel.apiKey'];

  console.log('[AIModel] Processing changes:', { modelChange, keyChange }); // ← ADD THIS

  if (modelChange && modelChange.newValue !== state.modelId) {
    const prev = state.modelId;
    state.modelId = modelChange.newValue;
    console.log('[AIModel] Model synced from storage:', state.modelId);
    notify({ type: 'MODEL_CHANGED', modelId: state.modelId, prev });
  }

  if (keyChange && keyChange.newValue !== state.apiKey) {
    state.apiKey = keyChange.newValue;
    console.log('[AIModel] API key synced from storage');
    notify({ type: 'API_KEY_CHANGED' });
  }
});

// ═══════════════════════════════════════════
// Public API
// ═══════════════════════════════════════════

export const AIModelService = {
  
  async init() {
    if (state.ready) {
      console.warn('[AIModel] Service already initialized');
      return;
    }

    const persisted = await storage.load();
    state.modelId = persisted.modelId ?? DEFAULT_MODEL_ID;
    state.apiKey = persisted.apiKey ?? null;
    state.ready = true;

    notify({ type: 'INITIALIZED', modelId: state.modelId });
    console.log('[AIModel] Service initialized:', state.modelId);
  },

  async setModel(modelId) {
    if (!state.ready) throw new Error('Service not initialized');
    if (!exists(modelId)) throw new Error(`Invalid model: ${modelId}`);

    const prev = state.modelId;
    state.modelId = modelId;
    
    await storage.save({ modelId });
    notify({ type: 'MODEL_CHANGED', modelId, prev });
  },

  async setApiKey(apiKey) {
    if (!state.ready) throw new Error('Service not initialized');

    const normalized = apiKey?.trim() || null;

    // Domain validation
    if (normalized && !normalized.startsWith('sk-or-')) {
      throw new Error('API key must start with sk-or-');
    }

    state.apiKey = normalized;
    
    await storage.save({ apiKey: normalized });
    notify({ type: 'API_KEY_CHANGED' });
  },

  // Queries
  getModelId() {
    return state.modelId;
  },

  getApiKey() {
    return state.apiKey;
  },

  getState() {
    return { ...state };
  },

  isReady() {
    return state.ready;
  },

  // Events
  subscribe(fn) {
    subscribers.push(fn);
    return () => {
      const index = subscribers.indexOf(fn);
      if (index > -1) subscribers.splice(index, 1);
    };
  }
};
