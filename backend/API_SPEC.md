# Arrangement Agent API Specification

## Base URL
```
http://localhost:8000
```

## Authentication
Currently no authentication required. To be added in future versions.

---

## Endpoints

### Health Check

#### `GET /health`
Check if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": 1715923200000
}
```

---

### Chat

#### `POST /api/chat`
Send a message to the AI agent.

**Request Body:**
```typescript
interface ChatRequest {
  session_id: string;      // Unique session identifier
  message: string;         // User message content
  context?: {
    // Optional additional context
    conversation_id?: string;
    source?: "private" | "group" | "self";
  };
}
```

**Response:**
```typescript
interface ChatResponse {
  session_id: string;
  message: string;         // AI response
  timestamp: number;       // Unix timestamp in milliseconds
  state_snapshot?: AgentState;
}
```

---

### Session State

#### `GET /api/session/{session_id}/state`
Get the current state of a session.

**Response:**
```typescript
interface StateSnapshotResponse {
  session_id: string;
  messages: AgentMessage[];
  tasks: Task[];
  arrangements: ArrangementItem[];
  memory_summary: string | null;
  last_updated: number;
}
```

#### `GET /api/session/{session_id}/messages`
Get recent messages from a session.

**Query Parameters:**
- `limit` (optional): Number of messages to return (default: 50)

**Response:**
```typescript
interface MessagesResponse {
  messages: AgentMessage[];
}
```

---

### Arrangements

#### `POST /api/arrangements`
Create a new arrangement.

**Request Body:**
```typescript
interface ArrangementCreateRequest {
  session_id: string;
  title: string;
  content?: string;
  date_time?: number;      // Unix timestamp in milliseconds
  location?: string;
  priority?: "low" | "medium" | "high";
  participants?: Array<{ id: string; name: string }>;
}
```

**Response:**
```typescript
interface ArrangementResponse {
  arrangement: ArrangementItem;
}
```

#### `PUT /api/arrangements/{uid}`
Update an existing arrangement.

**Request Body:**
```typescript
interface ArrangementUpdateRequest {
  session_id: string;
  uid: string;
  title?: string;
  content?: string;
  date_time?: number;
  location?: string;
  priority?: "low" | "medium" | "high";
  status?: "pending" | "completed";
}
```

**Response:**
```typescript
interface ArrangementResponse {
  arrangement: ArrangementItem;
}
```

#### `POST /api/arrangements/merge`
Merge multiple arrangements into one.

**Request Body:**
```typescript
interface ArrangementMergeRequest {
  session_id: string;
  target_uid: string;      // UID of the arrangement to keep
  source_uids: string[];   // UIDs of arrangements to merge from
}
```

#### `GET /api/session/{session_id}/arrangements`
Get arrangements for a session.

**Query Parameters:**
- `status` (optional): Filter by status ("pending" | "completed")
- `priority` (optional): Filter by priority ("low" | "medium" | "high")

**Response:**
```typescript
interface ArrangementsResponse {
  arrangements: ArrangementItem[];
}
```

---

### Tasks

#### `POST /api/tasks`
Create a new task.

**Request Body:**
```typescript
interface TaskCreateRequest {
  session_id: string;
  description: string;
  parent_task_id?: string;  // For subtasks
}
```

**Response:**
```typescript
interface TaskResponse {
  task: Task;
}
```

#### `PUT /api/tasks/{task_id}`
Update a task's status.

**Request Body:**
```typescript
interface TaskUpdateRequest {
  session_id: string;
  task_id: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  result?: Record<string, any>;
}
```

---

### Tools

#### `GET /api/tools`
List all available tools.

**Response:**
```typescript
interface ToolsResponse {
  tools: ToolDefinition[];
}
```

#### `POST /api/tools/call`
Call a specific tool.

**Request Body:**
```typescript
interface ToolCallRequest {
  session_id: string;
  tool_name: string;
  action: string;
  params: Record<string, any>;
}
```

**Response:**
```typescript
interface ToolResult {
  tool_call_id: string;
  success: boolean;
  result?: any;
  error?: string;
}
```

---

## Data Models

### AgentMessage
```typescript
interface AgentMessage {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  timestamp: number;
  metadata?: Record<string, any>;
}
```

### ArrangementItem
```typescript
interface ArrangementItem {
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
```

### Task
```typescript
interface Task {
  id: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  created_at: number;
  updated_at: number;
  completed_at?: number;
  result?: Record<string, any>;
  parent_task_id?: string;
  subtask_ids: string[];
}
```

---

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200`: Success
- `400`: Bad Request
- `404`: Not Found
- `500`: Internal Server Error

Error responses follow this format:
```typescript
interface ErrorResponse {
  detail: string;
}
```

---

## Frontend Integration

### Environment Variables
```typescript
// In your frontend .env file
VITE_API_BASE_URL=http://localhost:8000
```

### Example Usage
```typescript
// api/client.ts
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function sendMessage(sessionId: string, message: string) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, message }),
  });
  return response.json();
}

export async function getArrangements(sessionId: string) {
  const response = await fetch(`${API_BASE}/api/session/${sessionId}/arrangements`);
  return response.json();
}

export async function createArrangement(data: ArrangementCreateRequest) {
  const response = await fetch(`${API_BASE}/api/arrangements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}
```
