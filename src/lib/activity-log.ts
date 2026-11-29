/**
 * Recent activity, stored only in this browser's localStorage.
 * Nothing here is ever sent anywhere.
 */
export interface ActivityRecord {
  id: string;
  toolSlug: string;
  toolName: string;
  category: string;
  details: string;
  timestamp: number;
}

const STORAGE_KEY = "nettie_past_records";
const PAUSED_KEY = "nettie_history_paused";
const CHANGE_EVENT = "nettie:history-change";
const MAX_RECORDS = 50;
const EMPTY: ActivityRecord[] = [];

let cachedRaw: string | null = null;
let cachedRecords: ActivityRecord[] = EMPTY;

export function getPastRecords(): ActivityRecord[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedRecords;
    cachedRaw = raw;
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedRecords = Array.isArray(parsed) ? (parsed as ActivityRecord[]) : EMPTY;
    return cachedRecords;
  } catch {
    return EMPTY;
  }
}

export function getServerRecords(): ActivityRecord[] {
  return EMPTY;
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToRecords(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function isHistoryPaused(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(PAUSED_KEY) === "true";
  } catch {
    return false;
  }
}

export function setHistoryPaused(paused: boolean) {
  try {
    if (paused) localStorage.setItem(PAUSED_KEY, "true");
    else localStorage.removeItem(PAUSED_KEY);
  } catch {
    /* ignore */
  }
  notify();
}

export function addPastRecord(record: Omit<ActivityRecord, "id" | "timestamp">) {
  if (typeof window === "undefined" || isHistoryPaused()) return;
  try {
    const newRecord: ActivityRecord = {
      ...record,
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()),
      timestamp: Date.now(),
    };
    const updated = [newRecord, ...getPastRecords()].slice(0, MAX_RECORDS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    notify();
  } catch {
    /* storage full or blocked: history is optional */
  }
}

export function clearPastRecords() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  notify();
}
