/**
 * Autocorrelation-based pitch detection algorithm
 * Based on the algorithm described at: https://alexanderell.is/posts/tuner/
 */

interface PitchDetectionResult {
  frequency: number;
  confidence: number;
}

export function autoCorrelate(buffer: Float32Array, sampleRate: number): PitchDetectionResult {
  // Compute RMS (root mean square) to check if there's enough signal
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);

  // If signal is too quiet, return no pitch
  if (rms < 0.01) {
    return { frequency: -1, confidence: 0 };
  }

  // Find the first zero crossing
  let lastZeroCrossing = 0;
  for (let i = 1; i < buffer.length; i++) {
    if (buffer[i - 1] >= 0 && buffer[i] < 0) {
      lastZeroCrossing = i;
      break;
    }
  }

  // Autocorrelation
  const maxSamples = Math.floor(buffer.length / 2);
  let bestOffset = -1;
  let bestCorrelation = 0;
  let foundGoodCorrelation = false;

  for (let offset = lastZeroCrossing; offset < maxSamples; offset++) {
    let correlation = 0;

    for (let i = 0; i < maxSamples; i++) {
      correlation += Math.abs(buffer[i] - buffer[i + offset]);
    }

    correlation = 1 - correlation / maxSamples;

    if (correlation > 0.9 && correlation > bestCorrelation) {
      foundGoodCorrelation = true;
      bestCorrelation = correlation;
      bestOffset = offset;
    }
  }

  if (!foundGoodCorrelation || bestOffset === -1) {
    return { frequency: -1, confidence: 0 };
  }

  // Parabolic interpolation for better accuracy
  let shift = 0;
  if (bestOffset > 0 && bestOffset < maxSamples - 1) {
    const y1 = getCorrelation(buffer, bestOffset - 1, maxSamples);
    const y2 = bestCorrelation;
    const y3 = getCorrelation(buffer, bestOffset + 1, maxSamples);

    const a = (y1 + y3 - 2 * y2) / 2;
    const b = (y3 - y1) / 2;

    if (a !== 0) {
      shift = -b / (2 * a);
    }
  }

  const frequency = sampleRate / (bestOffset + shift);

  // Filter out unrealistic frequencies for musical instruments
  if (frequency < 50 || frequency > 2000) {
    return { frequency: -1, confidence: 0 };
  }

  return { frequency, confidence: bestCorrelation };
}

function getCorrelation(buffer: Float32Array, offset: number, maxSamples: number): number {
  let correlation = 0;
  for (let i = 0; i < maxSamples; i++) {
    correlation += Math.abs(buffer[i] - buffer[i + offset]);
  }
  return 1 - correlation / maxSamples;
}
