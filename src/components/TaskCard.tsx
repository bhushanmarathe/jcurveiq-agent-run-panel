import type { TaskState } from "../types/runState";

interface TaskCardProps {
  task: TaskState;
}

const statusStyles: Record<
  TaskState["status"],
  { bg: string; text: string; border: string; label: string }
> = {
  running: {
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    border: "border-amber-500/40",
    label: "Running",
  },
  complete: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-300",
    border: "border-emerald-500/40",
    label: "Complete",
  },
  failed: {
    bg: "bg-rose-500/10",
    text: "text-rose-300",
    border: "border-rose-500/40",
    label: "Failed",
  },
  cancelled: {
    // cancelled with sufficient_data should feel neutral / intentional
    bg: "bg-sky-500/10",
    text: "text-sky-300",
    border: "border-sky-500/40",
    label: "Skipped (enough data)",
  },
};

export function TaskCard({ task }: TaskCardProps) {
  const style = statusStyles[task.status];

  const latestOutput = task.outputs[task.outputs.length - 1];
  const hasFinalOutput = task.outputs.some((o) => o.is_final);

  return (
    <div
      className="rounded-lg border border-slate-700 bg-slate-900/80 p-3 space-y-2 flex flex-col"
      style={{
        borderLeftWidth: 3,
        borderLeftColor:
          task.status === "complete"
            ? "#22c55e" // emerald-500
            : task.status === "failed"
              ? "#fb7185" // rose-400/500
              : task.status === "cancelled"
                ? "#38bdf8" // sky-400
                : "#fbbf24", // amber-400 (running)
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] text-slate-400 font-mono mb-0.5">
            {task.agent}
          </p>
          <p className="text-sm font-medium text-slate-100 leading-snug">
            {task.label}
          </p>
          {task.parallel_group && (
            <p className="text-[11px] text-slate-500 mt-1">
              Parallel group:{" "}
              <span className="font-mono">{task.parallel_group}</span>
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${style.bg} ${style.text} ${style.border}`}
          >
            {style.label}
          </span>
          {task.cancel_reason === "sufficient_data" && (
            <p className="text-[10px] text-slate-400 text-right">
              Stopped early once enough evidence was collected.
            </p>
          )}
        </div>
      </div>

      {/* Last output / log */}
      {latestOutput && (
        <div className="rounded-md bg-slate-800/90 px-2 py-1.5 mt-1">
          <p className="text-[11px] text-slate-200">{latestOutput.content}</p>
          <div className="flex justify-between items-center mt-1">
            <p className="text-[10px] text-slate-500">
              {latestOutput.is_final ? "Final output" : "Intermediate update"}
            </p>
            {latestOutput.is_final && latestOutput.quality_score != null && (
              <p className="text-[10px] text-slate-500">
                Quality score: {(latestOutput.quality_score * 100).toFixed(0)}%
              </p>
            )}
          </div>
        </div>
      )}

      {/* Simple tool call log (latest only for now) */}
      {task.tool_calls.length > 0 && (
        <div className="border-t border-slate-800 pt-1.5">
          <p className="text-[10px] text-slate-500 mb-0.5 uppercase tracking-wide">
            Last tool
          </p>
          {(() => {
            const last = task.tool_calls[task.tool_calls.length - 1];
            return (
              <p className="text-[11px] text-slate-400">
                {last.tool}: {last.input_summary}
                {last.output_summary ? ` → ${last.output_summary}` : " …"}
              </p>
            );
          })()}
        </div>
      )}

      {/* Error, if any (including failed-then-running history) */}
      {task.last_error && (
        <p className="text-[11px] text-rose-300 mt-1">{task.last_error}</p>
      )}

      {hasFinalOutput && task.status === "running" && (
        <p className="text-[10px] text-slate-500 mt-1">
          Using this result as input to later synthesis.
        </p>
      )}
    </div>
  );
}
