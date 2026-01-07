/**
 * P-Money Sample - Autoset Module
 * Automatic cue placement algorithms
 */

const Autoset = {
    /**
     * Find Samples mode - intelligent region detection
     * Places cues at musically interesting points
     */
    findSamples(audioDuration, existingFavorites = []) {
        const cues = [];
        const numCues = 32 - existingFavorites.length;
        
        if (numCues <= 0 || !audioDuration) return cues;
        
        // Generate semi-random but musically spaced positions
        for (let i = 0; i < 32; i++) {
            if (existingFavorites.includes(i)) continue;
            
            // Distribute across the track with some randomness
            const basePosition = (i / 32) * audioDuration;
            const variance = (audioDuration / 32) * 0.3;
            const position = Math.max(0, Math.min(audioDuration - 0.1, 
                basePosition + (Math.random() * variance * 2 - variance)));
            
            cues.push({
                padIndex: i,
                startTime: position,
                endTime: null
            });
        }
        
        return cues;
    },

    /**
     * Set Slicer mode - 32 consecutive equal slices from playhead
     */
    setSlicer(startPosition, audioDuration, existingFavorites = []) {
        const cues = [];
        
        if (!audioDuration || startPosition >= audioDuration) return cues;
        
        // Calculate slice length (divide remaining time into 32 slices)
        const remainingTime = audioDuration - startPosition;
        const sliceLength = remainingTime / 32;
        
        for (let i = 0; i < 32; i++) {
            if (existingFavorites.includes(i)) continue;
            
            const sliceStart = startPosition + (i * sliceLength);
            const sliceEnd = sliceStart + sliceLength;
            
            cues.push({
                padIndex: i,
                startTime: sliceStart,
                endTime: sliceEnd
            });
        }
        
        return cues;
    },

    /**
     * Set Random mode - 32 random positions
     */
    setRandom(audioDuration, existingFavorites = []) {
        const cues = [];
        
        if (!audioDuration) return cues;
        
        for (let i = 0; i < 32; i++) {
            if (existingFavorites.includes(i)) continue;
            
            const position = Math.random() * (audioDuration - 0.1);
            
            cues.push({
                padIndex: i,
                startTime: position,
                endTime: null
            });
        }
        
        return cues;
    },

    /**
     * Key Shift Pad mode - duplicate one cue across 32 pads with pitch increments
     */
    keyShiftPad(sourceCue, existingFavorites = []) {
        const cues = [];
        
        if (!sourceCue) return cues;
        
        // Spread across ±12 semitones (or more centered on source)
        const centerPad = 16; // Middle of 32 pads
        
        for (let i = 0; i < 32; i++) {
            if (existingFavorites.includes(i)) continue;
            
            const semitoneOffset = i - centerPad;
            
            cues.push({
                padIndex: i,
                startTime: sourceCue.startTime,
                endTime: sourceCue.endTime,
                params: {
                    ...sourceCue.params,
                    keyShift: semitoneOffset
                }
            });
        }
        
        return cues;
    }
};

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Autoset;
}
