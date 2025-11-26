import { useState } from "react";
import { FileText, Briefcase, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import InputTextarea from "@/components/InputTextarea";
import FileUploadZone from "@/components/FileUploadZone";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface InputFormProps {
  onOptimize: (data: {
    resumeLatex: string;
    jobDescription: string;
    additionalProjects: string;
  }) => void;
}

export default function InputForm({ onOptimize }: InputFormProps) {
  const [resumeLatex, setResumeLatex] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [additionalProjects, setAdditionalProjects] = useState("");
  const [showAdditional, setShowAdditional] = useState(false);

  const handleSubmit = () => {
    onOptimize({
      resumeLatex,
      jobDescription,
      additionalProjects,
    });
  };

  const handleClearAll = () => {
    setResumeLatex("");
    setJobDescription("");
    setAdditionalProjects("");
  };

  const isValid = resumeLatex.trim().length > 0 && jobDescription.trim().length > 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Resume Optimizer</h1>
          <p className="text-muted-foreground">
            Tailor your resume to specific job descriptions in seconds using AI
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <InputTextarea
              label="Your LaTeX Resume"
              value={resumeLatex}
              onChange={setResumeLatex}
              placeholder="Paste your LaTeX resume here...&#10;&#10;\documentclass{article}&#10;\usepackage[margin=0.75in]{geometry}&#10;&#10;\begin{document}&#10;..."
              icon={FileText}
              rows={16}
              testId="input-resume"
            />
            <FileUploadZone onFileSelect={setResumeLatex} />
          </div>

          <div>
            <InputTextarea
              label="Job Description"
              value={jobDescription}
              onChange={setJobDescription}
              placeholder="Paste the job description text here...&#10;&#10;We are looking for a Backend Engineer with experience in Python, REST APIs, and PostgreSQL..."
              icon={Briefcase}
              rows={20}
              testId="input-job-description"
            />
          </div>
        </div>

        <Collapsible open={showAdditional} onOpenChange={setShowAdditional} className="mb-6">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="gap-2 mb-2" data-testid="button-toggle-additional">
              <Sparkles className="w-4 h-4" />
              Additional Projects (Optional)
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <InputTextarea
              label="Additional Projects or Experiences"
              value={additionalProjects}
              onChange={setAdditionalProjects}
              placeholder="List any projects or experiences not in your resume that might be relevant...&#10;&#10;- E-commerce platform built with React and Node.js&#10;- Machine learning project analyzing customer behavior&#10;- Open source contributions to popular libraries"
              icon={Sparkles}
              rows={8}
              testId="input-additional"
            />
          </CollapsibleContent>
        </Collapsible>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            variant="outline"
            onClick={handleClearAll}
            data-testid="button-clear"
          >
            Clear All
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={!isValid}
            size="lg"
            data-testid="button-optimize"
          >
            Optimize Resume →
          </Button>
        </div>
      </div>
    </div>
  );
}
