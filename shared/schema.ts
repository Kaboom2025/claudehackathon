import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  integer,
  boolean,
} from "drizzle-orm/pg-core";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// User resume data - stores the user's resume and preferences
export const userResumes = pgTable("user_resumes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  resumeLatex: text("resume_latex").notNull(),
  additionalProjects: text("additional_projects"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type InsertUserResume = typeof userResumes.$inferInsert;
export type UserResume = typeof userResumes.$inferSelect;

// GitHub integration - stores connected repositories
export const userGithubRepos = pgTable("user_github_repos", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  repoUrl: varchar("repo_url").notNull(),
  repoName: varchar("repo_name").notNull(),
  description: text("description"),
  language: varchar("language"),
  isSelected: boolean("is_selected").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export type InsertUserGithubRepo = typeof userGithubRepos.$inferInsert;
export type UserGithubRepo = typeof userGithubRepos.$inferSelect;

// Optimization history
export const optimizationHistory = pgTable("optimization_history", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  jobDescription: text("job_description").notNull(),
  optimizedLatex: text("optimized_latex").notNull(),
  selectedItems: jsonb("selected_items"),
  keywords: jsonb("keywords"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type InsertOptimizationHistory = typeof optimizationHistory.$inferInsert;
export type OptimizationHistory = typeof optimizationHistory.$inferSelect;
