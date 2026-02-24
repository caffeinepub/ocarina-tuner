import { useState, useEffect, useRef } from 'react';
import { autoCorrelate } from '../utils/audioProcessing';
import { frequencyToNote, getCentsOffPitch } from '../utils/tuningCalculations';

export function usePitchDetection(analyserNode: AnalyserNode | null, isActive: boolean) {
  const [frequency, setFrequency] = useState(0);
  const [note, setNote] = useState('');
  const [cents, setCents] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!analyserNode || !isActive) {
      setFrequency(0);
      setNote('');
      setCents(0);
      setConfidence(0);
      return;
    }

    const bufferLength = analyserNode.fftSize;
    const buffer = new Float32Array(bufferLength);

    const detectPitch = () => {
      analyserNode.getFloatTimeDomainData(buffer);

      const result = autoCorrelate(buffer, analyserNode.context.sampleRate);

      if (result.frequency > 0 && result.confidence > 0.85) {
        setFrequency(result.frequency);
        setConfidence(result.confidence);

        const noteInfo = frequencyToNote(result.frequency);
        setNote(noteInfo.note);
        setCents(noteInfo.cents);
      } else {
        setFrequency(0);
        setNote('');
        setCents(0);
        setConfidence(result.confidence);
      }

      rafIdRef.current = requestAnimationFrame(detectPitch);
    };

    detectPitch();

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [analyserNode, isActive]);

  return { frequency, note, cents, confidence };
}
