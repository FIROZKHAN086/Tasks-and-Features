"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LogOut, Network, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { agentsApi, authApi, tasksApi, uploadApi } from "@/lib/api";
import type { Agent, DistributionResult } from "@/lib/types";
import { CreateAgentDialog } from "@/components/agents/CreateAgentDialog";
import { AgentGrid } from "@/components/agents/AgentGrid";
import { DeleteAgentDialog } from "@/components/agents/DeleteAgentDialog";
import { UploadDropzone } from "@/components/upload/UploadDropzone";
import { DistributionResults } from "@/components/dashboard/DistributionResults";
import { SendTaskDialog } from "@/components/dashboard/SendTaskDialog";
import { Button } from "@/components/ui/button";

export const DashboardClient = () => {
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [distribution, setDistribution] = useState<DistributionResult | null>(null);
  const [isLoadingAgents, setIsLoadingAgents] = useState(true);
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);

  const refreshDashboard = async () => {
    const [agentResponse, latestResponse] = await Promise.all([
      agentsApi.list(),
      uploadApi.latest()
    ]);
    setAgents(agentResponse.agents);
    setDistribution(latestResponse.distribution);
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await refreshDashboard();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load dashboard";
        toast.error(message);
      } finally {
        setIsLoadingAgents(false);
      }
    };

    void loadDashboard();
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Logout failed";
      toast.error(message);
    }
  };

  const handleAssignTask = async (taskId: string, agentId: string) => {
    try {
      await tasksApi.assign(taskId, agentId);
      await refreshDashboard();
      toast.success("Task reassigned");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to reassign task";
      toast.error(message);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await tasksApi.delete(taskId);
      await refreshDashboard();
      toast.success("Task deleted");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete task";
      toast.error(message);
    }
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-violetGlow/15 text-violet-300 shadow-neon">
              <Network className="size-6" />
            </div>
            <div>
              <p className="flex items-center gap-2 text-sm text-emerald-300">
                <ShieldCheck className="size-4" />
                Admin Console
              </p>
              <h1 className="text-2xl font-semibold text-white sm:text-3xl">
                Task Distribution
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SendTaskDialog
              agents={agents}
              onSent={() => {
                void refreshDashboard();
              }}
            />
            <CreateAgentDialog onCreated={(agent) => setAgents((current) => [...current, agent])} />
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </header>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-4 md:grid-cols-3"
        >
          <div className="glass-panel rounded-xl p-5">
            <p className="text-sm text-slate-400">Active Agents</p>
            <p className="mt-2 text-3xl font-semibold text-white">{agents.length}/5</p>
          </div>
          <div className="glass-panel rounded-xl p-5">
            <p className="text-sm text-slate-400">Latest Batch Rows</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {distribution?.totalRows ?? 0}
            </p>
          </div>
          <div className="glass-panel rounded-xl p-5">
            <p className="text-sm text-slate-400">Fair Split Mode</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-300">N / 5</p>
          </div>
        </motion.section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Agents</h2>
            <p className="text-sm text-slate-400">
              Uploads are enabled when exactly five active agents exist.
            </p>
          </div>
          <AgentGrid
            agents={agents}
            isLoading={isLoadingAgents}
            onDeleteAgent={setAgentToDelete}
          />
        </section>

        <UploadDropzone
          onDistributed={(result) => {
            setDistribution(result);
            setAgents((current) =>
              current.map((agent) => {
                const assigned = result.distribution.find((item) => item.agentId === agent.id);
                return assigned ? { ...agent, taskCount: agent.taskCount + assigned.count } : agent;
              })
            );
          }}
        />

        <DistributionResults
          result={distribution}
          agents={agents}
          onAssignTask={handleAssignTask}
          onDeleteTask={handleDeleteTask}
        />
        <DeleteAgentDialog
          agent={agentToDelete}
          agents={agents}
          onOpenChange={(open) => {
            if (!open) {
              setAgentToDelete(null);
            }
          }}
          onDeleted={() => {
            void refreshDashboard();
          }}
        />
      </div>
    </main>
  );
};
