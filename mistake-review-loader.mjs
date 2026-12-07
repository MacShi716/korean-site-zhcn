import { createReviewApi } from "./mistake-review.mjs";

const api = createReviewApi(localStorage);
window.__mistakeReview = api;

try {
  window.dispatchEvent(new Event("mistake-review-ready"));
} catch {
  /* non-browser */
}