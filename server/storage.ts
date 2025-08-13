import {
  type Pipeline,
  type InsertPipeline,
  type PipelineStage,
  type InsertPipelineStage,
  type Service,
  type InsertService,
  type Deployment,
  type InsertDeployment,
  type EnvironmentVariable,
  type InsertEnvironmentVariable,
  type Activity,
  type InsertActivity,
  type BuildLog,
  type InsertBuildLog,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Pipelines
  getAllPipelines(): Promise<Pipeline[]>;
  getPipeline(id: string): Promise<Pipeline | undefined>;
  createPipeline(pipeline: InsertPipeline): Promise<Pipeline>;
  updatePipeline(id: string, updates: Partial<Pipeline>): Promise<Pipeline | undefined>;

  // Pipeline Stages
  getStagesByPipelineId(pipelineId: string): Promise<PipelineStage[]>;
  createPipelineStage(stage: InsertPipelineStage): Promise<PipelineStage>;
  updatePipelineStage(id: string, updates: Partial<PipelineStage>): Promise<PipelineStage | undefined>;

  // Services
  getAllServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, updates: Partial<Service>): Promise<Service | undefined>;

  // Deployments
  getAllDeployments(): Promise<Deployment[]>;
  createDeployment(deployment: InsertDeployment): Promise<Deployment>;

  // Environment Variables
  getEnvironmentVariables(environment: string): Promise<EnvironmentVariable[]>;
  createEnvironmentVariable(envVar: InsertEnvironmentVariable): Promise<EnvironmentVariable>;
  updateEnvironmentVariable(id: string, updates: Partial<EnvironmentVariable>): Promise<EnvironmentVariable | undefined>;
  deleteEnvironmentVariable(id: string): Promise<boolean>;

  // Activities
  getRecentActivities(limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Build Logs
  getBuildLogs(pipelineId: string, limit?: number): Promise<BuildLog[]>;
  createBuildLog(log: InsertBuildLog): Promise<BuildLog>;
}

export class MemStorage implements IStorage {
  private pipelines: Map<string, Pipeline>;
  private pipelineStages: Map<string, PipelineStage>;
  private services: Map<string, Service>;
  private deployments: Map<string, Deployment>;
  private environmentVariables: Map<string, EnvironmentVariable>;
  private activities: Map<string, Activity>;
  private buildLogs: Map<string, BuildLog>;

  constructor() {
    this.pipelines = new Map();
    this.pipelineStages = new Map();
    this.services = new Map();
    this.deployments = new Map();
    this.environmentVariables = new Map();
    this.activities = new Map();
    this.buildLogs = new Map();

    this.initializeData();
  }

