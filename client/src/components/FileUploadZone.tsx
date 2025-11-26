import { Upload } from "lucide-react";
import { useRef } from "react";

interface FileUploadZoneProps {
  onFileSelect: (content: string) => void;
  accept?: string;
}

export default function FileUploadZone({ onFileSelect, accept = ".tex" }: FileUploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const content = await file.text();
      onFileSelect(content);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const content = await file.text();
      onFileSelect(content);
    }
  };

  return (
    <div
      className="border-2 border-dashed border-border rounded-md p-6 text-center hover-elevate cursor-pointer transition-colors"
      onClick={() => fileInputRef.current?.click()}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      data-testid="file-upload-zone"
    >
      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Click to upload or drag and drop
      </p>
      <p className="text-xs text-muted-foreground mt-1">
        {accept} files
      </p>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        data-testid="file-input"
      />
    </div>
  );
}
