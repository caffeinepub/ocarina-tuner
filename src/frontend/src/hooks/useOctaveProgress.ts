import { useState, useEffect, useRef } from 'react';
import { normalizeNoteName, getOctaveSequence } from '../utils/ocarinaTuning';

interface OctaveProgressState {
  completedNotes: Set<string>;
  totalNotes: number;
  progress: number;
  isComplete: boolean;
  justCompleted: boolean;
}

const CENTS_THRESHOLD = 10;
const HOLD_DURATION_MS = 500;

export function useOctaveProgress(
  detectedNote: string,
  cents: number,
  confidence: number,
  selectedKey: string | null,
  isListening: boolean
) {
  const [state, setState] = useState<OctaveProgressState>({
    completedNotes: new Set(),
    totalNotes: 0,
    progress: 0,
    isComplete: false,
    justCompleted: false,
  });

  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastNoteRef = useRef<string>('');
  const completionFiredRef = useRef(false);

  useEffect(() => {
    // Reset when recording stops or key changes
    if (!isListening || !selectedKey) {
      setState({
        completedNotes: new Set(),
        totalNotes: 0,
        progress: 0,
        isComplete: false,
        justCompleted: false,
      });
      completionFiredRef.current = false;
      lastNoteRef.current = '';
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      return;
    }

    // Initialize total notes for the key
    const octaveSequence = getOctaveSequence(selectedKey);
    const totalNotes = octaveSequence.length;

    // Check if note is in tune
    const isInTune = Math.abs(cents) <= CENTS_THRESHOLD && confidence > 0.9;
    const currentNoteName = normalizeNoteName(detectedNote);

    if (isInTune && detectedNote && octaveSequence.includes(currentNoteName)) {
      // Same note held - start/continue timer
      if (currentNoteName === lastNoteRef.current) {
        return;
      }

      lastNoteRef.current = currentNoteName;

      // Clear any existing timer
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }

      // Start new timer
      holdTimerRef.current = setTimeout(() => {
        setState(prev => {
          const newCompleted = new Set(prev.completedNotes);
          newCompleted.add(currentNoteName);
          const progress = (newCompleted.size / totalNotes) * 100;
          const isComplete = newCompleted.size === totalNotes;
          const justCompleted = isComplete && !completionFiredRef.current;

          if (justCompleted) {
            completionFiredRef.current = true;
          }

          return {
            completedNotes: newCompleted,
            totalNotes,
            progress,
            isComplete,
            justCompleted,
          };
        });
      }, HOLD_DURATION_MS);
    } else {
      // Note changed or out of tune - clear timer
      lastNoteRef.current = '';
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    }

    // Update total notes if not set
    if (state.totalNotes === 0) {
      setState(prev => ({ ...prev, totalNotes }));
    }
  }, [detectedNote, cents, confidence, selectedKey, isListening, state.totalNotes]);

  // Reset justCompleted flag after it's been read
  useEffect(() => {
    if (state.justCompleted) {
      const timer = setTimeout(() => {
        setState(prev => ({ ...prev, justCompleted: false }));
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [state.justCompleted]);

  return state;
}
