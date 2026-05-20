import test from "node:test";
import assert from "node:assert/strict";

import {
  AUTO_FINALIZE_CONFIDENCE_THRESHOLD,
  isAutoFinalizedConfidence,
  needsMerchandiserReview,
} from "./box-presentation.ts";

test("isAutoFinalizedConfidence accepts scores at or above the release threshold", () => {
  assert.equal(isAutoFinalizedConfidence(AUTO_FINALIZE_CONFIDENCE_THRESHOLD), true);
  assert.equal(isAutoFinalizedConfidence(0.82), true);
});

test("needsMerchandiserReview holds missing or low-confidence scores for review", () => {
  assert.equal(needsMerchandiserReview(undefined), true);
  assert.equal(needsMerchandiserReview(0.59), true);
  assert.equal(needsMerchandiserReview(0.6), false);
});
