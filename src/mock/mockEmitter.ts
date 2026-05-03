import type { RunEvent } from "../types/events";

export type RunFixtureName = "success" | "error";

export interface RunEmitterOptions {
  fixture: RunEvent[];
  speedMultiplier?: number; // e.g. 1 = real time, 2 = twice as fast
  onEvent: (event: RunEvent) => void;
  onComplete?: () => void;
}

export function playFixture({
  fixture,
  speedMultiplier = 1,
  onEvent,
  onComplete,
}: RunEmitterOptions) {
  if (fixture.length === 0) {
    onComplete?.();
    return () => {};
  }

  // Use event timestamps to derive relative delays
  const baseTime = fixture[0].timestamp;

  const timeouts: number[] = [];

  fixture.forEach((event) => {
    const delta = (event.timestamp - baseTime) / speedMultiplier;
    const timeoutId = window.setTimeout(() => {
      onEvent(event);
    }, delta);
    timeouts.push(timeoutId);
  });

  const lastDelta =
    (fixture[fixture.length - 1].timestamp - baseTime) / speedMultiplier;

  const completeTimeout = window.setTimeout(() => {
    onComplete?.();
  }, lastDelta + 50);
  timeouts.push(completeTimeout);

  // Return a cleanup function
  return () => {
    timeouts.forEach((id) => window.clearTimeout(id));
  };
}
