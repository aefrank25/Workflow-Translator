const STORAGE_KEY = "workflowUsageCount";
const FREE_LIMIT = 1000;

function readCount(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return 0;
    const parsed = parseInt(raw, 10);
    return isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
}

function writeCount(count: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(count));
  } catch {
  }
}

import { useState, useCallback } from "react";

export function useUsageLimit() {
  const [usageCount, setUsageCount] = useState<number>(() => readCount());

  const incrementUsage = useCallback(() => {
    const next = readCount() + 1;
    writeCount(next);
    setUsageCount(next);
  }, []);

  const hasReachedLimit = usageCount >= FREE_LIMIT;

  return { usageCount, hasReachedLimit, incrementUsage };
}
