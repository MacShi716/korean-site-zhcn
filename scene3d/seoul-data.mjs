// 第八轮：3D 首尔街景的纯数据与纯逻辑（不依赖 three.js / DOM，可在 Node 单测）。
// 所有韩语句子、中文释义、发音提示与小贴士均为本站原创编写。

export const SEOUL3D_FAVS_KEY = "koreanSite_seoul3d_favs_v1";
export const SEOUL3D_LIGHT_KEY = "koreanSite_seoul3d_light_v1";
export const SEOUL3D_LIGHT_MODES = ["day", "dusk", "night"];
export const SEOUL3D_LANDMARK_IDS = ["hanok", "cafe", "convenience", "subway"];

/** 场景布局（世界坐标，道路沿 x 轴，北侧 z<0 为地标建筑）。 */
export const SEOUL3D_LANDMARKS = [
  {
    id: "hanok",
    placeId: "hanok",
    icon: "🏯",
    ko: "한옥",
    name: { zh: "韩屋", ko: "한옥", en: "Hanok" },
    pos: { x: -4.6, z: -4.75 },
    box: { min: [-7.1, 0, -6.5], max: [-2.1, 2.9, -3.0] },
    labelY: 3.0,
    view: { tx: -4.6, ty: 1.2, tz: -4.6, theta: 0.18, phi: 1.02, radius: 7.2 },
    phrases: [
      { id: "hanok-1", ko: "여기서 사진 찍어도 돼요?", zh: "这里可以拍照吗？", pron: "yeo-gi-seo sa-jin jji-geo-do dwae-yo?（찍어도 读作 [찌거도]）", tip: "韩屋村里常有居民生活，拍照前先问一句，说话也放轻一点。" },
      { id: "hanok-2", ko: "입장료가 얼마예요?", zh: "门票多少钱？", pron: "ip-jang-nyo-ga eol-ma-ye-yo?（입장료 读作 [입짱뇨]）", tip: "买票、问价通用句式：「名词 + 이/가 얼마예요?」。" },
      { id: "hanok-3", ko: "한복 대여는 어디서 해요?", zh: "在哪里租韩服？", pron: "han-bok dae-yeo-neun eo-di-seo hae-yo?", tip: "租韩服前先问清能穿几个小时、要不要押金。" },
      { id: "hanok-4", ko: "신발을 벗어야 해요?", zh: "需要脱鞋吗？", pron: "sin-ba-reul beo-seo-ya hae-yo?（连读：신발을 → [신바를]）", tip: "进韩屋室内一般要脱鞋，脱下后把鞋头朝外摆整齐。" },
      { id: "hanok-5", ko: "이 집은 언제 지어졌어요?", zh: "这座房子是什么时候建的？", pron: "i ji-beun eon-je ji-eo-jyeo-sseo-yo?", tip: "跟讲解员或店主聊天时用，对方通常很乐意介绍。" },
    ],
  },
  {
    id: "cafe",
    placeId: "cafe",
    icon: "☕",
    ko: "카페",
    name: { zh: "霓虹咖啡馆", ko: "카페", en: "Neon café" },
    pos: { x: 0.3, z: -4.3 },
    box: { min: [-1.2, 0, -5.5], max: [1.9, 2.6, -2.4] },
    labelY: 2.75,
    view: { tx: 0.3, ty: 1.2, tz: -3.8, theta: -0.06, phi: 1.04, radius: 6.2 },
    phrases: [
      { id: "cafe-1", ko: "아이스 아메리카노 한 잔 주세요.", zh: "请给我一杯冰美式。", pron: "a-i-seu a-me-ri-ka-no han jan ju-se-yo.", tip: "口语里冰美式常缩成「아아」，一年四季都很多人点。" },
      { id: "cafe-2", ko: "여기서 드시고 가세요?", zh: "在这儿喝还是带走？（店员问）", pron: "yeo-gi-seo deu-si-go ga-se-yo?", tip: "堂食回答「먹고 갈게요」，外带回答「포장해 주세요」。" },
      { id: "cafe-3", ko: "포장해 주세요.", zh: "请帮我打包（外带）。", pron: "po-jang-hae ju-se-yo.", tip: "「테이크아웃이요」也能听懂，两种说法都很常用。" },
      { id: "cafe-4", ko: "샷 추가해 주세요.", zh: "请加一份浓缩（加 shot）。", pron: "syat chu-ga-hae ju-se-yo.", tip: "想要淡一点就说「연하게 해 주세요」。" },
      { id: "cafe-5", ko: "와이파이 비밀번호가 뭐예요?", zh: "Wi-Fi 密码是多少？", pron: "wa-i-pa-i bi-mil-beon-ho-ga mwo-ye-yo?", tip: "先看看小票或墙上的提示，很多店会把密码写在那里。" },
    ],
  },
  {
    id: "convenience",
    placeId: "convenience",
    icon: "🏪",
    ko: "편의점",
    name: { zh: "24h 便利店", ko: "24시 편의점", en: "24h store" },
    pos: { x: 3.9, z: -4.3 },
    box: { min: [2.4, 0, -5.4], max: [5.4, 2.0, -2.4] },
    labelY: 2.15,
    view: { tx: 3.9, ty: 1.0, tz: -3.8, theta: -0.22, phi: 1.04, radius: 6.0 },
    phrases: [
      { id: "conv-1", ko: "봉투 필요하세요?", zh: "需要袋子吗？（店员问）", pron: "bong-tu pi-ryo-ha-se-yo?", tip: "要就说「네, 하나 주세요」，不要就说「아니요, 괜찮아요」。" },
      { id: "conv-2", ko: "이거 데워 주실 수 있어요?", zh: "能帮我把这个热一下吗？", pron: "i-geo de-wo ju-sil su i-sseo-yo?", tip: "不少便利店有自助微波炉，问之前可以先找找。" },
      { id: "conv-3", ko: "교통카드 충전해 주세요.", zh: "请帮我给交通卡充值。", pron: "gyo-tong-ka-deu chung-jeon-hae ju-se-yo.", tip: "柜台充值一般要付现金，先准备好零钱更省事。" },
      { id: "conv-4", ko: "원 플러스 원 행사예요?", zh: "这是买一送一的活动吗？", pron: "won peul-leo-seu won haeng-sa-ye-yo?", tip: "货架价签上的「1+1」「2+1」就是买一送一、买二送一。" },
      { id: "conv-5", ko: "영수증 드릴까요?", zh: "要小票吗？（店员问）", pron: "yeong-su-jeung deu-ril-kka-yo?", tip: "不需要就说「괜찮아요」，简单又礼貌。" },
    ],
  },
  {
    id: "subway",
    placeId: "subway",
    icon: "🚇",
    ko: "지하철역 입구",
    name: { zh: "地铁入口", ko: "지하철역 입구", en: "Subway exit" },
    pos: { x: -1.8, z: 2.35 },
    box: { min: [-2.8, -1.2, 1.7], max: [-0.6, 2.2, 3.2] },
    labelY: 2.25,
    view: { tx: -1.8, ty: 0.2, tz: 2.35, theta: 0.62, phi: 0.82, radius: 5.4 },
    phrases: [
      { id: "sub-1", ko: "시청역에 가려면 몇 호선을 타야 해요?", zh: "去市厅站要坐几号线？", pron: "si-cheong-yeo-ge ga-ryeo-myeon myeot ho-seo-neul ta-ya hae-yo?", tip: "站牌和车厢里都有线路颜色，跟着颜色走不容易迷路。" },
      { id: "sub-2", ko: "3번 출구가 어디예요?", zh: "3 号出口在哪里？", pron: "sam-beon chul-gu-ga eo-di-ye-yo?", tip: "约朋友常说「3번 출구에서 만나요」（在 3 号出口见）。" },
      { id: "sub-3", ko: "이번 역은 무슨 역이에요?", zh: "这一站是什么站？", pron: "i-beon yeo-geun mu-seun yeo-gi-e-yo?（连读：역은 → [여근]）", tip: "车厢广播会先说韩语再说英语，听到站名就准备下车。" },
      { id: "sub-4", ko: "어디서 갈아타야 해요?", zh: "在哪里换乘？", pron: "eo-di-seo ga-ra-ta-ya hae-yo?", tip: "换乘也叫「환승」，跟着写有「갈아타는 곳」的指示牌走。" },
      { id: "sub-5", ko: "막차가 몇 시예요?", zh: "末班车几点？", pron: "mak-cha-ga myeot si-ye-yo?", tip: "晚上出去玩，回去前先确认一下末班车时间。" },
    ],
  },
];

