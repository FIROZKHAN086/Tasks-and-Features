"use client";

import { motion } from "framer-motion";
import { ClipboardList, Trash2 } from "lucide-react";
import type { Agent, DistributionResult, TaskPreview } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface DistributionResultsProps {
  result: DistributionResult | null;
  agents: Agent[];
  onAssignTask: (taskId: string, agentId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const DistributionResults = ({
  result,
  agents,
  onAssignTask,
  onDeleteTask
}: DistributionResultsProps) => {
  if (!result) {
    return (
      <div className="glass-panel rounded-xl p-6 text-sm text-slate-400">
        Distribution results will appear here after a successful upload.
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">Latest Distribution</h2>
          <p className="text-sm text-slate-400">
            {result.fileName} - {result.totalRows} total tasks
          </p>
        </div>
        <div className="rounded-lg bg-emeraldGlow/10 px-4 py-2 text-sm font-semibold text-emerald-200 shadow-emerald">
          Batch {result.batchId.slice(-6)}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        {result.distribution.map((agent, index) => (
          <motion.article
            key={agent.agentId}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="glass-panel rounded-xl p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-white">{agent.agentName}</h3>
                <p className="truncate text-xs text-slate-500">{agent.agentEmail}</p>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-violetGlow/15 text-violet-200">
                {agent.count}
              </div>
            </div>
            <div className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
              {agent.tasks.map((task) => (
                <TaskActionCard
                  key={task.id ?? `${agent.agentId}-${task.sourceRowIndex}`}
                  task={task}
                  currentAgentId={agent.agentId}
                  agents={agents}
                  onAssignTask={onAssignTask}
                  onDeleteTask={onDeleteTask}
                />
              ))}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
};

interface TaskActionCardProps {
  task: TaskPreview;
  currentAgentId: string;
  agents: Agent[];
  onAssignTask: (taskId: string, agentId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

const TaskActionCard = ({
  task,
  currentAgentId,
  agents,
  onAssignTask,
  onDeleteTask
}: TaskActionCardProps) => {
  const taskId = task.id;

  return (
    <div className="rounded-lg bg-white/[0.04] p-3">
      <p className="flex items-center gap-2 text-sm font-medium text-slate-100">
        <ClipboardList className="size-4 shrink-0 text-emerald-300" />
        <span className="truncate">{task.firstName || "Unnamed"}</span>
      </p>
      <p className="mt-1 text-xs text-slate-500">{task.phone}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className="rounded-md bg-emeraldGlow/10 px-2 py-1 text-[11px] font-semibold text-emerald-200">
          {task.source === "manual" ? "Manual" : "Upload"}
        </span>
      </div>
      {task.notes && <p className="mt-2 text-xs leading-5 text-slate-400">{task.notes}</p>}

      {taskId && (
        <div className="mt-3 flex items-center gap-2">
          <select
            value={task.agentId ?? currentAgentId}
            onChange={(event) => onAssignTask(taskId, event.target.value)}
            className="min-w-0 flex-1 rounded-md border border-white/10 bg-[#0B0F19] px-2 py-2 text-xs text-slate-100 outline-none focus:border-violetGlow/70"
          >
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id} className="bg-[#111827]">
                {agent.name}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="ghost"
            className="h-9 w-9 px-0 text-rose-200 hover:bg-rose-500/10"
            onClick={() => onDeleteTask(taskId)}
            aria-label="Delete task"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
};
