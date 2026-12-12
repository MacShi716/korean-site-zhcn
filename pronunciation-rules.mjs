/**
 * 读音与音变规则（字母模块子分区）。说明、例词、自测题全部为本站原创；
 * 规则事实按国立国语院《标准发音法》（표준 발음법）的公开条文归纳，没有照搬教材或 TOPIK 真题。
 */

export const PRON_RULES = [
  {
    id: "liaison",
    titleZh: "连音",
    nameKo: "연음화",
    summaryZh: "前一个字有收音、后一个字以 ㅇ 开头时，收音挪到后面去读。ㅇ 本身不发音，正好给收音「让座」。",
    tipZh: "看到「收音 + ㅇ」先想连读。双收音只挪后一个（앉아 → 안자）。",
    examples: [
      { word: "한국어", sound: "한구거", zh: "韩国语" },
      { word: "음악", sound: "으막", zh: "音乐" },
      { word: "직업", sound: "지겁", zh: "职业" },
      { word: "옷이", sound: "오시", zh: "衣服（主格）" },
      { word: "앉아요", sound: "안자요", zh: "坐" },
    ],
  },
  {
    id: "nasal",
    titleZh: "鼻音化",
    nameKo: "비음화",
    summaryZh: "收音 ㄱ/ㄷ/ㅂ（含同类代表音）后面碰到 ㄴ、ㅁ，会变成同部位的鼻音：ㄱ→ㅇ，ㄷ→ㄴ，ㅂ→ㅁ。另外 ㅁ、ㅇ 后面的 ㄹ 读成 ㄴ。",
    tipZh: "「입니다」读 [임니다] 就是这条，天天都在用。",
    examples: [
      { word: "국물", sound: "궁물", zh: "汤水" },
      { word: "학년", sound: "항년", zh: "年级" },
      { word: "입니다", sound: "임니다", zh: "是（敬语）" },
      { word: "거짓말", sound: "거진말", zh: "谎话" },
      { word: "앞문", sound: "암문", zh: "前门" },
      { word: "정리", sound: "정니", zh: "整理" },
    ],
  },
  {
    id: "tense",
    titleZh: "紧音化",
    nameKo: "경음화",
    summaryZh: "收音读成 ㄱ/ㄷ/ㅂ 时，后面的 ㄱ、ㄷ、ㅂ、ㅅ、ㅈ 会读成紧音 ㄲ、ㄸ、ㅃ、ㅆ、ㅉ。",
    tipZh: "喉咙收紧、不送气地读，像中文里很短很硬的「嘎」。",
    examples: [
      { word: "학교", sound: "학꾜", zh: "学校" },
      { word: "식당", sound: "식땅", zh: "食堂、饭馆" },
      { word: "잡지", sound: "잡찌", zh: "杂志" },
      { word: "숙제", sound: "숙쩨", zh: "作业" },
      { word: "책상", sound: "책쌍", zh: "书桌" },
    ],
  },
  {
    id: "aspirate",
    titleZh: "送气化",
    nameKo: "거센소리되기",
    summaryZh: "ㅎ 和 ㄱ、ㄷ、ㅂ、ㅈ 前后挨着时合成一个送气音：ㄱ+ㅎ→ㅋ，ㄷ+ㅎ→ㅌ，ㅂ+ㅎ→ㅍ，ㅈ+ㅎ→ㅊ（顺序反过来也一样）。",
    tipZh: "「축하해요」读 [추카해요]，祝贺时最常听到。",
    examples: [
      { word: "좋다", sound: "조타", zh: "好" },
      { word: "축하", sound: "추카", zh: "祝贺" },
      { word: "많다", sound: "만타", zh: "多" },
      { word: "입학", sound: "이팍", zh: "入学" },
      { word: "놓고", sound: "노코", zh: "放下后" },
    ],
  },
  {
    id: "final",
    titleZh: "收音代表音",
    nameKo: "받침 대표음",
    summaryZh: "收音写法很多，但单独读或后接辅音时只有 7 个读法：ㄱ、ㄴ、ㄷ、ㄹ、ㅁ、ㅂ、ㅇ。ㄲ/ㅋ→ㄱ；ㅅ/ㅆ/ㅈ/ㅊ/ㅌ/ㅎ→ㄷ；ㅍ→ㅂ。",
    tipZh: "收音只「做口型不放气」，所以 ㅅ、ㅈ、ㅊ 在词尾都听成 ㄷ。",
    groups: [
      { sound: "ㄱ", letters: "ㄱ ㅋ ㄲ" },
      { sound: "ㄴ", letters: "ㄴ" },
      { sound: "ㄷ", letters: "ㄷ ㅌ ㅅ ㅆ ㅈ ㅊ ㅎ" },
      { sound: "ㄹ", letters: "ㄹ" },
      { sound: "ㅁ", letters: "ㅁ" },
      { sound: "ㅂ", letters: "ㅂ ㅍ" },
      { sound: "ㅇ", letters: "ㅇ" },
    ],
    examples: [
      { word: "부엌", sound: "부억", zh: "厨房" },
      { word: "밖", sound: "박", zh: "外面" },
      { word: "옷", sound: "옫", zh: "衣服" },
      { word: "꽃", sound: "꼳", zh: "花" },
      { word: "밭", sound: "받", zh: "旱田" },
      { word: "앞", sound: "압", zh: "前面" },
    ],
  },
  {
    id: "confusable",
    titleZh: "中文母语易混音",
    nameKo: "헷갈리는 소리",
    summaryZh: "ㅓ 嘴张开、不圆唇；ㅗ 嘴唇收圆。平音（ㄱㄷㅂ）轻、气少；送气音（ㅋㅌㅍ）气多；紧音（ㄲㄸㅃ）喉咙紧、没有气。",
    tipZh: "把手放在嘴前：送气音能感觉到明显气流，紧音几乎没有。",
    pairs: [
      { label: "ㅓ / ㅗ", words: [{ word: "거기", zh: "那里" }, { word: "고기", zh: "肉" }] },
      { label: "ㄱ / ㅋ / ㄲ", words: [{ word: "개", zh: "狗" }, { word: "키", zh: "个子" }, { word: "깨", zh: "芝麻" }] },
      { label: "ㄷ / ㅌ / ㄸ", words: [{ word: "달", zh: "月亮" }, { word: "탈", zh: "面具" }, { word: "딸", zh: "女儿" }] },
      { label: "ㅂ / ㅍ / ㅃ", words: [{ word: "불", zh: "火" }, { word: "풀", zh: "草" }, { word: "뿔", zh: "角" }] },
    ],
    examples: [
      { word: "거기", sound: "거기", zh: "那里" },
      { word: "고기", sound: "고기", zh: "肉" },
      { word: "달", sound: "달", zh: "月亮" },
      { word: "딸", sound: "딸", zh: "女儿" },
    ],
  },
];

