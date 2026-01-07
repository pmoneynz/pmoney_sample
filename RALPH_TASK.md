---
task: Build P-Money Sample - Browser-based audio sampling application with 32 cue pads
test_command: "open index.html in browser, verify audio loads and plays"
---

# Task: P-Money Sample

Build a standalone browser-based music sampling application that enables users to load audio files, create up to 32 colored cue points, and perform creative sample manipulation through an intuitive pad-based interface. The application leverages the Web Audio API for real-time audio processing including time-stretching, key-shifting, filtering, and envelope control.

---

## Constraints

- **Browser-only** — No backend, no server-side processing
- **Static hosting compatible** — Must work on GitHub Pages (HTML, CSS, JS only)
- **No external audio dependencies** — All DSP via Web Audio API
- **No build step required** — Vanilla JS or single bundled file
- **Client-side storage only** — localStorage/IndexedDB for persistence
- **No DAW integration** — Standalone application, no plugin format
- **No Stems/AI separation** — Out of scope for this version
- **No Beatgrid editing** — Out of scope for this version

---

## High-Level Requirements

1. **File Loading & Management**
   - Drag-and-drop or file picker to load audio (WAV, MP3, AIFF, AAC, FLAC, OGG)
   - File analysis with progress indicator (extract BPM, key, duration)
   - Eject file functionality with full state reset

2. **Waveform Display**
   - Overview waveform showing entire track with cue markers
   - Main waveform with zoom, scrub, and freeze mode
   - Playhead visualization and click-to-seek

3. **32 Cue System**
   - Create cues by clicking empty pads (placed at playhead position)
   - Color-coded by position in waveform
   - Draggable start/end handles for position and length
   - Delete, rename, move, and copy cues between pads

4. **Cue Playback**
   - Hold mode (plays while held) and Trigger mode (plays to completion)
   - Mono voice (one at a time) and Poly voice (32 simultaneous)
   - Keyboard mode for chromatic pitch playback of single cue

5. **Per-Cue Parameters**
   - Level (-12dB to +12dB)
   - Filter (80Hz to 17kHz low-pass)
   - Attack/Release envelopes (0ms to 10s)
   - Reverse toggle
   - Key Shift (±24 semitones)
   - Time Stretch (25% to 400%)
   - Favorite toggle (protect from Autoset)

6. **Autoset Modes**
   - Find Samples (intelligent region detection)
   - Set Slicer (32 consecutive equal slices)
   - Set Random (32 random positions)
   - Key Shift Pad (duplicate cue across 32 pads with pitch increments)

7. **Global Controls**
   - Master output volume
   - BPM and Key display with adjustment
   - Velocity toggle for MIDI response
   - Undo/Redo system

8. **MIDI Support**
   - MIDI note input for pad triggering
   - MIDI velocity response
   - MIDI Learn for parameter mapping

9. **Session Persistence**
   - Auto-save state to localStorage
   - Restore cue positions and parameters on reload

---

## Technical Stack

| Component | Technology |
|-----------|------------|
| Audio Engine | Web Audio API (AudioContext, GainNode, BiquadFilterNode, etc.) |
| Waveform | HTML5 Canvas |
| State | Plain JS objects, localStorage for persistence |
| UI | Vanilla JS + CSS Grid/Flexbox |
| MIDI | Web MIDI API |

---

## Feature List Reference

All 62 features are defined in `feature_list.json` with:
- Unique IDs and categories (core, ui, audio, advanced, shortcuts)
- Priority ordering (1-62, lower = higher priority)
- Detailed verification_steps for each feature
- Tracking fields (passes, notes, completed_at)

**Category breakdown:**
- `core` (12 features): Audio loading, waveform, basic cue operations
- `ui` (15 features): Pad banks, zoom, handles, multi-select, drag/drop
- `audio` (12 features): Per-cue parameters, master output, BPM/key
- `advanced` (17 features): Playback modes, autoset, keyboard mode, MIDI
- `shortcuts` (6 features): Keyboard controls

---

## Ralph Instructions

### Initialization (First Run Only)

Detect first run: `.ralph/` directory doesn't exist.

1. **Create project structure**:
   ```
   pmoney_sample/
   ├── index.html          # Main application
   ├── css/
   │   └── styles.css      # All styles
   ├── js/
   │   ├── app.js          # Main app entry
   │   ├── audio-engine.js # Web Audio API wrapper
   │   ├── waveform.js     # Canvas rendering
   │   ├── cue-manager.js  # 32 cue state management
   │   ├── pad-ui.js       # Pad grid and interactions
   │   ├── parameters.js   # Cue parameter controls
   │   ├── autoset.js      # Autoset algorithms
   │   ├── midi.js         # Web MIDI integration
   │   └── storage.js      # localStorage persistence
   ├── .ralph/
   │   ├── progress.md
   │   └── guardrails.md
   ├── feature_list.json   # (already exists)
   ├── PRD.md              # (already exists)
   └── RALPH_TASK.md       # (this file)
   ```