/** 全景机位：相机绕目标点轨道旋转。theta 绕 y 轴，phi 距天顶角。 */
export const SEOUL3D_OVERVIEW = { tx: 0, ty: 0.6, tz: -1.2, theta: 0.32, phi: 0.98, radius: 15.5 };

/** 三档光影预设：背景/雾、主光与半球光色温强度，以及各类发光体强度。 */
export const SEOUL3D_LIGHT_PRESETS = {
  day: {
    bg: "#bfe2fb", fog: { color: "#cfe7fa", near: 20, far: 46 },
    hemi: { sky: "#e3f2ff", ground: "#8c826d", intensity: 1.15 },
    sun: { color: "#fff3df", intensity: 2.2, pos: [7, 11, 6] },
    ambient: { color: "#ffffff", intensity: 0.35 },
    emissive: { neon: 0.35, lightbox: 0.55, lantern: 0.12, windows: 0.04, lamps: 0.0 },
    points: 0.0, glow: 0.0,
  },
  dusk: {
    bg: "#e8a07f", fog: { color: "#d99079", near: 16, far: 40 },
    hemi: { sky: "#ffbe96", ground: "#4b3a50", intensity: 0.6 },
    sun: { color: "#ff9a5c", intensity: 1.15, pos: [-9, 3.2, 3] },
    ambient: { color: "#ffd6c0", intensity: 0.22 },
    emissive: { neon: 1.5, lightbox: 1.2, lantern: 1.3, windows: 0.65, lamps: 1.1 },
    points: 0.55, glow: 0.55,
  },
  night: {
    bg: "#0b1027", fog: { color: "#0d1430", near: 14, far: 36 },
    hemi: { sky: "#2a3766", ground: "#08080f", intensity: 0.3 },
    sun: { color: "#9cb0ff", intensity: 0.35, pos: [5, 9, -4] },
    ambient: { color: "#6f7fb8", intensity: 0.12 },
    emissive: { neon: 2.8, lightbox: 2.1, lantern: 2.4, windows: 1.2, lamps: 2.2 },
    points: 1.0, glow: 1.0,
  },
};

