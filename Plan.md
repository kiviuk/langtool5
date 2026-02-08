This comprehensive plan documents:

✅ Vision: Private LanguageTool clone
✅ Architecture: DDD structure with all domains
✅ 8 Implementation Phases: From foundation to polish
✅ UI Mockup: Text-based layout of the dashboard
✅ Testing Strategy: Manual checklist + edge cases
✅ Current Status: Phase 1 complete, Phase 2 next

📍 Where We Are Now:

Phase 1: Foundation ✅ COMPLETE

    UIPreferences, AIModel, Shortcuts domains working
    Options page fully functional

Phase 2: Keyboard Shortcut Activation ← NEXT

    Make the shortcut actually toggle a placeholder dashboard
    Inject empty floating panel into web pages

🎯 Ready to start Phase 2?

I can implement:

    Content script that listens for the shortcut
    Placeholder dashboard (empty floating div)
    Toggle show/hide functionality

Should we proceed? 🚀
Make these code changes?

# AI Writing Assistant - Implementation Plan

## 🎯 Vision
Build a private clone of LanguageTool - a writing assistant browser extension that provides real-time grammar corrections, rephrasing suggestions, and synonym recommendations.

---

## 📋 Core Features

### 1. **Dashboard UI**
- Floating/docked panel that can be toggled via keyboard shortcut
- **Left Column**: Errors & Suggestions
  - Grammar/spelling corrections (each in a row)
  - Rephrasing alternatives (each in a row)
  - Click to replace text
- **Right Column**: Synonyms
  - Words detected in text with synonym suggestions
  - Click to replace word
- **Special Interaction**: Double-click any word → fetch synonyms for that word only

### 2. **Background Text Capture**
- Extension monitors all text input fields (regardless of dashboard state)
- Continuously sends text to AI gateway for analysis
- Results stored in `browser.storage.local` for reactive updates

### 3. **Keyboard Shortcut**
- User-configurable shortcut (e.g., `Ctrl+Shift+K`)
- Toggles dashboard visibility (open/close)
- Works on any webpage

---

## 🏗️ Architecture (Domain-Driven Design)

### **Existing Domains:**

UIPreferences/ - Dark/Light mode, appearance settings AIModel/ - Model selection, API key management Shortcuts/ - Keyboard shortcut recording/storage
Code


### **Domains to Build:**

#### **TextCapture/** (Content Script Domain)
- **Responsibility**: Monitor text fields, detect changes, send to background
- **Files**:
  - `detector.js` - Identify text input fields
  - `monitor.js` - Track cursor position, selection, typing
  - `bridge.js` - Send text to background script

#### **AICompletion/** (Background Domain)
- **Responsibility**: Call OpenRouter API, parse results, store in storage
- **Files**:
  - `storage.js` - Persist analysis results
  - `service.js` - Orchestration, caching, retry logic
  - `api.js` - HTTP calls to OpenRouter
  - `parser.js` - Parse JSON responses
  - `prompts.js` - System/user prompt templates

#### **Dashboard/** (Content Script UI Domain)
- **Responsibility**: Render floating panel, handle user interactions
- **Files**:
  - `ui/dashboard.html` - Panel structure (injected into page)
  - `ui/dashboard.css` - Styling (matches page theme)
  - `ui/dashboard.js` - Event handlers, rendering
  - `service.js` - State management, text replacement logic

---

## 🚀 Implementation Phases

### **Phase 1: Foundation** ✅ (COMPLETE)
- [x] UIPreferences domain (dark mode)
- [x] AIModel domain (API key, model selection)
- [x] Shortcuts domain (keyboard shortcut recording)
- [x] Options page integration

---

### **Phase 2: Keyboard Shortcut Activation** (NEXT)
**Goal**: User presses shortcut → Dashboard toggles visibility

#### Tasks:
1. **Content Script Listener**
   - Create `content.js` that listens for keyboard events
   - Match against stored shortcut from `ShortcutsService`
   - Emit `TOGGLE_DASHBOARD` event

2. **Dashboard Stub**
   - Create empty dashboard that can be shown/hidden
   - Inject into page as a floating div
   - Position: bottom-right corner (like LanguageTool)
   - Initial content: "Dashboard (placeholder)"

3. **Browser Action Badge**
   - Show indicator when dashboard is open
   - Update badge text/color

