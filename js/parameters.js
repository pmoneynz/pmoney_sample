/**
 * P-Money Sample - Parameters Module
 * Handles cue parameter controls UI
 */

const Parameters = {
    // DOM references
    controls: {},
    displays: {},

    // Callbacks
    onParamChange: null,
    onReverseToggle: null,
    onFavoriteToggle: null,

    // State
    enabled: false,
    multiSelect: false,
    fineMode: false, // Ctrl key held for fine adjustment

    /**
     * Initialize parameter controls
     */
    init() {
        // Get control references
        this.controls = {
            level: document.getElementById('param-level'),
            filter: document.getElementById('param-filter'),
            attack: document.getElementById('param-attack'),
            release: document.getElementById('param-release'),
            keyShift: document.getElementById('param-key-shift'),
            timeStretch: document.getElementById('param-time-stretch'),
            reverse: document.getElementById('param-reverse-btn'),
            favorite: document.getElementById('param-favorite-btn')
        };

        // Get display references
        this.displays = {
            level: document.getElementById('param-level-value'),
            filter: document.getElementById('param-filter-value'),
            attack: document.getElementById('param-attack-value'),
            release: document.getElementById('param-release-value'),
            keyShift: document.getElementById('param-key-shift-value'),
            timeStretch: document.getElementById('param-time-stretch-value')
        };

        // Setup event listeners
        this.setupListeners();
    },

    /**
     * Setup event listeners for controls
     */
    setupListeners() {
        // Track Ctrl key for fine adjustment
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                this.fineMode = true;
                this.updateSliderSteps();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (!e.ctrlKey && !e.metaKey) {
                this.fineMode = false;
                this.updateSliderSteps();
            }
        });
        
        // Shift+click to reset to default
        Object.entries(this.controls).forEach(([param, ctrl]) => {
            if (ctrl && ctrl.tagName === 'INPUT') {
                ctrl.addEventListener('click', (e) => {
                    if (e.shiftKey) {
                        this.resetToDefault(param);
                    }
                });
            }
        });
        
        // Slider controls
        if (this.controls.level) {
            this.controls.level.addEventListener('input', () => {
                this.updateDisplay('level');
                this.emitChange('level', parseFloat(this.controls.level.value));
            });
        }

        if (this.controls.filter) {
            this.controls.filter.addEventListener('input', () => {
                this.updateDisplay('filter');
                this.emitChange('filter', parseFloat(this.controls.filter.value));
            });
        }

        if (this.controls.attack) {
            this.controls.attack.addEventListener('input', () => {
                this.updateDisplay('attack');
                this.emitChange('attack', parseFloat(this.controls.attack.value));
            });
        }

        if (this.controls.release) {
            this.controls.release.addEventListener('input', () => {
                this.updateDisplay('release');
                this.emitChange('release', parseFloat(this.controls.release.value));
            });
        }

        if (this.controls.keyShift) {
            this.controls.keyShift.addEventListener('input', () => {
                this.updateDisplay('keyShift');
                this.emitChange('keyShift', parseInt(this.controls.keyShift.value));
            });
        }

        if (this.controls.timeStretch) {
            this.controls.timeStretch.addEventListener('input', () => {
                this.updateDisplay('timeStretch');
                this.emitChange('timeStretch', parseInt(this.controls.timeStretch.value));
            });
        }

        // Toggle controls
        if (this.controls.reverse) {
            this.controls.reverse.addEventListener('click', () => {
                if (this.onReverseToggle) this.onReverseToggle();
            });
        }

        if (this.controls.favorite) {
            this.controls.favorite.addEventListener('click', () => {
                if (this.onFavoriteToggle) this.onFavoriteToggle();
            });
        }
    },

    /**
     * Emit parameter change
     */
    emitChange(param, value) {
        if (this.onParamChange) {
            this.onParamChange(param, value);
        }
    },

    /**
     * Update display value for a parameter
     */
    updateDisplay(param) {
        const control = this.controls[param];
        const display = this.displays[param];
        
        if (!control || !display) return;
        
        const value = parseFloat(control.value);
        
        switch (param) {
            case 'level':
                display.textContent = `${value > 0 ? '+' : ''}${value.toFixed(1)} dB`;
                break;
            case 'filter':
                if (value >= 1000) {
                    display.textContent = `${(value / 1000).toFixed(1)} kHz`;
                } else {
                    display.textContent = `${Math.round(value)} Hz`;
                }
                break;
            case 'attack':
            case 'release':
                if (value >= 1000) {
                    display.textContent = `${(value / 1000).toFixed(1)} s`;
                } else {
                    display.textContent = `${Math.round(value)} ms`;
                }
                break;
            case 'keyShift':
                display.textContent = `${value > 0 ? '+' : ''}${value} st`;
                break;
            case 'timeStretch':
                display.textContent = `${value}%`;
                break;
        }
    },

    /**
     * Enable controls (cue selected)
     */
    enable() {
        this.enabled = true;
        Object.values(this.controls).forEach(ctrl => {
            if (ctrl) ctrl.disabled = false;
        });
    },

    /**
     * Disable controls (no cue selected)
     */
    disable() {
        this.enabled = false;
        Object.values(this.controls).forEach(ctrl => {
            if (ctrl) ctrl.disabled = true;
        });
        this.updateLabel('No cue selected');
    },

    /**
     * Set multi-select mode
     */
    setMultiSelect(isMulti) {
        this.multiSelect = isMulti;
        const paramsGrid = document.querySelector('.params-grid');
        if (paramsGrid) {
            paramsGrid.classList.toggle('multi-select', isMulti);
        }
    },

    /**
     * Update label text
     */
    updateLabel(text) {
        const label = document.getElementById('selected-cue-label');
        if (label) {
            label.textContent = text;
        }
    },

    /**
     * Set control values from cue parameters
     */
    setValues(params) {
        if (!params) return;

        if (this.controls.level) {
            this.controls.level.value = params.level || 0;
            this.updateDisplay('level');
        }

        if (this.controls.filter) {
            this.controls.filter.value = params.filter || 17000;
            this.updateDisplay('filter');
        }

        if (this.controls.attack) {
            this.controls.attack.value = params.attack || 0;
            this.updateDisplay('attack');
        }

        if (this.controls.release) {
            this.controls.release.value = params.release || 0;
            this.updateDisplay('release');
        }

        if (this.controls.keyShift) {
            this.controls.keyShift.value = params.keyShift || 0;
            this.updateDisplay('keyShift');
        }

        if (this.controls.timeStretch) {
            this.controls.timeStretch.value = params.timeStretch || 100;
            this.updateDisplay('timeStretch');
        }

        // Toggle states
        if (this.controls.reverse) {
            this.controls.reverse.classList.toggle('active', params.reverse || false);
        }

        if (this.controls.favorite) {
            this.controls.favorite.classList.toggle('active', params.favorite || false);
        }
    },

    /**
     * Reset all controls to defaults
     */
    reset() {
        this.setValues({
            level: 0,
            filter: 17000,
            attack: 0,
            release: 0,
            keyShift: 0,
            timeStretch: 100,
            reverse: false,
            favorite: false
        });
    },

    /**
     * Default values for reset
     */
    defaults: {
        level: 0,
        filter: 17000,
        attack: 0,
        release: 0,
        keyShift: 0,
        timeStretch: 100
    },

    /**
     * Normal and fine step values
     */
    steps: {
        level: { normal: 0.5, fine: 0.1 },
        filter: { normal: 100, fine: 10 },
        attack: { normal: 50, fine: 1 },
        release: { normal: 50, fine: 1 },
        keyShift: { normal: 1, fine: 1 },
        timeStretch: { normal: 5, fine: 1 }
    },

    /**
     * Update slider step sizes based on fine mode
     */
    updateSliderSteps() {
        Object.entries(this.steps).forEach(([param, stepValues]) => {
            const ctrl = this.controls[param];
            if (ctrl) {
                ctrl.step = this.fineMode ? stepValues.fine : stepValues.normal;
            }
        });
    },

    /**
     * Reset a parameter to its default value
     */
    resetToDefault(param) {
        const defaultValue = this.defaults[param];
        if (defaultValue !== undefined && this.controls[param]) {
            this.controls[param].value = defaultValue;
            this.updateDisplay(param);
            this.emitChange(param, defaultValue);
        }
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Parameters;
}