export const SEOUL3D_LABELS = {
  zh: {
    title: "首尔街景 · 地标实战韩语", light: "光影", day: "☀️ 白天", dusk: "🌇 黄昏", night: "🌃 首尔夜景",
    landmarks: "地标", overview: "🧭 全景", zoomIn: "放大", zoomOut: "缩小",
    hint: "拖动旋转、滚轮或按钮缩放；点 3D 建筑或下面的地标按钮，查看实战韩语。",
    cardTitle: "{name} · 实战韩语", close: "关闭", speak: "🔊 跟读", copy: "📋 复制", fav: "☆ 收藏", faved: "⭐ 已收藏",
    pron: "发音", tip: "小贴士", copied: "📋 已复制：{ko}", copyFail: "复制没成功，长按句子手动复制吧",
    favOn: "⭐ 已收藏这句", favOff: "已取消收藏", favCount: "已收藏 {n} 句",
    fallbackTitle: "首尔街景实战韩语卡", fallbackNote: "当前设备无法显示 3D 画面，点下面的地标也能看实战句子。",
    lightOn: "已切换到{mode}",
  },
  ko: {
    title: "서울 거리 · 랜드마크 실전 한국어", light: "조명", day: "☀️ 낮", dusk: "🌇 노을", night: "🌃 서울 야경",
    landmarks: "랜드마크", overview: "🧭 전체 보기", zoomIn: "확대", zoomOut: "축소",
    hint: "드래그로 회전, 휠이나 버튼으로 확대·축소. 3D 건물이나 아래 버튼을 누르면 실전 표현을 볼 수 있어요.",
    cardTitle: "{name} · 실전 표현", close: "닫기", speak: "🔊 따라 읽기", copy: "📋 복사", fav: "☆ 저장", faved: "⭐ 저장됨",
    pron: "발음", tip: "팁", copied: "📋 복사했어요: {ko}", copyFail: "복사하지 못했어요. 길게 눌러 직접 복사해 주세요",
    favOn: "⭐ 이 문장을 저장했어요", favOff: "저장을 취소했어요", favCount: "{n}문장 저장됨",
    fallbackTitle: "서울 거리 실전 표현 카드", fallbackNote: "이 기기에서는 3D 화면을 볼 수 없어요. 아래 랜드마크를 눌러도 표현을 볼 수 있어요.",
    lightOn: "{mode}(으)로 바꿨어요",
  },
  en: {
    title: "Seoul street · Landmark phrases", light: "Lighting", day: "☀️ Day", dusk: "🌇 Dusk", night: "🌃 Seoul night",
    landmarks: "Landmarks", overview: "🧭 Overview", zoomIn: "Zoom in", zoomOut: "Zoom out",
    hint: "Drag to orbit, scroll or use the buttons to zoom. Tap a 3D building or a landmark button for real-life Korean.",
    cardTitle: "{name} · Real-life Korean", close: "Close", speak: "🔊 Shadow", copy: "📋 Copy", fav: "☆ Save", faved: "⭐ Saved",
    pron: "Pronunciation", tip: "Tip", copied: "📋 Copied: {ko}", copyFail: "Copy failed. Long-press the sentence to copy it",
    favOn: "⭐ Saved this sentence", favOff: "Removed from saved", favCount: "{n} saved",
    fallbackTitle: "Seoul street phrase cards", fallbackNote: "3D can't be shown on this device. Tap a landmark below to see the phrases.",
    lightOn: "Switched to {mode}",
  },
};

export function seoulLabel(lang, key, vars) {
  const table = SEOUL3D_LABELS[lang] || SEOUL3D_LABELS.zh;
  let s = table[key] != null ? table[key] : (SEOUL3D_LABELS.zh[key] || key);
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
  return s;
}

