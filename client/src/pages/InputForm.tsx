import { useState, useEffect } from "react";
import { FileText, Briefcase, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import InputTextarea from "@/components/InputTextarea";
import FileUploadZone from "@/components/FileUploadZone";
import GitHubRepoInput from "@/components/GitHubRepoInput";
import SavedResumeIndicator from "@/components/SavedResumeIndicator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { UserResume, UserGithubRepo } from "@shared/schema";

interface InputFormProps {
  onOptimize: (data: {
    resumeLatex: string;
    jobDescription: string;
    additionalProjects: string;
    githubRepos: UserGithubRepo[];
  }) => void;
}

export default function InputForm({ onOptimize }: InputFormProps) {
  const [resumeLatex, setResumeLatex] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [additionalProjects, setAdditionalProjects] = useState("");
  const [showAdditional, setShowAdditional] = useState(false);
  const [showResumeInput, setShowResumeInput] = useState(false);
  const [useSavedResume, setUseSavedResume] = useState(false);

  const { data: savedResume, isLoading: resumeLoading } = useQuery<UserResume | null>({
    queryKey: ["/api/resume"],
    retry: false,
  });

  const { data: githubRepos = [], isLoading: reposLoading } = useQuery<UserGithubRepo[]>({
    queryKey: ["/api/github-repos"],
    retry: false,
  });

  const addRepoMutation = useMutation({
    mutationFn: async (repoUrl: string) => {
      const repoName = repoUrl.match(/github\.com\/([^/]+\/[^/]+)/)?.[1] || repoUrl;
      return apiRequest('POST', '/api/github-repos', { repoUrl, repoName });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/github-repos"] });
    },
  });

  const removeRepoMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/github-repos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/github-repos"] });
    },
  });

  const toggleRepoMutation = useMutation({
    mutationFn: async ({ id, isSelected }: { id: number; isSelected: boolean }) => {
      return apiRequest('PATCH', `/api/github-repos/${id}/toggle`, { isSelected });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/github-repos"] });
    },
  });

  useEffect(() => {
    if (savedResume && !resumeLatex) {
      setUseSavedResume(true);
    }
  }, [savedResume]);

  const handleSubmit = () => {
    const latex = useSavedResume && savedResume ? savedResume.resumeLatex : resumeLatex;
    const additional = useSavedResume && savedResume 
      ? savedResume.additionalProjects || additionalProjects 
      : additionalProjects;
    
    onOptimize({
      resumeLatex: latex,
      jobDescription,
      additionalProjects: additional,
      githubRepos: githubRepos.filter(r => r.isSelected),
    });
  };

  const handleClearAll = () => {
    setResumeLatex("");
    setJobDescription("");
    setAdditionalProjects("");
    setUseSavedResume(false);
    setShowResumeInput(true);
  };

  const hasResume = useSavedResume && savedResume || resumeLatex.trim().length > 0;
  const isValid = hasResume && jobDescription.trim().length > 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Optimize Your Resume</h1>
          <p className="text-muted-foreground">
            Tailor your resume to specific job descriptions in seconds
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            {savedResume && !showResumeInput ? (
              <SavedResumeIndicator
                resume={savedResume}
                onEdit={() => {
                  setResumeLatex(savedResume.resumeLatex);
                  setAdditionalProjects(savedResume.additionalProjects || "");
                  setShowResumeInput(true);
                  setUseSavedResume(false);
                }}
                onUse={() => setUseSavedResume(true)}
              />
            ) : (
              <>
                <InputTextarea
                  label="Your LaTeX Resume"
                  value={resumeLatex}
                  onChange={setResumeLatex}
                  placeholder="Paste your LaTeX resume here...&#10;&#10;\documentclass{article}&#10;\usepackage[margin=0.75in]{geometry}&#10;&#10;\begin{document}&#10;..."
                  icon={FileText}
                  rows={12}
                  testId="input-resume"
                />
                <FileUploadZone onFileSelect={setResumeLatex} />
              </>
            )}

            <GitHubRepoInput
              repos={githubRepos}
              onAddRepo={(url) => addRepoMutation.mutate(url)}
              onRemoveRepo={(id) => removeRepoMutation.mutate(id)}
              onToggleRepo={(id, isSelected) => toggleRepoMutation.mutate({ id, isSelected })}
              isLoading={addRepoMutation.isPending}
            />
          </div>

          <div className="space-y-4">
            <InputTextarea
              label="Job Description"
              value={jobDescription}
              onChange={setJobDescription}
              placeholder="Paste the job description text here...&#10;&#10;We are looking for a Backend Engineer with experience in Python, REST APIs, and PostgreSQL..."
              icon={Briefcase}
              rows={16}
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
