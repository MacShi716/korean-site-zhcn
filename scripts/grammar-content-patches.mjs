/**
 * Content and exercise patches applied after POINTS are built in seed-grammar-points.mjs.
 */

function setEx(point, exercises) {
  point.exercises = exercises;
}

export function patchGrammarPoints(points) {
  const byId = Object.fromEntries(points.map((p) => [p.id, p]));

  // --- gp01
  const gp01 = byId.gp01;
  gp01.exercises = [
    choice("「我是学生」主题助词选？", "저는", ["저가", "저을", "저이"]),
    choice("「책」有收音，主题助词？", "책은", ["책는", "책이", "책을"]),
    fill("placeholder", "가", []),
  ];

  const gp02 = byId.gp02;
  gp02.exercises = [
    choice("「朋友来了」主语助词？", "친구가", ["친구이", "친구는", "친구를"]),
    choice("「사과」无收音，主语助词？", "사과가", ["사과이", "사과는", "사과를"]),
    fill("placeholder", "이", []),
  ];

  byId.gp04.exercises = [
    choice("在图书馆学习：도서관___ 공부해요.", "에서", ["에", "을", "와"]),
    choice("两点见面：두 시___ 만나요.", "에", ["에서", "를", "이"]),
    fill("서울___ 살아요。（住）", "에", ["에서"]),
  ];

  byId.gp05.exercises = [
    choice("在家吃饭（动作场所）：집___ 밥을 먹어요.", "에서", ["에", "을", "로"]),
    fill("버스 정류장___ 내렸어요。（从…下来）", "에서", ["에"]),
    fill("집___ 살아요 / 있어요。（居住/存在，에·에서 均可）", "에", ["에서"]),
  ];

  byId.gp06.exercises = [
    choice("往左走（方向）：왼쪽___ 가세요.", "으로", ["로", "에", "를"]),
    choice("用铅笔写（工具）：연필___ 썼어요.", "으로", ["로", "에서", "가"]),
    fill("한국어___ 말해요。（用…说）", "로", ["으로"]),
  ];

  byId.gp07.exercises = [
    choice("사과와 바나나：사과___ 바나나", "와", ["과", "를", "에"]),
    choice("학생과 선생님（有收音）：학생___ 선생님", "과", ["와", "이", "를"]),
    fill("동생___ 놀아요。（和弟弟）", "이랑", ["랑", "과", "하고"]),
  ];

  byId.gp09.exercises = [
    choice("「只等三十分钟」：삼십 분___ 기다려 주세요.", "만", ["도", "를", "에"]),
    fill("오늘___ 쉬어요。（仅今天休息）", "만", ["도"]),
    choice("「我也去」：저___ 가요.", "도", ["만", "를", "은"]),
  ];

  byId.gp10.exercises = [
    choice("까지 表示？", "终点", ["起点", "主语", "宾语"]),
    choice("1월부터 12월까지：起点助词？", "부터", ["까지", "에서", "만"]),
    choice("终点助词？", "까지", ["부터", "에서", "만"]),
  ];

  byId.gp11.explanationZh[2] = "多个「的」可连用，但日常宜简化，如「韩国历史书」不必写成 한국의 역사의 책。";
  byId.gp11.examples[2] = ex("선생님 설명이 좋아요.", "老师的说明很好。");

  byId.gp12.explanationZh[0] = "表示动作涉及的对象（人），类似「对……」。";

  byId.gp12.exercises = [
    choice("给朋友写信：친구___ 편지를 썼어요.", "에게", ["를", "에서", "로"]),
    fill("엄마___ 말했어요。", "한테", ["에게", "께"]),
    choice("宾语助词：선물___ 줬어요.", "을", ["에게", "에", "는"]),
  ];

  byId.gp13.explanationZh[2] = "常表示现在或与语境相符的陈述，语气礼貌。";
  byId.gp13.exercises = [
    choice("하다 的 해요体？", "해요", ["하여요", "하아요", "합니다"]),
    choice("먹다 的 해요体？", "먹어요", ["먹아요", "먹습니다", "먹어"]),
    fill("좋아요。（形容词「好」接尾）", "아요", ["어요"]),
  ];

  byId.gp14.explanationZh[0] = "합쇼体，正式场合、公务、对长辈常用。";

  byId.gp15.explanationZh[2] = "名词并列可用 하고 / 와/과，谓语之间用 -고。";

  byId.gp18.examples[1] = ex("추우니까 따뜻하게 입으세요.", "天冷，请穿暖和点。");
  byId.gp18.examples[2] = ex("제가 할 테니까 걱정하지 마세요.", "我来做，您别担心。");
  byId.gp18.exercises[2] = fill("비가 오___ 우산을 가져가세요。", "니까", ["아서", "고"]);

  byId.gp19.exercises = [
    choice("名词「茶或咖啡」：차___ 커피", "나", ["거나", "고", "를"]),
    fill("전화___ 문자 보내 주세요。", "하거나", ["고", "서"]),
    choice("谓语「看电影或休息」用？", "-거나", ["-와", "-고", "-면"]),
  ];

  byId.gp21.category = "negation";

  byId.gp22.exercises = [
    fill("먹다 过去陈述（해요体或합쇼体）", "먹었어요", ["먹었습니다"]),
    fill("어제 공부했___。（해요体）", "어요", ["습니다"]),
    choice("现在吃：먹___", "어요", ["었어요", "을 거예요", "고"]),
  ];

  byId.gp24.explanationZh = [
    "表示动作正在进行。",
    "前面动词用连接形 -고。",
    "与 -아/어요 相比，更强调「此刻正在」。",
  ];

  byId.gp25.examples[0] = ex("선생님이 오세요.", "老师来了。（敬语陈述）");
  byId.gp25.exercises[0] = fill("老师来了（主语助词，口语/正式均可）", "선생님이", ["선생님께서"]);

  byId.gp27.exercises[1] = fill("placeholder", "물 좀 주세요", []);

  byId.gp28.explanationZh.push("形容词「있다/없다」作定语时常用 있는/없는（如 맛있는）。");
  byId.gp28.exercises = [
    choice("动词「读」修饰「书」：___ 책", "읽는", ["읽은", "읽을", "읽고"]),
    choice("있다/없다 类形容词定语「好吃的」？", "맛있는", ["맛있은", "맛있을", "맛있고"]),
    choice("「要见的人」（将来修饰）？", "만날 사람", ["만나는 사람", "만난 사람", "만나 사람"]),
  ];

  byId.gp29.explanationZh[2] = "形容词 작다→작은、크다→큰；动词过去 본（보다）等。";
  byId.gp29.examples = [
    ex("작은 방", "小的房间"),
    ex("어제 본 영화", "昨天看的电影"),
    ex("큰 집", "大的房子"),
  ];
  byId.gp29.exercises = [
    choice("크다 → 大的房子", "큰 집", ["크는 집", "클 집", "크을 집"]),
    choice("작다 有收音？", "작은", ["작ㄴ", "작는", "작을"]),
    choice("보다 的过去定语：어제 ___ 영화", "본", ["보는", "볼", "봐"]),
  ];

  byId.gp30.exercises = [
    choice("没有要去的地方：갈 ___ 없어요.", "곳", ["거", "게", "때"]),
    fill("먹을 ___（要吃的东西）", "것", ["거"]),
    choice("正在读的书：___ 책", "읽는", ["읽을", "읽은", "읽고"]),
  ];

  byId.gp31.conjugation.zh = "动词 + 고 싶다（+ 해요/합니다 等活用）";

  byId.gp34.topikBand = "I";
  byId.gp34.distinctionZh = "-거든 接在谓语后表条件，后句多为建议/命令；理由说明常用句末 -거든요。-(으)면 表一般条件。";

  byId.gp35.examples[0] = ex("지금 가려는데 비가 와요.", "我正要去，偏偏下雨了。");
  byId.gp35.exercises = [
    choice("-는데 的作用更接近？", "提供背景后再说", ["只表过去", "只表命令", "只表尊敬"]),
    choice("맛있는데 좀 비싸요 的语气？", "委婉转折", ["强硬命令", "纯叙述过去", "无任何转折"]),
    choice("明确「但是」：비싸___ 맛있어요.", "지만", ["는데", "서", "면"]),
  ];

  byId.gp36.exercises[1] = fill("시험 ___ 열심히 공부했어요。", "보기 전에", ["전에", "하기 전에"]);

  byId.gp37.explanationZh = [
    "动词过去修饰形 + 후에。",
    "表示前一动作结束之后。",
    "书面、口语都常见，比 -고 나서 略偏重「阶段之后」。",
  ];

  byId.gp38.examples[0] = ex("도와줘서 고마워요.", "谢谢你帮我。");

  byId.gp39.conjugation.zh = "动词词干 + 게 되다（+-었/았/어요 等）";
  byId.gp39.explanationZh[2] = "直接接动词词干，不用 -아/어。";

  byId.gp44.explanationZh = [
    "书面/公告体「正在……中」，动词修饰 + 중이다。",
    "口语更常说 -고 있다。",
    "标牌、通知常见 공사 중、점검 중；不用于完成体或单纯习惯。",
  ];
  byId.gp44.exercises = [
    fill("placeholder", "공부하고 있어요", []),
    fill("placeholder", "중입니다", []),
    choice("公告体常见词：준비___", "중", ["하고", "면", "서"]),
  ];

  byId.gp45.explanationZh = [
    "表示时间「当……的时候」。",
    "过去常用 -았/었을 때。",
    "一般现在/习惯：한국어를 배울 때 等。",
    "作状语从句放在句首或句中均可。",
  ];
  byId.gp45.exercises = [
    choice("小时候：어렸___", "을 때", ["기 전에", "면", "고"]),
    fill("기분이 좋___ 노래를 불러요。（当心情好时）", "을 때", ["으면"]),
    choice("之前睡觉：자___", "기 전에", ["을 때", "면", "서"]),
  ];

  byId.gp46.examples[1].zh = "为了吃午饭去了餐厅。";

  byId.gp47.exercises[0] = fill("这里禁止吸烟（规则/劝阻均可）", "피우면 안 돼요", ["피우지 마세요"]);

  byId.gp48.conjugation.zh = "관형사형（修饰形）+ 것 / 수 / 때";
  byId.gp48.explanationZh[3] = "前面接动词或形容词的修饰形（관형사형），再接依存名词。";
  byId.gp48.exercises[2] = fill("placeholder", "것이", []);

  byId.gp49.explanationZh = [
    "熟人之间非正式疑问。",
    "-니? 较常用；-냐? 更随意。",
    "对长辈或正式场合用 -세요? / -습니까? 等。",
  ];
  byId.gp49.conjugation.zh = "词干 + 니 / 냐";

  byId.gp50.pattern = "ㅂ 불규칙 · ㄷ 불규칙";
  byId.gp50.title = { zh: "ㅂ不规则·ㄷ不规则", ko: "ㅂ·ㄷ 불규칙 활용", en: "ㅂ/ㄷ irregular conjugation" };
  byId.gp50.exercises = [
    choice("듣다 的 해요体？", "들어요", ["듣어요", "듭니다", "듣습니다"]),
    choice("춥다 的 해요体？", "추워요", ["춥어요", "추아요", "춥어"]),
    fill("걷다 → 걸___。（해요体）", "어요", []),
  ];

  byId.gp17.exercises = [
    choice("饿所以吃：배가 고파___", "서", ["고", "니까", "면"]),
    fill("placeholder", "니까", []),
    fill("placeholder", "서", []),
    fill("placeholder", "서", []),
  ];

  return points;
}

function ex(ko, zh, exampleSource = "site") {
  return { ko, zh, exampleSource };
}

function choice(promptZh, correct, distractors) {
  return { type: "choice", promptZh, correct, distractors };
}

function fill(promptZh, answer, extraVariants = []) {
  const accept = [answer, ...extraVariants].filter((v, i, a) => v != null && a.indexOf(v) === i);
  return { type: "fill", promptZh, answer, accept };
}