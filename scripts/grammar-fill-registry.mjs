/**
 * Authoritative fill-in-the-blank drills. `accept` lists ONLY valid answers.
 * If accept.length > 2, set acceptNote explaining each variant.
 */

/** @type {Record<string, { promptZh: string, answer: string, accept: string[], acceptNote?: string }>} */
export const GRAMMAR_FILL_REGISTRY = {
  "gp01-ex3": {
    promptZh: "无收音名词「雨」作主语：비 ___ 와요。",
    answer: "가",
    accept: ["가"],
  },
  "gp02-ex3": {
    promptZh: "有收音名词「水」作主语：물 ___ 맑아요。",
    answer: "이",
    accept: ["이"],
  },
  "gp03-ex3": {
    promptZh: "无收音宾语：편지 ___ 써요。",
    answer: "를",
    accept: ["를"],
  },
  "gp04-ex3": {
    promptZh: "居住地点：서울 ___ 살아요。",
    answer: "에",
    accept: ["에"],
  },
  "gp05-ex2": {
    promptZh: "从公交站下来：버스 정류장 ___ 내렸어요。",
    answer: "에서",
    accept: ["에서"],
  },
  "gp05-ex3": {
    promptZh: "在家（存在）：집 ___ 있어요。",
    answer: "에",
    accept: ["에"],
  },
  "gp06-ex3": {
    promptZh: "用韩语说：한국어 ___ 말해요。",
    answer: "로",
    accept: ["로"],
  },
  "gp07-ex3": {
    promptZh: "和弟弟玩：동생 ___ 놀아요。",
    answer: "이랑",
    accept: ["이랑", "랑"],
    acceptNote: "有收音名词常写作 동생이랑；랑 是同一助词的短形。",
  },
  "gp08-ex2": {
    promptZh: "也想喝咖啡：커피 ___ 마시고 싶어요。",
    answer: "도",
    accept: ["도"],
  },
  "gp09-ex2": {
    promptZh: "仅今天休息：오늘 ___ 쉬어요。",
    answer: "만",
    accept: ["만"],
  },
  "gp11-ex2": {
    promptZh: "公司的工作：회사 ___ 일。",
    answer: "의",
    accept: ["의"],
  },
  "gp12-ex2": {
    promptZh: "对妈妈说：엄마 ___ 말했어요。",
    answer: "한테",
    accept: ["한테", "에게"],
    acceptNote: "한테 口语；에게 稍正式，均表「对（人）」。",
  },
  "gp13-ex3": {
    promptZh: "形容词 좋다 的 해요体接尾：좋 ___。",
    answer: "아요",
    accept: ["아요"],
  },
  "gp14-ex3": {
    promptZh: "반갑다 的 합쇼体：만나서 반갑 ___。",
    answer: "습니다",
    accept: ["습니다"],
  },
  "gp15-ex2": {
    promptZh: "学习然后睡：공부 ___ 자요。",
    answer: "하고",
    accept: ["하고"],
  },
  "gp16-ex2": {
    promptZh: "小但贵：작 ___ 비싸요。",
    answer: "지만",
    accept: ["지만"],
  },
  "gp17-ex2": {
    promptZh: "因为饿（-니까）：배고프 ___ 밥 먹어요。",
    answer: "니까",
    accept: ["니까"],
  },
  "gp17-ex3": {
    promptZh: "因为累（-아서）：피곤해 ___ 집에 갔어요。",
    answer: "서",
    accept: ["서"],
  },
  "gp18-ex3": {
    promptZh: "因为下雨，请带伞：비가 오 ___ 우산을 가져가세요。",
    answer: "니까",
    accept: ["니까"],
  },
  "gp19-ex2": {
    promptZh: "打电话或发短信：전화 ___ 문자 보내 주세요。",
    answer: "하거나",
    accept: ["하거나"],
  },
  "gp20-ex2": {
    promptZh: "读读看：한번 읽어 ___。",
    answer: "봐요",
    accept: ["봐요"],
  },
  "gp22-ex1": {
    promptZh: "먹다 过去（해요体或합쇼体，写整句或词尾均可）",
    answer: "먹었어요",
    accept: ["먹었어요", "먹었습니다"],
    acceptNote: "먹었어요（해요体）与 먹었습니다（합쇼体）均正确。",
  },
  "gp22-ex2": {
    promptZh: "昨天学习了（해요体词尾）：어제 공부했 ___。",
    answer: "어요",
    accept: ["어요"],
  },
  "gp23-ex2": {
    promptZh: "会去韩国：저는 한국에 ___。",
    answer: "갈 거예요",
    accept: ["갈 거예요"],
  },
  "gp24-ex2": {
    promptZh: "正在打电话：지금 전화 ___。",
    answer: "하고 있어요",
    accept: ["하고 있어요"],
  },
  "gp25-ex1": {
    promptZh: "老师来了（主语标记，口语）：___ 오세요。",
    answer: "선생님이",
    accept: ["선생님이", "선생님께서"],
    acceptNote: "선생님이 日常；선생님께서 更郑重，皆表尊敬主语。",
  },
  "gp25-ex3": {
    promptZh: "奶奶（尊敬主语）：할머니 ___ 건강하세요。",
    answer: "께서",
    accept: ["께서"],
  },
  "gp26-ex2": {
    promptZh: "教授讲课（尊敬主语）：교수님 ___ 강의하십니다。",
    answer: "께서",
    accept: ["께서"],
  },
  "gp27-ex2": {
    promptZh: "주다 的请求形：请写「请给我水」的韩语句子。",
    answer: "물 좀 주세요",
    accept: ["물 좀 주세요", "물 주세요"],
  },
  "gp30-ex2": {
    promptZh: "要吃的东西：먹을 ___。",
    answer: "것",
    accept: ["것", "거"],
    acceptNote: "것 较正式；거 为口语缩略，均指「东西」。",
  },
  "gp31-ex2": {
    promptZh: "想看电影：영화를 보 ___ 싶어요。",
    answer: "고",
    accept: ["고"],
  },
  "gp32-ex2": {
    promptZh: "不会开车：운전할 ___ 없어요。",
    answer: "수",
    accept: ["수"],
  },
  "gp33-ex2": {
    promptZh: "现在得出发：지금 출발 ___ 해요。",
    answer: "해야",
    accept: ["해야"],
  },
  "gp34-ex2": {
    promptZh: "有钱的话去旅行：돈이 있 ___ 여행 갈 거예요。",
    answer: "으면",
    accept: ["으면"],
  },
  "gp36-ex2": {
    promptZh: "考试前努力学习了：시험 ___ 열심히 공부했어요。",
    answer: "보기 전에",
    accept: ["보기 전에", "전에"],
    acceptNote: "시험 보기 전에 完整；시험 전에 同样表示「考试之前」。",
  },
  "gp37-ex2": {
    promptZh: "看完电影后去了咖啡厅：영화를 본 ___ 카페에 갔어요。",
    answer: "후에",
    accept: ["후에"],
  },
  "gp38-ex2": {
    promptZh: "请开门：문을 열어 ___。",
    answer: "주세요",
    accept: ["주세요"],
  },
  "gp39-ex2": {
    promptZh: "得知那个消息：그 소식을 알 ___。",
    answer: "게 됐어요",
    accept: ["게 됐어요"],
  },
  "gp40-ex2": {
    promptZh: "请不要吵闹：시끄럽게 하지 ___。",
    answer: "마세요",
    accept: ["마세요"],
  },
  "gp41-ex2": {
    promptZh: "即使难也会继续：어려워 ___ 계속할 거예요。",
    answer: "도",
    accept: ["도"],
  },
  "gp42-ex2": {
    promptZh: "比上月更忙：지난달 ___ 바빠요。",
    answer: "보다",
    accept: ["보다"],
  },
  "gp43-ex2": {
    promptZh: "吃什么好呢：뭐 먹 ___?",
    answer: "을까요",
    accept: ["을까요"],
  },
  "gp44-ex1": {
    promptZh: "正在学习（任选一种口语说法）",
    answer: "공부하고 있어요",
    accept: ["공부하고 있어요", "공부하는 중이에요"],
    acceptNote: "-고 있다 口语；하는 중 也表「在进行」。",
  },
  "gp44-ex2": {
    promptZh: "检修中（公告体）：점검 ___。",
    answer: "중입니다",
    accept: ["중입니다"],
  },
  "gp45-ex2": {
    promptZh: "心情好的时候唱歌：기분이 좋 ___ 노래를 불러요。",
    answer: "을 때",
    accept: ["을 때"],
  },
  "gp46-ex2": {
    promptZh: "为了见朋友出去：친구를 만나 ___ 나갔어요。",
    answer: "려고",
    accept: ["려고"],
  },
  "gp47-ex1": {
    promptZh: "此处禁止吸烟（写一句韩语）",
    answer: "담배를 피우면 안 돼요",
    accept: ["담배를 피우면 안 돼요", "여기서 담배를 피우지 마세요"],
    acceptNote: "하면 안 돼요 表规定；지 마세요 表直接劝阻，语义均符合「禁止吸烟」。",
  },
  "gp47-ex2": {
    promptZh: "不可以拍照：사진을 찍 ___。",
    answer: "으면 안 돼요",
    accept: ["으면 안 돼요"],
  },
  "gp48-ex3": {
    promptZh: "学到的东西很多：배운 ___ 많아요。",
    answer: "것이",
    accept: ["것이", "게"],
    acceptNote: "게 是 것이 的口语缩略。",
  },
  "gp49-ex2": {
    promptZh: "过得好吗（非正式）：잘 지내 ___?",
    answer: "니",
    accept: ["니"],
  },
  "gp50-ex3": {
    promptZh: "걷다 → 해요体：걸 ___。",
    answer: "어요",
    accept: ["어요"],
  },
};