/** type: sound = 看词选实际读音；rule = 判断属于哪条规则；listen = 听音选词 */
export const PRON_QUIZ = [
  { id: "p01", rule: "liaison", type: "sound", word: "먹어요", options: ["머거요", "먹거요", "멍어요", "머커요"], answer: 0, explainZh: "收音 ㄱ 后接 ㅇ，连到后面：[머거요]。" },
  { id: "p02", rule: "liaison", type: "sound", word: "발음", options: ["발름", "바름", "발흠", "바늠"], answer: 1, explainZh: "收音 ㄹ 移到 ㅇ 的位置：[바름]。" },
  { id: "p03", rule: "liaison", type: "sound", word: "꽃이", options: ["꼬디", "꼳이", "꼬치", "꼬시"], answer: 2, explainZh: "后面是 ㅇ 时收音按原样连过去，ㅊ 不变成 ㄷ：[꼬치]。" },
  { id: "p04", rule: "nasal", type: "sound", word: "작년", options: ["작련", "잔년", "자견", "장년"], answer: 3, explainZh: "ㄱ 碰到 ㄴ 变鼻音 ㅇ：[장년]。" },
  { id: "p05", rule: "nasal", type: "sound", word: "합니다", options: ["함니다", "합니다", "한니다", "하브니다"], answer: 0, explainZh: "ㅂ 碰到 ㄴ 变 ㅁ：[함니다]。" },
  { id: "p06", rule: "nasal", type: "sound", word: "박물관", options: ["박뭉관", "방물관", "바물관", "박물꽌"], answer: 1, explainZh: "ㄱ 碰到 ㅁ 变 ㅇ：[방물관]。" },
  { id: "p07", rule: "tense", type: "sound", word: "국밥", options: ["궁밥", "구밥", "국빱", "국팝"], answer: 2, explainZh: "收音 ㄱ 后的 ㅂ 读紧音 ㅃ：[국빱]。" },
  { id: "p08", rule: "tense", type: "sound", word: "약속", options: ["약속", "야속", "양속", "약쏙"], answer: 3, explainZh: "收音 ㄱ 后的 ㅅ 读紧音 ㅆ：[약쏙]。" },
  { id: "p09", rule: "tense", type: "sound", word: "걱정", options: ["걱쩡", "걱청", "거정", "겅정"], answer: 0, explainZh: "收音 ㄱ 后的 ㅈ 读紧音 ㅉ：[걱쩡]。" },
  { id: "p10", rule: "aspirate", type: "sound", word: "어떻게", options: ["어떡게", "어떠케", "어떠게", "어떻께"], answer: 1, explainZh: "ㅎ + ㄱ 合成 ㅋ：[어떠케]。" },
  { id: "p11", rule: "aspirate", type: "sound", word: "생각하다", options: ["생각하다", "생가가다", "생가카다", "생강하다"], answer: 2, explainZh: "ㄱ + ㅎ 合成 ㅋ：[생가카다]。" },
  { id: "p12", rule: "aspirate", type: "sound", word: "못해요", options: ["모새요", "못해요", "몬해요", "모태요"], answer: 3, explainZh: "收音 ㅅ 先读成代表音 ㄷ，再和 ㅎ 合成 ㅌ：[모태요]。" },
  { id: "p13", rule: "final", type: "sound", word: "부엌", options: ["부억", "부엉", "부얼", "부엇"], answer: 0, explainZh: "收音 ㅋ 的代表音是 ㄱ：[부억]。" },
  { id: "p14", rule: "final", type: "sound", word: "낮", options: ["낙", "낟", "난", "낫"], answer: 1, explainZh: "收音 ㅈ 的代表音是 ㄷ：[낟]。" },
  { id: "p15", rule: "final", type: "sound", word: "잎", options: ["잉", "잇", "입", "이프"], answer: 2, explainZh: "收音 ㅍ 的代表音是 ㅂ：[입]。" },
  { id: "p16", rule: "nasal", type: "rule", word: "앞니", sound: "암니", options: ["连音", "紧音化", "送气化", "鼻音化"], answer: 3, explainZh: "앞 的 ㅍ 先读 ㅂ，碰到 ㄴ 变成 ㅁ，属于鼻音化。" },
  { id: "p17", rule: "tense", type: "rule", word: "입구", sound: "입꾸", options: ["紧音化", "鼻音化", "连音", "送气化"], answer: 0, explainZh: "收音 ㅂ 后的 ㄱ 变紧音 ㄲ，属于紧音化。" },
  { id: "p18", rule: "confusable", type: "listen", word: "고기", options: ["거기", "고기", "구기", "그기"], answer: 1, explainZh: "ㅗ 要圆唇：고기（肉）；不圆唇的是 거기（那里）。" },
  { id: "p19", rule: "confusable", type: "listen", word: "딸", options: ["달", "탈", "딸"], answer: 2, explainZh: "紧音 ㄸ 没有气流、喉咙紧：딸（女儿）。" },
  { id: "p20", rule: "confusable", type: "listen", word: "풀", options: ["풀", "불", "뿔"], answer: 0, explainZh: "送气音 ㅍ 气流明显：풀（草）。" },
];

