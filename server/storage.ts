import {
  users,
  userResumes,
  userGithubRepos,
  optimizationHistory,
  type User,
  type UpsertUser,
  type UserResume,
  type InsertUserResume,
  type UserGithubRepo,
  type InsertUserGithubRepo,
  type OptimizationHistory,
  type InsertOptimizationHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Resume operations
  getUserResume(userId: string): Promise<UserResume | undefined>;
  upsertUserResume(data: InsertUserResume): Promise<UserResume>;

  // GitHub repo operations
  getUserGithubRepos(userId: string): Promise<UserGithubRepo[]>;
  addUserGithubRepo(data: InsertUserGithubRepo): Promise<UserGithubRepo>;
  deleteUserGithubRepo(id: number, userId: string): Promise<void>;
  toggleGithubRepoSelection(id: number, userId: string, isSelected: boolean): Promise<void>;

  // Optimization history
  getOptimizationHistory(userId: string): Promise<OptimizationHistory[]>;
  addOptimizationHistory(data: InsertOptimizationHistory): Promise<OptimizationHistory>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error) {
      // In development mode, return undefined to allow the app to work without a database
      return undefined;
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Resume operations
  async getUserResume(userId: string): Promise<UserResume | undefined> {
    try {
      const [resume] = await db
        .select()
        .from(userResumes)
        .where(eq(userResumes.userId, userId))
        .orderBy(desc(userResumes.updatedAt))
        .limit(1);
      return resume;
    } catch (error) {
      return undefined;
    }
  }

  async upsertUserResume(data: InsertUserResume): Promise<UserResume> {
    // Check if resume exists for user
    const existing = await this.getUserResume(data.userId);
    
    if (existing) {
      const [updated] = await db
        .update(userResumes)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(userResumes.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userResumes)
        .values(data)
        .returning();
      return created;
    }
  }

  // GitHub repo operations
  async getUserGithubRepos(userId: string): Promise<UserGithubRepo[]> {
    try {
      return await db
        .select()
        .from(userGithubRepos)
        .where(eq(userGithubRepos.userId, userId))
        .orderBy(desc(userGithubRepos.createdAt));
    } catch (error) {
      return [];
    }
  }

  async addUserGithubRepo(data: InsertUserGithubRepo): Promise<UserGithubRepo> {
    const [repo] = await db
      .insert(userGithubRepos)
      .values(data)
      .returning();
    return repo;
  }

  async deleteUserGithubRepo(id: number, userId: string): Promise<void> {
    await db
      .delete(userGithubRepos)
      .where(eq(userGithubRepos.id, id));
  }

  async toggleGithubRepoSelection(id: number, userId: string, isSelected: boolean): Promise<void> {
    await db
      .update(userGithubRepos)
      .set({ isSelected })
      .where(eq(userGithubRepos.id, id));
  }

  // Optimization history
  async getOptimizationHistory(userId: string): Promise<OptimizationHistory[]> {
    try {
      return await db
        .select()
        .from(optimizationHistory)
        .where(eq(optimizationHistory.userId, userId))
        .orderBy(desc(optimizationHistory.createdAt))
        .limit(10);
    } catch (error) {
      return [];
    }
  }

  async addOptimizationHistory(data: InsertOptimizationHistory): Promise<OptimizationHistory> {
    const [history] = await db
      .insert(optimizationHistory)
      .values(data)
      .returning();
    return history;
  }
}

export const storage = new DatabaseStorage();
