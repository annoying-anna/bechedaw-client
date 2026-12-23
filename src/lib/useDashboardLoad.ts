import { useEffect } from "react";

// Skip obsolete initial requests when a view remounts or filters change rapidly.
export function useDashboardLoad(load: () => Promise<void>) {
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 50);
    return () => window.clearTimeout(timer);
  }, [load]);
}
