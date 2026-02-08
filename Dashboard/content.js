/**
 * Content Script - Keyboard Shortcut Listener
 */

console.log('[AI Assistant] Content script loaded');

// Get shortcut from background
let savedShortcut = null;

browser.runtime.sendMessage({ action: 'GET_SHORTCUT' })
  .then(response => {
    savedShortcut = response.shortcut;
    console.log('[AI Assistant] Loaded shortcut:', savedShortcut);
  })
  .catch(err => {
    console.error('[AI Assistant] Failed to load shortcut:', err);
  });

// Inject CSS
try {
  const cssLink = document.createElement('link');
  cssLink.rel = 'stylesheet';
  cssLink.href = browser.runtime.getURL('Dashboard/dashboard.css');
  (document.head || document.documentElement).appendChild(cssLink);
  console.log('[AI Assistant] CSS injected');
} catch (err) {
  console.error('[AI Assistant] Failed to inject CSS:', err);
}

// Inject Dashboard JS
try {
  const dashboardScript = document.createElement('script');
  dashboardScript.src = browser.runtime.getURL('Dashboard/dashboard.js');
  dashboardScript.onload = () => {
    console.log('[AI Assistant] Dashboard JS loaded');
  };
  dashboardScript.onerror = (err) => {
    console.error('[AI Assistant] Failed to load dashboard.js:', err);
  };
  (document.head || document.documentElement).appendChild(dashboardScript);
  console.log('[AI Assistant] Dashboard JS script tag added');
} catch (err) {
  console.error('[AI Assistant] Failed to inject dashboard.js:', err);
}

// Listen for keyboard events
document.addEventListener('keydown', (e) => {
  if (!savedShortcut) return;

  if (matchesShortcut(e, savedShortcut)) {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('[AI Assistant] 🔥 Shortcut detected!');
    window.postMessage({ type: 'TOGGLE_AI_DASHBOARD' }, '*');
  }
}, true);

function matchesShortcut(event, shortcut) {
  if (!shortcut) return false;

  const eventKey = event.key.toLowerCase();
  const shortcutKey = shortcut.key.toLowerCase();

  if (eventKey !== shortcutKey) return false;

  const hasCtrl = shortcut.modifiers.includes('ctrl') === event.ctrlKey;
  const hasShift = shortcut.modifiers.includes('shift') === event.shiftKey;
  const hasAlt = shortcut.modifiers.includes('alt') === event.altKey;
  const hasMeta = shortcut.modifiers.includes('meta') === event.metaKey;

  return hasCtrl && hasShift && hasAlt && hasMeta;
}

// Listen for changes to shortcut
browser.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes['shortcuts.toggleAssistant']) {
    savedShortcut = changes['shortcuts.toggleAssistant'].newValue;
    console.log('[AI Assistant] Shortcut updated:', savedShortcut);
  }
});
