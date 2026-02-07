/**
 * AIModel Storage Adapter
 */

const KEYS = {
  MODEL_ID: 'aiModel.modelId',
  API_KEY: 'aiModel.apiKey'
};

export async function load() {
  const result = await browser.storage.local.get([KEYS.MODEL_ID, KEYS.API_KEY]);
  return {
    modelId: result[KEYS.MODEL_ID] ?? null,
    apiKey: result[KEYS.API_KEY] ?? null
  };
}

export async function save(data) {
  const updates = {};
  if (data.modelId !== undefined) updates[KEYS.MODEL_ID] = data.modelId;
  if (data.apiKey !== undefined) updates[KEYS.API_KEY] = data.apiKey;
  
  if (Object.keys(updates).length > 0) {
    await browser.storage.local.set(updates);
  }
}
