import LaTeXOutput from '../LaTeXOutput';
import { Toaster } from "@/components/ui/toaster";

export default function LaTeXOutputExample() {
  const sampleCode = `\\documentclass{article}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{hyperref}

\\begin{document}

\\section{Experience}
\\textbf{Senior Backend Engineer} \\hfill Jan 2022 - Present
\\begin{itemize}
  \\item Developed scalable REST APIs using Python and FastAPI
  \\item Optimized database queries resulting in 40\\% performance improvement
  \\item Led team of 4 engineers in microservices migration
\\end{itemize}

\\section{Projects}
\\textbf{Real-time Analytics Dashboard}
\\begin{itemize}
  \\item Built React dashboard with WebSocket integration
  \\item Implemented data visualization with D3.js
  \\item Achieved 99.9\\% uptime with proper error handling
\\end{itemize}

\\section{Skills}
Python, JavaScript, React, PostgreSQL, Docker, Kubernetes

\\end{document}`;

  return (
    <div className="p-4 max-w-4xl">
      <LaTeXOutput code={sampleCode} lineCount={247} sectionCount={6} />
      <Toaster />
    </div>
  );
}