  private initializeData() {
    // Initialize with current pipeline
    const pipelineId = randomUUID();
    const currentPipeline: Pipeline = {
      id: pipelineId,
      name: "SmartOutlet v1.2.3 Deployment",
      status: "running",
      currentStage: 3,
      totalStages: 5,
      startTime: new Date(Date.now() - 255000), // 4m 15s ago
      endTime: null,
      duration: 255,
      environment: "production",
    };
    this.pipelines.set(pipelineId, currentPipeline);

    // Initialize pipeline stages
    const stages = [
      { name: "Source Code Checkout", status: "completed", duration: 12, order: 0, progress: 100 },
      { name: "Backend Build & Test", status: "completed", duration: 154, order: 1, progress: 100 },
      { name: "Frontend Build", status: "completed", duration: 78, order: 2, progress: 100 },
      { name: "Docker Image Build", status: "running", duration: 45, order: 3, progress: 70 },
      { name: "Deploy to Production", status: "pending", duration: 0, order: 4, progress: 0 },
    ];

    stages.forEach(stage => {
      const stageId = randomUUID();
      this.pipelineStages.set(stageId, {
        id: stageId,
        pipelineId,
        ...stage,
      });
    });

    // Initialize services
    const initialServices = [
      { name: "API Gateway", port: 8080, status: "healthy", health: "Healthy", responseTime: 45 },
      { name: "User Service", port: 8081, status: "healthy", health: "Healthy", responseTime: 32 },
      { name: "Product Service", port: 8082, status: "healthy", health: "Healthy", responseTime: 28 },
      { name: "Order Service", port: 8083, status: "warning", health: "Warning", responseTime: 156 },
      { name: "Frontend (React)", port: 3000, status: "healthy", health: "Healthy", responseTime: 12 },
      { name: "PostgreSQL", port: 5432, status: "healthy", health: "Healthy", responseTime: 8 },
    ];

    initialServices.forEach(service => {
      const serviceId = randomUUID();
      this.services.set(serviceId, {
        id: serviceId,
        lastCheck: new Date(),
        ...service,
      });
    });

    // Initialize environment variables
    const envVars = [
      { key: "DATABASE_URL", value: "postgresql://user:****@db:5432/smartoutlet", environment: "production", isSecret: true },
      { key: "JWT_SECRET", value: "****", environment: "production", isSecret: true },
      { key: "REDIS_URL", value: "redis://****@redis:6379", environment: "production", isSecret: true },
      { key: "API_PORT", value: "8080", environment: "production", isSecret: false },
      { key: "NODE_ENV", value: "production", environment: "production", isSecret: false },
    ];

    envVars.forEach(envVar => {
      const envVarId = randomUUID();
      this.environmentVariables.set(envVarId, {
        id: envVarId,
        updatedAt: new Date(),
        ...envVar,
      });
    });

    // Initialize recent activities
    const recentActivities = [
      {
        type: "deployment",
        title: "Deployment completed successfully",
        description: "SmartOutlet v1.2.3 deployed to production",
        status: "success",
        metadata: { version: "1.2.3", environment: "production" },
      },
      {
        type: "commit",
        title: "New commit pushed to main branch",
        description: "feat: Add inventory management endpoints",
        status: "info",
        metadata: { commit: "a1b2c3d", branch: "main" },
      },
      {
        type: "alert",
        title: "Service health check warning",
        description: "Order Service showing increased response time",
        status: "warning",
        metadata: { service: "Order Service", responseTime: 156 },
      },
      {
        type: "security",
        title: "Security scan completed",
        description: "No vulnerabilities detected in latest build",
        status: "success",
        metadata: { scanType: "security", issues: 0 },
      },
    ];

    recentActivities.forEach((activity, index) => {
      const activityId = randomUUID();
      this.activities.set(activityId, {
        id: activityId,
        timestamp: new Date(Date.now() - (index + 1) * 300000), // 5 min intervals
        ...activity,
      });
    });

    // Initialize build logs
    const buildLogEntries = [
      { level: "info", message: "Starting build process...", source: "builder" },
      { level: "info", message: "Pulling source code from repository", source: "git" },
      { level: "info", message: "✓ Source code checkout completed", source: "git" },
      { level: "info", message: "Installing dependencies...", source: "npm" },
      { level: "info", message: "npm install completed", source: "npm" },
      { level: "info", message: "Running tests...", source: "jest" },
      { level: "info", message: "✓ All tests passed (127 tests)", source: "jest" },
      { level: "info", message: "Building Docker images...", source: "docker" },
      { level: "info", message: "Building backend services...", source: "docker" },
      { level: "info", message: "Building frontend application...", source: "docker" },
      { level: "info", message: "Pushing images to registry...", source: "docker" },
      { level: "info", message: "⏳ Build in progress...", source: "docker" },
    ];

    buildLogEntries.forEach((log, index) => {
      const logId = randomUUID();
      this.buildLogs.set(logId, {
        id: logId,
        pipelineId,
        timestamp: new Date(Date.now() - (buildLogEntries.length - index) * 15000), // 15s intervals
        ...log,
      });
    });
  }

  // Pipeline methods
  async getAllPipelines(): Promise<Pipeline[]> {
    return Array.from(this.pipelines.values());
  }

  async getPipeline(id: string): Promise<Pipeline | undefined> {
    return this.pipelines.get(id);
  }

  async createPipeline(insertPipeline: InsertPipeline): Promise<Pipeline> {
    const id = randomUUID();
    const pipeline: Pipeline = {
      ...insertPipeline,
      id,
      startTime: new Date(),
      endTime: null,
      duration: insertPipeline.duration || null,
      currentStage: insertPipeline.currentStage || null,
    };
    this.pipelines.set(id, pipeline);
    return pipeline;
  }

