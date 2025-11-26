import { Button } from "@/components/ui/button";
import OptimizationSummary from "@/components/OptimizationSummary";
import DownloadResult from "@/components/DownloadResult";

interface SelectedItem {
  name: string;
  type: 'experience' | 'project' | 'additional';
  reason: string;
}

interface ResultsScreenProps {
  optimizedLatex: string;
  selectedItems: SelectedItem[];
  keywords: string[];
  compilationAttempts: number;
  completionTime: number;
  onStartOver: () => void;
  pdfBase64?: string;
}

export default function ResultsScreen({
  optimizedLatex,
  selectedItems,
  keywords,
  compilationAttempts,
  completionTime,
  onStartOver,
  pdfBase64
}: ResultsScreenProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-6">
          <DownloadResult
            optimizedLatex={optimizedLatex}
            completionTime={completionTime}
            compilationAttempts={compilationAttempts}
            pdfBase64={pdfBase64}
          />

          <OptimizationSummary
            selectedItems={selectedItems}
            keywords={keywords}
          />

          <div className="flex justify-start pt-4">
            <Button
              variant="outline"
              onClick={onStartOver}
              data-testid="button-start-over"
            >
              ← Optimize Another Job
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
