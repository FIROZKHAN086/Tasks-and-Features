import { z } from "zod";
import { randomUUID } from "crypto";
import { Agent } from "../models/Agent.js";
import { Task } from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

const assignTaskSchema = z.object({
  agentId: z.string().min(1)
});

const createTaskSchema = z.object({
  firstName: z.string().min(1).max(80),
  phone: z.string().min(3).max(30),
  notes: z.string().max(500).default(""),
  targetMode: z.enum(["single", "all"]),
  agentId: z.string().optional()
});

const serializeTask = (task: {
  _id: unknown;
  firstName: string;
  phone: string;
  notes: string;
  agentId: { toString: () => string };
  source: "upload" | "manual";
  manualGroupId?: string;
  sourceRowIndex?: number;
  createdAt: Date;
}) => ({
  id: String(task._id),
  firstName: task.firstName,
  phone: task.phone,
  notes: task.notes,
  agentId: task.agentId.toString(),
  source: task.source,
  manualGroupId: task.manualGroupId,
  sourceRowIndex: task.sourceRowIndex,
  createdAt: task.createdAt
});

export const getTasks = asyncHandler(async (_request, response) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  const agentIds = [...new Set(tasks.map((task) => task.agentId.toString()))];
  const agents = await Agent.find({ _id: { $in: agentIds } });
  const agentNameById = new Map(agents.map((agent) => [agent._id.toString(), agent.name]));

  response.status(200).json({
    tasks: tasks.map((task) => ({
      ...serializeTask(task),
      agentName: agentNameById.get(task.agentId.toString()) ?? "Deleted agent"
    }))
  });
});

export const createTask = asyncHandler(async (request, response) => {
  const input = createTaskSchema.parse(request.body);

  if (input.targetMode === "single" && !input.agentId) {
    throw new HttpError(400, "Choose an agent for this task");
  }

  const agents =
    input.targetMode === "single"
      ? await Agent.find({ _id: input.agentId, isActive: true })
      : await Agent.find({ isActive: true }).sort({ createdAt: 1 });

  if (input.targetMode === "single" && agents.length === 0) {
    throw new HttpError(404, "Active target agent not found");
  }

  if (input.targetMode === "all" && agents.length === 0) {
    throw new HttpError(400, "Create at least one active agent before sending tasks");
  }

  const manualGroupId = randomUUID();
  const createdTasks = await Task.insertMany(
    agents.map((agent) => ({
      firstName: input.firstName,
      phone: input.phone,
      notes: input.notes,
      agentId: agent._id,
      source: "manual" as const,
      manualGroupId
    }))
  );

  const agentNameById = new Map(agents.map((agent) => [agent._id.toString(), agent.name]));

  response.status(201).json({
    tasks: createdTasks.map((task) => ({
      ...serializeTask(task),
      agentName: agentNameById.get(task.agentId.toString()) ?? ""
    }))
  });
});

export const assignTask = asyncHandler(async (request, response) => {
  const input = assignTaskSchema.parse(request.body);
  const [task, agent] = await Promise.all([
    Task.findById(request.params.id),
    Agent.findOne({ _id: input.agentId, isActive: true })
  ]);

  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  if (!agent) {
    throw new HttpError(404, "Active target agent not found");
  }

  task.agentId = agent._id;
  await task.save();

  response.status(200).json({
    task: {
      ...serializeTask(task),
      agentName: agent.name
    }
  });
});

export const deleteTask = asyncHandler(async (request, response) => {
  const task = await Task.findByIdAndDelete(request.params.id);

  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  response.status(200).json({ message: "Task deleted successfully" });
});
