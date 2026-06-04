import { Types } from "mongoose";
import * as XLSX from "xlsx";
import { Agent, type AgentDocument } from "../models/Agent.js";
import { Task, type TaskDocument } from "../models/Task.js";
import { UploadBatch } from "../models/UploadBatch.js";
import { HttpError } from "../utils/httpError.js";

const allowedExtensions = new Set(["csv", "xlsx", "xls"]);
const requiredHeaders = ["FirstName", "Phone", "Notes"] as const;

export interface ParsedTaskRow {
  id?: string;
  firstName: string;
  phone: string;
  notes: string;
  agentId?: string;
  source: "upload" | "manual";
  manualGroupId?: string;
  sourceRowIndex?: number;
  createdAt?: Date;
}

export interface AgentDistribution {
  agentId: string;
  agentName: string;
  agentEmail: string;
  count: number;
  tasks: ParsedTaskRow[];
}

export interface DistributionResult {
  batchId: string;
  fileName: string;
  totalRows: number;
  distribution: AgentDistribution[];
}

interface WorksheetRow {
  FirstName?: unknown;
  Phone?: unknown;
  Notes?: unknown;
}

const normalizeCell = (value: unknown): string => {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
};

const getExtension = (fileName: string): string => {
  const extension = fileName.split(".").pop()?.toLowerCase();
  return extension ?? "";
};

export const assertAllowedUpload = (fileName: string): void => {
  if (!allowedExtensions.has(getExtension(fileName))) {
    throw new HttpError(400, "Only .csv, .xlsx, and .xls files are supported");
  }
};

const parseWorkbookRows = (buffer: Buffer): ParsedTaskRow[] => {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    throw new HttpError(400, "The uploaded file does not contain a sheet");
  }

  const sheet = workbook.Sheets[firstSheetName];
  if (!sheet) {
    throw new HttpError(400, "Unable to read the first worksheet");
  }

  const rows = XLSX.utils.sheet_to_json<WorksheetRow>(sheet, {
    defval: "",
    raw: false
  });

  if (rows.length === 0) {
    throw new HttpError(400, "The uploaded file does not contain task rows");
  }

  const firstRow = rows[0];

  if (!firstRow) {
    throw new HttpError(400, "The uploaded file does not contain task rows");
  }

  const missingHeader = requiredHeaders.find((header) => !(header in firstRow));

  if (missingHeader) {
    throw new HttpError(400, `Missing required column: ${missingHeader}`);
  }

  return rows.map((row, index) => ({
    firstName: normalizeCell(row.FirstName),
    phone: normalizeCell(row.Phone),
    notes: normalizeCell(row.Notes),
    source: "upload",
    sourceRowIndex: index + 2
  }));
};

const distributeRows = (
  rows: ParsedTaskRow[],
  agents: AgentDocument[]
): AgentDistribution[] => {
  const agentCount = agents.length;
  const baseCount = Math.floor(rows.length / agentCount);
  const remainder = rows.length % agentCount;
  let cursor = 0;

  return agents.map((agent, index) => {
    const count = baseCount + (index < remainder ? 1 : 0);
    const tasks = rows.slice(cursor, cursor + count);
    cursor += count;

    return {
      agentId: agent._id.toString(),
      agentName: agent.name,
      agentEmail: agent.email,
      count,
      tasks: tasks.map((task) => ({
        ...task,
        agentId: agent._id.toString()
      }))
    };
  });
};

export const distributeUpload = async (
  file: Express.Multer.File,
  adminId: Types.ObjectId
): Promise<DistributionResult> => {
  assertAllowedUpload(file.originalname);

  const agents = await Agent.find({ isActive: true }).sort({ createdAt: 1 });

  if (agents.length !== 5) {
    throw new HttpError(400, "Exactly 5 active agents are required before uploading tasks");
  }

  const rows = parseWorkbookRows(file.buffer);
  const distribution = distributeRows(rows, agents);

  const batch = await UploadBatch.create({
    fileName: file.originalname,
    totalRows: rows.length,
    uploadedBy: adminId,
    distributionSummary: distribution.map((item) => ({
      agentId: new Types.ObjectId(item.agentId),
      agentName: item.agentName,
      count: item.count
    }))
  });

  const tasksToCreate = distribution.flatMap((item) =>
    item.tasks.map((task) => ({
      firstName: task.firstName,
      phone: task.phone,
      notes: task.notes,
      sourceRowIndex: task.sourceRowIndex,
      source: "upload",
      agentId: new Types.ObjectId(item.agentId),
      uploadBatchId: batch._id
    }))
  );

  if (tasksToCreate.length > 0) {
    await Task.insertMany(tasksToCreate);
  }

  return {
    batchId: batch._id.toString(),
    fileName: batch.fileName,
    totalRows: batch.totalRows,
    distribution
  };
};

export const getLatestDistribution = async (): Promise<DistributionResult | null> => {
  const batch = await UploadBatch.findOne().sort({ createdAt: -1 });

  if (!batch) {
    const manualTasks = await Task.find().sort({ createdAt: -1 });

    if (manualTasks.length === 0) {
      return null;
    }

    return buildDistributionResult("manual-tasks", "Manual Tasks", manualTasks.length, manualTasks);
  }

  const tasks = await Task.find({
    $or: [{ uploadBatchId: batch._id }, { source: "manual" }]
  }).sort({ source: 1, sourceRowIndex: 1, createdAt: -1 });

  return buildDistributionResult(batch._id.toString(), batch.fileName, tasks.length, tasks);
};

const buildDistributionResult = async (
  batchId: string,
  fileName: string,
  totalRows: number,
  tasks: TaskDocument[]
): Promise<DistributionResult> => {
  const agentIds = [...new Set(tasks.map((task) => task.agentId.toString()))];
  const agents = await Agent.find({ _id: { $in: agentIds } }).sort({ createdAt: 1 });

  const agentById = new Map(agents.map((agent) => [agent._id.toString(), agent]));
  const tasksByAgentId = new Map<string, ParsedTaskRow[]>();

  tasks.forEach((task) => {
    const agentId = task.agentId.toString();
    const existingTasks = tasksByAgentId.get(agentId) ?? [];
    const taskRow: ParsedTaskRow = {
      id: task._id.toString(),
      firstName: task.firstName,
      phone: task.phone,
      notes: task.notes,
      agentId,
      source: task.source,
      createdAt: task.createdAt
    };

    if (task.manualGroupId) {
      taskRow.manualGroupId = task.manualGroupId;
    }

    if (typeof task.sourceRowIndex === "number") {
      taskRow.sourceRowIndex = task.sourceRowIndex;
    }

    existingTasks.push(taskRow);
    tasksByAgentId.set(agentId, existingTasks);
  });

  return {
    batchId,
    fileName,
    totalRows,
    distribution: agentIds.map((agentId) => {
      const agent = agentById.get(agentId);
      const assignedTasks = tasksByAgentId.get(agentId) ?? [];

      return {
        agentId,
        agentName: agent?.name ?? "Deleted agent",
        agentEmail: agent?.email ?? "",
        count: assignedTasks.length,
        tasks: assignedTasks
      };
    })
  };
};
