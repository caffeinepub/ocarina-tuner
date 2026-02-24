import { getTargetFrequency, getNoteInfo } from '../utils/tuningCalculations';

interface FrequencyDisplayProps {
  frequency: number;
  note: string;
  cents: number;
  isActive: boolean;
  selectedKey: string | null;
  isDetectingKey: boolean;
}

export function FrequencyDisplay({
  frequency,
  note,
  cents,
  isActive,
  selectedKey,
  isDetectingKey,
}: FrequencyDisplayProps) {
  const noteInfo = getNoteInfo(frequency);
  const targetFrequency = noteInfo ? getTargetFrequency(noteInfo.note, noteInfo.octave) : 0;

  const getTuningStatus = () => {
    if (!isActive || !noteInfo) return 'Waiting for input...';
    if (Math.abs(cents) < 5) return 'In Tune! ✓';
    if (cents < -5) return 'Too Flat ♭';
    return 'Too Sharp ♯';
  };

  const getStatusColor = () => {
    if (!isActive || !noteInfo) return 'text-muted-foreground';
    if (Math.abs(cents) < 5) return 'text-tuning-intune';
    if (cents < -5) return 'text-tuning-flat';
    return 'text-tuning-sharp';
  };

  return (
    <div className="space-y-6">
      {/* Status */}
      <div className="text-center">
        <p className={`text-2xl font-bold ${getStatusColor()}`}>
          {getTuningStatus()}
        </p>
      </div>

      {/* Main frequency display */}
      <div className="grid grid-cols-2 gap-6">
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground uppercase tracking-wide">Detected Note</p>
          <p className="text-5xl font-bold tracking-tight">
            {isActive && noteInfo ? note : '—'}
          </p>
        </div>

        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground uppercase tracking-wide">Current Frequency</p>
          <p className="text-5xl font-bold tracking-tight">
            {isActive && frequency > 0 ? frequency.toFixed(1) : '—'}
          </p>
          <p className="text-xs text-muted-foreground">Hz</p>
        </div>
      </div>

      {/* Target frequency and deviation */}
      {isActive && noteInfo && (
        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-border">
          <div className="text-center space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Target Frequency</p>
            <p className="text-2xl font-semibold">{targetFrequency.toFixed(1)} Hz</p>
          </div>

          <div className="text-center space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Deviation</p>
            <p className={`text-2xl font-semibold ${getStatusColor()}`}>
              {cents > 0 ? '+' : ''}{cents.toFixed(0)} cents
            </p>
          </div>
        </div>
      )}

      {/* Key info */}
      <div className="text-center pt-2 border-t border-border">
        {isDetectingKey ? (
          <p className="text-sm text-muted-foreground animate-pulse">
            🎵 Detecting key from first note...
          </p>
        ) : selectedKey ? (
          <p className="text-sm text-muted-foreground">
            Auto-detected: <span className="font-semibold text-tuning-intune">{selectedKey} Major</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Play a note to detect key
          </p>
        )}
      </div>
    </div>
  );
}