export const PRON_RULE_IDS = PRON_RULES.map((r) => r.id);

export function validatePronData(rules = PRON_RULES, quiz = PRON_QUIZ) {
  const errors = [];
  const ids = new Set(rules.map((r) => r.id));
  for (const r of rules) {
    if (!r.titleZh || !r.nameKo || !r.summaryZh) errors.push(r.id + ": missing text");
    if (!Array.isArray(r.examples) || r.examples.length < 2) errors.push(r.id + ": needs examples");
    for (const ex of r.examples || []) if (!ex.word || !ex.sound || !ex.zh) errors.push(r.id + ": bad example");
  }
  const seen = new Set();
  for (const q of quiz) {
    if (seen.has(q.id)) errors.push(q.id + ": duplicate id");
    seen.add(q.id);
    if (!ids.has(q.rule)) errors.push(q.id + ": unknown rule");
    if (!["sound", "rule", "listen"].includes(q.type)) errors.push(q.id + ": bad type");
    if (!Array.isArray(q.options) || q.options.length < 3 || new Set(q.options).size !== q.options.length) errors.push(q.id + ": options");
    if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options || []).length)) errors.push(q.id + ": answer index");
    if (!q.explainZh) errors.push(q.id + ": explain");
  }
  return errors;
}

export function quizQuestionText(q) {
  if (q.type === "listen") return "听一听，选出你听到的词";
  if (q.type === "rule") return "「" + q.word + "」读成 [" + q.sound + "]，属于哪条规则？";
  return "「" + q.word + "」实际读成？";
}

