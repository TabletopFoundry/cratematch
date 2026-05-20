export const AUTO_FINALIZE_CONFIDENCE_THRESHOLD = 0.6;

export function isAutoFinalizedConfidence(confidence: number | null | undefined) {
  return typeof confidence === "number" && confidence >= AUTO_FINALIZE_CONFIDENCE_THRESHOLD;
}

export function needsMerchandiserReview(confidence: number | null | undefined) {
  return !isAutoFinalizedConfidence(confidence);
}
