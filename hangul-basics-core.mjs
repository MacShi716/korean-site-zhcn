import { createPronunciationSection } from "./pronunciation-rules.mjs";
/**
 * Hangul basics panel — shared logic (browser + node tests).
 */

export const HANGUL_ROMA_STORAGE_KEY = "koreanSite_hangul_basics_roma_v1";
export const HANGUL_PROGRESS_STORAGE_KEY = "koreanSite_hangul_basics_progress_v1";
export const HANGUL_DATA_PATH = "data/hangul-basics/hangul-basics-data.json";

const CHO_JAMO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG_JAMO = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";

const LISTEN_VOWEL_SECTIONS = new Set(["vowels-basic", "vowels-compound"]);
const LISTEN_CONSONANT_SECTIONS = new Set(["consonants-basic", "consonants-tense", "consonants-aspirated"]);

export function jamoToSyllable(cho, jung, jong = "") {
  const ci = CHO_JAMO.indexOf(cho);
  const ji = JUNG_JAMO.indexOf(jung);
  const ki = jong ? JONG_JAMO.indexOf(jong) : 0;
  if (ci < 0 || ji < 0) return "";
  const jongIdx = jong ? ki : 0;
  if (jong && ki < 0) return "";
  const code = 0xac00 + ci * 588 + ji * 28 + jongIdx;
  return String.fromCodePoint(code);
}

const JONG_JAMO = [
  "",
  "ㄱ",
  "ㄲ",
  "ㄳ",
  "ㄴ",
  "ㄵ",
  "ㄶ",
  "ㄷ",
  "ㄹ",
  "ㄺ",
  "ㄻ",
  "ㄼ",
  "ㄽ",
  "ㄾ",
  "ㄿ",
  "ㅀ",
  "ㅁ",
  "ㅂ",
  "ㅄ",
  "ㅅ",
  "ㅆ",
  "ㅇ",
  "ㅈ",
  "ㅊ",
  "ㅋ",
  "ㅌ",
  "ㅍ",
  "ㅎ",
];

export function flattenItems(data) {
  const list = [];
  for (const sec of data.sections || []) {
    for (const it of sec.items || []) {
      list.push({ ...it, sectionId: sec.id });
    }
  }
  return list;
}

export function validateHangulBasicsData(data) {
  if (!data || data.version !== 1) throw new Error("invalid hangul-basics version");
  const st = data.syllableTable;
  if (!st || !Array.isArray(st.consonants) || !Array.isArray(st.vowels)) {
    throw new Error("syllableTable missing");
  }
  for (const sec of data.sections) {
    if (!sec.id || !sec.items?.length) throw new Error("section invalid: " + sec.id);
    for (const it of sec.items) {
      if (!it.char || !it.example?.ko) throw new Error("item missing char/example");
    }
  }
  return true;
}

export function buildSyllableGrid(data) {
  const { consonants, vowels } = data.syllableTable;
  const rows = [];
  for (const c of consonants) {
    const cells = [];
    for (const v of vowels) {
      cells.push({ cho: c, jung: v, syllable: jamoToSyllable(c, v) });
    }
    rows.push({ consonant: c, cells });
  }
  return rows;
}

