# AI Text Observer - Agent Guidelines

## Project Overview

AI Text Observer is a Firefox browser extension (Manifest V2) that provides AI-powered text assistance through keyboard shortcuts. It integrates with OpenRouter API to allow users to select and configure AI models.

## Architecture

### Domain-Driven Module Structure

The codebase follows a **modular domain-driven architecture** with clear separation of concerns:

```
/DomainName/
├── service.js      # Business logic, state management, pub/sub
├── storage.js      # Persistence adapter for browser.storage
├── catalog.js      # (if needed) Constants, configurations, model definitions
└── ui/
    └── panel.js    # UI component for options page
```

### Current Domains

1. **AIModel** - AI model selection and API key management
2. **Shortcuts** - Keyboard shortcut configuration
3. **UIPreferences** - UI theming (dark/light mode)

### Service Pattern

Each domain implements a singleton service with:

- **State management**: Single source of truth per process
- **Self-synchronization**: Listens to `browser.storage.onChanged` for cross-process sync
- **Pub/Sub**: Event-driven with `subscribe()` method
- **Async init**: Must be initialized before use

```javascript
// Service structure example
const state = { ready: false, /* domain state */ };
const subscribers = [];

export const ServiceName = {
  async init() { /* load from storage */ },
  async setX(value) { /* update state + storage + notify */ },
  getX() { return state.x; },
  subscribe(fn) { subscribers.push(fn); }
};
```

### Storage Keys

Follow the pattern: `domainName.propertyName`

- `aiModel.modelId`
- `aiModel.apiKey`
- `shortcuts.toggleAssistant`
- `uiPreferences.darkMode`

## File Structure

```
/
├── manifest.json              # Extension manifest (MV2)
├── background.html            # Background page entry
├── background.js              # Service initialization
├── icons/                     # Extension icons (16, 32, 48, 96, 128px)
├── OptionsPage/
│   ├── options.html           # Settings page markup
│   ├── options.css            # Settings styles (theming supported)
│   └── options.js             # Aggregates all domain panels
├── AIModel/
│   ├── catalog.js             # Available models catalog
│   ├── service.js             # Model state & API key management
│   ├── storage.js             # Storage adapter
│   └── ui/panel.js            # Model selection UI
├── Shortcuts/
│   ├── service.js             # Shortcut state management
│   ├── storage.js             # Storage adapter
│   └── ui/panel.js            # Key recording UI
└── UIPreferences/
    ├── service.js             # Theme state management
    ├── storage.js             # Storage adapter
    └── ui/panel.js            # Theme toggle UI
```

## Conventions

### Code Style

- **ES6 modules**: Use `import/export` syntax
- **Async/await**: Prefer over promises
- **Camel case**: `serviceName`, `functionName`
- **Constants**: UPPER_SNAKE_CASE for true constants
- **Private state**: Module-level const, not exported
- **Comments**: Use `//` for single-line, `/* */` for JSDoc

### Error Handling

- Validate inputs in service methods
- Throw descriptive errors
- Catch at UI layer and show status via `window.showStatus()`

```javascript
async setModel(modelId) {
  if (!state.ready) throw new Error('Service not initialized');
  if (!exists(modelId)) throw new Error(`Invalid model: ${modelId}`);
  // ...
}
```

### Event Types

Standard event types across services:
- `INITIALIZED` - Service finished loading persisted state
- `*_CHANGED` - State was modified (e.g., `MODEL_CHANGED`, `DARK_MODE_CHANGED`)

### Logging

Use prefixed console logs for debugging:
```javascript
console.log('[DomainName] Message:', value);
```

## Development Guidelines

### Adding a New Domain

1. Create folder `/NewDomain/`
2. Create `storage.js` with load/save functions
3. Create `service.js` following the service pattern
4. Create `ui/panel.js` with `mountNewDomainPanel()` function
5. Add to `OptionsPage/options.js` aggregation
6. Initialize in `background.js` if needed

### UI Panel Integration

Panels are mounted asynchronously in `options.js`:

```javascript
import { mountNewDomainPanel } from '../NewDomain/ui/panel.js';

await Promise.all([
  mountUIPreferencesPanel(),
  mountAIModelPanel(),
  mountShortcutsPanel(),
  mountNewDomainPanel()  // Add here
]);
```

### Message Passing

For content scripts or popup communication, add handlers in `background.js`:

```javascript
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'GET_SOMETHING') {
    sendResponse({ value: Service.getValue() });
  }
  return true;
});
```

## Testing Commands

No automated test suite is currently configured. Manual testing:

1. Load extension in Firefox (about:debugging)
2. Open Options page via toolbar icon
3. Test each domain:
   - Toggle dark mode
   - Select different AI models
   - Set/clear keyboard shortcuts
4. Verify state persists across reloads
5. Verify badge appears briefly when changing model

## Key Technologies

- **Firefox Extension API** (Manifest V2)
- **ES6 Modules** (native browser support)
- **Browser Storage API** (`browser.storage.local`)
- **OpenRouter API** (for AI model integration)

## Important Notes

- Extension uses Manifest V2 (not V3) for Firefox compatibility
- Services must be initialized before use (`service.init()`)
- State automatically syncs across all extension contexts via storage events
- Options page uses shared `window.showStatus()` helper for feedback
- CSS variables handle theming with `.light-theme` class toggle
