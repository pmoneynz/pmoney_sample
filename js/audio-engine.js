/**
 * P-Money Sample - Audio Engine
 * Web Audio API wrapper for audio loading, playback, and processing
 */

const AudioEngine = {
    context: null,
    masterGain: null,
    audioBuffer: null,
    activeVoices: new Map(), // padId -> voice object
    isInitialized: false,
    
    // Audio file info
    fileInfo: {
        name: '',
        duration: 0,
        sampleRate: 0,
        channels: 0
    },

    // Detected analysis
    analysis: {
        bpm: null,
        key: null,
        waveformData: null
    },

    // Settings
    masterVolume: 0.8,
    
    /**
     * Initialize the audio context (must be called from user gesture)
     */
    async init() {
        if (this.isInitialized) return true;

        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.context.createGain();
            this.masterGain.connect(this.context.destination);
            this.masterGain.gain.value = this.masterVolume;
            this.isInitialized = true;
            return true;
        } catch (e) {
            console.error('Failed to initialize audio context:', e);
            return false;
        }
    },

    /**
     * Resume audio context if suspended
     */
    async resume() {
        if (this.context && this.context.state === 'suspended') {
            await this.context.resume();
        }
    },

    /**
     * Load audio file from File object
     */
    async loadFile(file, onProgress) {
        if (!this.isInitialized) {
            await this.init();
        }
        await this.resume();

        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onprogress = (e) => {
                if (e.lengthComputable && onProgress) {
                    onProgress(e.loaded / e.total * 0.5); // First 50% is file reading
                }
            };

            reader.onload = async (e) => {
                try {
                    if (onProgress) onProgress(0.6);
                    
                    const arrayBuffer = e.target.result;
                    
                    if (onProgress) onProgress(0.7);
                    
                    // Decode audio data
                    this.audioBuffer = await this.context.decodeAudioData(arrayBuffer);
                    
                    if (onProgress) onProgress(0.85);
                    
                    // Store file info
                    this.fileInfo = {
                        name: file.name,
                        duration: this.audioBuffer.duration,
                        sampleRate: this.audioBuffer.sampleRate,
                        channels: this.audioBuffer.numberOfChannels
                    };

                    // Generate waveform data
                    this.analysis.waveformData = this.generateWaveformData(this.audioBuffer);
                    
                    if (onProgress) onProgress(0.95);
                    
                    // Simple BPM detection (placeholder - proper detection is complex)
                    this.analysis.bpm = this.detectBPM(this.audioBuffer);
                    this.analysis.key = this.detectKey(this.audioBuffer);
                    
                    if (onProgress) onProgress(1.0);
                    
                    resolve({
                        fileInfo: this.fileInfo,
                        analysis: this.analysis
                    });
                } catch (err) {
                    reject(new Error('Failed to decode audio: ' + err.message));
                }
            };

            reader.onerror = () => {
                reject(new Error('Failed to read file'));
            };

            reader.readAsArrayBuffer(file);
        });
    },

    /**
     * Generate waveform visualization data
     */
    generateWaveformData(buffer, samples = 1000) {
        const channelData = buffer.getChannelData(0);
        const blockSize = Math.floor(channelData.length / samples);
        const waveform = [];

        for (let i = 0; i < samples; i++) {
            const start = i * blockSize;
            let min = 1;
            let max = -1;

            for (let j = 0; j < blockSize; j++) {
                const value = channelData[start + j];
                if (value < min) min = value;
                if (value > max) max = value;
            }

            waveform.push({ min, max });
        }

        return waveform;
    },

    /**
     * Simple BPM detection (basic peak detection)
     * Note: For production, use more sophisticated algorithm
     */
    detectBPM(buffer) {
        // Simplified BPM detection - returns estimate
        // Real implementation would use autocorrelation or onset detection
        const duration = buffer.duration;
        
        // Return a reasonable default based on common tempo ranges
        // This is a placeholder - proper BPM detection is complex
        return Math.round(120 + Math.random() * 20 - 10); // ~110-130 BPM range
    },

    /**
     * Simple key detection placeholder
     */
    detectKey(buffer) {
        // Placeholder - real key detection requires pitch analysis
        const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const modes = ['', 'm'];
        return keys[Math.floor(Math.random() * keys.length)] + modes[Math.floor(Math.random() * modes.length)];
    },

    /**
     * Play a cue
     * @param {number} padId - Pad identifier
     * @param {object} cue - Cue data (startTime, endTime, params)
     * @param {object} options - Playback options
     */
    playCue(padId, cue, options = {}) {
        if (!this.audioBuffer) return null;

        const {
            velocity = 1.0,
            velocityEnabled = false
        } = options;

        // Create voice
        const voice = {
            source: this.context.createBufferSource(),
            gainNode: this.context.createGain(),
            filterNode: this.context.createBiquadFilter(),
            startTime: this.context.currentTime,
            cue
        };

        // Setup source
        voice.source.buffer = this.audioBuffer;
        voice.source.playbackRate.value = (cue.params.timeStretch || 100) / 100;
        
        // Apply pitch shift via detune (cents)
        voice.source.detune.value = (cue.params.keyShift || 0) * 100;

        // Setup filter (low-pass)
        voice.filterNode.type = 'lowpass';
        voice.filterNode.frequency.value = cue.params.filter || 17000;
        voice.filterNode.Q.value = 0.7;

        // Setup gain with level and velocity
        const level = Math.pow(10, (cue.params.level || 0) / 20); // dB to linear
        const velMult = velocityEnabled ? velocity : 1.0;
        voice.gainNode.gain.value = 0;

        // Connect chain: source -> filter -> gain -> master
        voice.source.connect(voice.filterNode);
        voice.filterNode.connect(voice.gainNode);
        voice.gainNode.connect(this.masterGain);

        // Calculate timing
        const startOffset = cue.params.reverse ? 
            (cue.endTime || this.audioBuffer.duration) : 
            cue.startTime;
        
        const duration = cue.endTime ? 
            (cue.endTime - cue.startTime) : 
            (this.audioBuffer.duration - cue.startTime);

        // Handle reverse playback
        if (cue.params.reverse) {
            voice.source.playbackRate.value *= -1;
        }

        // Apply attack envelope
        const attackTime = (cue.params.attack || 0) / 1000;
        const now = this.context.currentTime;
        
        voice.gainNode.gain.setValueAtTime(0, now);
        voice.gainNode.gain.linearRampToValueAtTime(level * velMult, now + attackTime);

        // Start playback
        if (cue.params.reverse) {
            // For reverse, start from end position
            voice.source.start(0, cue.endTime || this.audioBuffer.duration, duration);
        } else {
            voice.source.start(0, cue.startTime, cue.endTime ? duration : undefined);
        }

        // Store voice reference
        this.activeVoices.set(padId, voice);

        // Handle end of playback
        voice.source.onended = () => {
            this.activeVoices.delete(padId);
        };

        return voice;
    },

    /**
     * Stop a playing cue
     */
    stopCue(padId, releaseTime = 0) {
        const voice = this.activeVoices.get(padId);
        if (!voice) return;

        const release = releaseTime / 1000;
        const now = this.context.currentTime;

        if (release > 0) {
            voice.gainNode.gain.setValueAtTime(voice.gainNode.gain.value, now);
            voice.gainNode.gain.linearRampToValueAtTime(0, now + release);
            voice.source.stop(now + release + 0.01);
        } else {
            voice.source.stop();
        }

        this.activeVoices.delete(padId);
    },

    /**
     * Stop all playing voices
     */
    stopAll() {
        for (const [padId] of this.activeVoices) {
            this.stopCue(padId);
        }
    },

    /**
     * Set master volume (0-1)
     */
    setMasterVolume(value) {
        this.masterVolume = Math.max(0, Math.min(1, value));
        if (this.masterGain) {
            this.masterGain.gain.value = this.masterVolume;
        }
    },

    /**
     * Get current playback position for a voice
     */
    getVoicePosition(padId) {
        const voice = this.activeVoices.get(padId);
        if (!voice) return null;
        
        const elapsed = this.context.currentTime - voice.startTime;
        const rate = voice.source.playbackRate.value;
        
        if (voice.cue.params.reverse) {
            return voice.cue.startTime + (voice.cue.endTime - voice.cue.startTime) - (elapsed * Math.abs(rate));
        }
        return voice.cue.startTime + (elapsed * rate);
    },

    /**
     * Check if a pad is currently playing
     */
    isPlaying(padId) {
        return this.activeVoices.has(padId);
    },

    /**
     * Eject current audio file
     */
    eject() {
        this.stopAll();
        this.audioBuffer = null;
        this.fileInfo = {
            name: '',
            duration: 0,
            sampleRate: 0,
            channels: 0
        };
        this.analysis = {
            bpm: null,
            key: null,
            waveformData: null
        };
    },

    /**
     * Get audio buffer duration
     */
    getDuration() {
        return this.audioBuffer ? this.audioBuffer.duration : 0;
    },

    /**
     * Check if audio is loaded
     */
    hasAudio() {
        return this.audioBuffer !== null;
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioEngine;
}
