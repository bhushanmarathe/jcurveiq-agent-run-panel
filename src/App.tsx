import { useState } from "react";
import { useRunSimulation, type ActiveFixture } from "./hooks/useRunSimulation";
import { AgentRunPanel } from "./components/AgentRunPanel";

function App() {
  const [fixture, setFixture] = useState<ActiveFixture>(null);
  const runState = useRunSimulation(fixture);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <h1 className="text-2xl font-semibold mb-4">
        Agent Run Panel (Dev Harness)
      </h1>

      <div className="flex gap-2 mb-6">
        <button
          className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-sm"
          onClick={() => setFixture("success")}
        >
          Play success run
        </button>
        <button
          className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-700 text-sm"
          onClick={() => setFixture("error")}
        >
          Play error run
        </button>
        <button
          className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-800 text-sm"
          onClick={() => setFixture(null)}
        >
          Stop / clear
        </button>
      </div>

      <AgentRunPanel run={runState} />
    </div>
  );
}

export default App;
