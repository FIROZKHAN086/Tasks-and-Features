"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { tasksApi } from "@/lib/api";
import type { Agent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SendTaskDialogProps {
  agents: Agent[];
  onSent: () => void;
}

export const SendTaskDialog = ({ agents, onSent }: SendTaskDialogProps) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [targetMode, setTargetMode] = useState<"single" | "all">("single");
  const [form, setForm] = useState({
    firstName: "",
    phone: "",
    notes: "",
    agentId: ""
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const resetForm = () => {
    setForm({
      firstName: "",
      phone: "",
      notes: "",
      agentId: ""
    });
    setTargetMode("single");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (targetMode === "single" && !form.agentId) {
      toast.error("Select an agent for this task");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedAgent = agents.find((agent) => agent.id === form.agentId);
      const payload =
        targetMode === "single"
          ? {
              firstName: form.firstName,
              phone: form.phone,
              notes: form.notes,
              targetMode,
              agentId: form.agentId
            }
          : {
              firstName: form.firstName,
              phone: form.phone,
              notes: form.notes,
              targetMode
            };

      await tasksApi.create(payload);
      toast.success(
        targetMode === "single"
          ? `Task sent to ${selectedAgent?.name ?? "agent"}`
          : "Task sent to all agents"
      );
      onSent();
      resetForm();
      setOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to send task";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Send className="size-4" />
          Send Task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-white">
            <Send className="size-5 text-emeraldGlow" />
            Send Task
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            Create a task for one particular agent or send the same task to all active agents.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setTargetMode("single")}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                targetMode === "single"
                  ? "bg-violetGlow text-white shadow-neon"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Particular Agent
            </button>
            <button
              type="button"
              onClick={() => setTargetMode("all")}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                targetMode === "all"
                  ? "bg-violetGlow text-white shadow-neon"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All Agents
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="manual-first-name">First Name</Label>
            <Input
              id="manual-first-name"
              value={form.firstName}
              onChange={(event) => updateField("firstName", event.target.value)}
              placeholder="Lead name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manual-phone">Phone</Label>
            <Input
              id="manual-phone"
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="9876543210"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manual-notes">Notes</Label>
            <textarea
              id="manual-notes"
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              placeholder="Follow-up details"
              rows={4}
              className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violetGlow/70 focus:ring-2 focus:ring-violetGlow/30"
            />
          </div>

          {targetMode === "single" && (
            <div className="space-y-2">
              <Label htmlFor="manual-agent">Agent</Label>
              <select
                id="manual-agent"
                value={form.agentId}
                onChange={(event) => updateField("agentId", event.target.value)}
                className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-100 outline-none focus:border-violetGlow/70 focus:ring-2 focus:ring-violetGlow/30"
              >
                <option value="" className="bg-[#111827]">
                  Select agent
                </option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id} className="bg-[#111827]">
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Button className="w-full" disabled={isSubmitting || agents.length === 0}>
            {isSubmitting ? "Sending..." : "Send Task"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
