import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertPipelineSchema,
  insertServiceSchema,
  insertDeploymentSchema,
  insertEnvironmentVariableSchema,
  insertActivitySchema,
  insertBuildLogSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Pipeline routes
  app.get("/api/pipelines", async (req, res) => {
    try {
      const pipelines = await storage.getAllPipelines();
      res.json(pipelines);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pipelines" });
    }
  });

  app.get("/api/pipelines/:id", async (req, res) => {
    try {
      const pipeline = await storage.getPipeline(req.params.id);
      if (!pipeline) {
        return res.status(404).json({ message: "Pipeline not found" });
      }
      res.json(pipeline);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pipeline" });
    }
  });

  app.post("/api/pipelines", async (req, res) => {
    try {
      const validatedData = insertPipelineSchema.parse(req.body);
      const pipeline = await storage.createPipeline(validatedData);
      res.status(201).json(pipeline);
    } catch (error) {
      res.status(400).json({ message: "Invalid pipeline data" });
    }
  });

  app.patch("/api/pipelines/:id", async (req, res) => {
    try {
      const pipeline = await storage.updatePipeline(req.params.id, req.body);
      if (!pipeline) {
        return res.status(404).json({ message: "Pipeline not found" });
      }
      res.json(pipeline);
    } catch (error) {
      res.status(500).json({ message: "Failed to update pipeline" });
    }
  });

  // Pipeline stages routes
  app.get("/api/pipelines/:id/stages", async (req, res) => {
    try {
      const stages = await storage.getStagesByPipelineId(req.params.id);
      res.json(stages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pipeline stages" });
    }
  });

  // Services routes
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getAllServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(validatedData);
      res.status(201).json(service);
    } catch (error) {
      res.status(400).json({ message: "Invalid service data" });
    }
  });

  app.patch("/api/services/:id", async (req, res) => {
    try {
      const service = await storage.updateService(req.params.id, req.body);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  // Service actions
  app.post("/api/services/:id/restart", async (req, res) => {
    try {
      // Simulate service restart
      const service = await storage.updateService(req.params.id, {
        status: "healthy",
        health: "Healthy",
        lastCheck: new Date(),
      });
      
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }

      // Log activity
      await storage.createActivity({
        type: "deployment",
        title: `Service ${service.name} restarted`,
        description: `${service.name} has been restarted successfully`,
        status: "success",
        metadata: { serviceId: service.id, action: "restart" },
      });

      res.json({ message: "Service restarted successfully", service });
    } catch (error) {
      res.status(500).json({ message: "Failed to restart service" });
    }
  });

  // Deployments routes
  app.get("/api/deployments", async (req, res) => {
    try {
      const deployments = await storage.getAllDeployments();
      res.json(deployments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch deployments" });
    }
  });

  app.post("/api/deployments", async (req, res) => {
    try {
      const validatedData = insertDeploymentSchema.parse(req.body);
      const deployment = await storage.createDeployment(validatedData);
      
      // Log deployment activity
      await storage.createActivity({
        type: "deployment",
        title: "New deployment initiated",
        description: `Deployment of version ${deployment.version} to ${deployment.environment}`,
        status: "info",
        metadata: { deploymentId: deployment.id, version: deployment.version },
      });

      res.status(201).json(deployment);
    } catch (error) {
      res.status(400).json({ message: "Invalid deployment data" });
    }
  });

  // Environment variables routes
  app.get("/api/environment/:env", async (req, res) => {
    try {
      const envVars = await storage.getEnvironmentVariables(req.params.env);
      res.json(envVars);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch environment variables" });
    }
  });

  app.post("/api/environment", async (req, res) => {
    try {
      const validatedData = insertEnvironmentVariableSchema.parse(req.body);
      const envVar = await storage.createEnvironmentVariable(validatedData);
      res.status(201).json(envVar);
    } catch (error) {
      res.status(400).json({ message: "Invalid environment variable data" });
    }
  });

  app.patch("/api/environment/:id", async (req, res) => {
    try {
      const envVar = await storage.updateEnvironmentVariable(req.params.id, req.body);
      if (!envVar) {
        return res.status(404).json({ message: "Environment variable not found" });
      }
      res.json(envVar);
    } catch (error) {
      res.status(500).json({ message: "Failed to update environment variable" });
    }
  });

  app.delete("/api/environment/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteEnvironmentVariable(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Environment variable not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete environment variable" });
    }
  });

  // Activities routes
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getRecentActivities(limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Build logs routes
  app.get("/api/pipelines/:id/logs", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const logs = await storage.getBuildLogs(req.params.id, limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch build logs" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const pipelines = await storage.getAllPipelines();
      const services = await storage.getAllServices();
      const currentPipeline = pipelines.find(p => p.status === "running");
      
      const stats = {
        pipelineStatus: currentPipeline?.status || "idle",
        activeServices: services.filter(s => s.status === "healthy").length,
        totalServices: services.length,
        buildSuccessRate: 98.5,
        averageDeployTime: "4.2m",
        lastDeployment: currentPipeline ? "5 min ago" : "No recent deployments",
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Quick actions
  app.post("/api/actions/deploy", async (req, res) => {
    try {
      const { environment = "production", version = "latest" } = req.body;
      
      // Create a new deployment
      const deployment = await storage.createDeployment({
        version,
        environment,
        status: "in_progress",
        deployedBy: "DevOps Engineer",
        description: `Manual deployment of ${version} to ${environment}`,
      });

      // Log activity
      await storage.createActivity({
        type: "deployment",
        title: "Manual deployment initiated",
        description: `Deploying ${version} to ${environment}`,
        status: "info",
        metadata: { deploymentId: deployment.id, action: "manual_deploy" },
      });

      res.json({ message: "Deployment initiated", deployment });
    } catch (error) {
      res.status(500).json({ message: "Failed to initiate deployment" });
    }
  });

  app.post("/api/actions/rollback", async (req, res) => {
    try {
      const { environment = "production" } = req.body;
      
      // Log rollback activity
      await storage.createActivity({
        type: "deployment",
        title: "Rollback initiated",
        description: `Rolling back ${environment} to previous version`,
        status: "warning",
        metadata: { environment, action: "rollback" },
      });

      res.json({ message: "Rollback initiated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to initiate rollback" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
