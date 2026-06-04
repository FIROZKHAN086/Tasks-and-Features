import bcrypt from "bcryptjs";
import { z } from "zod";
import { Agent } from "../models/Agent.js";
import { Task } from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

const createAgentSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  mobileCountryCode: z.string().min(2).max(6),
  mobileNumber: z.string().min(6).max(18),
  password: z.string().min(8)
});

const deleteAgentSchema = z.object({
  reassignToAgentId: z.string().optional()
});

export const getAgents = asyncHandler(async (_request, response) => {
  const agents = await Agent.find({ isActive: true }).sort({ createdAt: 1 });
  const taskCounts = await Task.aggregate<{ _id: string; count: number }>([
    { $group: { _id: "$agentId", count: { $sum: 1 } } }
  ]);
  const countByAgentId = new Map(taskCounts.map((item) => [item._id.toString(), item.count]));

  response.status(200).json({
    agents: agents.map((agent) => ({
      id: agent._id.toString(),
      name: agent.name,
      email: agent.email,
      mobileCountryCode: agent.mobileCountryCode,
      mobileNumber: agent.mobileNumber,
      isActive: agent.isActive,
      taskCount: countByAgentId.get(agent._id.toString()) ?? 0,
      createdAt: agent.createdAt
    }))
  });
});

export const createAgent = asyncHandler(async (request, response) => {
  const input = createAgentSchema.parse(request.body);
  const duplicateAgent = await Agent.findOne({ email: input.email.toLowerCase() });

  if (duplicateAgent) {
    throw new HttpError(409, "An agent with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const agent = await Agent.create({
    name: input.name,
    email: input.email,
    mobileCountryCode: input.mobileCountryCode,
    mobileNumber: input.mobileNumber,
    passwordHash,
    isActive: true
  });

  response.status(201).json({
    agent: {
      id: agent._id.toString(),
      name: agent.name,
      email: agent.email,
      mobileCountryCode: agent.mobileCountryCode,
      mobileNumber: agent.mobileNumber,
      isActive: agent.isActive,
      taskCount: 0,
      createdAt: agent.createdAt
    }
  });
});

export const deleteAgent = asyncHandler(async (request, response) => {
  const input = deleteAgentSchema.parse(request.body ?? {});
  const agent = await Agent.findOne({ _id: request.params.id, isActive: true });

  if (!agent) {
    throw new HttpError(404, "Active agent not found");
  }

  const assignedTaskCount = await Task.countDocuments({ agentId: agent._id });

  if (assignedTaskCount > 0) {
    if (!input.reassignToAgentId) {
      throw new HttpError(400, "Choose another active agent before deleting this agent");
    }

    if (input.reassignToAgentId === agent._id.toString()) {
      throw new HttpError(400, "Tasks must be reassigned to a different agent");
    }

    const targetAgent = await Agent.findOne({
      _id: input.reassignToAgentId,
      isActive: true
    });

    if (!targetAgent) {
      throw new HttpError(404, "Reassignment agent not found");
    }

    await Task.updateMany({ agentId: agent._id }, { $set: { agentId: targetAgent._id } });
  }

  agent.isActive = false;
  await agent.save();

  response.status(200).json({
    message: "Agent deleted successfully",
    reassignedTasks: assignedTaskCount
  });
});

export const getAgentTasks = asyncHandler(async (request, response) => {
  const agent = await Agent.findById(request.params.id);

  if (!agent) {
    throw new HttpError(404, "Agent not found");
  }

  const tasks = await Task.find({ agentId: agent._id }).sort({ createdAt: -1 });

  response.status(200).json({
    tasks: tasks.map((task) => ({
      id: task._id.toString(),
      firstName: task.firstName,
      phone: task.phone,
      notes: task.notes,
      sourceRowIndex: task.sourceRowIndex,
      createdAt: task.createdAt
    }))
  });
});
