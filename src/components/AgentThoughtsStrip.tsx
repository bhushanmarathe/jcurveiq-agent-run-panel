// src/components/AgentThoughtsStrip.tsx
import type { RunState } from "../types/runState";

interface AgentThoughtsStripProps {
  run: RunState;
}

export function AgentThoughtsStrip({ run }: AgentThoughtsStripProps) {
  if (!run.agent_thoughts.length) return null;

  const latest = run.agent_thoughts[run.agent_thoughts.length - 1];

  return (
    <div className="mt-3 rounded-md bg-slate-800/60 border border-slate-700/80 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-slate-400 mb-1">
        What the system is thinking
      </p>
      <p className="text-[11px] text-slate-200">{latest.thought}</p>
      {latest.task_id && (
        <p className="text-[10px] text-slate-500 mt-1">
          From:{" "}
          {latest.task_id === "coordinator" ? "Coordinator" : latest.task_id}
        </p>
      )}
    </div>
  );
}
