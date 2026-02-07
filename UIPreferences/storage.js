/**
 * UIPreferences Storage Adapter
 */

const KEYS = {
  DARK_MODE: 'uiPreferences.darkMode'
};

export async function load() {
  const result = await browser.storage.local.get([KEYS.DARK_MODE]);
  return {
    darkMode: result[KEYS.DARK_MODE] ?? null
  };
}

export async function save(data) {
  const updates = {};
  if (data.darkMode !== undefined) updates[KEYS.DARK_MODE] = data.darkMode;
  
  if (Object.keys(updates).length > 0) {
    await browser.storage.local.set(updates);
  }
}
