import type { Admin, Agent, DistributionResult, Task } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api";

interface ApiErrorBody {
  message?: string;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const parseErrorBody = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as ApiErrorBody;
    return body.message ?? "Request failed";
  } catch {
    return "Request failed";
  }
};

export const apiFetch = async <TResponse>(
  path: string,
  init: RequestInit = {}
): Promise<TResponse> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init.headers
    }
  });

  if (!response.ok) {
    throw new ApiError(response.status, await parseErrorBody(response));
  }

  return (await response.json()) as TResponse;
};

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ admin: Admin }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }),
  logout: () => apiFetch<{ message: string }>("/auth/logout", { method: "POST" }),
  me: () => apiFetch<{ admin: Admin }>("/auth/me")
};

export const agentsApi = {
  list: () => apiFetch<{ agents: Agent[] }>("/agents"),
  create: (payload: {
    name: string;
    email: string;
    mobileCountryCode: string;
    mobileNumber: string;
    password: string;
  }) =>
    apiFetch<{ agent: Agent }>("/agents", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  delete: (agentId: string, reassignToAgentId?: string) =>
    apiFetch<{ message: string; reassignedTasks: number }>(`/agents/${agentId}`, {
      method: "DELETE",
      body: JSON.stringify({ reassignToAgentId })
    })
};

export const tasksApi = {
  list: () => apiFetch<{ tasks: Task[] }>("/tasks"),
  create: (payload: {
    firstName: string;
    phone: string;
    notes: string;
    targetMode: "single" | "all";
    agentId?: string;
  }) =>
    apiFetch<{ tasks: Task[] }>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  assign: (taskId: string, agentId: string) =>
    apiFetch<{ task: Task }>(`/tasks/${taskId}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ agentId })
    }),
  delete: (taskId: string) =>
    apiFetch<{ message: string }>(`/tasks/${taskId}`, {
      method: "DELETE"
    })
};

export const uploadApi = {
  distribute: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return apiFetch<DistributionResult>("/uploads/distribute", {
      method: "POST",
      body: formData
    });
  },
  latest: () => apiFetch<{ distribution: DistributionResult | null }>("/distributions/latest")
};
