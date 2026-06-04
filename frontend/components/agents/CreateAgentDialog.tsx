"use client";

import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Plus, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { agentsApi } from "@/lib/api";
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

interface CreateAgentDialogProps {
  onCreated: (agent: Agent) => void;
}

const countryCodes = ["+91", "+1", "+44", "+971", "+61"];

export const CreateAgentDialog = ({ onCreated }: CreateAgentDialogProps) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobileCountryCode: "+91",
    mobileNumber: "",
    password: ""
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.password.length < 8) {
      toast.error("Agent password must be at least 8 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await agentsApi.create(form);
      onCreated(response.agent);
      toast.success("Agent created");
      setOpen(false);
      setForm({
        name: "",
        email: "",
        mobileCountryCode: "+91",
        mobileNumber: "",
        password: ""
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create agent";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" />
          Create Agent
        </Button>
      </DialogTrigger>
      <DialogContent>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-white">
              <UserPlus className="size-5 text-emeraldGlow" />
              New Agent
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-400">
              Create one of the five operators who will receive distributed tasks.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="agent-name">Name</Label>
              <Input
                id="agent-name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Aarav Patel"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agent-email">Email</Label>
              <Input
                id="agent-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="agent@example.com"
                required
              />
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <div className="space-y-2">
                <Label htmlFor="country-code">Code</Label>
                <select
                  id="country-code"
                  value={form.mobileCountryCode}
                  onChange={(event) => updateField("mobileCountryCode", event.target.value)}
                  className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-100 outline-none focus:border-violetGlow/70 focus:ring-2 focus:ring-violetGlow/30"
                >
                  {countryCodes.map((code) => (
                    <option key={code} value={code} className="bg-[#111827]">
                      {code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input
                  id="mobile"
                  value={form.mobileNumber}
                  onChange={(event) => updateField("mobileNumber", event.target.value)}
                  placeholder="9876543210"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="agent-password">Password</Label>
              <Input
                id="agent-password"
                type="password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                placeholder="Minimum 8 characters"
                required
              />
            </div>
            <Button className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Save Agent"}
            </Button>
          </form>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};
