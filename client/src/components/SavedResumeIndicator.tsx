import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, CheckCircle2 } from "lucide-react";
import type { UserResume } from "@shared/schema";

interface SavedResumeIndicatorProps {
  resume: UserResume;
  onEdit: () => void;
  onUse: () => void;
}

export default function SavedResumeIndicator({ resume, onEdit, onUse }: SavedResumeIndicatorProps) {
  const formatDate = (date: Date | string | null) => {
    if (!date) return 'Unknown';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPreviewLines = (latex: string) => {
    const lines = latex.split('\n').slice(0, 3);
    return lines.join('\n');
  };

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-500" />
              <span className="font-medium text-sm">Saved Resume Found</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              Last updated {formatDate(resume.updatedAt)}
            </p>
            <pre className="text-xs bg-muted p-2 rounded overflow-hidden text-ellipsis whitespace-nowrap font-mono">
              {getPreviewLines(resume.resumeLatex)}
            </pre>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            className="flex-1"
            data-testid="button-edit-saved"
          >
            Edit
          </Button>
          <Button
            size="sm"
            onClick={onUse}
            className="flex-1"
            data-testid="button-use-saved"
          >
            Use This Resume
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
