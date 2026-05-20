import test from "node:test";
import assert from "node:assert/strict";

import { formatMonthLabel } from "./month-label.ts";

test("formatMonthLabel converts storage month IDs into human-readable labels", () => {
  assert.equal(formatMonthLabel("2026-05"), "May 2026");
  assert.equal(formatMonthLabel("2025-12"), "December 2025");
});

test("formatMonthLabel falls back to the raw value when parsing fails", () => {
  assert.equal(formatMonthLabel("2026/05"), "2026/05");
  assert.equal(formatMonthLabel("2026-13"), "2026-13");
});
