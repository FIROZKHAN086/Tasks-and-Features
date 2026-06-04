export interface Admin {
  id: string;
  name: string;
  email: string;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  mobileCountryCode: string;
  mobileNumber: string;
  isActive: boolean;
  taskCount: number;
  createdAt: string;
}

export interface TaskPreview {
  id?: string;
  firstName: string;
  phone: string;
  notes: string;
  agentId?: string;
  source: "upload" | "manual";
  manualGroupId?: string;
  sourceRowIndex?: number;
  createdAt?: string;
}

export interface Task {
  id: string;
  firstName: string;
  phone: string;
  notes: string;
  agentId: string;
  agentName?: string;
  source: "upload" | "manual";
  manualGroupId?: string;
  sourceRowIndex?: number;
  createdAt: string;
}

export interface AgentDistribution {
  agentId: string;
  agentName: string;
  agentEmail: string;
  count: number;
  tasks: TaskPreview[];
}

export interface DistributionResult {
  batchId: string;
  fileName: string;
  totalRows: number;
  distribution: AgentDistribution[];
}
