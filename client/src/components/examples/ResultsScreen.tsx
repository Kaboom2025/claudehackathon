import ResultsScreen from '../../pages/ResultsScreen';
import { Toaster } from "@/components/ui/toaster";

export default function ResultsScreenExample() {
  const selectedItems = [
    {
      name: 'Backend API Project',
      type: 'project' as const,
      reason: 'Directly matches required Python and REST API experience'
    },
    {
      name: 'React Dashboard',
      type: 'project' as const,
      reason: 'Demonstrates frontend skills mentioned in job requirements'
    },
    {
      name: 'Team Lead Experience',
      type: 'experience' as const,
      reason: 'Shows leadership qualities sought by employer'
    },
    {
      name: 'Data Pipeline Work',
      type: 'experience' as const,
      reason: 'Matches scalability and performance focus of role'
    },
  ];

  const keywords = [
    'Python',
    'REST APIs',
    'PostgreSQL',
    'React',
    'Team Collaboration',
    'Scalability',
    'Performance Optimization',
    'Cloud Infrastructure',
  ];

  const optimizedCode = `\\documentclass{article}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{hyperref}

\\begin{document}

\\section{Experience}
\\textbf{Senior Backend Engineer} \\hfill Jan 2022 - Present
\\begin{itemize}
  \\item Developed scalable REST APIs using Python and FastAPI
  \\item Optimized PostgreSQL database queries resulting in 40\\% performance improvement
  \\item Led team collaboration efforts in microservices migration
  \\item Implemented cloud infrastructure solutions using AWS
\\end{itemize}

\\section{Projects}
\\textbf{Real-time Analytics Dashboard}
\\begin{itemize}
  \\item Built React dashboard with WebSocket integration
  \\item Implemented data visualization focusing on performance optimization
  \\item Achieved 99.9\\% uptime with proper error handling
\\end{itemize}

\\textbf{Backend API Platform}
\\begin{itemize}
  \\item Designed scalable REST APIs handling 10M+ requests daily
  \\item Utilized Python, FastAPI, and PostgreSQL for optimal performance
  \\item Mentored team collaboration through code reviews
\\end{itemize}

\\section{Skills}
Python, REST APIs, PostgreSQL, React, Cloud Infrastructure, Team Collaboration, Performance Optimization

\\end{document}`;

  return (
    <>
      <ResultsScreen
        optimizedLatex={optimizedCode}
        selectedItems={selectedItems}
        keywords={keywords}
        compilationAttempts={1}
        completionTime={47}
        lineCount={247}
        sectionCount={6}
        onStartOver={() => console.log('Start over clicked')}
      />
      <Toaster />
    </>
  );
}
