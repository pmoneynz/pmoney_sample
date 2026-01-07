# Cue Parameters

The Cue Parameters are settings that can be individually adjusted per Cue, for a selection of Cues, or globally (for all Cues).

## Adjusting Parameters

Simply use your mouse to click and drag the selected parameter to make a change.

- Hold **Shift** while clicking a parameter to return it to the default setting
- Hold **Control / Command** while adjusting for finer control

Cue Parameters change color according to the selected Cue point and its color, unless multiple Cue points are selected, in which case the Cue Parameter controls turn white.

## Parameter Descriptions

### Cue Level
Adjusts the volume of the selected Cue, from **-12dB to +12dB**.

### Cue Filter
Applies a filter to the selected Cue, values range from **80Hz to 17kHz**.

### Cue Attack
Adjusts the time it takes for the selected Cue to reach its peak volume, which ranges from **0.00ms to 10.0s**.

### Cue Release
Adjusts the time it takes for the selected Cue to drop from its peak volume to silence. Values range from **0.00ms to 10.0s**.

> **NOTE:** Cue Play modes affect the Cue Release parameter differently. See Trigger & Hold Modes for more information.

### Cue Reverse
Allows the user to reverse the playback direction of a Cue.

### Cue Key Shift
Allows for individual adjustments to the key of the selected Cue, without changing the source key of the loaded track. Values range from **-24 semitones to +24 semitones**. The value displayed shows the relative shift from the original key.

### Cue Time Stretch
Allows the user to change the playback tempo of the individual Cue, with values ranging from **-75% to +300%** (or 1/4 to 4x) of the original speed. Cue playback tempo is calculated relative to the source file BPM.

### Cue Favourite
'Favourite' a Cue to prevent it from being overwritten by the Autoset function. Using this allows you to retain useful Cue points from the Autoset function and quickly acquire new ones without losing your favorites.

## Glide

When in Keyboard Mode, the Cue Favorite button is replaced with a knob labeled **Glide**. When adjusting the knob to a position other than 'OFF', Glide will be applied causing any overlapped cues to transition smoothly in pitch.

> **NOTE:** Glide can only be used in the 'Mono' voice mode and is not available when 'Poly' voice mode is selected.

### Glide Time
The speed at which Glide transitions in pitch between notes can be adjusted by changing the Glide time knob, ranging from **0.01ms to 5.00s**.

Hold **Control** on your keyboard whilst adjusting the Glide time to make fine adjustments. Click on the Glide label below the control to reveal a drop-down allowing you to choose between **Trigger** and **Sustain** modes:

- **Trigger mode:** A new voice is triggered with each note on. Every Cue played in succession will retrigger according to the same Cue Attack and Cue Release parameters, and have the same length.
- **Sustain mode:** The voice continues and pitch glides to the new note without retriggering the envelope.

