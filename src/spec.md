# Specification

## Summary
**Goal:** Add automatic key detection, octave completion tracking, and celebration notifications to the ocarina tuner.

**Planned changes:**
- Remove manual key selection UI and implement automatic key detection based on the first note played
- Track progress of successfully tuned notes in the detected key's scale
- Display visual feedback showing which scale notes have been tuned and overall progress
- Play celebratory sound and show visual notification when all notes in the octave are completed

**User-visible outcome:** Users can start playing, the tuner automatically detects their key, tracks which notes they've tuned successfully, shows their progress toward completing the full octave, and celebrates with sound and visual effects when they finish.
