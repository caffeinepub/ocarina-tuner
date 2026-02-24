import { useState, useEffect } from 'react';
import { TuningGauge } from './TuningGauge';
import { FrequencyDisplay } from './FrequencyDisplay';
import { OctaveProgressDisplay } from './OctaveProgressDisplay';
import { useAudioInput } from '../hooks/useAudioInput';
import { usePitchDetection } from '../hooks/usePitchDetection';
import { useKeySignature } from '../hooks/useKeySignature';
import { useOctaveProgress } from '../hooks/useOctaveProgress';
import { playCelebrationSound } from '../utils/celebrationSound';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Music } from 'lucide-react';
import { SiX, SiGithub } from 'react-icons/si';
import { toast } from 'sonner';

export function TunerLayout() {
  const [isListening, setIsListening] = useState(false);
  const { startAudio, stopAudio, analyserNode, isActive, error: audioError } = useAudioInput();
  const { frequency, note, cents, confidence } = usePitchDetection(analyserNode, isActive);
  const { selectedKey, isKeyLocked } = useKeySignature(note, confidence, isListening);
  const octaveProgress = useOctaveProgress(note, cents, confidence, selectedKey, isListening);

  const handleToggleListening = async () => {
    if (isListening) {
      stopAudio();
      setIsListening(false);
    } else {
      const success = await startAudio();
      if (success) {
        setIsListening(true);
      }
    }
  };

  // Handle octave completion
  useEffect(() => {
    if (octaveProgress.justCompleted) {
      playCelebrationSound();
      toast.success('🎉 Octave Complete!', {
        description: 'Well done! You\'ve tuned all notes in the scale.',
        duration: 5000,
      });
    }
  }, [octaveProgress.justCompleted]);

  const currentYear = new Date().getFullYear();
  const appIdentifier = encodeURIComponent(window.location.hostname || 'ocarina-tuner');

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-accent/5">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm bg-background/80 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-tuning-sharp via-tuning-intune to-tuning-flat flex items-center justify-center">
                <Music className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Ocarina Tuner</h1>
                <p className="text-sm text-muted-foreground">4-Hole Ocarina Tuning Tool</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-accent rounded-lg transition-colors"
                aria-label="GitHub"
              >
                <SiGithub className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 hover:bg-accent rounded-lg transition-colors"
                aria-label="Twitter"
              >
                <SiX className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-2xl space-y-8">
          {/* Tuning Gauge */}
          <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
            <TuningGauge cents={cents} isActive={isListening && confidence > 0.85} />
          </div>

          {/* Octave Progress Display */}
          {selectedKey && isListening && (
            <OctaveProgressDisplay
              selectedKey={selectedKey}
              completedNotes={octaveProgress.completedNotes}
              totalNotes={octaveProgress.totalNotes}
              progress={octaveProgress.progress}
              isComplete={octaveProgress.isComplete}
            />
          )}

          {/* Frequency Display */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
            <FrequencyDisplay
              frequency={frequency}
              note={note}
              cents={cents}
              isActive={isListening && confidence > 0.85}
              selectedKey={selectedKey}
              isDetectingKey={isListening && !isKeyLocked}
            />
          </div>

          {/* Control Button */}
          <div className="flex flex-col items-center gap-4">
            <Button
              size="lg"
              onClick={handleToggleListening}
              className="w-48 h-14 text-lg font-semibold rounded-full shadow-lg transition-all hover:scale-105"
              variant={isListening ? 'destructive' : 'default'}
            >
              {isListening ? (
                <>
                  <MicOff className="w-5 h-5 mr-2" />
                  Stop Listening
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5 mr-2" />
                  Start Tuning
                </>
              )}
            </Button>

            {audioError && (
              <div className="text-sm text-destructive text-center max-w-md">
                {audioError}
              </div>
            )}

            {!isListening && !audioError && (
              <p className="text-sm text-muted-foreground text-center max-w-md">
                Click "Start Tuning" to begin. The tuner will automatically detect your ocarina's key from the first note you play.
              </p>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-muted/30 border border-border/50 rounded-xl p-6 space-y-3">
            <h3 className="font-semibold text-lg">How to Use:</h3>
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
              <li>Click "Start Tuning" and allow microphone access</li>
              <li>Play any note on your ocarina - the tuner will auto-detect your key</li>
              <li>Watch the gauge - aim for the center (green) for perfect tuning</li>
              <li>Hold each note in tune for 0.5 seconds to mark it as complete</li>
              <li>Complete all notes in the scale to reach the octave!</li>
            </ol>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 backdrop-blur-sm bg-background/80 py-6 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {currentYear} Ocarina Tuner. All rights reserved.</p>
            <p>
              Built with love using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appIdentifier}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
