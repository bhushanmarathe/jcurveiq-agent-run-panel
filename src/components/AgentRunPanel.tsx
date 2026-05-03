import type { JSX } from "react";
import type { RunState } from "../types/runState";
import { TaskCard } from "./TaskCard";
import { AgentThoughtsStrip } from "./AgentThoughtsStrip";
import { useElapsedTime } from "../hooks/useElapsedTime";

interface AgentRunPanelProps {
  run: RunState;
}

export function AgentRunPanel({ run }: AgentRunPanelProps) {
  const header = run.header;

  // Empty / idle state (no run_started yet)
  if (!header) {
    return (
      <div className="border border-slate-700 rounded-lg p-6 text-slate-300 bg-slate-900/70">
        <h2 className="text-lg font-semibold mb-2">No active run</h2>
        <p className="text-sm">
          Trigger a mock run to watch how the research agents fetch filings,
          handle retries, and synthesise an answer in real time.
        </p>
      </div>
    );
  }

  const isRunning = header.status === "running";
  const isFailed = header.status === "failed";

  // Live elapsed only while running (relative timer)
  const liveElapsed = useElapsedTime(isRunning);

  // If you added duration_ms in RunHeaderState via runReducer, prefer that when complete
  let elapsedLabel: string | null = null;
  if (header.status === "complete" && header.duration_ms != null) {
    const seconds = Math.floor(header.duration_ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    elapsedLabel = `${mins}m ${secs.toString().padStart(2, "0")}s`;
  } else if (isRunning) {
    elapsedLabel = liveElapsed;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr,3fr] gap-6">
      {/* Left: run header + final output + agent thoughts */}
      <div className="space-y-4">
        {/* Run header */}
        <div className="border border-slate-700 rounded-lg p-4 bg-slate-900/70">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400 mb-1">
                Research query
              </p>
              <p className="text-sm text-slate-100">{header.query}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                  header.status === "running"
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
                    : header.status === "complete"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                      : "bg-rose-500/15 text-rose-300 border-rose-500/40"
                }`}
              >
                {header.status.toUpperCase()}
              </span>

              {elapsedLabel && (
                <p className="text-[11px] text-slate-400">
                  Elapsed: {elapsedLabel}
                </p>
              )}

              {header.completed_at && (
                <p className="text-[11px] text-slate-500">
                  Finished at{" "}
                  {new Date(header.completed_at).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Final output / error / in-progress message */}
        <div className="border border-slate-700 rounded-lg p-4 bg-slate-900/70 min-h-[160px]">
          <p className="text-xs uppercase tracking-wide text-slate-400 mb-2">
            Final insight
          </p>

          {isRunning && !run.final_output && !run.error_message && (
            <p className="text-sm text-slate-300">
              The system is still analysing filings and synthesising the answer…
              You can watch individual tasks updating on the right.
            </p>
          )}

          {run.final_output && (
            <>
              <p className="text-sm text-slate-100 mb-3">
                {run.final_output.summary}
              </p>
              <p className="text-[11px] text-slate-400 mb-1">Sources used:</p>
              <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-1">
                {run.final_output.citations.map((c) => (
                  <li key={c.ref_id}>
                    {c.title} — {c.source}, p.{c.page}
                  </li>
                ))}
              </ul>
            </>
          )}

          {isFailed && run.error_message && (
            <p className="text-sm text-rose-300">{run.error_message}</p>
          )}
        </div>

        {/* Latest agent thought (planner scratchpad) */}
        <AgentThoughtsStrip run={run} />
      </div>

      {/* Right: task list with simple parallel group headers */}
      <div className="border border-slate-700 rounded-lg p-4 bg-slate-900/70">
        <p className="text-xs uppercase tracking-wide text-slate-400 mb-3">
          Tasks
        </p>

        {Object.keys(run.tasks).length === 0 ? (
          <p className="text-sm text-slate-300">
            Waiting for tasks to be spawned by the coordinator…
          </p>
        ) : (
          <div className="space-y-3">
            {Object.values(run.tasks)
              .sort((a, b) => {
                if (a.parallel_group === b.parallel_group) {
                  return a.id.localeCompare(b.id);
                }
                return (a.parallel_group ?? "").localeCompare(
                  b.parallel_group ?? "",
                );
              })
              .reduce<JSX.Element[]>((acc, task, index, arr) => {
                const prev = index > 0 ? arr[index - 1] : null;
                const showGroupHeader =
                  task.parallel_group &&
                  (!prev || prev.parallel_group !== task.parallel_group);

                if (showGroupHeader) {
                  acc.push(
                    <p
                      key={`group-${task.parallel_group}`}
                      className="text-[11px] text-slate-400 mt-2"
                    >
                      Running in parallel: {task.parallel_group}
                    </p>,
                  );
                }

                acc.push(<TaskCard key={task.id} task={task} />);
                return acc;
              }, [])}
          </div>
        )}
      </div>
    </div>
  );
}
