import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import CharacterCounter from "./CharacterCounter";
import { LucideIcon } from "lucide-react";

interface InputTextareaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: LucideIcon;
  rows?: number;
  maxCount?: number;
  testId?: string;
}

export default function InputTextarea({
  label,
  value,
  onChange,
  placeholder,
  icon: Icon,
  rows = 12,
  maxCount,
  testId
}: InputTextareaProps) {
  return (
    <div className="space-y-2">
      <Label className="text-base font-medium flex items-center gap-2">
        {Icon && <Icon className="w-5 h-5" />}
        {label}
      </Label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="font-mono text-sm resize-none"
        data-testid={testId}
      />
      <CharacterCounter count={value.length} maxCount={maxCount} />
    </div>
  );
}