2. **Create `init.sh`**:
   ```bash
   #!/bin/bash
   # P-Money Sample - Dev Environment Setup
   # Idempotent - safe to run multiple times
   
   echo "Starting local server..."
   python3 -m http.server 8080 &
   sleep 2
   echo "Server running at http://localhost:8080"
   echo "Open in browser to test"
   ```

3. **Initialize state files**:
   - `.ralph/progress.md` — "Project initialized, starting with feature: audio-load-file-picker"
   - `.ralph/guardrails.md` — Empty signs section

4. **Initial commit**:
   ```bash
   git add -A && git commit -m 'ralph: project initialization'
   ```

5. **Signal**: `RALPH_INITIALIZED`

---

### Session Start Protocol (Every Run)

```bash
1. pwd                                    # Confirm in pmoney_sample/
2. cat .ralph/progress.md                 # What happened before
3. cat feature_list.json | jq '.features[] | select(.passes == false) | .id' | head -1
                                          # Next feature to implement
4. git log --oneline -10                  # Recent commits
5. ./init.sh                              # Start dev server
6. # Open http://localhost:8080 in browser
7. # Smoke test: verify app loads without console errors
```

---

### Work Rules

- **ONE feature at a time** — Complete and commit before starting next
- **Priority order** — Always work on lowest priority number with `passes: false`
- **End-to-end verification** — Test in browser as user would, not just code inspection
- **Only mark `passes: true`** after completing ALL verification_steps in browser
- **Never delete features** from feature_list.json
- **Never modify** description or verification_steps (only passes, notes, completed_at)
- **Audio testing required** — Many features require actual audio playback verification

---

### Feature Workflow

```
1. Read feature from feature_list.json
2. Implement minimal code to satisfy ALL verification_steps
3. Open browser, follow verification_steps exactly
4. If any step fails → fix and re-test
5. When ALL steps pass:
   - Set "passes": true
   - Set "completed_at": "<ISO timestamp>"
   - Add any relevant "notes"
6. git add -A && git commit -m 'ralph: <feature-id> complete'
7. Update .ralph/progress.md
8. Move to next feature
```

---

### Clean Exit Protocol

Before context rotation or completion:

1. Ensure app loads without console errors
2. Ensure no half-implemented features
3. `git add -A && git commit -m 'ralph: <feature-id> - <summary>'`
4. Update `.ralph/progress.md`:
   - Features completed this session
   - Current feature in progress (if any)
   - Next feature to start
   - Any blockers or notes
5. Verify `feature_list.json` accurately reflects completion state

---

### Signals

| Signal | When |
|--------|------|
| `RALPH_INITIALIZED` | Initialization complete, ready to build |
| `RALPH_COMPLETE` | All 62 features pass |
| `RALPH_GUTTER` | Stuck on same issue 3+ times |
| `RALPH_BLOCKED: <reason>` | Need human input (e.g., audio files for testing) |

---

### Gutter Recovery

If stuck 3+ times on same issue:

1. Add a Sign to `.ralph/guardrails.md`:
   ```markdown
   ### Sign: <Title>
   - Trigger: <When this applies>
   - Instruction: <What to do instead>
   - Added after: <What failure prompted this>
   ```

2. Try fundamentally different approach

3. If still stuck: `RALPH_GUTTER`

---

### Known Challenges

| Challenge | Mitigation |
|-----------|------------|
| Web Audio API requires user gesture | First interaction must trigger AudioContext.resume() |
| Time stretch without pitch change | Use playbackRate + detune, or implement phase vocoder |
| Waveform rendering performance | Use OfflineAudioContext for analysis, cache rendered data |
| MIDI requires HTTPS in some browsers | Test locally with http://localhost |
| Large audio files | Decode progressively, don't load entire file into memory at once |

---

### Success Criteria

Application is complete when:
- All 62 features in `feature_list.json` have `passes: true`
- App works in Chrome, Firefox, and Safari
- No console errors during normal operation
- Session state persists across page reloads
- Signal: `RALPH_COMPLETE`

---

### File References

- `feature_list.json` — Source of truth for all features and completion status
- `PRD.md` — Detailed product requirements and specifications
- `.ralph/progress.md` — Session-to-session continuity notes
- `.ralph/guardrails.md` — Learned lessons and failure prevention

