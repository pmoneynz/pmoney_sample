/**
 * P-Money Sample - Main Application
 * Entry point that coordinates all modules
 */

const App = {
    // State
    isLoaded: false,
    playheadPosition: 0,
    
    // Playback modes
    playbackMode: 'hold', // 'hold' or 'trigger'
    voiceMode: 'mono',    // 'mono' or 'poly'
    keyboardMode: false,
    keyboardBaseCue: null, // The cue used for keyboard mode
    glideTime: 0, // Glide time in ms (0 = off)
    glideMode: 'trigger', // 'trigger' or 'sustain'
    lastKeyboardPitch: 0, // For glide tracking
    
    // Animation frame
    animationFrame: null,

    // Undo/Redo stacks
    undoStack: [],
    redoStack: [],
    maxHistorySize: 50,

    /**
     * Initialize the application
     */
    async init() {
        // Initialize all modules
        Waveform.init();
        CueManager.init();
        PadUI.init();
        Parameters.init();
        
        // Setup waveform handle drag callback
        Waveform.onHandleDrag = (cueId, handleType, time) => {
            this.handleCueDrag(cueId, handleType, time);
        };
        
        // Initialize MIDI (non-blocking)
        MIDI.init().catch(() => console.log('MIDI not available'));

        // Setup event listeners
        this.setupFileLoading();
        this.setupWaveformInteractions();
        this.setupModeControls();
        this.setupParameterControls();
        this.setupAutoset();
        this.setupKeyboardShortcuts();
        this.setupMasterVolume();
        this.setupEject();
        this.setupSelectClearAll();
        this.setupContextMenu();

        // Connect module callbacks
        this.connectCallbacks();

        // Try to restore session
        this.restoreSession();

        console.log('P-Money Sample initialized');
    },

    /**
     * Setup file loading (file picker and drag/drop)
     */
    setupFileLoading() {
        const loadBtn = document.getElementById('load-file-btn');
        const fileInput = document.getElementById('file-input');
        const dropZone = document.getElementById('drop-zone');
        const cancelBtn = document.getElementById('cancel-load-btn');

        // File picker button
        if (loadBtn && fileInput) {
            loadBtn.addEventListener('click', () => {
                // Initialize audio context on user gesture
                AudioEngine.init();
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    this.loadFile(e.target.files[0]);
                }
            });
        }

        // Drag and drop
        if (dropZone) {
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('drag-over');
            });

            dropZone.addEventListener('dragleave', () => {
                dropZone.classList.remove('drag-over');
            });

            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('drag-over');
                
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    AudioEngine.init();
                    this.loadFile(files[0]);
                }
            });
        }

        // Also allow drop on loaded state for quick replace
        document.body.addEventListener('dragover', (e) => {
            if (this.isLoaded) {
                e.preventDefault();
            }
        });

        document.body.addEventListener('drop', (e) => {
            if (this.isLoaded && e.dataTransfer.files.length > 0) {
                e.preventDefault();
                this.loadFile(e.dataTransfer.files[0]);
            }
        });

        // Cancel button
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                // TODO: Implement cancel loading
                this.hideLoading();
            });
        }
    },

    /**
     * Load an audio file
     */
    async loadFile(file) {
        // Validate file type
        const validTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/aiff', 
                           'audio/x-aiff', 'audio/m4a', 'audio/aac', 'audio/flac', 
                           'audio/ogg', 'audio/x-wav'];
        const validExtensions = ['.wav', '.mp3', '.aiff', '.aif', '.m4a', '.aac', '.flac', '.ogg'];
        
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
        const isValidType = validTypes.includes(file.type) || validExtensions.includes(ext);
        
        if (!isValidType) {
            alert('Unsupported audio format. Please use WAV, MP3, AIFF, AAC, FLAC, or OGG.');
            return;
        }

        // If already loaded, eject first
        if (this.isLoaded) {
            this.eject();
        }

        // Show loading overlay
        this.showLoading('Loading audio...');

        try {
            const result = await AudioEngine.loadFile(file, (progress) => {
                this.updateLoadingProgress(progress);
                
                if (progress < 0.5) {
                    this.updateLoadingText('Reading file...');
                } else if (progress < 0.85) {
                    this.updateLoadingText('Decoding audio...');
                } else {
                    this.updateLoadingText('Analyzing...');
                }
            });

            // Success - switch to loaded state
            this.hideLoading();
            this.showLoadedState(result);
            
        } catch (error) {
            this.hideLoading();
            alert('Failed to load audio file: ' + error.message);
            console.error('Load error:', error);
        }
    },

    /**
     * Show loading overlay
     */
    showLoading(text) {
        const overlay = document.getElementById('loading-overlay');
        const loadingText = document.getElementById('loading-text');
        
        if (overlay) overlay.classList.remove('hidden');
        if (loadingText) loadingText.textContent = text;
        
        this.updateLoadingProgress(0);
    },

    /**
     * Hide loading overlay
     */
    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) overlay.classList.add('hidden');
    },

    /**
     * Update loading progress bar
     */
    updateLoadingProgress(progress) {
        const fill = document.getElementById('progress-fill');
        if (fill) {
            fill.style.width = (progress * 100) + '%';
        }
    },

    /**
     * Update loading text
     */
    updateLoadingText(text) {
        const loadingText = document.getElementById('loading-text');
        if (loadingText) loadingText.textContent = text;
    },

    /**
     * Show loaded state with audio data
     */
    showLoadedState(result) {
        this.isLoaded = true;

        // Switch views
        document.getElementById('empty-state')?.classList.add('hidden');
        document.getElementById('loaded-state')?.classList.remove('hidden');

        // Update track info
        document.getElementById('track-name').textContent = result.fileInfo.name;
        document.getElementById('track-duration').textContent = this.formatTime(result.fileInfo.duration);
        document.getElementById('track-bpm').textContent = result.analysis.bpm || '--';
        document.getElementById('track-key').textContent = result.analysis.key || '--';

        // Setup waveform
        Waveform.setWaveformData(result.analysis.waveformData, result.fileInfo.duration);

        // Update pads
        PadUI.updateAllPads(CueManager.cues);

        // Save session state
        this.saveSession();

        // Start animation loop
        this.startAnimationLoop();
    },

    /**
     * Setup waveform interactions
     */
    setupWaveformInteractions() {
        const overviewCanvas = document.getElementById('overview-canvas');
        const mainCanvas = document.getElementById('main-canvas');
        const zoomInBtn = document.getElementById('zoom-in-btn');
        const zoomOutBtn = document.getElementById('zoom-out-btn');
        const freezeBtn = document.getElementById('freeze-btn');

        // Scrubbing state
        let isScrubbing = false;
        let scrubVoice = null;

        // Overview click to seek
        if (overviewCanvas) {
            overviewCanvas.addEventListener('click', (e) => {
                if (!this.isLoaded) return;
                const time = Waveform.getTimeFromOverviewClick(e);
                this.seekTo(time);
            });
        }

        // Main waveform mouse down - start scrubbing
        if (mainCanvas) {
            mainCanvas.addEventListener('mousedown', (e) => {
                if (!this.isLoaded || e.button !== 0) return;
                
                isScrubbing = true;
                const time = Waveform.getTimeFromMainClick(e);
                this.seekTo(time);
                
                // Start scrub audio
                this.startScrubAudio(time);
            });

            mainCanvas.addEventListener('mousemove', (e) => {
                if (!isScrubbing || !this.isLoaded) return;
                
                const time = Waveform.getTimeFromMainClick(e);
                this.seekTo(time);
                
                // Update scrub audio position
                this.updateScrubAudio(time);
            });

            mainCanvas.addEventListener('mouseup', (e) => {
                if (!isScrubbing) return;
                isScrubbing = false;
                
                // Stop scrub audio
                this.stopScrubAudio();
            });

            mainCanvas.addEventListener('mouseleave', (e) => {
                if (!isScrubbing) return;
                isScrubbing = false;
                
                // Stop scrub audio
                this.stopScrubAudio();
            });
        }

        // Zoom buttons
        if (zoomInBtn) {
            zoomInBtn.addEventListener('click', () => Waveform.zoomIn());
        }

        if (zoomOutBtn) {
            zoomOutBtn.addEventListener('click', () => Waveform.zoomOut());
        }

        // Freeze button
        if (freezeBtn) {
            freezeBtn.addEventListener('click', () => {
                const frozen = Waveform.toggleFreeze();
                freezeBtn.classList.toggle('active', frozen);
            });
        }
    },

    /**
     * Seek playhead to time
     */
    seekTo(time) {
        this.playheadPosition = Math.max(0, Math.min(AudioEngine.getDuration(), time));
        Waveform.setPlayheadPosition(this.playheadPosition);
        this.updateElapsedTime();
    },

    // Scrub audio state
    scrubSource: null,
    scrubGain: null,
    lastScrubTime: 0,

    /**
     * Start scrub audio playback
     */
    startScrubAudio(time) {
        if (!AudioEngine.audioBuffer || !AudioEngine.context) return;

        // Create scrub gain node if needed
        if (!this.scrubGain) {
            this.scrubGain = AudioEngine.context.createGain();
            this.scrubGain.connect(AudioEngine.masterGain);
        }

        this.lastScrubTime = time;
        this.playScrubSnippet(time);
    },

    /**
     * Update scrub audio position
     */
    updateScrubAudio(time) {
        // Only play new snippet if position changed significantly
        if (Math.abs(time - this.lastScrubTime) > 0.02) {
            this.lastScrubTime = time;
            this.playScrubSnippet(time);
        }
    },

    /**
     * Play a short scrub snippet at the given time
     */
    playScrubSnippet(time) {
        if (!AudioEngine.audioBuffer || !AudioEngine.context) return;

        // Stop existing scrub source
        if (this.scrubSource) {
            try {
                this.scrubSource.stop();
            } catch (e) {}
        }

        // Create new source for scrub
        this.scrubSource = AudioEngine.context.createBufferSource();
        this.scrubSource.buffer = AudioEngine.audioBuffer;
        this.scrubSource.connect(this.scrubGain);

        // Play a short snippet (50ms)
        const duration = 0.05;
        const startTime = Math.max(0, Math.min(time, AudioEngine.audioBuffer.duration - duration));
        
        this.scrubGain.gain.setValueAtTime(0.7, AudioEngine.context.currentTime);
        this.scrubSource.start(0, startTime, duration);
    },

    /**
     * Stop scrub audio
     */
    stopScrubAudio() {
        if (this.scrubSource) {
            try {
                this.scrubSource.stop();
            } catch (e) {}
            this.scrubSource = null;
        }
    },

    /**
     * Handle cue handle drag
     */
    handleCueDrag(cueId, handleType, time) {
        const cue = CueManager.getCue(cueId);
        if (!cue) return;
        
        // Save state for undo before modifying
        this.pushUndoState();
        
        if (handleType === 'start') {
            // Don't let start go past end
            const endTime = cue.endTime || AudioEngine.getDuration();
            if (time < endTime - 0.01) {
                CueManager.updateCue(cueId, { startTime: time });
            }
        } else if (handleType === 'end') {
            // Don't let end go before start
            if (time > cue.startTime + 0.01) {
                CueManager.updateCue(cueId, { endTime: time });
            }
        }
        
        Waveform.setCues(CueManager.getAllCues(), CueManager.selectedCueIds);
        this.saveSession();
    },

    /**
     * Push current state to undo stack
     */
    pushUndoState() {
        const state = CueManager.getState();
        this.undoStack.push(JSON.stringify(state));
        
        // Limit stack size
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }
        
        // Clear redo stack on new action
        this.redoStack = [];
        
        this.updateUndoRedoButtons();
    },

    /**
     * Undo last action
     */
    undo() {
        if (this.undoStack.length === 0) return;
        
        // Save current state to redo
        const currentState = CueManager.getState();
        this.redoStack.push(JSON.stringify(currentState));
        
        // Restore previous state
        const prevState = JSON.parse(this.undoStack.pop());
        CueManager.restoreState(prevState);
        
        PadUI.updateAllPads(CueManager.cues);
        Waveform.setCues(CueManager.getAllCues(), CueManager.selectedCueIds);
        this.updateUndoRedoButtons();
        this.saveSession();
    },

    /**
     * Redo last undone action
     */
    redo() {
        if (this.redoStack.length === 0) return;
        
        // Save current state to undo
        const currentState = CueManager.getState();
        this.undoStack.push(JSON.stringify(currentState));
        
        // Restore next state
        const nextState = JSON.parse(this.redoStack.pop());
        CueManager.restoreState(nextState);
        
        PadUI.updateAllPads(CueManager.cues);
        Waveform.setCues(CueManager.getAllCues(), CueManager.selectedCueIds);
        this.updateUndoRedoButtons();
        this.saveSession();
    },

    /**
     * Update undo/redo button states
     */
    updateUndoRedoButtons() {
        const undoBtn = document.getElementById('undo-btn');
        const redoBtn = document.getElementById('redo-btn');
        
        if (undoBtn) undoBtn.disabled = this.undoStack.length === 0;
        if (redoBtn) redoBtn.disabled = this.redoStack.length === 0;
    },

    /**
     * Toggle keyboard mode
     */
    toggleKeyboardMode() {
        this.keyboardMode = !this.keyboardMode;
        
        if (this.keyboardMode) {
            // Use first selected cue as base, or first cue with content
            const selected = CueManager.getSelectedCues();
            if (selected.length > 0) {
                this.keyboardBaseCue = selected[0];
            } else {
                const allCues = CueManager.getAllCues();
                this.keyboardBaseCue = allCues.length > 0 ? allCues[0] : null;
            }
        } else {
            this.keyboardBaseCue = null;
        }
        
        return this.keyboardMode;
    },

    /**
     * Play keyboard mode note
     * @param {number} semitone - Semitone offset from center (pad 16 = 0)
     * @param {number} velocity - Note velocity (0-1)
     */
    playKeyboardNote(semitone, velocity = 1.0) {
        if (!this.keyboardBaseCue || !AudioEngine.audioBuffer) return;
        
        // Create a modified cue with pitch shift
        const cue = {
            ...this.keyboardBaseCue,
            params: {
                ...this.keyboardBaseCue.params,
                keyShift: semitone
            }
        };
        
        // In mono mode, apply glide
        if (this.voiceMode === 'mono' && this.glideTime > 0) {
            // Stop previous voices and glide
            AudioEngine.stopAll();
            PadUI.clearPlaying();
        } else if (this.voiceMode === 'mono') {
            AudioEngine.stopAll();
            PadUI.clearPlaying();
        }
        
        // Play the note
        AudioEngine.playCue('keyboard', cue, {
            velocity,
            velocityEnabled: MIDI.velocityEnabled
        });
        
        this.lastKeyboardPitch = semitone;
    },

    /**
     * Stop keyboard mode note
     */
    stopKeyboardNote() {
        if (this.playbackMode === 'hold') {
            const release = this.keyboardBaseCue?.params.release || 0;
            AudioEngine.stopCue('keyboard', release);
        }
    },

    /**
     * Setup mode control buttons
     */
    setupModeControls() {
        const holdBtn = document.getElementById('hold-mode-btn');
        const triggerBtn = document.getElementById('trigger-mode-btn');
        const monoBtn = document.getElementById('mono-mode-btn');
        const polyBtn = document.getElementById('poly-mode-btn');
        const keyboardBtn = document.getElementById('keyboard-mode-btn');
        const velocityBtn = document.getElementById('velocity-btn');

        // Playback mode
        if (holdBtn && triggerBtn) {
            holdBtn.addEventListener('click', () => {
                this.playbackMode = 'hold';
                holdBtn.classList.add('active');
                triggerBtn.classList.remove('active');
            });

            triggerBtn.addEventListener('click', () => {
                this.playbackMode = 'trigger';
                triggerBtn.classList.add('active');
                holdBtn.classList.remove('active');
            });
        }

        // Voice mode
        if (monoBtn && polyBtn) {
            monoBtn.addEventListener('click', () => {
                this.voiceMode = 'mono';
                monoBtn.classList.add('active');
                polyBtn.classList.remove('active');
            });

            polyBtn.addEventListener('click', () => {
                this.voiceMode = 'poly';
                polyBtn.classList.add('active');
                monoBtn.classList.remove('active');
            });
        }

        // Keyboard mode
        if (keyboardBtn) {
            keyboardBtn.addEventListener('click', () => {
                this.toggleKeyboardMode();
                keyboardBtn.classList.toggle('active', this.keyboardMode);
            });
        }

        // Velocity toggle
        if (velocityBtn) {
            velocityBtn.addEventListener('click', () => {
                const enabled = MIDI.toggleVelocity();
                velocityBtn.classList.toggle('active', enabled);
            });
        }
    },

    /**
     * Setup parameter controls
     */
    setupParameterControls() {
        Parameters.onParamChange = (param, value) => {
            CueManager.applyToSelected(param, value);
            this.saveSession();
        };

        Parameters.onReverseToggle = () => {
            const selected = CueManager.getSelectedCues();
            if (selected.length > 0) {
                const newValue = !selected[0].params.reverse;
                CueManager.applyToSelected('reverse', newValue);
                Parameters.controls.reverse?.classList.toggle('active', newValue);
                this.saveSession();
            }
        };

        Parameters.onFavoriteToggle = () => {
            const selected = CueManager.getSelectedCues();
            if (selected.length > 0) {
                const newValue = !selected[0].params.favorite;
                CueManager.applyToSelected('favorite', newValue);
                Parameters.controls.favorite?.classList.toggle('active', newValue);
                PadUI.updateAllPads(CueManager.cues);
                this.saveSession();
            }
        };
    },

    /**
     * Setup autoset functionality
     */
    setupAutoset() {
        const autosetBtn = document.getElementById('autoset-btn');
        const autosetMode = document.getElementById('autoset-mode');

        if (autosetBtn && autosetMode) {
            autosetBtn.addEventListener('click', () => {
                this.runAutoset(autosetMode.value);
            });
        }
    },

    /**
     * Run autoset with selected mode
     */
    runAutoset(mode) {
        if (!this.isLoaded) return;

        const duration = AudioEngine.getDuration();
        const favorites = CueManager.cues
            .map((cue, idx) => cue?.params.favorite ? idx : -1)
            .filter(idx => idx >= 0);

        let newCues = [];

        switch (mode) {
            case 'find-samples':
                newCues = Autoset.findSamples(duration, favorites);
                break;
            case 'slicer':
                newCues = Autoset.setSlicer(this.playheadPosition, duration, favorites);
                break;
            case 'random':
                newCues = Autoset.setRandom(duration, favorites);
                break;
            case 'key-shift-pad':
                const selected = CueManager.getSelectedCues();
                if (selected.length > 0) {
                    newCues = Autoset.keyShiftPad(selected[0], favorites);
                }
                break;
        }

        // Apply cues
        for (const cueData of newCues) {
            const color = Waveform.getPositionColor(cueData.startTime);
            const cue = CueManager.createCue(cueData.padIndex, cueData.startTime, color);
            
            if (cue && cueData.endTime) {
                cue.endTime = cueData.endTime;
            }
            
            if (cue && cueData.params) {
                cue.params = { ...cue.params, ...cueData.params };
            }
        }

        PadUI.updateAllPads(CueManager.cues);
        Waveform.setCues(CueManager.getAllCues(), CueManager.selectedCueIds);
        this.saveSession();
    },

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Don't trigger if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            switch (e.key) {
                case 'Delete':
                case 'Backspace':
                    e.preventDefault();
                    this.deleteSelectedCues(e.shiftKey);
                    break;
                case '+':
                case '=':
                    Waveform.zoomIn();
                    break;
                case '-':
                case '_':
                    Waveform.zoomOut();
                    break;
                case 'z':
                case 'Z':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        if (e.shiftKey) {
                            this.redo();
                        } else {
                            this.undo();
                        }
                    }
                    break;
            }
        });

        // Undo/Redo buttons
        const undoBtn = document.getElementById('undo-btn');
        const redoBtn = document.getElementById('redo-btn');
        
        if (undoBtn) {
            undoBtn.addEventListener('click', () => this.undo());
        }
        
        if (redoBtn) {
            redoBtn.addEventListener('click', () => this.redo());
        }
    },

    /**
     * Delete selected cues
     */
    deleteSelectedCues(force = false) {
        const selected = CueManager.selectedCueIds.slice();
        if (selected.length === 0) return;
        
        // Save state for undo
        this.pushUndoState();
        
        for (const padIndex of selected) {
            const cue = CueManager.getCue(padIndex);
            // Skip favorites unless forced
            if (cue?.params.favorite && !force) continue;
            CueManager.deleteCue(padIndex);
        }

        PadUI.updateAllPads(CueManager.cues);
        Waveform.setCues(CueManager.getAllCues(), []);
        Parameters.disable();
        this.saveSession();
    },

    /**
     * Setup master volume control
     */
    setupMasterVolume() {
        const slider = document.getElementById('master-volume');
        const display = document.getElementById('master-value');

        if (slider) {
            slider.addEventListener('input', () => {
                const value = parseInt(slider.value) / 100;
                AudioEngine.setMasterVolume(value);
                if (display) display.textContent = slider.value + '%';
            });
        }
    },

    /**
     * Setup eject button
     */
    setupEject() {
        const ejectBtn = document.getElementById('eject-btn');
        
        if (ejectBtn) {
            ejectBtn.addEventListener('click', () => {
                if (confirm('Eject file and clear all cues?')) {
                    this.eject();
                }
            });
        }
    },

    /**
     * Eject current file
     */
    eject() {
        AudioEngine.eject();
        CueManager.clearAll();
        Waveform.clear();
        PadUI.clearPlaying();
        Parameters.disable();
        
        this.isLoaded = false;
        this.playheadPosition = 0;
        
        this.stopAnimationLoop();

        // Switch views
        document.getElementById('loaded-state')?.classList.add('hidden');
        document.getElementById('empty-state')?.classList.remove('hidden');

        // Clear session
        Storage.clearSession();
    },

    /**
     * Setup Select All and Clear All buttons
     */
    setupSelectClearAll() {
        const selectAllBtn = document.getElementById('select-all-btn');
        const clearAllBtn = document.getElementById('clear-all-btn');

        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => {
                CueManager.selectAll();
            });
        }

        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                if (confirm('Clear all cues?')) {
                    CueManager.clearAll();
                    PadUI.updateAllPads(CueManager.cues);
                    Waveform.setCues([], []);
                    Parameters.disable();
                    this.saveSession();
                }
            });
        }
    },

    /**
     * Setup context menu for pads
     */
    setupContextMenu() {
        const menu = document.getElementById('context-menu');
        const renameBtn = document.getElementById('ctx-rename');
        const deleteBtn = document.getElementById('ctx-delete');
        const favoriteBtn = document.getElementById('ctx-favorite');
        
        let targetPad = null;

        // Hide menu on click outside
        document.addEventListener('click', () => {
            menu?.classList.add('hidden');
        });

        // Context menu handlers
        PadUI.onPadRightClick = (padIndex, e) => {
            const cue = CueManager.getCue(padIndex);
            if (!cue) return;

            targetPad = padIndex;
            
            if (menu) {
                menu.style.left = e.clientX + 'px';
                menu.style.top = e.clientY + 'px';
                menu.classList.remove('hidden');
            }
        };

        if (renameBtn) {
            renameBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu?.classList.add('hidden');
                
                const cue = CueManager.getCue(targetPad);
                if (cue) {
                    const name = prompt('Enter cue name:', cue.name || '');
                    if (name !== null) {
                        CueManager.renameCue(targetPad, name);
                        PadUI.updatePad(targetPad, CueManager.getCue(targetPad));
                        this.saveSession();
                    }
                }
            });
        }

        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu?.classList.add('hidden');
                
                CueManager.deleteCue(targetPad);
                PadUI.updatePad(targetPad, null);
                Waveform.setCues(CueManager.getAllCues(), CueManager.selectedCueIds);
                this.saveSession();
            });
        }

        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menu?.classList.add('hidden');
                
                CueManager.toggleFavorite(targetPad);
                PadUI.updatePad(targetPad, CueManager.getCue(targetPad));
                this.saveSession();
            });
        }
    },

    /**
     * Connect module callbacks
     */
    connectCallbacks() {
        // Cue manager changes
        CueManager.onChange = (cues) => {
            Waveform.setCues(CueManager.getAllCues(), CueManager.selectedCueIds);
        };

        CueManager.onSelect = (selectedIds) => {
            PadUI.setSelectedPads(selectedIds);
            Waveform.setCues(CueManager.getAllCues(), selectedIds);

            if (selectedIds.length === 0) {
                Parameters.disable();
            } else if (selectedIds.length === 1) {
                const cue = CueManager.getCue(selectedIds[0]);
                Parameters.enable();
                Parameters.setMultiSelect(false);
                Parameters.setValues(cue.params);
                Parameters.updateLabel(`Pad ${selectedIds[0] + 1}`);
            } else {
                Parameters.enable();
                Parameters.setMultiSelect(true);
                Parameters.updateLabel(`${selectedIds.length} cues selected`);
            }
        };

        // Pad UI interactions
        PadUI.onPadClick = (padIndex, e) => {
            const cue = CueManager.getCue(padIndex);
            
            if (cue) {
                // Select the cue
                CueManager.selectCue(padIndex, e.ctrlKey || e.metaKey);
            } else if (this.isLoaded) {
                // Save state for undo
                this.pushUndoState();
                
                // Create new cue at playhead
                const color = Waveform.getPositionColor(this.playheadPosition);
                CueManager.createCue(padIndex, this.playheadPosition, color);
                CueManager.selectCue(padIndex);
                PadUI.updatePad(padIndex, CueManager.getCue(padIndex));
                this.saveSession();
            }
        };

        PadUI.onPadHold = (padIndex) => {
            if (!this.isLoaded) return;
            
            // Keyboard mode - play source cue with pitch offset
            if (this.keyboardMode && this.keyboardBaseCue) {
                const sourceCue = this.keyboardBaseCue;
                const centerPad = 16; // Pad 17 is center (original pitch)
                const pitchOffset = padIndex - centerPad;
                
                // Create a modified cue with pitch shift
                const keyboardCue = {
                    ...sourceCue,
                    params: {
                        ...sourceCue.params,
                        keyShift: (sourceCue.params.keyShift || 0) + pitchOffset
                    }
                };
                
                // Handle glide
                if (this.glideTime > 0 && this.voiceMode === 'mono' && this.lastKeyboardPitch !== 0) {
                    // Apply glide - for now just play with the pitch offset
                    if (this.voiceMode === 'mono') {
                        AudioEngine.stopAll();
                        PadUI.clearPlaying();
                    }
                    AudioEngine.playCue(padIndex, keyboardCue, {
                        velocity: 1.0,
                        velocityEnabled: MIDI.velocityEnabled
                    });
                } else {
                    // Stop other voices in mono mode
                    if (this.voiceMode === 'mono') {
                        AudioEngine.stopAll();
                        PadUI.clearPlaying();
                    }
                    
                    AudioEngine.playCue(padIndex, keyboardCue, {
                        velocity: 1.0,
                        velocityEnabled: MIDI.velocityEnabled
                    });
                }
                
                this.lastKeyboardPitch = pitchOffset;
                PadUI.setPlaying(padIndex, true);
                return;
            }
            
            // Normal mode - play cue on this pad
            const cue = CueManager.getCue(padIndex);
            if (!cue) return;

            // Stop other voices in mono mode
            if (this.voiceMode === 'mono') {
                AudioEngine.stopAll();
                PadUI.clearPlaying();
            }

            // Play the cue
            AudioEngine.playCue(padIndex, cue, {
                velocity: 1.0,
                velocityEnabled: MIDI.velocityEnabled
            });
            
            PadUI.setPlaying(padIndex, true);
        };

        PadUI.onPadRelease = (padIndex) => {
            if (this.playbackMode === 'hold') {
                const cue = CueManager.getCue(padIndex);
                AudioEngine.stopCue(padIndex, cue?.params.release || 0);
                PadUI.setPlaying(padIndex, false);
            }
        };

        PadUI.onPadDrop = (from, to, isCopy) => {
            if (isCopy) {
                CueManager.copyCue(from, to);
            } else {
                CueManager.moveCue(from, to);
            }
            PadUI.updateAllPads(CueManager.cues);
            this.saveSession();
        };

        // MIDI callbacks
        MIDI.onNoteOn = (padIndex, velocity) => {
            const cue = CueManager.getCue(padIndex);
            if (!cue) return;

            if (this.voiceMode === 'mono') {
                AudioEngine.stopAll();
                PadUI.clearPlaying();
            }

            AudioEngine.playCue(padIndex, cue, {
                velocity,
                velocityEnabled: MIDI.velocityEnabled
            });
            
            PadUI.setPlaying(padIndex, true);
        };

        MIDI.onNoteOff = (padIndex) => {
            if (this.playbackMode === 'hold') {
                const cue = CueManager.getCue(padIndex);
                AudioEngine.stopCue(padIndex, cue?.params.release || 0);
                PadUI.setPlaying(padIndex, false);
            }
        };
    },

    /**
     * Start animation loop for playhead updates
     */
    startAnimationLoop() {
        const loop = () => {
            this.updatePlayback();
            this.animationFrame = requestAnimationFrame(loop);
        };
        this.animationFrame = requestAnimationFrame(loop);
    },

    /**
     * Stop animation loop
     */
    stopAnimationLoop() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    },

    /**
     * Update playback state
     */
    updatePlayback() {
        // Update playhead position for active voices
        for (const [padId] of AudioEngine.activeVoices) {
            const pos = AudioEngine.getVoicePosition(padId);
            if (pos !== null) {
                this.playheadPosition = pos;
                Waveform.setPlayheadPosition(pos);
            }
        }
        
        this.updateElapsedTime();
    },

    /**
     * Update elapsed time display
     */
    updateElapsedTime() {
        const el = document.getElementById('elapsed-time');
        if (el) {
            el.textContent = this.formatTimePrecise(this.playheadPosition);
        }
    },

    /**
     * Format time as MM:SS
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Format time as MM:SS.mmm
     */
    formatTimePrecise(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const ms = Math.floor((seconds % 1) * 1000);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
    },

    /**
     * Save session state
     */
    saveSession() {
        if (!this.isLoaded) return;

        const state = {
            fileInfo: AudioEngine.fileInfo,
            cues: CueManager.getState(),
            settings: {
                playbackMode: this.playbackMode,
                voiceMode: this.voiceMode,
                masterVolume: AudioEngine.masterVolume
            }
        };

        Storage.saveSession(state);
    },

    /**
     * Restore session state
     */
    restoreSession() {
        const state = Storage.loadSession();
        if (!state) return;

        // Restore cue state (will be applied when audio loads)
        if (state.cues) {
            CueManager.restoreState(state.cues);
        }

        // Restore settings
        if (state.settings) {
            this.playbackMode = state.settings.playbackMode || 'hold';
            this.voiceMode = state.settings.voiceMode || 'mono';
            
            // Update UI
            document.getElementById('hold-mode-btn')?.classList.toggle('active', this.playbackMode === 'hold');
            document.getElementById('trigger-mode-btn')?.classList.toggle('active', this.playbackMode === 'trigger');
            document.getElementById('mono-mode-btn')?.classList.toggle('active', this.voiceMode === 'mono');
            document.getElementById('poly-mode-btn')?.classList.toggle('active', this.voiceMode === 'poly');
            
            if (state.settings.masterVolume !== undefined) {
                AudioEngine.setMasterVolume(state.settings.masterVolume);
                const slider = document.getElementById('master-volume');
                const display = document.getElementById('master-value');
                if (slider) slider.value = Math.round(state.settings.masterVolume * 100);
                if (display) display.textContent = Math.round(state.settings.masterVolume * 100) + '%';
            }
        }

        // Note: Audio file must be reloaded manually - we can't persist the audio buffer
        // Show a message if there was a previous session
        if (state.fileInfo && state.fileInfo.name) {
            console.log('Previous session found. Please reload:', state.fileInfo.name);
        }
    }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
