/**
 * Shortcuts Panel - Domain-specific UI component
 */

import { ShortcutsService } from '../service.js';

let isRecording = false;

function getModifierSymbol(mod) {
  const symbols = {
    meta: '⌘',
    ctrl: 'Ctrl',
    shift: '⇧',
    alt: '⌥'
  };
  return symbols[mod] || mod;
}

function getKeyDisplay(key) {
  if (key === ' ') return 'Space';
  if (key === 'enter') return 'Enter';
  if (key === 'escape') return 'Esc';
  if (key === 'tab') return 'Tab';
  return key.toUpperCase();
}

function renderShortcut(shortcut, container) {
  container.innerHTML = '';
  
  if (!shortcut) {
    const placeholder = document.createElement('span');
    placeholder.className = 'no-shortcut';
    placeholder.textContent = 'Not set';
    container.appendChild(placeholder);
    return;
  }

  // Render modifier pills
  shortcut.modifiers.forEach(mod => {
    const pill = document.createElement('span');
    pill.className = 'key-pill modifier';
    pill.textContent = getModifierSymbol(mod);
    container.appendChild(pill);
  });

  // Render main key
  const keyPill = document.createElement('span');
  keyPill.className = 'key-pill';
  keyPill.textContent = getKeyDisplay(shortcut.key);
  container.appendChild(keyPill);
}

export async function mountShortcutsPanel() {
  const shortcutDisplay = document.getElementById('shortcut-display');
  const recordBtn = document.getElementById('shortcut-record-btn');
  const removeBtn = document.getElementById('shortcut-remove-btn');

  // Initialize service
  if (!ShortcutsService.isReady()) {
    await ShortcutsService.init();
  }

  // Load state
  const state = ShortcutsService.getState();
  renderShortcut(state.toggleShortcut, shortcutDisplay);
  removeBtn.classList.toggle('hidden', !state.toggleShortcut);

  // Handle key recording
  function handleKeyPress(e) {
    if (!isRecording) return;

    e.preventDefault();
    e.stopPropagation();

    // Ignore modifier-only presses
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
      return;
    }

    const modifiers = [];
    if (e.metaKey) modifiers.push('meta');
    if (e.ctrlKey) modifiers.push('ctrl');
    if (e.shiftKey) modifiers.push('shift');
    if (e.altKey) modifiers.push('alt');

    // Must have at least one modifier
    if (modifiers.length === 0) {
      window.showStatus?.('Shortcut must include a modifier key (Ctrl, Shift, Alt, or Cmd)');
      return;
    }

    const key = e.key.toLowerCase();
    const display = modifiers.map(getModifierSymbol).join('+') + '+' + getKeyDisplay(key);

    const shortcut = {
      key,
      modifiers: modifiers.sort(),
      display
    };

    // Stop recording
    stopRecording();

    // Save shortcut
    ShortcutsService.setShortcut(shortcut)
      .then(() => {
        window.showStatus?.();
      })
      .catch(err => {
        window.showStatus?.(err.message);
      });
  }

  function startRecording() {
    isRecording = true;
    shortcutDisplay.innerHTML = '<span class="recording">Press keys...</span>';
    recordBtn.textContent = 'Cancel';
    recordBtn.classList.add('recording');
    document.addEventListener('keydown', handleKeyPress, true);
  }

  function stopRecording() {
    isRecording = false;
    recordBtn.textContent = 'Record';
    recordBtn.classList.remove('recording');
    document.removeEventListener('keydown', handleKeyPress, true);
  }

  // Record button
  recordBtn.addEventListener('click', () => {
    if (isRecording) {
      stopRecording();
      renderShortcut(ShortcutsService.getShortcut(), shortcutDisplay);
    } else {
      startRecording();
    }
  });

  // Remove button
  removeBtn.addEventListener('click', async () => {
    try {
      await ShortcutsService.clearShortcut();
      window.showStatus?.();
    } catch (err) {
      window.showStatus?.(err.message);
    }
  });

  // Subscribe to changes
  ShortcutsService.subscribe(event => {
    console.log('[Shortcuts Panel] Event:', event);
    if (event.type === 'SHORTCUT_CHANGED') {
      if (!isRecording) {
        renderShortcut(event.shortcut, shortcutDisplay);
      }
      removeBtn.classList.toggle('hidden', !event.shortcut);
      recordBtn.textContent = event.shortcut ? 'Change' : 'Record';
    }
  });
}