export function loadRomaVisible(storage) {
  try {
    return storage.getItem(HANGUL_ROMA_STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

export function saveRomaVisible(storage, visible) {
  try {
    storage.setItem(HANGUL_ROMA_STORAGE_KEY, visible ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function loadProgress(storage) {
  try {
    const raw = storage.getItem(HANGUL_PROGRESS_STORAGE_KEY);
    if (!raw) return { listen: { correct: 0, total: 0 }, read: { correct: 0, total: 0 } };
    const p = JSON.parse(raw);
    return {
      listen: { correct: p.listen?.correct || 0, total: p.listen?.total || 0 },
      read: { correct: p.read?.correct || 0, total: p.read?.total || 0 },
    };
  } catch {
    return { listen: { correct: 0, total: 0 }, read: { correct: 0, total: 0 } };
  }
}

export function saveProgress(storage, progress) {
  try {
    storage.setItem(HANGUL_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* ignore */
  }
}

function pickRandom(arr, n) {
  const copy = arr.slice();
  const out = [];
  while (out.length < n && copy.length) {
    const i = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(i, 1)[0]);
  }
  return out;
}

/** Whether an item may appear in listen drills; null = excluded (batchim, ㅇ, etc.). */
export function listenItemKind(it) {
  if (!it?.char || it.char.length !== 1) return null;
  if (it.sectionId === "batchim") return null;
  if (it.char === "ㅇ") return null;
  if (LISTEN_VOWEL_SECTIONS.has(it.sectionId)) return "vowel";
  if (LISTEN_CONSONANT_SECTIONS.has(it.sectionId)) return "consonant";
  return null;
}

/** One entry per displayed glyph (first section wins — avoids ㄱ in basic + batchim). */
export function uniqueListenPool(flatItems) {
  const seen = new Set();
  const out = [];
  for (const it of flatItems) {
    const kind = listenItemKind(it);
    if (!kind) continue;
    if (seen.has(it.char)) continue;
    seen.add(it.char);
    out.push({ ...it, listenKind: kind });
  }
  return out;
}

/** Syllable audio for listen drills — vowel: ㅇ+元音; consonant: 辅音+ㅏ (not jamo names). */
export function listenAudioForItem(it) {
  if (it.listenKo) return it.listenKo;
  const kind = it.listenKind || listenItemKind(it);
  if (kind === "vowel") return jamoToSyllable("ㅇ", it.char);
  if (kind === "consonant") return jamoToSyllable(it.char, "ㅏ");
  const ex = it.example?.ko;
  if (ex) {
    const first = Array.from(String(ex))[0];
    if (first && first >= "\uac00" && first <= "\ud7a3") return first;
  }
  if (JUNG_JAMO.includes(it.char)) return jamoToSyllable("ㅇ", it.char);
  if (CHO_JAMO.includes(it.char) && it.char !== "ㅇ") return jamoToSyllable(it.char, "ㅏ");
  return it.char;
}

export function makeListenQuestion(flatItems) {
  const all = uniqueListenPool(flatItems);
  const vowels = all.filter((it) => it.listenKind === "vowel");
  const consonants = all.filter((it) => it.listenKind === "consonant");
  let pool = consonants;
  let listenKind = "consonant";
  if (vowels.length >= 4 && (consonants.length < 4 || Math.random() < 0.5)) {
    pool = vowels;
    listenKind = "vowel";
  } else if (consonants.length < 4 && vowels.length >= 4) {
    pool = vowels;
    listenKind = "vowel";
  }
  if (pool.length < 4) return null;
  const correct = pool[Math.floor(Math.random() * pool.length)];
  const distractors = pickRandom(
    pool.filter((x) => x.char !== correct.char),
    3,
  );
  const options = pickRandom([correct, ...distractors], 4);
  const glyphs = options.map((o) => o.char);
  if (new Set(glyphs).size !== glyphs.length) return null;
  return {
    kind: "listen",
    listenKind,
    promptSpeak: listenAudioForItem(correct),
    correctChar: correct.char,
    options: glyphs,
  };
}

export function makeReadQuestion(data) {
  const grid = buildSyllableGrid(data);
  const flat = grid.flatMap((r) => r.cells.filter((c) => c.syllable));
  if (flat.length < 4) return null;
  const cell = flat[Math.floor(Math.random() * flat.length)];
  const correct = cell.syllable;
  const distractors = pickRandom(
    flat.filter((c) => c.syllable !== correct).map((c) => c.syllable),
    3,
  );
  const options = pickRandom([correct, ...distractors], 4);
  return {
    kind: "read",
    cho: cell.cho,
    jung: cell.jung,
    correctSyllable: correct,
    options,
  };
}

export function sectionTitle(sec, uiLang) {
  if (uiLang === "ko") return sec.titleKo || sec.titleZh;
  if (uiLang === "en") return sec.titleEn || sec.titleZh;
  return sec.titleZh;
}

// 韩语界面用的字母发音说明（数据里只有中文和英文说明）。
const KO_HINTS = {
  "ㅏ": "입을 크게 벌리고 혀를 낮게 하여 내는 소리", "ㅑ": "ㅏ 앞에 y 반모음을 붙인 소리", "ㅓ": "입을 벌린 중모음, 입술을 둥글게 하지 않음", "ㅕ": "ㅓ 앞에 y 반모음을 붙인 소리",
  "ㅗ": "입술을 둥글게 하여 내는 소리", "ㅛ": "ㅗ 앞에 y 반모음을 붙인 소리", "ㅜ": "입술을 앞으로 내밀어 둥글게 하는 소리", "ㅠ": "ㅜ 앞에 y 반모음을 붙인 소리",
  "ㅡ": "입술을 옆으로 펴고 혀를 중간에 두는 소리", "ㅣ": "입술을 옆으로 펴고 혀를 앞쪽 높이 두는 소리",
  "ㅐ": "ㅏ와 ㅣ가 합쳐진 소리", "ㅒ": "ㅑ와 ㅣ가 합쳐진 소리", "ㅔ": "ㅓ와 ㅣ에서 온 소리", "ㅖ": "ㅕ와 ㅣ가 합쳐진 소리",
  "ㅘ": "ㅗ + ㅏ", "ㅙ": "ㅗ + ㅐ", "ㅚ": "ㅗ + ㅣ, 흔히 [웨]에 가깝게 발음", "ㅝ": "ㅜ + ㅓ", "ㅞ": "ㅜ + ㅔ", "ㅟ": "ㅜ + ㅣ", "ㅢ": "ㅡ + ㅣ, 위치에 따라 발음이 달라짐",
  "ㄴ": "잇몸 비음", "ㄹ": "탄설음, 첫소리에서는 r, 받침에서는 l에 가까움", "ㅁ": "두 입술 비음", "ㅅ": "잇몸 마찰음", "ㅇ": "첫소리에서는 소리 없음, 받침에서는 비음 [ㅇ]",
  "ㅈ": "잇몸 파찰음", "ㅉ": "된소리 ㅈ", "ㅃ": "된소리 ㅂ", "ㄸ": "된소리 ㄷ", "ㅆ": "된소리 ㅅ, 더 길고 세게",
};
const KO_HINTS_BY_SECTION = {
  "consonants-basic|ㄱ": "연구개 파열음, 첫소리에서는 ㄱ/ㄲ 사이, 받침에서는 [ㄱ]",
  "consonants-basic|ㄷ": "잇몸 파열음, 첫소리에서는 ㄷ, 받침에서는 [ㄷ]",
  "consonants-basic|ㅂ": "두 입술 파열음, 첫소리에서는 ㅂ, 받침에서는 [ㅂ]",
  "consonants-basic|ㅊ": "거센 잇몸 파찰음", "consonants-basic|ㅋ": "거센 연구개 파열음", "consonants-basic|ㅌ": "거센 잇몸 파열음", "consonants-basic|ㅍ": "거센 두 입술 파열음", "consonants-basic|ㅎ": "목청 마찰음",
  "consonants-tense|ㄲ": "된소리 ㄱ, 목에 힘을 주고 짧게",
  "consonants-aspirated|ㅋ": "ㄱ의 거센소리, 숨이 많이 나옴", "consonants-aspirated|ㅌ": "ㄷ의 거센소리", "consonants-aspirated|ㅍ": "ㅂ의 거센소리", "consonants-aspirated|ㅊ": "ㅈ의 거센소리",
  "batchim|ㄱ": "받침 [ㄱ] (예: 각)", "batchim|ㄴ": "받침 [ㄴ]", "batchim|ㄷ": "받침 [ㄷ]: 혀끝을 잇몸에 대고 떼지 않음. ㄷ, ㅅ, ㅈ, ㅊ, ㅌ, ㅎ 받침은 모두 [ㄷ]로 소리 남 (낫 → [낟])",
  "batchim|ㄹ": "받침 [ㄹ]", "batchim|ㅁ": "받침 [ㅁ]", "batchim|ㅂ": "받침 [ㅂ] (입술을 닫고 멈춤)", "batchim|ㅇ": "받침 [ㅇ]",
};

export function itemHint(it, uiLang, sectionId) {
  if (uiLang === "ko") return it.ko || KO_HINTS_BY_SECTION[(sectionId || "") + "|" + it.char] || KO_HINTS[it.char] || it.en || it.zh;
  if (uiLang === "en") return it.en || it.zh;
  return it.zh;
}

export function buildLetterCardHTML(deps, it) {
  const hint = itemHint(it, deps.uiLang(), deps.sectionId);
  const roma = it.roma || "";
  const ex = it.example;
  const exRoma = ex?.ko && deps.romanizeHangul ? deps.romanizeHangul(ex.ko) : "";
  return (
    '<div class="hangul-letter-card" role="button" tabindex="0" data-speak-jamo="' +
    deps.esc(it.char) +
    '">' +
    '<div class="hangul-letter-big">' +
    deps.esc(it.char) +
    deps.glossSpeakBtnHTML(it.char) +
    "</div>" +
    (roma ? '<div class="hangul-roma hangul-roma-line">' + deps.esc(roma) + "</div>" : "") +
    '<p class="muted hangul-hint">' +
    deps.esc(hint) +
    "</p>" +
    (ex
      ? '<div class="hangul-example">' +
        "<strong>" +
        deps.esc(ex.ko) +
        "</strong>" +
        deps.glossSpeakBtnHTML(ex.ko) +
        (exRoma ? '<span class="hangul-roma gloss-roma"> ' + deps.esc(exRoma) + "</span>" : "") +
        '<div class="zh muted">' +
        deps.esc(deps.uiLang() === "en" || deps.uiLang() === "ko" ? ex.en || ex.zh : ex.zh) +
        "</div></div>"
      : "") +
    "</div>"
  );
}

/** True when any <button> appears inside another <button> in the snippet. */
export function htmlHasNestedButtons(html) {
  const re = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (/<button\b/i.test(m[1])) return true;
  }
  return false;
}

/**
 * @param {object} deps — esc, t, tf, speakKo, glossSpeakBtnHTML, romanizeHangul, uiLang
 */
export const AUTO_NEXT_MS = 900;

export function createHangulBasicsPanel(deps) {
  let data = null;
  let loadPromise = null;
  let romaVisible = loadRomaVisible(typeof localStorage !== "undefined" ? localStorage : { getItem: () => null });
  let progress = loadProgress(typeof localStorage !== "undefined" ? localStorage : { getItem: () => null });
  let exercise = null;
  let tab = "learn";

  const storage = typeof localStorage !== "undefined" ? localStorage : null;

  function ensureData() {
    if (data) return Promise.resolve(data);
    if (!loadPromise) {
      loadPromise = fetch(HANGUL_DATA_PATH)
        .then((r) => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then((json) => {
          validateHangulBasicsData(json);
          data = json;
          return json;
        });
    }
    return loadPromise;
  }

  function letterCardHTML(it, sec) {
    return buildLetterCardHTML(Object.assign({}, deps, { sectionId: sec && sec.id }), it);
  }

  function syllableTableHTML() {
    const grid = buildSyllableGrid(data);
    let h = '<div class="hangul-table-wrap"><table class="hangul-table"><thead><tr><th></th>';
    for (const v of data.syllableTable.vowels) {
      h += "<th>" + deps.esc(v) + deps.glossSpeakBtnHTML(v) + "</th>";
    }
    h += "</tr></thead><tbody>";
    for (const row of grid) {
      h += "<tr><th>" + deps.esc(row.consonant) + deps.glossSpeakBtnHTML(row.consonant) + "</th>";
      for (const cell of row.cells) {
        const roma = deps.romanizeHangul(cell.syllable);
        h +=
          '<td><button type="button" class="hangul-syl-cell" data-speak-syl="' +
          deps.esc(cell.syllable) +
          '">' +
          deps.esc(cell.syllable) +
          '<span class="hangul-roma hangul-roma-line">' +
          deps.esc(roma) +
          "</span></button></td>";
      }
      h += "</tr>";
    }
    h += "</tbody></table></div>";
    return h;
  }

  function learnHTML() {
    let h = "";
    for (const sec of data.sections) {
      h +=
        '<div class="card hangul-section"><h3>' +
        deps.esc(sectionTitle(sec, deps.uiLang())) +
        '</h3><div class="hangul-letter-grid">' +
        sec.items.map((it) => letterCardHTML(it, sec)).join("") +
        "</div></div>";
    }
    h +=
      '<div class="card hangul-section"><h3>' +
      deps.esc(deps.t("hangulTableTitle")) +
      '</h3><p class="muted">' +
      deps.esc(deps.t("hangulTableHint")) +
      "</p>" +
      syllableTableHTML() +
      "</div>";
    h +=
      '<p class="dict-credit muted">' +
      deps.esc(deps.t("hangulAttribution")) +
      "</p>";
    return h;
  }

  function exerciseHTML() {
    if (!exercise) {
      exercise = Math.random() < 0.5 ? makeListenQuestion(flattenItems(data)) : makeReadQuestion(data);
    }
    if (!exercise) {
      return '<div class="card"><p>' + deps.esc(deps.t("hangulExEmpty")) + "</p></div>";
    }
    const prog = progress[exercise.kind === "listen" ? "listen" : "read"];
    let h =
      '<div class="card"><div class="row space"><h3>' +
      deps.esc(exercise.kind === "listen" ? deps.t("hangulExListen") : deps.t("hangulExRead")) +
      '</h3><span class="muted">' +
      deps.esc(deps.tf("hangulExScore", { c: prog.correct, t: prog.total })) +
      '</span></div><div id="hangul-ex-body">';
    if (exercise.kind === "listen") {
      h +=
        '<p class="muted">' +
        deps.esc(deps.t("hangulExListenHint")) +
        '</p><p class="muted">' +
        deps.esc(deps.t("hangulExListenNote")) +
        '</p><button type="button" class="btn" id="hangul-ex-play">' +
        deps.esc(deps.t("hangulExPlay")) +
        '</button><div class="choices hangul-ex-choices" style="margin-top:12px">' +
        exercise.options
          .map(
            (ch, i) =>
              '<button type="button" class="choice hangul-ex-opt" data-i="' + i + '">' + deps.esc(ch) + "</button>",
          )
          .join("") +
        "</div>";
    } else {
      h +=
        '<p class="ko-big" style="font-size:2rem">' +
        deps.esc(exercise.cho) +
        " + " +
        deps.esc(exercise.jung) +
        '</p><p class="muted">' +
        deps.esc(deps.t("hangulExReadHint")) +
        '</p><div class="choices hangul-ex-choices">' +
        exercise.options
          .map(
            (syl, i) =>
              '<button type="button" class="choice hangul-ex-opt" data-i="' +
              i +
              '"><span class="ko-big">' +
              deps.esc(syl) +
              "</span></button>",
          )
          .join("") +
        "</div>";
    }
    h += '<div id="hangul-ex-feedback" role="status" aria-live="polite" style="margin-top:10px"></div>';
    h +=
      '<div class="row" style="margin-top:12px"><button type="button" class="btn secondary" id="hangul-ex-next">' +
      deps.esc(deps.t("hangulExNext")) +
      "</button></div></div></div>";
    return h;
  }

  function bindExercise(root) {
    const play = root.querySelector("#hangul-ex-play");
    if (play && exercise?.kind === "listen") {
      play.onclick = () => deps.speakKo(exercise.promptSpeak);
      setTimeout(() => deps.speakKo(exercise.promptSpeak), 200);
    }
    root.querySelectorAll(".hangul-ex-opt").forEach((btn) => {
      btn.onclick = () => {
        const i = parseInt(btn.dataset.i, 10);
        let ok = false;
        if (exercise.kind === "listen") ok = exercise.options[i] === exercise.correctChar;
        else ok = exercise.options[i] === exercise.correctSyllable;
        const key = exercise.kind === "listen" ? "listen" : "read";
        progress[key].total += 1;
        if (ok) progress[key].correct += 1;
        if (storage) saveProgress(storage, progress);
        const fb = root.querySelector("#hangul-ex-feedback");
        if (fb) {
          fb.innerHTML = ok
            ? '<p class="result-ok">' + deps.esc(deps.t("correct")) + "</p>"
            : '<p class="result-bad">' +
              deps.esc(deps.t("incorrect")) +
              " · " +
              deps.esc(exercise.kind === "listen" ? exercise.correctChar : exercise.correctSyllable) +
              "</p>";
        }
        root.querySelectorAll(".hangul-ex-opt").forEach((b) => {
          b.disabled = true;
        });
        if (typeof deps.onAnswer === "function") {
          const answerIndex = exercise.options.indexOf(exercise.kind === "listen" ? exercise.correctChar : exercise.correctSyllable);
          const itemId = exercise.kind === "listen" ? "listen:" + exercise.correctChar : "read:" + exercise.correctSyllable;
          try {
            deps.onAnswer({
              panel: "hangul-basics",
              itemId,
              ok,
              answer: exercise.options[i],
              prompt: exercise.kind === "listen"
                ? { kind: "mcq", q: deps.t("hangulExListenHint"), speakKo: exercise.promptSpeak, options: exercise.options.slice(), answerIndex }
                : { kind: "mcq", q: exercise.cho + " + " + exercise.jung, options: exercise.options.slice(), answerIndex },
            });
          } catch (err) { /* never block the drill */ }
        }
        if (ok) {
          // Correct: go on by itself so learners don't have to tap "next" every time.
          const answered = exercise;
          setTimeout(() => {
            if (exercise !== answered || !root.isConnected) return;
            exercise = null;
            render(root);
          }, AUTO_NEXT_MS);
        }
      };
    });
    const next = root.querySelector("#hangul-ex-next");
    if (next) {
      next.onclick = () => {
        exercise = null;
        render(root);
      };
    }
  }

  function bindPanel(root) {
    root.querySelector("#hangul-roma-toggle")?.addEventListener("click", () => {
      romaVisible = !romaVisible;
      if (storage) saveRomaVisible(storage, romaVisible);
      root.classList.toggle("hangul-roma-off", !romaVisible);
      const btn = root.querySelector("#hangul-roma-toggle");
      if (btn) btn.classList.toggle("active", romaVisible);
    });
    root.querySelectorAll("[data-hangul-tab]").forEach((btn) => {
      btn.onclick = () => {
        tab = btn.getAttribute("data-hangul-tab");
        exercise = null;
        if (typeof deps.onTab === "function") deps.onTab(tab);
        render(root);
      };
    });
    root.querySelectorAll(".hangul-letter-card[role='button']").forEach((card) => {
      const speakJamo = () => deps.speakKo(card.getAttribute("data-speak-jamo") || "");
      card.onclick = (ev) => {
        if (ev.target.closest(".gloss-speak")) return;
        speakJamo();
      };
      card.onkeydown = (ev) => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        if (ev.target.closest(".gloss-speak")) return;
        ev.preventDefault();
        speakJamo();
      };
    });
    root.querySelectorAll(".hangul-syl-cell").forEach((btn) => {
      btn.onclick = () => deps.speakKo(btn.getAttribute("data-speak-syl") || "");
    });
    if (tab === "practice") bindExercise(root);
    if (tab === "rules" && pron) pron.bind(root);
  }

  let pron = null;
  function render(el) {
    if (!el) return;
    ensureData()
      .then(() => {
        el.classList.toggle("hangul-roma-off", !romaVisible);
        if (tab === "rules" && !pron) pron = createPronunciationSection(deps);
        const body = tab === "learn" ? learnHTML() : tab === "rules" ? pron.html() : exerciseHTML();
        el.innerHTML =
          '<div class="card"><h2>' +
          deps.esc(deps.t("hangulTitle")) +
          '</h2><p class="muted">' +
          deps.esc(deps.t("hangulHint")) +
          '</p><div class="chip-row" style="margin:10px 0">' +
          '<button type="button" class="chip' +
          (tab === "learn" ? " active" : "") +
          '" data-hangul-tab="learn">' +
          deps.esc(deps.t("hangulTabLearn")) +
          '</button><button type="button" class="chip' +
          (tab === "practice" ? " active" : "") +
          '" data-hangul-tab="practice">' +
          deps.esc(deps.t("hangulTabPractice")) +
          '</button><button type="button" class="chip' +
          (tab === "rules" ? " active" : "") +
          '" data-hangul-tab="rules">' +
          deps.esc(deps.t("hangulTabRules")) +
          '</button><button type="button" id="hangul-roma-toggle" class="chip soft' +
          (romaVisible ? " active" : "") +
          '">' +
          deps.esc(deps.t("hangulRomaToggle")) +
          "</button></div></div>" +
          body;
        bindPanel(el);
      })
      .catch((err) => {
        console.warn(err);
        el.innerHTML =
          '<div class="card" role="alert"><p>' + deps.esc(deps.t("hangulLoadError")) + "</p></div>";
      });
  }

  return {
    render,
    ensureData,
    getData: () => data,
    getTab: () => tab,
    setTab: (next) => {
      if (next === "learn" || next === "practice" || next === "rules") {
        tab = next;
        exercise = null;
      }
    },
  };
}