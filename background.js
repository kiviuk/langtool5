/**
 * Background Script - Initializes Services
 */

import { AIModelService } from './AIModel/service.js';
import { ShortcutsService } from './Shortcuts/service.js'; // ✅ Add this
import { UIPreferencesService } from './UIPreferences/service.js'; // ✅ ADD

console.log('[Background] Loading...');

// Initialize the AIModel service once
await AIModelService.init();
await ShortcutsService.init(); // ✅ Add this
await UIPreferencesService.init(); // ✅ ADD

// Subscribe to changes
AIModelService.subscribe(event => {
  console.log('[Background] AIModel event:', event);
  console.log('[Background] event.type =', event.type);  // ← Just add this line
  console.log('[Background] Is MODEL_CHANGED?', event.type === 'MODEL_CHANGED');  // ← And this
  
  // Example: Update badge when model changes
  if (event.type === 'MODEL_CHANGED') {

    console.log('[Background] Inside if block');  // ← And this
    browser.browserAction.setBadgeText({ text: '✓' });
    setTimeout(() => {
      browser.browserAction.setBadgeText({ text: '' });
    }, 2000);
  }
});

// Example: Expose to content scripts via messaging
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'GET_MODEL') {
    sendResponse({ modelId: AIModelService.getModelId() });
  }
  
  if (message.action === 'GET_API_KEY') {
    sendResponse({ apiKey: AIModelService.getApiKey() });
  }
  
  // ✅ Add shortcut query
  if (message.action === 'GET_SHORTCUT') {
    sendResponse({ shortcut: ShortcutsService.getShortcut() });
  }

  // ✅ ADD THIS:
  if (message.action === 'GET_DARK_MODE') {
    sendResponse({ darkMode: UIPreferencesService.isDarkMode() });
  }

  return true;
});

console.log('[Background] Ready. Current model:', AIModelService.getModelId());