**Success Criteria**: User presses shortcut → placeholder dashboard appears/disappears

---

### **Phase 3: Text Capture** 
**Goal**: Extension detects text input and sends to background

#### Tasks:
1. **Field Detection** (`TextCapture/detector.js`)
   - Identify `<textarea>`, `<input type="text">`, `contenteditable` elements
   - Listen for focus/blur events

2. **Change Monitoring** (`TextCapture/monitor.js`)
   - Debounced text change detection (wait 800ms after typing stops)
   - Track cursor position and selection
   - Detect double-click on words

3. **Message Bridge** (`TextCapture/bridge.js`)
   - Send text to background: `{ action: 'ANALYZE_TEXT', text: '...' }`
   - Send double-click word: `{ action: 'GET_SYNONYMS', word: '...' }`

**Success Criteria**: Typing in any text field → logs "Text sent to background: ..."

---

### **Phase 4: AI Backend Integration**
**Goal**: Background receives text → calls OpenRouter → stores result

#### Tasks:
1. **AICompletion Domain Structure**
   - `storage.js` - Keys: `aiCompletion.lastResult`, `aiCompletion.pending`
   - `prompts.js` - System prompts (full analysis vs synonyms-only)
   - `api.js` - Fetch call to OpenRouter
   - `parser.js` - Extract JSON from response
   - `service.js` - Orchestrate flow, cache results

