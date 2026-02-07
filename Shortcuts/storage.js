/**
 * Shortcuts Storage Adapter
 */

const KEYS = {
  TOGGLE_SHORTCUT: 'shortcuts.toggleAssistant'
};

export async function load() {
  const result = await browser.storage.local.get([KEYS.TOGGLE_SHORTCUT]);
  return {
    toggleShortcut: result[KEYS.TOGGLE_SHORTCUT] ?? null
  };
}

export async function save(data) {
  const updates = {};
  if (data.toggleShortcut !== undefined) {
    updates[KEYS.TOGGLE_SHORTCUT] = data.toggleShortcut;
  }
  
  if (Object.keys(updates).length > 0) {
    await browser.storage.local.set(updates);
  }
}
