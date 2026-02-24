/**
 * Ocarina tuning utilities for 4-hole ocarinas
 * 4-hole ocarinas typically play a diatonic scale over one octave
 */

export interface KeySignatureOption {
  value: string;
  label: string;
  rootNote: string;
}

/**
 * Get available key signature options for 4-hole ocarinas
 */
export function getKeySignatureOptions(): KeySignatureOption[] {
  return [
    { value: 'C', label: 'C Major', rootNote: 'C' },
    { value: 'G', label: 'G Major', rootNote: 'G' },
    { value: 'D', label: 'D Major', rootNote: 'D' },
    { value: 'F', label: 'F Major', rootNote: 'F' },
    { value: 'A', label: 'A Major', rootNote: 'A' },
    { value: 'E', label: 'E Major', rootNote: 'E' },
    { value: 'Bb', label: 'B♭ Major', rootNote: 'B♭' },
    { value: 'Eb', label: 'E♭ Major', rootNote: 'E♭' },
  ];
}

/**
 * Get the scale notes for a given key signature
 * Returns the diatonic scale starting from the root note
 */
export function getScaleNotes(key: string): string[] {
  const majorScalePattern = [0, 2, 4, 5, 7, 9, 11, 12]; // Whole and half steps
  const noteNames = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

  // Find root note index
  let rootIndex = noteNames.indexOf(key);
  if (rootIndex === -1 && key === 'Bb') rootIndex = 10; // A♯/B♭
  if (rootIndex === -1 && key === 'Eb') rootIndex = 3; // D♯/E♭

  const scale: string[] = [];
  for (const interval of majorScalePattern) {
    const noteIndex = (rootIndex + interval) % 12;
    scale.push(noteNames[noteIndex]);
  }

  return scale;
}

/**
 * Get expected notes for a 4-hole ocarina in a given key
 * Typically covers one octave of the diatonic scale
 */
export function getOcarinaNotesForKey(key: string): string[] {
  const scale = getScaleNotes(key);
  // 4-hole ocarinas typically play 5-8 notes depending on fingering
  return scale.slice(0, 8);
}

/**
 * Detect the most likely key signature from a detected note
 * Uses the note name (without octave) to determine the key
 */
export function detectKeyFromNote(noteWithOctave: string): string | null {
  // Extract note name without octave (e.g., "C4" -> "C")
  const noteName = noteWithOctave.replace(/[0-9]/g, '');
  
  // For simplicity, assume the first note is the root of the key
  // In a more sophisticated implementation, we could track multiple notes
  const keyOptions = getKeySignatureOptions();
  const matchingKey = keyOptions.find(k => k.rootNote === noteName);
  
  // If exact match found, return it
  if (matchingKey) {
    return matchingKey.value;
  }
  
  // Default to C if no match (most common)
  return 'C';
}

/**
 * Normalize note name by removing octave number
 */
export function normalizeNoteName(noteWithOctave: string): string {
  return noteWithOctave.replace(/[0-9]/g, '');
}

/**
 * Check if a note belongs to a key's diatonic scale
 */
export function isNoteInScale(noteWithOctave: string, key: string): boolean {
  const noteName = normalizeNoteName(noteWithOctave);
  const scaleNotes = getScaleNotes(key);
  return scaleNotes.includes(noteName);
}

/**
 * Get the full octave sequence for a key (including the completing octave note)
 */
export function getOctaveSequence(key: string): string[] {
  return getScaleNotes(key); // Already includes the octave note at index 7
}
