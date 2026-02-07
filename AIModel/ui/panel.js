/**
  AIModel Panel - Domain-specific UI component
*/

import { AIModelService } from '../service.js';
import { getGroups } from '../catalog.js';

export async function mountAIModelPanel() {
  const modelSelect = document.getElementById('ai-model-select');
  const apiKeyInput = document.getElementById('ai-api-key');

  // Populate dropdown
  getGroups().forEach(group => {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.group;
    group.models.forEach(m => {
      optgroup.appendChild(new Option(m.label, m.id));
    });
    modelSelect.appendChild(optgroup);
  });

  // Initialize service
  if (!AIModelService.isReady()) {
    await AIModelService.init();
  }

  // Load state
  const state = AIModelService.getState();
  modelSelect.value = state.modelId;
  apiKeyInput.value = state.apiKey ?? '';

  // Wire events
  modelSelect.addEventListener('change', async () => {
    try {
      await AIModelService.setModel(modelSelect.value);
      window.showStatus?.();
    } catch (err) {
      window.showStatus?.(`Error: ${err.message}`);
    }
  });

  apiKeyInput.addEventListener('change', async () => {
    try {
      await AIModelService.setApiKey(apiKeyInput.value);
      window.showStatus?.();
    } catch (err) {
      window.showStatus?.(`Error: ${err.message}`);
    }
  });

  // Subscribe to changes
  AIModelService.subscribe(event => {
    console.log('[AIModel Panel] Event:', event);
    if (event.type === 'MODEL_CHANGED') {
      modelSelect.value = event.modelId;
    }
  });
}
