import type { TaskStatus, RunStatus } from "./events";

export interface ToolCall {
  tool: string;
  input_summary: string;
  output_summary?: string;
  timestamp: number;
}

export interface TaskOutput {
  content: string;
  is_final: boolean;
  quality_score: number | null;
  timestamp: number;
}

export interface TaskState {
  id: string;
  label: string;
  agent: string;
  status: TaskStatus;
  parallel_group: string | null;
  depends_on: string[];
  tool_calls: ToolCall[];
  outputs: TaskOutput[];
  last_error?: string | null;
  cancel_reason?: string | null;
  cancel_message?: string | null;
}

export interface RunHeaderState {
  run_id: string;
  query: string;
  status: RunStatus;
  started_at: number;
  completed_at?: number;
  duration_ms?: number; // add this
}

export interface RunState {
  header: RunHeaderState | null;
  tasks: Record<string, TaskState>;
  agent_thoughts: {
    task_id: string | null;
    thought: string;
    timestamp: number;
  }[];
  final_output?: {
    summary: string;
    citations: {
      ref_id: string;
      title: string;
      source: string;
      page: number;
    }[];
  };
  error_message?: string;
}
