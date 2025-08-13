import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const pipelines = pgTable("pipelines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  status: text("status").notNull(), // "running", "completed", "failed", "pending"
  currentStage: integer("current_stage").default(0),
  totalStages: integer("total_stages").notNull(),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in seconds
  environment: text("environment").notNull(), // "production", "staging", "development"
});

export const pipelineStages = pgTable("pipeline_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pipelineId: varchar("pipeline_id").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull(), // "completed", "running", "pending", "failed"
  duration: integer("duration"), // in seconds
  order: integer("order").notNull(),
  progress: integer("progress").default(0), // 0-100
});

export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  port: integer("port").notNull(),
  status: text("status").notNull(), // "healthy", "warning", "error"
  health: text("health").notNull(), // "Healthy", "Warning", "Error"
  lastCheck: timestamp("last_check").defaultNow(),
  responseTime: integer("response_time"), // in ms
});

export const deployments = pgTable("deployments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  version: text("version").notNull(),
  environment: text("environment").notNull(),
  status: text("status").notNull(), // "success", "failed", "in_progress"
  deployedAt: timestamp("deployed_at").defaultNow(),
  deployedBy: text("deployed_by").notNull(),
  commitHash: text("commit_hash"),
  description: text("description"),
});

export const environmentVariables = pgTable("environment_variables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull(),
  value: text("value").notNull(),
  environment: text("environment").notNull(),
  isSecret: boolean("is_secret").default(false),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // "deployment", "commit", "alert", "security"
  title: text("title").notNull(),
  description: text("description").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  status: text("status").notNull(), // "success", "warning", "error", "info"
  metadata: jsonb("metadata"),
});

export const buildLogs = pgTable("build_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pipelineId: varchar("pipeline_id").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  level: text("level").notNull(), // "info", "error", "warning", "debug"
  message: text("message").notNull(),
  source: text("source"), // service or component that generated the log
});

// Insert schemas
export const insertPipelineSchema = createInsertSchema(pipelines).omit({
  id: true,
  startTime: true,
});

export const insertPipelineStageSchema = createInsertSchema(pipelineStages).omit({
  id: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  lastCheck: true,
});

export const insertDeploymentSchema = createInsertSchema(deployments).omit({
  id: true,
  deployedAt: true,
});

export const insertEnvironmentVariableSchema = createInsertSchema(environmentVariables).omit({
  id: true,
  updatedAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  timestamp: true,
});

export const insertBuildLogSchema = createInsertSchema(buildLogs).omit({
  id: true,
  timestamp: true,
});

// Types
export type InsertPipeline = z.infer<typeof insertPipelineSchema>;
export type Pipeline = typeof pipelines.$inferSelect;

export type InsertPipelineStage = z.infer<typeof insertPipelineStageSchema>;
export type PipelineStage = typeof pipelineStages.$inferSelect;

export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;

export type InsertDeployment = z.infer<typeof insertDeploymentSchema>;
export type Deployment = typeof deployments.$inferSelect;

export type InsertEnvironmentVariable = z.infer<typeof insertEnvironmentVariableSchema>;
export type EnvironmentVariable = typeof environmentVariables.$inferSelect;

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

export type InsertBuildLog = z.infer<typeof insertBuildLogSchema>;
export type BuildLog = typeof buildLogs.$inferSelect;
