import { useEffect, useState } from "react";
import type { RunEvent } from "../types/events";
import { playFixture } from "../mock/mockEmitter";
import { runSuccessFixture } from "../mock/fixtures/run_success";
import { runErrorFixture } from "../mock/fixtures/run_error";
import type { RunState } from "../types/runState";
import { applyEvent, initialRunState } from "../state/runReducer";

export type ActiveFixture = "success" | "error" | null;

export function useRunSimulation(activeFixture: ActiveFixture) {
  const [runState, setRunState] = useState<RunState>(initialRunState);

  useEffect(() => {
    if (!activeFixture) {
      // idle / cleared
      setRunState(initialRunState);
      return;
    }

    const fixture: RunEvent[] =
      activeFixture === "success" ? runSuccessFixture : runErrorFixture;

    // reset state at start of each run
    setRunState(initialRunState);

    const cleanup = playFixture({
      fixture,
      speedMultiplier: 2,
      onEvent: (event) => {
        setRunState((prev) => applyEvent(prev, event));
      },
    });

    return cleanup;
  }, [activeFixture]);

  return runState;
}
