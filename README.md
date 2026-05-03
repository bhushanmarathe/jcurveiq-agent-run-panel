# Agent Run Panel

> This project was built as a take‑home assessment for the JcurveIQ Frontend Engineer role.  
> The focus is on modelling agentic state clearly and giving analysts a legible, trustworthy view of a live run.

A React + Tailwind UI for watching a multi‑agent research run unfold in real time.

The panel is designed for financial analysts using JcurveIQ. Instead of a spinner, they see tasks being spawned, tools being called, retries and cancellations, and a clear final insight when the run completes. The data comes from local mock fixtures that replay a realistic event stream; there is no backend.

Live demo: [jcurve-agent-run-panel](https://jcurveiq-agent-run-panel-eight.vercel.app/)

---

## Tech stack

- React (functional components + hooks)
- TypeScript
- Vite
- Tailwind CSS
- No backend; local mock fixtures only

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

Then open the URL printed in the terminal (usually `http://localhost:5173`).

You’ll see a simple dev harness:

- **Play success run** — replays the full successful run fixture.
- **Play error run** — replays a partial run that ends in an unrecoverable error.
- **Stop / clear** — resets to the idle state.

---

## Project structure

```txt
src/
  components/
    AgentRunPanel.tsx        # Main UI component (header, final insight, tasks)
    TaskCard.tsx             # Renders a single task (status, outputs, tool calls)
    AgentThoughtsStrip.tsx   # Shows latest agent_thought
  hooks/
    useRunSimulation.ts      # Plays fixtures over time and builds RunState
    useElapsedTime.ts        # Simple hook for live elapsed time while a run is running
  mock/
    fixtures/
      run_success.ts         # Success fixture (full lifecycle)
      run_error.ts           # Error fixture (partial run + run_error)
    mockEmitter.ts           # Time-based fixture player using timestamps
  state/
    runReducer.ts            # Pure reducer: RunEvent -> RunState
  types/
    events.ts                # Event schema from the spec
    runState.ts              # In-memory UI state derived from events
```

Top-level files:

- `README.md` — this file.
- `DECISIONS.md` — explanations for under‑specified requirements.
- `package.json` — standard Vite React + TS setup.

---

## How the mock run works

The assessment provides an event schema and two required fixtures:

- `run_success` — covers the full lifecycle:
  - `run_started`
  - coordinator `agent_thought`
  - sequential task `t_001` (Apple 10‑K fetch)
  - tool calls/results
  - partial outputs (`is_final: false`)
  - three parallel tasks (`t_002`, `t_003`, `t_004`) with the same `parallel_group`
  - `t_004` transitions: running → failed → running → cancelled (`reason: "sufficient_data"`)
  - `t_002` / `t_003` final outputs with `is_final: true` and `quality_score`
  - synthesis task `t_005` with `depends_on: ["t_001", "t_002", "t_003"]`
  - streaming synthesis partial + final output from `t_005`
  - `run_complete` with summary + citations

- `run_error` — ends with `run_error` partway through:
  - some tasks complete
  - one in flight
  - at least one never started

The fixtures are implemented as typed arrays of `RunEvent`:

- `src/mock/fixtures/run_success.ts`
- `src/mock/fixtures/run_error.ts`

`playFixture` in `src/mock/mockEmitter.ts`:

- Reads the timestamps in each event.
- Computes relative delays from the first timestamp.
- Calls `onEvent(event)` at those delays (scaled by a `speedMultiplier`).
- Returns a cleanup function for React effects.

`useRunSimulation`:

- Accepts an active fixture name (`'success' | 'error' | null`).
- Uses `playFixture` to emit events.
- Applies each `RunEvent` to a `RunState` via `applyEvent` from `runReducer.ts`.
- Returns the latest `RunState` to the UI.

---

## UI overview

### AgentRunPanel

`AgentRunPanel` is the main component rendered by `App.tsx`. It takes a single prop:

```ts
type AgentRunPanelProps = { run: RunState };
```

It consists of several areas:

1. **Run header**
   - Original query text.
   - Top‑level run status (`RUNNING`, `COMPLETE`, `FAILED`) with colored pill.
   - **Elapsed time:**
     - While running: a small “Elapsed: Xm YYs” label driven by `useElapsedTime`, using a simple relative timer.
     - After `run_complete`: elapsed is frozen using `duration_ms` from the event so it reflects the actual run duration rather than real‑world clock drift.
   - Finished time when `completed_at` is available.
   - Idle state when no run has started yet.

2. **Final insight**
   - While running with no final output yet: a short explanatory message (“still analysing…”).
   - On success: the synthesised summary (`run_complete.output.summary`) and citations list.
   - On error: the `run_error.message` in a prominent red text block.
   - This section is intentionally separated from the task list so the analyst has a clear “answer” area.

3. **Agent thoughts strip**
   - Shows the latest `agent_thought` as “What the system is thinking”.
   - Indicates whether it came from the coordinator or a specific task.
   - Keeps deeper planner reasoning visible but not overwhelming.

4. **Task list**
   - One `TaskCard` per task.
   - Simple grouping by `parallel_group`:
     - When a new group starts, a small “Running in parallel: <group>” label is rendered.
   - Each `TaskCard` shows:
     - Task label and agent name.
     - Status badge:
       - Running (amber)
       - Complete (green)
       - Failed (red)
       - Cancelled with `reason: "sufficient_data"` as **“Skipped (enough data)”** in blue.
     - Latest output:
       - Content.
       - Whether it is “Intermediate update” vs “Final output”.
       - Quality score (for final outputs when present).
     - Last tool call summary (tool + input + last output summary).
     - Error text when a `task_update` includes `error`.

This structure is designed so an analyst can quickly answer:

- “What did I ask?”
- “Is the run healthy, failed, or still going?”
- “What did we conclude and from which sources?”
- “What work did the system do along the way?”

---

## How to switch fixtures

The dev harness at the top of `App.tsx` provides three buttons:

- **Play success run**: sets `activeFixture = 'success'` and replays `runSuccessFixture`.
- **Play error run**: sets `activeFixture = 'error'` and replays `runErrorFixture`.
- **Stop / clear**: sets `activeFixture = null` and resets `RunState` to idle.

There is no runtime config or environment variable required; switching is done via these buttons.

---

## Known gaps and possible extensions

Given the suggested 5–9 hour time budget, a few things are intentionally left out or simplified:

- No timeline axis or Gantt‑style visualization; tasks are shown in a vertical list with lightweight parallel grouping.
- Partial outputs are not shown as a full per‑task history; only the latest output is visible, though all are tracked in state.
- Dependencies (`depends_on`) are enforced in state and reflected in labels but not drawn as explicit graphs or arrows.
- Agent thoughts are shown only as the most recent entry; there is no expandable “thought history” log.
- No URL routing, no persistent storage, no real WebSocket/EventSource connection.

If this were extended beyond the take‑home, likely next steps would be:

- A compact timeline view for runs with many parallel tasks.
- Per‑task “details” drawer with full partial output and tool‑call history.
- A toggle between “Analyst view” and “Developer view” with more internal details in the latter.
- Real streaming integration with a backend feed instead of local fixtures.

---

## Running tests / formatting

_No tests were added for this take‑home._ In a production setting, the next steps would be:

- Unit tests for `runReducer` to ensure all event types update state correctly.
- Visual tests or Storybook stories for `TaskCard` and `AgentRunPanel`.

---

## AI and collaboration disclosure

This project was implemented by me with the help of AI tooling (Perplexity / Claude-style assistant) for brainstorming, code review, and copy editing of docs.  
All architectural decisions, final code, and UI behavior were reviewed and adjusted by me to match the assessment spec.

---

## Notes for reviewers

**Hardest part to make legible**

The hardest part was making parallel execution and mid‑run cancellations feel intuitive in a vertical list. The compromise here was:

- A lightweight “Running in parallel: …” label above grouped tasks.
- A neutral “Skipped (enough data)” state for cancellations, so analysts see progress rather than failure.

With more time, I’d explore a compact timeline view or swimlanes to show overlapping tasks more explicitly.

**One thing I’d change in the event schema**

Today, task lifecycle state is reconstructed from multiple event types (`task_spawned`, `task_update`, `partial_output`, `tool_call`/`tool_result`). For richer UIs, I’d add:

- A periodic `task_snapshot` event containing the full current state for each task (status, latest output, tool calls).

This would simplify frontend state management, make reconciliation easier after reconnects, and allow late‑joining viewers to pick up a run mid‑stream without replaying the entire log.
