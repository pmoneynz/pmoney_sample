# P-Money Sample - Product Requirements Document

**Version:** 1.0  
**Created:** January 7, 2026  
**Platform:** Standalone Web Application (Browser-only)  
**Target Browsers:** Safari, Chrome, Firefox

---

## Executive Summary

P-Money Sample is a browser-based music sampling application that enables users to load audio files, create up to 32 colored cue points, and perform creative sample manipulation through an intuitive pad-based interface. The application leverages the Web Audio API for real-time audio processing including time-stretching, key-shifting, filtering, and envelope control.

---

## Product Vision

A powerful yet accessible sampling tool that runs entirely in the browser, requiring no installation or external dependencies. Users can drag in any audio file and immediately begin chopping, manipulating, and performing with samples using a visual pad interface.

---

## Target Users

- Music producers seeking a lightweight sampling tool
- DJs preparing sample sets for performances
- Hobbyist musicians experimenting with audio manipulation
- Content creators needing quick audio editing capabilities

---

## Technical Constraints

| Constraint | Details |
|------------|---------|
| Platform | Web browser only (no native app, no DAW plugin) |
| Hosting | Static hosting compatible (GitHub Pages) |
| Backend | None - all processing client-side via Web Audio API |
| Storage | Browser localStorage/IndexedDB for session persistence |
| File Access | Local files only via File API / drag-drop |

---

## Core Architecture

### Audio Engine
- Web Audio API for all audio processing
- AudioContext with proper lifecycle management
- OfflineAudioContext for waveform analysis
- Real-time DSP for filters, pitch shift, time stretch

### State Management
- 32 cue slots with individual parameter states
- Undo/redo history stack
- Session serialization for persistence

### UI Framework
- Responsive canvas-based waveform rendering
- CSS Grid/Flexbox for pad layout
- Touch-friendly for tablet use

---

## Feature Categories

### 1. Core Audio (Priority 1-10)
Fundamental audio loading, playback, and cue creation capabilities.

### 2. UI/UX (Priority 11-25)
Visual interface elements, navigation, and interaction patterns.

### 3. Audio Processing (Priority 26-40)
Per-cue audio manipulation: level, filter, envelope, pitch, time.

### 4. Advanced Features (Priority 41-55)
Playback modes, autoset algorithms, keyboard mode, MIDI support.

### 5. Keyboard Shortcuts (Priority 56-65)
Power-user keyboard controls for efficient workflow.

---

## Detailed Requirements

### 1. File Loading & Management

#### 1.1 Load Audio File
- **Method 1:** Drag and drop from OS file explorer onto application window
- **Method 2:** Click "Load audio file" button to open native file picker
- **Supported Formats:** WAV, AIFF, MP3, AAC/M4A, FLAC, OGG
- **Behavior:** Upon successful load, file is decoded and analyzed

#### 1.2 File Analysis
- Automatic analysis begins immediately after successful file load
- Progress bar displays analysis completion percentage
- Cancel button allows user to abort analysis
- Analysis extracts: duration, detected BPM, detected key

#### 1.3 Eject File
- Mouseover track info area reveals eject button
- Clicking eject unloads current file completely
- **Warning:** Ejecting discards ALL existing cues
- Returns to empty "Load audio file" state

#### 1.4 Quick Replace
- Dragging new file while one is loaded performs automatic eject + load
- No confirmation required (destructive action by design)

---

### 2. Source Player (Waveform Display)

#### 2.1 Main Waveform
- Displays zoomed section of audio file
- Shows cue markers at their positions
- Shows playhead position (vertical line)
- Click and drag to scrub playhead position
- Hover reveals zoom and freeze controls

#### 2.2 Waveform Overview
- Displays entire audio file waveform (minimap)
- Shows all 32 cue positions as colored markers
- Shows playhead position
- Click anywhere to jump playhead to that position

#### 2.3 Zoom Control
- Plus (+) button to zoom in
- Minus (-) button to zoom out
- Mouse wheel scroll while hovering waveform
- Keyboard shortcuts: + and - keys
- Zoom range: full track view to sample-level detail

#### 2.4 Freeze Mode
- Toggle button appears on waveform hover
- When enabled: waveform view stays fixed during playback
- Purpose: stable view while editing cue parameters
- Playhead continues to move but view doesn't scroll

---

### 3. Cue System (32 Cues)

#### 3.1 Cue Creation
- **Via Pad Click:** Click empty pad → creates cue at current playhead position
- **Via Autoset:** Automatic cue generation based on selected algorithm
- New cue inherits color based on position in waveform (color spectrum mapping)

#### 3.2 Cue Visual Representation
- **Empty Pad:** Dark grey color
- **Set Pad:** Colored based on waveform position
- **Cue Marker:** Visible on both main waveform and overview
- **Start Handle:** Small triangle at top of cue region
- **End Handle:** Small triangle at bottom of cue region
- **Cue Region:** Opaque colored overlay between handles (visible when selected)

#### 3.3 Cue Position & Length Editing
- Drag start handle to change cue start position
- Drag end handle to change cue length
- Cue region updates in real-time during drag

