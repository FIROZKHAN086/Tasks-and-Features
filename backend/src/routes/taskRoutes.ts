import { Router } from "express";
import { assignTask, createTask, deleteTask, getTasks } from "../controllers/taskController.js";
import { requireAuth } from "../middleware/auth.js";

export const taskRoutes = Router();

taskRoutes.use(requireAuth);
taskRoutes.get("/", getTasks);
taskRoutes.post("/", createTask);
taskRoutes.patch("/:id/assign", assignTask);
taskRoutes.delete("/:id", deleteTask);