  async updatePipeline(id: string, updates: Partial<Pipeline>): Promise<Pipeline | undefined> {
    const pipeline = this.pipelines.get(id);
    if (!pipeline) return undefined;

    const updatedPipeline = { ...pipeline, ...updates };
    this.pipelines.set(id, updatedPipeline);
    return updatedPipeline;
  }

  // Pipeline Stage methods
  async getStagesByPipelineId(pipelineId: string): Promise<PipelineStage[]> {
    return Array.from(this.pipelineStages.values())
      .filter(stage => stage.pipelineId === pipelineId)
      .sort((a, b) => a.order - b.order);
  }

  async createPipelineStage(insertStage: InsertPipelineStage): Promise<PipelineStage> {
    const id = randomUUID();
    const stage: PipelineStage = { 
      ...insertStage, 
      id,
      progress: insertStage.progress || null,
      duration: insertStage.duration || null,
    };
    this.pipelineStages.set(id, stage);
    return stage;
  }

  async updatePipelineStage(id: string, updates: Partial<PipelineStage>): Promise<PipelineStage | undefined> {
    const stage = this.pipelineStages.get(id);
    if (!stage) return undefined;

    const updatedStage = { ...stage, ...updates };
    this.pipelineStages.set(id, updatedStage);
    return updatedStage;
  }

  // Service methods
  async getAllServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = {
      ...insertService,
      id,
      lastCheck: new Date(),
      responseTime: insertService.responseTime || null,
    };
    this.services.set(id, service);
    return service;
  }

  async updateService(id: string, updates: Partial<Service>): Promise<Service | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;

    const updatedService = { ...service, ...updates, lastCheck: new Date() };
    this.services.set(id, updatedService);
    return updatedService;
  }

  // Deployment methods
  async getAllDeployments(): Promise<Deployment[]> {
    return Array.from(this.deployments.values())
      .sort((a, b) => new Date(b.deployedAt!).getTime() - new Date(a.deployedAt!).getTime());
  }

  async createDeployment(insertDeployment: InsertDeployment): Promise<Deployment> {
    const id = randomUUID();
    const deployment: Deployment = {
      ...insertDeployment,
      id,
      deployedAt: new Date(),
      description: insertDeployment.description || null,
      commitHash: insertDeployment.commitHash || null,
    };
    this.deployments.set(id, deployment);
    return deployment;
  }

  // Environment Variable methods
  async getEnvironmentVariables(environment: string): Promise<EnvironmentVariable[]> {
    return Array.from(this.environmentVariables.values())
      .filter(envVar => envVar.environment === environment);
  }

  async createEnvironmentVariable(insertEnvVar: InsertEnvironmentVariable): Promise<EnvironmentVariable> {
    const id = randomUUID();
    const envVar: EnvironmentVariable = {
      ...insertEnvVar,
      id,
      updatedAt: new Date(),
      isSecret: insertEnvVar.isSecret || null,
    };
    this.environmentVariables.set(id, envVar);
    return envVar;
  }

  async updateEnvironmentVariable(id: string, updates: Partial<EnvironmentVariable>): Promise<EnvironmentVariable | undefined> {
    const envVar = this.environmentVariables.get(id);
    if (!envVar) return undefined;

    const updatedEnvVar = { ...envVar, ...updates, updatedAt: new Date() };
    this.environmentVariables.set(id, updatedEnvVar);
    return updatedEnvVar;
  }

  async deleteEnvironmentVariable(id: string): Promise<boolean> {
    return this.environmentVariables.delete(id);
  }

  // Activity methods
  async getRecentActivities(limit: number = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime())
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      timestamp: new Date(),
      metadata: insertActivity.metadata || null,
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Build Log methods
  async getBuildLogs(pipelineId: string, limit: number = 50): Promise<BuildLog[]> {
    return Array.from(this.buildLogs.values())
      .filter(log => log.pipelineId === pipelineId)
      .sort((a, b) => new Date(a.timestamp!).getTime() - new Date(b.timestamp!).getTime())
      .slice(-limit);
  }

  async createBuildLog(insertLog: InsertBuildLog): Promise<BuildLog> {
    const id = randomUUID();
    const log: BuildLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
      source: insertLog.source || null,
    };
    this.buildLogs.set(id, log);
    return log;
  }
}

export const storage = new MemStorage();
