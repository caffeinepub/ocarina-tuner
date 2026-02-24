import { useState, useEffect } from 'react';
import { getKeySignatureOptions, detectKeyFromNote } from '../utils/ocarinaTuning';

export function useKeySignature(detectedNote: string, confidence: number, isListening: boolean) {
  const keyOptions = getKeySignatureOptions();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isKeyLocked, setIsKeyLocked] = useState(false);

  useEffect(() => {
    // Reset when recording stops
    if (!isListening) {
      setSelectedKey(null);
      setIsKeyLocked(false);
      return;
    }

    // Auto-detect key from first confident note
    if (!isKeyLocked && detectedNote && confidence > 0.9) {
      const detectedKey = detectKeyFromNote(detectedNote);
      if (detectedKey) {
        setSelectedKey(detectedKey);
        setIsKeyLocked(true);
      }
    }
  }, [detectedNote, confidence, isListening, isKeyLocked]);

  return {
    selectedKey,
    keyOptions,
    isKeyLocked,
  };
}
