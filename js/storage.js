/**
 * P-Money Sample - Storage Module
 * Handles localStorage persistence for session state
 */

const Storage = {
    KEYS: {
        SESSION: 'pmoney_session',
        SETTINGS: 'pmoney_settings',
        MIDI_MAPPINGS: 'pmoney_midi'
    },

    /**
     * Save session state (cues, parameters, settings)
     */
    saveSession(state) {
        try {
            const data = JSON.stringify(state);
            localStorage.setItem(this.KEYS.SESSION, data);
            return true;
        } catch (e) {
            console.error('Failed to save session:', e);
            return false;
        }
    },

    /**
     * Load session state
     */
    loadSession() {
        try {
            const data = localStorage.getItem(this.KEYS.SESSION);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Failed to load session:', e);
            return null;
        }
    },

    /**
     * Clear session state
     */
    clearSession() {
        localStorage.removeItem(this.KEYS.SESSION);
    },

    /**
     * Save app settings
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
            return true;
        } catch (e) {
            console.error('Failed to save settings:', e);
            return false;
        }
    },

    /**
     * Load app settings
     */
    loadSettings() {
        try {
            const data = localStorage.getItem(this.KEYS.SETTINGS);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Failed to load settings:', e);
            return null;
        }
    },

    /**
     * Save MIDI mappings
     */
    saveMidiMappings(mappings) {
        try {
            localStorage.setItem(this.KEYS.MIDI_MAPPINGS, JSON.stringify(mappings));
            return true;
        } catch (e) {
            console.error('Failed to save MIDI mappings:', e);
            return false;
        }
    },

    /**
     * Load MIDI mappings
     */
    loadMidiMappings() {
        try {
            const data = localStorage.getItem(this.KEYS.MIDI_MAPPINGS);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Failed to load MIDI mappings:', e);
            return null;
        }
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}