/** Renders the rules + quiz inside the hangul panel. deps: esc, speakKo, glossSpeakBtnHTML, onAnswer */
export function createPronunciationSection(deps) {
  let qIndex = 0;
  let answered = null;
  let score = { c: 0, t: 0 };

  function ruleHTML(r) {
    let h = '<div class="card hangul-section pron-rule" data-rule="' + deps.esc(r.id) + '"><h3>' + deps.esc(r.titleZh)
      + ' <span class="muted">' + deps.esc(r.nameKo) + "</span></h3><p>" + deps.esc(r.summaryZh) + "</p>";
    if (r.groups) {
      h += '<div class="pron-groups">' + r.groups.map((g) => '<span class="chip soft">' + deps.esc(g.letters) + " → [" + deps.esc(g.sound) + "]</span>").join("") + "</div>";
    }
    if (r.pairs) {
      h += '<ul class="pron-pairs">' + r.pairs.map((p) => "<li><strong>" + deps.esc(p.label) + "</strong>："
        + p.words.map((w) => deps.esc(w.word) + "（" + deps.esc(w.zh) + "）" + deps.glossSpeakBtnHTML(w.word)).join(" · ") + "</li>").join("") + "</ul>";
    } else {
      h += '<ul class="pron-examples">' + r.examples.map((ex) => '<li><span class="ko-text">' + deps.esc(ex.word) + "</span> → <strong>["
        + deps.esc(ex.sound) + ']</strong> <span class="muted">' + deps.esc(ex.zh) + "</span>" + deps.glossSpeakBtnHTML(ex.word) + "</li>").join("") + "</ul>";
    }
    if (r.tipZh) h += '<p class="muted">💡 ' + deps.esc(r.tipZh) + "</p>";
    return h + "</div>";
  }

  function quizHTML() {
    const q = PRON_QUIZ[qIndex % PRON_QUIZ.length];
    let h = '<div class="card hangul-section pron-quiz" id="pron-quiz"><div class="row space"><h3>读音自测（' + (qIndex % PRON_QUIZ.length + 1) + "/" + PRON_QUIZ.length + ")</h3>"
      + '<span class="muted" id="pron-score">' + score.c + "/" + score.t + "</span></div>"
      + '<p id="pron-q">' + deps.esc(quizQuestionText(q)) + "</p>";
    if (q.type === "listen") h += '<button type="button" class="btn" id="pron-play">🔊 播放</button>';
    h += '<div class="choices pron-choices" style="margin-top:10px">' + q.options.map((o, i) => {
      let cls = "choice pron-opt";
      if (answered) {
        if (i === q.answer) cls += " correct";
        else if (i === answered.picked) cls += " wrong";
      }
      return '<button type="button" class="' + cls + '" data-i="' + i + '"' + (answered ? " disabled" : "") + ">" + deps.esc(o) + "</button>";
    }).join("") + "</div>";
    if (answered) {
      h += '<div id="pron-feedback" role="status" aria-live="polite" style="margin-top:10px"><p class="' + (answered.ok ? "result-ok" : "result-bad") + '">' + (answered.ok ? "答对了" : "答错了，已加入复习")
        + "</p><p>" + deps.esc(q.explainZh) + (q.word ? deps.glossSpeakBtnHTML(q.word) : "") + "</p></div>";
    }
    h += '<div class="row" style="margin-top:12px"><button type="button" class="btn secondary" id="pron-next">下一题</button></div></div>';
    return h;
  }

  function html() {
    return '<div class="card hangul-section pron-intro"><h3>读音与音变规则</h3><p class="muted">韩语写法和读法常常不一样。下面 6 组规则专挑中文母语者最容易读错的地方，每个例词都能点 🔊 听。最后有 '
      + PRON_QUIZ.length + " 道自测题，答错会进复习。</p></div>"
      + PRON_RULES.map(ruleHTML).join("") + quizHTML();
  }

  function paintQuiz(root) {
    const box = root.querySelector("#pron-quiz");
    if (!box) return;
    box.outerHTML = quizHTML();
    bindQuiz(root);
  }

  function bindQuiz(root) {
    const q = PRON_QUIZ[qIndex % PRON_QUIZ.length];
    const play = root.querySelector("#pron-play");
    if (play) play.onclick = () => deps.speakKo(q.word);
    root.querySelectorAll(".pron-opt").forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        const i = parseInt(btn.dataset.i, 10);
        const ok = i === q.answer;
        answered = { picked: i, ok };
        score.t += 1;
        if (ok) score.c += 1;
        if (typeof deps.onAnswer === "function") {
          try {
            deps.onAnswer({
              panel: "hangul-basics",
              itemId: "pron:" + q.id,
              ok,
              answer: q.options[i],
              prompt: { kind: "mcq", q: quizQuestionText(q), options: q.options.slice(), answerIndex: q.answer, speakKo: q.type === "listen" ? q.word : undefined },
            });
          } catch (e) { /* never block */ }
        }
        paintQuiz(root);
      };
    });
    const next = root.querySelector("#pron-next");
    if (next) next.onclick = () => { qIndex += 1; answered = null; paintQuiz(root); };
  }

  return { html, bind: bindQuiz, getIndex: () => qIndex };
}
