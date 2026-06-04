import { Router } from "express";
import { createAgent, deleteAgent, getAgentTasks, getAgents } from "../controllers/agentController.js";
import { requireAuth } from "../middleware/auth.js";

export const agentRoutes = Router();

agentRoutes.use(requireAuth);
agentRoutes.get("/", getAgents);
agentRoutes.post("/", createAgent);
agentRoutes.get("/:id/tasks", getAgentTasks);
agentRoutes.delete("/:id", deleteAgent);
