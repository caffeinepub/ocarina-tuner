import { getOctaveSequence } from '../utils/ocarinaTuning';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle } from 'lucide-react';

interface OctaveProgressDisplayProps {
  selectedKey: string;
  completedNotes: Set<string>;
  totalNotes: number;
  progress: number;
  isComplete: boolean;
}

export function OctaveProgressDisplay({
  selectedKey,
  completedNotes,
  totalNotes,
  progress,
  isComplete,
}: OctaveProgressDisplayProps) {
  const octaveSequence = getOctaveSequence(selectedKey);

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-lg space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Octave Progress</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {completedNotes.size}/{totalNotes} notes
          </span>
          {isComplete && (
            <span className="text-tuning-intune font-semibold">✓ Complete!</span>
          )}
        </div>
      </div>

      <Progress value={progress} className="h-2" />

      <div className="flex flex-wrap gap-3 justify-center">
        {octaveSequence.map((note, index) => {
          const isCompleted = completedNotes.has(note);
          return (
            <div
              key={`${note}-${index}`}
              className={`flex flex-col items-center gap-1 transition-all ${
                isCompleted ? 'scale-110' : 'scale-100'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-8 h-8 text-tuning-intune" />
              ) : (
                <Circle className="w-8 h-8 text-muted-foreground/40" />
              )}
              <span
                className={`text-sm font-medium ${
                  isCompleted ? 'text-tuning-intune' : 'text-muted-foreground'
                }`}
              >
                {note}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
