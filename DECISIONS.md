# Design decisions

## 1. Agent thoughts

- **Decision:** Show only the latest `agent_thought` in a small strip under the final insight, labelled “What the system is thinking”.
- **Why:** The primary user is an analyst who mainly cares about the final answer but may occasionally want to sanity‑check the planner’s current step. A rolling log of thoughts would be noisy and feel like internals leaking.
- **What would change my mind:** If analysts reported wanting to debug odd answers or trace unexpected branches, I’d add an expandable “Thought history” panel or a developer mode that shows the full thought stream.

## 2. Parallel task layout

- **Decision:** Keep a vertical list but group parallel tasks by `parallel_group`, inserting a small “Running in parallel: <group>` label before the clustered tasks.
- **Why:** This keeps the layout simple and scannable while still signaling “these cards represent simultaneous work,” which addresses parallel legibility without introducing a graph layout.
- **What would change my mind:** If real runs had many more parallel tasks, I’d experiment with a columnar grid per group or timeline view to avoid vertical sprawl.
- **Implementation link:** Parallel tasks share a `parallel_group` and are rendered with a group header in the task list (e.g. "Running in parallel: peers_group_1").

## 3. Partial outputs (`is_final: false`)

- **Decision:** For each task, show the most recent output (whether partial or final) in the card, with a small label “Intermediate update” vs “Final output”. Keep all outputs in memory but do not show the full stream by default.
- **Why:** Analysts get a sense of progress without being overwhelmed by every intermediate token. Showing only the latest content keeps each card compact.
- **What would change my mind:** If users needed to audit intermediate reasoning, I’d add a “View history” toggle per task that expands to a chronological log of all partial outputs.

## 4. `cancelled` with `reason: "sufficient_data"`

- **Decision:** Treat this as a neutral/positive state called “Skipped (enough data)” with a calm blue badge and helper text (“Stopped early once enough evidence was collected.”).
- **Why:** The spec says this is not a failure; visually differentiating it from red “Failed” prevents unnecessary alarm while still explaining why the task stopped.
- **What would change my mind:** If user research showed confusion about whether cancelled tasks were truly safe to ignore, I’d add a short tooltip or link to the synthesis task clarifying how its inputs were sufficient.

## 5. Task dependency display (`depends_on`)

- **Decision:** Respect dependencies in the internal state (synthesis task `t_005` depends on `t_001`, `t_002`, `t_003`) but do not explicitly draw dependency lines. Instead, the synthesis task’s label and description imply that it aggregates earlier tasks.
- **Why:** Analysts mainly care that the synthesis only starts after its inputs are ready; the fixture itself guarantees this ordering. Rendering explicit graphs would increase visual complexity without clear benefit at this stage.
- **What would change my mind:** If real runs involved more branching or users needed to trace “why did this result change when that sub-task changed?”, I’d add a compact dependency list inside the synthesis card or a hover state that highlights upstream tasks.
