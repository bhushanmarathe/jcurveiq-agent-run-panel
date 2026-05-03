import type { RunEvent } from "../types/events";
import type { RunState, TaskState } from "../types/runState";

export const initialRunState: RunState = {
  header: null,
  tasks: {},
  agent_thoughts: [],
};

export function applyEvent(state: RunState, event: RunEvent): RunState {
  switch (event.type) {
    case "run_started": {
      return {
        header: {
          run_id: event.run_id,
          query: event.query,
          status: "running",
          started_at: event.timestamp,
        },
        tasks: {},
        agent_thoughts: [],
        final_output: undefined,
        error_message: undefined,
      };
    }

    case "agent_thought": {
      return {
        ...state,
        agent_thoughts: [
          ...state.agent_thoughts,
          {
            task_id: event.task_id,
            thought: event.thought,
            timestamp: event.timestamp,
          },
        ],
      };
    }

    case "task_spawned": {
      const task: TaskState = {
        id: event.task_id,
        label: event.label,
        agent: event.agent,
        status: "running",
        parallel_group: event.parallel_group,
        depends_on: event.depends_on,
        tool_calls: [],
        outputs: [],
      };
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: task,
        },
      };
    }

    case "tool_call": {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            tool_calls: [
              ...task.tool_calls,
              {
                tool: event.tool,
                input_summary: event.input_summary,
                timestamp: event.timestamp,
              },
            ],
          },
        },
      };
    }

    case "tool_result": {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      // attach result to last tool_call for that task
      const calls = [...task.tool_calls];
      if (calls.length > 0) {
        calls[calls.length - 1] = {
          ...calls[calls.length - 1],
          output_summary: event.output_summary,
        };
      }
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            tool_calls: calls,
          },
        },
      };
    }

    case "partial_output": {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            outputs: [
              ...task.outputs,
              {
                content: event.content,
                is_final: event.is_final,
                quality_score: event.quality_score,
                timestamp: event.timestamp,
              },
            ],
          },
        },
      };
    }

    case "task_update": {
      const task = state.tasks[event.task_id];
      if (!task) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [event.task_id]: {
            ...task,
            status: event.status,
            last_error: event.error,
            cancel_reason: event.reason ?? task.cancel_reason,
            cancel_message: event.message ?? task.cancel_message,
          },
        },
      };
    }

    case "run_complete": {
      if (!state.header) return state;
      return {
        ...state,
        header: {
          ...state.header,
          status: "complete",
          completed_at: event.timestamp,
          duration_ms: event.duration_ms,
        },
        final_output: event.output,
      };
    }

    case "run_error": {
      if (!state.header) return state;
      return {
        ...state,
        header: {
          ...state.header,
          status: "failed",
          completed_at: event.timestamp,
        },
        error_message: event.message,
      };
    }

    default:
      return state;
  }
}
