import { useEffect, useState } from "react";

export function useElapsedTime(isRunning: boolean) {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    if (!isRunning) {
      setMs(0);
      return;
    }

    const started = Date.now();

    const id = window.setInterval(() => {
      setMs(Date.now() - started);
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning]);

  const seconds = Math.floor(ms / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}