/** Add gp17-ex2b for 배고파서 as separate fill - need 3 exercises on gp17 */
export const GP17_EXTRA_FILL = {
  promptZh: "因为饿（-아서）：배고파 ___ 밥 먹어요。",
  answer: "서",
  accept: ["서"],
};

export function applyFillRegistry(pack) {
  for (const point of pack.points) {
    if (point.id === "gp17") {
      const choiceEx = point.exercises.find((e) => e.type === "choice");
      point.exercises = [
        choiceEx,
        { type: "fill", ...GRAMMAR_FILL_REGISTRY["gp17-ex2"] },
        { type: "fill", ...GP17_EXTRA_FILL },
        { type: "fill", ...GRAMMAR_FILL_REGISTRY["gp17-ex3"] },
      ];
      continue;
    }
    point.exercises = point.exercises.map((ex, i) => {
      const id = `${point.id}-ex${i + 1}`;
      if (ex.type !== "fill") return ex;
      const spec = GRAMMAR_FILL_REGISTRY[id];
      if (!spec) throw new Error(`missing fill registry for ${id}`);
      return {
        type: "fill",
        promptZh: spec.promptZh,
        answer: spec.answer,
        accept: spec.accept.slice(),
        ...(spec.acceptNote ? { acceptNote: spec.acceptNote } : {}),
      };
    });
  }
}