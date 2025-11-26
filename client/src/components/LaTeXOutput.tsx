import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Download, Code } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface LaTeXOutputProps {
  code: string;
  lineCount?: number;
  sectionCount?: number;
}

export default function LaTeXOutput({ code, lineCount, sectionCount }: LaTeXOutputProps) {
  const [showFullCode, setShowFullCode] = useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Copied to clipboard",
      description: "LaTeX code has been copied to your clipboard",
    });
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optimized-resume.tex';
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Download started",
      description: "Your optimized resume is being downloaded",
    });
  };

  const displayCode = showFullCode ? code : code.split('\n').slice(0, 20).join('\n');
  const hasMore = code.split('\n').length > 20;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Your Optimized LaTeX Resume
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              data-testid="button-copy"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button
              size="sm"
              onClick={handleDownload}
              data-testid="button-download"
            >
              <Download className="w-4 h-4 mr-2" />
              Download .tex
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <pre className="bg-muted p-4 rounded-md overflow-x-auto text-xs font-mono border">
            <code>{displayCode}</code>
          </pre>
          {hasMore && !showFullCode && (
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-muted to-transparent pointer-events-none" />
          )}
        </div>

        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFullCode(!showFullCode)}
            className="mt-2"
            data-testid="button-toggle-code"
          >
            {showFullCode ? 'Show less' : 'Show full code'}
          </Button>
        )}

        {(lineCount || sectionCount) && (
          <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
            {lineCount && <span>Lines: {lineCount}</span>}
            {sectionCount && <span>Sections: {sectionCount}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
