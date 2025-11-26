import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

interface SelectedItem {
  name: string;
  type: 'experience' | 'project' | 'additional';
  reason: string;
}

interface OptimizationSummaryProps {
  selectedItems: SelectedItem[];
  keywords: string[];
}

export default function OptimizationSummary({ selectedItems, keywords }: OptimizationSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-500" />
          Optimization Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-medium mb-3">Projects Selected: {selectedItems.length}</h3>
          <div className="space-y-3">
            {selectedItems.map((item, index) => (
              <div key={index} className="border-l-2 border-primary pl-4" data-testid={`selected-item-${index}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm">{item.name}</p>
                  <Badge variant="secondary" className="text-xs flex-shrink-0">
                    {item.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Keywords Emphasized: {keywords.length}</h3>
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword, index) => (
              <Badge key={index} variant="outline" data-testid={`keyword-${index}`}>
                {keyword}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
