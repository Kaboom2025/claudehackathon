import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DownloadResultProps {
  optimizedLatex: string;
  completionTime: number;
  compilationAttempts: number;
  pdfBase64?: string;
}

export default function DownloadResult({
  optimizedLatex,
  completionTime,
  compilationAttempts,
  pdfBase64
}: DownloadResultProps) {
  const { toast } = useToast();

  const handleDownload = () => {
    const blob = new Blob([optimizedLatex], { type: 'text/plain' });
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

  return (
    <Card className="border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-900 dark:text-green-100">
          <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-500" />
          Resume Optimized Successfully
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4 text-sm text-green-800 dark:text-green-200">
          <span>Completed in {completionTime}s</span>
          <span className="text-green-600 dark:text-green-400">•</span>
          <span>Compilation attempts: {compilationAttempts}</span>
        </div>

        {pdfBase64 && (
          <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900">
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-300 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">PDF Preview</p>
            </div>
            <iframe
              src={`data:application/pdf;base64,${pdfBase64}`}
              className="w-full h-96"
              title="Optimized Resume PDF"
              style={{ minHeight: '500px' }}
            />
          </div>
        )}

        <div className="flex flex-col items-center gap-4 py-8 border-2 border-dashed border-green-300 dark:border-green-800 rounded-lg bg-green-100/50 dark:bg-green-900/20">
          <FileText className="w-16 h-16 text-green-600 dark:text-green-500" />
          <div className="text-center">
            <h3 className="font-medium text-green-900 dark:text-green-100">
              optimized-resume.tex
            </h3>
            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
              Your tailored LaTeX resume is ready
            </p>
          </div>
          <Button
            size="lg"
            onClick={handleDownload}
            className="mt-2"
            data-testid="button-download-result"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Resume
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
