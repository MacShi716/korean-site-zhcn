/**
 * Countdown timer for mock exams. Pause is intentionally not supported.
 */

export class TopikMockTimer {
  /**
   * @param {number} secondsTotal
   * @param {{ onTick?: (leftSec: number) => void, onExpire?: () => void }} hooks
   */
  constructor(secondsTotal, hooks = {}) {
    this.totalSec = Math.max(1, Math.floor(Number(secondsTotal) || 1));
    this.leftSec = this.totalSec;
    this.hooks = hooks;
    this._id = null;
    this.expired = false;
  }

  start() {
    if (this._id != null) return;
    this.hooks.onTick?.(this.leftSec);
    this._id = setInterval(() => {
      if (this.leftSec <= 1) {
        this.leftSec = 0;
        this.hooks.onTick?.(0);
        this.stop();
        if (!this.expired) {
          this.expired = true;
          this.hooks.onExpire?.();
        }
        return;
      }
      this.leftSec -= 1;
      this.hooks.onTick?.(this.leftSec);
    }, 1000);
  }

  stop() {
    if (this._id != null) {
      clearInterval(this._id);
      this._id = null;
    }
  }

  /** @param {number} seconds */
  forceExpire(seconds = 0) {
    this.leftSec = Math.max(0, Math.floor(seconds));
    this.stop();
    if (!this.expired) {
      this.expired = true;
      this.hooks.onExpire?.();
    }
  }
}

export function formatTimerDisplay(leftSec) {
  const s = Math.max(0, Math.floor(leftSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}