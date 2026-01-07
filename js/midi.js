/**
 * P-Money Sample - MIDI Module
 * Web MIDI API integration for note input and control mapping
 */

const MIDI = {
    // MIDI access
    midiAccess: null,
    inputs: [],
    
    // State
    isEnabled: false,
    velocityEnabled: false,
    learnMode: false,
    learnTarget: null,
    
    // Mappings
    ccMappings: new Map(), // CC number -> parameter
    
    // Callbacks
    onNoteOn: null,
    onNoteOff: null,
    onCC: null,

    /**
     * Initialize MIDI
     */
    async init() {
        if (!navigator.requestMIDIAccess) {
            console.log('Web MIDI API not supported');
            return false;
        }

        try {
            this.midiAccess = await navigator.requestMIDIAccess();
            this.setupInputs();
            
            // Listen for device changes
            this.midiAccess.onstatechange = () => this.setupInputs();
            
            this.isEnabled = true;
            return true;
        } catch (e) {
            console.error('Failed to access MIDI:', e);
            return false;
        }
    },

    /**
     * Setup MIDI inputs
     */
    setupInputs() {
        if (!this.midiAccess) return;

        this.inputs = [];
        
        for (const input of this.midiAccess.inputs.values()) {
            input.onmidimessage = (e) => this.handleMessage(e);
            this.inputs.push(input);
        }
    },

    /**
     * Handle MIDI message
     */
    handleMessage(event) {
        const [status, data1, data2] = event.data;
        const channel = status & 0x0F;
        const messageType = status & 0xF0;

        switch (messageType) {
            case 0x90: // Note On
                if (data2 > 0) {
                    this.handleNoteOn(data1, data2 / 127);
                } else {
                    this.handleNoteOff(data1);
                }
                break;
                
            case 0x80: // Note Off
                this.handleNoteOff(data1);
                break;
                
            case 0xB0: // Control Change
                this.handleCC(data1, data2 / 127);
                break;
        }
    },

    /**
     * Handle Note On
     */
    handleNoteOn(note, velocity) {
        // Map MIDI notes to pads (C1 = 36 starts at Pad 1)
        const padIndex = note - 36;
        
        if (padIndex >= 0 && padIndex < 32) {
            if (this.onNoteOn) {
                this.onNoteOn(padIndex, velocity);
            }
        }
    },

    /**
     * Handle Note Off
     */
    handleNoteOff(note) {
        const padIndex = note - 36;
        
        if (padIndex >= 0 && padIndex < 32) {
            if (this.onNoteOff) {
                this.onNoteOff(padIndex);
            }
        }
    },

    /**
     * Handle Control Change
     */
    handleCC(cc, value) {
        // Check for MIDI Learn
        if (this.learnMode && this.learnTarget) {
            this.ccMappings.set(cc, this.learnTarget);
            this.exitLearnMode();
            return;
        }

        // Apply mapping if exists
        const target = this.ccMappings.get(cc);
        if (target && this.onCC) {
            this.onCC(target, value);
        }
    },

    /**
     * Toggle velocity sensitivity
     */
    toggleVelocity() {
        this.velocityEnabled = !this.velocityEnabled;
        return this.velocityEnabled;
    },

    /**
     * Enter MIDI Learn mode
     */
    enterLearnMode(target) {
        this.learnMode = true;
        this.learnTarget = target;
    },

    /**
     * Exit MIDI Learn mode
     */
    exitLearnMode() {
        this.learnMode = false;
        this.learnTarget = null;
    },

    /**
     * Get mappings for persistence
     */
    getMappings() {
        return Object.fromEntries(this.ccMappings);
    },

    /**
     * Restore mappings
     */
    restoreMappings(mappings) {
        if (!mappings) return;
        this.ccMappings = new Map(Object.entries(mappings));
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MIDI;
}
