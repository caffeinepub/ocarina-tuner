/**
 * Generate and play a celebratory sound effect using Web Audio API
 */
export function playCelebrationSound() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = audioContext.currentTime;

    // Create a simple ascending major chord progression
    const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const duration = 0.15;
    const gap = 0.05;

    frequencies.forEach((freq, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = freq;
      oscillator.type = 'sine';

      const startTime = now + index * (duration + gap);
      const endTime = startTime + duration;

      // Envelope
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, endTime);

      oscillator.start(startTime);
      oscillator.stop(endTime);
    });

    // Clean up after all notes finish
    setTimeout(() => {
      audioContext.close();
    }, (frequencies.length * (duration + gap) + 0.5) * 1000);
  } catch (error) {
    console.error('Failed to play celebration sound:', error);
  }
}
