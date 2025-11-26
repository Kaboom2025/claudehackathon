import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import InputForm from "./InputForm";
import ResultsScreen from "./ResultsScreen";
import ProcessingState from "@/components/ProcessingState";
import ErrorState from "@/components/ErrorState";
import Header from "@/components/Header";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import type { UserGithubRepo } from "@shared/schema";

type AppState = 'input' | 'processing' | 'results' | 'error';

type ProcessingStep = {
  label: string;
  status: 'pending' | 'in-progress' | 'completed';
};

export default function Home() {
  const { user, isLoading: authLoading } = useAuth();
  const [state, setState] = useState<AppState>('input');
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    { label: 'Parsing resume sections...', status: 'pending' },
    { label: 'Selecting best experiences...', status: 'pending' },
    { label: 'Optimizing keywords...', status: 'pending' },
    { label: 'Generating LaTeX...', status: 'pending' },
    { label: 'Compiling & validating...', status: 'pending' },
  ]);

  const mockResults = {
    optimizedLatex: `\\documentclass{article}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{hyperref}

\\begin{document}

\\section{Experience}
\\textbf{Senior Backend Engineer} \\hfill Jan 2022 - Present
\\begin{itemize}
  \\item Developed scalable REST APIs using Python and FastAPI
  \\item Optimized PostgreSQL queries resulting in 40\\% improvement
  \\item Led team of 4 engineers in microservices migration
\\end{itemize}

\\section{Projects}
\\textbf{Real-time Analytics Dashboard}
\\begin{itemize}
  \\item Built React dashboard with WebSocket integration
  \\item Implemented data visualization with D3.js
\\end{itemize}

\\end{document}`,
    selectedItems: [
      {
        name: 'Backend API Project',
        type: 'project' as const,
        reason: 'Directly matches Python and REST API requirements'
      },
      {
        name: 'React Dashboard',
        type: 'project' as const,
        reason: 'Demonstrates frontend skills from job posting'
      },
    ],
    keywords: ['Python', 'REST APIs', 'PostgreSQL', 'React', 'Scalability'],
  };

  const saveResumeMutation = useMutation({
    mutationFn: async (data: { resumeLatex: string; additionalProjects: string }) => {
      return apiRequest('POST', '/api/resume', data);
    },
  });

  const handleOptimize = async (data: {
    resumeLatex: string;
    jobDescription: string;
    additionalProjects: string;
    githubRepos: UserGithubRepo[];
  }) => {
    console.log('Starting optimization with:', data);
    
    saveResumeMutation.mutate({
      resumeLatex: data.resumeLatex,
      additionalProjects: data.additionalProjects,
    });

    setState('processing');

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < processingSteps.length) {
        setProcessingSteps(prev => prev.map((step, idx) => {
          if (idx < currentStep) return { ...step, status: 'completed' as ProcessingStep['status'] };
          if (idx === currentStep) return { ...step, status: 'in-progress' as ProcessingStep['status'] };
          return step;
        }));
        currentStep++;
      } else {
        clearInterval(interval);
        setState('results');
      }
    }, 1000);
  };

  const handleStartOver = () => {
    setState('input');
    setProcessingSteps(prev => prev.map(step => ({ ...step, status: 'pending' as ProcessingStep['status'] })));
  };

  const handleCancel = () => {
    setState('input');
    setProcessingSteps(prev => prev.map(step => ({ ...step, status: 'pending' as ProcessingStep['status'] })));
  };

  return (
    <>
      <Header user={user} isLoading={authLoading} />
      
      {state === 'input' && <InputForm onOptimize={handleOptimize} />}
      
      {state === 'processing' && (
        <ProcessingState
          steps={processingSteps}
          estimatedTime={45}
          onCancel={handleCancel}
        />
      )}

      {state === 'results' && (
        <ResultsScreen
          optimizedLatex={mockResults.optimizedLatex}
          selectedItems={mockResults.selectedItems}
          keywords={mockResults.keywords}
          compilationAttempts={1}
          completionTime={47}
          onStartOver={handleStartOver}
        />
      )}

      {state === 'error' && (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="max-w-3xl w-full">
            <ErrorState
              errorMessage="LaTeX compilation error"
              errorDetails="Undefined control sequence on line 45"
              retryAttempts={5}
              suggestions={[
                'Check if all required LaTeX packages are included',
                'Verify custom commands are properly defined'
              ]}
              onTryAgain={() => setState('input')}
              onEditInput={() => setState('input')}
            />
          </div>
        </div>
      )}
    </>
  );
}
