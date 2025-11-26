import { useState } from 'react';
import InputTextarea from '../InputTextarea';
import { FileText } from 'lucide-react';

export default function InputTextareaExample() {
  const [value, setValue] = useState('');

  return (
    <div className="p-4 max-w-2xl">
      <InputTextarea
        label="LaTeX Resume"
        value={value}
        onChange={setValue}
        placeholder="Paste your LaTeX resume here..."
        icon={FileText}
        rows={8}
      />
    </div>
  );
}
