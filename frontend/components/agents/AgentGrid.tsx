"use client";

import { motion } from "framer-motion";
import { Mail, Phone, Trash2, UserRound } from "lucide-react";
import type { Agent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface AgentGridProps {
  agents: Agent[];
  isLoading: boolean;
  onDeleteAgent: (agent: Agent) => void;
}

export const AgentGrid = ({ agents, isLoading, onDeleteAgent }: AgentGridProps) => {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-40" />
        ))}
      </div>
    );
  }

  if (agents.length === 0) {
    return (
      <div className="glass-panel rounded-xl p-8 text-center text-slate-400">
        Create 5 active agents before uploading a task file.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {agents.map((agent, index) => (
        <motion.article
          key={agent.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04 }}
          className="glass-panel rounded-xl p-5 transition hover:border-violetGlow/40"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-emeraldGlow/10 text-emerald-300">
                <UserRound className="size-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white">{agent.name}</h3>
                <p className="text-xs text-slate-500">Active agent</p>
              </div>
            </div>
            <div className="rounded-lg bg-violetGlow/15 px-3 py-1 text-sm font-semibold text-violet-200">
              {agent.taskCount}
            </div>
          </div>
          <div className="space-y-3 text-sm text-slate-300">
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-slate-500" />
              {agent.email}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 text-slate-500" />
              {agent.mobileCountryCode} {agent.mobileNumber}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="mt-5 h-10 w-full text-rose-200 hover:bg-rose-500/10"
            onClick={() => onDeleteAgent(agent)}
          >
            <Trash2 className="size-4" />
            Delete Agent
          </Button>
        </motion.article>
      ))}
    </div>
  );
};
