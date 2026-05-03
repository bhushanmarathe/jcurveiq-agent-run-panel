import type { RunEvent } from "../../types/events";

export const runErrorFixture: RunEvent[] = [
  {
    type: "run_started",
    run_id: "r_002",
    query: "Analyse Tesla R&D intensity vs EV peers (2019–2023)",
    timestamp: 1700001000000,
  },
  {
    type: "agent_thought",
    task_id: "coordinator",
    thought:
      "Breaking into: (1) Tesla filings, (2) EV peer set, (3) parallel peer fetches, (4) synthesis.",
    timestamp: 1700001000500,
  },
  {
    type: "task_spawned",
    task_id: "t_101",
    label: "Fetch Tesla 10-K filings (2019–2023)",
    agent: "filing_fetcher",
    spawned_by: "coordinator",
    parallel_group: null,
    depends_on: [],
    timestamp: 1700001001000,
  },
  {
    type: "tool_call",
    task_id: "t_101",
    tool: "sec_edgar_search",
    input_summary: "ticker=TSLA, form=10-K, years=2019–2023",
    timestamp: 1700001001500,
  },
  {
    type: "tool_result",
    task_id: "t_101",
    tool: "sec_edgar_search",
    output_summary: "5 filings found. Extracting R&D line items…",
    timestamp: 1700001002500,
  },
  {
    type: "partial_output",
    task_id: "t_101",
    content: "Tesla R&D spend series extracted.",
    is_final: true,
    quality_score: 0.9,
    timestamp: 1700001003500,
  },
  {
    type: "task_spawned",
    task_id: "t_102",
    label: "Identify global EV peers",
    agent: "peer_identifier",
    spawned_by: "coordinator",
    parallel_group: null,
    depends_on: [],
    timestamp: 1700001004000,
  },
  {
    type: "partial_output",
    task_id: "t_102",
    content: "Initial peer set: NIO, Rivian, BYD, Lucid…",
    is_final: false,
    quality_score: null,
    timestamp: 1700001005000,
  },
  {
    type: "task_spawned",
    task_id: "t_103",
    label: "Fetch peer 10-Ks",
    agent: "filing_fetcher",
    spawned_by: "t_102",
    parallel_group: "error_peers_group",
    depends_on: ["t_102"],
    timestamp: 1700001005500,
  },
  {
    type: "task_update",
    task_id: "t_103",
    status: "running",
    error: null,
    reason: null,
    message: "Starting multi-peer filings fetch.",
    timestamp: 1700001006000,
  },
  // Run fails while t_103 is in flight, and some tasks are complete
  {
    type: "run_error",
    run_id: "r_002",
    message:
      "Coordinator encountered an unrecoverable error. Partial results may be available.",
    timestamp: 1700001008000,
  },
];