export function getLandmark(id) {
  return SEOUL3D_LANDMARKS.find((l) => l.id === id) || null;
}

export function allPhrases() {
  return SEOUL3D_LANDMARKS.flatMap((l) => l.phrases.map((p) => ({ ...p, landmark: l.id })));
}

/** 校验地标数据：4 个地标、每个 3–5 句，字段齐全、韩文含谚文、中文含汉字、id 唯一。 */
export function validateSeoulLandmarks(list = SEOUL3D_LANDMARKS) {
  const errors = [];
  if (!Array.isArray(list) || list.length < 4) errors.push("need >= 4 landmarks");
  const ids = new Set();
  for (const l of list || []) {
    if (!SEOUL3D_LANDMARK_IDS.includes(l.id)) errors.push("unknown landmark " + l.id);
    const n = Array.isArray(l.phrases) ? l.phrases.length : 0;
    if (n < 3 || n > 5) errors.push(l.id + " phrase count " + n);
    for (const p of l.phrases || []) {
      if (ids.has(p.id)) errors.push("dup id " + p.id);
      ids.add(p.id);
      if (!/[\uAC00-\uD7A3]/.test(p.ko || "")) errors.push(p.id + " ko");
      if (!/[\u4e00-\u9fff]/.test(p.zh || "")) errors.push(p.id + " zh");
      if (!(p.pron && p.pron.length >= 4)) errors.push(p.id + " pron");
      if (!(p.tip && /[\u4e00-\u9fff]/.test(p.tip))) errors.push(p.id + " tip");
    }
  }
  return errors;
}

export function sanitizeLightMode(mode) {
  return SEOUL3D_LIGHT_MODES.includes(mode) ? mode : null;
}

/** 没有记住偏好时按本地时间给出合理默认：6–17 点白天，17–19 点黄昏，其余夜景。 */
export function defaultLightMode(date = new Date()) {
  const h = date.getHours();
  if (h >= 6 && h < 17) return "day";
  if (h >= 17 && h < 19) return "dusk";
  return "night";
}

export function readLightMode(storageGet, date) {
  let saved = null;
  try { saved = sanitizeLightMode(storageGet(SEOUL3D_LIGHT_KEY)); } catch { saved = null; }
  return saved || defaultLightMode(date);
}

export function writeLightMode(storageSet, mode) {
  const m = sanitizeLightMode(mode);
  if (m) { try { storageSet(SEOUL3D_LIGHT_KEY, m); } catch { /* 存不了就算了 */ } }
  return m;
}

export function readSeoulFavs(storageGet) {
  try {
    const raw = storageGet(SEOUL3D_FAVS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    const valid = new Set(allPhrases().map((p) => p.id));
    return Array.isArray(arr) ? [...new Set(arr.filter((id) => typeof id === "string" && valid.has(id)))] : [];
  } catch {
    return [];
  }
}

/** 切换收藏状态，返回 { favs, on }。 */
export function toggleSeoulFav(storageGet, storageSet, phraseId) {
  const favs = readSeoulFavs(storageGet);
  const i = favs.indexOf(phraseId);
  let on;
  if (i >= 0) { favs.splice(i, 1); on = false; } else { favs.push(phraseId); on = true; }
  try { storageSet(SEOUL3D_FAVS_KEY, JSON.stringify(favs)); } catch { /* ignore */ }
  return { favs, on };
}

export function easeInOutCubic(u) {
  const x = Math.min(1, Math.max(0, u));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** 两个机位之间插值；theta 走最短角度。 */
export function lerpView(a, b, u) {
  const e = easeInOutCubic(u);
  let dTheta = b.theta - a.theta;
  while (dTheta > Math.PI) dTheta -= Math.PI * 2;
  while (dTheta < -Math.PI) dTheta += Math.PI * 2;
  const mix = (p, q) => p + (q - p) * e;
  return { tx: mix(a.tx, b.tx), ty: mix(a.ty, b.ty), tz: mix(a.tz, b.tz), theta: a.theta + dTheta * e, phi: mix(a.phi, b.phi), radius: mix(a.radius, b.radius) };
}

/** 射线（origin + t·dir）与轴对齐盒相交，返回最近 t 或 null。用于点选地标，不额外占 draw call。 */
export function rayBoxDistance(origin, dir, min, max) {
  let tmin = -Infinity;
  let tmax = Infinity;
  for (let k = 0; k < 3; k += 1) {
    const o = origin[k];
    const d = dir[k];
    if (Math.abs(d) < 1e-9) {
      if (o < min[k] || o > max[k]) return null;
    } else {
      let t1 = (min[k] - o) / d;
      let t2 = (max[k] - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  if (tmax < 0) return null;
  return tmin >= 0 ? tmin : tmax;
}
