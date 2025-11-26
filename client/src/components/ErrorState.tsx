import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface ErrorStateProps {
  errorMessage: string;
  errorDetails?: string;
  retryAttempts?: number;
  suggestions?: string[];
  onTryAgain?: () => void;
  onEditInput?: () => void;
  onDownloadBestAttempt?: () => void;
}

export default function ErrorState({
  errorMessage,
  errorDetails,
  retryAttempts,
  suggestions = [],
  onTryAgain,
  onEditInput,
  onDownloadBestAttempt
}: ErrorStateProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Card className="border-destructive">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-5 h-5" />
          Resume Optimization Failed
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-medium">{errorMessage}</p>
          {retryAttempts && (
            <p className="text-sm text-muted-foreground mt-1">
              ({retryAttempts} retry attempts made)
            </p>
          )}
        </div>

        {errorDetails && (
          <Collapsible open={showDetails} onOpenChange={setShowDetails}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2" data-testid="button-toggle-error">
                {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {showDetails ? 'Hide' : 'Show'} error details
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <pre className="bg-muted p-4 rounded-md text-xs overflow-x-auto mt-2 font-mono">
                {errorDetails}
              </pre>
            </CollapsibleContent>
          </Collapsible>
        )}

        {suggestions.length > 0 && (
          <div>
            <h4 className="font-medium mb-2 flex items-center gap-2">
              💡 Suggestions
            </h4>
            <ul className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <li key={index} className="text-sm pl-4 border-l-2 border-muted-foreground">
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-2">
          {onTryAgain && (
            <Button onClick={onTryAgain} data-testid="button-try-again">
              Try Again
            </Button>
          )}
          {onEditInput && (
            <Button variant="outline" onClick={onEditInput} data-testid="button-edit-input">
              Edit Input
            </Button>
          )}
          {onDownloadBestAttempt && (
            <Button variant="outline" onClick={onDownloadBestAttempt} data-testid="button-download-best">
              Download Best Attempt
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
