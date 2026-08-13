export interface ActivityRecord {
  id: string;
  toolSlug: string;
  toolName: string;
  category: string;
  details: string;
  timestamp: number;
}

const STORAGE_KEY = "nettie_past_records";

export function getPastRecords(): ActivityRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addPastRecord(record: Omit<ActivityRecord, "id" | "timestamp">) {
  if (typeof window === "undefined") return;
  try {
    const current = getPastRecords();
    const newRecord: ActivityRecord = {
      ...record,
      id: "REC-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      timestamp: Date.now(),
    };
    const updated = [newRecord, ...current].slice(0, 50); // Keep last 50 records locally
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save activity record", e);
  }
}

export function clearPastRecords() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
