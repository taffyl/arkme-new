const API_BASE = (import.meta as unknown as { env: Record<string, string> }).env.VITE_API_BASE_URL || "http://localhost:8000";

export interface AgentMessage {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface ArrangementItem {
  uid: string;
  title: string;
  content: string;
  date_time: number | null;
  location: string;
  participants: Array<{ id: string; name: string }>;
  priority: "low" | "medium" | "high";
  status: "pending" | "completed";
  created_at: number;
  updated_at: number;
  completed_at?: number;
  related_conversation_contexts: string[];
  merged_from: string[];
}

export interface Task {
  id: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  created_at: number;
  updated_at: number;
  completed_at?: number;
  result?: Record<string, unknown>;
  parent_task_id?: string;
  subtask_ids: string[];
}

export interface AgentState {
  session_id: string;
  messages: AgentMessage[];
  tasks: Task[];
  arrangements: ArrangementItem[];
  memory_summary: string | null;
  last_updated: number;
}

export interface ChatRequest {
  session_id: string;
  message: string;
  context?: {
    conversation_id?: string;
    source?: "private" | "group" | "self";
  };
}

export interface ChatResponse {
  session_id: string;
  message: string;
  timestamp: number;
  state_snapshot?: AgentState;
}

export interface ArrangementCreateRequest {
  session_id: string;
  title: string;
  content?: string;
  date_time?: number;
  location?: string;
  priority?: "low" | "medium" | "high";
  participants?: Array<{ id: string; name: string }>;
}

export interface ArrangementUpdateRequest {
  session_id: string;
  uid: string;
  title?: string;
  content?: string;
  date_time?: number;
  location?: string;
  priority?: "low" | "medium" | "high";
  status?: "pending" | "completed";
}

export interface ArrangementMergeRequest {
  session_id: string;
  target_uid: string;
  source_uids: string[];
}

export interface ArrangementAnalysisRequest {
  session_id: string;
  message: string;
  source_type: "self" | "test";
}

export interface AgentArrangementData {
  name: string;
  time: string;
  address: string;
  person: string;
  discription: string;
  priority: number;
}

export interface MessageAnalysisRequest {
  message: string;
  source_type: "self" | "test";
}

export interface MessageAnalysisResponse {
  is_arrangement: boolean;
  arrangement_data?: AgentArrangementData;
  success: boolean;
  error?: string;
  timestamp: number;
}

export interface ArrangementAnalysisResponse {
  session_id: string;
  is_arrangement: boolean;
  arrangement_created: boolean;
  arrangement_data?: {
    title: string;
    content: string;
    time?: string;
    priority: string;
  };
  tool_result?: string;
  error?: string;
  timestamp: number;
}

export interface TaskCreateRequest {
  session_id: string;
  description: string;
  parent_task_id?: string;
}

export interface TaskUpdateRequest {
  session_id: string;
  task_id: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  result?: Record<string, unknown>;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface ToolCallRequest {
  session_id: string;
  tool_name: string;
  action: string;
  params: Record<string, unknown>;
}

export interface ToolResult {
  tool_call_id: string;
  success: boolean;
  result?: unknown;
  error?: string;
}

export interface StateSnapshotResponse {
  session_id: string;
  messages: AgentMessage[];
  tasks: Task[];
  arrangements: ArrangementItem[];
  memory_summary: string | null;
  last_updated: number;
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(error.detail || `API error: ${response.status}`);
  }

  return response.json();
}

export const agentApi = {
  chat(request: ChatRequest): Promise<ChatResponse> {
    return fetchApi<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  analyzeArrangement(request: ArrangementAnalysisRequest): Promise<ArrangementAnalysisResponse> {
    return fetchApi<ArrangementAnalysisResponse>("/api/analyze-arrangement", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  analyzeMessage(request: MessageAnalysisRequest): Promise<MessageAnalysisResponse> {
    return fetchApi<MessageAnalysisResponse>("/api/analyze-message", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  getSessionState(sessionId: string): Promise<StateSnapshotResponse> {
    return fetchApi<StateSnapshotResponse>(`/api/session/${sessionId}/state`);
  },

  getMessages(sessionId: string, limit?: number): Promise<{ messages: AgentMessage[] }> {
    const params = limit ? `?limit=${limit}` : "";
    return fetchApi<{ messages: AgentMessage[] }>(`/api/session/${sessionId}/messages${params}`);
  },

  createArrangement(request: ArrangementCreateRequest): Promise<{ arrangement: ArrangementItem }> {
    return fetchApi<{ arrangement: ArrangementItem }>("/api/arrangements", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  updateArrangement(request: ArrangementUpdateRequest): Promise<{ arrangement: ArrangementItem }> {
    return fetchApi<{ arrangement: ArrangementItem }>(
      `/api/arrangements/${request.uid}`,
      {
        method: "PUT",
        body: JSON.stringify(request),
      }
    );
  },

  mergeArrangements(request: ArrangementMergeRequest): Promise<{ arrangement: ArrangementItem }> {
    return fetchApi<{ arrangement: ArrangementItem }>("/api/arrangements/merge", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  getArrangements(
    sessionId: string,
    filters?: { status?: "pending" | "completed"; priority?: "low" | "medium" | "high" }
  ): Promise<{ arrangements: ArrangementItem[] }> {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.priority) params.set("priority", filters.priority);
    const query = params.toString() ? `?${params.toString()}` : "";
    return fetchApi<{ arrangements: ArrangementItem[] }>(
      `/api/session/${sessionId}/arrangements${query}`
    );
  },

  createTask(request: TaskCreateRequest): Promise<{ task: Task }> {
    return fetchApi<{ task: Task }>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  updateTask(request: TaskUpdateRequest): Promise<{ task: Task }> {
    return fetchApi<{ task: Task }>(`/api/tasks/${request.task_id}`, {
      method: "PUT",
      body: JSON.stringify(request),
    });
  },

  listTools(): Promise<{ tools: ToolDefinition[] }> {
    return fetchApi<{ tools: ToolDefinition[] }>("/api/tools");
  },

  callTool(request: ToolCallRequest): Promise<ToolResult> {
    return fetchApi<ToolResult>("/api/tools/call", {
      method: "POST",
      body: JSON.stringify(request),
    });
  },

  healthCheck(): Promise<{ status: string; timestamp: number }> {
    return fetchApi<{ status: string; timestamp: number }>("/health");
  },
};

export default agentApi;
