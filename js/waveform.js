/**
 * P-Money Sample - Waveform Module
 * Canvas-based waveform rendering for overview and main displays
 */

const Waveform = {
    // Canvas references
    overviewCanvas: null,
    overviewCtx: null,
    mainCanvas: null,
    mainCtx: null,

    // Display state
    waveformData: null,
    duration: 0,
    playheadPosition: 0,
    
    // Zoom state
    zoomLevel: 1, // 1 = full view, higher = more zoom
    viewStart: 0, // Start position in seconds
    maxZoom: 100,
    minZoom: 1,
    
    // Freeze mode
    freezeMode: false,

    // Cue markers (for rendering)
    cues: [],
    selectedCueIds: [],

    // Colors
    colors: {
        waveform: '#00d4ff',
        waveformBg: '#1a1a1a',
        playhead: '#ffffff',
        viewportBorder: 'rgba(255, 255, 255, 0.3)',
        viewportFill: 'rgba(255, 255, 255, 0.1)'
    },

    /**
     * Initialize waveform displays
     */
    init() {
        this.overviewCanvas = document.getElementById('overview-canvas');
        this.mainCanvas = document.getElementById('main-canvas');

        if (this.overviewCanvas) {
            this.overviewCtx = this.overviewCanvas.getContext('2d');
            this.resizeCanvas(this.overviewCanvas);
        }

        if (this.mainCanvas) {
            this.mainCtx = this.mainCanvas.getContext('2d');
            this.resizeCanvas(this.mainCanvas);
        }

        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());

        // Setup scroll wheel zoom
        if (this.mainCanvas) {
            this.mainCanvas.addEventListener('wheel', (e) => this.handleWheel(e));
        }
    },

    /**
     * Resize canvas to match display size
     */
    resizeCanvas(canvas) {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
    },

    /**
     * Handle window resize
     */
    handleResize() {
        if (this.overviewCanvas) this.resizeCanvas(this.overviewCanvas);
        if (this.mainCanvas) this.resizeCanvas(this.mainCanvas);
        this.render();
    },

    /**
     * Handle mouse wheel for zooming
     */
    handleWheel(e) {
        if (!this.waveformData) return;
        
        e.preventDefault();
        
        const delta = e.deltaY > 0 ? -1 : 1;
        const zoomFactor = 1.2;
        
        // Get mouse position relative to canvas
        const rect = this.mainCanvas.getBoundingClientRect();
        const mouseX = (e.clientX - rect.left) / rect.width;
        
        // Calculate time at mouse position before zoom
        const viewDuration = this.duration / this.zoomLevel;
        const timeAtMouse = this.viewStart + (mouseX * viewDuration);
        
        // Apply zoom
        if (delta > 0) {
            this.zoomLevel = Math.min(this.maxZoom, this.zoomLevel * zoomFactor);
        } else {
            this.zoomLevel = Math.max(this.minZoom, this.zoomLevel / zoomFactor);
        }
        
        // Adjust viewStart to keep mouse position stable
        const newViewDuration = this.duration / this.zoomLevel;
        this.viewStart = timeAtMouse - (mouseX * newViewDuration);
        
        // Clamp viewStart
        this.viewStart = Math.max(0, Math.min(this.duration - newViewDuration, this.viewStart));
        
        this.render();
        this.updateViewport();
    },

    /**
     * Set waveform data for display
     */
    setWaveformData(data, duration) {
        this.waveformData = data;
        this.duration = duration;
        this.zoomLevel = 1;
        this.viewStart = 0;
        this.playheadPosition = 0;
        this.render();
    },

    /**
     * Set playhead position (in seconds)
     */
    setPlayheadPosition(position) {
        this.playheadPosition = position;
        this.updatePlayheads();
        
        // Auto-scroll if not in freeze mode
        if (!this.freezeMode && this.zoomLevel > 1) {
            const viewDuration = this.duration / this.zoomLevel;
            const viewEnd = this.viewStart + viewDuration;
            
            // If playhead is outside view, center on it
            if (position < this.viewStart || position > viewEnd) {
                this.viewStart = position - (viewDuration / 2);
                this.viewStart = Math.max(0, Math.min(this.duration - viewDuration, this.viewStart));
                this.render();
                this.updateViewport();
            }
        }
    },

    /**
     * Zoom in
     */
    zoomIn() {
        if (!this.waveformData) return;
        
        const oldZoom = this.zoomLevel;
        this.zoomLevel = Math.min(this.maxZoom, this.zoomLevel * 1.5);
        
        // Zoom centered on playhead
        const viewDuration = this.duration / this.zoomLevel;
        this.viewStart = this.playheadPosition - (viewDuration / 2);
        this.viewStart = Math.max(0, Math.min(this.duration - viewDuration, this.viewStart));
        
        this.render();
        this.updateViewport();
    },

    /**
     * Zoom out
     */
    zoomOut() {
        if (!this.waveformData) return;
        
        this.zoomLevel = Math.max(this.minZoom, this.zoomLevel / 1.5);
        
        const viewDuration = this.duration / this.zoomLevel;
        this.viewStart = Math.max(0, Math.min(this.duration - viewDuration, this.viewStart));
        
        this.render();
        this.updateViewport();
    },

    /**
     * Toggle freeze mode
     */
    toggleFreeze() {
        this.freezeMode = !this.freezeMode;
        return this.freezeMode;
    },

    /**
     * Set cues for display
     */
    setCues(cues, selectedIds = []) {
        this.cues = cues;
        this.selectedCueIds = selectedIds;
        this.render();
        this.renderCueHandles();
    },

    // Handle drag callbacks
    onHandleDrag: null,
    
    /**
     * Render DOM-based cue handles for selected cues
     */
    renderCueHandles() {
        const container = document.getElementById('cue-markers');
        if (!container || !this.duration) return;
        
        // Clear existing handles
        container.innerHTML = '';
        
        const viewDuration = this.duration / this.zoomLevel;
        
        for (const cue of this.cues) {
            if (!this.selectedCueIds.includes(cue.id)) continue;
            
            // Calculate positions
            const startPercent = ((cue.startTime - this.viewStart) / viewDuration) * 100;
            const endTime = cue.endTime || (cue.startTime + 2); // Default 2 second region
            const endPercent = ((endTime - this.viewStart) / viewDuration) * 100;
            
            // Create region element
            const region = document.createElement('div');
            region.className = 'cue-region selected';
            region.style.left = startPercent + '%';
            region.style.width = (endPercent - startPercent) + '%';
            region.style.backgroundColor = cue.color || '#ff6b00';
            container.appendChild(region);
            
            // Create start handle
            const startHandle = document.createElement('div');
            startHandle.className = 'cue-handle start';
            startHandle.style.left = startPercent + '%';
            startHandle.style.color = cue.color || '#ff6b00';
            startHandle.dataset.cueId = cue.id;
            startHandle.dataset.handleType = 'start';
            this.setupHandleDrag(startHandle, cue, 'start');
            container.appendChild(startHandle);
            
            // Create end handle
            const endHandle = document.createElement('div');
            endHandle.className = 'cue-handle end';
            endHandle.style.left = endPercent + '%';
            endHandle.style.color = cue.color || '#ff6b00';
            endHandle.dataset.cueId = cue.id;
            endHandle.dataset.handleType = 'end';
            this.setupHandleDrag(endHandle, cue, 'end');
            container.appendChild(endHandle);
        }
    },
    
    /**
     * Setup drag behavior for a handle
     */
    setupHandleDrag(handle, cue, type) {
        let isDragging = false;
        
        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            isDragging = true;
            document.body.style.cursor = 'ew-resize';
        });
        
        const onMouseMove = (e) => {
            if (!isDragging) return;
            
            const rect = this.mainCanvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const percent = x / rect.width;
            const viewDuration = this.duration / this.zoomLevel;
            const time = this.viewStart + (percent * viewDuration);
            const clampedTime = Math.max(0, Math.min(this.duration, time));
            
            if (this.onHandleDrag) {
                this.onHandleDrag(cue.id, type, clampedTime);
            }
        };
        
        const onMouseUp = () => {
            isDragging = false;
            document.body.style.cursor = '';
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    },

    /**
     * Main render function
     */
    render() {
        this.renderOverview();
        this.renderMain();
        this.updatePlayheads();
    },

    /**
     * Render overview waveform (entire track)
     */
    renderOverview() {
        if (!this.overviewCtx || !this.waveformData) return;

        const ctx = this.overviewCtx;
        const width = this.overviewCanvas.width;
        const height = this.overviewCanvas.height;
        const dpr = window.devicePixelRatio;

        // Clear
        ctx.fillStyle = this.colors.waveformBg;
        ctx.fillRect(0, 0, width, height);

        // Draw waveform
        const data = this.waveformData;
        const barWidth = width / data.length;
        const centerY = height / 2;
        const amplitude = height / 2 * 0.9;

        ctx.fillStyle = this.colors.waveform;

        for (let i = 0; i < data.length; i++) {
            const x = i * barWidth;
            const minY = centerY - (data[i].max * amplitude);
            const maxY = centerY - (data[i].min * amplitude);
            ctx.fillRect(x, minY, Math.max(1, barWidth - 0.5), maxY - minY);
        }

        // Draw cue markers
        this.renderCueMarkersOverview(ctx, width, height);
    },

    /**
     * Render cue markers on overview
     */
    renderCueMarkersOverview(ctx, width, height) {
        if (!this.cues.length || !this.duration) return;

        for (const cue of this.cues) {
            const x = (cue.startTime / this.duration) * width;
            ctx.fillStyle = cue.color || '#ff6b00';
            ctx.fillRect(x, 0, 2, height);
        }
    },

    /**
     * Render main waveform (zoomed view)
     */
    renderMain() {
        if (!this.mainCtx || !this.waveformData) return;

        const ctx = this.mainCtx;
        const width = this.mainCanvas.width;
        const height = this.mainCanvas.height;

        // Clear
        ctx.fillStyle = this.colors.waveformBg;
        ctx.fillRect(0, 0, width, height);

        // Calculate visible range
        const viewDuration = this.duration / this.zoomLevel;
        const startSample = Math.floor((this.viewStart / this.duration) * this.waveformData.length);
        const endSample = Math.ceil(((this.viewStart + viewDuration) / this.duration) * this.waveformData.length);
        const visibleSamples = this.waveformData.slice(startSample, endSample);

        if (visibleSamples.length === 0) return;

        // Draw waveform
        const barWidth = width / visibleSamples.length;
        const centerY = height / 2;
        const amplitude = height / 2 * 0.9;

        ctx.fillStyle = this.colors.waveform;

        for (let i = 0; i < visibleSamples.length; i++) {
            const x = i * barWidth;
            const minY = centerY - (visibleSamples[i].max * amplitude);
            const maxY = centerY - (visibleSamples[i].min * amplitude);
            ctx.fillRect(x, minY, Math.max(1, barWidth - 0.5), maxY - minY);
        }

        // Draw cue regions
        this.renderCueRegionsMain(ctx, width, height, viewDuration);
    },

    /**
     * Render cue regions on main waveform
     */
    renderCueRegionsMain(ctx, width, height, viewDuration) {
        if (!this.cues.length || !this.duration) return;

        for (const cue of this.cues) {
            const isSelected = this.selectedCueIds.includes(cue.id);
            
            // Calculate position in view
            const startX = ((cue.startTime - this.viewStart) / viewDuration) * width;
            const endTime = cue.endTime || this.duration;
            const endX = ((endTime - this.viewStart) / viewDuration) * width;
            
            // Skip if outside view
            if (endX < 0 || startX > width) continue;
            
            // Draw cue start marker
            ctx.fillStyle = cue.color || '#ff6b00';
            ctx.globalAlpha = 0.8;
            ctx.fillRect(startX, 0, 2, height);
            
            // Draw region if selected
            if (isSelected) {
                ctx.globalAlpha = 0.3;
                ctx.fillRect(startX, 0, endX - startX, height);
            }
            
            ctx.globalAlpha = 1;
        }
    },

    /**
     * Update playhead positions
     */
    updatePlayheads() {
        // Overview playhead
        const overviewPlayhead = document.getElementById('overview-playhead');
        if (overviewPlayhead && this.duration > 0) {
            const percent = (this.playheadPosition / this.duration) * 100;
            overviewPlayhead.style.left = percent + '%';
        }

        // Main playhead (centered in view when zoomed, otherwise at position)
        const mainPlayhead = document.getElementById('main-playhead');
        if (mainPlayhead && this.duration > 0) {
            const viewDuration = this.duration / this.zoomLevel;
            const relativePos = (this.playheadPosition - this.viewStart) / viewDuration;
            const percent = Math.max(0, Math.min(100, relativePos * 100));
            mainPlayhead.style.left = percent + '%';
        }
    },

    /**
     * Update viewport indicator on overview
     */
    updateViewport() {
        const viewport = document.getElementById('overview-viewport');
        if (!viewport || !this.duration) return;

        const viewDuration = this.duration / this.zoomLevel;
        const startPercent = (this.viewStart / this.duration) * 100;
        const widthPercent = (viewDuration / this.duration) * 100;

        viewport.style.left = startPercent + '%';
        viewport.style.width = widthPercent + '%';
    },

    /**
     * Get time position from click on overview
     */
    getTimeFromOverviewClick(e) {
        if (!this.duration) return 0;
        
        const rect = this.overviewCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = x / rect.width;
        return percent * this.duration;
    },

    /**
     * Get time position from click on main waveform
     */
    getTimeFromMainClick(e) {
        if (!this.duration) return 0;
        
        const rect = this.mainCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = x / rect.width;
        
        const viewDuration = this.duration / this.zoomLevel;
        return this.viewStart + (percent * viewDuration);
    },

    /**
     * Get position color based on time in track
     */
    getPositionColor(time) {
        if (!this.duration) return '#888888';
        
        const hue = (time / this.duration) * 300; // 0 to 300 (red to blue-violet)
        return `hsl(${hue}, 80%, 55%)`;
    },

    /**
     * Clear waveform display
     */
    clear() {
        this.waveformData = null;
        this.duration = 0;
        this.playheadPosition = 0;
        this.zoomLevel = 1;
        this.viewStart = 0;
        this.cues = [];
        this.selectedCueIds = [];

        if (this.overviewCtx) {
            this.overviewCtx.fillStyle = this.colors.waveformBg;
            this.overviewCtx.fillRect(0, 0, this.overviewCanvas.width, this.overviewCanvas.height);
        }

        if (this.mainCtx) {
            this.mainCtx.fillStyle = this.colors.waveformBg;
            this.mainCtx.fillRect(0, 0, this.mainCanvas.width, this.mainCanvas.height);
        }
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Waveform;
}
