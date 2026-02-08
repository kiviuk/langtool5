/**
 * Dashboard Logic - AI Writing Assistant
 */

console.log('[Dashboard.js] Script starting to execute...');

// Dummy data for testing
const DUMMY_DATA = {
  corrections: [
    {
      original: "recieve",
      suggestion: "receive",
      explanation: "Common spelling mistake",
      type: "spelling"
    },
    {
      original: "You was wrong",
      suggestion: "You were wrong",
      explanation: "Subject-verb agreement",
      type: "grammar"
    },
    {
      original: "in order to",
      suggestion: "to",
      explanation: "More concise phrasing",
      type: "clarity"
    }
  ],
  rephrasing: [
    {
      original: "This helps to engage the readers effectively",
      alternatives: [
        "This engages readers effectively",
        "This draws readers' attention",
        "This captures reader interest"
      ]
    }
  ],
  vocabulary: [
    {
      word: "manage",
      synonym: "administer",
      symbol: "??",
      context: "Used in formal business contexts"
    },
    {
      word: "assess",
      synonym: "evaluate",
      symbol: "???",
      context: "More precise and analytical"
    },
    {
      word: "manipulate",
      synonym: "control",
      symbol: "???",
      context: "Less negative connotation"
    }
  ]
};

class AIDashboard {
  constructor() {
    this.container = null;
    this.isVisible = false;
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };
  }

  inject() {
    if (this.container) return;

    // Create container
    this.container = document.createElement('div');
    this.container.className = 'ai-writing-suggestions';
    this.container.innerHTML = this.getHTML();
    document.body.appendChild(this.container);

    // Position dashboard (center-right of viewport)
    this.container.style.top = '100px';
    this.container.style.right = '50px';

    // Wire up events
    this.setupEventListeners();

    // Render dummy data
    this.render(DUMMY_DATA);

    console.log('[Dashboard] Injected into page');
  }

  getHTML() {
    return `
      <div class="ai-popup-header">
        <div class="ai-header-title">Writing Intelligence</div>
        <div>
          <button class="ai-refresh-btn" title="Refresh">?</button>
          <button class="ai-close-btn" title="Close">?</button>
        </div>
      </div>

      <div class="ai-main-wrapper">
        <div class="ai-col-left" id="ai-left-col">
          <div class="empty-state">No suggestions yet</div>
        </div>
        <div class="ai-col-right" id="ai-right-col">
          <div class="empty-state">No vocabulary suggestions</div>
        </div>
      </div>

      <div class="ai-model-section">
        <span class="ai-model-indicator">Currently using:</span>
        <span class="ai-current-model">GPT-4o Mini</span>
        <a href="#" class="ai-settings-link">More models in settings </a>
      </div>
    `;
  }

  setupEventListeners() {
    const header = this.container.querySelector('.ai-popup-header');
    const closeBtn = this.container.querySelector('.ai-close-btn');
    const refreshBtn = this.container.querySelector('.ai-refresh-btn');

    // Close button
    closeBtn.addEventListener('click', () => this.hide());

    // Refresh button
    refreshBtn.addEventListener('click', () => {
      console.log('[Dashboard] Refresh clicked');
      // TODO: Trigger new AI analysis
    });

    // Dragging
    header.addEventListener('mousedown', (e) => this.startDrag(e));
    document.addEventListener('mousemove', (e) => this.drag(e));
    document.addEventListener('mouseup', () => this.stopDrag());
  }

  startDrag(e) {
    this.isDragging = true;
    const rect = this.container.getBoundingClientRect();
    this.dragOffset.x = e.clientX - rect.left;
    this.dragOffset.y = e.clientY - rect.top;
    this.container.querySelector('.ai-popup-header').classList.add('draggable-header');
  }

  drag(e) {
    if (!this.isDragging) return;

    const x = e.clientX - this.dragOffset.x;
    const y = e.clientY - this.dragOffset.y;

    this.container.style.left = `${x}px`;
    this.container.style.top = `${y}px`;
    this.container.style.right = 'auto';
  }

  stopDrag() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.container.querySelector('.ai-popup-header').classList.remove('draggable-header');
  }

  render(data) {
    const leftCol = this.container.querySelector('#ai-left-col');
    const rightCol = this.container.querySelector('#ai-right-col');

    leftCol.innerHTML = '';
    rightCol.innerHTML = '';

    // Render corrections
    if (data.corrections && data.corrections.length > 0) {
      const section = document.createElement('div');
      section.className = 'suggestion-section';
      section.innerHTML = '<div class="section-title">Corrections</div>';

      data.corrections.forEach(item => {
        const card = this.createCorrectionCard(item);
        section.appendChild(card);
      });

      leftCol.appendChild(section);
    }

    // Render rephrasing
    if (data.rephrasing && data.rephrasing.length > 0) {
      const section = document.createElement('div');
      section.className = 'suggestion-section';
      section.innerHTML = '<div class="section-title">Rephrase</div>';

      data.rephrasing.forEach(item => {
        const card = this.createRephraseCard(item);
        section.appendChild(card);
      });

      leftCol.appendChild(section);
    }

    // Render vocabulary
    if (data.vocabulary && data.vocabulary.length > 0) {
      const section = document.createElement('div');
      section.className = 'suggestion-section';
      section.innerHTML = '<div class="section-title">Vocabulary</div>';

      data.vocabulary.forEach(item => {
        const card = this.createVocabCard(item);
        section.appendChild(card);
      });

      rightCol.appendChild(section);
    }

    // Show empty state if no data
    if (leftCol.children.length === 0) {
      leftCol.innerHTML = '<div class="empty-state">No suggestions yet</div>';
    }
    if (rightCol.children.length === 0) {
      rightCol.innerHTML = '<div class="empty-state">No vocabulary suggestions</div>';
    }
  }

  createCorrectionCard(item) {
    const card = document.createElement('div');
    card.className = 'suggestion-item';

    card.innerHTML = `
      <div class="suggestion-header-container">
        <div class="suggestion-header">
          <span style="text-decoration: line-through; color: #94a3b8; font-size: 11px;">${item.original}</span>
          <span style="margin: 0 6px;"></span>
          <span style="font-weight: 700;">${item.suggestion}</span>
        </div>
        <span class="type-badge ${item.type}">FIX</span>
      </div>
      <div class="explanation">${item.explanation}</div>
    `;

    card.addEventListener('click', () => {
      console.log('[Dashboard] Clicked correction:', item);
      card.classList.add('removing');
      setTimeout(() => card.remove(), 200);
    });

    return card;
  }

  createRephraseCard(item) {
    const card = document.createElement('div');
    card.className = 'suggestion-item rephrase-card';

    const optionsHTML = item.alternatives
      .map(alt => `<button class="rephrase-option-btn">${alt}</button>`)
      .join('');

    card.innerHTML = `
      <div class="rephrase-original-label">Rewrite Selection:</div>
      <div class="rephrase-original-text">"${item.original}"</div>
      <div class="rephrase-options-container">
        ${optionsHTML}
      </div>
    `;

    // Wire up alternative buttons
    card.querySelectorAll('.rephrase-option-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        console.log('[Dashboard] Clicked alternative:', btn.textContent);
        card.classList.add('removing');
        setTimeout(() => card.remove(), 200);
      });
    });

    return card;
  }

  createVocabCard(item) {
    const card = document.createElement('div');
    card.className = 'vocab-card';

    card.innerHTML = `
      <div class="vocab-symbol">${item.symbol}</div>
      <div class="vocab-info">
        <div class="vocab-original">${item.word}</div>
        <div class="vocab-synonym">${item.synonym}</div>
        <div class="vocab-context">${item.context}</div>
      </div>
    `;

    card.addEventListener('click', () => {
      console.log('[Dashboard] Clicked vocab:', item);
      card.classList.add('removing');
      setTimeout(() => card.remove(), 200);
    });

    return card;
  }

  show() {
    if (!this.container) this.inject();
    this.container.classList.add('show');
    this.isVisible = true;
    console.log('[Dashboard] Shown');
  }

  hide() {
    if (!this.container) return;
    this.container.classList.remove('show');
    this.isVisible = false;
    console.log('[Dashboard] Hidden');
  }

  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }
}

// Export singleton instance
window.aiDashboard = new AIDashboard();
console.log('[Dashboard.js] AIDashboard class created:', window.aiDashboard);

// Listen for toggle messages from content script
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  
  if (event.data && event.data.type === 'TOGGLE_AI_DASHBOARD') {
    console.log('[Dashboard.js] Received toggle command');
    window.aiDashboard.toggle();
  }
});

