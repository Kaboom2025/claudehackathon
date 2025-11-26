import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Briefcase, Sparkles, ArrowRight, CheckCircle2, Zap, Target, Github } from "lucide-react";
import Header from "@/components/Header";
import { useLocation } from "wouter";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Optimize Your Resume with AI
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Tailor your LaTeX resume to specific job descriptions in seconds.
            AI-powered selection of relevant projects and keyword optimization.
          </p>
          <Button
            size="lg"
            data-testid="button-get-started"
            onClick={() => navigate("/")}
          >
            Get Started
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card>
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Save Time</h3>
              <p className="text-sm text-muted-foreground">
                No more manual resume tweaking for each application. Optimize in seconds, not hours.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Smart Selection</h3>
              <p className="text-sm text-muted-foreground">
                AI picks which projects matter most for each role, highlighting your relevant experience.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Quality Output</h3>
              <p className="text-sm text-muted-foreground">
                Clean LaTeX resume that compiles perfectly and fits on one page. Every time.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-muted/50 rounded-2xl p-8 md:p-12">
          <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-semibold">
                1
              </div>
              <div className="flex justify-center mb-2">
                <FileText className="w-6 h-6 text-muted-foreground" />
              </div>
              <h4 className="font-medium mb-1">Upload Resume</h4>
              <p className="text-sm text-muted-foreground">
                Your LaTeX resume is saved for future use
              </p>
            </div>

            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-semibold">
                2
              </div>
              <div className="flex justify-center mb-2">
                <Github className="w-6 h-6 text-muted-foreground" />
              </div>
              <h4 className="font-medium mb-1">Add Projects</h4>
              <p className="text-sm text-muted-foreground">
                Link GitHub repos for extra projects
              </p>
            </div>

            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-semibold">
                3
              </div>
              <div className="flex justify-center mb-2">
                <Briefcase className="w-6 h-6 text-muted-foreground" />
              </div>
              <h4 className="font-medium mb-1">Paste Job</h4>
              <p className="text-sm text-muted-foreground">
                Add the job description you're targeting
              </p>
            </div>

            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-semibold">
                4
              </div>
              <div className="flex justify-center mb-2">
                <Sparkles className="w-6 h-6 text-muted-foreground" />
              </div>
              <h4 className="font-medium mb-1">Download</h4>
              <p className="text-sm text-muted-foreground">
                Get your optimized resume instantly
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
