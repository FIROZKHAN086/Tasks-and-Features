"use client";

import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { agentsApi } from "@/lib/api";
import type { Agent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface DeleteAgentDialogProps {
  agent: Agent | null;
  agents: Agent[];
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export const DeleteAgentDialog = ({
  agent,
  agents,
  onOpenChange,
  onDeleted
}: DeleteAgentDialogProps) => {
  const [reassignToAgentId, setReassignToAgentId] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const reassignableAgents = useMemo(
    () => agents.filter((item) => item.id !== agent?.id),
    [agent?.id, agents]
  );
  const requiresReassignment = (agent?.taskCount ?? 0) > 0;

  const handleDelete = async () => {
    if (!agent) {
      return;
    }

    if (requiresReassignment && !reassignToAgentId) {
      toast.error("Choose an agent to receive existing tasks");
      return;
    }

    setIsDeleting(true);
    try {
      await agentsApi.delete(agent.id, requiresReassignment ? reassignToAgentId : undefined);
      toast.success("Agent deleted");
      onDeleted();
      onOpenChange(false);
      setReassignToAgentId("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete agent";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={Boolean(agent)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-white">
            <AlertTriangle className="size-5 text-rose-300" />
            Delete Agent
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            {agent
              ? `${agent.name} has ${agent.taskCount} task${agent.taskCount === 1 ? "" : "s"}.`
              : "Delete this agent."}
          </DialogDescription>
        </DialogHeader>

        {requiresReassignment && (
          <div className="space-y-2">
            <Label htmlFor="reassign-agent">Move tasks to</Label>
            <select
              id="reassign-agent"
              value={reassignToAgentId}
              onChange={(event) => setReassignToAgentId(event.target.value)}
              className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-100 outline-none focus:border-violetGlow/70 focus:ring-2 focus:ring-violetGlow/30"
            >
              <option value="" className="bg-[#111827]">
                Select agent
              </option>
              {reassignableAgents.map((item) => (
                <option key={item.id} value={item.id} className="bg-[#111827]">
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            className="bg-rose-500 hover:bg-rose-400"
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
