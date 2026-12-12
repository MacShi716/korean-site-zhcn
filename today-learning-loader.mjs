import * as today from "./today-learning.mjs";
import * as merge from "./progress-merge.mjs";

window.__todayLearning = today;
window.__progressMerge = merge;
try {
  window.dispatchEvent(new Event("today-learning-ready"));
} catch {
  /* non-browser */
}
