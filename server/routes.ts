import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      // In development mode (no REPL_ID), return a mock user if not found
      if (!user && !process.env.REPL_ID) {
        return res.json({
          id: userId,
          email: 'dev@example.com',
          firstName: 'Dev',
          lastName: 'User',
          profileImageUrl: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Resume routes
  app.get('/api/resume', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const resume = await storage.getUserResume(userId);
      res.json(resume || null);
    } catch (error) {
      console.error("Error fetching resume:", error);
      res.status(500).json({ message: "Failed to fetch resume" });
    }
  });

  app.post('/api/resume', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { resumeLatex, additionalProjects } = req.body;
      
      const resume = await storage.upsertUserResume({
        userId,
        resumeLatex,
        additionalProjects,
      });
      res.json(resume);
    } catch (error) {
      console.error("Error saving resume:", error);
      res.status(500).json({ message: "Failed to save resume" });
    }
  });

  // GitHub repos routes
  app.get('/api/github-repos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const repos = await storage.getUserGithubRepos(userId);
      res.json(repos);
    } catch (error) {
      console.error("Error fetching repos:", error);
      res.status(500).json({ message: "Failed to fetch repos" });
    }
  });

  app.post('/api/github-repos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { repoUrl, repoName, description, language } = req.body;
      
      const repo = await storage.addUserGithubRepo({
        userId,
        repoUrl,
        repoName,
        description,
        language,
      });
      res.json(repo);
    } catch (error) {
      console.error("Error adding repo:", error);
      res.status(500).json({ message: "Failed to add repo" });
    }
  });

  app.delete('/api/github-repos/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const repoId = parseInt(req.params.id);
      await storage.deleteUserGithubRepo(repoId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting repo:", error);
      res.status(500).json({ message: "Failed to delete repo" });
    }
  });

  app.patch('/api/github-repos/:id/toggle', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const repoId = parseInt(req.params.id);
      const { isSelected } = req.body;
      await storage.toggleGithubRepoSelection(repoId, userId, isSelected);
      res.json({ success: true });
    } catch (error) {
      console.error("Error toggling repo:", error);
      res.status(500).json({ message: "Failed to toggle repo" });
    }
  });

  // Optimization history
  app.get('/api/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getOptimizationHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  app.post('/api/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { jobDescription, optimizedLatex, selectedItems, keywords } = req.body;
      
      const history = await storage.addOptimizationHistory({
        userId,
        jobDescription,
        optimizedLatex,
        selectedItems,
        keywords,
      });
      res.json(history);
    } catch (error) {
      console.error("Error saving history:", error);
      res.status(500).json({ message: "Failed to save history" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
