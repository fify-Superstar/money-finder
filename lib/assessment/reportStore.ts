import {
  parseStoredAssessment,
  serializeAssessment,
} from "./persist.ts";
import type { AssessmentState } from "./types.ts";

export const REPORT_STORAGE_PREFIX = "money-finder-v10.report.";

const SESSION_ID_PATTERN = /^[A-Za-z0-9_]+$/;

export type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function reportStorageKey(sessionId: string): string | null {
  const id = sessionId.trim();
  if (!SESSION_ID_PATTERN.test(id)) return null;
  return `${REPORT_STORAGE_PREFIX}${id}`;
}

function browserStore(): KeyValueStore | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Completed Money Map for this paid checkout. Survives closing the tab. */
export function readSavedReport(
  sessionId: string | null | undefined,
  storage: KeyValueStore | null = browserStore(),
): AssessmentState | null {
  if (!sessionId || !storage) return null;
  const key = reportStorageKey(sessionId);
  if (!key) return null;
  const raw = storage.getItem(key);
  if (!raw) return null;
  const parsed = parseStoredAssessment(raw);
  if (!parsed || parsed.step !== "complete") return null;
  return parsed;
}

export function writeSavedReport(
  sessionId: string | null | undefined,
  state: AssessmentState,
  storage: KeyValueStore | null = browserStore(),
): void {
  if (!sessionId || !storage || state.step !== "complete") return;
  const key = reportStorageKey(sessionId);
  if (!key) return;
  try {
    storage.setItem(key, serializeAssessment(state));
  } catch {
    // A full or blocked store must not stop the on-screen map.
  }
}