#### 3.4 Cue Deletion
- Select cue → press Delete key
- Shift + Click on cue (deletes even favorited cues)
- Pad returns to dark grey (empty) state

#### 3.5 Cue Selection
- Click pad to select single cue
- Ctrl/Cmd + Click to add/remove from multi-selection
- Select All button selects all 32 cues
- Multi-selected cues show white parameter controls

#### 3.6 Cue Rename
- Right-click pad → context menu → "Rename"
- Text input for custom cue name
- Name displays on pad

#### 3.7 Cue Move & Copy
- Drag cue from one pad to another to move
- Alt/Option + Drag to copy cue to another pad

---

### 4. Cue Playback

#### 4.1 Trigger Playback
- Click pad with mouse to trigger cue
- Pad lights up during playback
- Audio plays from cue start position

#### 4.2 Hold Mode (Default)
- Audio plays only while pad/trigger is held
- Release stops playback (subject to release envelope)
- Playhead returns to cue start after release
- If cue has set length: pauses at end until released

#### 4.3 Trigger Mode
- Single press plays cue to completion (or to cue length)
- Release has no effect on playback continuation
- Release envelope begins after attack time completes
- Playhead stops at end position until next trigger

#### 4.4 Voice Modes
- **Mono:** One cue plays at a time (new cue cuts off previous)
- **Poly:** Up to 32 simultaneous cue voices

---

### 5. Pad Interface

#### 5.1 Pad Grid
- 8 pads visible per bank
- 4 banks total (32 pads / 32 cues)
- Bank navigation arrows to switch between banks

#### 5.2 Pad States
- **Empty:** Dark grey, no cue assigned
- **Set:** Colored based on cue position in waveform
- **Selected:** Highlighted/outlined
- **Playing:** Illuminated/pulsing feedback

#### 5.3 Pad Interaction
- Click: Trigger cue (if set) or create cue (if empty)
- Right-click: Context menu (rename, delete, etc.)
- Drag: Move cue to another pad
- Alt + Drag: Copy cue

---

### 6. Cue Parameters

Each cue has individually adjustable parameters. Click and drag to adjust.

#### 6.1 Level
- Range: -12dB to +12dB
- Default: 0dB
- Controls individual cue volume

#### 6.2 Filter
- Range: 80Hz to 17kHz
- Default: Bypass (no filter)
- Low-pass filter with frequency cutoff

#### 6.3 Attack
- Range: 0.00ms to 10.0s
- Default: 0ms (instant)
- Time for cue to reach peak volume

#### 6.4 Release
- Range: 0.00ms to 10.0s
- Default: 0ms (instant)
- Time for cue to fade to silence after trigger release

#### 6.5 Reverse
- Toggle: On/Off
- Default: Off
- Plays cue audio in reverse direction

#### 6.6 Key Shift
- Range: -24 to +24 semitones
- Default: 0 (original pitch)
- Pitch shift without tempo change

#### 6.7 Time Stretch
- Range: -75% to +300% (0.25x to 4x speed)
- Default: 100% (original tempo)
- Tempo change without pitch change

#### 6.8 Favorite
- Toggle: On/Off
- Default: Off
- Protected cues are not overwritten by Autoset

---

### 7. Keyboard Mode

#### 7.1 Activation
- Click keyboard icon to enable
- Single cue becomes mapped across piano keyboard layout

#### 7.2 Pitch Mapping
- Each key triggers cue at different pitch
- Standard chromatic keyboard layout
- Center key = original pitch

#### 7.3 Glide (Keyboard Mode Only)
- Replaces Favorite toggle when keyboard mode active
- Range: OFF to 5.00s
- Smooth pitch transition between overlapping notes
- **Mono only** - not available in Poly mode

#### 7.4 Glide Modes
- **Trigger:** Each note retriggers envelope
- **Sustain:** Voice continues, only pitch changes

---

### 8. Autoset System

#### 8.1 Autoset Button
- Located bottom-left of interface
- Displays currently selected mode
- Click to execute autoset
- Dropdown arrow to select mode

#### 8.2 Find Samples Mode (Default)
- Algorithm detects sample-worthy regions
- Places cues randomly but on-beat within those regions
- Press repeatedly for different results

#### 8.3 Set Slicer Mode
- Creates 32 consecutive cues
- Starts from current playhead position
- Equal-length slices
- Forms a "domain" that can be played sequentially

#### 8.4 Set Random Mode
- Places 32 cues at random positions
- Press repeatedly to re-randomize

#### 8.5 Key Shift Pad Mode
- Requires: Select one cue first
- Duplicates selected cue across all 32 pads
- Each pad at different pitch increment
- Creates melodic/harmonic performance layout

#### 8.6 Favorite Protection
- Cues marked as Favorite are NEVER overwritten by any Autoset mode
- Allows iterative refinement: favorite good cues, autoset rest

---

### 9. Global Controls

#### 9.1 Cue Play Mode Toggle
- Toggle between Hold and Trigger modes
- Affects all cue playback behavior

#### 9.2 Voice Mode Toggle
- Toggle between Mono and Poly
- Mono: one voice, Poly: 32 voices

