import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import OptimizationSummary from "@/components/OptimizationSummary";
import LaTeXOutput from "@/components/LaTeXOutput";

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
  lineCount?: number;
  sectionCount?: number;
  onStartOver: () => void;
}

export default function ResultsScreen({
  optimizedLatex,
  selectedItems,
  keywords,
  compilationAttempts,
  completionTime,
  lineCount,
  sectionCount,
  onStartOver
}: ResultsScreenProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md p-6 mb-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xl font-semibold text-green-900 dark:text-green-100 mb-1">
                Resume optimized successfully!
              </h2>
              <div className="text-sm text-green-800 dark:text-green-200">
                <span>Completed in {completionTime} seconds</span>
                <span className="mx-2">•</span>
                <span>Compilation attempts: {compilationAttempts}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <OptimizationSummary
            selectedItems={selectedItems}
            keywords={keywords}
          />

          <LaTeXOutput
            code={optimizedLatex}
            lineCount={lineCount}
            sectionCount={sectionCount}
          />

          <div className="flex justify-between items-center pt-4">
            <Button
              variant="outline"
              onClick={onStartOver}
              data-testid="button-start-over"
            >
              ← Start Over
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