2. **Background Message Handlers**
   ```javascript
   // background.js
   browser.runtime.onMessage.addListener(async (msg) => {
     if (msg.action === 'ANALYZE_TEXT') {
       await AICompletionService.analyzeText(msg.text);
     }
     if (msg.action === 'GET_SYNONYMS') {
       await AICompletionService.getSynonyms(msg.word);
     }
   });

    Storage Sync
        Save results to browser.storage.local
        Emit storage.onChanged events
        Content script listens and updates dashboard

Success Criteria: Type text → API call visible in Network tab → result logged
Phase 5: Dashboard UI - Left Column

Goal: Display corrections and rephrasing suggestions
Tasks:

    HTML Structure (Dashboard/ui/dashboard.html)
    HTML

    <div class="ai-dashboard">
      <div class="column left">
        <div class="section corrections"></div>
        <div class="section rephrasing"></div>
      </div>
      <div class="column right">
        <div class="section synonyms"></div>
      </div>
    </div>

    Render Corrections (Dashboard/ui/dashboard.js)
        Subscribe to storage.onChanged for aiCompletion.lastResult
        Render each correction as a clickable card:
        Code

        [❌] "their" → "there"
        Grammar: Possessive vs location

    Render Rephrasing
        Show original text + alternatives:
        Code

        [📝] "in order to" → "to"
        More concise phrasing

Success Criteria: Dashboard shows live suggestions as user types
Phase 6: Dashboard UI - Right Column

Goal: Display synonyms for detected words
Tasks:

    Render Synonyms
        Parse vocabulary array from AI result
        Display as clickable pills:
        Code

        "important" 
        → crucial | vital | significant

    Double-Click Handler
        Listen for dblclick events on text fields
        Get word under cursor
        Send GET_SYNONYMS message
        Show loading state in right column

Success Criteria: Double-click word → synonyms appear in right column
Phase 7: Text Replacement

Goal: Click suggestion → replace text in input field
Tasks:

    Replacement Engine (Dashboard/service.js)
        Store reference to active text field
        Track cursor position before replacement
        Methods:
            replaceCorrection(original, suggestion)
            replaceWord(word, synonym)

    Click Handlers
        Add event listeners to all suggestion cards
        Find matching text in active field
        Replace and restore cursor position

    Edge Cases
        Multiple occurrences of same word
        Text changed since analysis
        Field lost focus

Success Criteria: Click suggestion → text updates in input field
Phase 8: Polish & UX

Goal: Production-ready experience
Tasks:

    Visual Design
        Match LanguageTool's card-based layout
        Smooth animations (slide in/out)
        Responsive to page zoom
        Dark mode support

    Loading States
        Show spinner while API call in progress
        "No issues found" empty state
        Error handling UI

    Positioning
        Draggable dashboard
        Remember position in storage
        Avoid covering text field

    Performance
        Debouncing (800ms default, configurable)
        Cache recent checks (60s TTL)
        Cancel in-flight requests

Success Criteria: Feels polished, fast, and bug-free
🔧 Technical Decisions
Content Script Injection Strategy

    Use content_scripts in manifest for <all_urls>
    Inject dashboard HTML dynamically (not in page DOM initially)
    Use Shadow DOM to isolate CSS

Message Passing

    Content → Background: browser.runtime.sendMessage()
    Background → Content: browser.tabs.sendMessage()
    Cross-context sync: browser.storage.onChanged

Keyboard Shortcut Implementation

    Not using browser.commands (limited to 4 shortcuts, can't be dynamic)
    Using keydown listener in content script + stored shortcut object
    Allows user-configurable shortcuts

API Rate Limiting

    Cache results for 60 seconds
    Don't send requests for text < 10 characters (configurable)
    Debounce typing (800ms)

📦 File Structure (Final)
Code

ai-writing-assistant/
├── manifest.json
├── background.html
├── background.js                 # Service initialization, message router
│
├── OptionsPage/
│   ├── options.html
│   ├── options.css
│   └── options.js
│
├── AIModel/
│   ├── catalog.js
│   ├── service.js
│   ├── storage.js
│   └── ui/panel.js
│
├── UIPreferences/
│   ├── service.js
│   ├── storage.js
│   └── ui/panel.js
│
├── Shortcuts/
│   ├── service.js
│   ├── storage.js
│   └── ui/panel.js
│
├── AICompletion/                 # NEW
│   ├── service.js
│   ├── storage.js
│   ├── api.js
│   ├── parser.js
│   └── prompts.js
│
├── TextCapture/                  # NEW
│   ├── detector.js
│   ├── monitor.js
│   └── bridge.js
│
├── Dashboard/                    # NEW
│   ├── service.js
│   ├── ui/
│   │   ├── dashboard.html
│   │   ├── dashboard.css
│   │   └── dashboard.js
│
├── content-bridge.js             # Entry point
└── content.js                    # Main content script

🎨 UI Mockup (Text Description)
Code

┌─────────────────────────────────────────────┐
│  AI Writing Assistant              [×]      │
├──────────────────┬──────────────────────────┤
│ CORRECTIONS      │ SYNONYMS                 │
├──────────────────┼──────────────────────────┤
│ [❌] their → there│ 📚 important            │
│ Grammar          │   → crucial              │
│                  │   → vital                │
├──────────────────┤   → significant          │
│ [📝] in order to │                          │
│   → to           │ 🎯 achieve               │
│   → for          │   → accomplish           │
│   Conciseness    │   → attain               │
├──────────────────┴──────────────────────────┤
│ [i] Analyzed with GPT-4o-mini     [⚙]      │
└─────────────────────────────────────────────┘

🧪 Testing Strategy
Manual Testing Checklist

    Options page: All settings save/load correctly
    Shortcut: Records and displays properly
    Shortcut: Triggers dashboard toggle on web pages
    Text capture: Detects typing in <input>, <textarea>, contenteditable
    API: Calls OpenRouter successfully
    Dashboard: Shows corrections, rephrasing, synonyms
    Replacement: Clicking suggestion updates text field
    Double-click: Shows synonyms for selected word
    Dark mode: Dashboard adapts to theme

Edge Cases

    Multiple text fields on same page
    Rapid typing (debouncing works)
    API errors (shows user-friendly message)
    Empty text (doesn't make API call)
    Very long text (truncate or warn)
    Extension reload while dashboard open

📚 Reference
LanguageTool Features to Replicate

    ✅ Floating dashboard
    ✅ Grammar/spelling corrections
    ✅ Rephrasing suggestions
    ✅ Synonym recommendations
    ✅ Click to replace
    ✅ Keyboard shortcut toggle

Features NOT in Scope (v1)

    ❌ Inline underlines in text fields
    ❌ Browser extension popup
    ❌ Multi-language support
    ❌ Custom dictionary
    ❌ Goal tracking (word count, reading time)

🚦 Current Status

Phase: 1 (Foundation) ✅ COMPLETE
Next: Phase 2 (Keyboard Shortcut Activation)
📝 Notes

    This extension uses OpenRouter as the AI gateway (supports OpenAI, Anthropic, etc.)
    Current architecture follows Domain-Driven Design principles
    Each domain is self-contained with service.js, storage.js, and optional ui/
    Services use event subscribers for cross-context synchronization

