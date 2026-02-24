import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface KeySelectorProps {
  selectedKey: string;
  onKeyChange: (key: string) => void;
  keyOptions: Array<{ value: string; label: string }>;
  disabled?: boolean;
}

export function KeySelector({ selectedKey, onKeyChange, keyOptions, disabled }: KeySelectorProps) {
  return (
    <div className="w-full max-w-xs space-y-2">
      <Label htmlFor="key-select" className="text-sm font-medium">
        Ocarina Key Signature
      </Label>
      <Select value={selectedKey} onValueChange={onKeyChange} disabled={disabled}>
        <SelectTrigger id="key-select" className="w-full h-12 text-lg">
          <SelectValue placeholder="Select key" />
        </SelectTrigger>
        <SelectContent>
          {keyOptions.map((option) => (
            <SelectItem key={option.value} value={option.value} className="text-lg">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
