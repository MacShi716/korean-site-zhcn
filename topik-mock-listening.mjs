/**
 * Browser speechSynthesis playback for listening items (max 2 plays per question).
 */

const playCounts = new Map();

export function resetListeningPlayCounts() {
  playCounts.clear();
}

/**
 * @param {string} questionKey
 */
export function getListeningPlaysUsed(questionKey) {
  return playCounts.get(questionKey) || 0;
}

export const LISTENING_PLAY_LIMIT = 2;

/**
 * @returns {Promise<{ ok: boolean, reason?: string }>}
 */
export function findKoreanVoice() {
  if (typeof speechSynthesis === "undefined") {
    return Promise.resolve({ ok: false, reason: "no-api" });
  }
  return new Promise((resolve) => {
    const pick = () => {
      const voices = speechSynthesis.getVoices() || [];
      const ko = voices.find((v) => /^ko/i.test(v.lang || ""));
      if (ko) resolve({ ok: true, voice: ko });
      else resolve({ ok: false, reason: "no-ko-voice" });
    };
    pick();
    speechSynthesis.onvoiceschanged = () => {
      speechSynthesis.onvoiceschanged = null;
      pick();
    };
  });
}

/**
 * @param {string} questionKey
 * @param {string} text
 * @param {SpeechSynthesisVoice} [voice]
 */
export function playListeningScript(questionKey, text, voice) {
  const used = getListeningPlaysUsed(questionKey);
  if (used >= LISTENING_PLAY_LIMIT) {
    return { ok: false, reason: "limit" };
  }
  if (typeof speechSynthesis === "undefined") {
    return { ok: false, reason: "no-api" };
  }
  const utter = new SpeechSynthesisUtterance(String(text || ""));
  utter.lang = "ko-KR";
  if (voice) utter.voice = voice;
  utter.rate = 0.92;
  speechSynthesis.cancel();
  speechSynthesis.speak(utter);
  playCounts.set(questionKey, used + 1);
  return { ok: true, playsUsed: used + 1 };
}