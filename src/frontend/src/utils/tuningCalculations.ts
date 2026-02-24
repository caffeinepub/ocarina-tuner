const A4_FREQUENCY = 440;
const SEMITONES_IN_OCTAVE = 12;
const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

export interface NoteInfo {
  note: string;
  octave: number;
  cents: number;
}

/**
 * Convert frequency to note name with cents deviation
 */
export function frequencyToNote(frequency: number): { note: string; cents: number } {
  const noteInfo = getNoteInfo(frequency);
  if (!noteInfo) {
    return { note: '', cents: 0 };
  }

  return {
    note: `${noteInfo.note}${noteInfo.octave}`,
    cents: noteInfo.cents,
  };
}

/**
 * Get detailed note information from frequency
 */
export function getNoteInfo(frequency: number): NoteInfo | null {
  if (frequency <= 0) return null;

  // Calculate semitones from A4
  const semitonesFromA4 = SEMITONES_IN_OCTAVE * Math.log2(frequency / A4_FREQUENCY);
  const nearestSemitone = Math.round(semitonesFromA4);
  const cents = Math.round((semitonesFromA4 - nearestSemitone) * 100);

  // Calculate note and octave
  // A4 is at index 9 (A) in octave 4
  const noteIndex = (9 + nearestSemitone) % SEMITONES_IN_OCTAVE;
  const octave = 4 + Math.floor((9 + nearestSemitone) / SEMITONES_IN_OCTAVE);

  // Handle negative modulo
  const adjustedNoteIndex = noteIndex >= 0 ? noteIndex : noteIndex + SEMITONES_IN_OCTAVE;

  return {
    note: NOTE_NAMES[adjustedNoteIndex],
    octave,
    cents,
  };
}

/**
 * Get target frequency for a given note and octave
 */
export function getTargetFrequency(note: string, octave: number): number {
  const noteIndex = NOTE_NAMES.indexOf(note);
  if (noteIndex === -1) return 0;

  // Calculate semitones from A4
  const semitonesFromA4 = (octave - 4) * SEMITONES_IN_OCTAVE + (noteIndex - 9);

  return A4_FREQUENCY * Math.pow(2, semitonesFromA4 / SEMITONES_IN_OCTAVE);
}

/**
 * Calculate cents deviation from target pitch
 */
export function getCentsOffPitch(frequency: number, targetFrequency: number): number {
  if (frequency <= 0 || targetFrequency <= 0) return 0;
  return Math.round(1200 * Math.log2(frequency / targetFrequency));
}
