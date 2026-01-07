# Miscellaneous

This section covers additional features and functionality in P-Money Sample that don't fit into the other categories.

## Undo / Redo

P-Money Sample includes Undo and Redo functionality for Cue parameter changes.

- Click the **Undo** button (or use the keyboard shortcut) to reverse the last parameter change
- Click the **Redo** button to restore a change that was undone
- Multiple levels of undo/redo are supported

## Keyboard Shortcuts

P-Money Sample supports various keyboard shortcuts for faster workflow:

| Shortcut | Action |
|----------|--------|
| **+** / **-** | Zoom in/out on waveform |
| **Delete** | Delete selected Cue |
| **Shift + Click** | Delete Cue (including favorites) |
| **Ctrl/Cmd + Click** | Multi-select Cues |
| **Alt + Click (on Key)** | Cycle key display format |
| **Ctrl/Cmd + Drag** | Fine parameter adjustment |
| **Shift + Click (on parameter)** | Reset to default value |

## MIDI Mapping

P-Money Sample supports MIDI input for triggering Cues and controlling parameters.

### MIDI Note Input
- Pads respond to MIDI notes for triggering Cues
- Velocity sensitivity can be enabled/disabled via the Velocity toggle
- Keyboard mode maps a piano keyboard layout for pitch-shifted playback

### MIDI Learn
Use MIDI Learn to assign hardware controllers to P-Money Sample parameters for hands-on control.

## Sync

The Sync button allows you to lock P-Money Sample's playback tempo to your host DAW's tempo. When enabled:

- Source files will be time-stretched to match the DAW tempo
- BPM changes in the DAW will be followed automatically
- Cues will maintain their musical timing relative to the project

## Velocity

When the Velocity toggle is enabled, the volume of triggered Cues will respond to MIDI velocity values. This allows for more expressive performances when using MIDI controllers or drum pads.

## Master Output

The Master Output control adjusts the overall volume level of P-Money Sample's audio output. This is useful for gain-staging within your DAW project.

## Session Management

P-Money Sample saves its state within your DAW project, including:

- Loaded source file (and file path)
- All Cue positions and lengths
- Cue parameter settings
- Global settings (Sync, Velocity, Voice mode, etc.)

When you save and reopen your DAW project, P-Money Sample will restore its complete state.

## Related Topics

- Overview
- Auto Looping
- Source Player
- Stems
- Beatgrids

