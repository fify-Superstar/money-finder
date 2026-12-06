import assert from "node:assert/strict";
import test from "node:test";
import { createInitialAssessmentState, emptyAnswers } from "./engine.ts";
import {
  readSavedReport,
  reportStorageKey,
  writeSavedReport,
  type KeyValueStore,
} from "./reportStore.ts";
import type { AssessmentState } from "./types.ts";

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
}

function completeState(): AssessmentState {
  return {
    ...createInitialAssessmentState(),
    step: "complete",
    submittedAt: "2026-12-06T00:00:00.000Z",
    answers: { ...emptyAnswers(), firstName: "Mia" },
  };
}

test("a finished map is stored under the paid session id", () => {
  const store = memoryStore();
  writeSavedReport("cs_live_abc123", completeState(), store);
  const restored = readSavedReport("cs_live_abc123", store);
  assert.equal(restored?.answers.firstName, "Mia");
  assert.equal(restored?.step, "complete");
  assert.equal(readSavedReport("cs_live_other", store), null);
});

test("an in-progress questionnaire does not replace a saved map", () => {
  const store = memoryStore();
  const draft = createInitialAssessmentState();
  writeSavedReport("cs_live_abc123", draft, store);
  assert.equal(store.data.size, 0);
});

test("session ids with unexpected characters are not used as storage keys", () => {
  assert.equal(reportStorageKey("cs_live_ok"), "money-finder-v10.report.cs_live_ok");
  assert.equal(reportStorageKey("../etc"), null);
  const store = memoryStore();
  writeSavedReport("../etc", completeState(), store);
  assert.equal(store.data.size, 0);
});
