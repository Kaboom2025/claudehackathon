import { CheckCircle2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ProcessingStep {
  label: string;
  status: 'pending' | 'in-progress' | 'completed';
}

interface ProcessingStateProps {
  steps: ProcessingStep[];
  estimatedTime?: number;
  onCancel?: () => void;
}

export default function ProcessingState({ steps, estimatedTime, onCancel }: ProcessingStateProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold mb-2">Optimizing Your Resume</h2>
          <p className="text-sm text-muted-foreground">
            This may take a moment...
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center gap-3" data-testid={`step-${index}`}>
              {step.status === 'completed' && (
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-500 flex-shrink-0" />
              )}
              {step.status === 'in-progress' && (
                <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
              )}
              {step.status === 'pending' && (
                <div className="w-5 h-5 rounded-full border-2 border-muted flex-shrink-0" />
              )}
              <span className={step.status === 'pending' ? 'text-muted-foreground' : ''}>
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {estimatedTime && (
          <p className="text-sm text-center text-muted-foreground mb-4">
            Estimated time: {estimatedTime}s
          </p>
        )}

        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            className="w-full"
            data-testid="button-cancel"
          >
            Cancel Processing
          </Button>
        )}
      </Card>
    </div>
  );
}
