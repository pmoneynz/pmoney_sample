# Cues

P-Money Sample offers **32 colored Cues**, which can be mapped across the visual pads in the central area of the plug-in. You can then playback different parts of the source track via the Cues, to create new arrangements and compositions.

## Creating Cues

You can create Cues in one of three ways:

1. Using the **Autoset** feature
2. Clicking a pad using your mouse
3. Triggering a MIDI note associated with the respective pad

Cues created by triggering a pad (either via mouse or via MIDI note), will be set determined by the position of the current playhead position.

Empty pads are shown to have a 'dark grey' color, and set pads (with a Cue loaded) will change color, to represent the position of that Cue in the waveform.

## Cue Position and Length

The start point of a Cue is illustrated by the small triangle (called the Cue handle) near the top of the Cue, and the end point, by a Cue handle near the bottom of the Cue.

- Click on, and drag the **start Cue handle** to change the position of the Cue
- Drag the **end Cue handle** to change the Cue length

The area between the two Cue handles is known as the **Cue region**, and is further distinguished by an opaque shade covering the area, which matches the selected Cue color. The Cue region will only be shown when the Cue is selected.

Cues are shown on both the main waveform and the waveform overview.

## Deleting Cues

Cues can be easily deleted by:
- Selecting the Cue you wish to delete, and pressing the **Delete** button
- Holding **Shift** whilst clicking on a Cue (note: this will also delete a 'favorited' Cue)

The corresponding pad will turn a dark grey color to indicate the pad is now empty and ready for another Cue to be assigned. You can also quickly clear all pads of their respective Cues using the **Select All** function followed by delete.

## Cue Playback

Cues can be triggered by using your mouse to click the respective Cue's pad, or the respective MIDI note for that pad. When triggering a Cue, the corresponding pad will light up, and the source track will play from that Cue position.

### Hold Mode (Default)
Triggered Cues will continue to play while the 'trigger' is being held down, and will cease to playback if the trigger is released.

- When hold mode is enabled, release time begins after Cue trigger is released
- When hold mode is enabled, and the release time ends, the playhead will jump to the start of the Cue
- When hold mode is enabled, and the playhead reaches end of a Cue with set length, it will pause and remain stationary until the Cue trigger is released, where it will then return to start of cue

### Trigger Mode
Trigger mode means Cues will continue to play until the end of the Cue length, or the end of the source track if no Cue length is set - regardless of how long the Cue trigger is held down.

- When trigger mode is enabled, release time begins after the attack time of the Cue Parameter has elapsed
- When trigger mode is enabled, and release time ends or the playhead reaches the end of the Cue length, playhead will pause and remain stationary until further action

## Additional Modes

### Keyboard Mode
Keyboard mode allows for the playback of a single Cue across a standard piano keyboard, with each key applying a relative shift of pitch to the Cue in addition to playback. Click on the Keyboard icon to enable this mode.

### Voice Mode
Voice mode allows for 32 voices (or Cues) to be played back simultaneously. Click on the Voice mode button to enable **POLY** mode, and click it again to enable **MONO** mode.

## Cue Selection

Triggering a Cue will highlight that Cue, allowing you to adjust Cue parameters or change the Cue position and length.

Adjusting Cue parameters on several different Cues simultaneously can be achieved by selecting multiple Cues. Hold down the **Control / Command** key while clicking multiple Cues, and repeat the action to deselect.

The **Select All** button can also be used to quickly select all Cues.

- When a single Cue is selected, Cue parameters change to match the color of the Cue
- When multiple Cues are selected, Cue parameters change white. White-colored Cue parameters indicate that changing them will affect all selected Cues
- If multiple Cues are selected, Cue parameters show the default value, except when all selected Cues share the same value

## Renaming Cues

Cue Pads can be renamed by right-clicking on a pad and selecting **Rename**.

## Moving & Copying Cues

Cues can be moved between pads by dragging and dropping. Hold **Alt/Option** while dragging to copy a Cue to another pad instead of moving it.