#### 9.3 Master Output
- Range: -∞ to +6dB (or similar)
- Controls overall application output volume

#### 9.4 BPM Display
- Shows detected/current BPM
- Adjustable via click-drag

#### 9.5 Key/Detune Display
- Toggle between Key (musical) and Detune (cents) display
- Alt + Click to cycle display format
- Adjustable via click-drag

#### 9.6 Velocity Toggle
- When ON: Cue volume responds to MIDI velocity
- When OFF: All triggers at full velocity

---

### 10. Track Info Display

#### 10.1 Display Contents
- Track filename or title
- Original detected key
- Original detected BPM
- Elapsed time / current position

#### 10.2 Eject Button
- Hidden by default
- Revealed on mouseover
- Click to unload current file

---

### 11. Undo/Redo System

#### 11.1 Undo
- Reverses last parameter change
- Multiple levels supported
- Button in UI + keyboard shortcut

#### 11.2 Redo
- Restores undone change
- Multiple levels supported
- Button in UI + keyboard shortcut

#### 11.3 Tracked Actions
- Cue parameter changes (level, filter, attack, release, etc.)
- Cue creation and deletion
- Cue position/length changes

---

### 12. Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| + | Zoom in on waveform |
| - | Zoom out on waveform |
| Delete | Delete selected cue(s) |
| Shift + Click (cue) | Force delete cue (ignores favorite) |
| Ctrl/Cmd + Click | Multi-select cues |
| Alt + Click (key display) | Cycle key display format |
| Ctrl/Cmd + Drag | Fine parameter adjustment |
| Shift + Click (parameter) | Reset parameter to default |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Shift + Z | Redo |

---

### 13. MIDI Support

#### 13.1 MIDI Note Input
- Pads respond to MIDI notes
- Note mapping: configurable or standard (C1 = Pad 1, etc.)
- Works with USB/Bluetooth MIDI controllers

#### 13.2 MIDI Velocity
- When Velocity toggle ON: note velocity affects cue volume
- Velocity 127 = full volume, Velocity 1 = minimum

#### 13.3 MIDI Learn
- Activate MIDI Learn mode
- Touch parameter → send MIDI CC → mapping created
- Allows hardware control of any parameter

---

### 14. Session Persistence

#### 14.1 Auto-Save State
- Application state saved to browser localStorage
- Includes: all cue positions, lengths, parameters
- Includes: global settings (voice mode, play mode, etc.)

#### 14.2 State Restoration
- On page reload: prompt to restore previous session
- Or: automatic restoration

#### 14.3 Limitations
- Audio file itself NOT stored (too large)
- User must re-load audio file
- File path reference stored for "Locate" functionality

---

## UI Layout Specification

```
┌─────────────────────────────────────────────────────────────────┐
│  [Undo][Redo]    [Hold/Trigger]  [Mono/Poly]                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  WAVEFORM OVERVIEW                       │   │
│  │  (full track, all cue markers, playhead)                │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    MAIN WAVEFORM                         │   │
│  │  (zoomed view, cue handles, scrub area)                 │   │
│  │                                          [+][-][❄][Grid] │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────────────────────────┬──────────────────────────┐   │
│  │         TRACK INFO           │      KEY | BPM           │   │
│  │  Artist - Title              │      Am  | 120           │   │
│  │  Duration: 03:24             │   [Velocity] [Master]    │   │
│  └──────────────────────────────┴──────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  [◀]  [PAD1] [PAD2] [PAD3] [PAD4]                       │   │
│  │       [PAD5] [PAD6] [PAD7] [PAD8]  [▶]                  │   │
│  │                                                          │   │
│  │  [Autoset ▼]  [Select All]  [Clear All]  [⌨ Keyboard]   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  CUE PARAMETERS                                          │   │
│  │  [Level] [Filter] [Attack] [Release]                    │   │
│  │  [Reverse] [Key Shift] [Time Stretch] [★ Fav]           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Initial Load Time | < 2 seconds |
| Audio File Decode | < 5 seconds for 10MB file |
| Waveform Render | < 1 second |
| Cue Trigger Latency | < 10ms |
| Memory Usage | < 500MB for typical session |
| Browser Compatibility | Chrome 90+, Firefox 88+, Safari 14+ |

---

## Out of Scope (This Version)

- ❌ Stems / AI audio separation
- ❌ Beatgrid editing
- ❌ DAW plugin / VST / AU format
- ❌ DAW tempo sync
- ❌ Cloud storage / account system
- ❌ Audio file export / rendering
- ❌ P-Money DJ cue import
- ❌ Mobile app (native iOS/Android)

---

## Appendix: File Format Support

| Format | Extension | Codec | Priority |
|--------|-----------|-------|----------|
| WAV | .wav | PCM | High |
| AIFF | .aiff, .aif | PCM | High |
| MP3 | .mp3 | MPEG Layer 3 | High |
| AAC | .m4a, .aac | AAC | Medium |
| FLAC | .flac | FLAC | Medium |
| OGG | .ogg | Vorbis | Low |

*Format support depends on browser's native decoding capabilities via Web Audio API.*

---

*End of PRD*

