import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Github, Plus, Trash2, ExternalLink } from "lucide-react";
import type { UserGithubRepo } from "@shared/schema";

interface GitHubRepoInputProps {
  repos: UserGithubRepo[];
  onAddRepo: (repoUrl: string) => void;
  onRemoveRepo: (id: number) => void;
  onToggleRepo: (id: number, isSelected: boolean) => void;
  isLoading?: boolean;
}

export default function GitHubRepoInput({
  repos,
  onAddRepo,
  onRemoveRepo,
  onToggleRepo,
  isLoading
}: GitHubRepoInputProps) {
  const [repoUrl, setRepoUrl] = useState("");

  const handleAddRepo = () => {
    if (repoUrl.trim()) {
      onAddRepo(repoUrl.trim());
      setRepoUrl("");
    }
  };

  const extractRepoName = (url: string) => {
    const match = url.match(/github\.com\/([^/]+\/[^/]+)/);
    return match ? match[1] : url;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Github className="w-5 h-5" />
          GitHub Repositories
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repo"
            className="flex-1"
            data-testid="input-github-url"
            onKeyDown={(e) => e.key === 'Enter' && handleAddRepo()}
          />
          <Button
            onClick={handleAddRepo}
            disabled={!repoUrl.trim() || isLoading}
            data-testid="button-add-repo"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>

        {repos.length > 0 && (
          <div className="space-y-2">
            {repos.map((repo) => (
              <div
                key={repo.id}
                className="flex items-center gap-3 p-3 border rounded-md"
                data-testid={`repo-item-${repo.id}`}
              >
                <Checkbox
                  checked={repo.isSelected ?? true}
                  onCheckedChange={(checked) => onToggleRepo(repo.id, !!checked)}
                  data-testid={`checkbox-repo-${repo.id}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">
                      {repo.repoName || extractRepoName(repo.repoUrl)}
                    </span>
                    {repo.language && (
                      <Badge variant="secondary" className="text-xs">
                        {repo.language}
                      </Badge>
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {repo.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                  >
                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveRepo(repo.id)}
                    data-testid={`button-remove-repo-${repo.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {repos.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            Add GitHub repositories to include projects in your optimization
          </p>
        )}
      </CardContent>
    </Card>
  );
}
