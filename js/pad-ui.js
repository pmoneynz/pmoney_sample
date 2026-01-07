/**
 * P-Money Sample - Pad UI
 * Handles the 8-pad grid display and interactions
 */

const PadUI = {
    // Current bank (0-3, each showing 8 pads)
    currentBank: 0,
    
    // DOM references
    padGrid: null,
    pads: [],
    
    // Callbacks
    onPadClick: null,
    onPadHold: null,
    onPadRelease: null,
    onPadRightClick: null,
    onPadDragStart: null,
    onPadDrop: null,

    // State
    activePads: new Set(), // Currently playing pads

    /**
     * Initialize pad UI
     */
    init() {
        this.padGrid = document.getElementById('pad-grid');
        this.currentBank = 0;
        
        // Create pad elements
        this.renderPads();
        
        // Setup bank navigation
        this.setupBankNav();
    },

    /**
     * Render pad grid
     */
    renderPads() {
        if (!this.padGrid) return;
        
        this.padGrid.innerHTML = '';
        this.pads = [];
        
        const startPad = this.currentBank * 8;
        
        for (let i = 0; i < 8; i++) {
            const padIndex = startPad + i;
            const pad = document.createElement('div');
            pad.className = 'pad';
            pad.dataset.padIndex = padIndex;
            
            pad.innerHTML = `
                <span class="pad-number">${padIndex + 1}</span>
                <span class="pad-name"></span>
                <span class="pad-favorite hidden">★</span>
            `;
            
            // Click handlers
            pad.addEventListener('mousedown', (e) => this.handlePadMouseDown(e, padIndex));
            pad.addEventListener('mouseup', (e) => this.handlePadMouseUp(e, padIndex));
            pad.addEventListener('mouseleave', (e) => this.handlePadMouseLeave(e, padIndex));
            pad.addEventListener('contextmenu', (e) => this.handlePadRightClick(e, padIndex));
            
            // Drag and drop
            pad.draggable = true;
            pad.addEventListener('dragstart', (e) => this.handleDragStart(e, padIndex));
            pad.addEventListener('dragover', (e) => this.handleDragOver(e));
            pad.addEventListener('drop', (e) => this.handleDrop(e, padIndex));
            pad.addEventListener('dragend', (e) => this.handleDragEnd(e));
            
            this.padGrid.appendChild(pad);
            this.pads.push(pad);
        }
    },

    /**
     * Setup bank navigation buttons
     */
    setupBankNav() {
        const prevBtn = document.getElementById('bank-prev-btn');
        const nextBtn = document.getElementById('bank-next-btn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevBank());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextBank());
        }
        
        this.updateBankIndicator();
    },

    /**
     * Navigate to previous bank
     */
    prevBank() {
        if (this.currentBank > 0) {
            this.currentBank--;
            this.renderPads();
            this.updateBankIndicator();
        }
    },

    /**
     * Navigate to next bank
     */
    nextBank() {
        if (this.currentBank < 3) {
            this.currentBank++;
            this.renderPads();
            this.updateBankIndicator();
        }
    },

    /**
     * Update bank indicator text
     */
    updateBankIndicator() {
        const indicator = document.getElementById('bank-indicator');
        if (indicator) {
            const start = this.currentBank * 8 + 1;
            const end = start + 7;
            indicator.textContent = `Bank ${this.currentBank + 1} (${start}-${end})`;
        }
    },

    /**
     * Handle pad mouse down
     */
    handlePadMouseDown(e, padIndex) {
        if (e.button !== 0) return; // Left click only
        
        const pad = this.pads[padIndex % 8];
        
        if (this.onPadClick) {
            this.onPadClick(padIndex, e);
        }
        
        if (this.onPadHold) {
            this.onPadHold(padIndex, e);
        }
    },

    /**
     * Handle pad mouse up
     */
    handlePadMouseUp(e, padIndex) {
        if (e.button !== 0) return;
        
        if (this.onPadRelease) {
            this.onPadRelease(padIndex, e);
        }
    },

    /**
     * Handle pad mouse leave (release if held)
     */
    handlePadMouseLeave(e, padIndex) {
        if (this.activePads.has(padIndex)) {
            if (this.onPadRelease) {
                this.onPadRelease(padIndex, e);
            }
        }
    },

    /**
     * Handle pad right click
     */
    handlePadRightClick(e, padIndex) {
        e.preventDefault();
        
        if (this.onPadRightClick) {
            this.onPadRightClick(padIndex, e);
        }
    },

    /**
     * Handle drag start
     */
    handleDragStart(e, padIndex) {
        e.dataTransfer.setData('text/plain', padIndex.toString());
        e.dataTransfer.effectAllowed = e.altKey ? 'copy' : 'move';
        
        if (this.onPadDragStart) {
            this.onPadDragStart(padIndex, e);
        }
    },

    /**
     * Handle drag over
     */
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = e.altKey ? 'copy' : 'move';
    },

    /**
     * Handle drop
     */
    handleDrop(e, targetPadIndex) {
        e.preventDefault();
        
        const sourcePadIndex = parseInt(e.dataTransfer.getData('text/plain'));
        const isCopy = e.altKey;
        
        if (this.onPadDrop) {
            this.onPadDrop(sourcePadIndex, targetPadIndex, isCopy);
        }
    },

    /**
     * Handle drag end
     */
    handleDragEnd(e) {
        // Cleanup any drag styling
    },

    /**
     * Update pad display with cue data
     */
    updatePad(padIndex, cue) {
        const localIndex = padIndex % 8;
        const padBank = Math.floor(padIndex / 8);
        
        if (padBank !== this.currentBank) return;
        
        const pad = this.pads[localIndex];
        if (!pad) return;
        
        if (cue) {
            pad.classList.add('has-cue');
            pad.style.borderColor = cue.color;
            pad.style.color = cue.color;
            
            const nameEl = pad.querySelector('.pad-name');
            if (nameEl) {
                nameEl.textContent = cue.name || '';
            }
            
            const favEl = pad.querySelector('.pad-favorite');
            if (favEl) {
                favEl.classList.toggle('hidden', !cue.params.favorite);
            }
        } else {
            pad.classList.remove('has-cue');
            pad.style.borderColor = '';
            pad.style.color = '';
            
            const nameEl = pad.querySelector('.pad-name');
            if (nameEl) nameEl.textContent = '';
            
            const favEl = pad.querySelector('.pad-favorite');
            if (favEl) favEl.classList.add('hidden');
        }
    },

    /**
     * Update all pads with cue data
     */
    updateAllPads(cues) {
        const startPad = this.currentBank * 8;
        
        for (let i = 0; i < 8; i++) {
            this.updatePad(startPad + i, cues[startPad + i]);
        }
    },

    /**
     * Set pad selection state
     */
    setSelected(padIndex, selected) {
        const localIndex = padIndex % 8;
        const padBank = Math.floor(padIndex / 8);
        
        if (padBank !== this.currentBank) return;
        
        const pad = this.pads[localIndex];
        if (pad) {
            pad.classList.toggle('selected', selected);
        }
    },

    /**
     * Set multiple pad selection states
     */
    setSelectedPads(selectedIndices) {
        const startPad = this.currentBank * 8;
        
        for (let i = 0; i < 8; i++) {
            const padIndex = startPad + i;
            const isSelected = selectedIndices.includes(padIndex);
            this.pads[i]?.classList.toggle('selected', isSelected);
        }
    },

    /**
     * Set pad playing state
     */
    setPlaying(padIndex, playing) {
        const localIndex = padIndex % 8;
        const padBank = Math.floor(padIndex / 8);
        
        if (playing) {
            this.activePads.add(padIndex);
        } else {
            this.activePads.delete(padIndex);
        }
        
        if (padBank !== this.currentBank) return;
        
        const pad = this.pads[localIndex];
        if (pad) {
            pad.classList.toggle('playing', playing);
        }
    },

    /**
     * Clear all playing states
     */
    clearPlaying() {
        this.activePads.clear();
        this.pads.forEach(pad => pad.classList.remove('playing'));
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PadUI;
}
