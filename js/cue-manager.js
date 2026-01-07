/**
 * P-Money Sample - Cue Manager
 * Manages 32 cue slots, their state, and parameters
 */

const CueManager = {
    // 32 cue slots
    cues: new Array(32).fill(null),
    
    // Selection state
    selectedCueIds: [],
    
    // Default cue parameters
    defaultParams: {
        level: 0,        // dB (-12 to +12)
        filter: 17000,   // Hz (80 to 17000)
        attack: 0,       // ms (0 to 10000)
        release: 0,      // ms (0 to 10000)
        keyShift: 0,     // semitones (-24 to +24)
        timeStretch: 100, // percent (25 to 400)
        reverse: false,
        favorite: false
    },

    // Callbacks
    onChange: null,
    onSelect: null,

    /**
     * Initialize cue manager
     */
    init() {
        this.cues = new Array(32).fill(null);
        this.selectedCueIds = [];
    },

    /**
     * Create a cue at a specific pad
     */
    createCue(padIndex, startTime, color) {
        if (padIndex < 0 || padIndex >= 32) return null;
        
        const cue = {
            id: padIndex,
            padIndex,
            startTime,
            endTime: null, // null = play to end of track
            color,
            name: '',
            params: { ...this.defaultParams },
            createdAt: Date.now()
        };

        this.cues[padIndex] = cue;
        
        if (this.onChange) this.onChange(this.cues);
        
        return cue;
    },

    /**
     * Get cue by pad index
     */
    getCue(padIndex) {
        return this.cues[padIndex] || null;
    },

    /**
     * Get all active cues
     */
    getAllCues() {
        return this.cues.filter(c => c !== null);
    },

    /**
     * Update cue parameters
     */
    updateCue(padIndex, updates) {
        const cue = this.cues[padIndex];
        if (!cue) return null;

        if (updates.params) {
            cue.params = { ...cue.params, ...updates.params };
            delete updates.params;
        }

        Object.assign(cue, updates);
        
        if (this.onChange) this.onChange(this.cues);
        
        return cue;
    },

    /**
     * Delete a cue
     */
    deleteCue(padIndex) {
        if (!this.cues[padIndex]) return false;
        
        this.cues[padIndex] = null;
        this.selectedCueIds = this.selectedCueIds.filter(id => id !== padIndex);
        
        if (this.onChange) this.onChange(this.cues);
        
        return true;
    },

    /**
     * Delete multiple cues
     */
    deleteCues(padIndices) {
        for (const idx of padIndices) {
            this.cues[idx] = null;
        }
        this.selectedCueIds = this.selectedCueIds.filter(id => !padIndices.includes(id));
        
        if (this.onChange) this.onChange(this.cues);
    },

    /**
     * Clear all cues
     */
    clearAll() {
        this.cues = new Array(32).fill(null);
        this.selectedCueIds = [];
        
        if (this.onChange) this.onChange(this.cues);
    },

    /**
     * Select a cue
     */
    selectCue(padIndex, addToSelection = false) {
        if (addToSelection) {
            if (this.selectedCueIds.includes(padIndex)) {
                // Remove from selection
                this.selectedCueIds = this.selectedCueIds.filter(id => id !== padIndex);
            } else if (this.cues[padIndex]) {
                // Add to selection
                this.selectedCueIds.push(padIndex);
            }
        } else {
            // Single selection
            if (this.cues[padIndex]) {
                this.selectedCueIds = [padIndex];
            } else {
                this.selectedCueIds = [];
            }
        }

        if (this.onSelect) this.onSelect(this.selectedCueIds);
    },

    /**
     * Deselect all cues
     */
    deselectAll() {
        this.selectedCueIds = [];
        if (this.onSelect) this.onSelect(this.selectedCueIds);
    },

    /**
     * Select all cues
     */
    selectAll() {
        this.selectedCueIds = this.cues
            .map((cue, idx) => cue ? idx : -1)
            .filter(idx => idx >= 0);
        
        if (this.onSelect) this.onSelect(this.selectedCueIds);
    },

    /**
     * Get selected cues
     */
    getSelectedCues() {
        return this.selectedCueIds.map(id => this.cues[id]).filter(c => c);
    },

    /**
     * Apply parameter change to selected cues
     */
    applyToSelected(paramName, value) {
        for (const id of this.selectedCueIds) {
            const cue = this.cues[id];
            if (cue) {
                cue.params[paramName] = value;
            }
        }
        
        if (this.onChange) this.onChange(this.cues);
    },

    /**
     * Move cue from one pad to another
     */
    moveCue(fromPad, toPad) {
        if (!this.cues[fromPad] || this.cues[toPad]) return false;
        
        this.cues[toPad] = { ...this.cues[fromPad], id: toPad, padIndex: toPad };
        this.cues[fromPad] = null;
        
        // Update selection
        const selIdx = this.selectedCueIds.indexOf(fromPad);
        if (selIdx >= 0) {
            this.selectedCueIds[selIdx] = toPad;
        }
        
        if (this.onChange) this.onChange(this.cues);
        
        return true;
    },

    /**
     * Copy cue from one pad to another
     */
    copyCue(fromPad, toPad) {
        if (!this.cues[fromPad]) return false;
        
        this.cues[toPad] = { 
            ...this.cues[fromPad], 
            id: toPad, 
            padIndex: toPad,
            params: { ...this.cues[fromPad].params },
            createdAt: Date.now()
        };
        
        if (this.onChange) this.onChange(this.cues);
        
        return true;
    },

    /**
     * Rename a cue
     */
    renameCue(padIndex, name) {
        const cue = this.cues[padIndex];
        if (!cue) return false;
        
        cue.name = name;
        
        if (this.onChange) this.onChange(this.cues);
        
        return true;
    },

    /**
     * Toggle favorite status
     */
    toggleFavorite(padIndex) {
        const cue = this.cues[padIndex];
        if (!cue) return false;
        
        cue.params.favorite = !cue.params.favorite;
        
        if (this.onChange) this.onChange(this.cues);
        
        return cue.params.favorite;
    },

    /**
     * Get state for persistence
     */
    getState() {
        return {
            cues: this.cues.map(cue => cue ? { ...cue, params: { ...cue.params } } : null),
            selectedCueIds: [...this.selectedCueIds]
        };
    },

    /**
     * Restore state from persistence
     */
    restoreState(state) {
        if (!state) return;
        
        if (state.cues) {
            this.cues = state.cues.map(cue => cue ? { ...cue, params: { ...cue.params } } : null);
        }
        
        if (state.selectedCueIds) {
            this.selectedCueIds = state.selectedCueIds.filter(id => this.cues[id]);
        }
        
        if (this.onChange) this.onChange(this.cues);
        if (this.onSelect) this.onSelect(this.selectedCueIds);
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CueManager;
}
