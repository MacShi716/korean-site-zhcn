/********************
 * i18n UI strings
 ********************/
const I18N = {
  en: window.__I18N_EN || null,
  ko: window.__I18N_KO || null,
  zh: {
    brandName: "与你同行",
    brandSub: "v0.1",
    nav_about: "简介",
    nav_features: "功能一览",
    nav_login_help: "登录说明",
    nav_ai_help: "AI 说明",
    nav_site_status: "站点说明",
    nav_daily: "每日复习",
    nav_review_hub: "复习",
    reviewTabMistakes: "错题",
    reviewTabToday: "今日",
    nav_favorites: "收藏",
    nav_materials: "学习资料",
    aboutTitle: "简介 · 与你同行",
    aboutIntro: "同行（동행）是汉韩同形同义的汉字词：一起走。本站是一位在你学韩语时与你同行的 AI 伙伴。",
    aboutLearn: "它会与你一起进步——记住你在哪个阶段、哪个部分、错了几次；适配你的母语、目标和水平；并根据你的反馈不断改进。",
    aboutLang: "韩语、中文、英语并排呈现，界面语言可自行选择。",
    aboutFeatures: "功能一览",
    aboutFeatMistakes: "错题本——阶段、部位与次数",
    aboutFeatTopik: "按类型的 TOPIK 分级练习",
    aboutFeatTranslate: "翻译 / 对话练习",
    aboutFeatAi: "AI 对话导师",
    aboutFeatMore: "每日复习、收藏与自学链接",
    loginHelpTitle: "登录说明",
    aiHelpTitle: "AI 说明",
    siteStatusTitle: "站点说明",
    dailyTitle: "每日复习",
    dailyHint: "今日到期的条目。可自选重复次数；优先展示错得最多的部位。",
    dailyStart: "开始今日复习",
    dailyEmpty: "今天没有到期条目。错题与测验结果会进入这里。",
    dailyRepeats: "重复次数",
    dailyGoalTitle: "每日目标 · 打卡",
    dailyGoalHomeHint: "完成今日目标即可记入连续打卡。",
    dailyGoalDailyHint: "选择每天练习几道题或多少分钟；达成目标即算打卡。",
    dailyGoalKind: "目标类型",
    dailyGoalKindQuestions: "题数",
    dailyGoalKindMinutes: "时长（分钟）",
    dailyGoalTarget: "每日目标",
    dailyGoalCustom: "自定义",
    dailyGoalSave: "保存目标",
    dailyGoalProgressQuestions: "{current} / {target} 题",
    progressPercent: "{p}%",
    siteProgressLoading: "加载中",
    dailyGoalProgressMinutes: "{current} / {target} 分钟",
    dailyGoalDone: "今日目标已达成",
    dailyGoalStreakCurrent: "当前连续",
    dailyGoalStreakLongest: "最长记录",
    dailyGoalClear: "清除打卡记录",
    dailyGoalClearConfirm: "确定清除全部打卡与连续天数？此操作不可恢复。",
    dailyGoalClearConfirm2: "再次确认：真的要清除所有每日目标进度和打卡记录吗？",
    dailyGoalSun: "日",
    dailyGoalMon: "一",
    dailyGoalTue: "二",
    dailyGoalWed: "三",
    dailyGoalThu: "四",
    dailyGoalFri: "五",
    dailyGoalSat: "六",
    dailyGoalInlineQuestions: "今日 {current}/{target}",
    dailyGoalInlineMinutes: "今日 {current}/{target} 分钟",
    favTitle: "收藏",
    favHint: "你在翻译页和 AI 对话中加星的句子。可复制或删除。",
    favFromTranslate: "来自翻译",
    favFromAi: "来自 AI 对话",
    favEmpty: "暂无收藏。请在翻译或 AI 对话中点星收藏。",
    favSource: "来源",
    materialsTitle: "学习资料",
    materialsHint: "仅提供自学入口链接，内容在各站点本身。",
    mat_topik_mock: "TOPIK 计时模拟（本站）",
    mat_topik_mock_hint: "原创练习题，成绩仅供参考。打开 ?panel=topik-mock",
    mat_naver_news: "NAVER 新闻 — 韩语新闻阅读",
    mat_naver_dict: "NAVER 词典 — 查韩语词（中文界面）",
    mat_kornorms: "国立国语院语文规范 — 拼写与规范",
    mat_stdict: "标准国语大辞典",
    mat_krdict: "韩国语基础辞典（学习者）",
    mat_papago: "Papago — 翻译练习",
    mat_naver_comic: "NAVER 漫画 — 轻松韩语阅读",
    sample: "示例",
    topicSelect: "主题",
    topic_person: "人称与称呼",
    topic_vocab: "词汇",
    topic_grammar_endings: "语法/词尾",
    topic_particle_topic: "助词",
    topic_speech_level: "敬语体",
    topic_pronunciation: "发音",
    topic_packs: "主题词库",
    vpLoading: "正在载入主题词库…",
    vpLoadFail: "主题词库载入失败，请刷新重试。",
    ovLoading: "正在载入开源分类词库…",
    ovLoadFail: "开源词库载入失败，请刷新重试。",
    browseCatNav: "词库分类导航",
    browseCatPacks: "主题词库（18 套）",
    browseCatNikl: "国语院分级（A/B/C）",
    browseCatWikt: "维基扩展词库（8 类）",
    browseCatTato: "双语例句（Tatoeba）",
    browseCatHsyn: "固有词↔汉字词",
    browseCatDict: "基础词典（7.6 万）",
    noTopicsSelected: "请至少选择一个主题。",
    sortBy: "排序",
    sortCount: "次数",
    sortTopik: "TOPIK 等级",
    sortType: "类型",
    settingsProfile: "学习档案",
    settingsProfileHint: "与首次设置相同的字段，可随时修改，保存在本浏览器。",
    saveProfile: "保存档案",
    nav_browse: "词库",
    nav_hanja_roots: "汉字词根",
    nav_sentence_lab: "造句听写",
    reviewSentenceGo: "去「造句听写」重练这句",
    nav_dialogues: "情景对话",
    nav_survival_cards: "生存速查",
    reviewDialogueGo: "去「情景对话」重练这题",
    nav_nebula: "学习星云",
    nav_practice: "练习",
    nav_dictation: "听写",
    nav_grammar: "语法",
    nav_compose: "选词造句",
    nav_mistakes: "错题",
    nav_review: "错题复习",
    nav_topik_mock: "TOPIK 模考",
    resumeLabel: "上次学到",
    resumeGo: "继续学习",
    resumeDismiss: "收起",
    reviewTitle: "错题复习",
    reviewHint: "练过的题（答对的新词也算）按 1、3、7、14、30、60 天间隔再次出现；答对升一档，答错从 1 天重来，到 60 天后继续循环复习。",
    hangulTabRules: "读音与音变规则",
    todayTitle: "今日学习",
    todayLevel: "推荐起点",
    todayUntested: "还没测水平，先按初级推荐",
    todayStepReview: "到期复习",
    todayStepReviewN: "{n} 个到期",
    todayStepReviewNone: "今天没有到期",
    todayStepWords: "今日新词",
    todayStepGrammar: "今日语法",
    todayStepReading: "今日阅读",
    todayStepHangul: "字母与读音规则",
    todayStart: "开始",
    todayDoneSteps: "完成 {d}/{t} 步",
    todayStepsProgress: "已完成 {d}/{t} 步 · {p}%",
    todayStreak: "连续打卡 {n} 天",
    todayGoal: "今日目标",
    todayPlacement: "10 题水平自测",
    todayRetest: "重新自测",
    todayExpand: "展开",
    todayCollapse: "收起",
    placementTitle: "10 题水平自测",
    placementHint: "原创小测，约 2 分钟。做完马上告诉你从哪开始，结果只存在本机。",
    placementSubmit: "交卷看结果",
    placementNeedAll: "还有题没选",
    placementResult: "答对 {c}/{t} 题",
    placementGo: "按推荐开始",
    placementClose: "退出",
    importModeLabel: "导入方式",
    importModeMerge: "智能合并（推荐，不丢本机记录）",
    importModeOverwrite: "完全覆盖本机记录",
    importMerged: "已合并：新增 {n} 条，本机原有 {k} 条都保留了",
    importOverwriteConfirm: "完全覆盖会用文件替换本机学习记录，确定吗？",
    reviewDueToday: "今日待复习 {n} 道",
    reviewEmpty: "今天没有到期的错题。继续练习，到期后会出现在这里。",
    reviewStart: "开始复习",
    reviewNext: "下一题",
    reviewCheck: "核对",
    reviewStoredFrom: "来源：{panel}",
    reviewUnsupported: "此题暂无法在复习里重做，可跳过或回对应面板练习。",
    nav_settings: "设置",
    nav_ai: "AI 导师",
    meaningShow: "显示释义:",
    meaningEN: "英语",
    meaningZH: "中文",
    meaningKO: "韩语",
    leftCount: "剩余 {n}",
    estimateLevel: "教学估计",
    browseTitle: "词库",
    browseHint: "内置教学条目，以及官方《韩国语基础词典》。词典需搜索，词卡分页显示。",
    hanjaRootsTitle: "汉字词根记忆",
    hanjaRootsHint: "共用同一汉字的词归为一组；仅展示至少 2 个词共用的词根。",
    hanjaRootSearchPh: "汉字、读音或韩语词",
    hanjaNoResult: "没找到「{q}」相关的词根，换个汉字、读音或韩语词试试。",
    hanjaRootReading: "读音",
    hanjaRootCharZh: "字义（中文）",
    hanjaRootZhFromKrdict: "单字中文释义来自《韩国语基础词典》（CC BY-SA 2.0 KR）。",
    hanjaUnihanNote: "若有英文释义，来自 Unicode Unihan kDefinition。",
    hanjaPracticeBtn: "词根练习",
    hanjaRootWordCount: "{n} 个词",
    pmHanjaPickWord: "词根选词",
    pmHanjaPickRoot: "选词根",
    hanjaPackLoading: "正在加载词根数据…",
    hanjaPackError: "词根数据加载失败。",
    hanjaLoadMore: "加载更多",
    filterCategory: "分类",
    filterRegister: "语域",
    filterDiff: "TOPIK 等级",
    all: "全部",
    cat_pronoun: "代词",
    cat_honorific: "敬语/半语",
    cat_particle: "助词形态",
    cat_title: "称呼（代替「你」）",
    cat_job_suffix: "职业后缀",
    cat_noun: "名词",
    cat_verb: "动词",
    cat_adjective: "形容词",
    cat_adverb: "副词",
    cat_number: "数词",
    cat_determiner: "指示词",
    cat_conjunction: "连词",
    cat_interjection: "感叹词",
    cat_expression: "常用表达",
    krdictTitle: "韩国语基础词典",
    krdictHint: "检索并筛选官方词典。词卡按页加载，不会一次画出全部条目。",
    dictSearch: "搜索词库",
    dictSearchPh: "韩语词形、中文释义或汉字",
    dictLevel: "等级",
    dictPos: "品词",
    dictUnit: "条目种类",
    dictLoading: "正在载入词库…",
    dictLoadError: "无法载入词库数据。请确认 dict 文件夹与本页面在同一目录。",
    dictNoResult: "没有符合条件的条目。",
    dictNeedQuery: "输入关键词即可检索全库，结果分页显示。",
    dictPage: "第 {n} / {m} 页",
    dictPrev: "上一页",
    dictNext: "下一页",
    dictCount: "{n} 条",
    dictBrowseHint: "按韩语字母排列。默认先显示初级词汇，其余等级请改筛选或搜索。词缀（如 -가）要搜索或改选种类才会出现。",
    dictCreditBefore: "词库文本来自",
    dictCreditMid: "，协议为",
    dictCreditAfter: "。仅使用文本，不含官方发音、图片或视频。",
    composeSearchHint: "请先搜索再勾选词语。不会一次列出全部词条。",
    level_all: "全部等级",
    level_초급: "初级",
    level_중급: "中级",
    level_고급: "高级",
    level_없음: "无等级",
    level_none: "无等级",
    pos_all: "全部品词",
    pos_명사: "名词",
    pos_동사: "动词",
    pos_형용사: "形容词",
    pos_부사: "副词",
    pos_관형사: "冠词/指示",
    pos_대명사: "代词",
    pos_감탄사: "感叹词",
    pos_수사: "数词",
    pos_조사: "助词",
    pos_접사: "词缀",
    pos_어미: "词尾",
    pos_none: "无品词",
    unit_all: "全部种类",
    unit_단어: "单词",
    unit_관용구: "惯用句",
    unit_구: "短语",
    unit_속담: "俗语",
    "pos_의존 명사": "依存名词",
    "pos_보조 동사": "辅助动词",
    "pos_보조 형용사": "辅助形容词",
    "pos_품사 없음": "无品词",
    "unit_문법‧표현": "语法／表达",
    reg_daily: "日常口语",
    reg_written: "书面语",
    reg_news: "新闻",
    diff: "TOPIK",
    hanja: "汉字",
    example: "例句",
    tapReveal: "点击显示",
    itemsCount: "{n} 条",
    practiceTitle: "练习",
    practiceHint: "测验与重复；错题会记入错题本。",
    startQuiz: "开始测验",
    dailyReview: "今日复习队列",
    fieldsShow: "显示字段",
    field_ko: "韩语",
    field_en: "英语",
    field_zh: "中文",
    field_hanja: "汉字",
    field_example: "例句",
    repeatDefault: "每条默认重复次数",
    repeatThis: "本条重复次数",
    next: "下一题",
    check: "检查",
    skip: "跳过",
    correct: "正确！",
    incorrect: "不对",
    finished: "本轮结束",
    score: "得分",
    chooseMeaning: "这是什么意思？",
    typeKorean: "请输入韩语",
    spellHint: "请用释义作提示",
    stage_recognition: "辨认",
    stage_spelling: "拼写",
    stage_listening: "听力",
    stage_usage: "类型",
    practiceTypes: "练习类型",
    noTypesSelected: "请至少选择一种类型（日常 / 书面 / 新闻）。",
    typeQuestion: "这句话属于哪种类型？",
    estimated: "估定",
    part_syllable: "音节",
    part_ending: "词尾",
    part_particle: "助词",
    part_other: "其他",
    part_unknown: "未知",
    dictTitle: "听写",
    dictHint: "用韩语(ko-KR)朗读，听写输入。错误会记入错题本。",
    play: "播放",
    replay: "重播",
    submit: "提交",
    noKoVoice: "本设备未找到韩语(ko-KR)语音。听写朗读不可用——可点开提示后练习输入。",
    showHint: "显示答案提示",
    hideHint: "隐藏提示",
    grammarTitle: "语法句型",
    grammarHint: "核心句型释义与例句。可写自己的例句（本地保存）。",
    grammarShortTitle: "语法短讲解",
    grammarShortHint: "TOPIK I～II 常用语法：中文简要说明、接法、易混辨析、可朗读例句与小练习（进度存本机）。",
    grammarSearchPlaceholder: "搜索中文或韩文…",
    grammarTopikI: "TOPIK I",
    grammarTopikII: "TOPIK II",
    grammarExplain: "说明",
    grammarConjugation: "接法",
    grammarDistinction: "易混辨析",
    grammarExamples: "例句",
    grammarPractice: "小练习",
    grammarExCheck: "检查",
    grammarExCorrect: "对了",
    grammarExWrong: "还不太对，再试一次",
    grammarFillPlaceholder: "填写答案",
    grammarPointCount: "共 {n} 个语法点",
    grammarNoResults: "没有匹配的语法点。",
    grammarLoading: "正在加载语法讲解…",
    grammarLoadError: "语法资料加载失败，请刷新页面。",
    grammarKrdictNote: "部分例句参考国立国语院《韩国语基础词典》（CC BY-SA 2.0 KR）义项改写，非商业教材原文。",
    grammarKrdictEx: "参考 krdict",
    yourExamples: "我的例句",
    saveExample: "保存例句",
    composeTitle: "选词造句",
    composeHint: "从词库勾选词语，用韩语写出句子，保存在本机。不会上传。",
    composePick: "选择词语",
    composeSearch: "搜索词语",
    composeWrite: "我的句子（韩语）",
    composePlaceholder: "用所选词语写一句韩语。",
    composeSave: "保存句子",
    composeNeedWords: "请先勾选至少一个词语。",
    composeNeedText: "请先写句子。",
    composeMissing: "句子里可能没有包含全部所选词语，仍可保存。",
    composeSavedList: "已保存的句子",
    composeEmpty: "还没有保存的句子。",
    composeWordsLabel: "词语",
    delete: "删除",
    saved: "已保存",
    mistakesTitle: "错题本",
    mistakesHint: "每次答错都会记录。复习优先排最常错的。",
    filterStage: "阶段",
    filterPart: "错误部分",
    count: "次数",
    lastAt: "最近",
    fixTag: "修正标签",
    reviewMissed: "优先复习错题",
    clearMistakes: "清空错题",
    confirmClear: "确定清空全部错题记录？",
    emptyMistakes: "还没有错题 — 很棒！",
    settingsTitle: "设置与进度",
    settingsHint: "所有数据只存在本浏览器（localStorage），不会上传。",
    exportProgress: "导出进度 JSON",
    importProgress: "导入进度 JSON",
    importOk: "导入成功",
    importFail: "导入失败 — 请检查 JSON",
    resetProgress: "重置进度",
    confirmReset: "重置练习进度、例句与设置？（保留错题）",
    topikNote: "TOPIK 目标：未设置 · 学习者身份：未设置",
    privacy: "隐私：仅 localStorage。清除浏览器数据前请先导出。",
    aiTitle: "AI 导师",
    aiPlaceholder: "稍后推出",
    aiDesc: "用文字或语音练习自然的韩语对话。聊天需要付费会员，购买尚未接入。",
    aiFilter: "筛选",
    aiReset: "重置",
    aiVendor: "供应商",
    aiAllVendors: "全部供应商",
    aiTokenGroup: "可用令牌分组",
    aiAllGroups: "全部分组",
    aiBilling: "计费类型",
    aiAllBilling: "全部类型",
    aiBillingUsage: "按量计费",
    aiBillingPerCall: "按次计费",
    aiTags: "标签",
    aiAllTags: "全部标签",
    aiEndpoint: "端点类型",
    aiAllEndpoints: "全部端点",
    aiModels: "模型",
    aiNoModels: "没有符合筛选的模型",
    aiPricePending: "价格待服务器提供",
    aiSelected: "已选",
    aiNewChat: "新对话",
    aiClearChat: "清空",
    aiSaveLocal: "保存到本地",
    aiSaveTxt: "保存为 .txt",
    aiSaveJson: "保存为 .json",
    aiCopyAll: "复制为纯文本",
    aiCopyMsg: "复制",
    aiCopied: "已复制",
    aiInputPh: "用韩语、中文或英文输入...（Enter 发送，Shift+Enter 换行）",
    aiSend: "发送",
    aiEmpty: "先用韩语打个招呼吧。可以问「怎么说」，再把它用进句子里。",
    aiNotConnected: "导师接口尚未配置。",
    aiSending: "发送中...",
    aiErr: "请求失败",
    aiYou: "我",
    aiBot: "导师",
    aiTutorTag: "韩语口语练习",
    aiMembershipNote: "导师聊天需要付费会员。AI 额度通过会员购买或激活码兑换，和站点学习能量分开。",
    aiPracticeFree: "站内其他练习无需登录或会员，照常可用。",
    aiLoginRequired: "请用真实账号登录后再使用导师。登录/注册入口在页面顶部。",
    aiSignIn: "登录 / 注册",
    aiMembershipRequired: "要充会员才能聊天。购买尚未接入。",
    aiQuotaExhausted: "AI 额度不足，需要通过会员购买额度（不是站点学习能量）。购买尚未接入。",
    aiMembershipUnconfigured: "服务器尚未配置会员或 AI 额度存储，导师暂时无法回复。",
    aiAiUnconfigured: "服务器尚未配置 AI 服务，导师暂时无法回复。",
    aiServerNotReady: "导师暂时不可用。",
    aiGuideTitle: "练习方式",
    aiGuide1: "用韩语把对话继续下去。",
    aiGuide2: "先问一个说法，再用自己的句子说出来。",
    aiGuide3: "简短具体地纠正，然后再试一次。说对了会表扬并继续追问。",
    aiGuide4: "回复像普通聊天一样简短。",
    aiAutoSpeakOn: "自动朗读：开",
    aiAutoSpeakOff: "自动朗读：关",
    aiSpeakMsg: "朗读",
    aiMic: "说话",
    aiMicUnsupported: "当前浏览器不支持语音识别，仍可打字输入。",
    aiListening: "正在听...",
    aiMicOff: "麦克风已停止或权限被拒绝。",
    aiSttLang: "语音识别语言",
    aiQuotaRemaining: "剩余 AI 额度：{n}",
    aiSignedIn: "已登录。服务器会校验会话和会员状态。",
    aiNotSignedIn: "尚未登录。登录前导师聊天保持锁定。",
    aiMembershipGap: "购买后凭激活码在下方即时开通会员与 AI 额度。",
    aiMembershipTitle: "会员与 AI 额度",
    aiPilotTag: "激活码内测",
    aiStatusMember: "当前状态：会员（剩余 AI 额度：{n}）",
    aiStatusFree: "当前状态：未开通会员（剩余 AI 额度：{n}）",
    aiStatusChecking: "正在查询会员状态...",
    aiStatusUnavailable: "会员状态暂不可用，请稍后再试。",
    aiStatusRefresh: "刷新额度",
    aiPlansHeading: "参考档位（试运行 · 激活码兑换）",
    aiPlanStarter: "体验包 · ¥9.9",
    aiPlanStarterDesc: "50 次 AI 陪练额度",
    aiPlanMonthly: "月卡 · ¥29",
    aiPlanMonthlyDesc: "200 次 AI 陪练额度 + 学习积分双倍",
    aiPlanTerm: "学期包 · ¥79",
    aiPlanTermDesc: "700 次 AI 陪练额度",
    aiRedeemHeading: "兑换激活码",
    aiRedeemPlaceholder: "输入激活码（如 DH-XXXX-XXXX-XXXX）",
    aiRedeemBtn: "立即兑换",
    aiRedeeming: "兑换中...",
    aiRedeemSuccess: "兑换成功！已增加 {added} 次 AI 额度，当前剩余 {remaining} 次。",
    aiRedeemLoginFirst: "请先登录真实账号，再兑换激活码。",
    aiRedeemInvalid: "激活码格式不正确，应为 DH-XXXX-XXXX-XXXX。",
    aiRedeemNotFound: "未找到该激活码，请核对后重试。",
    aiRedeemUsed: "该激活码已被使用。",
    aiRedeemExpired: "该激活码已过期。",
    aiRedeemRateLimited: "尝试过于频繁，请稍后再试。",
    aiDailyCapReached: "今日全站 AI 调用已达防超支上限，请明天再试。",
    aiOpenMembership: "前往 AI 导师查看会员与兑换",
    aiHistoryLocal: "聊天记录只保存在本机。",
    aiNoFakeReply: "没有生成导师回复。",
    retCheckinTitle: "7 天打卡",
    retStreakSummary: "连续 {cur} 天 · 最长 {max} 天",
    retCheckedIn: "已打卡",
    retNotChecked: "未打卡",
    retContinueBtn: "继续上次学习",
    retDueBadge: "待复习 {n} 题",
    retMilestonesTitle: "学习成就",
    retMilestonesCount: "已解锁 {n}/{total}",
    retMsFirstCheckin: "首日打卡",
    retMsStreak3: "连续 3 天",
    retMsCorrect20: "答对 20 题",
    retMsQuizPerfect: "词库测验满分",
    retMsWords10: "解锁 10 词",
    retMsSeoul3d: "探索首尔 3D",
    askAiMemberBtn: "问 AI 老师（会员）",
    askAiWordPrompt: "请帮我讲解韩语「{ko}」（{meaning}）的常见用法、自然例句和容易用错的地方。",
    askAiSentencePrompt: "请帮我拆解这句韩语「{ko}」的语法、敬语语气，并给我 2 个地道替换表达。",
    aiCompareTitle: "免费学习 vs 会员 AI 辅导",
    aiCompareFreeTitle: "免费功能（永久零门槛）",
    aiCompareFree1: "全站词库、词典与真人发音",
    aiCompareFree2: "生存卡、3D 首尔、每日练习与错题复习",
    aiCompareFree3: "7 天打卡连胜与学习成就里程碑",
    aiCompareMemberTitle: "会员 AI 辅导（专享）",
    aiCompareMember1: "一对一韩语造句批改与自然改写",
    aiCompareMember2: "敬语 / 口语语气对比与地道替换",
    aiCompareMember3: "错题逐词拆解 + 旅游/点餐情景模拟",
    aiDemoTitle: "看看会员 AI 老师怎么改你的韩语句子",
    aiDemoBadge: "示例预览",
    aiDemoTab1: "造句纠错",
    aiDemoTab2: "敬语改写",
    aiDemoTab3: "旅游点餐",
    aiDemoYou: "学习者输入",
    aiDemoTutor: "会员 AI 老师示范",
    aiDemo1In: "어제 친구를 만나고 커피를 마셨어요. 너무 재미있었어요.",
    aiDemo1Out: "语法基本正确！更地道的说法是「어제 친구를 만나서 커피를 마셨어요. 정말 즐거웠어요.」。\n• 顺序动作（见了面接着喝咖啡）用 -아/어서 比 -고 更自然。\n• 形容聊天聚会开心，用 즐거웠어요 比 재미있었어요 更贴切。",
    aiDemo2In: "선생님, 내일 시간 있어요? 질문이 있어요.",
    aiDemo2Out: "对老师说可以升级为更礼貌的敬语：「선생님, 내일 잠깐 시간 괜찮으실까요? 여쭤볼 게 있어서요.」\n• 시간 있어요 → 시간 괜찮으실까요?（更委婉客气）\n• 질문이 있어요 → 여쭤볼 게 있어요（对长辈/老师常用谦词 여쭤보다）",
    aiDemo3In: "이거 맵지 않게 해 주세요. 물 좀 주세요.",
    aiDemo3Out: "点餐完全能听懂！口语里更常说：「이거 덜 맵게 해 주세요. 그리고 물 좀 주실 수 있을까요?」\n• 想要少辣/微辣，用 덜 맵게 比 맵지 않게 更贴近韩国餐厅习惯。\n• 加上 주실 수 있을까요? 会更礼貌自然。",
    aiMemberLockBanner: "AI 辅导为会员专享，开通会员或输入激活码即可使用",
    aiMemberLockCta: "去开通 / 输激活码",
    aiMemberLockQuota: "当前 AI 额度已用完，请兑换新激活码继续使用",
    authTitle: "登录 / 注册（可选）",
    authSubtitle: "登录是自愿的，游客也能继续练习。账号按钮会打开邮箱和密码登录页。",
    authLogin: "登录 / 注册",
    authGuest: "暂不登录，继续练习",
    authClose: "关闭",
    authTopLogin: "登录 / 注册",
    authLoggedInGuest: "现在是游客模式（未登录），学习记录只存在这个浏览器。",
    authGuestSaveHint: "登录或注册后会保留账号会话。学习记录仍只在本机，不会上传。",
    authSavedLocal: "学习记录仍在本机。账号会话不等于云同步。",
    authSignedInAs: "已登录：{email}",
    authManage: "管理账号 / 退出登录",
    authLogout: "退出登录",
    authAccount: "账号",
    aboutDraftNote: "不登录也能正常学习，学习记录只保存在这台设备上。词典出处写在页面最下方。",
    aboutLoginNote: "登录可选。账号按钮打开邮箱和密码登录页。短信、微信、QQ、KakaoTalk 没有提供方凭据，所以不显示这些入口。学习记录只留在本机，不会上传。",
    aboutAiPlan: "AI 导师使用 DeepSeek（国内可访问）。密钥和提示词只放服务器，不会写进网页。",
    aiDomesticPlan: "上游使用 DeepSeek（国内可访问）。密钥和提示词只放服务器。",
    queueEmpty: "今日复习队列为空。",
    queueCount: "今日 {n} 条",
    markKnown: "标记已复习",
    continue: "继续",
    back: "返回",
    none: "—",
    voiceOk: "韩语语音可用",
    voiceCheck: "检查语音",
    koVoiceTitle: "韩语朗读音色",
    koVoiceHint: "默认优先播放内置高质量韩语神经音频（高频核心词与常用句秒播），其余词条由系统优选韩语语音即时朗读；也可按需切换浏览器内 Supertonic 3 离线模型。",
    koVoiceDevice: "极速智能（内置神经音频 + 本机优选，默认）",
    koVoiceSupertonic: "Supertonic 3（开源，浏览器内离线模型）",
    koVoiceSpeaker: "说话人",
    koVoiceSpeakerN: "说话人 {n}",
    koVoicePiper: "Piper",
    koVoiceKokoro: "Kokoro",
    koVoiceCosy: "CosyVoice",
    koVoiceUnavailable: "暂不可用",
    koVoicePiperWhy: "尚未接到可在本网站播放的韩语合成，暂不可用。",
    koVoiceKokoroWhy: "尚未接到可在本网站播放的韩语合成，暂不可用。",
    koVoiceCosyWhy: "没有可用的服务器地址，暂不可用。",
    koVoiceLoading: "正在加载开源语音模型…",
    koVoiceLoadFail: "开源语音模型加载失败，已改用本机朗读。",
    koVoiceLoadingFallback: "正在加载开源语音模型，先用本机朗读。",
    koVoicePreview: "试听",
    koVoicePreviewText: "안녕하세요. 한국어를 연습합시다.",
    pickWrongPart: "错在哪一部分？",
    autoDetected: "自动检测",
    nav_translate: "翻译",
    trTitle: "翻译 · 对话",
    trHint: "双边对话练习。原文永久保留。AI 翻译尚未接入。",
    trSetupTitle: "首次设置",
    trSetupHint: "快速完善档案，方便日后翻译。可随时在「设置」中修改。",
    trNative: "母语（最重要）",
    trGoal: "学习目标",
    trGoalPh: "例如：日常会话、TOPIK 口语…",
    trLevel: "韩语水平",
    trLevelBeginner: "入门（TOPIK 前）",
    trVoice: "语音（朗读 / 麦克风）",
    trVoiceOn: "开",
    trVoiceOff: "关",
    trSaveSetup: "保存并开始",
    trEditSetup: "编辑翻译档案",
    trSideA: "侧 A",
    trSideB: "侧 B",
    trTypePh: "在此输入…",
    trSend: "发送",
    trMic: "说话",
    trMicOff: "麦克风不可用",
    trMicUnsupported: "当前浏览器不支持语音识别，仍可打字输入。",
    trListening: "正在听…",
    trHonorific: "敬语",
    trHonorificOn: "敬语",
    trHonorificOff: "非敬语",
    trRoma: "罗马音",
    trSpeak: "朗读",
    trCopy: "复制",
    trFav: "收藏",
    trUnfav: "取消收藏",
    trFavSaved: "已加入收藏",
    trFavList: "收藏列表",
    trEmptyFav: "暂无收藏。",
    trTransPending: "翻译待接入 AI（服务器端）",
    trOriginal: "原文",
    trTranslation: "译文",
    trLangFrom: "源语言",
    trLangTo: "目标语言",
    trCopied: "已复制",
    trClearFeed: "清空此侧",
    trShowFav: "查看收藏",
    trHideFav: "隐藏收藏",
    lang_zh: "中文",
    lang_en: "英语",
    lang_ko: "韩语",
    draftScopeNote: "打开页面直接进入练习。登录不会自动弹出；点账号按钮才进入账号登录页。词典分级不是 TOPIK 核定。",
    nav_video: "视频学习",
    nav_hangul_basics: "韩文字母",
    hangulTitle: "韩文字母入门",
    hangulHint: "元音、辅音、收音与拼读表。点击字母或例词可朗读（复用站内韩语 TTS）。",
    hangulTabLearn: "学习",
    hangulTabPractice: "小练习",
    hangulRomaToggle: "罗马音",
    hangulTableTitle: "拼读表（辅音×元音）",
    hangulTableHint: "点击格子朗读音节。罗马音遵循国立国语院《国语罗马字表记法》。",
    hangulAttribution: "例词释义为本站自编；部分词形可与韩国语基础词典（CC BY-SA 2.0 KR）对照。未使用官方音频或图片。",
    hangulLoadError: "无法加载韩文入门数据。",
    hangulExListen: "听音选字母",
    hangulExRead: "看字母拼读",
    hangulExListenHint: "听发音，从四个韩字母中选出你听到的那个。",
    hangulExListenNote: "播放的是音节或例词，不是字母名（例如不会把 ㄱ 读成「기역」）。",
    hangulExReadHint: "把展示的辅音与元音合成音节，选择正确韩字。",
    hangulExPlay: "播放",
    hangulExNext: "下一题",
    hangulExEmpty: "暂时没有足够题目。",
    hangulExScore: "得分 {c}/{t}",
    nav_3d: "3D 互动",
    scene3dTitle: "3D 韩语互动",
    scene3dLead: "拼韩文音节、逛首尔街景、看汉字词根星座。点读使用设备语音，无需登录。",
    scene3dTabSyllable: "音节拼字",
    scene3dTabStreet: "首尔街景",
    scene3dTabHanja: "汉字星座",
    scene3dFallbackNote: "已关闭动效或无法使用 WebGL。下方卡片提供同样内容与朗读。",
    scene3dSyllableHint: "拖动或点按辅音、元音块到中央圆环，拼出目标音节。",
    scene3dSnapBtn: "合起来",
    scene3dClearBtn: "清空卡槽",
    scene3dNextLesson: "下一个音节",
    scene3dRomaLabel: "罗马字",
    scene3dStreetHint: "拖动旋转视角；点建筑物查看韩语、释义和例句。",
    scene3dHanjaHint: "点星星查看汉字词根及相连的韩语词。",
    scene3dHanjaEmpty: "未能加载汉字词根数据。",
    scene3dProgressLabel: "本机进度：音节 {s} 个，地点 {p} 处",
    scene3dLoadError: "未能加载 3D 学习数据。",
    scene3dMeaningZH: "中文",
    scene3dMeaningEN: "英语",
    scene3dExample: "例句",
    sub_choice: "词义选择",
    modeTaskCount: "本档本题",
    dictGradeBeginner: "词典初级",
    gradeShortBeginner: "初级",
    gradeShortIntermediate: "中级",
    gradeShortAdvanced: "高级",
    gradeShortReading: "阅读",
    moreModes: "更多",
    dictGradeIntermediate: "词典中级",
    dictGradeAdvanced: "词典高级",
    topikOfficialZero: "TOPIK 1–6 官方核定：0（待官方授权词表）",
    dictGradeSource: "来源：国立国语院韩国语基础词典（국립국어원 한국어기초사전），CC BY-SA 2.0 KR。这不是 TOPIK 官方核定。",
    videoFallback: "这段韩国博物馆视频在当前网络打不开。下面的 25 句三语对照和韩语朗读仍可以学习。",
    videoDataLoadFailed: "未能加载本视频的句子数据，请检查网络后刷新页面。",
    videoReplay: "重播这一句",
    videoRead: "韩语跟读",
    videoSpeed: "倍速",
    sub_tiles: "选词拼句",
    sub_match: "选项连线",
    viewExplain: "查看详解",
    backToQuestion: "返回这道题",
    practiceAgain: "用这个词再练一道",
    explainLead: "这道题错在这个词",
    explainOther: "题里其他能对上的词",
    explainMissing: "这些形式在现有词库里没有对应条目，这里不编造释义。",
    noMorePractice: "没有另一道现成练习，未新编题目。",
    sourceHead: "例句所属词条",
    fieldMissing: "词条未提供",
    undoLast: "撤销上一个",
    tileReset: "重置",
    tileNext: "下一题",
    tileHint: "点词块排成原句。再点已选词块可以撤下。提交后先只显示对错。",
    tileDemoLabel: "示范句",
    tileGlossNote: "上面是词典里这个词条的释义，不是整句译文。",
    tileCredit: "例句文本来自国立国语院《韩国语基础词典》，CC BY-SA 2.0 KR。",
    freeWriteTitle: "自由造句",
    freeWriteNote: "原来的选词造句还在这里，可以自己写。它不代替上面的词块拼句。",
    matchHint: "先点意思，再点对应的韩语。点对后会出现连线和对错。详解要自己点开。",
    grammarExHint: "选出和现有释义对应的语法形式。提交后先只显示对错。",
    grammarRefNote: "这一页是语法参考和资料入口。语法题在「练习」里。",
    grammarPatternLabel: "语法形式（现有条目，不是新编释义）",
    quizSecondary: "原有测验",
    helpTitle: "说明与帮助",
    helpHint: "简介、功能一览、登录说明、AI 说明、站点说明和学习资料。",
    drillNote: "这是词库里的原条目。发音用本页朗读；没有的字段会标明未提供。",
    hintAfterSubmit: "提交后才能查看详解，提交前不显示答案。",
    levelPick: "做题前先选范围",
    levelVerifiedNote: "TOPIK 1–6 的数量只统计能核对到来源的等级。词典里的初级、中级、高级没有折成 TOPIK。词条上原有的数字是学习估计，不是已核实等级。",
    levelEmpty: "这一级已核实题目是 0。不会借用其他级，也不会把未分级示范算进这一级。",
    levelUngradedNote: "未分级练习。这些题没有已核实的 TOPIK 等级。词条上原来的数字只标成学习估计。",
    gradeHeuristic: "学习估计",
    gradeNone: "未分级",
    gradeVerifiedCount: "已核实题目",
    pickLevelFirst: "做题前先选 TOPIK 1–6，或选未分级练习。",
    sentenceUngraded: "这些示范句是词典例文，没有已核实的 TOPIK 等级，也不按句中某个词定级。",
    sessionStart: "开始",
    sessionDoneTitle: "本轮做完",
    sessionDoneBody: "已提交 {done} / {total}。这一轮不会再从头循环。",
    sessionEnd: "结束本轮",
    sessionProgress: "本轮进度",
    matchTaskNote: "这一整块连线算 1 题，不按每一对另计一题。",
    freeWriteOpen: "自由造句",
    readingGrade: "实用阅读",
    readingNotice: "原创实用韩语阅读（MIT）。不是 TOPIK 官方真题，也没有 TOPIK 1–6 逐题等级。",
    readingCreditBefore: "阅读题来自",
    readingCreditMid: "，原创实用韩语阅读，协议为",
    readingCreditAfter: "。不是 TOPIK 官方真题。",
    readingCreditShort: "不是 TOPIK 官方真题",
    packLoading: "题库加载中…",
    packError: "题库没有加载成功。这不是 0 道题。",
    packRetry: "重试",
    sessionAgain: "再练一轮",
    sessionExitedTitle: "本轮已退出",
    sessionExitedBody: "停留在这里，不会自动重开。要继续请点再练一轮，或另选档位和题型。",
    sourcesSummary: "来源与分级说明",
    readingEmpty: "实用阅读题库没有加载成功。这不是 0 道题。",
    pmPicWord: "看词选图",
    pmPicReverse: "看图选词",
    pmListenMeaning: "听音选义",
    pmSpelling: "拼写",
    pmFlashcard: "文字闪卡",
    picHint: "选出与韩语单词相符的图片。",
    picReverseHint: "选出与图片相符的韩语单词。",
    picOptionAlt: "图片选项",
    picPromptAlt: "图片题目",
    listenHint: "听韩语发音，选出正确的中文意思。检查前不显示韩语单词和例句。",
    listenPlay: "播放韩语发音",
    spellFill: "填出缺失的音节",
    spellAssemble: "按顺序排列音节",
    spellFull: "写出完整单词",
    spellMissing: "缺失的音节",
    spellTypeSyllable: "输入缺失的音节",
    spellTypeWord: "输入韩语单词",
    flashHint: "看中文意思，写出韩语单词。答错的卡片会移到本轮队尾再问一次。",
    flashKnown: "会了",
    flashUnknown: "不会",
    flashRequeued: "这张卡片已移到本轮队尾。",
    matchTimed: "限时连线",
    matchTimeLeft: "剩余时间",
    matchTimeUp: "时间到，未完成的配对算错。",
    matchLimitInfo: "每局 {n} 秒。",
    correctAnswer: "正确答案",
    imageCredit: "练习图片：OpenMoji，CC BY-SA 4.0。图片使用独立许可，与 krdict 文本许可分开。",
    imageCreditShort: "OpenMoji CC BY-SA 4.0",
    imageSkipped: "{n} 个抽象或不便配图的词只出现在文字模式。",
    imageManifest: "图片清单",
    scopeEmpty: "这个范围现在没有可做的题。",
    lazyLoadFailed: "这部分没加载出来，检查网络后再点一次。",
  }
};
// 中文包里没有、要靠英文兜底的几个词（英文包按需加载，这几个常驻）
const I18N_EN_FALLBACK = {
    pos_의존명사: "Bound noun",
    pos_보조동사: "Auxiliary verb",
    pos_보조용용사: "Auxiliary adjective",
    gprompt_choice: "What does this word mean in the original example sentence?",
    gprompt_tile: "Rebuild the dictionary example sentence you studied. Only the original sentence is compared, not every possible word order.",
    gprompt_match: "Match each Korean word with its meaning.",
    gprompt_dictation: "Listen, then type the Korean word.",
};

/********************
 * 按需加载：英文/韩文界面文案、设置面板、AI 面板不在首屏，第一次用到才拉。
 ********************/

/********************
 * 顶部加载进度条（#site-progress-bar）：引用计数，支持并发加载
 ********************/
var siteProgressState = { active: 1, pct: 20, booted: false, hideTimer: null, trickleTimer: null, safetyTimer: null };
function siteProgressEl() { return document.getElementById('site-progress-bar'); }
function siteProgressLabel() {
  let l = window.__ksUrlUiLang || 'zh';
  try { if (state && state.uiLang) l = state.uiLang; } catch (e) { /* state not initialised yet */ }
  return l === 'ko' ? '불러오는 중' : (l === 'en' ? 'Loading' : '加载中');
}
function siteProgressPaint() {
  const el = siteProgressEl();
  if (!el) return;
  const pct = Math.max(0, Math.min(100, Math.round(siteProgressState.pct)));
  const fill = el.firstElementChild;
  if (fill) fill.style.transform = 'scaleX(' + (pct / 100) + ')';
  el.setAttribute('aria-valuenow', String(pct));
  el.setAttribute('aria-label', siteProgressLabel());
}
function siteProgressClearTimers() {
  if (siteProgressState.hideTimer) { clearTimeout(siteProgressState.hideTimer); siteProgressState.hideTimer = null; }
  if (siteProgressState.trickleTimer) { clearInterval(siteProgressState.trickleTimer); siteProgressState.trickleTimer = null; }
  if (siteProgressState.safetyTimer) { clearTimeout(siteProgressState.safetyTimer); siteProgressState.safetyTimer = null; }
}
function siteProgressTrickle() {
  if (siteProgressState.trickleTimer) return;
  siteProgressState.trickleTimer = setInterval(function () {
    if (siteProgressState.active <= 0) { clearInterval(siteProgressState.trickleTimer); siteProgressState.trickleTimer = null; return; }
    if (siteProgressState.pct < 90) { siteProgressState.pct += Math.max(0.6, (90 - siteProgressState.pct) * 0.08); siteProgressPaint(); }
  }, 240);
}
function siteProgressStart(label) {
  const el = siteProgressEl();
  if (!el) return;
  siteProgressState.active += 1;
  if (siteProgressState.hideTimer) { clearTimeout(siteProgressState.hideTimer); siteProgressState.hideTimer = null; }
  if (siteProgressState.active === 1 && (el.classList.contains('is-done') || siteProgressState.pct >= 100)) siteProgressState.pct = 12;
  else if (siteProgressState.pct < 12) siteProgressState.pct = 12;
  el.classList.remove('is-done');
  el.setAttribute('aria-hidden', 'false');
  siteProgressPaint();
  if (label) el.setAttribute('aria-label', label);
  siteProgressTrickle();
  if (siteProgressState.safetyTimer) clearTimeout(siteProgressState.safetyTimer);
  siteProgressState.safetyTimer = setTimeout(function () {
    siteProgressState.safetyTimer = null;
    if (siteProgressState.active > 0) { siteProgressState.active = 1; siteProgressDone(); }
  }, 20000);
}
function siteProgressSet(pct) {
  const n = Number(pct);
  if (!isFinite(n)) return;
  siteProgressState.pct = Math.max(siteProgressState.pct, Math.min(99, n));
  const el = siteProgressEl();
  if (el) { el.classList.remove('is-done'); el.setAttribute('aria-hidden', 'false'); }
  siteProgressPaint();
}
function siteProgressDone() {
  const el = siteProgressEl();
  if (!el) return;
  if (siteProgressState.active > 0) siteProgressState.active -= 1;
  if (siteProgressState.active > 0) {
    if (siteProgressState.pct < 90) siteProgressState.pct += (90 - siteProgressState.pct) * 0.3;
    siteProgressPaint();
    return;
  }
  if (siteProgressState.trickleTimer) { clearInterval(siteProgressState.trickleTimer); siteProgressState.trickleTimer = null; }
  if (siteProgressState.safetyTimer) { clearTimeout(siteProgressState.safetyTimer); siteProgressState.safetyTimer = null; }
  siteProgressState.pct = 100;
  siteProgressPaint();
  if (siteProgressState.hideTimer) clearTimeout(siteProgressState.hideTimer);
  siteProgressState.hideTimer = setTimeout(function () {
    siteProgressState.hideTimer = null;
    if (siteProgressState.active > 0) return;
    el.classList.add('is-done');
    el.setAttribute('aria-hidden', 'true');
  }, 260);
}
function siteProgressTrack(promise) {
  siteProgressStart();
  return Promise.resolve(promise).then(function (v) { siteProgressDone(); return v; }, function (e) { siteProgressDone(); throw e; });
}
function siteProgressBootDone() {
  if (siteProgressState.booted) return;
  siteProgressState.booted = true;
  siteProgressDone();
}
try { window.__siteProgress = { start: siteProgressStart, set: siteProgressSet, done: siteProgressDone, state: function () { return { active: siteProgressState.active, pct: siteProgressState.pct, booted: siteProgressState.booted }; } }; } catch (e) { /* ignore */ }
var LAZY_ASSET_V = '20261210a';
var lazyScriptLoads = {};
function loadLazyScript(path) {
  const src = path + '?v=' + LAZY_ASSET_V;
  if (!lazyScriptLoads[src]) {
    siteProgressStart();
    lazyScriptLoads[src] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { delete lazyScriptLoads[src]; s.remove(); reject(new Error('load failed: ' + path)); };
      document.head.appendChild(s);
    }).then(function () { siteProgressDone(); }, function (e) { siteProgressDone(); throw e; });
    lazyScriptLoads[src].catch(function () {});
  }
  return lazyScriptLoads[src];
}
var LAZY_LANG_FILES = { en: 'i18n-en.js', ko: 'i18n-ko.js' };
var langPackLoading = {};
function langPackGlobal(lang) { return window['__I18N_' + lang.toUpperCase()]; }
function ensureLangPack(lang) {
  if (!LAZY_LANG_FILES[lang] || I18N[lang]) return Promise.resolve();
  if (langPackGlobal(lang)) { I18N[lang] = langPackGlobal(lang); return Promise.resolve(); }
  if (!langPackLoading[lang]) {
    langPackLoading[lang] = loadLazyScript(LAZY_LANG_FILES[lang]).then(function () {
      if (langPackGlobal(lang)) I18N[lang] = langPackGlobal(lang);
      if (state.uiLang === lang && !uiLangRenderTimer && typeof renderAll === 'function') renderAll();
    }, function (e) { delete langPackLoading[lang]; console.warn(e); });
  }
  return langPackLoading[lang];
}
var LAZY_PANEL_FILES = { renderSettings: 'panels/settings-panel.js', importProgressFile: 'panels/settings-panel.js', renderAI: 'panels/ai-panel.js' };
window.__lazyPanelReal = window.__lazyPanelReal || {};
function callLazyPanel(name, self, args) {
  const real = window.__lazyPanelReal[name];
  if (real) return real.apply(self, args);
  const panelAtCall = currentPanel;
  loadLazyScript(LAZY_PANEL_FILES[name]).then(function () {
    const fn = window.__lazyPanelReal[name];
    if (fn && currentPanel === panelAtCall) fn.apply(self, args);
  }, function (e) {
    console.warn(e);
    if (typeof toast === 'function') toast(t('lazyLoadFailed'));
  });
}
function prefetchLazyPanels() {
  const go = function () { Object.keys(LAZY_PANEL_FILES).forEach(function (n) { loadLazyScript(LAZY_PANEL_FILES[n]).catch(function () {}); }); };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 5000 }); else setTimeout(go, 2500);
}
window.addEventListener('load', prefetchLazyPanels);

function t(key) {
  const lang = state.uiLang || 'zh';
  if (!I18N[lang] && LAZY_LANG_FILES[lang]) ensureLangPack(lang);
  const pack = I18N[lang] || I18N.zh;
  return pack[key] != null ? pack[key] : ((I18N.en || I18N_EN_FALLBACK)[key] || key);
}
// 冒号随界面语言：中文用全角「：」，韩语/英语用半角「: 」
function uiColon() { return (state.uiLang || 'zh') === 'zh' ? '：' : ': '; }
function tf(key, vars) {
  let s = t(key);
  Object.keys(vars || {}).forEach(k => { s = s.split('{'+k+'}').join(String(vars[k])); });
  return s;
}

/********************
 * Content: Person/Address (~40)
 * category: pronoun | honorific | particle | title | job_suffix
 * register: daily | written | news  (UI stage key "usage" = Type/유형/类型)
 * difficulty: TOPIK level 1–6 (I:1–2, II:3–6). estimated:true = graded by analogy
 ********************/
const PERSON_ITEMS = [
  // —— Pronouns ——
  {id:'p01', glossKo:'친한 사이에서 자기를 가리키는 말', ko:'나', en:'I / me (casual, intimate)', zh:'我（非正式、亲近）', hanja:'', category:'pronoun', register:'daily', difficulty:1,
    example:{ko:'나는 중국에서 왔어요.', en:'I came from China.', zh:'我从中国来。'}},
  {id:'p02', glossKo:'공손하게 자기를 가리키는 말', ko:'저', en:'I / me (humble, polite)', zh:'我（谦称、礼貌）', hanja:'', category:'pronoun', register:'daily', difficulty:1,
    example:{ko:'저는 유학생입니다.', en:'I am an international student.', zh:'我是留学生。'}},
  {id:'p03', glossKo:'친한 사이에서 상대를 가리키는 말. 모르는 사람에게는 실례가 될 수 있음', ko:'너', en:'you (casual; can sound rude to strangers)', zh:'你（半语；对陌生人可能失礼）', hanja:'', category:'pronoun', register:'daily', difficulty:1,
    example:{ko:'너는 어디에 살아?', en:'Where do you live?', zh:'你住在哪里？'}},
  {id:'p04', glossKo:'글말이나 부부 사이에 쓰는 ‘너’. 모르는 사람에게는 쓰지 않는 편이 좋음', ko:'당신', en:'you (formal/written; between spouses; avoid with strangers)', zh:'您/你（书面或夫妻间；对陌生人慎用）', hanja:'當身', category:'pronoun', register:'written', difficulty:3,
    example:{ko:'당신의 의견이 중요합니다.', en:'Your opinion is important.', zh:'您的意见很重要。'}},
  {id:'p05', glossKo:'그 사람 또는 그 대상', ko:'그', en:'he / that (person or thing)', zh:'他；那个', hanja:'', category:'pronoun', register:'daily', difficulty:1,
    example:{ko:'그는 제 선배예요.', en:'He is my sunbae (senior).', zh:'他是我的前辈。'}},
  {id:'p06', glossKo:'그 여자. 글말에 많고, 말에는 이름이나 호칭을 더 자주 씀', ko:'그녀', en:'she (more written; spoken often uses name/title)', zh:'她（偏书面；口语多用姓名/称呼）', hanja:'', category:'pronoun', register:'written', difficulty:2,
    example:{ko:'그녀는 의사입니다.', en:'She is a doctor.', zh:'她是医生。'}},
  {id:'p07', glossKo:'말하는 사람과 다른 사람을 함께 가리키는 말. 말에서는 우리 집, 우리 학교처럼도 씀', ko:'우리', en:'we / our (incl. “our” for family/school casually)', zh:'我们；口语也可指「我家/我校」', hanja:'', category:'pronoun', register:'daily', difficulty:1,
    example:{ko:'우리 학교 앞이에요.', en:'It\'s in front of our school.', zh:'在我们学校前面。'}},
  {id:'p08', glossKo:'공손하게 말하는 ‘우리’. 듣는 사람은 보통 포함하지 않음', ko:'저희', en:'we (humble; excludes listener, polite)', zh:'我们（谦称；不含听者）', hanja:'', category:'pronoun', register:'daily', difficulty:2,
    example:{ko:'저희는 내일 출발합니다.', en:'We (humble) leave tomorrow.', zh:'我们（谦称）明天出发。'}},
  {id:'p09', glossKo:'친한 사이에서 여러 명을 가리키는 말', ko:'너희', en:'you (plural, casual)', zh:'你们（半语）', hanja:'', category:'pronoun', register:'daily', difficulty:2,
    example:{ko:'너희는 뭐 할 거야?', en:'What are you guys going to do?', zh:'你们打算做什么？'}},
  {id:'p10', glossKo:'여러 사람을 높여 부르는 말', ko:'여러분', en:'everyone / you all (polite plural)', zh:'各位；大家（礼貌）', hanja:'', category:'pronoun', register:'daily', difficulty:2,
    example:{ko:'여러분, 안녕하세요.', en:'Hello, everyone.', zh:'大家好。'}},
  {id:'p11', glossKo:'자기 자신. 연인 사이에서는 상대를 부르는 말로도 씀', ko:'자기', en:'oneself; also “honey” between couples', zh:'自己；情侣间可称「亲爱的」', hanja:'自己', category:'pronoun', register:'daily', difficulty:3,
    example:{ko:'자기 소개를 해 주세요.', en:'Please introduce yourself.', zh:'请做一下自我介绍。'}},
  {id:'p12', glossKo:'스스로를 가리키는 말（비교적 정식）', ko:'자신', en:'oneself (written/formal)', zh:'自己（较正式）', hanja:'自身', category:'pronoun', register:'written', difficulty:3,
    example:{ko:'자신을 믿으세요.', en:'Believe in yourself.', zh:'请相信自己。'}},

  // —— Honorific vs casual ——
  {id:'p13', glossKo:'‘말’의 높임말', ko:'말씀', en:'speech / words (honorific for 말)', zh:'话（말 的敬语）', hanja:'', category:'honorific', register:'daily', difficulty:2,
    example:{ko:'선생님 말씀을 잘 들으세요.', en:'Please listen carefully to the teacher.', zh:'请认真听老师的话。'}},
  {id:'p14', glossKo:'‘주다’의 낮춤말. 내가 윗사람에게 줄 때', ko:'드리다', en:'to give (humble; speaker→superior)', zh:'给（自谦；给上级）', hanja:'', category:'honorific', register:'daily', difficulty:3,
    example:{ko:'선물을 드릴게요.', en:'I\'ll give you a gift (humble).', zh:'我给您礼物。'}},
  {id:'p15', glossKo:'‘주다’의 높임말. 윗사람이 나에게 줄 때', ko:'주시다', en:'to give (honorific; superior→speaker)', zh:'给（尊他；上级给自己）', hanja:'', category:'honorific', register:'daily', difficulty:3,
    example:{ko:'시간을 좀 주시겠어요?', en:'Could you give me a moment?', zh:'能给我一点时间吗？'}},
  {id:'p16', glossKo:'‘있다’의 높임말', ko:'계시다', en:'to be / stay (honorific of 있다)', zh:'在（있다 的敬语）', hanja:'', category:'honorific', register:'daily', difficulty:2,
    example:{ko:'사장님이 회의실에 계세요.', en:'The boss is in the meeting room.', zh:'社长在会议室。'}},
  {id:'p17', glossKo:'‘먹다’의 높임말', ko:'잡수시다', en:'to eat (honorific of 먹다)', zh:'吃（먹다 的敬语）', hanja:'', category:'honorific', register:'daily', difficulty:3,
    example:{ko:'많이 잡수세요.', en:'Please eat a lot.', zh:'请多吃。'}},
  {id:'p18', glossKo:'‘밥’ 또는 ‘식사’의 높임말', ko:'진지', en:'meal (honorific of 밥/식사)', zh:'饭（밥/식사 的敬语）', hanja:'', category:'honorific', register:'daily', difficulty:3, estimated:true,
    example:{ko:'진지 드셨어요?', en:'Have you eaten? (honorific)', zh:'您吃饭了吗？（敬语）'}},
  {id:'p19', glossKo:'‘나이’의 높임말', ko:'연세', en:'age (honorific of 나이)', zh:'年纪（나이 的敬语）', hanja:'年歲', category:'honorific', register:'daily', difficulty:2,
    example:{ko:'연세가 어떻게 되세요?', en:'How old are you? (honorific)', zh:'您贵庚？'}},
  {id:'p20', glossKo:'‘이름’의 높임말', ko:'성함', en:'name (honorific of 이름)', zh:'姓名（이름 的敬语）', hanja:'姓銜', category:'honorific', register:'daily', difficulty:2,
    example:{ko:'성함이 어떻게 되세요?', en:'What is your name? (honorific)', zh:'您贵姓？'}},

  // —— Particle forms ——
  {id:'p21', glossKo:'나 + 는（주제）', ko:'나는', en:'I (topic: 나 + 는)', zh:'我（主题：나+는）', hanja:'', category:'particle', register:'daily', difficulty:1,
    example:{ko:'나는 커피를 좋아해.', en:'As for me, I like coffee.', zh:'我喜欢咖啡。'}},
  {id:'p22', glossKo:'나 + 가（주어, 강조나 대비에 자주 씀）', ko:'내가', en:'I (subject: 나 + 가; often contrast/emphasis)', zh:'我（主语：나+가；常表对比/强调）', hanja:'', category:'particle', register:'daily', difficulty:2,
    example:{ko:'내가 할게.', en:'I\'ll do it.', zh:'我来做。'}},
  {id:'p23', glossKo:'저 + 는（공손한 주제）', ko:'저는', en:'I (humble topic: 저 + 는)', zh:'我（谦称主题：저+는）', hanja:'', category:'particle', register:'daily', difficulty:1,
    example:{ko:'저는 한국어를 배워요.', en:'I am learning Korean.', zh:'我在学韩语。'}},
  {id:'p24', glossKo:'저 + 가（공손한 주어）', ko:'제가', en:'I (humble subject: 저 + 가)', zh:'我（谦称主语：저+가）', hanja:'', category:'particle', register:'daily', difficulty:2,
    example:{ko:'제가 도와 드릴게요.', en:'I will help you.', zh:'我来帮您。'}},
  {id:'p25', glossKo:'너 + 는（주제）', ko:'너는', en:'you (topic: 너 + 는)', zh:'你（主题：너+는）', hanja:'', category:'particle', register:'daily', difficulty:1,
    example:{ko:'너는 왜 안 왔어?', en:'Why didn\'t you come?', zh:'你为什么没来？'}},
  {id:'p26', glossKo:'너 + 가（주어）. 글말에서는 네가, 말에서는 니가로 자주 씀', ko:'네가', en:'you (subject: 너 + 가; written 네가, spoken often 니가)', zh:'你（主语：너+가；书面네가，口语常니가）', hanja:'', category:'particle', register:'daily', difficulty:2,
    example:{ko:'네가 맞아.', en:'You are right.', zh:'你是对的。'}},
  {id:'p27', glossKo:'우리 + 는 / 가（주제 / 주어）', ko:'우리는 / 우리가', en:'we (topic / subject)', zh:'我们（主题/主语）', hanja:'', category:'particle', register:'daily', difficulty:2, estimated:true,
    example:{ko:'우리가 같이 가자.', en:'Let\'s go together.', zh:'我们一起去吧。'}},
  {id:'p28', glossKo:'저희 + 는 / 가（공손한 주제 / 주어）', ko:'저희는 / 저희가', en:'we humble (topic / subject)', zh:'我们谦称（主题/主语）', hanja:'', category:'particle', register:'daily', difficulty:2, estimated:true,
    example:{ko:'저희가 준비했습니다.', en:'We (humble) prepared it.', zh:'我们（谦称）准备好了。'}},

  // —— Titles instead of you ——
  {id:'p29', glossKo:'어른이나 전문 직업을 가진 사람을 높여 부르는 말. 선생님도 포함', ko:'선생님', en:'teacher; also polite address for adults/professionals', zh:'老师；也作对成人/专业人士的尊称', hanja:'先生', category:'title', register:'daily', difficulty:1,
    example:{ko:'선생님, 질문 있어요.', en:'Teacher, I have a question.', zh:'老师，我有个问题。'}},
  {id:'p30', glossKo:'남자가 나이 많은 남자를 부르는 말. 가까운 선배에게도 씀', ko:'형', en:'older brother (male speaker→older male); also close male senior', zh:'哥（男性称年长男性）；也可称亲近学长', hanja:'兄', category:'title', register:'daily', difficulty:1,
    example:{ko:'형, 같이 갈래?', en:'Hyung, want to go together?', zh:'哥，一起去吗？'}},
  {id:'p31', glossKo:'여자가 나이 많은 남자를 부르는 말. 남자친구에게도 씀', ko:'오빠', en:'older brother (female speaker→older male); also boyfriend-ish address', zh:'欧巴（女性称年长男性）；也可用于男友', hanja:'', category:'title', register:'daily', difficulty:1,
    example:{ko:'오빠, 고마워.', en:'Oppa, thank you.', zh:'欧巴，谢谢。'}},
  {id:'p32', glossKo:'남자가 나이 많은 여자를 부르는 말', ko:'누나', en:'older sister (male speaker→older female)', zh:'姐姐（男性称年长女性）', hanja:'', category:'title', register:'daily', difficulty:1,
    example:{ko:'누나, 도와줘.', en:'Nuna, help me.', zh:'姐，帮帮我。'}},
  {id:'p33', glossKo:'여자가 나이 많은 여자를 부르는 말', ko:'언니', en:'older sister (female speaker→older female)', zh:'姐姐（女性称年长女性）', hanja:'', category:'title', register:'daily', difficulty:1,
    example:{ko:'언니, 예쁘다!', en:'Unni, you look pretty!', zh:'姐，好漂亮！'}},
  {id:'p34', glossKo:'회사 대표나 가게 주인을 높여 부르는 말', ko:'사장님', en:'boss / shop owner (honorific -님)', zh:'社长；店主（加 -님）', hanja:'社長', category:'title', register:'daily', difficulty:2,
    example:{ko:'사장님, 주문할게요.', en:'Owner, I\'d like to order.', zh:'老板，我要点餐。'}},
  {id:'p35', glossKo:'학교나 직장에서 나보다 먼저인 사람. 흔히 선배님', ko:'선배', en:'senior (school/work); often 선배님', zh:'前辈（学校/职场）；常说 선배님', hanja:'先輩', category:'title', register:'daily', difficulty:2,
    example:{ko:'선배, 조언 부탁해요.', en:'Sunbae, please advise me.', zh:'前辈，请给我建议。'}},
  {id:'p36', glossKo:'학교나 직장에서 나보다 아래인 사람', ko:'후배', en:'junior (school/work)', zh:'后辈（学校/职场）', hanja:'後輩', category:'title', register:'daily', difficulty:2,
    example:{ko:'후배가 잘 따라와요.', en:'The junior is keeping up well.', zh:'后辈跟得很紧。'}},
  {id:'p37', glossKo:'중년 남자 / 여자를 부르는 말. 실례가 될 수 있어 조심해서 씀', ko:'아저씨 / 아줌마', en:'middle-aged man / woman (careful: can sound blunt)', zh:'大叔 / 大妈（慎用，可能失礼）', hanja:'', category:'title', register:'daily', difficulty:2, estimated:true,
    example:{ko:'아저씨, 이 버스 시청 가요?', en:'Sir, does this bus go to City Hall?', zh:'大叔，这班车去市政厅吗？'}},

  // —— Job suffixes ——
  {id:'p38', glossKo:'자격을 갖춘 전문인을 나타내는 접미사 (의사, 변호사, 기사…)', ko:'-사 (師)', en:'job suffix: licensed specialist (의사, 변호사, 기사…)', zh:'职业后缀：执业专才（医生、律师、技师等）', hanja:'師', category:'job_suffix', register:'written', difficulty:4, estimated:true,
    example:{ko:'김 의사 선생님을 만나고 싶어요.', en:'I want to meet Dr. Kim.', zh:'想见金医生。'}},
  {id:'p39', glossKo:'직원이나 회원을 나타내는 접미사 (사원, 회원, 연구원…)', ko:'-원 (員)', en:'job suffix: staff / member (사원, 회원, 연구원…)', zh:'职业后缀：职员/会员（社员、会员、研究员等）', hanja:'員', category:'job_suffix', register:'written', difficulty:4, estimated:true,
    example:{ko:'회사원으로 일해요.', en:'I work as an office worker.', zh:'我做公司职员。'}},
  {id:'p40', glossKo:'그 방면의 전문가를 나타내는 접미사 (작가, 화가, 전문가…)', ko:'-가 (家)', en:'job suffix: specialist / -ist (작가, 화가, 전문가…)', zh:'职业后缀：专家/家（作家、画家、专家等）', hanja:'家', category:'job_suffix', register:'written', difficulty:4, estimated:true,
    example:{ko:'그분은 유명한 작가예요.', en:'That person is a famous writer.', zh:'那位是有名的作家。'}},
  {id:'p41', glossKo:'‘…하는 사람’을 나타내는 접미사 (기자, 환자, 지도자…)', ko:'-자 (者)', en:'job/role suffix: person who… (기자, 환자, 지도자…)', zh:'角色后缀：……的人（记者、患者、领导者等）', hanja:'者', category:'job_suffix', register:'news', difficulty:4, estimated:true,
    example:{ko:'기자가 질문을 했습니다.', en:'The reporter asked a question.', zh:'记者提了问题。'}},
  {id:'p42', glossKo:'이름이나 직함에 붙는 높임 접미사 (선생님, 사장님, 고객님…)', ko:'-님', en:'honorific name/title suffix (선생님, 사장님, 고객님…)', zh:'敬称后缀（老师、社长、顾客等）', hanja:'', category:'job_suffix', register:'daily', difficulty:1,
    example:{ko:'고객님, 잠시만 기다려 주세요.', en:'Customer, please wait a moment.', zh:'顾客您好，请稍等。'}},
  {id:'p43', glossKo:'병을 진료하고 치료하는 사람', ko:'의사', en:'medical doctor', zh:'医生', hanja:'醫師', category:'job_suffix', register:'daily', difficulty:1,
    example:{ko:'감기로 의사를 만나러 갔어요.', en:'I went to see a doctor for a cold.', zh:'因感冒去看了医生。'}},
  {id:'p44', glossKo:'회사에서 일하는 사람', ko:'회사원', en:'office worker / company employee', zh:'公司职员', hanja:'會社員', category:'job_suffix', register:'daily', difficulty:2,
    example:{ko:'형은 대기업 회사원이에요.', en:'My older brother is an office worker at a large company.', zh:'哥哥是大企业职员。'}},
  {id:'p45', glossKo:'글이나 작품을 쓰는 사람', ko:'작가', en:'writer / author', zh:'作家', hanja:'作家', category:'job_suffix', register:'daily', difficulty:2,
    example:{ko:'그 작가를 좋아해요.', en:'I like that author.', zh:'我喜欢那位作家。'}},
];

/********************
 * Extra topic sample items (명시적 예시 / clearly marked sample)
 ********************/
const EXTRA_TOPIC_ITEMS = [
  // —— Vocabulary ——
  {id:'v01', glossKo:'수업이나 책을 보며 지식을 익히다', topic:'vocab', ko:'공부하다', en:'to study', zh:'学习；读书', hanja:'工夫', category:'pronoun', register:'daily', difficulty:1, sample:true,
    example:{ko:'매일 한국어를 공부해요.', en:'I study Korean every day.', zh:'我每天学韩语。'}},
  {id:'v02', glossKo:'가깝게 지내는 사람', topic:'vocab', ko:'친구', en:'friend', zh:'朋友', hanja:'親舊', category:'pronoun', register:'daily', difficulty:1, sample:true,
    example:{ko:'친구를 만났어요.', en:'I met a friend.', zh:'我见了朋友。'}},
  {id:'v03', glossKo:'학생들이 모여 배우는 곳', topic:'vocab', ko:'학교', en:'school', zh:'学校', hanja:'學校', category:'pronoun', register:'daily', difficulty:1, sample:true,
    example:{ko:'학교에 가요.', en:'I go to school.', zh:'我去学校。'}},
  // —— Grammar / endings ——
  {id:'ge01', glossKo:'해요체의 종결 어미', topic:'grammar_endings', ko:'-아요/어요', en:'polite informal ending (해요체)', zh:'礼貌体词尾（해요体）', hanja:'', category:'honorific', register:'daily', difficulty:1, sample:true,
    example:{ko:'좋아요. / 먹어요.', en:'It is good. / I eat.', zh:'很好。/ 吃。'}},
  {id:'ge02', glossKo:'합쇼체의 종결 어미', topic:'grammar_endings', ko:'-습니다/ㅂ니다', en:'formal polite ending (합쇼체)', zh:'正式敬语词尾（합쇼体）', hanja:'', category:'honorific', register:'written', difficulty:1, sample:true,
    example:{ko:'감사합니다.', en:'Thank you (formal).', zh:'谢谢（正式）。'}},
  {id:'ge03', glossKo:'어떤 일을 하기를 바라는 표현', topic:'grammar_endings', ko:'-고 싶다', en:'want to…', zh:'想……', hanja:'', category:'honorific', register:'daily', difficulty:1, sample:true,
    example:{ko:'한국에 가고 싶어요.', en:'I want to go to Korea.', zh:'我想去韩国。'}},
  // —— Particles (topic page) ——
  {id:'pt01', glossKo:'주제를 나타내는 조사', topic:'particle_topic', ko:'-은/는', en:'topic particle', zh:'主题助词', hanja:'', category:'particle', register:'daily', difficulty:1, sample:true,
    example:{ko:'저는 학생이에요.', en:'As for me, I am a student.', zh:'我是学生。'}},
  {id:'pt02', glossKo:'주어를 나타내는 조사', topic:'particle_topic', ko:'-이/가', en:'subject particle', zh:'主语助词', hanja:'', category:'particle', register:'daily', difficulty:1, sample:true,
    example:{ko:'비가 와요.', en:'It is raining.', zh:'下雨了。'}},
  {id:'pt03', glossKo:'목적어를 나타내는 조사', topic:'particle_topic', ko:'-을/를', en:'object particle', zh:'宾语助词', hanja:'', category:'particle', register:'daily', difficulty:1, sample:true,
    example:{ko:'책을 읽어요.', en:'I read a book.', zh:'我读书。'}},
  // —— Honorific speech levels ——
  {id:'sl01', glossKo:'공손하지만 너무 딱딱하지 않은 말투', topic:'speech_level', ko:'해요체', en:'polite informal speech level', zh:'해요体（礼貌非郑重）', hanja:'', category:'honorific', register:'daily', difficulty:1, sample:true,
    example:{ko:'어디에 살아요?', en:'Where do you live?', zh:'您住在哪里？'}},
  {id:'sl02', glossKo:'정식이고 공손한 말투', topic:'speech_level', ko:'합쇼체', en:'formal polite speech level', zh:'합쇼体（正式敬语）', hanja:'', category:'honorific', register:'written', difficulty:2, sample:true,
    example:{ko:'만나서 반갑습니다.', en:'Nice to meet you (formal).', zh:'见到您很高兴。'}},
  {id:'sl03', glossKo:'친한 사이에서 쓰는 편한 말투', topic:'speech_level', ko:'반말', en:'casual / intimate speech', zh:'半语（随意体）', hanja:'', category:'honorific', register:'daily', difficulty:1, sample:true,
    example:{ko:'어디 살아?', en:'Where do you live? (casual)', zh:'你住哪儿？（随意）'}},
  // —— Pronunciation ——
  {id:'pr01', glossKo:'한글 음절의 끝에 붙는 자음', topic:'pronunciation', ko:'받침', en:'final consonant (batchim)', zh:'收音（받침）', hanja:'', category:'particle', register:'daily', difficulty:1, sample:true,
    example:{ko:'값 [갑]', en:'price — batchim simplifies in speech', zh:'价格——收音在口语中简化'}},
  {id:'pr02', glossKo:'받침이 다음 모음으로 이어져 발음되는 것', topic:'pronunciation', ko:'연음', en:'liaison (carry-over to next syllable)', zh:'连音', hanja:'連音', category:'particle', register:'daily', difficulty:2, sample:true,
    example:{ko:'한국어 [한구거]', en:'Korean language — ㄱ links to next vowel', zh:'韩国语——收音连到下一音节'}},
  {id:'pr03', glossKo:'어떤 받침 뒤에서 다음 자음이 된소리로 발음되는 것', topic:'pronunciation', ko:'된소리되기', en:'tensification after certain batchim', zh:'紧音化', hanja:'', category:'particle', register:'written', difficulty:3, sample:true,
    example:{ko:'학교 [학꾜]', en:'school — ㄱ causes following ㄱ to tense', zh:'学校——收音使后接辅音紧音化'}},
];

// Existing PERSON_ITEMS default to topic "person" when topic field is missing
const ALL_ITEMS = PERSON_ITEMS.concat(EXTRA_TOPIC_ITEMS);
const TOPICS = ['person','vocab','grammar_endings','particle_topic','speech_level','pronunciation'];
var VOCAB_PACKS_V = '20270101a';
var vocabPackData = null;
var vocabPackItems = [];
var vocabPackById = {};
var vocabPackLoading = null;
var vocabPackModule = null;
var OPEN_VOCAB_V = '20270101a';
var openVocabManifest = null;
var openVocabModule = null;
var openVocabLoading = null;
var openVocabShards = {};
var openVocabShardLoading = {};
var openVocabById = {};
var openVocabController = null;

/********************
 * Grammar patterns
 ********************/
const GRAMMAR = [
  {id:'g01', pattern:'-는 중', en:'in the middle of doing… / currently -ing', zh:'正在……中', difficulty:2,
    example:{ko:'지금 공부하는 중이에요.', en:'I am in the middle of studying now.', zh:'我现在正在学习中。'}},
  {id:'g02', pattern:'-기 쉽다', en:'it is easy to…', zh:'容易……；好……', difficulty:2,
    example:{ko:'이 문제는 이해하기 쉬워요.', en:'This problem is easy to understand.', zh:'这道题容易理解。'}},
  {id:'g03', pattern:'-는 반면에', en:'whereas… / on the other hand…', zh:'另一方面……；与此相反……', difficulty:4, estimated:true,
    example:{ko:'서울은 편리한 반면에 집값이 비싸요.', en:'Seoul is convenient, whereas housing is expensive.', zh:'首尔很方便，但房价很贵。'}},
  {id:'g04', pattern:'-에 대해서', en:'about… / regarding…', zh:'关于……；对于……', difficulty:2,
    example:{ko:'한국 문화에 대해서 발표할게요.', en:'I will present about Korean culture.', zh:'我将就韩国文化做发表。'}},
  {id:'g05', pattern:'-을/를 통해서', en:'through… / by means of…', zh:'通过……', difficulty:3,
    example:{ko:'인터넷을 통해서 정보를 찾았어요.', en:'I found information through the internet.', zh:'我通过网络找到了信息。'}},
  {id:'g06', pattern:'-(으)ㄹ 수 있다/없다', en:'can / cannot…', zh:'能…… / 不能……', difficulty:1,
    example:{ko:'내일은 갈 수 없어요.', en:'I cannot go tomorrow.', zh:'明天我去不了。'}},
  {id:'g07', pattern:'-(으)ㄹ 수밖에 없다', en:'have no choice but to…', zh:'只好……；不得不……', difficulty:4, estimated:true,
    example:{ko:'비가 와서 집에 있을 수밖에 없어요.', en:'It\'s raining, so I have no choice but to stay home.', zh:'下雨了，只好待在家里。'}},
];

const STORAGE_KEY = 'koreanSite_zhcn_draft_v01';

/********************
 * API endpoints (client NEVER holds API keys or system prompts)
 * Localhost and Vercel deployments call their own /api routes. GitHub Pages
 * calls the public Vercel origin.
 ********************/
function apiEndpointForHost(hostname, route) {
  const name = String(route || '').replace(/^\/+/, '');
  try {
    const host = String(hostname || '').toLowerCase();
    if (!host) return 'https://korean-site-zhcn.vercel.app/api/' + name;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') return '/api/' + name;
    if (/\.vercel\.app$/.test(host)) return '/api/' + name;
    return 'https://korean-site-zhcn.vercel.app/api/' + name;
  } catch (e) {
    return 'https://korean-site-zhcn.vercel.app/api/' + name;
  }
}
function apiEndpoint(route) {
  return apiEndpointForHost(location.hostname, route);
}
const AI_ENDPOINT = apiEndpoint('chat');
const TRANSLATE_ENDPOINT = apiEndpoint('translate');
const REDEEM_ENDPOINT = apiEndpoint('redeem');
const MEMBERSHIP_ENDPOINT = apiEndpoint('membership');

/**
 * EXAMPLE placeholder model list — REPLACE with server-provided data.
 * Mainland draft: only DeepSeek models that can be reached in China.
 * Do not invent real prices; UI shows "价格待服务器提供".
 */
const EXAMPLE_AI_MODELS = [
  { id:'deepseek-chat', name:'deepseek-chat', vendor:'DeepSeek', group:'default', billing:'usage', tags:['chat'], endpoint:'openai', priceLabel:null },
  { id:'deepseek-reasoner', name:'deepseek-reasoner', vendor:'DeepSeek', group:'vip', billing:'usage', tags:['reason'], endpoint:'openai', priceLabel:null },
];

const CATEGORIES = ['pronoun','honorific','particle','title','job_suffix','noun','verb','adjective','adverb','number','determiner','conjunction','interjection','expression'];
const REGISTERS = ['daily','written','news'];
const TOPIK_LEVELS = [1,2,3,4,5,6];
// Stage key "usage" kept for localStorage compatibility; UI label = Type/유형/类型
const STAGES = ['recognition','spelling','listening','usage'];
const PARTS = ['syllable','ending','particle','other','unknown'];

/********************
 * State
 ********************/
function sanitizeKoVoiceChoice(raw) {
  const c = (raw && typeof raw === 'object') ? raw : {};
  const engine = c.engine === 'supertonic' ? 'supertonic' : 'device';
  let sid = parseInt(c.sid, 10);
  if (!(sid >= 0 && sid <= 9)) sid = 0;
  return { engine: engine, sid: sid };
}
function migrateKoVoiceChoice(parsed) {
  const raw = parsed && parsed.koVoiceChoice;
  if (parsed && parsed.koVoiceDefaultV === 3) return sanitizeKoVoiceChoice(raw);
  // v2 曾将默认切到 152MB 的 Supertonic，手机端延迟高；v3 起统一迁回极速智能（内置静态神经音频 + 本机优选语音）。
  if (raw && raw.engine === 'supertonic' && !(parsed && parsed.koVoiceDefaultV === 2)) {
    return sanitizeKoVoiceChoice(raw);
  }
  return sanitizeKoVoiceChoice({ engine: 'device', sid: 0 });
}

const defaultState = () => ({
  uiLang: 'zh',
  showEN: true,
  showZH: true,
  showKO: false,
  repeatDefault: 2,
  itemRepeats: {},        // id -> number
  revealFields: { ko:true, en:true, zh:true, hanja:true, example:true },
  practiceTypes: { daily:true, written:true, news:true }, // Type/유형/类型 filters
  practiceTopics: { person:true, vocab:false, grammar_endings:false, particle_topic:false, speech_level:false, pronunciation:false, packs:false },
  practice: { seen:{}, lastScore:null },
  reviewQueue: [],        // [{id, due}] due = YYYY-MM-DD
  mistakes: {},           // id -> { count, stages:{..}, parts:{..}, lastAt, lastStage, lastPart }
  grammarExamples: {},    // gid -> [{text, at}]
  composedSentences: [],  // [{id, wordIds, text, at}]
  dictationIndex: 0,
  koVoiceChoice: { engine:'device', sid:0 }, // 韩语朗读音色，按账号钥匙存本机；默认极速智能（内置神经音频 + 本机优选）
  koVoiceDefaultV: 3,
  // Translate / Conversation (additive)
  translateSetup: { done:false, nativeLang:'zh', goal:'', level:'beginner', voiceOn:true },
  translateFavorites: [], // [{id, original, translation, roma, from, to, honorific, at}]
  aiFavorites: [],        // [{id, sourceId, role, content, at, model}]
  translateSides: {
    a: { lang:'ko', other:'zh', utterances:[] },
    b: { lang:'zh', other:'ko', utterances:[] },
  },
  // AI Tutor chat (additive)
  aiChat: {
    selectedModelId: 'deepseek-chat',
    filters: { vendor:'', group:'', billing:'', tag:'', endpoint:'' },
    messages: [], // [{id, role:'user'|'assistant'|'system', content, at, model}]
    autoSpeak: true, // local-only voice preference
    sttLang: '',     // '' follows state.uiLang; otherwise zh-CN / en-US / ko-KR
    lastQuotaRemaining: null,
  },
  auth: { signedIn:false, mode:null, phone:'', at:null },
  version: 1,
});

/* 账号（演示，可选注册）：注册信息与学习进度按账号分钥匙存在本机 localStorage。
   游客进度 = STORAGE_KEY；账号进度 = STORAGE_KEY + '_acct_' + 账号ID；账号清单 = ACCOUNTS_KEY。
   不存验证码，不存任何密钥，不上传服务器。以后接服务器再升级为云端保存。 */
const ACCOUNTS_KEY = STORAGE_KEY + '_accounts';
function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const a = raw ? JSON.parse(raw) : null;
    if (a && typeof a === 'object' && a.accounts && typeof a.accounts === 'object') return { current: a.current || null, accounts: a.accounts };
  } catch (e) { console.warn('loadAccounts failed', e); }
  return { current: null, accounts: {} };
}
function saveAccounts() {
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); }
  catch (e) { console.warn('saveAccounts failed', e); }
}
let accounts = loadAccounts();
if (accounts.current && !accounts.accounts[accounts.current]) accounts.current = null;
function accountStorageKey(id) { return STORAGE_KEY + '_acct_' + id; }
function activeStorageKey() { return accounts.current ? accountStorageKey(accounts.current) : STORAGE_KEY; }
function currentAccount() { return accounts.current ? (accounts.accounts[accounts.current] || null) : null; }

let state = loadState();

/* 网址 ?lang=ko / en / zh 优先于本机保存的界面语言（方便直接把韩语界面链接发给别人）。 */
function readUrlUiLang() {
  try {
    let q = String(new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (q === 'zh-cn' || q === 'zh-hans') q = 'zh';
    return (q === 'ko' || q === 'en' || q === 'zh') ? q : '';
  } catch (e) { return ''; }
}
function applyUiLangChoice(lang) {
  state.uiLang = lang;
  if (lang === 'ko') { state.showKO = true; state.showEN = false; state.showZH = false; }
  else if (lang === 'en') { state.showEN = true; state.showKO = false; state.showZH = false; }
  else { state.showZH = true; state.showEN = true; state.showKO = false; }
}
const URL_UI_LANG = readUrlUiLang();
if (URL_UI_LANG) { applyUiLangChoice(URL_UI_LANG); try { saveState(); } catch (e) { /* ignore */ } }

function loadState(key) {
  try {
    const raw = localStorage.getItem(key || activeStorageKey());
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed, {
      revealFields: Object.assign(defaultState().revealFields, (parsed.revealFields||{})),
      practiceTypes: Object.assign(defaultState().practiceTypes, (parsed.practiceTypes||{})),
      practiceTopics: Object.assign(defaultState().practiceTopics, (parsed.practiceTopics||{})),
      practice: Object.assign(defaultState().practice, (parsed.practice||{})),
      translateSetup: Object.assign(defaultState().translateSetup, (parsed.translateSetup||{})),
      translateSides: Object.assign(defaultState().translateSides, (parsed.translateSides||{}), {
        a: Object.assign(defaultState().translateSides.a, ((parsed.translateSides||{}).a||{})),
        b: Object.assign(defaultState().translateSides.b, ((parsed.translateSides||{}).b||{})),
      }),
      translateFavorites: Array.isArray(parsed.translateFavorites) ? parsed.translateFavorites : [],
      aiFavorites: Array.isArray(parsed.aiFavorites) ? parsed.aiFavorites : [],
      composedSentences: Array.isArray(parsed.composedSentences) ? parsed.composedSentences : [],
      aiChat: Object.assign(defaultState().aiChat, (parsed.aiChat||{}), {
        filters: Object.assign(defaultState().aiChat.filters, ((parsed.aiChat||{}).filters||{})),
        messages: Array.isArray((parsed.aiChat||{}).messages) ? parsed.aiChat.messages : [],
      }),
      auth: Object.assign(defaultState().auth, (parsed.auth||{})),
      koVoiceChoice: migrateKoVoiceChoice(parsed),
      koVoiceDefaultV: 3,
    });
  } catch (e) {
    console.warn('loadState failed', e);
    return defaultState();
  }
}
function saveState() {
  try { localStorage.setItem(activeStorageKey(), JSON.stringify(state)); }
  catch (e) { console.warn('saveState failed', e); toast('localStorage error'); }
}

/********************
 * Account header: real Supabase session only
 ********************/
/**
 * The header and settings read only the real Supabase session key. The old
 * phone demo account list is left in localStorage so no learning record is
 * deleted, but it can no longer sign anyone in.
 */
const SITE_AUTH_STORAGE_KEY = 'korean-site-auth-session';
let authOpen = false;
let siteAuthSession = null;

function readSiteAuthSessionNow() {
  try {
    const raw = localStorage.getItem(SITE_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const accessToken = typeof parsed.access_token === 'string' ? parsed.access_token.trim() : '';
    const user = parsed.user && typeof parsed.user === 'object' ? parsed.user : null;
    const userId = user && typeof user.id === 'string' ? user.id.trim() : '';
    if (!accessToken || !userId) return null;
    const expiresAt = Number(parsed.expires_at) || 0;
    if (expiresAt && expiresAt * 1000 < Date.now() - 60000) return null;
    return {
      accessToken,
      userId,
      email: user && typeof user.email === 'string' ? user.email.trim() : '',
      expiresAt,
    };
  } catch (e) {
    return null;
  }
}
function maskSiteEmail(email) {
  const value = String(email || '').trim();
  const at = value.indexOf('@');
  if (at <= 0 || at === value.length - 1) return '';
  const name = value.slice(0, at);
  const domain = value.slice(at + 1);
  const visible = name.length <= 2 ? name.slice(0, 1) : name.slice(0, 2);
  return visible + '***@' + domain;
}
function setSiteAuthSession(next) {
  siteAuthSession = next || null;
  renderAuthTopButton();
  if (currentPanel === 'settings') renderSettings();
}
function isAuthed() {
  return !!readSiteAuthSessionNow();
}
function loginWithDemoCode() {
  // Removed path: the old phone demo must never create a signed-in state.
  return { ok: false, code: 'demo_login_removed', signedIn: false };
}
function authStatusText() {
  const session = readSiteAuthSessionNow();
  if (!session) return t('authLoggedInGuest');
  return tf('authSignedInAs', { email: maskSiteEmail(session.email) || t('authAccount') });
}
function openAuthPanel() {
  authOpen = false;
  syncAuthGate();
  location.assign(siteAsset('auth/preview.html'));
}
function closeAuthPanel() {
  authOpen = false;
  syncAuthGate();
}
function renderAuthTopButton() {
  const btn = document.getElementById('auth-top-btn');
  if (!btn) return;
  const session = readSiteAuthSessionNow();
  siteAuthSession = session;
  if (session) {
    const label = maskSiteEmail(session.email);
    btn.textContent = '👤 ' + (label || t('authAccount'));
    btn.classList.add('signed');
    btn.title = session.email || t('authAccount');
    btn.onclick = () => showPanel('settings');
  } else {
    btn.textContent = t('authTopLogin');
    btn.classList.remove('signed');
    btn.title = t('authTopLogin');
    btn.onclick = () => openAuthPanel();
  }
}
function syncAuthGate() {
  // Login stays closed until the visitor uses the manual button. It never covers Practice on load.
  const gate = document.getElementById('auth-gate');
  renderAuthTopButton();
  if (!gate) return;
  gate.hidden = true;
  gate.setAttribute('aria-hidden', 'true');
  gate.innerHTML = '';
  document.body.classList.remove('auth-locked');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && authOpen) closeAuthPanel(); });
window.addEventListener('storage', (e) => {
  if (!e.key || e.key === SITE_AUTH_STORAGE_KEY) renderAuthTopButton();
});
window.addEventListener('pageshow', () => renderAuthTopButton());

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return y+'-'+m+'-'+day;
}

/********************
 * User Retention Loop (7-day check-in streak, quick continue, due badge, 6 milestones)
 * + Contextual "Ask AI Tutor (Member)" deep-link
 ********************/
const CHECKIN_DAYS_KEY = 'koreanSite_checkin_days_v1';
const RETENTION_STATS_KEY = 'koreanSite_retention_v1';

function readCheckinDays() {
  const set = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(CHECKIN_DAYS_KEY) || '[]');
    if (Array.isArray(raw)) {
      raw.forEach(function (d) { if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) set.add(d); });
    }
  } catch (e) { /* ignore */ }
  try {
    const dg = JSON.parse(localStorage.getItem('koreanSite_daily_goal_v1') || 'null');
    if (dg && dg.days && typeof dg.days === 'object') {
      Object.keys(dg.days).forEach(function (k) {
        const row = dg.days[k];
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && row && (row.questions > 0 || row.completed)) set.add(k);
      });
    }
  } catch (e) { /* ignore */ }
  return Array.from(set).sort();
}

function formatLocalDay(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function recordCheckinToday(dateObj) {
  const key = formatLocalDay(dateObj);
  let raw = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(CHECKIN_DAYS_KEY) || '[]');
    if (Array.isArray(parsed)) raw = parsed.filter(function (d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); });
  } catch (e) { raw = []; }
  if (!raw.includes(key)) {
    raw.push(key);
    raw.sort();
    if (raw.length > 365) raw = raw.slice(-365);
    try { localStorage.setItem(CHECKIN_DAYS_KEY, JSON.stringify(raw)); } catch (e) { /* ignore */ }
  }
  return key;
}

function shiftLocalDayKey(key, delta) {
  const p = String(key).split('-').map(function (x) { return parseInt(x, 10); });
  const dt = new Date(p[0], p[1] - 1, p[2]);
  dt.setDate(dt.getDate() + delta);
  return formatLocalDay(dt);
}

function computeCheckinSummary(nowDate) {
  const days = readCheckinDays();
  const set = new Set(days);
  const today = formatLocalDay(nowDate || new Date());
  const yesterday = shiftLocalDayKey(today, -1);
  let current = 0;
  let cursor = set.has(today) ? today : (set.has(yesterday) ? yesterday : null);
  while (cursor && set.has(cursor)) {
    current += 1;
    cursor = shiftLocalDayKey(cursor, -1);
  }
  let longest = 0;
  let run = 0;
  let prev = null;
  days.forEach(function (d) {
    if (prev && shiftLocalDayKey(prev, 1) === d) run += 1;
    else run = 1;
    if (run > longest) longest = run;
    prev = d;
  });
  const weekdayKeys = ['dailyGoalSun', 'dailyGoalMon', 'dailyGoalTue', 'dailyGoalWed', 'dailyGoalThu', 'dailyGoalFri', 'dailyGoalSat'];
  const last7 = [];
  for (let i = 6; i >= 0; i -= 1) {
    const k = shiftLocalDayKey(today, -i);
    const parts = k.split('-').map(function (x) { return parseInt(x, 10); });
    const wd = new Date(parts[0], parts[1] - 1, parts[2]).getDay();
    last7.push({ key: k, weekdayKey: weekdayKeys[wd], checked: set.has(k), isToday: k === today });
  }
  return { days: days, current: current, longest: longest, last7: last7, todayChecked: set.has(today) };
}

function readRetentionStats() {
  const base = { correctAnswers: 0, perfectQuizzes: 0, reviewedWords: [], visited3d: false };
  try {
    const raw = JSON.parse(localStorage.getItem(RETENTION_STATS_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      base.correctAnswers = Math.max(0, Math.floor(Number(raw.correctAnswers) || 0));
      base.perfectQuizzes = Math.max(0, Math.floor(Number(raw.perfectQuizzes) || 0));
      base.reviewedWords = Array.isArray(raw.reviewedWords) ? raw.reviewedWords.filter(function (x) { return typeof x === 'string'; }).slice(-500) : [];
      base.visited3d = !!raw.visited3d;
    }
  } catch (e) { /* ignore */ }
  return base;
}

function saveRetentionStats(stats) {
  try { localStorage.setItem(RETENTION_STATS_KEY, JSON.stringify(stats)); } catch (e) { /* ignore */ }
}

function recordRetentionEvent(type, payload) {
  const stats = readRetentionStats();
  if (type === 'correct') {
    stats.correctAnswers += 1;
    recordCheckinToday();
  } else if (type === 'quiz_perfect') {
    stats.perfectQuizzes += 1;
    recordCheckinToday();
  } else if (type === 'word' && payload) {
    const id = String(payload);
    if (!stats.reviewedWords.includes(id)) {
      stats.reviewedWords.push(id);
      if (stats.reviewedWords.length > 500) stats.reviewedWords = stats.reviewedWords.slice(-500);
    }
    recordCheckinToday();
  } else if (type === 'seoul_3d') {
    stats.visited3d = true;
  }
  saveRetentionStats(stats);
  return stats;
}

function getLearningMilestones() {
  const checkin = computeCheckinSummary();
  const stats = readRetentionStats();
  const seenCount = Object.keys((state && state.srs) || {}).length;
  const wordCount = Math.max(stats.reviewedWords.length, seenCount);
  const items = [
    { id: 'first_checkin', icon: '🌱', key: 'retMsFirstCheckin', unlocked: checkin.days.length >= 1 },
    { id: 'streak_3', icon: '🔥', key: 'retMsStreak3', unlocked: checkin.current >= 3 || checkin.longest >= 3 },
    { id: 'correct_20', icon: '🎯', key: 'retMsCorrect20', unlocked: stats.correctAnswers >= 20 },
    { id: 'quiz_perfect', icon: '🏆', key: 'retMsQuizPerfect', unlocked: stats.perfectQuizzes >= 1 },
    { id: 'words_10', icon: '📚', key: 'retMsWords10', unlocked: wordCount >= 10 },
    { id: 'seoul_3d', icon: '🏙️', key: 'retMsSeoul3d', unlocked: !!stats.visited3d },
  ];
  const unlockedCount = items.filter(function (m) { return m.unlocked; }).length;
  return { items: items, unlockedCount: unlockedCount, total: items.length };
}

function retentionSectionHTML() {
  const checkin = computeCheckinSummary();
  const ms = getLearningMilestones();
  const resumeRow = readResume();
  const dueN = typeof reviewDueCount === 'function' ? reviewDueCount() : 0;

  let actionsHtml = '';
  if (resumeRow || dueN > 0) {
    actionsHtml = '<div class="ret-actions" id="retention-quick-actions">'
      + (resumeRow ? '<button type="button" class="btn secondary ret-action-btn" id="retention-continue-btn">▶ ' + esc(t('retContinueBtn')) + ' · ' + esc(resumeLabel(resumeRow)) + '</button>' : '')
      + (dueN > 0 ? '<button type="button" class="chip soft ret-due-btn" id="retention-due-btn">🔔 ' + esc(tf('retDueBadge', { n: dueN })) + '</button>' : '')
      + '</div>';
  }

  const daysHtml = checkin.last7.map(function (d) {
    const cls = 'ret-day' + (d.checked ? ' checked' : '') + (d.isToday ? ' today' : '');
    const title = d.key + ' · ' + t(d.checked ? 'retCheckedIn' : 'retNotChecked');
    return '<div class="' + cls + '" data-day="' + esc(d.key) + '" data-checked="' + (d.checked ? '1' : '0') + '" title="' + esc(title) + '">'
      + '<span class="ret-day-wd">' + esc(t(d.weekdayKey)) + '</span>'
      + '<span class="ret-day-dot" aria-hidden="true">' + (d.checked ? '✓' : '·') + '</span>'
      + '</div>';
  }).join('');

  const checkinHtml = '<div class="ret-checkin" id="retention-checkin-strip">'
    + '<div class="ret-row-head"><strong>' + esc(t('retCheckinTitle')) + '</strong>'
    + '<span class="muted" id="retention-streak-summary">' + esc(tf('retStreakSummary', { cur: checkin.current, max: checkin.longest })) + '</span></div>'
    + '<div class="ret-days" role="list" aria-label="' + esc(t('retCheckinTitle')) + '">' + daysHtml + '</div>'
    + '</div>';

  const msHtml = '<div class="ret-milestones" id="retention-milestones">'
    + '<div class="ret-row-head"><strong>' + esc(t('retMilestonesTitle')) + '</strong>'
    + '<span class="muted" id="retention-milestones-count">' + esc(tf('retMilestonesCount', { n: ms.unlockedCount, total: ms.total })) + '</span></div>'
    + '<div class="ret-ms-list">'
    + ms.items.map(function (m) {
        return '<span class="ret-ms-chip' + (m.unlocked ? ' unlocked' : '') + '" data-milestone="' + esc(m.id) + '" data-unlocked="' + (m.unlocked ? 'true' : 'false') + '">'
          + '<span aria-hidden="true">' + m.icon + '</span> ' + esc(t(m.key)) + '</span>';
      }).join('')
    + '</div></div>';

  return '<div class="ret-wrap" id="retention-hub">' + actionsHtml + checkinHtml + msHtml + '</div>';
}

function bindRetentionSection(rootEl) {
  if (!rootEl) return;
  const contBtn = rootEl.querySelector('#retention-continue-btn');
  if (contBtn) contBtn.onclick = function () { goResume(); };
  const dueBtn = rootEl.querySelector('#retention-due-btn');
  if (dueBtn) dueBtn.onclick = function () { showPanel('review'); };
}

function askAiPromptForWord(ko, meaning) {
  const cleanKo = String(ko || '').trim();
  const cleanMeaning = String(meaning || '').trim();
  if (!cleanKo) return '';
  if (cleanMeaning) return tf('askAiWordPrompt', { ko: cleanKo, meaning: cleanMeaning });
  return tf('askAiSentencePrompt', { ko: cleanKo });
}

function askAiButtonHTML(promptText) {
  if (!promptText) return '';
  return '<button type="button" class="btn ghost ask-ai-btn" data-ask-ai="' + esc(promptText) + '">✨ ' + esc(t('askAiMemberBtn')) + '</button>';
}

function askAiTutorWithPrompt(promptText) {
  const text = String(promptText || '').trim();
  if (text) {
    ensureAiChat();
    window.__pendingAiPrompt = text;
    state.aiChat.draftPrompt = text;
    saveState();
  }
  showPanel('ai', { force: true });
}

function emitPracticeAnswer(detail) {
  const payload = Object.assign({ at: Date.now() }, detail || {});
  recordCheckinToday(new Date(payload.at));
  if (payload.ok === true) recordRetentionEvent('correct');
  if (window.__koreanSiteDailyGoal && typeof window.__koreanSiteDailyGoal.recordAnswer === 'function') {
    window.__koreanSiteDailyGoal.recordAnswer(payload);
  } else {
    (window.__koreanSitePendingPracticeAnswers = window.__koreanSitePendingPracticeAnswers || []).push(payload);
  }
  try {
    window.dispatchEvent(new CustomEvent('koreansite-practice-answer', { detail: payload }));
  } catch (e) { /* ignore */ }
}
function notifyDailyGoalRender() {
  if (window.__koreanSiteDailyGoal && typeof window.__koreanSiteDailyGoal.onPanelRender === 'function') {
    window.__koreanSiteDailyGoal.onPanelRender();
  }
}
function isPracticeActiveForDailyGoal() {
  if (session && session.phase === 'question') return true;
  if (quiz && quiz._curId && !quiz._answered) return true;
  return false;
}

function getItem(id) {
  if (!id) return null;
  const tile = findTileByMistakeId(id);
  if (tile && tile.graded) return gradedTileReviewItem(tile.graded);
  if (tile) return tileReviewItem(tile.sent);
  const gradedMatch = findGradedMatchByMistakeId(id);
  if (gradedMatch) return gradedMatchReviewItem(gradedMatch);
  const board = findMatchByMistakeId(id);
  if (board) return matchReviewItem(board.ids);
  const grammar = findGrammarByMistakeId(id);
  if (grammar) return grammarReviewItem(grammar.item);
  const choice = findGradedChoiceByMistakeId(id);
  if (choice) return gradedChoiceReviewItem(choice);
  const dictated = findGradedDictationByMistakeId(id);
  if (dictated) return gradedDictationReviewItem(dictated);
  const reading = findReadingByMistakeId(id);
  if (reading) return readingReviewItem(reading);
  const newMode = findNewModeMistakeId(id);
  if (newMode) return newModeReviewItem(newMode);
  if (window.__hanjaRoots && hanjaPracticePack) {
    const hr = window.__hanjaRoots.reviewItemFromMistake(hanjaPracticePack, id);
    if (hr) return hr;
  }
  const local = ALL_ITEMS.find(x => x.id === id);
  if (local) return local;
  return dictItemCache[id] || vocabPackItem(id) || openVocabItem(id) || null;
}
function itemTopic(it) { return (it && it.topic) ? it.topic : 'person'; }

/********************
 * Mistake log helpers
 ********************/
function detectWrongPart(typed, correct) {
  typed = (typed||'').replace(/\s+/g,'').normalize('NFC');
  correct = (correct||'').replace(/\s+/g,'').normalize('NFC');
  if (!typed) return 'unknown';
  // Irregular pronoun+particle pairs (나/내, 저/제, 너/네)
  const irregPairs = [
    ['나','내가'],['나','나는'],['내','내가'],
    ['저','제가'],['저','저는'],['제','제가'],
    ['너','네가'],['너','너는'],['네','네가'],['너','니가'],
  ];
  for (const [a,b] of irregPairs) {
    if ((typed===a && correct===b) || (typed===b && correct===a)) return 'particle';
  }
  const particles = ['은','는','이','가','을','를','와','과','도','만','에','에서','으로','로','의','께','께서','한테','에게','께'];
  for (const p of particles) {
    if (correct.endsWith(p) && typed === correct.slice(0, -p.length)) return 'particle';
    if (typed.endsWith(p) && correct === typed.slice(0, -p.length)) return 'particle';
    if (correct.endsWith(p) && typed.endsWith(p) && correct.slice(0,-p.length) !== typed.slice(0,-p.length)) {
      return 'syllable';
    }
  }
  // Longer endings first
  const endings = ['습니다','ㅂ니다','이에요','예요','세요','어요','아요','해요','었어','았어','했어','겠다','네요','니다','요'];
  for (const e of endings) {
    if (correct.endsWith(e) || typed.endsWith(e)) {
      const cBase = correct.endsWith(e) ? correct.slice(0,-e.length) : correct;
      const tBase = typed.endsWith(e) ? typed.slice(0,-e.length) : typed;
      if (cBase === tBase && correct !== typed) return 'ending';
      if (correct.endsWith(e) && !typed.endsWith(e) && typed === cBase) return 'ending';
      if (typed.endsWith(e) && !correct.endsWith(e) && correct === tBase) return 'ending';
      if (correct.endsWith(e) && typed.endsWith(e) && cBase !== tBase) return 'syllable';
    }
  }
  if (Math.abs(typed.length - correct.length) <= 2) return 'syllable';
  return 'other';
}

function recordMistake(itemId, stage, part, typed, correct, reviewEntry) {
  if (!state.mistakes[itemId]) {
    state.mistakes[itemId] = { count:0, stages:{}, parts:{}, lastAt:null, lastStage:null, lastPart:null, lastTyped:null, lastCorrect:null };
  }
  const m = state.mistakes[itemId];
  m.count += 1;
  m.stages[stage] = (m.stages[stage]||0) + 1;
  const p = part || detectWrongPart(typed, correct);
  m.parts[p] = (m.parts[p]||0) + 1;
  m.lastAt = new Date().toISOString();
  m.lastStage = stage;
  m.lastPart = p;
  m.lastTyped = typed || null;
  m.lastCorrect = correct || null;
  saveState();
  enqueueReview(itemId, 0);
  if (reviewEntry && window.__mistakeReview && typeof window.__mistakeReview.recordMistake === 'function') {
    try { window.__mistakeReview.recordMistake(reviewEntry); } catch (err) { console.warn(err); }
  }
  return p;
}

/** Correct answers also enter spaced repetition (all practised words, not only mistakes). */
function srsRecordSeen(entry) {
  const api = window.__mistakeReview;
  if (!entry || !api || typeof api.recordSeen !== 'function') return null;
  try { return api.recordSeen(entry); } catch (err) { console.warn(err); return null; }
}
function practiceAnswer(ok, itemId, stage, part, typed, correct, reviewEntry) {
  if (!ok) return recordMistake(itemId, stage, part, typed, correct, reviewEntry);
  srsRecordSeen(reviewEntry);
  recordRetentionEvent('correct');
  return null;
}

function setMistakePart(itemId, part) {
  const m = state.mistakes[itemId];
  if (!m) return;
  // adjust counts best-effort
  if (m.lastPart && m.parts[m.lastPart]) {
    m.parts[m.lastPart] = Math.max(0, m.parts[m.lastPart]-1);
  }
  m.parts[part] = (m.parts[part]||0) + 1;
  m.lastPart = part;
  saveState();
}

/********************
 * Review queue
 ********************/
function enqueueReview(itemId, daysAhead) {
  let ds;
  if (!daysAhead) ds = todayStr();
  else {
    const due = new Date();
    due.setDate(due.getDate() + daysAhead);
    ds = due.toISOString().slice(0, 10);
  }
  state.reviewQueue = (state.reviewQueue||[]).filter(x => x.id !== itemId);
  state.reviewQueue.push({ id: itemId, due: ds });
  saveState();
}
function dueToday() {
  const t = todayStr();
  return (state.reviewQueue||[]).filter(x => x.due <= t);
}

/********************
 * TTS
 * 韩语朗读入口：speakKo（词卡/例句/选词造句/听写）、speakText（翻译对话，韩语走 speakKo）。
 * 低延迟、自然发音播放顺序：
 *   1) 若 KO_AUDIO_MANIFEST 有该句的预生成神经语音 MP3（audio/ko/…），优先零延迟播放（内存 Blob + Cache API 缓存，支持悬停/触摸预加载）；
 *   2) 若用户显式切换了浏览器内 Supertonic 3 引擎，则使用该引擎（带内存 PCM 缓存）；
 *   3) 否则用本机 speechSynthesis 优选高质量韩语语音（Premium/Enhanced/Siri/Neural/Google 优先，自然语速 KO_TTS_RATE=0.94）。
 * 静态站点（如 github.io）绝不请求 /api/tts，0ms 额外开销。
 ********************/
let koVoice = null;
let voicesReady = false;
let koAudioEl = null;
const KO_TTS_RATE = 0.94;
const KO_AUDIO_V = '20270101a';
const KO_AUDIO_MANIFEST_URL = 'data/audio-manifest.json?v=' + KO_AUDIO_V;
const KO_AUDIO_CACHE_NAME = 'korean-site-ko-audio-v1';
const KO_AUDIO_MANIFEST = {};
const KO_AUDIO_BLOB_CACHE = new Map();
const KO_AUDIO_BLOB_MAX = 120;
const KO_AUDIO_INFLIGHT = new Map();
let koAudioManifestPromise = null;
let koAudioManifestLoaded = false;

const KO_VOICE_ENGINE = {
  id: 'device',
  // 换音色时实现 play(text)，成功播放则返回 true（或成功的 Promise）；返回假值或未实现则走下面的兜底。
  play: null
};
const KO_VOICE_ASSET_BASE = 'voices/supertonic/';
const KO_VOICE_WORKER_REL = KO_VOICE_ASSET_BASE + 'supertonic-worker.js';
const KO_VOICE_ENGINES = [
  { id: 'device', enabled: true },
  { id: 'supertonic', enabled: true, speakers: 10, assetBase: KO_VOICE_ASSET_BASE },
  { id: 'piper', enabled: false, reasonKey: 'koVoicePiperWhy' },
  { id: 'kokoro', enabled: false, reasonKey: 'koVoiceKokoroWhy' },
  { id: 'cosyvoice', enabled: false, reasonKey: 'koVoiceCosyWhy' }
];
let koEngineAudioCtx = null;
let koEngineSource = null;
let supertonicWorker = null;
let supertonicReady = null;
let supertonicReadyFlag = false;
let supertonicGen = null;
const SUPERTONIC_PCM_CACHE = new Map();
const SUPERTONIC_PCM_MAX = 64;

function isStaticTtsHost(hostname) {
  try {
    const host = String(hostname == null ? (location && location.hostname) : hostname).toLowerCase();
    if (!host) return true;
    if (/\.github\.io$/.test(host)) return true;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') return true;
    return false;
  } catch (e) {
    return true;
  }
}
function normalizeKoAudioKey(text) {
  return String(text == null ? '' : text).trim().replace(/\s+/g, ' ');
}
function siteAsset(relPath) {
  const rel = String(relPath || '').replace(/^\//, '');
  try {
    return new URL(rel, new URL('.', location.href)).href;
  } catch (e) {
    const path = (location.pathname || '/');
    const dir = path.endsWith('/') ? path : path.replace(/[^/]*$/, '') || '/';
    return dir + rel;
  }
}
function rememberKoAudioBlob(rel, blobUrl) {
  if (!rel || !blobUrl) return;
  if (KO_AUDIO_BLOB_CACHE.has(rel)) {
    KO_AUDIO_BLOB_CACHE.delete(rel);
  } else if (KO_AUDIO_BLOB_CACHE.size >= KO_AUDIO_BLOB_MAX) {
    const oldestKey = KO_AUDIO_BLOB_CACHE.keys().next().value;
    const oldestUrl = KO_AUDIO_BLOB_CACHE.get(oldestKey);
    KO_AUDIO_BLOB_CACHE.delete(oldestKey);
    try { if (oldestUrl) URL.revokeObjectURL(oldestUrl); } catch (e) {}
  }
  KO_AUDIO_BLOB_CACHE.set(rel, blobUrl);
}
function ensureKoAudioManifest() {
  if (koAudioManifestLoaded) return Promise.resolve(KO_AUDIO_MANIFEST);
  if (koAudioManifestPromise) return koAudioManifestPromise;
  if (typeof fetch !== 'function') {
    koAudioManifestLoaded = true;
    return Promise.resolve(KO_AUDIO_MANIFEST);
  }
  koAudioManifestPromise = siteProgressTrack(fetch(siteAsset(KO_AUDIO_MANIFEST_URL), { credentials: 'same-origin' }))
    .then(function (res) {
      if (!res || !res.ok) throw new Error('manifest ' + (res && res.status));
      return res.json();
    })
    .then(function (data) {
      const items = (data && data.items && typeof data.items === 'object') ? data.items : data;
      if (items && typeof items === 'object') {
        Object.keys(items).forEach(function (k) {
          if (typeof items[k] === 'string') KO_AUDIO_MANIFEST[k] = items[k];
        });
      }
      koAudioManifestLoaded = true;
      return KO_AUDIO_MANIFEST;
    })
    .catch(function () {
      koAudioManifestLoaded = true;
      return KO_AUDIO_MANIFEST;
    });
  return koAudioManifestPromise;
}
function prefetchKoAudioRel(rel) {
  if (!rel || KO_AUDIO_BLOB_CACHE.has(rel) || KO_AUDIO_INFLIGHT.has(rel) || typeof fetch !== 'function') {
    return Promise.resolve(KO_AUDIO_BLOB_CACHE.get(rel) || null);
  }
  const url = siteAsset(rel);
  const task = (async function () {
    let cache = null;
    try { if (typeof caches !== 'undefined') cache = await caches.open(KO_AUDIO_CACHE_NAME); } catch (e) { cache = null; }
    let res = null;
    if (cache) {
      try { res = await cache.match(url); } catch (e) { res = null; }
    }
    let fromCache = !!res;
    if (!res) {
      res = await fetch(url, { credentials: 'same-origin' });
      if (!res || !res.ok) return null;
    }
    const buf = await res.arrayBuffer();
    if (!buf || !buf.byteLength) return null;
    const blob = new Blob([buf], { type: 'audio/mpeg' });
    const blobUrl = URL.createObjectURL(blob);
    rememberKoAudioBlob(rel, blobUrl);
    if (cache && !fromCache) {
      try { await cache.put(url, new Response(buf, { headers: { 'Content-Type': 'audio/mpeg' } })); } catch (e) {}
    }
    return blobUrl;
  })().catch(function () { return null; }).finally(function () {
    KO_AUDIO_INFLIGHT.delete(rel);
  });
  KO_AUDIO_INFLIGHT.set(rel, task);
  return task;
}
function prefetchKoAudio(text) {
  const key = normalizeKoAudioKey(text);
  if (!key) return;
  const rel = KO_AUDIO_MANIFEST[key];
  if (rel) prefetchKoAudioRel(rel);
}
function unlockKoAudioContext() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!koEngineAudioCtx) koEngineAudioCtx = new Ctx();
    if (koEngineAudioCtx.state === 'suspended' && koEngineAudioCtx.resume) {
      koEngineAudioCtx.resume().catch(function () {});
    }
  } catch (e) {}
}
function stopKoEngineAudio() {
  if (koEngineSource) {
    try { koEngineSource.stop(); } catch (e) {}
    koEngineSource = null;
  }
}
function stopKoAudio() {
  stopKoEngineAudio();
  if (koAudioEl) {
    try { koAudioEl.pause(); koAudioEl.removeAttribute('src'); koAudioEl.load(); } catch (e) {}
    koAudioEl = null;
  }
}
function playStaticKo(text, onFail) {
  const key = normalizeKoAudioKey(text);
  const rel = KO_AUDIO_MANIFEST[key];
  if (!rel) { onFail(); return; }
  stopKoAudio();
  if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) {
    try { speechSynthesis.cancel(); } catch (e) {}
  }
  const cachedBlobUrl = KO_AUDIO_BLOB_CACHE.get(rel);
  const src = cachedBlobUrl || siteAsset(rel);
  const a = new Audio(src);
  a.preload = 'auto';
  koAudioEl = a;
  let failed = false;
  const fail = function () {
    if (failed) return;
    failed = true;
    if (koAudioEl === a) { stopKoAudio(); onFail(); }
  };
  a.addEventListener('error', fail, { once: true });
  const p = a.play();
  if (p && p.catch) p.catch(fail);
  // Populate in-memory Blob + Cache API in background so next tap is <5ms
  if (!cachedBlobUrl) prefetchKoAudioRel(rel);
}

function rankKoVoice(v) {
  if (!v) return -1000;
  const lang = String(v.lang || '').toLowerCase();
  const name = String(v.name || '').toLowerCase();
  const isKo = /^ko(-|_|$)/.test(lang) || /korean|한국/.test(name);
  if (!isKo) return -1000;
  let score = 0;
  if (lang === 'ko-kr' || lang === 'ko_kr') score += 10;
  if (/premium|enhanced|neural|natural|wavenet|online/.test(name)) score += 100;
  if (/sunhi|injoon|ji-?min|bongjin|gookmin|seo-?hyeon|soonbok|yu-?jin|hyunsu/.test(name)) score += 80;
  if (/siri|yuna|sora/.test(name)) score += 70;
  if (/google/.test(name)) score += 65;
  if (/minsu|heami/.test(name)) score += 40;
  if (/compact|espeak|festival|mbrola|eloquence/.test(name)) score -= 40;
  if (v.localService === false) score += 15;
  return score;
}
function pickBestKoVoice(voices) {
  const list = Array.isArray(voices) ? voices : [];
  let best = null;
  let bestScore = -999;
  for (let i = 0; i < list.length; i++) {
    const s = rankKoVoice(list[i]);
    if (s > bestScore) {
      bestScore = s;
      best = list[i];
    }
  }
  return best;
}
function refreshVoices() {
  const voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  koVoice = pickBestKoVoice(voices);
  voicesReady = true;
  return koVoice;
}
if (typeof speechSynthesis !== 'undefined') {
  refreshVoices();
  speechSynthesis.onvoiceschanged = refreshVoices;
}
if (typeof window !== 'undefined') {
  const kickManifest = function () { ensureKoAudioManifest(); };
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(kickManifest, { timeout: 600 });
  } else {
    setTimeout(kickManifest, 60);
  }
}

function speakKoFallback(text) {
  if (!window.speechSynthesis) {
    toast(t('noKoVoice'));
    return false;
  }
  refreshVoices();
  // iOS Safari and Android Chrome often return an empty voice list until the first
  // utterance; then lang="ko-KR" alone lets the system pick its Korean voice.
  const voiceListEmpty = !(speechSynthesis.getVoices() || []).length;
  if (!koVoice && !voiceListEmpty) {
    toast(t('noKoVoice'));
    return false;
  }
  stopKoAudio();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  if (koVoice) u.voice = koVoice;
  u.rate = KO_TTS_RATE;
  u.pitch = 1.0;
  speechSynthesis.speak(u);
  return true;
}
function setKoVoiceStatus(msg) {
  const el = document.getElementById('s-ko-status');
  if (el) el.textContent = msg || '';
}
function playPcmSamples(samples, sampleRate) {
  return new Promise(function (resolve, reject) {
    stopKoAudio();
    if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) {
      try { speechSynthesis.cancel(); } catch (e) {}
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { reject(new Error('no AudioContext')); return; }
    if (!koEngineAudioCtx) koEngineAudioCtx = new Ctx();
    const ctx = koEngineAudioCtx;
    const go = function () {
      try {
        const buf = ctx.createBuffer(1, samples.length, sampleRate || 44100);
        buf.getChannelData(0).set(samples);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        koEngineSource = src;
        src.onended = function () { if (koEngineSource === src) koEngineSource = null; resolve(true); };
        src.start();
      } catch (e) { reject(e); }
    };
    if (ctx.state === 'suspended' && ctx.resume) {
      ctx.resume().then(go).catch(reject);
    } else {
      go();
    }
  });
}
function handleSupertonicMessage(d) {
  if (!d) return;
  if (d.type === 'sherpa-onnx-tts-progress') {
    const p = d.progress;
    if (p && p.count) {
      const part = (p.index + 1) + '/' + p.count;
      setKoVoiceStatus(t('koVoiceLoading') + ' ' + part);
    } else if (d.status) {
      setKoVoiceStatus(String(d.status));
    }
    return;
  }
  if (d.type === 'sherpa-onnx-tts-generation-progress') return;
  if (d.type === 'sherpa-onnx-tts-ready') {
    supertonicReadyFlag = true;
    if (supertonicReady && supertonicReady._resolve) {
      const r = supertonicReady._resolve;
      supertonicReady._resolve = null;
      r(supertonicWorker);
    }
    setKoVoiceStatus('');
    return;
  }
  if (d.type === 'sherpa-onnx-tts-result') {
    if (supertonicGen) {
      const g = supertonicGen;
      supertonicGen = null;
      g.resolve({ samples: d.samples, sampleRate: d.sampleRate });
    }
    return;
  }
  if (d.type === 'error') {
    const err = new Error(d.message || 'supertonic error');
    supertonicReadyFlag = false;
    if (supertonicReady && supertonicReady._resolve) {
      const r = supertonicReady._reject;
      supertonicReady._resolve = null;
      supertonicReady = null;
      if (r) r(err);
    }
    if (supertonicGen) {
      const g = supertonicGen;
      supertonicGen = null;
      g.reject(err);
    }
  }
}
function ensureSupertonic() {
  if (supertonicReady) return supertonicReady;
  toast(t('koVoiceLoading'), 8000);
  setKoVoiceStatus(t('koVoiceLoading'));
  let resolve, reject;
  const p = new Promise(function (res, rej) { resolve = res; reject = rej; });
  p._resolve = resolve;
  p._reject = reject;
  supertonicReady = p;
  try {
    const w = new Worker(siteAsset(KO_VOICE_WORKER_REL));
    supertonicWorker = w;
    w.onmessage = function (ev) { handleSupertonicMessage(ev.data || {}); };
    w.onerror = function (ev) {
      const err = new Error((ev && ev.message) || 'supertonic worker error');
      supertonicReadyFlag = false;
      if (supertonicReady && supertonicReady._reject) {
        const r = supertonicReady._reject;
        supertonicReady._resolve = null;
        supertonicReady = null;
        r(err);
      }
      if (supertonicGen) { const g = supertonicGen; supertonicGen = null; g.reject(err); }
    };
    w.postMessage({ type: 'init' });
    setTimeout(function () {
      if (supertonicReady && supertonicReady._reject) {
        const r = supertonicReady._reject;
        supertonicReady._resolve = null;
        supertonicReady = null;
        supertonicReadyFlag = false;
        r(new Error('supertonic init timeout'));
      }
    }, 180000);
  } catch (e) {
    supertonicReady = null;
    reject(e);
  }
  p.catch(function () {
    try { if (supertonicWorker) supertonicWorker.terminate(); } catch (e) {}
    supertonicWorker = null;
  });
  return p;
}
function generateSupertonic(text, sid) {
  const cacheKey = String(sid || 0) + '|' + normalizeKoAudioKey(text);
  if (SUPERTONIC_PCM_CACHE.has(cacheKey)) {
    return Promise.resolve(SUPERTONIC_PCM_CACHE.get(cacheKey));
  }
  return ensureSupertonic().then(function (w) {
    return new Promise(function (resolve, reject) {
      if (supertonicGen) {
        const old = supertonicGen;
        supertonicGen = null;
        try { old.reject(new Error('cancelled')); } catch (e) {}
      }
      supertonicGen = {
        resolve: function (audio) {
          if (audio && audio.samples && audio.samples.length) {
            if (SUPERTONIC_PCM_CACHE.size >= SUPERTONIC_PCM_MAX) {
              SUPERTONIC_PCM_CACHE.delete(SUPERTONIC_PCM_CACHE.keys().next().value);
            }
            SUPERTONIC_PCM_CACHE.set(cacheKey, audio);
          }
          resolve(audio);
        },
        reject: reject
      };
      w.postMessage({
        type: 'generateWithConfig',
        text: text,
        sid: sid,
        speed: 1.0,
        genConfig: { sid: sid, speed: 1.0, numSteps: 5, extra: { lang: 'ko' } }
      });
    });
  });
}
function playSupertonicKo(text, sid) {
  unlockKoAudioContext();
  if (!supertonicReadyFlag) {
    ensureSupertonic();
    toast(t('koVoiceLoadingFallback'), 6000);
    setKoVoiceStatus(t('koVoiceLoadingFallback'));
    return false;
  }
  return generateSupertonic(text, sid).then(function (audio) {
    if (!audio || !audio.samples || !audio.samples.length) throw new Error('empty audio');
    setKoVoiceStatus('');
    return playPcmSamples(audio.samples, audio.sampleRate);
  });
}
function getKoVoiceChoice() {
  const choice = sanitizeKoVoiceChoice(state && state.koVoiceChoice);
  if (state) state.koVoiceChoice = choice;
  return choice;
}
function setKoVoiceChoice(engine, sid) {
  const choice = sanitizeKoVoiceChoice({ engine: engine, sid: sid });
  if (!state.koVoiceChoice) state.koVoiceChoice = defaultState().koVoiceChoice;
  state.koVoiceChoice = choice;
  saveState();
  applyKoVoiceEngine();
  return choice;
}
function applyKoVoiceEngine() {
  const choice = getKoVoiceChoice();
  if (choice.engine === 'supertonic') {
    KO_VOICE_ENGINE.id = 'supertonic';
    KO_VOICE_ENGINE.sid = choice.sid;
    KO_VOICE_ENGINE.play = function (text) { return playSupertonicKo(text, choice.sid); };
  } else {
    KO_VOICE_ENGINE.id = 'device';
    KO_VOICE_ENGINE.sid = 0;
    KO_VOICE_ENGINE.play = null;
  }
}
function speakKoWithEngineOrDevice(text) {
  try {
    if (KO_VOICE_ENGINE && typeof KO_VOICE_ENGINE.play === 'function') {
      const r = KO_VOICE_ENGINE.play(text);
      if (r && typeof r.then === 'function') {
        r.then(function (ok) {
          if (!ok) speakKoFallback(text);
        }).catch(function (e) {
          if (e && e.message === 'cancelled') return;
          console.warn('KO_VOICE_ENGINE.play failed', e);
          toast(t('koVoiceLoadFail'));
          setKoVoiceStatus(t('koVoiceLoadFail'));
          speakKoFallback(text);
        });
        return true;
      }
      if (r) return true;
    }
  } catch (e) { console.warn('KO_VOICE_ENGINE.play failed', e); }
  return speakKoFallback(text);
}
function speakKo(text) {
  const key = normalizeKoAudioKey(text);
  if (!key) return false;
  if (KO_AUDIO_MANIFEST[key]) {
    playStaticKo(key, function () { speakKoWithEngineOrDevice(key); });
    return true;
  }
  return speakKoWithEngineOrDevice(key);
}
function hasHangul(text) {
  return /[\uAC00-\uD7A3]/.test(String(text || ''));
}
function handleKoSpeakActivation(btn, ev) {
  if (!btn || btn.disabled) return;
  if (ev) {
    ev.preventDefault();
    ev.stopPropagation();
  }
  if (btn.classList.contains('gloss-speak')) {
    const speak = (window.__koreanSite && typeof window.__koreanSite.speakKo === 'function')
      ? window.__koreanSite.speakKo
      : speakKo;
    speak(btn.getAttribute('data-ko') || '');
    return;
  }
  if (btn.classList.contains('tr-speak')) {
    const say = (window.__koreanSite && typeof window.__koreanSite.speakText === 'function')
      ? window.__koreanSite.speakText
      : speakText;
    say(btn.getAttribute('data-text') || '', btn.getAttribute('data-lang') || 'ko');
  }
}
function installKoSpeakDelegation() {
  if (installKoSpeakDelegation._on) return;
  installKoSpeakDelegation._on = true;
  document.addEventListener('click', function (ev) {
    const btn = ev.target && ev.target.closest && ev.target.closest('.gloss-speak, .tr-speak');
    if (!btn) return;
    handleKoSpeakActivation(btn, ev);
  });
  const prefetchFromEvent = function (ev) {
    const btn = ev.target && ev.target.closest && ev.target.closest('.gloss-speak[data-ko]');
    if (!btn || btn.disabled) return;
    prefetchKoAudio(btn.getAttribute('data-ko') || '');
  };
  document.addEventListener('pointerenter', prefetchFromEvent, true);
  document.addEventListener('touchstart', prefetchFromEvent, { passive: true, capture: true });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const btn = ev.target && ev.target.closest && ev.target.closest('.gloss-speak, .tr-speak');
    if (!btn) return;
    handleKoSpeakActivation(btn, ev);
  });
}


/********************
 * UI helpers
 ********************/
function toast(msg, ms, sound) {
  const fb = window.koreanSiteFeedback;
  if (fb && typeof fb.toast === 'function') { try { fb.toast(msg, { ms: ms, sound: sound || false }); return; } catch (e) { /* fall back */ } }
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), ms || 2200);
}
/** 第七轮：答题对错微动效 + 音效 + 连击（ui-feedback.mjs，未加载时静默跳过）。 */
function kbFx(ok, combo, target) {
  const fb = window.koreanSiteFeedback;
  if (!fb || typeof fb.answer !== 'function') return;
  try { fb.answer(!!ok, { combo: combo !== false && combo !== 0 && combo !== null, target: target }); } catch (e) { /* ignore */ }
}
function kbCheckin(kind, vars) {
  const fb = window.koreanSiteFeedback;
  if (!fb || typeof fb.checkin !== 'function') return;
  try { fb.checkin(kind, vars); } catch (e) { /* ignore */ }
}
function esc(s) {
  return String(s==null?'':s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
function glossKo(item) {
  return (item && (item.glossKo || (item.gloss && item.gloss.ko))) || '';
}
function meaningLabel(item) {
  if (!item) return '';
  if (state.uiLang === 'ko') return glossKo(item) || item.en || '';
  if (state.uiLang === 'en') return item.en || '';
  if (state.uiLang === 'zh') return item.zh || item.en || '';
  const parts = [];
  if (state.showKO) parts.push(glossKo(item));
  if (state.showEN) parts.push(item.en);
  if (state.showZH) parts.push(item.zh);
  return parts.filter(Boolean).join(' / ') || item.en || '';
}
function glossSpeakBtnHTML(ko) {
  const text = String(ko == null ? '' : ko).trim();
  if (!text) return '';
  return ' <button type="button" class="chip gloss-speak" data-ko="'+esc(text)+'" aria-label="'+esc(t('trSpeak'))+'">🔊 '+esc(t('trSpeak'))+'</button>';
}
function koBigHTML(ko, style) {
  const text = String(ko == null ? '' : ko).trim();
  if (!text) return '';
  const extra = style ? ' style="'+esc(style)+'"' : '';
  return '<div class="ko-big"'+extra+'>'+esc(text)+glossSpeakBtnHTML(text)+'</div>';
}
function koTextHTML(ko, opts) {
  opts = opts || {};
  const text = String(ko == null ? '' : ko).trim();
  if (!text) return '';
  let h = opts.strong ? '<strong>'+esc(text)+'</strong>' : esc(text);
  if (!opts.noSpeak) h += glossSpeakBtnHTML(text);
  return h;
}
function zhGlossLineHTML(item) {
  const zh = item && item.zh;
  if (!zh) return '';
  const hanja = item.hanja ? String(item.hanja).trim() : '';
  const ko = item.ko ? String(item.ko) : '';
  const roma = ko ? romanizeHangul(ko) : '';
  let line = esc(zh);
  if (hanja) line += '<span class="gloss-hanja">【'+esc(hanja)+'】</span>';
  if (roma) line += ' <span class="gloss-roma">'+esc(roma)+'</span>';
  if (ko) line += glossSpeakBtnHTML(ko);
  return line;
}
function meaningHTML(item, opts) {
  opts = opts || {};
  const showEN = opts.forceEN != null ? opts.forceEN : state.showEN;
  const showZH = opts.forceZH != null ? opts.forceZH : state.showZH;
  const showKO = opts.forceKO != null ? opts.forceKO : state.showKO;
  let h = '<div class="meaning">';
  if (showKO) {
    const koShown = glossKo(item) || item.ko;
    const koSpeak = item && item.ko ? item.ko : koShown;
    h += '<div class="ko">'+esc(koShown || '')+glossSpeakBtnHTML(koSpeak)+'</div>';
  }
  if (showEN && item && item.en) h += '<div class="en">'+esc(item.en)+'</div>';
  if (showZH) h += '<div class="zh">'+(zhGlossLineHTML(item) || (item && item.zh ? esc(item.zh) : ''))+'</div>';
  if (!showKO && !showEN && !showZH) h += '<div class="muted">'+esc(t('none'))+'</div>';
  h += '</div>';
  return h;
}
function exampleHTML(ex) {
  if (!ex || !ex.ko) return '';
  let h = '<div class="example"><div class="example-head"><div class="ko-example-sentence">'+koTextHTML(ex.ko)+'</div></div>';
  if (state.showKO && ex.ko) {/* 词条例文本身已是韩语，韩语界面不再重复一层释义 */}
  if (state.showEN && ex.en) h += '<div class="en muted">'+esc(ex.en)+'</div>';
  if (state.showZH && ex.zh) h += '<div class="zh muted">'+esc(ex.zh)+'</div>';
  h += '</div>';
  return h;
}
function topikLabel(level, item) {
  const n = Number(level) || 0;
  if (!n) return t('gradeNone');
  // Author-set difficulty numbers have no cited official TOPIK source.
  // Dictionary 초급/중급/고급 is a different scale and is not relabeled here.
  if (!(item && item.topikSource)) return t('gradeHeuristic') + ' ' + n;
  const lang = state.uiLang || 'zh';
  if (lang === 'ko') return 'TOPIK ' + n + '급';
  if (lang === 'en') return 'TOPIK Level ' + n;
  return 'TOPIK ' + n + '级';
}
function stageLabel(stageKey) {
  // old saved mistakes may store stage "usage"; UI shows Type/유형/类型
  return t('stage_' + stageKey);
}
function badgesHTML(item) {
  if (item && (item.source === 'tile' || item.source === 'match' || item.source === 'grammar' || item.source === 'reading')) return '<span class="badge">'+esc(t('gradeNone'))+'</span>';
  if (item && (item.source === 'krdict' || item.source === 'pack')) {
    let h = '';
    if (item.unit) h += '<span class="badge">'+esc(dictLabel('unit', item.unit))+'</span> ';
    h += '<span class="badge">'+esc(dictLabel('pos', item.pos))+'</span> ';
    h += '<span class="badge diff">'+esc(dictLabel('level', item.level||'없음'))+'</span>';
    return h;
  }
  return '<span class="badge">'+esc(t('topic_'+itemTopic(item)))+'</span> '
    + '<span class="badge reg-'+esc(item.register)+'">'+esc(t('reg_'+item.register))+'</span> '
    + '<span class="badge">'+esc(t('cat_'+item.category))+'</span> '
    + '<span class="badge diff">'+esc(topikLabel(item.difficulty, item))+'</span>'
    + (item.sample ? ' <span class="badge">'+esc(t('sample'))+'</span>' : '');
}

/********************
 * Header + Nav
 ********************/
const UI_LANG_ORDER = ['zh','ko','en'];
const UI_LANG_LABELS = { zh: '中文', ko: '한국어', en: 'English' };
// 语言按钮名称跟随当前界面语言，韩语界面里不出现「中文」这样的中文按钮字样。
const UI_LANG_LABELS_BY_UI = {
  ko: { zh: '중국어', ko: '한국어', en: 'English' },
  en: { zh: 'Chinese', ko: '한국어', en: 'English' },
};
function uiLangButtonLabel(l) {
  const pack = UI_LANG_LABELS_BY_UI[state.uiLang];
  return (pack && pack[l]) || UI_LANG_LABELS[l] || l;
}
const UI_LANG_DRAG_SLOP = 9;
const UI_LANG_SETTLE_MS = 190; // matches the accepted .18s theme-switch travel
let uiLangSliderBound = false;
let uiLangDrag = null;
let uiLangSuppressClickUntil = 0;
let uiLangSyncFrame = 0;
let uiLangResizeObserver = null;
let uiLangRenderTimer = 0;
let uiLangRenderFocus = false;

function uiLangIndex(lang) {
  const index = UI_LANG_ORDER.indexOf(lang);
  return index < 0 ? 0 : index;
}

function uiLangReadPos(seg) {
  const parsed = parseFloat(seg && seg.style.getPropertyValue('--lang-pos'));
  return Number.isFinite(parsed) ? Math.min(2, Math.max(0, parsed)) : uiLangIndex(state.uiLang);
}

function uiLangGeometry(seg) {
  if (!seg || !seg.isConnected) return null;
  const buttons = Array.from(seg.querySelectorAll('button[data-lang]'));
  if (!buttons.length) return null;
  const segRect = seg.getBoundingClientRect();
  const style = getComputedStyle(seg);
  const originX = segRect.left + (parseFloat(style.borderLeftWidth) || 0);
  const slots = buttons.map(function (button) {
    const rect = button.getBoundingClientRect();
    const left = rect.left - originX;
    return {
      button: button,
      lang: button.dataset.lang,
      left: left,
      width: rect.width,
      right: left + rect.width,
      center: left + rect.width / 2
    };
  });
  return {
    seg: seg,
    slots: slots,
    travel: Math.max(1, (slots[slots.length - 1].center - slots[0].center) / (slots.length - 1))
  };
}

function uiLangPaint(pos) {
  const seg = document.getElementById('ui-lang-seg');
  if (!seg) return 0;
  const firstPaint = seg.dataset.langPainted !== '1';
  if (firstPaint) seg.classList.add('lang-no-transition');
  const clamped = Math.min(2, Math.max(0, Number.isFinite(pos) ? pos : uiLangIndex(state.uiLang)));
  seg.style.setProperty('--lang-pos', String(clamped));
  const geom = uiLangGeometry(seg);
  if (!geom || geom.slots.length < 2) return clamped;
  const lower = Math.min(geom.slots.length - 2, Math.floor(clamped));
  const fraction = clamped - lower;
  const from = geom.slots[lower];
  const to = geom.slots[lower + 1];
  const left = from.left + (to.left - from.left) * fraction;
  const width = from.width + (to.width - from.width) * fraction;
  seg.style.setProperty('--lang-x', left.toFixed(2) + 'px');
  seg.style.setProperty('--lang-w', width.toFixed(2) + 'px');
  const nearest = Math.round(clamped);
  geom.slots.forEach(function (slot, index) {
    const selected = index === nearest;
    slot.button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    slot.button.classList.toggle('active', selected);
  });
  if (firstPaint) {
    void seg.offsetWidth;
    requestAnimationFrame(function () {
      seg.classList.remove('lang-no-transition');
      seg.dataset.langPainted = '1';
    });
  }
  return clamped;
}

function observeUiLangGeometry() {
  if (!uiLangResizeObserver) return;
  const seg = document.getElementById('ui-lang-seg');
  if (!seg) return;
  uiLangResizeObserver.disconnect();
  uiLangResizeObserver.observe(seg);
  seg.querySelectorAll('button[data-lang]').forEach(function (button) {
    uiLangResizeObserver.observe(button);
  });
}

function scheduleUiLangSync() {
  if (uiLangSyncFrame) return;
  uiLangSyncFrame = requestAnimationFrame(function () {
    uiLangSyncFrame = 0;
    // Never let a layout observer snap the thumb back while a finger/mouse is
    // still controlling the continuous position.
    if (uiLangDrag && uiLangDrag.active) return;
    uiLangPaint(uiLangIndex(state.uiLang));
  });
}

function syncUiLangSlider() {
  const seg = document.getElementById('ui-lang-seg');
  if (!seg) return;
  uiLangPaint(uiLangIndex(state.uiLang));
}

function focusUiLangButton(lang) {
  const next = document.querySelector('#ui-lang-seg button[data-lang="'+lang+'"]');
  if (!next) return;
  try { next.focus({ preventScroll: true }); } catch (e) { next.focus(); }
}

function paintUiLangImmediate() {
  const seg = document.getElementById('ui-lang-seg');
  if (!seg) return;
  seg.classList.add('lang-no-transition');
  uiLangPaint(uiLangIndex(state.uiLang));
  void seg.offsetWidth;
  requestAnimationFrame(function () { seg.classList.remove('lang-no-transition'); });
}

function finishUiLangRender() {
  clearTimeout(uiLangRenderTimer);
  uiLangRenderTimer = 0;
  if (LAZY_LANG_FILES[state.uiLang] && !I18N[state.uiLang]) {
    // 文案包还在路上：等它到了再整页重画，避免先闪一遍中文
    uiLangRenderTimer = -1;
    ensureLangPack(state.uiLang).then(function () { if (uiLangRenderTimer === -1) finishUiLangRender(); });
    return;
  }
  const focus = uiLangRenderFocus;
  uiLangRenderFocus = false;
  renderAll();
  // The language swap can change font metrics, so re-measure once without a
  // second transition; the travel has already finished by now.
  paintUiLangImmediate();
  if (focus) focusUiLangButton(state.uiLang);
}

function scheduleUiLangRender(focus) {
  uiLangRenderFocus = focus;
  clearTimeout(uiLangRenderTimer);
  uiLangRenderTimer = 0;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    finishUiLangRender();
    return;
  }
  // The full UI re-render rebuilds the practice panel. Defer it until the
  // thumb has finished travelling, otherwise that synchronous layout work
  // runs before the first animation frame and the thumb appears to jump.
  uiLangRenderTimer = setTimeout(finishUiLangRender, UI_LANG_SETTLE_MS);
}

function selectUiLang(lang, focus) {
  if (UI_LANG_ORDER.indexOf(lang) < 0) return;
  const changed = state.uiLang !== lang;
  ensureLangPack(lang);
  applyUiLangChoice(lang);
  // 手动切换后把网址里的 lang 一起改掉，刷新时不会被旧的 ?lang= 覆盖。
  try {
    const u = new URL(location.href);
    if (u.searchParams.has('lang')) {
      u.searchParams.set('lang', lang);
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }
  } catch (e) { /* ignore */ }
  saveState();
  if (!changed) {
    renderAll();
    if (focus) focusUiLangButton(lang);
    return;
  }
  // Reuse the one mounted thumb so the browser can interpolate its current
  // transform to the new slot. renderHeader() only replaces the buttons.
  uiLangPaint(uiLangIndex(lang));
  if (focus) focusUiLangButton(lang);
  scheduleUiLangRender(focus);
}

function cancelUiLangDrag() {
  if (!uiLangDrag) return;
  const stateAtStart = uiLangDrag;
  uiLangDrag = null;
  const seg = document.getElementById('ui-lang-seg');
  if (seg) seg.classList.remove('dragging');
  uiLangPaint(stateAtStart.startPos);
}

function bindUiLangSlider() {
  const seg = document.getElementById('ui-lang-seg');
  if (!seg) return;
  if (uiLangSliderBound) {
    observeUiLangGeometry();
    scheduleUiLangSync();
    return;
  }
  uiLangSliderBound = true;
  if ('ResizeObserver' in window) uiLangResizeObserver = new ResizeObserver(function () { scheduleUiLangSync(); });
  window.addEventListener('resize', scheduleUiLangSync, { passive: true });
  window.addEventListener('koreansthemechange', scheduleUiLangSync);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(scheduleUiLangSync).catch(function () {});
  }
  window.addEventListener('load', scheduleUiLangSync, { once: true });

  seg.addEventListener('pointerdown', function (event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const geom = uiLangGeometry(seg);
    if (!geom) return;
    uiLangSuppressClickUntil = 0;
    uiLangDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startPos: uiLangReadPos(seg),
      startLang: state.uiLang,
      travel: geom.travel,
      active: false,
      decided: false,
      scroll: false
    };
    try { seg.setPointerCapture(event.pointerId); } catch (error) { /* synthetic pointer */ }
  });

  seg.addEventListener('pointermove', function (event) {
    if (!uiLangDrag || event.pointerId !== uiLangDrag.id) return;
    const dx = event.clientX - uiLangDrag.x;
    const dy = event.clientY - uiLangDrag.y;
    if (!uiLangDrag.decided) {
      if (Math.hypot(dx, dy) < UI_LANG_DRAG_SLOP) return;
      uiLangDrag.decided = true;
      if (Math.abs(dy) > Math.abs(dx)) {
        uiLangDrag.scroll = true;
        return;
      }
      uiLangDrag.active = true;
      seg.classList.add('dragging');
    }
    if (!uiLangDrag.active || uiLangDrag.scroll) return;
    if (event.cancelable) event.preventDefault();
    uiLangPaint(uiLangDrag.startPos + dx / uiLangDrag.travel);
  }, { passive: false });

  seg.addEventListener('pointerup', function (event) {
    if (!uiLangDrag || event.pointerId !== uiLangDrag.id) return;
    const drag = uiLangDrag;
    uiLangDrag = null;
    seg.classList.remove('dragging');
    const wasActive = drag.active && !drag.scroll;
    if (wasActive) {
      uiLangSuppressClickUntil = Date.now() + 700;
      const pos = uiLangReadPos(seg);
      const next = Math.round(pos);
      const lang = UI_LANG_ORDER[Math.min(UI_LANG_ORDER.length - 1, Math.max(0, next))];
      if (lang !== drag.startLang) selectUiLang(lang, false);
      else uiLangPaint(uiLangIndex(lang));
    } else {
      if (drag.scroll) {
        uiLangSuppressClickUntil = Date.now() + 700;
      }
      uiLangPaint(uiLangIndex(drag.startLang));
    }
  });

  seg.addEventListener('pointercancel', function (event) {
    if (!uiLangDrag || event.pointerId !== uiLangDrag.id) return;
    cancelUiLangDrag();
    uiLangSuppressClickUntil = Date.now() + 700;
  });

  seg.addEventListener('lostpointercapture', function (event) {
    if (event.target !== seg || !uiLangDrag || event.pointerId !== uiLangDrag.id) return;
    cancelUiLangDrag();
    uiLangSuppressClickUntil = Date.now() + 700;
  });

  seg.addEventListener('click', function (event) {
    let button = event.target && event.target.closest ? event.target.closest('button[data-lang]') : null;
    // Explicit parent capture retargets a touch tap's click to the track.
    if (!button && event.target === seg) {
      const slots = uiLangGeometry(seg).slots;
      const localX = event.clientX - seg.getBoundingClientRect().left - seg.clientLeft;
      button = slots.reduce((nearest, slot) => Math.abs(slot.center-localX) < Math.abs(nearest.center-localX) ? slot : nearest).button;
    }
    if (!button || !seg.contains(button)) return;
    if (Date.now() < uiLangSuppressClickUntil) {
      event.preventDefault();
      return;
    }
    selectUiLang(button.dataset.lang, true);
  });

  seg.addEventListener('keydown', function (event) {
    const button = event.target && event.target.closest ? event.target.closest('button[data-lang]') : null;
    if (!button) return;
    const index = UI_LANG_ORDER.indexOf(button.dataset.lang);
    if (index < 0) return;
    let next = index;
    if (event.key === 'ArrowLeft') next = Math.max(0, index - 1);
    else if (event.key === 'ArrowRight') next = Math.min(UI_LANG_ORDER.length - 1, index + 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = UI_LANG_ORDER.length - 1;
    else if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      selectUiLang(button.dataset.lang, true);
      return;
    } else if (event.key === 'Escape' && uiLangDrag) {
      event.preventDefault();
      cancelUiLangDrag();
      return;
    } else {
      return;
    }
    event.preventDefault();
    if (next !== index) selectUiLang(UI_LANG_ORDER[next], true);
  });

  observeUiLangGeometry();
  syncUiLangSlider();
}

function renderHeader() {
  const bn = document.getElementById('brand-name');
  if (bn) bn.textContent = t('brandName');
  document.getElementById('brand-sub').textContent = t('brandSub');
  document.title = state.uiLang === 'ko' ? '동행 · Together · 중국어권 학습자를 위한 한국어 학습 사이트' : (state.uiLang === 'en' ? '동행 · Together · Korean for Chinese speakers' : '동행 · Together · 同行');
  const seg = document.getElementById('ui-lang-seg');
  const activeLang = UI_LANG_ORDER.indexOf(state.uiLang) < 0 ? 'zh' : state.uiLang;
  // Keep the mounted thumb across re-renders: replacing it would restart the
  // .18s travel from the new paint, which reads as a jump instead of a slide.
  if (!seg.querySelector('.lang-thumb')) {
    seg.insertAdjacentHTML('afterbegin', '<span class="lang-thumb" aria-hidden="true"></span>');
  }
  seg.querySelectorAll('button[data-lang]').forEach(function (button) { button.remove(); });
  seg.insertAdjacentHTML('beforeend', UI_LANG_ORDER.map(function (l) {
      const selected = activeLang === l;
      return '<button type="button" data-lang="'+l+'" class="'+(selected?'active':'')+'" aria-pressed="'+(selected?'true':'false')+'">'+esc(uiLangButtonLabel(l))+'</button>';
    }).join(''));
  bindUiLangSlider();
  const mt = document.getElementById('meaning-toggles');
  mt.innerHTML =
    '<span class="muted" style="align-self:center">'+esc(t('meaningShow'))+'</span>'
    + '<button type="button" class="chip soft '+(state.showKO?'active':'')+'" id="tog-ko">'+esc(t('meaningKO'))+'</button>'
    + '<button type="button" class="chip soft '+(state.showEN?'active':'')+'" id="tog-en">'+esc(t('meaningEN'))+'</button>'
    + '<button type="button" class="chip soft '+(state.showZH?'active':'')+'" id="tog-zh">'+esc(t('meaningZH'))+'</button>';
  document.getElementById('tog-ko').onclick = () => { state.showKO = !state.showKO; saveState(); renderAll(); };
  document.getElementById('tog-en').onclick = () => { state.showEN = !state.showEN; saveState(); renderAll(); };
  document.getElementById('tog-zh').onclick = () => { state.showZH = !state.showZH; saveState(); renderAll(); };
}

// 侧栏条目来自 site-nav.js（首页、翻译页、星云页共用同一份）
const NAV = (window.SITE_NAV ? window.SITE_NAV.items : []).map(function (n) {
  if (n.spacer) return n;
  return n.page ? { id: n.id, icon: n.icon, key: n.key, href: n.page } : { id: n.id, icon: n.icon, key: n.key };
});
function reviewDueCount() {
  if (!window.__mistakeReview || typeof window.__mistakeReview.countDue !== 'function') return 0;
  try { return window.__mistakeReview.countDue() || 0; } catch { return 0; }
}
function todayDueCount() {
  try { return typeof dueToday === 'function' ? (dueToday() || []).length : 0; } catch { return 0; }
}
function navDueBadgeHTML() {
  const n = reviewDueCount() + todayDueCount();
  if (!n) return '';
  return '<span class="nav-due-badge">'+esc(String(n > 99 ? '99+' : n))+'</span>';
}
let currentPanel = 'practice';

document.getElementById('nav-toggle').onclick = () => document.body.classList.toggle('nav-open');
document.getElementById('nav-backdrop').onclick = () => document.body.classList.remove('nav-open');
let lastNavRenderKey = '';
function renderNav() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  const badgeHtml = navDueBadgeHTML();
  const navKey = String(state.uiLang || 'zh') + '|' + badgeHtml;
  if (nav.childElementCount > 0 && lastNavRenderKey === navKey) {
    nav.querySelectorAll('[data-panel]').forEach(el => {
      el.classList.toggle('active', el.dataset.panel === currentPanel);
    });
    return;
  }
  lastNavRenderKey = navKey;
  nav.setAttribute('aria-label', state.uiLang === 'ko' ? '주 메뉴' : (state.uiLang === 'en' ? 'Main navigation' : '主导航'));
  nav.innerHTML = NAV.map(n => {
    if (n.spacer) return '<div class="nav-spacer"></div>';
    if (n.sep) return '<div class="nav-sep" role="separator"></div>';
    const badge = n.id === 'review-hub' ? badgeHtml : '';
    if (n.href) {
      return '<a class="nav-link'+(currentPanel===n.id?' active':'')+'" href="'+esc(n.href)+'" data-panel="'+n.id+'">'
        +badge+'<span class="ico">'+n.icon+'</span><span>'+esc(t(n.key))+'</span></a>';
    }
    return '<button type="button" data-panel="'+n.id+'" class="'+(currentPanel===n.id?'active':'')+'">'
      +badge+'<span class="ico">'+n.icon+'</span><span>'+esc(t(n.key))+'</span></button>';
  }).join('');
  nav.querySelectorAll('button').forEach(btn => {
    btn.onclick = () => { document.body.classList.remove('nav-open'); showPanel(btn.dataset.panel); };
  });
  nav.querySelectorAll('a.nav-link').forEach(link => {
    link.onclick = () => { document.body.classList.remove('nav-open'); };
  });
}
function bindPanelJumps(root) {
  if (!root) return;
  root.querySelectorAll('[data-jump]').forEach(btn => {
    btn.onclick = () => showPanel(btn.getAttribute('data-jump'));
  });
}
/********************
 * Continue where you left off (local only, never auto-redirects the homepage)
 ********************/
const RESUME_KEY = 'korean_site_resume_v1';
const RESUMABLE_PANELS = {
  grammar:1, 'hangul-basics':1, 'hanja-roots':1, browse:1, 'review-hub':1, review:1, daily:1, video:1, '3d':1,
  'topik-mock':1, favorites:1, materials:1, 'sentence-lab':1, dialogues:1, 'survival-cards':1
};
let resumeBooting = true;
let resumeDismissed = false;
let pendingHangulTab = null;
function readResume() {
  try {
    const row = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null');
    return row && RESUMABLE_PANELS[row.panel] ? row : null;
  } catch (e) { return null; }
}
function markResume(entry) {
  if (!entry || !RESUMABLE_PANELS[entry.panel]) return;
  const prev = readResume();
  const keepItem = prev && prev.panel === entry.panel ? prev.itemId : null;
  const row = { panel: entry.panel, itemId: entry.itemId != null ? String(entry.itemId) : (keepItem || null), at: Date.now() };
  try { localStorage.setItem(RESUME_KEY, JSON.stringify(row)); } catch (e) { /* private mode */ }
}
function resumePanelLabel(panel) {
  // Old rows saved before the merge still say review / daily.
  if (panel === 'review' || panel === 'daily') panel = 'review-hub';
  const n = NAV.find(function (x) { return x.id === panel; });
  return n && n.key ? t(n.key) : panel;
}
function resumeLabel(row) {
  let label = resumePanelLabel(row.panel);
  if (row.panel === 'grammar' && row.itemId) {
    const pack = window.__grammarPanelClient && window.__grammarPanelClient.getPack ? window.__grammarPanelClient.getPack() : null;
    const pt = pack && pack.points ? pack.points.find(function (p) { return p.id === row.itemId; }) : null;
    if (pt) label += ' · ' + pt.pattern;
  } else if (row.panel === 'hangul-basics' && (row.itemId === 'practice' || row.itemId === 'learn' || row.itemId === 'rules')) {
    label += ' · ' + t(row.itemId === 'practice' ? 'hangulTabPractice' : (row.itemId === 'rules' ? 'hangulTabRules' : 'hangulTabLearn'));
  } else if (row.panel === 'review-hub' || row.panel === 'review' || row.panel === 'daily') {
    const tab = row.panel === 'review' ? 'mistakes' : (row.panel === 'daily' ? 'today' : row.itemId);
    if (tab === 'mistakes' || tab === 'today') label += ' · ' + t(tab === 'mistakes' ? 'reviewTabMistakes' : 'reviewTabToday');
  }
  return label;
}
function resumeBarHTML() {
  const row = resumeDismissed ? null : readResume();
  if (!row) return '';
  return '<div class="card soft resume-bar" id="resume-bar" role="region" aria-label="'+esc(t('resumeLabel'))+'">'
    +'<span class="resume-text muted">'+esc(t('resumeLabel'))+uiColon()+'<strong>'+esc(resumeLabel(row))+'</strong></span>'
    +'<button type="button" class="btn" id="resume-go">'+esc(t('resumeGo'))+'</button>'
    +'<button type="button" class="btn ghost" id="resume-dismiss">'+esc(t('resumeDismiss'))+'</button></div>';
}
function mountResumeBar(el) {
  if (!el) return;
  const html = resumeBarHTML();
  if (!html) return;
  el.insertAdjacentHTML('afterbegin', html);
  const go = el.querySelector('#resume-go');
  if (go) go.onclick = goResume;
  const no = el.querySelector('#resume-dismiss');
  if (no) no.onclick = function () {
    resumeDismissed = true;
    const bar = document.getElementById('resume-bar');
    if (bar) bar.remove();
  };
}
function goResume() {
  const row = readResume();
  if (!row) return;
  resumeDismissed = true;
  if (row.panel === 'grammar' && row.itemId && window.__grammarPanelClient && window.__grammarPanelClient.openPoint) {
    window.__grammarPanelClient.openPoint(row.itemId);
  }
  if (row.panel === 'hangul-basics' && (row.itemId === 'practice' || row.itemId === 'learn' || row.itemId === 'rules')) {
    if (hangulBasicsPanel && typeof hangulBasicsPanel.setTab === 'function') hangulBasicsPanel.setTab(row.itemId);
    else pendingHangulTab = row.itemId;
  }
  if (row.panel === 'review-hub' && (row.itemId === 'mistakes' || row.itemId === 'today')) {
    showPanel(row.itemId === 'mistakes' ? 'review' : 'daily');
    return;
  }
  showPanel(row.panel);
  if (row.panel === 'grammar' && row.itemId) {
    let tries = 0;
    (function scrollToPoint() {
      const det = document.querySelector('#panel-grammar details[data-point-id="'+String(row.itemId).replace(/"/g, '')+'"]');
      if (det) { det.open = true; det.scrollIntoView({ block: 'start' }); return; }
      if (++tries < 60 && currentPanel === 'grammar') setTimeout(scrollToPoint, 50);
    })();
  }
}
const CACHEABLE_PANELS = {
  browse: 1, 'hanja-roots': 1, grammar: 1, 'hangul-basics': 1,
  materials: 1, about: 1, features: 1, 'login-help': 1, 'ai-help': 1,
  'survival-cards': 1, dialogues: 1, 'sentence-lab': 1, 'topik-mock': 1
};
const panelRenderSig = Object.create(null);
function currentPanelRenderSig() {
  return String(state.uiLang || 'zh') + '|' + (state.showKO ? 1 : 0) + (state.showEN ? 1 : 0) + (state.showZH ? 1 : 0);
}
function markPanelsDirty(ids) {
  if (!ids) {
    Object.keys(panelRenderSig).forEach(k => { delete panelRenderSig[k]; });
    return;
  }
  (Array.isArray(ids) ? ids : [ids]).forEach(k => { delete panelRenderSig[k]; });
}
function isPanelCached(id) {
  if (!CACHEABLE_PANELS[id]) return false;
  const el = document.getElementById('panel-' + id);
  return !!(el && el.childElementCount > 0 && panelRenderSig[id] === currentPanelRenderSig());
}
function showPanel(id, opts) {
  const progressPanelSwitch = siteProgressState.booted && id !== 'translate';
  if (progressPanelSwitch) siteProgressStart();
  try {
    return showPanelInner(id, opts);
  } finally {
    if (progressPanelSwitch) {
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { siteProgressDone(); });
      else setTimeout(siteProgressDone, 0);
    }
  }
}
function showPanelInner(id, opts) {
  if (currentPanel === '3d' && id !== '3d') disposeScene3d();
  if (currentPanel === 'survival-cards' && id !== 'survival-cards' && survivalApi && typeof survivalApi.stop === 'function') { try { survivalApi.stop(); } catch (e) { /* ignore */ } }
  if (id === 'translate') { location.replace('translate.html'); return; }
  if (id === 'dictation') { quiz = null; practiceMode = 'dictation'; id = 'practice'; }
  else if (id === 'compose') { quiz = null; practiceMode = 'tiles'; tileFocusCompose = true; id = 'practice'; }
  else if (id === 'mistakes') { id = 'daily'; dailyJumpMistakes = true; }
  else if (id === 'grammar-ex') { quiz = null; practiceMode = 'grammar'; id = 'practice'; }
  // Old review / daily ids open the merged 复习 entry on the matching tab.
  if (id === 'review') { reviewHubTab = 'mistakes'; id = 'review-hub'; }
  else if (id === 'daily') { reviewHubTab = 'today'; id = 'review-hub'; }
  else if (id === 'review-hub') { reviewHubTab = pickReviewHubTab(); }
  currentPanel = id;
  if (id === '3d') recordRetentionEvent('seoul_3d');
  if (!resumeBooting) markResume(id === 'review-hub' ? { panel: id, itemId: reviewHubTab } : { panel: id });
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.dataset.panel === id));
  const mainEl = document.querySelector('.main');
  if (mainEl) {
    mainEl.classList.toggle('wide-translate', id === 'translate');
    mainEl.classList.toggle('wide-ai', id === 'ai');
  }
  renderNav();
  const force = !!(opts && opts.force);
  if (!force && isPanelCached(id)) {
    if (id === 'browse' && typeof focusDraftEntry === 'function') focusDraftEntry();
    return;
  }
  const renderers = {
    about: renderAbout,
    features: renderFeatures,
    'login-help': renderLoginHelp,
    'ai-help': renderAiHelp,
    'site-status': renderSiteStatus,
    browse: renderBrowse,
    'hanja-roots': renderHanjaRoots,
    practice: renderPractice,
    dictation: renderDictation,
    grammar: renderGrammar,
    compose: renderCompose,
    mistakes: renderMistakes,
    'review-hub': renderReviewHub,
    translate: renderTranslate,
    favorites: renderFavorites,
    materials: renderMaterials,
    settings: renderSettings,
    ai: renderAI,
    video: renderVideo,
    'hangul-basics': renderHangulBasics,
    '3d': renderScene3d,
    'topik-mock': renderTopikMock,
    'sentence-lab': renderSentenceLab,
    dialogues: renderDialogues,
    'survival-cards': renderSurvivalCards,
  };
  (renderers[id]||function(){})();
  if (CACHEABLE_PANELS[id]) panelRenderSig[id] = currentPanelRenderSig();
}


/********************
 * 한국어기초사전 (text only, CC BY-SA 2.0 KR)
 * Loaded on demand from dict/ next to this page (relative paths).
 ********************/
const KRDICT_PAGE_SIZE = 30;
const KRDICT_CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const KRDICT_CHO_FILE = { 'ㄱ':'g.json','ㄲ':'gg.json','ㄴ':'n.json','ㄷ':'d.json','ㄸ':'dd.json','ㄹ':'r.json','ㅁ':'m.json','ㅂ':'b.json','ㅃ':'bb.json','ㅅ':'s.json','ㅆ':'ss.json','ㅇ':'ng.json','ㅈ':'j.json','ㅉ':'jj.json','ㅊ':'ch.json','ㅋ':'k.json','ㅌ':'t.json','ㅍ':'p.json','ㅎ':'h.json','etc':'etc.json' };
const KRDICT_POS_OPTIONS = ['명사','동사','형용사','부사','관형사','대명사','감탄사','수사','조사','의존 명사','접사','어미','보조 동사','보조 형용사','품사 없음'];
const KRDICT_LEVEL_OPTIONS = ['초급','중급','고급','없음'];
const KRDICT_UNIT_OPTIONS = ['단어','관용구','구','속담','문법‧표현'];
const KRDICT_POS_TO_CAT = {'명사':'noun','동사':'verb','형용사':'adjective','부사':'adverb','관형사':'determiner','대명사':'pronoun','감탄사':'interjection','수사':'number','조사':'particle','의존 명사':'noun','접사':'job_suffix','어미':'honorific','보조 동사':'verb','보조 형용사':'adjective','품사 없음':'expression'};

let dictMeta = null;
let dictIndex = null; // compact rows [id,ko,zh,hanja,pos,level,unit]
let dictIndexLoading = null;
let dictShardLoading = {};
let dictItemCache = {};
let coreOverridesApplied = false;
let browseDict = { q:'', level:'초급', pos:'all', unit:'단어', page:1, status:'idle', error:'', hits:null };

function dictUrl(rel) { return siteAsset('dict/' + String(rel||'').replace(/^\//, '')); }
function choseongOf(text) {
  const s = String(text||'');
  for (let i=0;i<s.length;i++) {
    const o = s.charCodeAt(i);
    if (o>=0xAC00 && o<=0xD7A3) return KRDICT_CHO[Math.floor((o-0xAC00)/588)] || 'etc';
  }
  return 'etc';
}
function dictLabel(prefix, value) {
  if (!value) return t(prefix+'_none');
  const key = prefix+'_'+value;
  const lab = t(key);
  return lab === key ? value : lab;
}
function normalizeDictItem(raw) {
  const ko = raw.ko || raw[1] || '';
  const pos = raw.pos || raw[4] || '';
  const level = raw.level || raw[5] || '';
  const item = {
    id: raw.id || raw[0],
    oid: raw.oid || '',
    ko: ko,
    zh: raw.zh || raw[2] || '',
    en: raw.en || '',
    hanja: raw.hanja || raw[3] || '',
    pos: pos,
    level: level,
    unit: raw.unit || raw[6] || '',
    glossKo: raw.glossKo || '',
    example: { ko: raw.exampleKo || (raw.example && raw.example.ko) || '', en:'', zh:'' },
    category: KRDICT_POS_TO_CAT[pos] || 'expression',
    register: 'daily',
    topic: 'krdict',
    source: 'krdict',
    difficulty: level==='초급'?1: level==='중급'?2: level==='고급'?3: 0
  };
  if (item.zh === '(无对应词汇)') item.zh = '';
  dictItemCache[item.id] = item;
  return item;
}
function loadDictMeta() {
  if (dictMeta) return Promise.resolve(dictMeta);
  return siteProgressTrack(fetch(dictUrl('meta.json'))).then(r => { if (!r.ok) throw new Error('meta '+r.status); return r.json(); }).then(m => { dictMeta = m; return m; });
}
function loadDictIndex() {
  if (dictIndex) return Promise.resolve(dictIndex);
  if (dictIndexLoading) return dictIndexLoading;
  dictIndexLoading = siteProgressTrack(loadDictMeta().then(() => fetch(dictUrl('index.json')))).then(r => {
    if (!r.ok) throw new Error('index '+r.status);
    return r.json();
  }).then(rows => { dictIndex = rows; return rows; }).catch(e => { dictIndexLoading = null; throw e; });
  return dictIndexLoading;
}
function loadDictShard(cho) {
  const file = KRDICT_CHO_FILE[cho] || KRDICT_CHO_FILE.etc;
  if (dictShardLoading[file]) return dictShardLoading[file];
  dictShardLoading[file] = siteProgressTrack(fetch(dictUrl('shards/'+file))).then(r => {
    if (!r.ok) throw new Error('shard '+file+' '+r.status);
    return r.json();
  }).then(arr => { (arr||[]).forEach(normalizeDictItem); return arr; });
  return dictShardLoading[file];
}
function ensureDictItems(rows) {
  const missing = [];
  const chos = {};
  rows.forEach(r => {
    const id = r.id || r[0];
    const ko = (r.ko || r[1] || '');
    const cached = dictItemCache[id];
    if (!cached || !(cached.glossKo || (cached.example && cached.example.ko))) {
      missing.push(id);
      chos[choseongOf(ko)] = true;
    }
  });
  if (!missing.length) return Promise.resolve();
  return Promise.all(Object.keys(chos).map(loadDictShard));
}
async function applyCoreOverrides() {
  if (coreOverridesApplied) return false;
  const res = await fetch(dictUrl('core-overrides.json'));
  if (!res.ok) return false;
  const ov = await res.json();
  let changed = false;
  ALL_ITEMS.forEach(it => {
    const o = ov[it.id];
    if (!o) return;
    changed = true;
    if (o.zh) it.zh = o.zh;
    if (o.en) it.en = o.en;
    if (o.hanja) it.hanja = o.hanja;
    if (o.glossKo) it.glossKo = o.glossKo;
    if (o.exampleKo) it.example = { ko:o.exampleKo, en:'', zh:'' };
    if (o.pos) it.pos = o.pos;
    if (o.level) it.level = o.level;
    if (o.unit) it.unit = o.unit;
    it.officialId = o.officialId;
  });
  coreOverridesApplied = true;
  return changed;
}
function dictLevelMatch(level, filter) {
  if (!filter || filter==='all') return true;
  if (filter==='없음' || filter==='none') return !level || level==='없음';
  return level===filter;
}
function dictPosMatch(pos, filter) {
  if (!filter || filter==='all') return true;
  if (filter==='품사 없음' || filter==='none') return !pos || pos==='품사 없음';
  return pos===filter;
}
function dictRowMatches(row, q, level, pos, unit) {
  if (!dictLevelMatch(row[5], level)) return false;
  if (!dictPosMatch(row[4], pos)) return false;
  if (unit && unit!=='all' && row[6]!==unit) return false;
  const ko = String(row[1]||'');
  // Bare browse should not open on a wall of -가 / 가- affixes that all romanize as "ga".
  if (!q && pos!=='접사' && (/^-/.test(ko) || /-$/.test(ko))) return false;
  if (!q) return true;
  const blob = ((row[1]||'')+' '+(row[2]||'')+' '+(row[3]||'')+' '+(row[0]||'')).toLowerCase();
  return blob.indexOf(q)!==-1;
}
function searchDictIndex(q, level, pos, unit) {
  const rows = dictIndex || [];
  const nq = String(q||'').trim().toLowerCase();
  const hits = [];
  for (let i=0;i<rows.length;i++) {
    if (dictRowMatches(rows[i], nq, level, pos, unit)) hits.push(rows[i]);
  }
  return hits;
}
function dictCreditHTML() {
  const src = 'https://krdict.korean.go.kr/';
  const lic = 'https://creativecommons.org/licenses/by-sa/2.0/kr/';
  return esc(t('dictCreditBefore'))
    + ' <a href="'+src+'" target="_blank" rel="noopener noreferrer">'+esc('국립국어원 《한국어기초사전》')+'</a>'
    + esc(t('dictCreditMid'))
    + ' <a href="'+lic+'" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0 KR</a>'
    + esc(t('dictCreditAfter'));
}
function initKrdict() {
  applyCoreOverrides().then((changed) => {
    if (!changed) return;
    markPanelsDirty(['browse']);
    if (currentPanel==='browse' || currentPanel==='compose' || currentPanel==='site-status') {
      if (currentPanel==='browse') { renderBrowse(); panelRenderSig.browse = currentPanelRenderSig(); }
      else if (currentPanel==='compose') renderCompose();
      else renderSiteStatus();
    }
  }).catch(e => console.warn('core overrides', e));
  // dict/index.json is ~1.2 MB gzipped. It is fetched only when a panel needs it
  // (browse, compose / tiles search, saved sentences with dictionary words), not on every visit.
}

/********************
 * 主题词库（data/vocab-packs/vocab-packs.json，原创释义与例句，打开「词库」页或题材里勾选时才加载）
 ********************/
function ensureVocabPacks() {
  if (vocabPackData) return Promise.resolve(true);
  if (vocabPackLoading) return vocabPackLoading;
  vocabPackLoading = siteProgressTrack(Promise.all([
    fetchJsonOk(siteAsset('data/vocab-packs/vocab-packs.json?v=' + VOCAB_PACKS_V)),
    import(siteAsset('vocab-packs.mjs?v=' + VOCAB_PACKS_V)).catch(function () { return null; })
  ]).then(function (pair) {
    const data = pair[0];
    const mod = pair[1];
    if (!data || !Array.isArray(data.packs) || !mod) { vocabPackLoading = null; return false; }
    const index = mod.indexPackItems(data);
    vocabPackData = data;
    vocabPackModule = mod;
    vocabPackItems = index.list;
    vocabPackById = index.byId;
    return true;
  }).catch(function () { vocabPackLoading = null; return false; }));
  return vocabPackLoading;
}
/** getItem 的补充：复习本/错题里存着主题词库的词（id 以 vp- 开头）时，按需把词库载进来，载完刷新当前页。 */
function vocabPackItem(id) {
  if (typeof id !== 'string' || id.indexOf('vp-') !== 0) return null;
  if (vocabPackById[id]) return vocabPackById[id];
  if (!vocabPackData && !vocabPackLoading) {
    ensureVocabPacks().then(function (ok) {
      if (!ok || !vocabPackById[id]) return;
      if (typeof renderAll === 'function') renderAll();
      // 错题本在复习页的另一个标签里，隐藏时 renderAll 不会重画它，这里补画一次
      if (document.getElementById('mistakes-mount') && typeof renderMistakes === 'function') renderMistakes();
    });
  }
  return null;
}
function vocabPackStorage() {
  try { return window.localStorage; } catch (e) { return null; }
}
function mountVocabPacksSection() {
  const host = document.getElementById('vocab-packs-mount');
  if (!host) return;
  host.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">'+esc(t('vpLoading'))+'</p></div>';
  ensureVocabPacks().then(function (ok) {
    const h = document.getElementById('vocab-packs-mount');
    if (!h || currentPanel !== 'browse') return;
    if (!ok) {
      h.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">'+esc(t('vpLoadFail'))+'</p></div>';
      return;
    }
    vocabPackModule.mountVocabPacks(h, {
      esc: esc,
      uiLang: function () { return state.uiLang || 'zh'; },
      storage: vocabPackStorage(),
      data: vocabPackData,
      cardHTML: function (it) { return cardHTML(it, true); },
      bindReveal: bindReveal,
      meaningLabel: function (it) { return meaningLabel(it) || it.zh || it.en || ''; },
      onCorrect: function (it, label) {
        srsRecordSeen({ panel: 'practice', itemId: it.id, prompt: { kind: 'meaning', id: it.id, usage: false }, answer: label });
        kbFx(true, true);
        toast(t('correct'));
        emitPracticeAnswer({ source: 'vocab-pack', mode: 'quiz' });
      },
      onMistake: function (it, label, correctLabel) {
        recordMistake(it.id, 'recognition', 'other', label, it.en, { panel: 'practice', itemId: it.id, prompt: { kind: 'meaning', id: it.id, usage: false }, answer: correctLabel });
        kbFx(false, true);
        toast(t('incorrect'));
        emitPracticeAnswer({ source: 'vocab-pack', mode: 'quiz' });
      }
    });
  });
}

/********************
 * 开源分类词库与双语例句（data/open-vocab/，按需分片加载）
 ********************/
function ensureOpenVocab() {
  if (openVocabManifest && openVocabModule) return Promise.resolve(true);
  if (openVocabLoading) return openVocabLoading;
  openVocabLoading = siteProgressTrack(Promise.all([
    fetchJsonOk(siteAsset('data/open-vocab/manifest.json?v=' + OPEN_VOCAB_V)),
    import(siteAsset('open-vocab.mjs?v=' + OPEN_VOCAB_V)).catch(function () { return null; })
  ]).then(function (pair) {
    const manifest = pair[0];
    const mod = pair[1];
    if (!manifest || !Array.isArray(manifest.collections) || !mod) { openVocabLoading = null; return false; }
    openVocabManifest = manifest;
    openVocabModule = mod;
    return true;
  }).catch(function () { openVocabLoading = null; return false; }));
  return openVocabLoading;
}
function loadOpenVocabShard(col) {
  if (!col || !col.id || !col.file) return Promise.resolve(false);
  if (openVocabShards[col.id]) return Promise.resolve(true);
  if (openVocabShardLoading[col.id]) return openVocabShardLoading[col.id];
  openVocabShardLoading[col.id] = siteProgressTrack(fetchJsonOk(siteAsset(col.file + '?v=' + OPEN_VOCAB_V)).then(function (shard) {
    if (!shard || !Array.isArray(shard.items)) { delete openVocabShardLoading[col.id]; return false; }
    openVocabShards[col.id] = shard;
    if (openVocabModule && typeof openVocabModule.toReviewItem === 'function') {
      shard.items.forEach(function (raw) {
        openVocabById[raw.id] = openVocabModule.toReviewItem(raw, col.id);
      });
    }
    return true;
  }).catch(function () { delete openVocabShardLoading[col.id]; return false; }));
  return openVocabShardLoading[col.id];
}
function openVocabCollectionForId(id) {
  if (id.indexOf('ov-nikl-') === 0) return 'nikl-graded';
  if (id.indexOf('ov-wikt-') === 0) return 'wikt-ext';
  if (id.indexOf('ov-tato-') === 0) return 'tatoeba-ko-zh';
  if (id.indexOf('ov-hsyn-') === 0) return 'hanja-synonyms';
  return null;
}
/** getItem 补充：复习本/错题本遇到 ov-* 词条时按需拉取对应分片并刷新 */
function openVocabItem(id) {
  if (typeof id !== 'string' || id.indexOf('ov-') !== 0) return null;
  if (openVocabById[id]) return openVocabById[id];
  const colId = openVocabCollectionForId(id);
  if (!colId) return null;
  if (!openVocabShardLoading[colId]) {
    ensureOpenVocab().then(function (ok) {
      if (!ok || !openVocabManifest) return;
      const col = openVocabManifest.collections.find(function (c) { return c.id === colId; });
      if (!col) return;
      return loadOpenVocabShard(col).then(function (loaded) {
        if (!loaded || !openVocabById[id]) return;
        if (typeof renderAll === 'function') renderAll();
        if (document.getElementById('mistakes-mount') && typeof renderMistakes === 'function') renderMistakes();
      });
    });
  }
  return null;
}
function mountOpenVocabSection() {
  const host = document.getElementById('open-vocab-mount');
  if (!host) return;
  host.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">'+esc(t('ovLoading'))+'</p></div>';
  ensureOpenVocab().then(function (ok) {
    const h = document.getElementById('open-vocab-mount');
    if (!h || currentPanel !== 'browse') return;
    if (!ok) {
      h.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">'+esc(t('ovLoadFail'))+'</p></div>';
      return;
    }
    openVocabController = openVocabModule.mountOpenVocab(h, {
      esc: esc,
      uiLang: function () { return state.uiLang || 'zh'; },
      storage: vocabPackStorage(),
      manifest: openVocabManifest,
      getShard: function (id) { return openVocabShards[id] || null; },
      loadShard: loadOpenVocabShard,
      speakKo: speakKo,
      toast: toast,
      onCorrect: function (it, label) {
        srsRecordSeen({ panel: 'practice', itemId: it.id, prompt: { kind: 'meaning', id: it.id, usage: false }, answer: label });
        kbFx(true, true);
        toast(t('correct'));
        emitPracticeAnswer({ source: 'open-vocab', mode: 'quiz' });
      },
      onMistake: function (it, label, correctLabel) {
        recordMistake(it.id, 'recognition', 'other', label, it.en, { panel: 'practice', itemId: it.id, prompt: { kind: 'meaning', id: it.id, usage: false }, answer: correctLabel });
        kbFx(false, true);
        toast(t('incorrect'));
        emitPracticeAnswer({ source: 'open-vocab', mode: 'quiz' });
      }
    });
  });
}

/********************
 * Browse
 ********************/
let browseFilter = { category:'all', register:'all', difficulty:'all', topic:'all' };
let browseRenderSeq = 0;

function dictSelectOptions(prefix, values, current, allKey) {
  let h = '<option value="all">'+esc(t(allKey))+'</option>';
  values.forEach(function (v) {
    h += '<option value="'+esc(v)+'"'+(current===v?' selected':'')+'>'+esc(dictLabel(prefix, v))+'</option>';
  });
  return h;
}
function renderDictPager(page, pages) {
  return '<div class="dict-pager">'
    +'<button type="button" class="btn ghost dict-prev"'+(page<=1?' disabled':'')+'>'+esc(t('dictPrev'))+'</button>'
    +'<span class="muted">'+esc(tf('dictPage',{n:String(page), m:String(pages)}))+'</span>'
    +'<button type="button" class="btn ghost dict-next"'+(page>=pages?' disabled':'')+'>'+esc(t('dictNext'))+'</button>'
    +'</div>';
}
function fillDictBrowse() {
  const box = document.getElementById('dict-results');
  if (!box) return;
  const fail = function (e) {
    console.warn(e);
    box.innerHTML = '<p class="muted">'+esc(t('dictLoadError'))+'</p>';
  };
  if (!dictIndex) {
    box.innerHTML = '<p class="muted">'+esc(t('dictLoading'))+'</p>';
    loadDictIndex().then(function () { if (currentPanel==='browse') fillDictBrowse(); }).catch(fail);
    return;
  }
  const hits = searchDictIndex(browseDict.q, browseDict.level, browseDict.pos, browseDict.unit);
  const pages = Math.max(1, Math.ceil(hits.length / KRDICT_PAGE_SIZE));
  if (browseDict.page > pages) browseDict.page = pages;
  if (browseDict.page < 1) browseDict.page = 1;
  const start = (browseDict.page - 1) * KRDICT_PAGE_SIZE;
  const slice = hits.slice(start, start + KRDICT_PAGE_SIZE);
  const pager = hits.length ? renderDictPager(browseDict.page, pages) : '';
  box.innerHTML =
    '<div class="muted">'+esc(tf('dictCount',{n:String(hits.length)}))
    + (hits.length ? '' : ' · '+esc(t('dictNoResult')))
    +'</div>'
    +'<p class="muted">'+esc(t('dictBrowseHint'))+'</p>'
    + pager
    +'<div id="dict-cards"></div>'
    + pager;
  Array.prototype.forEach.call(box.querySelectorAll('.dict-prev'), function (prev) {
    prev.onclick = function () { browseDict.page -= 1; fillDictBrowse(); };
  });
  Array.prototype.forEach.call(box.querySelectorAll('.dict-next'), function (next) {
    next.onclick = function () { browseDict.page += 1; fillDictBrowse(); };
  });
  if (!slice.length) return;
  ensureDictItems(slice).then(function () {
    const cards = document.getElementById('dict-cards');
    if (!cards) return;
    const ready = slice.map(function (r) { return dictItemCache[r[0]] || normalizeDictItem(r); });
    cards.innerHTML = ready.map(function (it) { return cardHTML(it, true); }).join('');
    bindReveal(cards);
    if (typeof focusDraftEntry === 'function') focusDraftEntry();
  }).catch(fail);
}
function renderBrowse() {
  const el = document.getElementById('panel-browse');
  const items = ALL_ITEMS.filter(it => {
    if (browseFilter.topic !== 'all' && itemTopic(it) !== browseFilter.topic) return false;
    if (browseFilter.category !== 'all' && it.category !== browseFilter.category) return false;
    if (browseFilter.register !== 'all' && it.register !== browseFilter.register) return false;
    if (browseFilter.difficulty !== 'all' && String(it.difficulty) !== String(browseFilter.difficulty)) return false;
    return true;
  });
  el.innerHTML =
    '<div class="card" id="browse-cat-nav"><div class="chip-row" role="navigation" aria-label="'+esc(t('browseCatNav'))+'">'
    +'<button type="button" class="chip soft active" data-bnav="packs">'+esc(t('browseCatPacks'))+'</button>'
    +'<button type="button" class="chip soft" data-bnav="nikl-graded">'+esc(t('browseCatNikl'))+'</button>'
    +'<button type="button" class="chip soft" data-bnav="wikt-ext">'+esc(t('browseCatWikt'))+'</button>'
    +'<button type="button" class="chip soft" data-bnav="tatoeba-ko-zh">'+esc(t('browseCatTato'))+'</button>'
    +'<button type="button" class="chip soft" data-bnav="hanja-synonyms">'+esc(t('browseCatHsyn'))+'</button>'
    +'<button type="button" class="chip soft" data-bnav="dict">'+esc(t('browseCatDict'))+'</button>'
    +'</div></div>'
    +'<div id="vocab-packs-mount"></div>'
    +'<div id="open-vocab-mount"></div>'
    +'<div class="card"><h2>'+esc(t('browseTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('browseHint'))+'</p>'
    +'<div class="filters">'
    +'<select id="f-topic" aria-label="'+esc(t('topicSelect'))+'"><option value="all">'+esc(t('all'))+'</option>'
    +TOPICS.map(tp=>'<option value="'+tp+'"'+(browseFilter.topic===tp?' selected':'')+'>'+esc(t('topic_'+tp))+'</option>').join('')
    +'</select>'
    +'<select id="f-cat" aria-label="'+esc(t('filterCategory'))+'"><option value="all">'+esc(t('all'))+'</option>'
    +CATEGORIES.map(c=>'<option value="'+c+'"'+(browseFilter.category===c?' selected':'')+'>'+esc(t('cat_'+c))+'</option>').join('')
    +'</select>'
    +'<select id="f-reg" aria-label="'+esc(t('filterRegister'))+'"><option value="all">'+esc(t('all'))+'</option>'
    +REGISTERS.map(r=>'<option value="'+r+'"'+(browseFilter.register===r?' selected':'')+'>'+esc(t('reg_'+r))+'</option>').join('')
    +'</select>'
    +'<select id="f-diff" aria-label="'+esc(t('filterDiff'))+'"><option value="all">'+esc(t('all'))+'</option>'
    +TOPIK_LEVELS.map(d=>'<option value="'+d+'"'+(String(browseFilter.difficulty)===String(d)?' selected':'')+'>'+esc(topikLabel(d))+'</option>').join('')
    +'</select>'
    +'</div>'
    +'<div class="muted">'+esc(tf('itemsCount',{n:items.length}))+'</div></div>'
    +'<div id="browse-core-cards"></div>'
    +'<div class="card"><h2>'+esc(t('krdictTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('krdictHint'))+'</p>'
    +'<p class="dict-credit">'+dictCreditHTML()+'</p>'
    +'<div class="field"><label for="dict-search">'+esc(t('dictSearch'))+'</label>'
    +'<input id="dict-search" type="search" value="'+esc(browseDict.q)+'" placeholder="'+esc(t('dictSearchPh'))+'" autocomplete="off"></div>'
    +'<div class="filters">'
    +'<select id="d-level" aria-label="'+esc(t('dictLevel'))+'">'+dictSelectOptions('level', KRDICT_LEVEL_OPTIONS, browseDict.level, 'level_all')+'</select>'
    +'<select id="d-pos" aria-label="'+esc(t('dictPos'))+'">'+dictSelectOptions('pos', KRDICT_POS_OPTIONS, browseDict.pos, 'pos_all')+'</select>'
    +'<select id="d-unit" aria-label="'+esc(t('dictUnit'))+'">'+dictSelectOptions('unit', KRDICT_UNIT_OPTIONS, browseDict.unit, 'unit_all')+'</select>'
    +'</div>'
    +'<div id="dict-results"></div></div>';

  document.getElementById('f-topic').onchange = e => { browseFilter.topic = e.target.value; renderBrowse(); };
  document.getElementById('f-cat').onchange = e => { browseFilter.category = e.target.value; renderBrowse(); };
  document.getElementById('f-reg').onchange = e => { browseFilter.register = e.target.value; renderBrowse(); };
  document.getElementById('f-diff').onchange = e => { browseFilter.difficulty = e.target.value; renderBrowse(); };
  const renderSeq = ++browseRenderSeq;
  const ds = document.getElementById('dict-search');
  let dictSearchTimer = null;
  ds.oninput = function () {
    browseDict.q = ds.value;
    browseDict.page = 1;
    if (dictSearchTimer) clearTimeout(dictSearchTimer);
    dictSearchTimer = setTimeout(function () { dictSearchTimer = null; fillDictBrowse(); }, 140);
  };
  document.getElementById('d-level').onchange = function (e) { browseDict.level = e.target.value; browseDict.page = 1; fillDictBrowse(); };
  document.getElementById('d-pos').onchange = function (e) { browseDict.pos = e.target.value; browseDict.page = 1; fillDictBrowse(); };
  document.getElementById('d-unit').onchange = function (e) { browseDict.unit = e.target.value; browseDict.page = 1; fillDictBrowse(); };
  mountVocabPacksSection();
  mountOpenVocabSection();
  el.querySelectorAll('#browse-cat-nav [data-bnav]').forEach(function (btn) {
    btn.onclick = function () {
      el.querySelectorAll('#browse-cat-nav [data-bnav]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      const target = btn.dataset.bnav;
      if (target === 'packs') {
        const n = document.getElementById('vocab-packs-mount');
        if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (target === 'dict') {
        const n = document.getElementById('dict-search');
        if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        if (openVocabController && typeof openVocabController.selectCollection === 'function') {
          openVocabController.selectCollection(target);
        }
        const n = document.getElementById('open-vocab-mount');
        if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  });
  // Yield one macrotask so the top browse UI paints immediately without a 300ms long task
  setTimeout(function () {
    if (renderSeq !== browseRenderSeq) return;
    const coreBox = document.getElementById('browse-core-cards');
    if (coreBox) {
      coreBox.innerHTML = items.map(it => cardHTML(it, true)).join('');
      bindReveal(coreBox);
    }
    fillDictBrowse();
    if (typeof focusDraftEntry === 'function') focusDraftEntry();
  }, 0);
}

function hanjaRootsHelper() {
  const base = window.__hanjaRoots || null;
  const browse = window.__hanjaRootsBrowseSearch || null;
  if (!base) return null;
  if (!browse) return base;
  return Object.assign({}, base, browse);
}
function ensureHanjaRootsRuntime() {
  if (window.__hanjaRoots) return Promise.resolve(window.__hanjaRoots);
  if (ensureHanjaRootsRuntime._promise) return ensureHanjaRootsRuntime._promise;
  ensureHanjaRootsRuntime._promise = new Promise(function (resolve) {
    function wait() {
      if (window.__hanjaRoots) {
        resolve(window.__hanjaRoots);
        return;
      }
      requestAnimationFrame(wait);
    }
    wait();
  });
  return ensureHanjaRootsRuntime._promise;
}
function hanjaBrowseRowsFiltered() {
  if (!hanjaBrowseIndex || !Array.isArray(hanjaBrowseIndex.roots)) return [];
  const helper = hanjaRootsHelper();
  const q = (hanjaSearchDebounced || '').trim();
  if (!q) return hanjaBrowseIndex.roots;
  if (helper && helper.filterAndSortBrowseRows) {
    return helper.filterAndSortBrowseRows(hanjaBrowseIndex.roots, q, hanjaVariantMap);
  }
  const qLower = q.toLowerCase();
  return hanjaBrowseIndex.roots.filter(function (row) {
    return row.searchKey && row.searchKey.indexOf(qLower) >= 0;
  });
}
function ensureHanjaPractice() {
  if (hanjaPracticeStatus === 'ready' && hanjaPracticePack) return Promise.resolve(true);
  if (hanjaPracticeStatus === 'error') return Promise.resolve(false);
  if (hanjaPracticePromise) return hanjaPracticePromise;
  hanjaPracticeStatus = 'loading';
  hanjaPracticePromise = fetchJsonOk(siteAsset('data/hanja-roots/hanja-roots-practice.json')).then(function (row) {
    if (!row || row.kind !== 'practice' || !Array.isArray(row.roots) || !row.words) {
      hanjaPracticePack = null;
      hanjaPracticeStatus = 'error';
      return false;
    }
    hanjaPracticePack = row;
    if (hanjaRootsHelper()) hanjaRootsHelper().preparePracticeCache(hanjaPracticePack);
    hanjaPracticeStatus = 'ready';
    return true;
  }).catch(function () {
    hanjaPracticePack = null;
    hanjaPracticeStatus = 'error';
    return false;
  });
  return hanjaPracticePromise;
}
function ensureHanjaBrowseIndex() {
  if (hanjaBrowseStatus === 'ready' && hanjaBrowseIndex) return Promise.resolve(true);
  if (hanjaBrowseStatus === 'error') return Promise.resolve(false);
  if (hanjaBrowsePromise) return hanjaBrowsePromise;
  hanjaBrowseStatus = 'loading';
  const indexUrl = siteAsset('data/hanja-roots/hanja-roots-browse-index.json');
  const variantsUrl = siteAsset('data/hanja-roots/hanja-roots-variants.json');
  hanjaBrowsePromise = Promise.all([
    fetchJsonOk(indexUrl),
    fetchJsonOk(variantsUrl).catch(function () { return null; }),
  ]).then(function (pair) {
    const row = pair[0];
    const variantRow = pair[1];
    if (!row || row.kind !== 'browse-index' || !Array.isArray(row.roots)) {
      hanjaBrowseIndex = null;
      hanjaBrowseStatus = 'error';
      return false;
    }
    hanjaBrowseIndex = row;
    hanjaVariantMap = variantRow && variantRow.simpToTrad ? variantRow : null;
    hanjaBrowseStatus = 'ready';
    return true;
  }).catch(function () {
    hanjaBrowseIndex = null;
    hanjaBrowseStatus = 'error';
    return false;
  });
  return hanjaBrowsePromise;
}
function fetchHanjaBrowseShard(shardId) {
  if (hanjaShardCache[shardId]) return Promise.resolve(hanjaShardCache[shardId]);
  return fetchJsonOk(siteAsset('data/hanja-roots/browse-shards/' + shardId + '.json')).then(function (row) {
    if (row && row.roots && row.words) hanjaShardCache[shardId] = row;
    return row;
  });
}
function hanjaRootDetailFromShards(indexRow, shardsById, searchQuery) {
  const helper = hanjaRootsHelper();
  if (helper && helper.rootDetailFromShards) return helper.rootDetailFromShards(indexRow, shardsById);
  void searchQuery;
  return { root: indexRow, words: [], ok: false };
}
function renderHanjaRootCardsHtml(slice, shardsById) {
  const helper = hanjaRootsHelper();
  const searchQ = (hanjaSearchDebounced || '').trim();
  let html = '';
  slice.forEach(function (indexRow) {
    const detail = hanjaRootDetailFromShards(indexRow, shardsById, searchQ);
    const root = detail.root;
    let words = detail.words;
    if (searchQ && helper && helper.sortWordsForBrowseSearch) {
      words = helper.sortWordsForBrowseSearch(words, searchQ, hanjaVariantMap);
    }
    const head = '<span class="badge hanja" style="font-size:1.1rem">'+esc(root.char)+'</span>'
      + (root.readingKo ? ' <strong>'+esc(root.readingKo)+'</strong>' : '')
      + (root.zh ? ' <span class="muted">'+esc(t('hanjaRootCharZh'))+uiColon()+esc(root.zh)+'</span>' : '')
      + (root.unihanGlossEn && state.showEN ? ' <span class="muted">('+esc(root.unihanGlossEn)+')</span>' : '');
    const list = words.map(function (w) {
      return '<li><strong>'+esc(w.ko)+'</strong>'+glossSpeakBtnHTML(w.ko)
        +(w.hanja ? ' <span class="gloss-hanja">'+esc(w.hanja)+'</span>' : '')
        +(w.zh ? ' <span class="muted">'+(state.uiLang === 'ko' ? '중국어 뜻: ' : state.uiLang === 'en' ? 'Chinese: ' : '')+'<span'+(state.uiLang === 'zh' ? '' : ' lang="zh-CN"')+'>'+esc(w.zh)+'</span></span>' : '')+'</li>';
    }).join('');
    html += '<div class="card"><h3 style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">'+head
      +' <span class="muted">'+esc(tf('hanjaRootWordCount', { n: words.length }))+'</span></h3>'
      +'<ul style="margin:8px 0 0;padding-left:18px">'+list+'</ul></div>';
  });
  return html;
}
function bindHanjaShardRetry(failedShardIds) {
  const btn = document.getElementById('hanja-shard-retry');
  if (!btn) return;
  btn.onclick = function () {
    (failedShardIds || []).forEach(function (id) { delete hanjaShardCache[id]; });
    paintHanjaRootList();
  };
}
function showHanjaShardError(listEl, failedShardIds) {
  listEl.innerHTML = '<div class="card" role="alert"><p>'+esc(t('hanjaPackError'))+'</p>'
    +'<button type="button" class="btn" id="hanja-shard-retry">'+esc(t('packRetry'))+'</button></div>';
  bindHanjaShardRetry(failedShardIds);
}
function scheduleHanjaSearchRefresh() {
  if (hanjaSearchTimer) clearTimeout(hanjaSearchTimer);
  hanjaSearchTimer = setTimeout(function () {
    hanjaSearchTimer = null;
    hanjaSearchDebounced = hanjaSearch;
    hanjaBrowseVisible = 50;
    paintHanjaRootList();
  }, 200);
}
function bindHanjaSearchInput() {
  const search = document.getElementById('hanja-search');
  if (!search || hanjaSearchBound) return;
  hanjaSearchBound = true;
  search.addEventListener('compositionstart', function () { hanjaSearchComposing = true; });
  search.addEventListener('compositionend', function () {
    hanjaSearchComposing = false;
    hanjaSearch = search.value;
    scheduleHanjaSearchRefresh();
  });
  search.addEventListener('input', function () {
    hanjaSearch = search.value;
    if (hanjaSearchComposing) return;
    scheduleHanjaSearchRefresh();
  });
}
function mountHanjaBrowseShell(el) {
  el.innerHTML =
    '<div class="card" id="hanja-roots-head">'
    +'<h2>'+esc(t('hanjaRootsTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('hanjaRootsHint'))+'</p>'
    +'<p class="muted">'+esc(t('hanjaRootZhFromKrdict'))+' '+esc(t('hanjaUnihanNote'))+'</p>'
    +'<p class="dict-credit">'+dictCreditHTML()+'</p>'
    +'<div class="field"><label for="hanja-search">'+esc(t('dictSearch'))+'</label>'
    +'<input id="hanja-search" type="search" value="'+esc(hanjaSearch)+'" placeholder="'+esc(t('hanjaRootSearchPh'))+'" autocomplete="off"></div>'
    +'<div class="muted" id="hanja-roots-count"></div>'
    +'<div class="row" style="margin-top:10px">'
    +'<button type="button" class="btn" id="hanja-practice-word">'+esc(t('pmHanjaPickWord'))+'</button>'
    +'<button type="button" class="btn secondary" id="hanja-practice-root">'+esc(t('pmHanjaPickRoot'))+'</button>'
    +'</div></div>'
    +'<div id="hanja-roots-list"></div>'
    +'<div class="row" style="margin-top:10px"><button type="button" class="btn secondary" id="hanja-load-more" hidden>'+esc(t('hanjaLoadMore'))+'</button></div>';
  hanjaBrowseShellReady = true;
  hanjaSearchBound = false;
  bindHanjaSearchInput();
  document.getElementById('hanja-practice-word').onclick = function () {
    ensureHanjaPractice().then(function (ok) {
      if (!ok) { toast(t('hanjaPackError')); return; }
      draftLevel = 'hanja';
      practiceMode = 'hanja-pick-word';
      showPanel('practice');
      startPracticeSession('hanja-pick-word', 'hanja');
      renderPractice();
    });
  };
  document.getElementById('hanja-practice-root').onclick = function () {
    ensureHanjaPractice().then(function (ok) {
      if (!ok) { toast(t('hanjaPackError')); return; }
      draftLevel = 'hanja';
      practiceMode = 'hanja-pick-root';
      showPanel('practice');
      startPracticeSession('hanja-pick-root', 'hanja');
      renderPractice();
    });
  };
  const more = document.getElementById('hanja-load-more');
  if (more) more.onclick = function () {
    hanjaBrowseVisible += 50;
    paintHanjaRootList();
  };
}
function paintHanjaRootList() {
  const listEl = document.getElementById('hanja-roots-list');
  const countEl = document.getElementById('hanja-roots-count');
  const moreBtn = document.getElementById('hanja-load-more');
  if (!listEl || hanjaBrowseStatus !== 'ready' || !hanjaBrowseIndex) return;
  if (!window.__hanjaRoots) {
    listEl.innerHTML = '<div class="card"><p class="muted">'+esc(t('hanjaPackLoading'))+'</p></div>';
    ensureHanjaRootsRuntime().then(function () {
      if (currentPanel === 'hanja-roots') paintHanjaRootList();
    });
    return;
  }
  const helper = hanjaRootsHelper();
  if (!helper) return;
  hanjaRootPaintSeq += 1;
  const paintId = hanjaRootPaintSeq;
  const filtered = hanjaBrowseRowsFiltered();
  if (countEl) countEl.textContent = tf('itemsCount', { n: filtered.length });
  const slice = filtered.slice(0, hanjaBrowseVisible);
  if (moreBtn) moreBtn.hidden = slice.length >= filtered.length;
  const plan = helper.shardFetchPlan(slice, hanjaShardCache);
  function finishPaint(shardsById) {
    if (!helper.shouldApplyHanjaPaint(paintId, hanjaRootPaintSeq)) return;
    if (currentPanel !== 'hanja-roots') return;
    const failed = helper.failedShardsForSlice(slice, shardsById);
    if (failed.length) {
      showHanjaShardError(listEl, failed);
      return;
    }
    const html = renderHanjaRootCardsHtml(slice, shardsById);
    if (!filtered.length) {
      const q = String(hanjaSearchDebounced || hanjaSearch || '').trim();
      listEl.innerHTML = '<div class="card empty" id="hanja-no-result" role="status">'+esc(tf('hanjaNoResult', { q: q }))+'</div>';
      return;
    }
    listEl.innerHTML = html || '<div class="card empty">'+esc(t('none'))+'</div>';
  }
  if (plan.allCached) {
    const shardsById = {};
    plan.shardIds.forEach(function (id) { shardsById[id] = hanjaShardCache[id]; });
    finishPaint(shardsById);
    return;
  }
  listEl.innerHTML = '<div class="card"><p class="muted">'+esc(t('hanjaPackLoading'))+'</p></div>';
  Promise.all(plan.shardIds.map(fetchHanjaBrowseShard)).then(function (shards) {
    const shardsById = helper.shardsByIdFromResults(plan.shardIds, shards, hanjaShardCache);
    finishPaint(shardsById);
  }).catch(function () {
    if (!helper.shouldApplyHanjaPaint(paintId, hanjaRootPaintSeq)) return;
    showHanjaShardError(listEl, plan.uncachedIds);
  });
}
function renderHanjaRoots() {
  const el = document.getElementById('panel-hanja-roots');
  if (!el) return;
  if (hanjaBrowseStatus === 'idle') {
    el.innerHTML = '<div class="card"><p>'+esc(t('hanjaPackLoading'))+'</p></div>';
    ensureHanjaBrowseIndex().then(function () { if (currentPanel === 'hanja-roots') renderHanjaRoots(); });
    return;
  }
  if (hanjaBrowseStatus === 'loading') {
    el.innerHTML = '<div class="card"><p>'+esc(t('hanjaPackLoading'))+'</p></div>';
    return;
  }
  if (hanjaBrowseStatus === 'error' || !hanjaBrowseIndex) {
    hanjaBrowseShellReady = false;
    el.innerHTML = '<div class="card"><p>'+esc(t('hanjaPackError'))+'</p>'
      +'<button type="button" class="btn" id="hanja-retry">'+esc(t('packRetry'))+'</button></div>';
    const retry = document.getElementById('hanja-retry');
    if (retry) retry.onclick = function () {
      hanjaBrowseStatus = 'idle';
      hanjaBrowsePromise = null;
      renderHanjaRoots();
    };
    return;
  }
  if (!hanjaBrowseShellReady || !document.getElementById('hanja-roots-head')) {
    mountHanjaBrowseShell(el);
    hanjaSearchDebounced = hanjaSearch;
  }
  ensureHanjaRootsRuntime().then(function () {
    if (currentPanel !== 'hanja-roots') return;
    paintHanjaRootList();
  });
}
function mistakesNeedHanjaPractice() {
  return Object.keys(state.mistakes || {}).some(function (id) {
    return typeof id === 'string' && id.indexOf('hanjaroot:') === 0;
  });
}
function ensureHanjaPracticeForMistakes() {
  if (!mistakesNeedHanjaPractice() || hanjaPracticeStatus === 'ready') return Promise.resolve(true);
  return ensureHanjaPractice();
}

function cardHTML(it, revealable) {
  const askBtn = askAiButtonHTML(askAiPromptForWord(it.ko, meaningLabel(it)));
  const body =
    (state.revealFields.ko !== false ? koBigHTML(it.ko) : '')
    + meaningHTML(it)
    + '<div style="margin-top:8px">'+badgesHTML(it)+'</div>'
    + (state.revealFields.example !== false ? exampleHTML(it.example) : '');
  const foot = askBtn ? '<div class="card-ai-foot">'+askBtn+'</div>' : '';
  if (!revealable) return '<div class="card" data-id="'+esc(it.id)+'">'+body+foot+'</div>';
  return '<div class="card" data-id="'+esc(it.id)+'"><div class="reveal-zone">'
    + body
    + '<div class="reveal-mask">'+esc(t('tapReveal'))+'</div>'
    + '</div>'+foot+'</div>';
}
function bindReveal(root) {
  root.querySelectorAll('.reveal-mask').forEach(m => {
    m.onclick = () => {
      m.classList.add('hidden');
      const card = m.closest('[data-id]');
      if (card && card.dataset.id) recordRetentionEvent('word', card.dataset.id);
    };
  });
}

/********************
 * Practice / Quiz
 ********************/
let quiz = null; // {queue:[{id, left}], index, correct, total, mode}

function repeatsFor(id) {
  const n = state.itemRepeats[id];
  return (n != null && n > 0) ? n : (state.repeatDefault || 1);
}

function enabledRegisters() {
  const pt = state.practiceTypes || defaultState().practiceTypes;
  return REGISTERS.filter(r => pt[r] !== false);
}
function enabledTopics() {
  const pt = state.practiceTopics || defaultState().practiceTopics;
  const on = TOPICS.filter(tp => pt[tp] !== false);
  // 主题词库默认不进测验；用户在「题材」里打开后才加入（旧本地记录没有这个键，按关闭处理）
  if (pt.packs === true && vocabPackItems.length) on.push('packs');
  return on;
}
function filterByPracticeTypes(items) {
  const regs = enabledRegisters();
  const topics = enabledTopics();
  if (!regs.length || !topics.length) return [];
  return items.filter(it => regs.includes(it.register) && topics.includes(itemTopic(it)));
}
function quizPoolItems() {
  return ALL_ITEMS.concat(vocabPackItems);
}
function buildQuizQueue(preferMissed) {
  let pool = filterByPracticeTypes(quizPoolItems());
  if (preferMissed) {
    pool.sort((a,b) => (state.mistakes[b.id]?.count||0) - (state.mistakes[a.id]?.count||0));
    pool = pool.filter(it => (state.mistakes[it.id]?.count||0) > 0);
    if (!pool.length) pool = filterByPracticeTypes(quizPoolItems());
  } else {
    // shuffle
    for (let i=pool.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]] = [pool[j],pool[i]];
    }
  }
  // take up to 12
  pool = pool.slice(0, 12);
  return pool.map(it => ({ id: it.id, left: repeatsFor(it.id) }));
}

function renderPracticeQuiz() {
  const el = document.getElementById('practice-quiz-mount') || document.getElementById('panel-practice');
  if (quiz) { renderQuizView(el); return; }

  if (!state.practiceTypes) state.practiceTypes = Object.assign({}, defaultState().practiceTypes);
  if (!state.practiceTopics) state.practiceTopics = Object.assign({}, defaultState().practiceTopics);
  const regsOn = enabledRegisters();
  const topicsOn = enabledTopics();
  const noneTypes = regsOn.length === 0;
  const noneTopics = topicsOn.length === 0;
  const blocked = noneTypes || noneTopics;
  const dueAll = dueToday();
  const due = dueAll.filter(q => {
    const it = getItem(q.id);
    return it && regsOn.includes(it.register) && topicsOn.includes(itemTopic(it));
  });
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('practiceTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('practiceHint'))+'</p>'
    +'<div class="field"><label>'+esc(t('topicSelect'))+'</label><div class="chip-row" id="topic-chips"></div>'
    +(noneTopics ? '<p class="muted" style="margin-top:8px;color:var(--danger,#a33)">'+esc(t('noTopicsSelected'))+'</p>' : '')
    +'</div>'
    +'<div class="field"><label>'+esc(t('practiceTypes'))+'</label><div class="chip-row" id="type-chips"></div>'
    +(noneTypes ? '<p class="muted" style="margin-top:8px;color:var(--danger,#a33)">'+esc(t('noTypesSelected'))+'</p>' : '')
    +'</div>'
    +'<div class="field"><label>'+esc(t('fieldsShow'))+'</label><div class="chip-row" id="field-chips"></div></div>'
    +'<div class="field"><label>'+esc(t('repeatDefault'))+'</label>'
    +'<input type="number" id="rep-default" min="1" max="10" value="'+(state.repeatDefault||2)+'"></div>'
    +'<div class="row" style="margin-top:12px">'
    +'<button type="button" class="btn" id="btn-start"'+(blocked?' disabled':'')+'>'+esc(t('startQuiz'))+'</button>'
    +'<button type="button" class="btn secondary" id="btn-missed"'+(blocked?' disabled':'')+'>'+esc(t('reviewMissed'))+'</button>'
    +'</div></div>'
    +'<div class="card"><h3>'+esc(t('dailyReview'))+'</h3>'
    +(due.length ? '<p class="muted">'+esc(tf('queueCount',{n:due.length}))+'</p>'
      + due.map(q => {
          const it = getItem(q.id); if (!it) return '';
          return '<div class="row space" style="padding:8px 0;border-bottom:1px solid var(--border)">'
            +'<div class="ko-speak-row"><strong>'+esc(it.ko)+'</strong>'+glossSpeakBtnHTML(it.ko)+' <span class="muted">'+esc(q.due)+'</span></div>'
            +'<button type="button" class="btn ghost mark-due" data-id="'+esc(it.id)+'">'+esc(t('markKnown'))+'</button></div>';
        }).join('')
      : '<p class="muted">'+esc(blocked ? (noneTopics?t('noTopicsSelected'):t('noTypesSelected')) : t('queueEmpty'))+'</p>')
    +'<div style="margin-top:10px"><button type="button" class="btn secondary" id="btn-review-due"'+(due.length && !blocked?'':' disabled')+'>'+esc(t('dailyReview'))+'</button></div>'
    +'</div>';

  const topicChips = document.getElementById('topic-chips');
  topicChips.innerHTML = TOPICS.map(tp =>
    '<button type="button" class="chip soft '+(state.practiceTopics[tp]!==false?'active':'')+'" data-topic="'+tp+'">'+esc(t('topic_'+tp))+'</button>'
  ).join('') + '<button type="button" class="chip soft '+(state.practiceTopics.packs===true?'active':'')+'" data-topic="packs">'+esc(t('topic_packs'))+'</button>';
  if (state.practiceTopics.packs === true && !vocabPackItems.length) ensureVocabPacks().then(function (ok) { if (ok && currentPanel === 'practice') renderPractice(); });
  topicChips.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      const tp = b.dataset.topic;
      state.practiceTopics[tp] = tp === 'packs' ? state.practiceTopics.packs !== true : !(state.practiceTopics[tp] !== false);
      saveState();
      if (tp === 'packs' && state.practiceTopics.packs && !vocabPackItems.length) ensureVocabPacks().then(function () { renderPractice(); });
      renderPractice();
    };
  });

  const typeChips = document.getElementById('type-chips');
  typeChips.innerHTML = REGISTERS.map(r =>
    '<button type="button" class="chip soft '+(state.practiceTypes[r]!==false?'active':'')+'" data-reg="'+r+'">'+esc(t('reg_'+r))+'</button>'
  ).join('');
  typeChips.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      const r = b.dataset.reg;
      state.practiceTypes[r] = !(state.practiceTypes[r] !== false);
      saveState(); renderPractice();
    };
  });

  const chips = document.getElementById('field-chips');
  const fields = [['ko','field_ko'],['en','field_en'],['zh','field_zh'],['hanja','field_hanja'],['example','field_example']];
  chips.innerHTML = fields.map(([k, label]) =>
    '<button type="button" class="chip soft '+(state.revealFields[k]?'active':'')+'" data-f="'+k+'">'+esc(t(label))+'</button>'
  ).join('');
  chips.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      const f = b.dataset.f;
      // Korean always conceptually "shown" in content; allow toggle of others; keep at least one meaning-ish
      state.revealFields[f] = !state.revealFields[f];
      if (f==='ko') state.revealFields.ko = true; // always keep ko available for practice
      saveState(); renderPractice();
    };
  });
  document.getElementById('rep-default').onchange = e => {
    state.repeatDefault = Math.max(1, Math.min(10, parseInt(e.target.value,10)||2));
    saveState();
  };
  document.getElementById('btn-start').onclick = () => {
    if (!enabledTopics().length) { toast(t('noTopicsSelected')); return; }
    if (!enabledRegisters().length) { toast(t('noTypesSelected')); return; }
    startQuiz(false);
  };
  document.getElementById('btn-missed').onclick = () => {
    if (!enabledTopics().length) { toast(t('noTopicsSelected')); return; }
    if (!enabledRegisters().length) { toast(t('noTypesSelected')); return; }
    startQuiz(true);
  };
  document.getElementById('btn-review-due').onclick = () => {
    if (!enabledTopics().length) { toast(t('noTopicsSelected')); return; }
    if (!enabledRegisters().length) { toast(t('noTypesSelected')); return; }
    const ids = due.map(x => x.id);
    if (!ids.length) { toast(t('queueEmpty')); return; }
    quiz = {
      queue: ids.map(id => ({id, left: repeatsFor(id)})),
      index: 0, correct: 0, total: 0, mode: 'recognition', fromDue: true
    };
    renderPractice();
  };
  el.querySelectorAll('.mark-due').forEach(b => {
    b.onclick = () => {
      state.reviewQueue = state.reviewQueue.filter(x => x.id !== b.dataset.id);
      saveState(); renderPractice();
    };
  });
}

function startQuiz(preferMissed) {
  if (!enabledTopics().length) { toast(t('noTopicsSelected')); return; }
  if (!enabledRegisters().length) { toast(t('noTypesSelected')); return; }
  const queue = buildQuizQueue(preferMissed);
  if (!queue.length) { toast(t('noTopicsSelected')); return; }
  quiz = { queue, index: 0, correct: 0, total: 0, mode: 'recognition' };
  renderPractice();
}
function startItemQuiz(id, total) {
  const it = getItem(id);
  if (!it) return false;
  quiz = { queue: [{ id: it.id, left: Math.max(1, repeatsFor(it.id) || 2) }], index: 0, correct: 0, total: total || 0, mode: 'recognition' };
  showPanel('practice');
  return true;
}

function currentQuizItem() {
  if (!quiz || !quiz.queue.length) return null;
  // find next with left>0
  for (let i=0;i<quiz.queue.length;i++) {
    const idx = (quiz.index + i) % quiz.queue.length;
    if (quiz.queue[idx].left > 0) return { slot: quiz.queue[idx], idx };
  }
  return null;
}

function renderQuizView(el) {
  const cur = currentQuizItem();
  if (!cur) {
    el.innerHTML = '<div class="card quiz-prompt"><h2>'+esc(t('finished'))+'</h2>'
      +'<p>'+esc(t('score'))+': <strong>'+quiz.correct+' / '+quiz.total+'</strong></p>'
      +'<button type="button" class="btn" id="btn-done">'+esc(t('continue'))+'</button></div>';
    document.getElementById('btn-done').onclick = () => { quiz = null; renderPractice(); };
    return;
  }
  const it = getItem(cur.slot.id);
  quiz._answered = false;
  // Cycle: recognition → recognition → spelling → usage
  const cycle = quiz.total % 4;
  const useSpelling = cycle === 2;
  const useUsage = cycle === 3;
  quiz._curMode = useUsage ? 'usage' : (useSpelling ? 'spelling' : 'recognition');
  quiz._curIdx = cur.idx;
  quiz._curId = it.id;

  let body = '<div class="card"><div class="row space"><span class="muted">'+(quiz.correct)+'✓ / '+quiz.total
    +' · '+esc(tf('leftCount', {n: cur.slot.left}))+'</span>'
    +'<button type="button" class="btn ghost" id="q-exit">'+esc(t('back'))+'</button></div>';

  if (useUsage) {
    body += '<div class="quiz-prompt">'+koBigHTML(it.ko)
      + meaningHTML(it)
      +'<p class="muted">'+esc(t('typeQuestion'))+'</p></div>';
    const regs = REGISTERS.slice();
    for (let i=regs.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [regs[i],regs[j]]=[regs[j],regs[i]]; }
    // ensure correct included
    if (!regs.includes(it.register)) regs[0]=it.register;
    const choices = regs.map(r => ({ id:r, label:t('reg_'+r), correct: r===it.register }));
    body += '<div class="choices" id="q-choices">'
      + choices.map((c,i) => '<button type="button" class="choice" data-i="'+i+'">'+esc(c.label)+'</button>').join('')
      + '</div>';
    quiz._choices = choices;
    quiz._usage = true;
  } else if (!useSpelling) {
    body += '<div class="quiz-prompt">'+koBigHTML(it.ko)
      +(it.hanja?'<div class="badge hanja">'+esc(it.hanja)+'</div>':'')
      +'<p class="muted">'+esc(t('chooseMeaning'))+'</p></div>';
    const choices = buildMeaningChoices(it);
    body += '<div class="choices" id="q-choices">'
      + choices.map((c,i) => '<button type="button" class="choice" data-i="'+i+'">'+esc(c.label)+'</button>').join('')
      + '</div>';
    quiz._choices = choices;
    quiz._usage = false;
  } else {
    quiz._usage = false;
    const promptParts = [];
    if (state.uiLang === 'ko') promptParts.push(glossKo(it) || it.en);
    else if (state.uiLang === 'en') promptParts.push(it.en);
    else {
      if (state.showKO) promptParts.push(glossKo(it));
      if (state.showEN || (!state.showEN && !state.showZH && !state.showKO)) promptParts.push(it.en);
      if (state.showZH) promptParts.push(it.zh);
    }
    body += '<div class="quiz-prompt"><p class="muted">'+esc(t('typeKorean'))+'</p>'
      +'<p class="muted">'+esc(t('spellHint'))+'</p>'
      +'<div style="font-size:1.1rem">'+esc(promptParts.join(' · '))+'</div></div>'
      +'<div class="field"><input id="q-input" class="dict-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="한국어"></div>'
      +'<div class="row"><button type="button" class="btn" id="q-check">'+esc(t('check'))+'</button>'
      +'<button type="button" class="btn secondary" id="q-skip">'+esc(t('skip'))+'</button></div>'
      +'<div id="q-feedback" role="status" aria-live="polite" style="margin-top:10px"></div>';
  }
  // per-item repeat control
  body += '<div class="field" style="margin-top:14px"><label>'+esc(t('repeatThis'))+'</label>'
    +'<input type="number" id="rep-this" min="1" max="10" value="'+repeatsFor(it.id)+'"></div>';
  body += '</div>';
  el.innerHTML = body;

  document.getElementById('q-exit').onclick = () => { quiz = null; renderPractice(); };
  document.getElementById('rep-this').onchange = e => {
    state.itemRepeats[it.id] = Math.max(1, Math.min(10, parseInt(e.target.value,10)||1));
    cur.slot.left = Math.max(cur.slot.left, state.itemRepeats[it.id]);
    saveState();
  };

  if (!useSpelling || useUsage) {
    el.querySelectorAll('.choice').forEach(btn => {
      btn.onclick = () => onChooseMeaning(parseInt(btn.dataset.i,10), btn);
    });
  } else {
    const input = document.getElementById('q-input');
    input.focus();
    document.getElementById('q-check').onclick = () => onSpellingCheck(input.value);
    document.getElementById('q-skip').onclick = () => advanceQuiz(false);
    input.onkeydown = e => { if (e.key === 'Enter') onSpellingCheck(input.value); };
  }
}

function buildMeaningChoices(it) {
  let basePool = ALL_ITEMS;
  if (it.source === 'pack') basePool = vocabPackItems.filter(x => x.packId === it.packId);
  else if (it.source === 'open-vocab') {
    const ovList = Object.values(openVocabById).filter(x => x.collectionId === it.collectionId);
    basePool = ovList.length >= 4 ? ovList : ALL_ITEMS;
  }
  const others = basePool.filter(x => x.id !== it.id && ((it.source !== 'pack' && it.source !== 'open-vocab') || (meaningLabel(x) && meaningLabel(x) !== meaningLabel(it))));
  for (let i=others.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [others[i],others[j]] = [others[j],others[i]];
  }
  const picks = others.slice(0,3).concat([it]);
  for (let i=picks.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [picks[i],picks[j]] = [picks[j],picks[i]];
  }
  return picks.map(p => {
    let label = meaningLabel(p);
    if (!label) label = p.en || p.zh || p.ko || '';
    return { id: p.id, label: label, correct: p.id === it.id };
  });
}

function showQuizResult(ok, it) {
  document.querySelectorAll('#q-choices .choice').forEach(function (b) { b.disabled = true; });
  const check = document.getElementById('q-check');
  if (check) check.disabled = true;
  let host = document.getElementById('q-result');
  if (!host) {
    host = document.createElement('div');
    host.id = 'q-result';
    const anchor = document.getElementById('q-feedback') || document.getElementById('q-choices') || document.getElementById('q-check');
    if (anchor) anchor.insertAdjacentElement('afterend', host);
  }
  if (!host) return;
  host.innerHTML = resultBarHTML(!!ok, 'quiz-explain')
    + '<div class="row" style="margin-top:8px"><button type="button" class="btn ghost" id="q-next">'+esc(t('tileNext'))+'</button>'
    + askAiButtonHTML(askAiPromptForWord(it && it.ko, it ? meaningLabel(it) : '')) + '</div>';
  bindExplainRoot(host, function () {
    document.querySelectorAll('#q-choices .choice').forEach(function (b, idx) {
      if (quiz && quiz._choices && quiz._choices[idx] && quiz._choices[idx].correct) b.classList.add('correct');
    });
    const leadId = ok ? null : it.id;
    return explainListHTML([{ tok: it.ko, item: it, kr: null }], leadId, null, null);
  });
  const next = document.getElementById('q-next');
  if (next) next.onclick = function () { advanceQuiz(!!ok, 1); };
}
function onChooseMeaning(i, btn) {
  if (quiz && quiz._answered) return;
  const choices = quiz._choices;
  const chosen = choices[i];
  const it = getItem(quiz._curId);
  quiz.total += 1;
  quiz._answered = true;
  const ok = !!chosen.correct;
  if (ok) {
    btn.classList.add('correct');
    quiz.correct += 1;
    srsRecordSeen({ panel: 'practice', itemId: it.id, prompt: { kind: 'meaning', id: it.id, usage: !!quiz._usage }, answer: chosen.label });
    toast(t('correct'));
  } else {
    btn.classList.add('wrong');
    const stage = quiz._usage ? 'usage' : 'recognition';
    const correctChoice = choices.find(function (c) { return c.correct; });
    recordMistake(it.id, stage, 'other', chosen.label, it.en, {
      panel: 'practice', itemId: it.id, prompt: { kind: 'meaning', id: it.id, usage: !!quiz._usage },
      answer: correctChoice ? correctChoice.label : it.en
    });
    toast(t('incorrect'));
  }
  kbFx(ok, true);
  emitPracticeAnswer({ source: 'quiz', mode: quiz.mode, ok: !!ok });
  showQuizResult(ok, it);
}

function normalizeAnswer(s) {
  return (s||'').trim().replace(/\s+/g,'').normalize('NFC');
}
function onSpellingCheck(val) {
  if (quiz && quiz._answered) return;
  const it = getItem(quiz._curId);
  quiz.total += 1;
  quiz._answered = true;
  const ok = normalizeAnswer(val) === normalizeAnswer(it.ko);
  if (ok) {
    quiz.correct += 1;
    srsRecordSeen({ panel: 'practice', itemId: it.id, prompt: { kind: 'spelling', id: it.id }, answer: it.ko });
    toast(t('correct'));
  } else {
    recordMistake(it.id, 'spelling', null, val, it.ko, {
      panel: 'practice', itemId: it.id, prompt: { kind: 'spelling', id: it.id }, answer: it.ko
    });
    toast(t('incorrect'));
  }
  kbFx(ok, true);
  emitPracticeAnswer({ source: 'quiz', mode: quiz.mode, ok: !!ok });
  const fb = document.getElementById('q-feedback');
  if (fb) fb.innerHTML = '';
  showQuizResult(ok, it);
}

function advanceQuiz(wasCorrect, delay) {
  const idx = quiz._curIdx;
  if (wasCorrect) {
    quiz.queue[idx].left = Math.max(0, quiz.queue[idx].left - 1);
    if (quiz.queue[idx].left === 0) {
      enqueueReview(quiz.queue[idx].id, 1);
      if (quiz.fromDue) {
        state.reviewQueue = state.reviewQueue.filter(x => x.id !== quiz.queue[idx].id);
        saveState();
      }
    }
  }
  quiz.index = (idx + 1) % quiz.queue.length;
  setTimeout(() => renderPractice(), delay || 400);
}

/********************
 * Dictation
 ********************/
let dictHide = true;

function renderDictation() {
  const el = document.getElementById('dictation-mount') || document.getElementById('panel-dictation');
  refreshVoices();
  let idx = state.dictationIndex || 0;
  if (idx < 0 || idx >= PERSON_ITEMS.length) idx = 0;
  const it = PERSON_ITEMS[idx];
  const voiceMsg = koVoice
    ? '<span class="result-ok">'+esc(t('voiceOk'))+' ('+esc(koVoice.name)+')</span>'
    : '<span class="result-bad">'+esc(t('noKoVoice'))+'</span>';

  el.innerHTML =
    '<div class="card"><h2>'+esc(t('dictTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('dictHint'))+'</p>'
    +'<p>'+voiceMsg+'</p>'
    +'<div class="row"><button type="button" class="btn secondary" id="btn-voices">'+esc(t('voiceCheck'))+'</button></div>'
    +'</div>'
    +'<div class="card">'
    + (session ? '' : '<div class="row space"><span class="muted">'+(idx+1)+' / '+PERSON_ITEMS.length+'</span>'
    +'<div class="row">'
    +'<button type="button" class="btn ghost" id="d-prev">‹</button>'
    +'<button type="button" class="btn ghost" id="d-next">›</button>'
    +'</div></div>')
    +'<div class="quiz-prompt">'
    + (dictHide
        ? '<div class="ko-big" style="filter:blur(7px);user-select:none">가나다</div>'
        : '<div class="ko-big">'+esc(it.ko)+'</div>'+meaningHTML(it))
    +'</div>'
    +'<div class="row" style="justify-content:center;margin:10px 0">'
    +'<button type="button" class="btn accent" id="d-play">🔊 '+esc(t('play'))+'</button>'
    +'<button type="button" class="btn secondary" id="d-replay">'+esc(t('replay'))+'</button>'
    + (session ? '' : '<button type="button" class="btn ghost" id="d-hint">'+(dictHide?esc(t('showHint')):esc(t('hideHint')))+'</button>')
    +'</div>'
    +'<div class="field"><label>'+esc(t('typeKorean'))+'</label>'
    +'<input id="d-input" class="dict-input" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(dictDraft)+'"></div>'
    +'<button type="button" class="btn block" id="d-submit"'+(dictDraft.trim() && !(dictAttempt && dictAttempt.id===it.id) ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (dictAttempt && dictAttempt.id===it.id ? '<button type="button" class="btn" id="d-next-session">'+esc(t('tileNext'))+'</button>' : '')
    +'<div id="d-feedback" role="status" aria-live="polite" style="margin-top:12px"></div>'
    +'</div>';

  const play = () => speakKo(it.ko);
  document.getElementById('d-play').onclick = play;
  document.getElementById('d-replay').onclick = play;
  document.getElementById('btn-voices').onclick = () => { refreshVoices(); renderDictation(); };
  const hintBtn = document.getElementById('d-hint');
  if (hintBtn) hintBtn.onclick = () => {
    if (!dictAttempt) { toast(t('hintAfterSubmit')); return; }
    dictAttempt.explainOpen = true;
    if (typeof restoreDictAttempt === 'function') restoreDictAttempt();
  };
  const prevBtn = document.getElementById('d-prev');
  if (prevBtn) prevBtn.onclick = () => {
    dictAttempt = null;
    dictDraft = '';
    state.dictationIndex = (idx - 1 + PERSON_ITEMS.length) % PERSON_ITEMS.length;
    dictHide = true; saveState(); renderDictation();
  };
  const nextOld = document.getElementById('d-next');
  if (nextOld) nextOld.onclick = () => {
    dictAttempt = null;
    dictDraft = '';
    state.dictationIndex = (idx + 1) % PERSON_ITEMS.length;
    dictHide = true; saveState(); renderDictation();
  };
  const nextSess = document.getElementById('d-next-session');
  if (nextSess) nextSess.onclick = sessionNext;
  const input = document.getElementById('d-input');
  input.oninput = function () {
    dictDraft = input.value;
    const submit = document.getElementById('d-submit');
    if (submit) submit.disabled = !dictDraft.trim() || !!(dictAttempt && dictAttempt.id === it.id);
  };
  document.getElementById('d-submit').onclick = () => {
    if (dictAttempt && dictAttempt.id === it.id) return;
    const val = input.value;
    if (!String(val || '').trim()) return;
    const ok = normalizeAnswer(val) === normalizeAnswer(it.ko);
    const fb = document.getElementById('d-feedback');
    const first = sessionRecord();
    dictAttempt = { id: it.id, ok: ok, explainOpen: false, part: (!ok && (first || !session)) ? recordMistake(it.id, 'listening', null, val, it.ko, {
      panel: 'practice', itemId: it.id, prompt: { kind: 'dictation', id: it.id }, answer: it.ko
    }) : null };
    if (ok && (first || !session)) srsRecordSeen({ panel: 'practice', itemId: it.id, prompt: { kind: 'dictation', id: it.id }, answer: it.ko });
    if (typeof restoreDictAttempt === 'function') restoreDictAttempt();
    else fb.innerHTML = '<span class="'+(ok?'result-ok':'result-bad')+'">'+esc(ok?t('correct'):t('incorrect'))+'</span>';
    kbFx(ok, first || !session);
    toast(ok ? t('correct') : t('incorrect'));
    const submit = document.getElementById('d-submit');
    if (submit) submit.disabled = true;
    if (!document.getElementById('d-next-session') && session) renderDictation();
  };
  input.onkeydown = e => { if (e.key==='Enter') document.getElementById('d-submit').click(); };
  if (typeof restoreDictAttempt === 'function') restoreDictAttempt();
}

/********************
 * Grammar
 ********************/
function renderGrammar() {
  const el = document.getElementById('panel-grammar');
  if (window.__grammarPanelClient && typeof window.__grammarPanelClient.renderPanel === 'function') {
    return window.__grammarPanelClient.renderPanel(el, {
      esc: esc,
      t: t,
      tf: tf,
      lang: function () { return state.uiLang || 'zh'; },
      siteAsset: siteAsset,
      glossSpeakBtnHTML: glossSpeakBtnHTML,
      toast: toast,
      showPanel: showPanel,
      onOpenPractice: function () { quiz = null; practiceMode = 'grammar'; showPanel('practice'); },
      onAnswer: recordPanelAnswer,
      onOpenPoint: function (id) { markResume({ panel: 'grammar', itemId: id }); },
    });
  }
  el.innerHTML = '<div class="card"><p class="muted">'+esc(t('grammarLoadError'))+'</p></div>';
}


/********************
 * Compose sentences (pick words, write a sentence, save locally)
 ********************/
let composeSelected = {};
let composeQuery = '';
let composeDraft = '';

function composeUid() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function koStems(ko) {
  return String(ko || '')
    .split(/[\/,，、]/)
    .map(function (s) {
      return s.replace(/[-~～()\[\]（）\s]/g, '').replace(/[A-Za-z0-9']/g, '').replace(/[^\uac00-\ud7a3]/g, '');
    })
    .filter(function (s) { return s.length; });
}
function composeMissingItems(sentence, items) {
  return items.filter(function (it) {
    const stems = koStems(it.ko);
    if (!stems.length) return false;
    return !stems.some(function (st) { return sentence.indexOf(st) !== -1; });
  });
}
function composeItemLabelHTML(it) {
  const zh = zhGlossLineHTML(it);
  let extra = '';
  if (state.uiLang === 'en' && it.en) extra = '<div class="en muted">'+esc(it.en)+'</div>';
  else if (state.uiLang === 'ko' && glossKo(it)) extra = '<div class="muted">'+esc(glossKo(it))+'</div>';
  return '<span class="ko-speak-row"><span class="ko-form">'+esc(it.ko)+'</span>'+glossSpeakBtnHTML(it.ko)+'</span>'
    + (zh ? '<span class="zh">'+zh+'</span>' : '')
    + extra;
}
function composeSelectedItems() {
  return Object.keys(composeSelected).map(function (id) { return getItem(id); }).filter(Boolean);
}
function composeKoOfId(id) {
  const it = getItem(id);
  if (it) return it.ko;
  if (dictIndex) {
    for (let i=0;i<dictIndex.length;i++) {
      if (dictIndex[i][0]===id) return dictIndex[i][1];
    }
  }
  return id;
}
// Compose lives in the tiles view and in the practice "free write" pane; re-render whenever its mount is on screen.
function composeMounted() {
  return currentPanel==='compose' || !!document.getElementById('compose-mount');
}
function renderCompose() {
  const el = document.getElementById('compose-mount') || document.getElementById('panel-compose');
  const q = (composeQuery || '').trim().toLowerCase();
  const builtIn = ALL_ITEMS.filter(function (it) {
    if (!q) return true;
    const blob = [it.ko, it.zh, it.en, it.hanja, glossKo(it), it.id].join(' ').toLowerCase();
    return blob.indexOf(q) !== -1;
  });
  const selectedItems = composeSelectedItems();
  const saved = (state.composedSentences || []).slice().reverse();
  if (!dictIndex && saved.some(function (m) { return (m.wordIds || []).some(function (id) { return !getItem(id); }); })) {
    loadDictIndex().then(function () { if (composeMounted()) renderCompose(); }).catch(function (e) { console.warn('dict index', e); });
  }

  function paintWordList(dictRows) {
    const seen = {};
    const items = [];
    function add(it) {
      if (!it || seen[it.id]) return;
      seen[it.id] = true;
      items.push(it);
    }
    selectedItems.forEach(add);
    builtIn.forEach(add);
    (dictRows || []).forEach(function (row) { add(dictItemCache[row[0]] || normalizeDictItem(row)); });
    const list = document.getElementById('compose-word-list');
    if (!list) return;
    if (!items.length) {
      list.innerHTML = '<p class="muted">'+esc(q ? t('dictNoResult') : t('composeSearchHint'))+'</p>';
      return;
    }
    list.innerHTML = items.map(function (it) {
      const on = !!composeSelected[it.id];
      return '<label class="compose-word'+(on?' selected':'')+'">'
        +'<input type="checkbox" data-id="'+esc(it.id)+'"'+(on?' checked':'')+'>'
        +'<span>'+composeItemLabelHTML(it)+'</span></label>';
    }).join('');
    list.querySelectorAll('input').forEach(function (box) {
      box.onchange = function () {
        const ta = document.getElementById('compose-text');
        if (ta) composeDraft = ta.value;
        if (box.checked) composeSelected[box.dataset.id] = true;
        else delete composeSelected[box.dataset.id];
        renderCompose();
      };
    });
  }

  el.innerHTML =
    '<div class="card"><h2>'+esc(t('composeTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('composeHint'))+'</p>'
    +'<p class="muted">'+esc(t('composeSearchHint'))+'</p></div>'
    +'<div class="card"><h3>'+esc(t('composePick'))+'</h3>'
    +'<div class="field"><label for="compose-search">'+esc(t('composeSearch'))+'</label>'
    +'<input id="compose-search" type="search" value="'+esc(composeQuery)+'" placeholder="'+esc(t('dictSearchPh'))+'" autocomplete="off"></div>'
    + (selectedItems.length ? '<p class="muted">'+esc(t('composeWordsLabel'))+': '+selectedItems.map(function(it){ return '<span class="ko-speak-row">'+esc(it.ko)+glossSpeakBtnHTML(it.ko)+'</span>'; }).join(' · ')+'</p>' : '')
    +'<div class="compose-word-list" id="compose-word-list"></div></div>'
    +'<div class="card"><h3>'+esc(t('composeWrite'))+'</h3>'
    +'<div class="field"><textarea id="compose-text" placeholder="'+esc(t('composePlaceholder'))+'">'+esc(composeDraft)+'</textarea></div>'
    +'<div id="compose-soft-hint"></div>'
    +'<button type="button" class="btn secondary" id="compose-save">'+esc(t('composeSave'))+'</button>'
    +'</div>'
    +'<div class="card"><h3>'+esc(t('composeSavedList'))+'</h3>'
    + (saved.length
        ? saved.map(function (m, idx) {
            const words = (m.wordIds || []).map(composeKoOfId).filter(Boolean);
            const realIdx = (state.composedSentences || []).length - 1 - idx;
            return '<div class="row space" style="padding:8px 0;border-bottom:1px solid var(--border);align-items:flex-start">'
              +'<div><div>'+esc(m.text)+glossSpeakBtnHTML(m.text)+'</div>'
              + (words.length ? '<div class="compose-meta">'+esc(t('composeWordsLabel'))+': '+esc(words.join(' · '))+'</div>' : '')
              +'<div class="muted">'+(m.at||'')+'</div></div>'
              +'<button type="button" class="btn ghost compose-del" data-i="'+realIdx+'">'+esc(t('delete'))+'</button></div>';
          }).join('')
        : '<p class="muted">'+esc(t('composeEmpty'))+'</p>')
    +'</div>';

  const search = document.getElementById('compose-search');
  const ta = document.getElementById('compose-text');
  let composeSearchTimer = null;
  search.oninput = function () {
    composeQuery = search.value;
    composeDraft = ta.value;
    if (composeSearchTimer) clearTimeout(composeSearchTimer);
    composeSearchTimer = setTimeout(function () { composeSearchTimer = null; renderCompose(); }, 140);
  };
  ta.oninput = function () { composeDraft = ta.value; };
  document.getElementById('compose-save').onclick = function () {
    composeDraft = (ta.value || '').trim();
    ta.value = composeDraft;
    const picked = composeSelectedItems();
    if (!picked.length) { toast(t('composeNeedWords')); return; }
    if (!composeDraft) { toast(t('composeNeedText')); return; }
    const missing = composeMissingItems(composeDraft, picked);
    const hint = document.getElementById('compose-soft-hint');
    if (missing.length) {
      hint.innerHTML = '<p class="compose-hint-soft">'+esc(t('composeMissing'))+'</p>';
    } else {
      hint.innerHTML = '';
    }
    if (!state.composedSentences) state.composedSentences = [];
    state.composedSentences.push({
      id: composeUid(),
      wordIds: picked.map(function (it) { return it.id; }),
      text: composeDraft,
      at: new Date().toISOString()
    });
    saveState();
    composeDraft = '';
    toast(missing.length ? t('composeMissing') : t('saved'));
    renderCompose();
  };
  el.querySelectorAll('.compose-del').forEach(function (btn) {
    btn.onclick = function () {
      const i = parseInt(btn.dataset.i, 10);
      (state.composedSentences || []).splice(i, 1);
      saveState();
      renderCompose();
    };
  });
  const COMPOSE_DICT_LIMIT = 40;
  if (q) {
    if (!dictIndex) {
      paintWordList([]);
      const list = document.getElementById('compose-word-list');
      if (list && !list.innerHTML) list.innerHTML = '<p class="muted">'+esc(t('dictLoading'))+'</p>';
      else if (list) list.insertAdjacentHTML('afterbegin', '<p class="muted">'+esc(t('dictLoading'))+'</p>');
      loadDictIndex().then(function () { if (composeMounted()) renderCompose(); }).catch(function (e) {
        console.warn(e);
        const box = document.getElementById('compose-word-list');
        if (box) box.insertAdjacentHTML('beforeend', '<p class="muted">'+esc(t('dictLoadError'))+'</p>');
      });
    } else {
      const hits = searchDictIndex(q, 'all', 'all', 'all').slice(0, COMPOSE_DICT_LIMIT);
      ensureDictItems(hits).then(function () { paintWordList(hits); }).catch(function () { paintWordList(hits); });
    }
  } else {
    paintWordList([]);
  }
}

/********************
 * 复习 entry (?panel=review-hub): tabs 错题 (spaced repetition) and 今日 (daily review).
 * Both tabs keep their own local storage; nothing is migrated.
 ********************/
let reviewHubTab = 'mistakes';
function pickReviewHubTab() {
  const m = reviewDueCount();
  const d = todayDueCount();
  if (m > 0) return 'mistakes';
  if (d > 0) return 'today';
  return 'mistakes';
}
function reviewTabCount(n) {
  return '<span class="review-tab-count">'+esc(String(n > 99 ? '99+' : n))+'</span>';
}
function paintReviewTabs() {
  const bar = document.getElementById('review-tabs');
  if (!bar) return;
  const tabs = [
    { id: 'mistakes', key: 'reviewTabMistakes', n: reviewDueCount() },
    { id: 'today', key: 'reviewTabToday', n: todayDueCount() },
  ];
  bar.innerHTML = tabs.map(function (tab) {
    const on = reviewHubTab === tab.id;
    return '<button type="button" class="chip'+(on ? ' active' : '')+'" role="tab" data-review-tab="'+tab.id+'"'
      +' aria-selected="'+(on ? 'true' : 'false')+'" aria-pressed="'+(on ? 'true' : 'false')+'">'
      +esc(t(tab.key))+' '+reviewTabCount(tab.n)+'</button>';
  }).join('');
  bar.querySelectorAll('[data-review-tab]').forEach(function (btn) {
    btn.onclick = function () { setReviewHubTab(btn.getAttribute('data-review-tab')); };
  });
  const paneM = document.getElementById('panel-review');
  const paneD = document.getElementById('panel-daily');
  if (paneM) paneM.hidden = reviewHubTab !== 'mistakes';
  if (paneD) paneD.hidden = reviewHubTab !== 'today';
}
function setReviewHubTab(tab) {
  if (tab !== 'mistakes' && tab !== 'today') return;
  reviewHubTab = tab;
  if (currentPanel === 'review-hub') markResume({ panel: 'review-hub', itemId: tab });
  renderReviewHub();
}
function renderReviewHub() {
  paintReviewTabs();
  if (reviewHubTab === 'today') renderDaily();
  else renderReview();
}

/********************
 * Mistake review pane (?panel=review → 复习 · 错题)
 ********************/
let reviewQuiz = null;

function reviewPanelLabel(panel) {
  const map = { 'hanja-roots': 'nav_hanja_roots', practice: 'nav_practice', grammar: 'nav_grammar', 'hangul-basics': 'nav_hangul_basics', 'topik-mock': 'nav_topik_mock', 'sentence-lab': 'nav_sentence_lab', dialogues: 'nav_dialogues' };
  const key = map[panel];
  return key ? t(key) : panel;
}

function renderReview() {
  const el = document.getElementById('panel-review');
  if (!el) return;
  if (currentPanel === 'review-hub') paintReviewTabs();
  const due = (window.__mistakeReview && window.__mistakeReview.listDue) ? (window.__mistakeReview.listDue() || []) : [];
  const dueN = due.length;
  if (!reviewQuiz || !reviewQuiz.active || reviewQuiz.queue.length === 0) {
    reviewQuiz = null;
  }
  let head = '<div class="card"><h2>'+esc(t('reviewTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('reviewHint'))+'</p>'
    +'<p class="muted"><strong>'+esc(tf('reviewDueToday', { n: dueN }))+'</strong></p>';
  if (!dueN) {
    head += '</div><div class="card empty">'+esc(t('reviewEmpty'))+'</div>';
    el.innerHTML = head;
    installKoSpeakDelegation();
    return;
  }
  if (!reviewQuiz) {
    head += '<div class="row"><button type="button" class="btn" id="review-start">'+esc(t('reviewStart'))+'</button></div></div>';
    el.innerHTML = head;
    const start = document.getElementById('review-start');
    if (start) start.onclick = function () {
      reviewQuiz = { active: true, queue: due.slice(), index: 0, round: { picked: null, checked: false, ok: false } };
      renderReview();
    };
    installKoSpeakDelegation();
    return;
  }
  head += '</div>';
  const cur = reviewQuiz.queue[reviewQuiz.index];
  if (!cur) {
    reviewQuiz = null;
    renderReview();
    return;
  }
  el.innerHTML = head + '<div id="review-question-mount"><p class="muted">'+esc(t('hanjaPackLoading'))+'</p></div>';
  paintReviewQuestion(document.getElementById('review-question-mount'), cur, reviewQuiz.round);
  installKoSpeakDelegation();
}

function paintReviewQuestion(mount, stored, round) {
  if (!mount || !stored) return;
  const meta = '<p class="muted">'+esc(tf('reviewStoredFrom', { panel: reviewPanelLabel(stored.panel) }))+'</p>';
  if (stored.panel === 'hanja-roots') {
    ensureHanjaPractice().then(function (ok) {
      if (!ok || !hanjaRootsHelper() || !hanjaPracticePack) {
        mount.innerHTML = meta + '<div class="card empty">'+esc(t('hanjaPackError'))+'</div>';
        return;
      }
      const spec = stored.prompt || {};
      const token = spec.token || '';
      const q = spec.mode === 'hanja-pick-word'
        ? hanjaRootsHelper().buildPickWordQuestion(hanjaPracticePack, token)
        : hanjaRootsHelper().buildPickRootQuestion(hanjaPracticePack, token);
      mount.innerHTML = meta + reviewHanjaQuestionHTML(q, spec.mode, round);
      bindReviewHanjaHandlers(mount, stored, q, spec.mode, round);
    });
    return;
  }
  if (stored.panel === 'sentence-lab') {
    const sid = String(stored.itemId || '');
    mount.innerHTML = meta + '<div class="card practice-question"><p>'+esc(t('nav_sentence_lab'))+'</p>'
      + (stored.answer ? '<p>'+koTextHTML(String(stored.answer))+'</p>' : '')
      + '<div class="row"><button type="button" class="btn" id="review-sentence-go">'+esc(t('reviewSentenceGo'))+'</button>'
      + '<button type="button" class="btn secondary" id="review-skip">'+esc(t('reviewNext'))+'</button></div></div>';
    const go = document.getElementById('review-sentence-go');
    if (go) go.onclick = function () { sentenceLabFocusId = sid; showPanel('sentence-lab'); };
    const sk = document.getElementById('review-skip');
    if (sk) sk.onclick = function () { reviewAdvanceQueue(); };
    return;
  }
  if (stored.panel === 'dialogues') {
    const did = String(stored.itemId || '');
    const dp = stored.prompt || {};
    mount.innerHTML = meta + '<div class="card practice-question"><p>'+esc(t('nav_dialogues'))+'</p>'
      + (dp.q ? '<p>'+koTextHTML(String(dp.q))+'</p>' : '')
      + (stored.answer ? '<p class="muted">→ '+koTextHTML(String(stored.answer))+'</p>' : '')
      + '<div class="row"><button type="button" class="btn" id="review-dialogue-go">'+esc(t('reviewDialogueGo'))+'</button>'
      + '<button type="button" class="btn secondary" id="review-skip">'+esc(t('reviewNext'))+'</button></div></div>';
    const go = document.getElementById('review-dialogue-go');
    if (go) go.onclick = function () { dialoguesFocusId = did; showPanel('dialogues'); };
    const sk = document.getElementById('review-skip');
    if (sk) sk.onclick = function () { reviewAdvanceQueue(); };
    return;
  }
  const gspec = stored.prompt || {};
  if (gspec.kind === 'mcq' || gspec.kind === 'fill') {
    mount.innerHTML = meta + reviewGenericQuestionHTML(stored, round);
    bindReviewGenericHandlers(mount, stored, round);
    return;
  }
  if (stored.panel === 'practice') {
    const html = reviewPracticeQuestionHTML(stored, round);
    if (html) {
      mount.innerHTML = meta + html;
      bindReviewPracticeHandlers(mount, stored, round);
      return;
    }
  }
  mount.innerHTML = meta + '<div class="card empty">'+esc(t('reviewUnsupported'))+'</div>'
    +'<div class="row"><button type="button" class="btn secondary" id="review-skip">'+esc(t('reviewNext'))+'</button></div>';
  const skip = document.getElementById('review-skip');
  if (skip) skip.onclick = function () { reviewAdvanceQueue(); };
}

function reviewHanjaQuestionHTML(q, mode, round) {
  if (!q || !q.word) return '<div class="card empty">'+esc(t('reviewUnsupported'))+'</div>';
  let body = '<div class="card practice-question"><h3>'+esc(mode === 'hanja-pick-word' ? t('pmHanjaPickWord') : t('pmHanjaPickRoot'))+'</h3>';
  if (mode === 'hanja-pick-root') {
    body += '<p>'+koTextHTML(q.word.ko)+'</p><div class="row">';
    (q.options || []).forEach(function (ch) {
      const on = round.picked === ch;
      body += '<button type="button" class="btn '+(on ? '' : 'secondary')+' hanja-opt" data-pick="'+esc(ch)+'"'+(round.checked ? ' disabled' : '')+'><span class="badge hanja">'+esc(ch)+'</span></button>';
    });
    body += '</div>';
  } else {
    body += '<p><span class="badge hanja">'+esc(q.root && q.root.char ? q.root.char : '')+'</span></p><div class="choices">';
    (q.options || []).forEach(function (w) {
      if (!w) return;
      const on = round.picked === w.id;
      body += '<button type="button" class="choice-opt btn '+(on ? '' : 'secondary')+'" data-pick="'+esc(w.id)+'"'+(round.checked ? ' disabled' : '')+'>'+koTextHTML(w.ko)+'</button>';
    });
    body += '</div>';
  }
  body += '<div class="row" style="margin-top:10px"><button type="button" class="btn" id="review-check"'+(round.picked && !round.checked ? '' : ' disabled')+'>'+esc(t('reviewCheck'))+'</button>';
  if (round.checked) body += '<button type="button" class="btn" id="review-next">'+esc(t('reviewNext'))+'</button>';
  body += '</div><div id="review-result" role="status" aria-live="polite"></div></div>';
  return body;
}

function bindReviewHanjaHandlers(mount, stored, q, mode, round) {
  mount.querySelectorAll('[data-pick]').forEach(function (btn) {
    btn.onclick = function () {
      if (round.checked) return;
      round.picked = btn.getAttribute('data-pick');
      paintReviewQuestion(mount, stored, round);
    };
  });
  const check = mount.querySelector('#review-check');
  if (check) check.onclick = function () {
    if (!round.picked || round.checked) return;
    round.checked = true;
    round.ok = mode === 'hanja-pick-root' ? round.picked === q.answerChar : round.picked === q.answerWordId;
    reviewGradeStored(stored, round.ok);
    const fb = mount.querySelector('#review-result');
    if (fb) fb.innerHTML = resultBarHTML(round.ok)
      + (!round.ok && mode === 'hanja-pick-root' && q.answerChar ? '<p class="hanja-correct">'+esc(t('correctAnswer'))+uiColon()+'<span class="badge hanja">'+esc(q.answerChar)+'</span></p>' : '')
      + (q.word ? '<p>'+koTextHTML(q.word.ko)+(mode === 'hanja-pick-root' && q.word.hanja ? ' <span class="badge hanja">'+esc(q.word.hanja)+'</span>' : '')+'</p>' : '');
    paintReviewQuestion(mount, stored, round);
  };
  const next = mount.querySelector('#review-next');
  if (next) next.onclick = function () { reviewAdvanceQueue(); };
}

function reviewPracticeQuestionHTML(stored, round) {
  const spec = stored.prompt || {};
  const kind = spec.kind;
  if (kind === 'choice') {
    const item = gradedById('choice', spec.id);
    if (!item) return null;
    const options = (item.options || []).slice();
    let h = '<div class="card practice-question"><h3>'+esc(t('sub_choice'))+'</h3><p>'+esc(gradedPromptText(item))+'</p>'
      +'<div>'+koBigHTML(item.targetKo || '')+'</div><div class="row">';
    options.forEach(function (opt) {
      const on = round.picked === opt.id;
      const mark = round.checked ? (opt.id === item.answerOptionId ? ' correct' : (on ? ' wrong' : '')) : '';
      h += '<button type="button" class="btn '+(on ? '' : 'secondary')+mark+'" data-pick="'+esc(opt.id)+'"'+(round.checked ? ' disabled' : '')+'>'+esc(choiceOptionText(opt))+'</button>';
    });
    h += '</div>'+reviewCheckRowHTML(round)+'</div>';
    return h;
  }
  if (kind === 'reading') {
    const item = readingById(spec.id);
    if (!item) return null;
    let h = '<div class="card practice-question"><h3>'+esc(t('readingGrade'))+'</h3>'
      +'<div>'+koBigHTML(item.contextKo || '')+'</div><p>'+koTextHTML(item.promptKo || '')+'</p><div class="choices">';
    (item.options || []).forEach(function (opt) {
      const on = round.picked === opt.id;
      const label = opt.text || '';
      h += '<span class="ko-speak-row"><button type="button" class="btn '+(on ? '' : 'secondary')+'" data-pick="'+esc(opt.id)+'"'+(round.checked ? ' disabled' : '')+'>'+esc(label)+'</button>'+glossSpeakBtnHTML(label)+'</span>';
    });
    h += '</div>'+reviewCheckRowHTML(round)+'</div>';
    return h;
  }
  if (kind === 'meaning' || kind === 'spelling') {
    const it = getItem(spec.id);
    if (!it) return null;
    let h = '<div class="card practice-question"><h3>'+esc(t('nav_practice'))+'</h3><div>'+koBigHTML(it.ko)+'</div>';
    if (kind === 'spelling') {
      h += '<div class="field"><input type="text" id="review-spell" autocomplete="off"'+(round.checked ? ' disabled' : '')+' value="'+esc(round.picked || '')+'"></div>';
    } else {
      h += '<p class="muted">'+meaningHTML(it)+'</p>';
    }
    h += reviewCheckRowHTML(round, { spelling: kind === 'spelling' })+'</div>';
    return h;
  }
  return null;
}

function reviewCheckRowHTML(round, opts) {
  const spelling = opts && opts.spelling;
  const canCheck = !round.checked && (spelling ? true : !!round.picked);
  let h = '<div class="row" style="margin-top:10px"><button type="button" class="btn" id="review-check"'+(canCheck ? '' : ' disabled')+'>'+esc(t('reviewCheck'))+'</button>';
  if (round.checked) h += '<button type="button" class="btn" id="review-next">'+esc(t('reviewNext'))+'</button>';
  h += '</div><div id="review-result" role="status" aria-live="polite"></div>';
  return h;
}

function bindReviewPracticeHandlers(mount, stored, round) {
  const spec = stored.prompt || {};
  mount.querySelectorAll('[data-pick]').forEach(function (btn) {
    btn.onclick = function () {
      if (round.checked) return;
      round.picked = btn.getAttribute('data-pick');
      const box = document.getElementById('review-question-mount');
      if (box) paintReviewQuestion(box, stored, round);
    };
  });
  const spell = mount.querySelector('#review-spell');
  if (spell && !round.checked) {
    spell.oninput = function () { round.picked = spell.value; };
  }
  const check = mount.querySelector('#review-check');
  if (check) check.onclick = function () {
    if (round.checked) return;
    if (spec.kind === 'spelling' && spell) round.picked = spell.value;
    if (!round.picked && spec.kind !== 'spelling') return;
    round.checked = true;
    if (spec.kind === 'choice') {
      const item = gradedById('choice', spec.id);
      round.ok = item && round.picked === item.answerOptionId;
    } else if (spec.kind === 'reading') {
      const item = readingById(spec.id);
      round.ok = item && round.picked === item.answerOptionId;
    } else if (spec.kind === 'spelling') {
      const it = getItem(spec.id);
      round.ok = it && normalizeAnswer(round.picked) === normalizeAnswer(it.ko);
    } else if (spec.kind === 'meaning') {
      round.ok = String(round.picked) === String(stored.answer);
    }
    reviewGradeStored(stored, round.ok);
    const fb = mount.querySelector('#review-result');
    if (fb) fb.innerHTML = resultBarHTML(round.ok);
    const box = document.getElementById('review-question-mount');
    if (box) paintReviewQuestion(box, stored, round);
  };
  const next = mount.querySelector('#review-next');
  if (next) next.onclick = function () { reviewAdvanceQueue(); };
}

/** Answers from grammar / hangul / TOPIK mock: feed mistake review + daily goal (local only). */
function recordPanelAnswer(ev) {
  if (!ev || !ev.panel || !ev.itemId) return;
  if (!ev.fxDone) kbFx(!!ev.ok, true);
  const api = window.__mistakeReview;
  try {
    if (api && ev.ok && typeof api.recordSeen === 'function') {
      api.recordSeen({ panel: ev.panel, itemId: ev.itemId, prompt: ev.prompt || null, answer: ev.answer == null ? null : ev.answer });
    } else if (api && ev.ok && typeof api.recordCorrect === 'function') {
      api.recordCorrect({ panel: ev.panel, itemId: ev.itemId });
    } else if (api && !ev.ok && typeof api.recordMistake === 'function') {
      api.recordMistake({ panel: ev.panel, itemId: ev.itemId, prompt: ev.prompt || null, answer: ev.answer == null ? null : ev.answer });
    }
  } catch (err) { console.warn(err); }
  if (!ev.noDailyGoal) emitPracticeAnswer({ source: ev.panel, ok: !!ev.ok });
  renderNav();
}

function reviewGenericQuestionHTML(stored, round) {
  const spec = stored.prompt || {};
  let h = '<div class="card practice-question">';
  if (spec.hint) h += '<p class="muted">'+koTextHTML(String(spec.hint))+'</p>';
  if (spec.q) h += '<p>'+koTextHTML(String(spec.q))+'</p>';
  if (spec.speakKo) {
    h += '<p><button type="button" class="btn secondary" id="review-generic-play">'+esc(t('hangulExPlay'))+'</button></p>';
  }
  if (spec.kind === 'mcq') {
    h += '<div class="choices">';
    (spec.options || []).forEach(function (opt, i) {
      const on = round.picked === String(i);
      h += '<button type="button" class="btn '+(on ? '' : 'secondary')+'" data-pick="'+i+'"'+(round.checked ? ' disabled' : '')+'>'+esc(String(opt))+'</button>';
    });
    h += '</div>';
  } else {
    h += '<div class="field"><input type="text" id="review-spell" autocomplete="off"'+(round.checked ? ' disabled' : '')+' value="'+esc(round.picked || '')+'"></div>';
  }
  if (round.checked && !round.ok) {
    const right = spec.kind === 'mcq' ? (spec.options || [])[spec.answerIndex] : (spec.accept || [])[0];
    if (right != null) h += '<p class="muted">'+esc(t('incorrect'))+' · '+koTextHTML(String(right))+'</p>';
  }
  h += reviewCheckRowHTML(round, { spelling: spec.kind !== 'mcq' })+'</div>';
  return h;
}

function reviewGenericNormalize(s) {
  return String(s == null ? '' : s).normalize('NFC').replace(/\s+/g, '').replace(/[.。!！?？~～]+$/g, '');
}

function bindReviewGenericHandlers(mount, stored, round) {
  const spec = stored.prompt || {};
  const play = mount.querySelector('#review-generic-play');
  if (play) play.onclick = function () { speakKo(spec.speakKo); };
  mount.querySelectorAll('[data-pick]').forEach(function (btn) {
    btn.onclick = function () {
      if (round.checked) return;
      round.picked = btn.getAttribute('data-pick');
      const box = document.getElementById('review-question-mount');
      if (box) paintReviewQuestion(box, stored, round);
    };
  });
  const spell = mount.querySelector('#review-spell');
  if (spell && !round.checked) {
    spell.oninput = function () { round.picked = spell.value; };
    spell.onkeydown = function (e) { if (e.key === 'Enter') { const c = mount.querySelector('#review-check'); if (c) c.click(); } };
  }
  const check = mount.querySelector('#review-check');
  if (check) check.onclick = function () {
    if (round.checked) return;
    if (spec.kind !== 'mcq' && spell) round.picked = spell.value;
    if (spec.kind === 'mcq' && round.picked == null) return;
    round.checked = true;
    if (spec.kind === 'mcq') {
      round.ok = Number(round.picked) === Number(spec.answerIndex);
    } else {
      const v = reviewGenericNormalize(round.picked);
      round.ok = !!v && (spec.accept || []).some(function (a) { return reviewGenericNormalize(a) === v; });
    }
    reviewGradeStored(stored, round.ok);
    const box = document.getElementById('review-question-mount');
    if (box) paintReviewQuestion(box, stored, round);
    const fb = document.querySelector('#review-question-mount #review-result');
    if (fb) fb.innerHTML = resultBarHTML(round.ok);
  };
  const next = mount.querySelector('#review-next');
  if (next) next.onclick = function () { reviewAdvanceQueue(); };
}

function reviewGradeStored(stored, ok) {
  if (!window.__mistakeReview) return;
  kbFx(ok, true);
  if (ok && typeof window.__mistakeReview.recordCorrect === 'function') {
    window.__mistakeReview.recordCorrect({ panel: stored.panel, itemId: stored.itemId });
    toast(t('correct'));
  } else if (!ok && typeof window.__mistakeReview.recordMistake === 'function') {
    window.__mistakeReview.recordMistake({
      panel: stored.panel,
      itemId: stored.itemId,
      prompt: stored.prompt,
      answer: stored.answer
    });
    toast(t('incorrect'));
  }
  renderNav();
}

function reviewAdvanceQueue() {
  if (!reviewQuiz) { renderReview(); return; }
  reviewQuiz.index += 1;
  const fresh = (window.__mistakeReview && window.__mistakeReview.listDue) ? (window.__mistakeReview.listDue() || []) : [];
  if (reviewQuiz.index >= reviewQuiz.queue.length) {
    reviewQuiz = fresh.length ? { active: true, queue: fresh.slice(), index: 0, round: { picked: null, checked: false, ok: false } } : null;
  } else {
    reviewQuiz.round = { picked: null, checked: false, ok: false };
  }
  renderReview();
}

/********************
 * Mistakes
 ********************/
let mistakeFilter = { stage:'all', part:'all', sort:'count' };

function renderMistakes() {
  const el = document.getElementById('mistakes-mount') || document.getElementById('panel-mistakes');
  ensureHanjaPracticeForMistakes().then(function () {
    if (currentPanel === 'review-hub' && reviewHubTab === 'today') paintMistakesPanel(el);
  });
  paintMistakesPanel(el);
}
function paintMistakesPanel(el) {
  if (!el) return;
  let entries = Object.keys(state.mistakes).map(id => ({ id, ...state.mistakes[id] }));
  entries = entries.filter(e => {
    if (mistakeFilter.stage !== 'all' && !(e.stages && e.stages[mistakeFilter.stage])) return false;
    if (mistakeFilter.part !== 'all' && !(e.parts && e.parts[mistakeFilter.part])) return false;
    return true;
  });
  entries.sort((a,b) => {
    const ia = getItem(a.id), ib = getItem(b.id);
    if (mistakeFilter.sort === 'topik') {
      return (Number(ia&&ia.difficulty)||0) - (Number(ib&&ib.difficulty)||0) || (b.count||0)-(a.count||0);
    }
    if (mistakeFilter.sort === 'type') {
      const ra = (ia&&ia.register)||'', rb = (ib&&ib.register)||'';
      return ra.localeCompare(rb) || (b.count||0)-(a.count||0);
    }
    return (b.count||0) - (a.count||0);
  });

  el.innerHTML =
    '<div class="card"><h2>'+esc(t('mistakesTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('mistakesHint'))+'</p>'
    +'<div class="filters">'
    +'<select id="m-stage"><option value="all">'+esc(t('all'))+' · '+esc(t('filterStage'))+'</option>'
    +STAGES.map(s=>'<option value="'+s+'"'+(mistakeFilter.stage===s?' selected':'')+'>'+esc(stageLabel(s))+'</option>').join('')
    +'</select>'
    +'<select id="m-part"><option value="all">'+esc(t('all'))+' · '+esc(t('filterPart'))+'</option>'
    +PARTS.map(p=>'<option value="'+p+'"'+(mistakeFilter.part===p?' selected':'')+'>'+esc(t('part_'+p))+'</option>').join('')
    +'</select>'
    +'<select id="m-sort" aria-label="'+esc(t('sortBy'))+'">'
    +'<option value="count"'+(mistakeFilter.sort==='count'?' selected':'')+'>'+esc(t('sortBy'))+': '+esc(t('sortCount'))+'</option>'
    +'<option value="type"'+(mistakeFilter.sort==='type'?' selected':'')+'>'+esc(t('sortBy'))+': '+esc(t('sortType'))+'</option>'
    +'<option value="topik"'+(mistakeFilter.sort==='topik'?' selected':'')+'>'+esc(t('sortBy'))+': '+esc(t('sortTopik'))+'</option>'
    +'</select>'
    +'</div>'
    +'<div class="row">'
    +'<button type="button" class="btn" id="m-review"'+(entries.length?'':' disabled')+'>'+esc(t('reviewMissed'))+'</button>'
    +'<button type="button" class="btn secondary danger" id="m-clear">'+esc(t('clearMistakes'))+'</button>'
    +'</div></div>'
    + (entries.length ? entries.map(e => {
        const it = getItem(e.id);
        if (!it) return '';
        const stageBits = STAGES.filter(s => e.stages && e.stages[s]).map(s => stageLabel(s)+'×'+e.stages[s]).join(', ');
        const partBits = PARTS.filter(p => e.parts && e.parts[p]).map(p => t('part_'+p)+'×'+e.parts[p]).join(', ');
        return '<div class="card mistake-item">'
          +'<div class="row space">'+koBigHTML(it.ko, 'font-size:1.3rem')
          +'<span class="badge">'+esc(t('count'))+': '+e.count+'</span></div>'
          + meaningHTML(it)
          +'<div style="margin-top:6px">'+badgesHTML(it)+'</div>'
          +'<div class="muted" style="margin-top:6px">'+esc(stageBits||t('none'))+'</div>'
          +'<div class="muted">'+esc(partBits||t('none'))+'</div>'
          +(e.lastAt ? '<div class="muted">'+esc(t('lastAt'))+': '+esc(e.lastAt)+'</div>' : '')
          +'<div class="muted">'+esc(t('pickWrongPart'))+'</div>'
          +'<div class="row" style="margin-top:6px">'
          + PARTS.map(p => '<button type="button" class="chip fix-part '+(e.lastPart===p?'active':'')+'" data-id="'+esc(e.id)+'" data-p="'+p+'">'+esc(t('part_'+p))+'</button>').join('')
          +'</div></div>';
      }).join('')
      : '<div class="card empty">'+esc(t('emptyMistakes'))+'</div>');

  document.getElementById('m-stage').onchange = e => { mistakeFilter.stage = e.target.value; renderMistakes(); };
  document.getElementById('m-part').onchange = e => { mistakeFilter.part = e.target.value; renderMistakes(); };
  document.getElementById('m-sort').onchange = e => { mistakeFilter.sort = e.target.value; renderMistakes(); };
  document.getElementById('m-review').onclick = () => {
    const ids = Object.keys(state.mistakes).filter(function (id) { return (state.mistakes[id].count || 0) > 0; });
    const plan = splitReviewIds(ids);
    if (planHasWork(plan)) { startDueReview(plan); return; }
    showPanel('practice');
    startQuiz(true);
  };
  document.getElementById('m-clear').onclick = () => {
    if (confirm(t('confirmClear'))) { state.mistakes = {}; saveState(); renderMistakes(); }
  };
  el.querySelectorAll('.fix-part').forEach(b => {
    b.onclick = () => { setMistakePart(b.dataset.id, b.dataset.p); renderMistakes(); toast(t('saved'), 0, 'tap'); };
  });
}

/********************
 * 今日学习 + 10 题水平自测（只读写本机）
 ********************/
let todayExpanded = null; // null = auto (collapsed while answering)
let placementState = null;
function todayApi() { return window.__todayLearning || null; }
function readJsonKey(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
}
function todayGoalInfo() {
  const dg = window.__koreanSiteDailyGoal && window.__koreanSiteDailyGoal.getStore ? window.__koreanSiteDailyGoal.getStore() : readJsonKey('koreanSite_daily_goal_v1');
  const goal = (dg && dg.goal) || { kind: 'questions', target: 10 };
  const days = (dg && dg.days) || {};
  const today = todayStr();
  const row = days[today] || {};
  const current = goal.kind === 'minutes' ? (row.minutes || 0) : (row.questions || 0);
  const target = Number(goal.target) || 10;
  let streak = 0;
  const d = new Date();
  if (!(days[today] && days[today].completed)) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++) {
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (!(days[key] && days[key].completed)) break;
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return { goal: { current: current, target: target, ratio: target ? Math.min(1, current / target) : 0, kind: goal.kind }, streak: streak };
}
function buildTodayPlanNow() {
  const api = todayApi();
  if (!api) return null;
  const placement = api.loadPlacement(localStorage);
  const review = window.__mistakeReview;
  const seen = Object.keys((state.practice && state.practice.seen) || {});
  if (review && typeof review.masteryMap === 'function') { try { seen.push.apply(seen, Object.keys(review.masteryMap())); } catch (e) { /* ignore */ } }
  const gpack = window.__grammarPanelClient && window.__grammarPanelClient.getPack ? window.__grammarPanelClient.getPack() : null;
  if (!gpack && window.__grammarPanelClient && window.__grammarPanelClient.loadPack && !buildTodayPlanNow._loading) {
    buildTodayPlanNow._loading = true;
    try { Promise.resolve(window.__grammarPanelClient.loadPack(siteAsset)).then(function () { renderTodayLearning(); }).catch(function () {}); } catch (e) { /* ignore */ }
  }
  const info = todayGoalInfo();
  return api.buildTodayPlan({
    dueCount: reviewDueCount() + todayDueCount(),
    level: placement ? placement.level : null,
    vocabItems: gradedVocab && Array.isArray(gradedVocab.items) ? gradedVocab.items : [],
    seenIds: seen,
    grammarPoints: gpack && Array.isArray(gpack.points) ? gpack.points : [],
    grammarProgress: readJsonKey('koreanSite_grammar_ex_v01') || {},
    readingItems: readingItems(),
    marks: api.loadTodayMarks(localStorage, todayStr()),
    goal: info.goal,
    streak: info.streak,
  });
}
function placeTodayCard(box, below) {
  const panel = document.getElementById('panel-practice');
  if (!panel || box.parentNode !== panel) return;
  const body = document.getElementById('practice-body');
  if (below && body) {
    if (box.previousElementSibling !== body) body.insertAdjacentElement('afterend', box);
  } else if (panel.firstElementChild !== box && !(panel.firstElementChild && panel.firstElementChild.id === 'resume-bar' && box.previousElementSibling === panel.firstElementChild)) {
    const resume = document.getElementById('resume-bar');
    if (resume && resume.parentNode === panel) resume.insertAdjacentElement('afterend', box);
    else panel.insertAdjacentElement('afterbegin', box);
  }
  box.classList.toggle('today-below', !!below);
}
function todayStepLabel(step) {
  if (step.id === 'review') return t('todayStepReview');
  if (step.id === 'words') return t('todayStepWords');
  if (step.id === 'grammar') return t('todayStepGrammar');
  if (step.id === 'reading') return t('todayStepReading');
  return t('todayStepHangul');
}
function todayStepDetail(step) {
  if (step.id === 'review') return step.count ? tf('todayStepReviewN', { n: step.count }) : t('todayStepReviewNone');
  if (step.id === 'words') return (step.words || []).slice(0, 3).join(' · ');
  if (step.id === 'grammar') return step.title || '';
  if (step.id === 'reading') return step.title || '';
  return t('hangulTabRules');
}
function renderTodayLearning() {
  const box = document.getElementById('today-learning');
  if (!box) return;
  const plan = buildTodayPlanNow();
  if (!plan) { box.hidden = true; return; }
  box.hidden = false;
  const answering = isPracticeActiveForDailyGoal();
  const open = todayExpanded == null ? !answering : todayExpanded;
  placeTodayCard(box, answering && !open);
  box.classList.toggle('collapsed', !open);
  const pct = Math.round(plan.stepRatio * 100);
  const head = '<div class="today-head">'
    + '<strong class="today-title">📅 '+esc(t('todayTitle'))+'</strong>'
    + '<span class="today-meta muted">'+esc(tf('todayStepsProgress', { d: plan.doneCount, t: plan.steps.length, p: pct }))+' · 🔥 '+esc(tf('todayStreak', { n: plan.streak }))+'</span>'
    + '<button type="button" class="btn ghost today-toggle" id="today-toggle" aria-expanded="'+(open?'true':'false')+'">'+esc(t(open ? 'todayCollapse' : 'todayExpand'))+'</button>'
    + '</div>'
    + '<div class="today-bar" id="today-steps-progress" role="progressbar" aria-label="'+esc(tf('todayStepsProgress', { d: plan.doneCount, t: plan.steps.length, p: pct }))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><span style="width:'+pct+'%"></span></div>';
  if (!open) { box.innerHTML = head + retentionSectionHTML(); bindTodayLearning(box, plan); bindRetentionSection(box); return; }
  const levelLine = '<p class="today-level muted">'+esc(t('todayLevel'))+uiColon()+'<strong>'+esc(plan.tested ? plan.levelLabelZh : t('todayUntested'))+'</strong> '
    + '<button type="button" class="btn ghost" id="today-placement">'+esc(t(plan.tested ? 'todayRetest' : 'todayPlacement'))+'</button></p>';
  const steps = '<ol class="today-steps">' + plan.steps.map(function (s, i) {
    return '<li class="today-step'+(s.done?' done':'')+'" data-step="'+esc(s.id)+'">'
      + '<span class="today-step-no">'+(s.done ? '✓' : String(i + 1))+'</span>'
      + '<span class="today-step-text"><strong>'+esc(todayStepLabel(s))+'</strong><span class="muted">'+esc(todayStepDetail(s))+'</span></span>'
      + '<button type="button" class="btn'+(s.done?' secondary':'')+' today-go" data-today-go="'+esc(s.id)+'"'+(s.id==='review' && !s.count ? ' disabled' : '')+'>'+esc(t('todayStart'))+'</button>'
      + '</li>';
  }).join('') + '</ol>';
  const goalPct = Math.round(plan.goal.ratio * 100);
  const goal = '<p class="today-goal muted">'+esc(t('todayGoal'))+uiColon()+plan.goal.current+' / '+plan.goal.target+' ('+goalPct+'%)</p>';
  box.innerHTML = head + retentionSectionHTML() + levelLine + steps + goal;
  bindTodayLearning(box, plan);
  bindRetentionSection(box);
}
function bindTodayLearning(box, plan) {
  const tog = box.querySelector('#today-toggle');
  if (tog) tog.onclick = function () {
    const answering = isPracticeActiveForDailyGoal();
    const open = todayExpanded == null ? !answering : todayExpanded;
    todayExpanded = !open;
    renderTodayLearning();
  };
  const pl = box.querySelector('#today-placement');
  if (pl) pl.onclick = openPlacement;
  box.querySelectorAll('[data-today-go]').forEach(function (btn) {
    btn.onclick = function () {
      const step = plan.steps.find(function (s) { return s.id === btn.getAttribute('data-today-go'); });
      if (step) runTodayStep(step);
    };
  });
}
function runTodayStep(step) {
  const api = todayApi();
  const planBefore = buildTodayPlanNow();
  if (api) api.markTodayStep(localStorage, todayStr(), step.id);
  const planAfter = buildTodayPlanNow();
  if (planBefore && planAfter && planAfter.doneCount > planBefore.doneCount) {
    kbCheckin(planAfter.doneCount >= planAfter.steps.length ? 'allDone' : 'step', { d: planAfter.doneCount, t: planAfter.steps.length });
  }
  todayExpanded = null;
  if (step.id === 'review') { showPanel(reviewDueCount() ? 'review' : 'daily'); return; }
  if (step.id === 'words') {
    if (practiceMode === 'reading' || practiceMode === 'quiz' || isHanjaMode(practiceMode)) practiceMode = 'choice';
    if (currentPanel !== 'practice') showPanel('practice');
    onPickGrade(step.grade || 'beginner');
    return;
  }
  if (step.id === 'grammar') {
    if (window.__grammarPanelClient && window.__grammarPanelClient.openPoint) {
      try { window.__grammarPanelClient.openPoint(step.pointId); } catch (e) { /* ignore */ }
    }
    showPanel('grammar');
    let tries = 0;
    (function scrollToPoint() {
      const det = document.querySelector('#panel-grammar details[data-point-id="'+String(step.pointId).replace(/"/g, '')+'"]');
      if (det) { det.open = true; det.scrollIntoView({ block: 'start' }); return; }
      if (++tries < 60 && currentPanel === 'grammar') setTimeout(scrollToPoint, 50);
    })();
    return;
  }
  if (step.id === 'reading') { if (currentPanel !== 'practice') showPanel('practice'); onPickGrade('reading'); return; }
  openHangulRules();
}
function openHangulRules() {
  if (hangulBasicsPanel && typeof hangulBasicsPanel.setTab === 'function') {
    hangulBasicsPanel.setTab('rules');
    showPanel('hangul-basics');
    return;
  }
  pendingHangulTab = 'rules';
  // Panel still booting: it picks up pendingHangulTab when ready; don't start a second boot.
  if (currentPanel !== 'hangul-basics') showPanel('hangul-basics');
}
function openPlacement() {
  const api = todayApi();
  if (!api) return;
  closePlacement();
  placementState = { answers: new Array(api.PLACEMENT_QUESTIONS.length).fill(null), result: null };
  const wrap = document.createElement('div');
  wrap.className = 'today-modal';
  wrap.id = 'placement-modal';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-labelledby', 'placement-title');
  document.body.appendChild(wrap);
  wrap.addEventListener('click', function (ev) { if (ev.target === wrap) closePlacement(); });
  wrap.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' || ev.key === 'Esc') { ev.preventDefault(); closePlacement(); }
  });
  paintPlacement();
}
function closePlacement() {
  const old = document.getElementById('placement-modal');
  if (old) old.remove();
}
function paintPlacement() {
  const api = todayApi();
  const wrap = document.getElementById('placement-modal');
  if (!api || !wrap || !placementState) return;
  const qs = api.PLACEMENT_QUESTIONS;
  let h = '<div class="card today-modal-card"><div class="row space"><h2 id="placement-title">'+esc(t('placementTitle'))+'</h2>'
    + '<button type="button" class="btn site-exit-dialog-btn" id="placement-close" data-exit="1">'+esc(t('placementClose'))+'</button></div>';
  if (placementState.result) {
    const r = placementState.result;
    h += '<p class="placement-score"><strong>'+esc(tf('placementResult', { c: r.correct, t: r.total }))+'</strong></p>'
      + '<p>'+esc(t('todayLevel'))+uiColon()+'<strong id="placement-level" data-level="'+esc(r.level)+'">'+esc(r.labelZh)+'</strong></p>'
      + '<button type="button" class="btn" id="placement-go">'+esc(t('placementGo'))+'</button></div>';
    wrap.innerHTML = h;
  } else {
    h += '<p class="muted">'+esc(t('placementHint'))+'</p><ol class="placement-list">'
      + qs.map(function (q, qi) {
        return '<li class="placement-q" data-q="'+qi+'"><p>'+esc(q.promptZh)+'</p><div class="chip-row">'
          + q.options.map(function (o, oi) {
            const on = placementState.answers[qi] === oi;
            return '<button type="button" class="chip'+(on?' active':'')+'" data-pq="'+qi+'" data-po="'+oi+'" aria-pressed="'+(on?'true':'false')+'">'+esc(o)+'</button>';
          }).join('') + '</div></li>';
      }).join('') + '</ol><p class="muted" id="placement-msg" aria-live="polite"></p>'
      + '<button type="button" class="btn" id="placement-submit">'+esc(t('placementSubmit'))+'</button></div>';
    wrap.innerHTML = h;
  }
  const close = wrap.querySelector('#placement-close');
  if (close) close.onclick = closePlacement;
  wrap.querySelectorAll('[data-pq]').forEach(function (btn) {
    btn.onclick = function () {
      const qi = Number(btn.getAttribute('data-pq'));
      placementState.answers[qi] = Number(btn.getAttribute('data-po'));
      wrap.querySelectorAll('[data-pq="'+qi+'"]').forEach(function (b) {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    };
  });
  const submit = wrap.querySelector('#placement-submit');
  if (submit) submit.onclick = function () {
    if (placementState.answers.some(function (x) { return x == null; })) {
      const msg = wrap.querySelector('#placement-msg');
      if (msg) msg.textContent = t('placementNeedAll');
      return;
    }
    placementState.result = api.scorePlacement(placementState.answers);
    api.savePlacement(localStorage, placementState.result);
    paintPlacement();
    kbCheckin('done');
    kbFx(true, false, function () { return document.querySelector('#placement-modal .placement-score'); });
    renderTodayLearning();
  };
  const go = wrap.querySelector('#placement-go');
  if (go) go.onclick = function () {
    const level = placementState.result.level;
    closePlacement();
    if (level === 'hangul') { openHangulRules(); return; }
    if (practiceMode === 'reading' || practiceMode === 'quiz' || isHanjaMode(practiceMode)) practiceMode = 'choice';
    if (currentPanel !== 'practice') showPanel('practice');
    onPickGrade(api.gradeForLevel(level));
  };
}
window.addEventListener('today-learning-ready', function () { renderTodayLearning(); });
window.addEventListener('koreansite-practice-answer', function () { setTimeout(renderTodayLearning, 0); });

/********************
 * Settings / export
 ********************/
function renderSettings() { return callLazyPanel('renderSettings', this, arguments); }

function exportProgress() {
  const payload = {
    app: 'korean-site',
    version: 1,
    exportedAt: new Date().toISOString(),
    state: state,
    extras: collectProgressExtras(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'korean-site-progress-'+todayStr()+'.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(t('saved'), 0, 'tap');
}

function importProgressFile() { return callLazyPanel('importProgressFile', this, arguments); }

/** Other on-device stores that belong to learning progress (review queue, check-ins, placement, grammar drills). */
const PROGRESS_EXTRA_KEYS = {
  review: 'korean_site_review_v1',
  dailyGoal: 'koreanSite_daily_goal_v1',
  placement: 'koreanSite_placement_v1',
  grammarEx: 'koreanSite_grammar_ex_v01',
};
function collectProgressExtras() {
  const out = {};
  Object.keys(PROGRESS_EXTRA_KEYS).forEach(function (name) {
    try {
      const raw = localStorage.getItem(PROGRESS_EXTRA_KEYS[name]);
      if (raw) out[name] = JSON.parse(raw);
    } catch (e) { /* skip unreadable */ }
  });
  return out;
}
function writeProgressExtra(name, value) {
  if (value == null) return;
  try { localStorage.setItem(PROGRESS_EXTRA_KEYS[name], JSON.stringify(value)); } catch (e) { /* quota */ }
}


/********************
 * Hangul → Revised Romanization (basic + liaison)
 ********************/
const RR_CHO = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
const RR_JUNG = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
// jong index 0 = none
const RR_JONG = ['','k','k','k','n','n','n','t','l','k','m','l','l','l','l','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
// when jong moves before a vowel (liaison), use onset forms for double/cluster where needed
const RR_JONG_ONSET = ['','g','kk','ks','n','nj','nh','d','r','lg','lm','lb','ls','lt','lp','lh','m','b','bs','s','ss','ng','j','ch','k','t','p','h'];

function decomposeHangul(ch) {
  const code = ch.charCodeAt(0);
  if (code < 0xAC00 || code > 0xD7A3) return null;
  const S = code - 0xAC00;
  return { cho: Math.floor(S / 588), jung: Math.floor((S % 588) / 28), jong: S % 28 };
}

function romanizeHangul(text) {
  const chars = Array.from(String(text || ''));
  const syl = chars.map(c => {
    const d = decomposeHangul(c);
    return d ? { type:'h', ch:c, ...d } : { type:'o', ch:c };
  });
  // liaison: move jong to next cho when next cho is silent ㅇ (11)
  for (let i = 0; i < syl.length - 1; i++) {
    const a = syl[i], b = syl[i+1];
    if (a.type === 'h' && b.type === 'h' && a.jong > 0 && b.cho === 11) {
      b._onsetFromJong = a.jong;
      a.jong = 0;
    }
  }
  let out = '';
  for (const s of syl) {
    if (s.type !== 'h') { out += s.ch; continue; }
    let onset = '';
    if (s._onsetFromJong != null) onset = RR_JONG_ONSET[s._onsetFromJong] || '';
    else onset = RR_CHO[s.cho] || '';
    const vowel = RR_JUNG[s.jung] || '';
    const coda = RR_JONG[s.jong] || '';
    out += onset + vowel + coda;
  }
  return out;
}

/********************
 * Translation stub (NO fabricated translations; server later)
 ********************/
/**
 * @param {string} text
 * @param {string} from  'ko'|'zh'|'en'
 * @param {string} to    'ko'|'zh'|'en'
 * @param {boolean} honorific
 * @returns {Promise<{text:string, pending:boolean, honorific:boolean}>}
 */
async function translate(text, from, to, honorific) {
  // No API keys or prompts in the client. Do not invent translations.
  if (!TRANSLATE_ENDPOINT) {
    return {
      text: t('trTransPending'),
      pending: true,
      honorific: !!honorific,
    };
  }
  try {
    const res = await fetch(TRANSLATE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text, from, to, honorific: !!honorific,
        profile: state.translateSetup || null,
      }),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    return {
      text: (data && (data.text || data.translation)) || t('trTransPending'),
      pending: !(data && (data.text || data.translation)),
      honorific: !!honorific,
      roma: data && data.roma ? data.roma : undefined,
    };
  } catch (e) {
    console.warn('translate failed', e);
    return {
      text: t('trTransPending'),
      pending: true,
      honorific: !!honorific,
    };
  }
}

/********************
 * Translate / Conversation panel
 ********************/
let trShowFavorites = false;
let trActiveMic = null; // { side, recog }

function trUid() {
  return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function speakText(text, lang) {
  if (!(state.translateSetup && state.translateSetup.voiceOn)) {
    toast(t('trVoiceOff'));
    return;
  }
  if (lang === 'ko') { speakKo(text); return; }
  if (!window.speechSynthesis) {
    toast(t('noKoVoice'));
    return;
  }
  const map = { ko:'ko-KR', zh:'zh-CN', en:'en-US' };
  stopKoAudio();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text || ''));
  u.lang = map[lang] || 'ko-KR';
  u.rate = 0.85;
  u.pitch = 1;
  const voices = speechSynthesis.getVoices() || [];
  const pref = voices.find(v => (v.lang || '').toLowerCase().startsWith((map[lang]||'').toLowerCase().slice(0,2)));
  if (pref) u.voice = pref;
  speechSynthesis.speak(u);
}

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function stopTrMic() {
  if (trActiveMic && trActiveMic.recog) {
    try { trActiveMic.recog.stop(); } catch (e) {}
  }
  trActiveMic = null;
}

function startTrMic(sideKey) {
  const SR = getSpeechRecognition();
  if (!SR) { toast(t('trMicUnsupported')); return; }
  if (!(state.translateSetup && state.translateSetup.voiceOn)) { toast(t('trVoiceOff')); return; }
  stopTrMic();
  const side = state.translateSides[sideKey];
  const recog = new SR();
  const langMap = { ko:'ko-KR', zh:'zh-CN', en:'en-US' };
  recog.lang = langMap[side.lang] || 'ko-KR';
  recog.interimResults = false;
  recog.maxAlternatives = 1;
  trActiveMic = { side: sideKey, recog };
  toast(t('trListening'));
  const btn = document.getElementById('tr-mic-'+sideKey);
  if (btn) btn.classList.add('recording');
  recog.onresult = (ev) => {
    const said = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
    const ta = document.getElementById('tr-input-'+sideKey);
    if (ta && said) {
      ta.value = (ta.value ? ta.value + ' ' : '') + said.trim();
    }
  };
  recog.onerror = () => {
    toast(t('trMicOff'));
    stopTrMic();
    if (btn) btn.classList.remove('recording');
  };
  recog.onend = () => {
    if (btn) btn.classList.remove('recording');
    trActiveMic = null;
  };
  try { recog.start(); } catch (e) { toast(t('trMicOff')); stopTrMic(); }
}

async function addUtterance(sideKey, text) {
  text = String(text || '').trim();
  if (!text) return;
  const side = state.translateSides[sideKey];
  const honorific = true;
  const from = side.lang;
  const to = side.other;
  const result = await translate(text, from, to, honorific);
  const card = {
    id: trUid(),
    original: text, // NEVER cleared
    translation: result.text,
    pending: !!result.pending,
    from, to,
    honorific,
    roma: (from === 'ko' || /[\uAC00-\uD7A3]/.test(text)) ? romanizeHangul(text) : '',
    at: new Date().toISOString(),
  };
  side.utterances.push(card);
  saveState();
  renderTranslate();
}

function toggleHonorific(sideKey, uid) {
  const side = state.translateSides[sideKey];
  const u = (side.utterances || []).find(x => x.id === uid);
  if (!u) return;
  u.honorific = !u.honorific;
  // Re-call stub so future server can retranslate; keep original forever
  translate(u.original, u.from, u.to, u.honorific).then(r => {
    u.translation = r.text;
    u.pending = !!r.pending;
    saveState();
    renderTranslate();
  });
}

function copyText(text) {
  const s = String(text || '');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(s).then(() => toast(t('trCopied'), 0, 'tap')).catch(() => fallbackCopy(s));
  } else fallbackCopy(s);
}
function fallbackCopy(s) {
  const ta = document.createElement('textarea');
  ta.value = s; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast(t('trCopied'), 0, 'tap'); } catch (e) {}
  document.body.removeChild(ta);
}

function isFav(uid) {
  return (state.translateFavorites || []).some(f => f.id === uid || f.sourceId === uid);
}

function toggleFavorite(sideKey, uid) {
  const side = state.translateSides[sideKey];
  const u = (side.utterances || []).find(x => x.id === uid);
  if (!u) return;
  const idx = (state.translateFavorites || []).findIndex(f => f.sourceId === uid || f.id === uid);
  if (idx >= 0) {
    state.translateFavorites.splice(idx, 1);
  } else {
    state.translateFavorites.push({
      id: trUid(),
      sourceId: u.id,
      original: u.original,
      translation: u.translation,
      roma: u.roma,
      from: u.from,
      to: u.to,
      honorific: u.honorific,
      at: new Date().toISOString(),
    });
    toast(t('trFavSaved'), 0, 'tap');
  }
  saveState();
  renderTranslate();
}

function removeFavorite(fid) {
  state.translateFavorites = (state.translateFavorites || []).filter(f => f.id !== fid);
  saveState();
  if (currentPanel === 'favorites') renderFavorites();
  else renderTranslate();
}

function renderTranslateSetup(el) {
  const setup = state.translateSetup || defaultState().translateSetup;
  const levels = ['beginner',1,2,3,4,5,6];
  el.innerHTML =
    '<div class="card tr-setup"><h2>'+esc(t('trSetupTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('trSetupHint'))+'</p>'
    +'<div class="field"><label>'+esc(t('trNative'))+'</label>'
    +'<div class="choice-grid" id="tr-native">'
    +['zh','en','ko'].map(l =>
      '<button type="button" class="chip '+(setup.nativeLang===l?'active':'')+'" data-v="'+l+'">'+esc(t('lang_'+l))+'</button>'
    ).join('')
    +'</div></div>'
    +'<div class="field"><label>'+esc(t('trGoal'))+'</label>'
    +'<input type="text" id="tr-goal" value="'+esc(setup.goal||'')+'" placeholder="'+esc(t('trGoalPh'))+'"></div>'
    +'<div class="field"><label>'+esc(t('trLevel'))+'</label>'
    +'<select id="tr-level">'
    + levels.map(lv => {
        const label = lv === 'beginner' ? t('trLevelBeginner') : ('TOPIK '+lv);
        return '<option value="'+lv+'"'+(String(setup.level)===String(lv)?' selected':'')+'>'+esc(label)+'</option>';
      }).join('')
    +'</select></div>'
    +'<div class="field"><label>'+esc(t('trVoice'))+'</label>'
    +'<div class="seg" id="tr-voice">'
    +'<button type="button" data-v="1" class="'+(setup.voiceOn?'active':'')+'">'+esc(t('trVoiceOn'))+'</button>'
    +'<button type="button" data-v="0" class="'+(!setup.voiceOn?'active':'')+'">'+esc(t('trVoiceOff'))+'</button>'
    +'</div></div>'
    +'<button type="button" class="btn block" id="tr-save-setup">'+esc(t('trSaveSetup'))+'</button>'
    +'</div>';

  el.querySelectorAll('#tr-native .chip').forEach(btn => {
    btn.onclick = () => {
      el.querySelectorAll('#tr-native .chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });
  el.querySelectorAll('#tr-voice button').forEach(btn => {
    btn.onclick = () => {
      el.querySelectorAll('#tr-voice button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });
  document.getElementById('tr-save-setup').onclick = () => {
    const nativeBtn = el.querySelector('#tr-native .chip.active');
    const voiceBtn = el.querySelector('#tr-voice button.active');
    state.translateSetup = {
      done: true,
      nativeLang: (nativeBtn && nativeBtn.dataset.v) || 'zh',
      goal: (document.getElementById('tr-goal').value || '').trim(),
      level: document.getElementById('tr-level').value,
      voiceOn: voiceBtn ? voiceBtn.dataset.v === '1' : true,
    };
    // Align side B default with native language
    if (state.translateSides && state.translateSides.b) {
      state.translateSides.b.lang = state.translateSetup.nativeLang;
      state.translateSides.b.other = 'ko';
      state.translateSides.a.lang = 'ko';
      state.translateSides.a.other = state.translateSetup.nativeLang;
    }
    saveState();
    toast(t('saved'), 0, 'tap');
    renderTranslate();
  };
}

function trCardHTML(sideKey, u) {
  const fav = isFav(u.id);
  const showRoma = !!u.roma;
  return '<div class="tr-card" data-uid="'+esc(u.id)+'">'
    +'<div class="tr-card-grid">'
    +'<div><div class="muted" style="font-size:.72rem;margin-bottom:2px">'+esc(t('trOriginal'))
    +' · '+esc(t('lang_'+u.from))+'</div>'
    +'<div class="tr-orig">'+esc(u.original)+'</div>'
    +(showRoma ? '<div class="tr-roma">'+esc(t('trRoma'))+': '+esc(u.roma)+'</div>' : '')
    +'</div>'
    +'<div><div class="muted" style="font-size:.72rem;margin-bottom:2px">'+esc(t('trTranslation'))
    +' · '+esc(t('lang_'+u.to))+'</div>'
    +'<div class="tr-trans">'+esc(u.translation || t('trTransPending'))+'</div>'
    +'</div></div>'
    +'<div class="tr-actions" style="margin-top:8px">'
    +'<button type="button" class="chip soft tr-hon '+(u.honorific?'active':'')+'" data-side="'+sideKey+'" data-uid="'+esc(u.id)+'">'
    +esc(t('trHonorific'))+': '+esc(u.honorific?t('trHonorificOn'):t('trHonorificOff'))+'</button>'
    +'<button type="button" class="chip tr-speak" data-text="'+esc(u.original)+'" data-lang="'+esc(u.from)+'">🔊 '+esc(t('trSpeak'))+'</button>'
    +'<button type="button" class="chip tr-copy" data-text="'+esc(u.original)+'">'+esc(t('trCopy'))+'</button>'
    +'<button type="button" class="chip soft tr-fav '+(fav?'active':'')+'" data-side="'+sideKey+'" data-uid="'+esc(u.id)+'">'
    +(fav?'★ ':'☆ ')+esc(fav?t('trUnfav'):t('trFav'))+'</button>'
    +'</div></div>';
}

function renderTranslateConversation(el) {
  const sides = state.translateSides;
  const SR = getSpeechRecognition();
  const setup = state.translateSetup || {};
  const langs = ['ko','zh','en'];

  function sideBlock(key, label) {
    const side = sides[key];
    const micLabel = SR ? t('trMic') : t('trMicOff');
    return '<div class="tr-side" data-side="'+key+'">'
      +'<div class="tr-side-head">'
      +'<div class="tr-side-title">'+esc(label)+'</div>'
      +'<div class="row">'
      +'<label class="muted" style="font-size:.75rem">'+esc(t('trLangFrom'))+'</label>'
      +'<select class="tr-lang-from" data-side="'+key+'">'
      + langs.map(l => '<option value="'+l+'"'+(side.lang===l?' selected':'')+'>'+esc(t('lang_'+l))+'</option>').join('')
      +'</select>'
      +'<label class="muted" style="font-size:.75rem">'+esc(t('trLangTo'))+'</label>'
      +'<select class="tr-lang-to" data-side="'+key+'">'
      + langs.map(l => '<option value="'+l+'"'+(side.other===l?' selected':'')+'>'+esc(t('lang_'+l))+'</option>').join('')
      +'</select>'
      +'</div></div>'
      +'<div class="tr-compose">'
      +'<textarea id="tr-input-'+key+'" placeholder="'+esc(t('trTypePh'))+'"></textarea>'
      +'<div class="row">'
      +'<button type="button" class="btn" id="tr-send-'+key+'">'+esc(t('trSend'))+'</button>'
      +'<button type="button" class="btn secondary tr-mic'+(SR?'':'')+'" id="tr-mic-'+key+'" '+(SR?'':'disabled')+'>🎙 '+esc(micLabel)+'</button>'
      +'<button type="button" class="btn ghost" id="tr-clear-'+key+'">'+esc(t('trClearFeed'))+'</button>'
      +'</div></div>'
      +'<div class="tr-feed" id="tr-feed-'+key+'">'
      + (side.utterances || []).slice().reverse().map(u => trCardHTML(key, u)).join('')
      +'</div></div>';
  }

  const favBlock = trShowFavorites
    ? '<div class="card tr-fav-list"><h3>'+esc(t('trFavList'))+'</h3>'
      + ((state.translateFavorites||[]).length
          ? state.translateFavorites.map(f =>
              '<div class="tr-card"><div class="tr-orig">'+esc(f.original)+'</div>'
              +(f.roma?'<div class="tr-roma">'+esc(f.roma)+'</div>':'')
              +'<div class="tr-trans">'+esc(f.translation||t('trTransPending'))+'</div>'
              +'<div class="tr-actions" style="margin-top:6px">'
              +'<button type="button" class="chip tr-speak" data-text="'+esc(f.original)+'" data-lang="'+esc(f.from)+'">🔊 '+esc(t('trSpeak'))+'</button>'
              +'<button type="button" class="chip tr-copy" data-text="'+esc(f.original)+'">'+esc(t('trCopy'))+'</button>'
              +'<button type="button" class="chip tr-unfav" data-fid="'+esc(f.id)+'">'+esc(t('delete'))+'</button>'
              +'</div></div>'
            ).join('')
          : '<p class="muted">'+esc(t('trEmptyFav'))+'</p>')
      +'</div>'
    : '';

  el.innerHTML =
    '<div class="card"><h2>'+esc(t('trTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('trHint'))+'</p>'
    +'<div class="row space">'
    +'<div class="muted" style="font-size:.8rem">'+esc(t('trNative'))+': <strong>'+esc(t('lang_'+(setup.nativeLang||'zh')))+'</strong>'
    +' · '+esc(t('trLevel'))+': <strong>'+esc(setup.level==='beginner'?t('trLevelBeginner'):('TOPIK '+setup.level))+'</strong></div>'
    +'<div class="row">'
    +'<button type="button" class="btn ghost" id="tr-edit-setup">'+esc(t('trEditSetup'))+'</button>'
    +'<button type="button" class="btn secondary" id="tr-tog-fav">'+esc(trShowFavorites?t('trHideFav'):t('trShowFav'))+'</button>'
    +'</div></div></div>'
    + favBlock
    +'<div class="tr-sides">'
    + sideBlock('a', t('trSideA'))
    + sideBlock('b', t('trSideB'))
    +'</div>';

  ['a','b'].forEach(key => {
    document.getElementById('tr-send-'+key).onclick = () => {
      const ta = document.getElementById('tr-input-'+key);
      const val = ta.value;
      ta.value = '';
      addUtterance(key, val);
    };
    document.getElementById('tr-mic-'+key).onclick = () => startTrMic(key);
    document.getElementById('tr-clear-'+key).onclick = () => {
      state.translateSides[key].utterances = [];
      saveState();
      renderTranslate();
    };
  });
  el.querySelectorAll('.tr-lang-from').forEach(sel => {
    sel.onchange = () => {
      state.translateSides[sel.dataset.side].lang = sel.value;
      saveState();
    };
  });
  el.querySelectorAll('.tr-lang-to').forEach(sel => {
    sel.onchange = () => {
      state.translateSides[sel.dataset.side].other = sel.value;
      saveState();
    };
  });
  el.querySelectorAll('.tr-hon').forEach(btn => {
    btn.onclick = () => toggleHonorific(btn.dataset.side, btn.dataset.uid);
  });
  el.querySelectorAll('.tr-copy').forEach(btn => {
    btn.onclick = () => copyText(btn.dataset.text);
  });
  el.querySelectorAll('.tr-fav').forEach(btn => {
    btn.onclick = () => toggleFavorite(btn.dataset.side, btn.dataset.uid);
  });
  el.querySelectorAll('.tr-unfav').forEach(btn => {
    btn.onclick = () => removeFavorite(btn.dataset.fid);
  });
  document.getElementById('tr-edit-setup').onclick = () => {
    state.translateSetup.done = false;
    saveState();
    renderTranslate();
  };
  document.getElementById('tr-tog-fav').onclick = () => {
    trShowFavorites = !trShowFavorites;
    renderTranslate();
  };
}

function renderTranslate() {
  const el = document.getElementById('panel-translate');
  if (!el) return;
  if (!state.translateSetup) state.translateSetup = defaultState().translateSetup;
  if (!state.translateSides) state.translateSides = defaultState().translateSides;
  if (!Array.isArray(state.translateFavorites)) state.translateFavorites = [];
  if (!state.translateSetup.done) renderTranslateSetup(el);
  else renderTranslateConversation(el);
}

/********************
 * AI Tutor chat
 ********************/
let aiSending = false;
let aiActiveMic = null;

function ensureAiChat() {
  if (!state.aiChat) state.aiChat = defaultState().aiChat;
  if (!state.aiChat.filters) state.aiChat.filters = defaultState().aiChat.filters;
  if (!Array.isArray(state.aiChat.messages)) state.aiChat.messages = [];
  if (!state.aiChat.selectedModelId) state.aiChat.selectedModelId = 'deepseek-chat';
  if (typeof state.aiChat.autoSpeak !== 'boolean') state.aiChat.autoSpeak = true;
  if (typeof state.aiChat.sttLang !== 'string') state.aiChat.sttLang = '';
  if (!(typeof state.aiChat.lastQuotaRemaining === 'number')) state.aiChat.lastQuotaRemaining = null;
}

function aiUid() {
  return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getAiModels() {
  // EXAMPLE placeholders — later: fetch from server
  return EXAMPLE_AI_MODELS.slice();
}

function filteredAiModels() {
  ensureAiChat();
  const f = state.aiChat.filters || {};
  return getAiModels().filter(m => {
    if (f.vendor && m.vendor !== f.vendor) return false;
    if (f.group && m.group !== f.group) return false;
    if (f.billing && m.billing !== f.billing) return false;
    if (f.tag && !(m.tags || []).includes(f.tag)) return false;
    if (f.endpoint && m.endpoint !== f.endpoint) return false;
    return true;
  });
}

function getSelectedAiModel() {
  ensureAiChat();
  const list = getAiModels();
  return list.find(m => m.id === state.aiChat.selectedModelId) || list[0] || null;
}

/**
 * The tutor API only trusts a real Supabase session. It reads the same
 * korean-site-auth-session key as the header, never the old demo accounts.
 */
const TUTOR_AUTH_STORAGE_KEY = SITE_AUTH_STORAGE_KEY;
function readTutorSession() {
  const session = readSiteAuthSessionNow();
  if (!session) return null;
  return {
    accessToken: session.accessToken,
    userId: session.userId,
    expiresAt: session.expiresAt,
  };
}

function aiErrorText(code) {
  const keys = {
    login_required: 'aiLoginRequired',
    membership_required: 'aiMembershipRequired',
    quota_exhausted: 'aiQuotaExhausted',
    membership_unconfigured: 'aiMembershipUnconfigured',
    ai_unconfigured: 'aiAiUnconfigured',
    daily_cap_reached: 'aiDailyCapReached',
    rate_limited: 'aiRedeemRateLimited',
    invalid_code: 'aiRedeemInvalid',
    code_not_found: 'aiRedeemNotFound',
    code_already_used: 'aiRedeemUsed',
    code_expired: 'aiRedeemExpired',
    ai_upstream_error: 'aiErr',
    invalid_request: 'aiErr',
    method_not_allowed: 'aiErr',
    network_error: 'aiErr',
  };
  return t(keys[code] || 'aiErr');
}

function aiProfile() {
  const setup = state.translateSetup || {};
  return {
    nativeLang: setup.nativeLang || state.uiLang || 'zh',
    goal: setup.goal || '',
    level: setup.level || '',
  };
}

/**
 * Single network entry for AI chat.
 * No keys, model id, or system prompt are chosen by the client.
 * @param {Array<{role:string,content:string}>} messages
 * @returns {Promise<{ok:boolean, content?:string, code?:string, error?:string, quotaRemaining?:number}>}
 */
async function callAI(messages) {
  if (!AI_ENDPOINT) {
    return { ok: false, code: 'ai_unconfigured', error: t('aiNotConnected') };
  }
  const session = readTutorSession();
  if (!session) {
    return { ok: false, code: 'login_required', error: t('aiLoginRequired') };
  }

  const history = (Array.isArray(messages) ? messages : [])
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }))
    .slice(-20);
  if (!history.some(m => m.role === 'user')) {
    return { ok: false, code: 'invalid_request', error: t('aiErr') };
  }

  try {
    siteProgressStart();
    let res;
    res = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + session.accessToken,
      },
      body: JSON.stringify({
        messages: history,
        locale: state.uiLang || 'zh',
        profile: aiProfile(),
      }),
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const fallback = res.status === 401 ? 'login_required'
        : res.status === 403 ? 'membership_required'
          : res.status === 503 ? 'ai_unconfigured'
            : 'ai_upstream_error';
      const code = data && typeof data.code === 'string' ? data.code : fallback;
      return { ok: false, code, status: res.status, error: aiErrorText(code) };
    }
    const content = data && (data.reply || data.content);
    if (!content || !String(content).trim()) {
      return { ok: false, code: 'ai_upstream_error', status: res.status, error: t('aiErr') };
    }
    const quotaRemaining = data && typeof data.quotaRemaining === 'number' ? data.quotaRemaining : null;
    return { ok: true, content: String(content).trim(), quotaRemaining };
  } catch (e) {
    return { ok: false, code: 'network_error', error: t('aiErr') };
  } finally {
    siteProgressDone();
  }
}

const REDEEM_CODE_RE = /^DH-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

function normalizeRedeemCode(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
}

async function fetchMembershipStatus() {
  const session = readTutorSession();
  if (!session) return { ok: false, code: 'login_required' };
  if (!MEMBERSHIP_ENDPOINT) return { ok: false, code: 'membership_unconfigured' };
  try {
    const res = await fetch(MEMBERSHIP_ENDPOINT, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + session.accessToken,
      },
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || !data || typeof data !== 'object') {
      const code = data && typeof data.code === 'string'
        ? data.code
        : (res.status === 401 ? 'login_required' : 'membership_unconfigured');
      return { ok: false, code, status: res.status };
    }
    const isMember = data.isMember === true;
    const quotaRemaining = typeof data.quotaRemaining === 'number' && Number.isFinite(data.quotaRemaining)
      ? Math.max(0, Math.floor(data.quotaRemaining))
      : 0;
    ensureAiChat();
    state.aiChat.lastQuotaRemaining = quotaRemaining;
    return { ok: true, isMember, quotaRemaining };
  } catch (e) {
    return { ok: false, code: 'network_error' };
  }
}

async function redeemMembershipCode(rawCode) {
  const session = readTutorSession();
  if (!session) {
    return { ok: false, code: 'login_required', error: t('aiRedeemLoginFirst') };
  }
  const code = normalizeRedeemCode(rawCode);
  if (!REDEEM_CODE_RE.test(code)) {
    return { ok: false, code: 'invalid_code', error: t('aiRedeemInvalid') };
  }
  if (!REDEEM_ENDPOINT) {
    return { ok: false, code: 'membership_unconfigured', error: t('aiMembershipUnconfigured') };
  }
  siteProgressStart();
  try {
    const res = await fetch(REDEEM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + session.accessToken,
      },
      body: JSON.stringify({ code }),
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || !data || data.ok !== true) {
      const fallback = res.status === 401 ? 'login_required'
        : res.status === 404 ? 'code_not_found'
          : res.status === 409 ? 'code_already_used'
            : res.status === 410 ? 'code_expired'
              : res.status === 429 ? 'rate_limited'
                : res.status === 503 ? 'membership_unconfigured'
                  : 'invalid_code';
      const errCode = data && typeof data.code === 'string' ? data.code : fallback;
      const errMsg = errCode === 'login_required' ? t('aiRedeemLoginFirst') : aiErrorText(errCode);
      return { ok: false, code: errCode, status: res.status, error: errMsg };
    }
    const quotaAdded = typeof data.quotaAdded === 'number' ? data.quotaAdded : 0;
    const quotaRemaining = typeof data.quotaRemaining === 'number' ? data.quotaRemaining : 0;
    ensureAiChat();
    state.aiChat.lastQuotaRemaining = quotaRemaining;
    saveState();
    return {
      ok: true,
      planId: String(data.planId || ''),
      quotaAdded,
      quotaRemaining,
      message: t('aiRedeemSuccess').replace('{added}', String(quotaAdded)).replace('{remaining}', String(quotaRemaining)),
    };
  } catch (e) {
    return { ok: false, code: 'network_error', error: t('aiErr') };
  } finally {
    siteProgressDone();
  }
}

function aiPlainLabel(role) {
  if (role === 'user') return t('aiYou');
  if (role === 'assistant') return t('aiBot');
  return 'system';
}

function aiSttLang() {
  const selected = document.getElementById('ai-stt-lang');
  if (selected && selected.value) return selected.value;
  ensureAiChat();
  if (state.aiChat.sttLang) return state.aiChat.sttLang;
  const lang = state.uiLang || 'zh';
  return lang === 'ko' ? 'ko-KR' : (lang === 'en' ? 'en-US' : 'zh-CN');
}

function stopAiMic() {
  if (aiActiveMic) {
    try { aiActiveMic.stop(); } catch (e) {}
  }
  aiActiveMic = null;
  const btn = document.getElementById('ai-mic');
  if (btn) btn.classList.remove('recording');
}

function startAiMic() {
  const SR = getSpeechRecognition();
  if (!SR) { toast(t('aiMicUnsupported')); return; }
  stopAiMic();
  const recog = new SR();
  recog.lang = aiSttLang();
  recog.interimResults = false;
  recog.maxAlternatives = 1;
  const btn = document.getElementById('ai-mic');
  aiActiveMic = recog;
  toast(t('aiListening'));
  if (btn) btn.classList.add('recording');
  recog.onresult = (ev) => {
    const said = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
    const ta = document.getElementById('ai-input');
    if (ta && said) {
      ta.value = (ta.value ? ta.value + ' ' : '') + said.trim();
    }
  };
  recog.onerror = () => {
    toast(t('aiMicOff'));
    stopAiMic();
  };
  recog.onend = () => {
    if (btn) btn.classList.remove('recording');
    aiActiveMic = null;
  };
  try { recog.start(); } catch (e) { toast(t('aiMicOff')); stopAiMic(); }
}

/**
 * Korean tutor text goes through speakKo (Supertonic preferred, device
 * fallback). Replies with no Hangul use the matching device voice.
 */
function speakTutorText(text) {
  const value = String(text || '').trim();
  if (!value) return;
  if (/[\uAC00-\uD7A3]/.test(value)) {
    speakKo(value);
    return;
  }
  if (!window.speechSynthesis) {
    toast(t('noKoVoice'));
    return;
  }
  const isZh = /[\u4E00-\u9FFF]/.test(value);
  const lang = isZh ? 'zh-CN' : 'en-US';
  stopKoAudio();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(value);
  u.lang = lang;
  u.rate = 0.9;
  u.pitch = 1;
  const voices = speechSynthesis.getVoices() || [];
  const pref = voices.find(v => (v.lang || '').toLowerCase().startsWith(lang.slice(0, 2)));
  if (pref) u.voice = pref;
  speechSynthesis.speak(u);
}

function aiConversationPlainText(msgs) {
  return (msgs || []).filter(m => m.role === 'user' || m.role === 'assistant')
    .map(m => aiPlainLabel(m.role) + '：' + String(m.content || '').replace(/\r\n/g, '\n'))
    .join('\n\n');
}

async function copyTextToClipboard(str) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(str);
      return true;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

function downloadBlob(filename, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function saveAiConversation(fmt) {
  ensureAiChat();
  const msgs = state.aiChat.messages || [];
  const model = getSelectedAiModel();
  const stamp = todayStr() + '-' + Date.now().toString(36);
  if (fmt === 'json') {
    const payload = {
      app: 'korean-site',
      type: 'ai-chat',
      exportedAt: new Date().toISOString(),
      model: model ? model.id : null,
      messages: msgs,
    };
    downloadBlob('ai-chat-' + stamp + '.json', new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  } else {
    const plain = aiConversationPlainText(msgs);
    downloadBlob('ai-chat-' + stamp + '.txt', new Blob([plain || ''], { type: 'text/plain;charset=utf-8' }));
  }
  toast(t('saved'), 0, 'tap');
}

function renderAiFilterChip(section, value, label, allClass) {
  ensureAiChat();
  const cur = state.aiChat.filters[section] || '';
  const active = cur === value;
  const cls = 'chip' + (active ? ' active' + (allClass ? ' ' + allClass : '') : '');
  return '<button type="button" class="'+cls+'" data-ai-filter="'+esc(section)+'" data-ai-value="'+esc(value)+'">'+esc(label)+'</button>';
}

function renderAI() { return callLazyPanel('renderAI', this, arguments); }

/********************
 * About
 ********************/
function renderAbout() {
  const el = document.getElementById('panel-about');
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('aboutTitle'))+'</h2>'
    +'<p>'+esc(t('aboutIntro'))+'</p>'
    +'<p>'+esc(t('aboutLearn'))+'</p>'
    +'<p>'+esc(t('aboutLang'))+'</p>'
    +'<div class="about-jumps">'
    +'<button type="button" class="btn secondary" data-jump="features">'+esc(t('nav_features'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="hangul-basics">'+esc(t('nav_hangul_basics'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="login-help">'+esc(t('nav_login_help'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="ai-help">'+esc(t('nav_ai_help'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="site-status">'+esc(t('nav_site_status'))+'</button>'
    +'</div></div>';
  bindPanelJumps(el);
}
let hangulBasicsPanel = null;
function renderHangulBasics() {
  const el = document.getElementById('panel-hangul-basics');
  if (!el) return;
  if (hangulBasicsPanel) {
    hangulBasicsPanel.render(el);
    return;
  }
  el.innerHTML = '<div class="card"><p class="muted">' + esc(t('packLoading')) + '</p></div>';
  function showHangulBootError() {
    el.innerHTML = '<div class="card" role="alert"><p>' + esc(t('hangulLoadError')) + '</p>'
      + '<button type="button" class="btn" id="hangul-boot-retry">' + esc(t('packRetry')) + '</button></div>';
    const retry = document.getElementById('hangul-boot-retry');
    if (retry) retry.onclick = function () { hangulBasicsPanel = null; renderHangulBasics(); };
  }
  function bootPanel(tries) {
    if (window.__hangulBasicsInit) {
      window.__hangulBasicsInit().then(function (panel) {
        hangulBasicsPanel = panel;
        if (pendingHangulTab && typeof panel.setTab === 'function') { panel.setTab(pendingHangulTab); pendingHangulTab = null; }
        panel.render(el);
      }).catch(function () {
        showHangulBootError();
      });
      return;
    }
    if (tries < 200) setTimeout(function () { bootPanel(tries + 1); }, 50);
    else showHangulBootError();
  }
  bootPanel(0);
}
function renderFeatures() {
  const el = document.getElementById('panel-features');
  const rows = [
    { textKey:'aboutFeatMistakes', jumps:[{id:'mistakes', key:'nav_mistakes'}] },
    { textKey:'aboutFeatTopik', jumps:[{id:'practice', key:'nav_practice'}, {id:'grammar', key:'nav_grammar'}, {id:'hangul-basics', key:'nav_hangul_basics'}] },
    { textKey:'aboutFeatTranslate', jumps:[{id:'translate', key:'nav_translate'}] },
    { textKey:'aboutFeatAi', jumps:[{id:'ai', key:'nav_ai'}] },
    { textKey:'aboutFeatMore', jumps:[{id:'review-hub', key:'nav_review_hub'}, {id:'favorites', key:'nav_favorites'}, {id:'materials', key:'nav_materials'}] },
  ];
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('aboutFeatures'))+'</h2>'
    + rows.map(row =>
        '<div class="feat-row"><div class="feat-text">'+esc(t(row.textKey))+'</div>'
        +'<div class="feat-jumps">'
        + row.jumps.map(j => '<button type="button" class="btn ghost" data-jump="'+j.id+'">'+esc(t(j.key))+'</button>').join('')
        +'</div></div>'
      ).join('')
    +'</div>';
  bindPanelJumps(el);
}
function renderLoginHelp() {
  const el = document.getElementById('panel-login-help');
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('loginHelpTitle'))+'</h2>'
    +'<p>'+esc(t('aboutLoginNote'))+'</p></div>';
}
function renderAiHelp() {
  const el = document.getElementById('panel-ai-help');
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('aiHelpTitle'))+'</h2>'
    +'<p>'+esc(t('aboutAiPlan'))+'</p>'
    +'<p class="muted">'+esc(t('aiMembershipNote'))+'</p>'
    +'<button type="button" class="btn secondary" data-jump="ai">'+esc(t('aiOpenMembership'))+'</button></div>';
}
function renderSiteStatus() {
  const el = document.getElementById('panel-site-status');
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('siteStatusTitle'))+'</h2>'
    +'<p>'+esc(t('aboutDraftNote'))+'</p></div>';
}

/********************
 * Daily Review (dedicated page; same reviewQueue as Practice)
 ********************/
function renderDaily() {
  const el = document.getElementById('panel-daily');
  if (currentPanel === 'review-hub') paintReviewTabs();
  const due = dueToday().slice();
  // most-missed parts first: sort by max part count, then total mistake count
  due.sort((a,b) => {
    const ma = state.mistakes[a.id]||{}, mb = state.mistakes[b.id]||{};
    const partMax = (m) => Math.max(0, ...Object.values(m.parts||{0:0}));
    return partMax(mb) - partMax(ma) || (mb.count||0) - (ma.count||0);
  });
  el.innerHTML =
    '<div id="daily-goal-settings"></div>'
    +'<div class="card">' + retentionSectionHTML() + '</div>'
    +'<div class="card"><h2>'+esc(t('dailyTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('dailyHint'))+'</p>'
    +'<div class="field"><label>'+esc(t('repeatDefault'))+'</label>'
    +'<input type="number" id="daily-rep-default" min="1" max="10" value="'+(state.repeatDefault||2)+'"></div>'
    +'<button type="button" class="btn block" id="daily-start"'+(due.length?'':' disabled')+'>'+esc(t('dailyStart'))+'</button>'
    +'</div>'
    + (due.length
      ? due.map(q => {
          const it = getItem(q.id); if (!it) return '';
          const m = state.mistakes[q.id]||{};
          const partBits = PARTS.filter(p => m.parts && m.parts[p]).map(p => t('part_'+p)+'×'+m.parts[p]).join(', ');
          return '<div class="card">'
            +'<div class="row space">'+koBigHTML(it.ko, 'font-size:1.25rem')
            +'<span class="badge">'+esc(q.due)+'</span></div>'
            + meaningHTML(it)
            +'<div style="margin-top:6px">'+badgesHTML(it)+'</div>'
            +(partBits ? '<div class="muted" style="margin-top:6px">'+esc(partBits)+'</div>' : '')
            +'<div class="field" style="margin-top:8px"><label>'+esc(t('dailyRepeats'))+'</label>'
            +'<input type="number" class="daily-item-rep" data-id="'+esc(it.id)+'" min="1" max="10" value="'+repeatsFor(it.id)+'"></div>'
            +'<button type="button" class="btn ghost mark-daily-due" data-id="'+esc(it.id)+'">'+esc(t('markKnown'))+'</button>'
            +'</div>';
        }).join('')
      : '<div class="card empty">'+esc(t('dailyEmpty'))+'</div>')
    + '<div id="mistakes-mount"></div>';

  bindRetentionSection(el);
  document.getElementById('daily-rep-default').onchange = e => {
    state.repeatDefault = Math.max(1, Math.min(10, parseInt(e.target.value,10)||2));
    saveState();
  };
  el.querySelectorAll('.daily-item-rep').forEach(inp => {
    inp.onchange = () => {
      const id = inp.dataset.id;
      const n = Math.max(1, Math.min(10, parseInt(inp.value,10)||1));
      state.itemRepeats[id] = n;
      saveState();
    };
  });
  el.querySelectorAll('.mark-daily-due').forEach(b => {
    b.onclick = () => {
      state.reviewQueue = (state.reviewQueue||[]).filter(x => x.id !== b.dataset.id);
      saveState(); renderDaily();
    };
  });
  document.getElementById('daily-start').onclick = () => {
    if (!due.length) { toast(t('dailyEmpty')); return; }
    const plan = splitReviewIds(due.map(function (x) { return x.id; }));
    if (planHasWork(plan) && (plan.tiles.length || plan.matches.length || plan.grammars.length || plan.gradedTiles.length || plan.gradedMatches.length || plan.gradedChoices.length || plan.gradedDictations.length || plan.readings.length || plan.newModes.length || plan.hanjaModes.length)) { startDueReview(plan); return; }
    if (!plan.words.length) { toast(t('dailyEmpty')); return; }
    if (!enabledTopics().length) { toast(t('noTopicsSelected')); return; }
    if (!enabledRegisters().length) { toast(t('noTypesSelected')); return; }
    quiz = {
      queue: plan.words.map(function (id) { return { id: id, left: repeatsFor(id) }; }),
      index: 0, correct: 0, total: 0, mode: 'recognition', fromDue: true
    };
    practiceMode = 'quiz';
    showPanel('practice');
  };
  renderMistakes();
  if (dailyJumpMistakes) {
    const box = document.getElementById('mistakes-mount');
    if (box) box.scrollIntoView({ block: 'start' });
    dailyJumpMistakes = false;
  }
  notifyDailyGoalRender();
}

/********************
 * Favorites (translate + AI)
 ********************/
function isAiFav(msgId) {
  return (state.aiFavorites || []).some(f => f.sourceId === msgId || f.id === msgId);
}
function toggleAiFavorite(msgId) {
  ensureAiChat();
  const msg = (state.aiChat.messages || []).find(m => m.id === msgId);
  if (!msg) return;
  if (!Array.isArray(state.aiFavorites)) state.aiFavorites = [];
  const idx = state.aiFavorites.findIndex(f => f.sourceId === msgId || f.id === msgId);
  if (idx >= 0) {
    state.aiFavorites.splice(idx, 1);
  } else {
    state.aiFavorites.push({
      id: 'aif_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      sourceId: msg.id,
      role: msg.role,
      content: msg.content,
      at: new Date().toISOString(),
      model: msg.model || '',
    });
    toast(t('trFavSaved'), 0, 'tap');
  }
  saveState();
  renderAI();
}
function removeAiFavorite(fid) {
  state.aiFavorites = (state.aiFavorites || []).filter(f => f.id !== fid);
  saveState();
  renderFavorites();
}

function renderFavorites() {
  const el = document.getElementById('panel-favorites');
  const tr = state.translateFavorites || [];
  const ai = state.aiFavorites || [];
  let body = '';
  if (!tr.length && !ai.length) {
    body = '<div class="card empty">'+esc(t('favEmpty'))+'</div>';
  } else {
    if (tr.length) {
      body += '<div class="card"><h3>'+esc(t('favFromTranslate'))+'</h3></div>';
      body += tr.map(f =>
        '<div class="card">'
        +'<div class="muted">'+esc(t('favSource'))+': Translate · '+(f.from||'')+' → '+(f.to||'')+'</div>'
        +koBigHTML(f.original || '', 'font-size:1.15rem;margin-top:4px')
        +(f.translation ? '<div class="muted" style="margin-top:4px">'+esc(f.translation)+(hasHangul(f.translation) ? glossSpeakBtnHTML(f.translation) : '')+'</div>' : '')
        +(f.roma ? '<div class="tr-roma">'+esc(f.roma)+'</div>' : '')
        +'<div class="row" style="margin-top:8px">'
        +'<button type="button" class="btn secondary fav-copy" data-text="'+esc(f.original||'')+'">'+esc(t('trCopy'))+'</button>'
        +'<button type="button" class="btn ghost fav-del-tr" data-fid="'+esc(f.id)+'">'+esc(t('delete'))+'</button>'
        +'</div></div>'
      ).join('');
    }
    if (ai.length) {
      body += '<div class="card"><h3>'+esc(t('favFromAi'))+'</h3></div>';
      body += ai.map(f =>
        '<div class="card">'
        +'<div class="muted">'+esc(t('favSource'))+': AI · '+esc(f.role||'')+(f.model?' · '+esc(f.model):'')+'</div>'
        +'<div style="margin-top:6px;white-space:pre-wrap">'+esc(f.content||'')+(hasHangul(f.content) ? glossSpeakBtnHTML(f.content) : '')+'</div>'
        +'<div class="row" style="margin-top:8px">'
        +'<button type="button" class="btn secondary fav-copy" data-text="'+esc(f.content||'')+'">'+esc(t('trCopy'))+'</button>'
        +'<button type="button" class="btn ghost fav-del-ai" data-fid="'+esc(f.id)+'">'+esc(t('delete'))+'</button>'
        +'</div></div>'
      ).join('');
    }
  }
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('favTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('favHint'))+'</p></div>'
    + body;

  el.querySelectorAll('.fav-copy').forEach(b => {
    b.onclick = () => copyText(b.getAttribute('data-text') || '');
  });
  el.querySelectorAll('.fav-del-tr').forEach(b => {
    b.onclick = () => { removeFavorite(b.dataset.fid); renderFavorites(); };
  });
  el.querySelectorAll('.fav-del-ai').forEach(b => {
    b.onclick = () => removeAiFavorite(b.dataset.fid);
  });
}

/********************
 * Materials (external links only)
 ********************/
const MATERIAL_LINKS = [
  { key:'mat_naver_news', url:'https://news.naver.com' },
  { key:'mat_naver_dict', url:'https://zh.dict.naver.com' },
  { key:'mat_kornorms', url:'https://korean.go.kr/kornorms/main/main.do' },
  { key:'mat_stdict', url:'https://stdict.korean.go.kr' },
  { key:'mat_krdict', url:'https://krdict.korean.go.kr/chn/mainAction' },
  { key:'mat_papago', url:'https://papago.naver.com' },
  { key:'mat_naver_comic', url:'https://comic.naver.com' },
];

function renderMaterials() {
  const el = document.getElementById('panel-materials');
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('materialsTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('materialsHint'))+'</p></div>'
    +'<div class="card"><a href="index.html?panel=topik-mock" style="font-weight:700;text-decoration:none">'+esc(t('mat_topik_mock'))+'</a>'
    +'<div class="muted" style="margin-top:4px">'+esc(t('mat_topik_mock_hint'))+'</div></div>'
    + MATERIAL_LINKS.map(m =>
        '<div class="card">'
        +'<a href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer" style="font-weight:700;text-decoration:none">'
        +esc(t(m.key))+'</a>'
        +'<div class="muted" style="margin-top:4px;word-break:break-all">'+esc(m.url)+'</div>'
        +'</div>'
      ).join('');
}

/********************
 * Boot
 ********************/
const HTML_LANG = { zh: 'zh-CN', ko: 'ko', en: 'en' };
function syncHtmlLang() {
  document.documentElement.lang = HTML_LANG[state.uiLang] || 'zh-CN';
  const seo = document.querySelector('h1.seo-h1');
  if (seo) seo.textContent = state.uiLang === 'ko' ? '동행 · Together · 중국어권 학습자를 위한 한국어 학습 사이트' : (state.uiLang === 'en' ? '동행 · Together · Korean learning site for Chinese speakers' : '동행 · Together 中文韩语学习站');
}
function renderFooter() {
  const foot = document.getElementById('site-foot');
  if (!foot) return;
  foot.innerHTML = '<p class="dict-credit">'+dictCreditHTML()+'</p>';
}
function renderChrome() {
  syncHtmlLang();
  renderHeader();
  renderNav();
  renderFooter();
  syncAuthGate();
  notifyDailyGoalRender();
}
function renderAll() {
  markPanelsDirty();
  renderChrome();
  showPanel(currentPanel, { force: true });
}

const KNOWN_ENTRY_PANELS = {
  about:1, features:1, 'login-help':1, 'ai-help':1, 'site-status':1,
  browse:1, 'hanja-roots':1, 'hangul-basics':1, practice:1, dictation:1, grammar:1, compose:1, mistakes:1,
  'grammar-ex':1, review:1, daily:1, 'review-hub':1, translate:1, favorites:1, materials:1, settings:1, ai:1, video:1, '3d':1, 'topik-mock':1, 'sentence-lab':1, dialogues:1, 'survival-cards':1,
};
const KNOWN_ENTRY_MODES = { tiles:1, match:1, dictation:1, grammar:1, quiz:1, choice:1, reading:1, 'hanja-pick-word':1, 'hanja-pick-root':1 };
function bootEntry() {
  authOpen = false;
  // Saved learning data is kept. A stored last page, if any older copy has one, is not used as the homepage.
  const qs = new URLSearchParams(location.search);
  const requested = qs.get('panel');
  const hash = String(location.hash || '').toLowerCase();
  if (requested === 'translate' || hash.indexOf('translate') >= 0) {
    location.replace('translate.html');
    return;
  }
  const tab = qs.get('tab');
  if (requested === 'review-hub' && (tab === 'mistakes' || tab === 'today')) showPanel(tab === 'mistakes' ? 'review' : 'daily');
  else if (requested && KNOWN_ENTRY_PANELS[requested]) showPanel(requested);
  else showPanel('practice');
  resumeBooting = false;
  if (requested && KNOWN_ENTRY_PANELS[requested]) {
    markResume(currentPanel === 'review-hub' ? { panel: currentPanel, itemId: reviewHubTab } : { panel: currentPanel });
  }
  if (qs.get('placement') === '1') {
    (function waitPlacement(n) {
      if (todayApi()) openPlacement();
      else if (n < 100) setTimeout(function () { waitPlacement(n + 1); }, 50);
    })(0);
  }
  if (requested === 'hangul-basics' && qs.get('tab') === 'rules') openHangulRules();
  if (qs.get('today') === '1') {
    todayExpanded = true;
    setTimeout(function () { renderTodayLearning(); const b = document.getElementById('today-learning'); if (b) b.scrollIntoView({ block: 'start' }); }, 0);
  }
  const mode = qs.get('mode');
  if (mode && currentPanel === 'practice' && KNOWN_ENTRY_MODES[mode]) {
    quiz = null;
    practiceMode = mode;
    renderPractice();
  }
  if (location.hash === '#open-nav') document.body.classList.add('nav-open');
}
document.addEventListener('DOMContentLoaded', () => {
  startSite();
  loadGradedPack().then(function () {
    maybeStartColdSession();
    renderFooter();
    if (currentPanel === 'practice') renderPractice();
    else if (currentPanel === 'review-hub') renderReviewHub();
    else if (currentPanel === 'video') renderVideo();
  });
});
function startSite() {
  siteProgressSet(60);
  try {
    installKoSpeakDelegation();
    window.addEventListener('hanja-roots-ready', function () {
      if (currentPanel === 'hanja-roots' && hanjaBrowseStatus === 'ready') paintHanjaRootList();
    });
    applyKoVoiceEngine();
    renderChrome();
    initKrdict();
    bootEntry();
  } catch (e) {
    console.error(e);
    document.body.insertAdjacentHTML('afterbegin',
      '<pre style="color:red;padding:12px">Boot error: '+esc(String(e))+'</pre>');
  }
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { siteProgressBootDone(); });
  else setTimeout(siteProgressBootDone, 0);
  setTimeout(siteProgressBootDone, 4000);
}

// Expose for tests

/********************
 * Review draft: sidebar + practice interactions (not a production change)
 ********************/
let practiceMode = 'choice';
let draftLevel = 'beginner';
let dictGrade = 'beginner';
let lastDrillMode = 'choice';
let gradedPack = null;
let gradedVocab = null;
let readingPack = null;
let imageManifest = null;
let practiceModesPack = null;
let hanjaPracticePack = null;
let hanjaPracticeStatus = 'idle';
let hanjaPracticePromise = null;
let hanjaBrowseIndex = null;
let hanjaBrowseStatus = 'idle';
let hanjaBrowsePromise = null;
let hanjaShardCache = {};
let hanjaRootPaintSeq = 0;
let hanjaVariantMap = null;
let hanjaBrowseShellReady = false;
let hanjaBrowseVisible = 50;
let hanjaRound = null;
let hanjaSearch = '';
let hanjaSearchDebounced = '';
let hanjaSearchComposing = false;
let hanjaSearchTimer = null;
let hanjaSearchBound = false;
let packStatus = 'loading';
let readingStatus = 'loading';
let imageStatus = 'loading';
let practiceHold = null;
let bootSessionStarted = false;
let choiceRound = null;
let readingRound = null;
let gradedTileRound = null;
let gradedMatchRound = null;
let session = null;
let setupPane = null;
let dictDraft = '';
let dailyJumpMistakes = false;
let tileFocusCompose = false;
let dictAttempt = null;
let tileIndex = 0;
let tileRound = null;
let matchRound = null;
let matchPrefer = null;
let gex = null;
let picRound = null;
let picReverseRound = null;
let listenRound = null;
let spellRound = null;
let spellDraft = '';
let flashRound = null;
let flashDraft = '';
let matchTimed = false;
let matchTimerId = null;
let matchTimedSeconds = 60;
let browseFocusId = null;
let savedBrowse = null;
let drillActive = false;

function tileMistakeId(sent) { return 'tile:' + sent.id; }
function findTileByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('tile:') !== 0) return null;
  const key = id.slice(5);
  const index = TILE_BANK.findIndex(function (sent) { return sent.id === key; });
  if (index >= 0) return { index: index, sent: TILE_BANK[index] };
  const item = gradedList('tile').find(function (row) { return row.id === key; });
  if (item) return { graded: item };
  return null;
}
function tileReviewItem(sent) {
  return {
    id: tileMistakeId(sent),
    ko: sent.ko,
    zh: sent.zh || '',
    en: sent.en || '',
    hanja: '',
    register: 'daily',
    topic: 'expression',
    category: 'expression',
    difficulty: 0,
    source: 'tile',
    sample: true
  };
}
function matchMistakeId(ids) { return 'match:' + ids.join(','); }
function findMatchByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('match:') !== 0) return null;
  const ids = id.slice(6).split(',').filter(Boolean);
  if (ids.length !== 4) return null;
  if (!ids.every(function (itemId) { return ALL_ITEMS.some(function (item) { return item.id === itemId; }); })) return null;
  return { ids: ids };
}
function matchReviewItem(ids) {
  const items = ids.map(function (itemId) { return ALL_ITEMS.find(function (item) { return item.id === itemId; }); });
  return {
    id: matchMistakeId(ids),
    ko: items.map(function (item) { return item ? item.ko : ''; }).filter(Boolean).join(' · '),
    zh: items.map(function (item) { return item && item.zh && item.zh !== '(无对应词汇)' ? item.zh : ''; }).filter(Boolean).join(' · '),
    en: items.map(function (item) { return item && item.en && item.en !== '(no equivalent expression)' ? item.en : ''; }).filter(Boolean).join(' · '),
    hanja: '',
    register: 'daily',
    topic: 'expression',
    category: 'expression',
    difficulty: 0,
    source: 'match',
    sample: true
  };
}
function grammarMistakeId(item) { return 'grammar:' + item.id; }
function findGrammarByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('grammar:') !== 0) return null;
  const index = GRAMMAR.findIndex(function (item) { return item.id === id.slice(8); });
  if (index < 0) return null;
  return { index: index, item: GRAMMAR[index] };
}
function grammarReviewItem(item) {
  return {
    id: grammarMistakeId(item),
    ko: (item.example && item.example.ko) || item.pattern || '',
    zh: item.zh || '',
    en: item.en || '',
    hanja: '',
    register: 'daily',
    topic: 'grammar_endings',
    category: 'expression',
    difficulty: 0,
    source: 'grammar',
    sample: true
  };
}
function emptyReviewPlan() {
  return { tiles: [], matches: [], grammars: [], words: [], gradedTiles: [], gradedMatches: [], gradedChoices: [], gradedDictations: [], readings: [], newModes: [], hanjaModes: [] };
}
function planHasWork(plan) {
  if (!plan) return false;
  return ['tiles', 'matches', 'grammars', 'words', 'gradedTiles', 'gradedMatches', 'gradedChoices', 'gradedDictations', 'readings', 'newModes', 'hanjaModes'].some(function (key) {
    return plan[key] && plan[key].length;
  });
}
function splitReviewIds(ids) {
  const plan = emptyReviewPlan();
  (ids || []).forEach(function (id) {
    const tile = findTileByMistakeId(id);
    if (tile && tile.graded) { plan.gradedTiles.push(tile.graded.id); return; }
    if (tile) { plan.tiles.push(tile.index); return; }
    const gradedMatch = findGradedMatchByMistakeId(id);
    if (gradedMatch) { plan.gradedMatches.push(gradedMatch.id); return; }
    const board = findMatchByMistakeId(id);
    if (board) { plan.matches.push(board.ids); return; }
    const grammar = findGrammarByMistakeId(id);
    if (grammar) { plan.grammars.push(grammar.index); return; }
    const choice = findGradedChoiceByMistakeId(id);
    if (choice) { plan.gradedChoices.push(choice.id); return; }
    const dictated = findGradedDictationByMistakeId(id);
    if (dictated) { plan.gradedDictations.push(dictated.id); return; }
    const reading = findReadingByMistakeId(id);
    if (reading) { plan.readings.push(reading.id); return; }
    const newMode = findNewModeMistakeId(id);
    if (newMode) { plan.newModes.push(newMode); return; }
    if (window.__hanjaRoots) {
      const hm = window.__hanjaRoots.findMistake(id);
      if (hm) { plan.hanjaModes.push(hm); return; }
    }
    if (getItem(id)) plan.words.push(id);
  });
  return plan;
}
function withoutReviewKind(plan, kind) {
  const next = emptyReviewPlan();
  Object.keys(next).forEach(function (key) { next[key] = (plan[key] || []).slice(); });
  next[kind] = [];
  return next;
}
function startDueReview(plan) {
  if (!plan) return;
  if (plan.gradedTiles && plan.gradedTiles.length) return startGradedSession('tiles', plan.gradedTiles, withoutReviewKind(plan, 'gradedTiles'));
  if (plan.gradedMatches && plan.gradedMatches.length) return startGradedSession('match', plan.gradedMatches, withoutReviewKind(plan, 'gradedMatches'));
  if (plan.gradedChoices && plan.gradedChoices.length) return startGradedSession('choice', plan.gradedChoices, withoutReviewKind(plan, 'gradedChoices'));
  if (plan.gradedDictations && plan.gradedDictations.length) return startGradedSession('dictation', plan.gradedDictations, withoutReviewKind(plan, 'gradedDictations'));
  if (plan.newModes && plan.newModes.length) {
    const first = plan.newModes[0];
    const same = plan.newModes.filter(function (row) { return row.mode === first.mode; });
    const rest = plan.newModes.filter(function (row) { return row.mode !== first.mode; });
    const thenPlan = withoutReviewKind(plan, 'newModes');
    thenPlan.newModes = rest;
    return startNewModeReview(first.mode, same.map(function (row) { return row.key; }), thenPlan);
  }
  if (plan.hanjaModes && plan.hanjaModes.length) {
    const first = plan.hanjaModes[0];
    const same = plan.hanjaModes.filter(function (row) { return row.mode === first.mode; });
    const rest = plan.hanjaModes.filter(function (row) { return row.mode !== first.mode; });
    const thenPlan = withoutReviewKind(plan, 'hanjaModes');
    thenPlan.hanjaModes = rest;
    ensureHanjaPractice().then(function (ok) {
      if (!ok) { toast(t('hanjaPackError')); return; }
      startHanjaModeReview(first.mode, same.map(function (row) { return row.token; }), thenPlan);
    });
    return;
  }
  if (plan.readings && plan.readings.length) return startReadingReview(plan.readings, withoutReviewKind(plan, 'readings'));
  if (plan.tiles && plan.tiles.length) return startTileReview(plan.tiles, withoutReviewKind(plan, 'tiles'));
  if (plan.matches && plan.matches.length) return startMatchReview(plan.matches, withoutReviewKind(plan, 'matches'));
  if (plan.grammars && plan.grammars.length) return startGrammarReview(plan.grammars, withoutReviewKind(plan, 'grammars'));
  if (!(plan.words && plan.words.length)) return;
  if (!enabledTopics().length || !enabledRegisters().length) return;
  quiz = {
    queue: plan.words.map(function (id) { return { id: id, left: repeatsFor(id) }; }),
    index: 0, correct: 0, total: 0, mode: 'recognition', fromDue: true
  };
  session = null;
  practiceMode = 'quiz';
  showPanel('practice');
}
function startReadingReview(ids, thenPlan) {
  draftLevel = 'reading';
  practiceMode = 'reading';
  quiz = null;
  setupPane = null;
  practiceHold = null;
  resetPracticeRounds();
  session = {
    mode: 'reading',
    level: 'reading',
    graded: true,
    order: ids.slice(),
    total: ids.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
function startTileReview(indices, thenPlan) {
  draftLevel = 'ungraded';
  practiceMode = 'tiles';
  quiz = null;
  tileRound = null;
  matchRound = null;
  gex = null;
  dictAttempt = null;
  session = {
    mode: 'tiles',
    level: 'ungraded',
    order: indices.slice(),
    total: indices.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
function startMatchReview(boards, thenPlan) {
  draftLevel = 'ungraded';
  practiceMode = 'match';
  quiz = null;
  tileRound = null;
  matchRound = null;
  gex = null;
  dictAttempt = null;
  session = {
    mode: 'match',
    level: 'ungraded',
    order: boards.map(function (ids) { return ids.slice(); }),
    total: boards.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
function startGrammarReview(indices, thenPlan) {
  draftLevel = 'ungraded';
  practiceMode = 'grammar';
  quiz = null;
  tileRound = null;
  matchRound = null;
  gex = null;
  dictAttempt = null;
  session = {
    mode: 'grammar',
    level: 'ungraded',
    order: GRAMMAR.map(function (item) { return item.id; }),
    reviewIndices: indices.slice(),
    total: indices.length,
    index: indices[0],
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
const TILE_BANK = [
  { id:'k89917-s12', ko:'나에게는 친구가 없다.', head:'없다', oid:'89917',
    glossKo:'일정한 관계를 가지는 사람이 존재하지 않는 상태이다.', zh:'没有', en:'not having', sense:'12' },
  { id:'k65200-s1', ko:'집이 학교에서 가까워요.', head:'가깝다', oid:'65200',
    glossKo:'어느 한 곳에서 멀리 떨어져 있지 않다.', zh:'近', en:'near; close; adjacent', sense:'1' },
  { id:'k68752-s2', ko:'나는 오늘 오후에 책을 읽었다.', head:'읽다', oid:'68752',
    glossKo:'글을 보고 뜻을 알다.', zh:'阅读', en:'read', sense:'2' },
  { id:'k26788-s1', ko:'책이 꽤 가볍네요.', head:'가볍다', oid:'26788',
    glossKo:'무게가 적다.', zh:'轻', en:'light', sense:'1' }
];

function shuffleCopy(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
function cleanHangul(s) {
  return String(s || '').replace(/[^\uac00-\ud7a3]/g, '');
}
function bestEntriesForToken(tok) {
  const clean = cleanHangul(tok);
  if (!clean) return [];
  let bestLen = 0;
  let best = [];
  ALL_ITEMS.forEach(function (it) {
    koStems(it.ko).forEach(function (st) {
      if (!st) return;
      if (clean === st || clean.indexOf(st) === 0) {
        if (st.length > bestLen) { bestLen = st.length; best = [it]; }
        else if (st.length === bestLen && !best.some(function (x) { return x.id === it.id; })) best.push(it);
      }
    });
  });
  return best;
}
function hitsForText(text) {
  return String(text || '').split(/\s+/).filter(Boolean).map(function (tok) {
    const items = bestEntriesForToken(tok);
    if (items.length) return items.map(function (it) { return { tok: tok, item: it, kr: null }; });
    return [{ tok: tok, item: null, kr: null }];
  }).reduce(function (acc, row) { return acc.concat(row); }, []);
}
function leadFirst(hits, leadId, leadToken) {
  const arr = hits.slice();
  arr.sort(function (a, b) {
    const al = (leadId && a.item && a.item.id === leadId) || (leadToken && a.tok === leadToken) ? 1 : 0;
    const bl = (leadId && b.item && b.item.id === leadId) || (leadToken && b.tok === leadToken) ? 1 : 0;
    return bl - al;
  });
  return arr;
}
function isLeadHit(hit, leadId, leadToken) {
  if (leadId && hit.item && hit.item.id === leadId) return true;
  if (leadToken && hit.tok === leadToken) return true;
  return false;
}
function fieldOrMissing(label, value, placeholder) {
  if (!value || value === placeholder) return '<p class="muted">'+esc(label)+': '+esc(t('fieldMissing'))+'</p>';
  return '';
}
function entryBodyHTML(it) {
  let h = koBigHTML(it.ko || '');
  const roma = it.ko ? romanizeHangul(it.ko) : '';
  if (roma) h += '<div class="gloss-roma">'+esc(roma)+'</div>';
  else h += fieldOrMissing(t('trRoma'), '', '');
  if (glossKo(it)) h += '<div>'+esc(glossKo(it))+'</div>';
  else h += fieldOrMissing(t('meaningKO'), '', '');
  if (it.zh && it.zh !== '(无对应词汇)') h += '<div class="zh">'+esc(it.zh)+'</div>';
  else h += fieldOrMissing(t('meaningZH'), '', '');
  if (it.en && it.en !== '(no equivalent expression)') h += '<div class="en">'+esc(it.en)+'</div>';
  else h += fieldOrMissing(t('meaningEN'), '', '');
  if (it.example && it.example.ko) h += exampleHTML(it.example);
  else h += fieldOrMissing(t('example'), '', '');
  return h;
}
function wordButtonHTML(hit, lead) {
  const cls = 'btn secondary explain-word'+(lead ? ' explain-lead-btn' : '');
  if (hit.item) {
    return '<button type="button" class="'+cls+'" data-builtin="'+esc(hit.item.id)+'">'+esc(hit.item.ko)+'</button>';
  }
  if (hit.kr) {
    return '<button type="button" class="'+cls+'" data-kr-id="'+esc(hit.kr.id)+'" data-kr-ko="'+esc(hit.kr.ko)+'">'+esc(hit.kr.ko)+'</button>';
  }
  return '<span class="muted">'+esc(hit.tok)+'</span>';
}
function practiceAgainButton(item) {
  if (session && session.phase === 'question') return '';
  if (!item || !item.id) return '<p class="muted">'+esc(t('noMorePractice'))+'</p>';
  if (!canPracticeAgain(item)) return '<p class="muted">'+esc(t('noMorePractice'))+'</p>';
  return '<button type="button" class="btn" data-again="'+esc(item.id)+'">'+esc(t('practiceAgain'))+'</button>';
}
function canPracticeAgain(item) {
  if (!item) return false;
  const stem = (koStems(item.ko)[0] || item.ko || '');
  if (!stem) return false;
  if (TILE_BANK.some(function (s, i) { return i !== tileIndex && s.ko.indexOf(stem) !== -1; })) return true;
  if (PERSON_ITEMS.some(function (it) { return it.id === item.id; })) return true;
  if ((item.zh && item.zh !== '(无对应词汇)') || (item.en && item.en !== '(no equivalent expression)')) return true;
  if (GRAMMAR.some(function (g) { return g.example && g.example.ko && g.example.ko.indexOf(stem) !== -1; })) return true;
  return false;
}
function explainListHTML(hits, leadId, leadToken, source) {
  const ordered = leadFirst(hits, leadId, leadToken);
  let h = '';
  let led = false;
  const missing = [];
  ordered.forEach(function (hit) {
    const lead = !led && isLeadHit(hit, leadId, leadToken);
    if (lead) led = true;
    if (!hit.item && !hit.kr) {
      if (lead) h += '<div class="explain-item explain-lead"><strong>'+esc(t('explainLead'))+'</strong><div>'+esc(hit.tok)+'</div><p class="muted">'+esc(t('explainMissing'))+'</p></div>';
      else missing.push(hit.tok);
      return;
    }
    const it = hit.item;
    h += '<div class="explain-item'+(lead ? ' explain-lead' : '')+'">';
    if (lead) h += '<strong>'+esc(t('explainLead'))+'</strong>';
    else h += '<div class="muted">'+esc(t('explainOther'))+'</div>';
    h += '<div class="row">'+wordButtonHTML(hit, lead);
    if (it) h += glossSpeakBtnHTML(it.ko);
    h += '</div>';
    if (hit.tok && it && hit.tok !== it.ko) h += '<div class="muted">'+esc(hit.tok)+'</div>';
    if (it) h += entryBodyHTML(it) + practiceAgainButton(it);
    h += '</div>';
  });
  if (source) {
    h += '<div class="explain-item"><div class="muted">'+esc(t('sourceHead'))+'</div>'
      + '<button type="button" class="btn secondary explain-word" data-kr-id="'+esc(source.id)+'" data-kr-ko="'+esc(source.head)+'">'+esc(source.head)+'</button>'
      + '<div class="muted">'+esc(source.glossKo || '')+'</div>'
      + (source.zh ? '<div>'+esc(source.zh)+'</div>' : '')
      + (source.en ? '<div class="en">'+esc(source.en)+'</div>' : '')
      + '<p class="muted">'+esc(t('tileCredit'))+'</p>'
      + '<p class="muted"><a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.url)+'</a></p>'
      + '<p class="muted">'+koTextHTML(source.ko)+'</p>'
      + '</div>';
  }
  if (missing.length) h += '<p class="muted">'+esc(t('explainMissing'))+' '+esc(missing.join(' · '))+'</p>';
  return h;
}
function resultBarHTML(ok, boxId) {
  return '<div class="result-line"><span class="'+(ok ? 'result-ok' : 'result-bad')+'">'+esc(ok ? t('correct') : t('incorrect'))+'</span></div>'
    + '<button type="button" class="btn secondary explain-toggle" data-box="'+esc(boxId)+'" aria-expanded="false">'+esc(t('viewExplain'))+'</button>'
    + '<div class="explain-box" id="'+esc(boxId)+'" hidden></div>';
}
function bindExplainRoot(root, fill) {
  if (!root) return;
  root.querySelectorAll('.explain-toggle').forEach(function (btn) {
    btn.onclick = function () {
      const box = document.getElementById(btn.getAttribute('data-box'));
      if (!box) return;
      const open = box.hasAttribute('hidden');
      if (open) {
        if (!box.dataset.filled) { box.innerHTML = fill(); box.dataset.filled = '1'; bindExplainActions(box); }
        box.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
        if (box.id === 'tile-explain' && tileRound) tileRound.explainOpen = true;
        if (box.id === 'match-explain' && matchRound) matchRound.explainOpen = true;
        if (box.id === 'gex-explain' && gex) gex.explainOpen = true;
        if (box.id === 'dict-explain' && dictAttempt) dictAttempt.explainOpen = true;
      } else {
        box.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
        if (box.id === 'tile-explain' && tileRound) tileRound.explainOpen = false;
        if (box.id === 'match-explain' && matchRound) matchRound.explainOpen = false;
        if (box.id === 'gex-explain' && gex) gex.explainOpen = false;
        if (box.id === 'dict-explain' && dictAttempt) dictAttempt.explainOpen = false;
      }
    };
  });
}
function bindExplainActions(root) {
  if (!root) return;
  root.querySelectorAll('.explain-word').forEach(function (btn) {
    btn.onclick = function () {
      if (btn.dataset.builtin) openBuiltinEntry(btn.dataset.builtin);
      else if (btn.dataset.krId) openKrdictEntry(btn.dataset.krKo, btn.dataset.krId);
    };
  });
  root.querySelectorAll('[data-again]').forEach(function (btn) {
    btn.onclick = function () { practiceAgainWord(btn.getAttribute('data-again')); };
  });
  root.querySelectorAll('[data-grammar-jump]').forEach(function (btn) {
    btn.onclick = function () {
      drillActive = true;
      showReturnBar();
      showPanel('grammar');
      const card = document.querySelector('#panel-grammar [data-gid="'+btn.getAttribute('data-grammar-jump')+'"]');
      if (card) card.scrollIntoView({ block: 'center' });
    };
  });
}
function rememberBrowse() {
  if (savedBrowse) return;
  savedBrowse = {
    filter: { category: browseFilter.category, register: browseFilter.register, difficulty: browseFilter.difficulty, topic: browseFilter.topic },
    q: browseDict.q, page: browseDict.page, level: browseDict.level, pos: browseDict.pos, unit: browseDict.unit
  };
}
function showReturnBar() {
  drillActive = true;
  let bar = document.getElementById('draft-return-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'draft-return-bar';
    bar.className = 'draft-return';
    bar.innerHTML = '<button type="button" class="btn" id="draft-return-btn">'+esc(t('backToQuestion'))+'</button>';
    document.body.appendChild(bar);
    bar.querySelector('#draft-return-btn').onclick = returnToQuestion;
  }
  bar.hidden = false;
  document.body.classList.add('draft-return-open');
}
function hideReturnBar() {
  const bar = document.getElementById('draft-return-bar');
  if (bar) bar.hidden = true;
  document.body.classList.remove('draft-return-open');
  drillActive = false;
}
function returnToQuestion() {
  if (savedBrowse) {
    browseFilter = savedBrowse.filter;
    browseDict.q = savedBrowse.q;
    browseDict.page = savedBrowse.page;
    browseDict.level = savedBrowse.level;
    browseDict.pos = savedBrowse.pos;
    browseDict.unit = savedBrowse.unit;
    savedBrowse = null;
  }
  browseFocusId = null;
  hideReturnBar();
  showPanel('practice');
}
function openBuiltinEntry(id) {
  const it = getItem(id);
  if (!it) return;
  rememberBrowse();
  browseFocusId = id;
  browseFilter = { category: 'all', register: 'all', difficulty: 'all', topic: 'all' };
  showReturnBar();
  showPanel('browse');
}
function openKrdictEntry(ko, krId) {
  rememberBrowse();
  browseFocusId = krId;
  browseDict.q = ko || '';
  browseDict.level = 'all';
  browseDict.pos = 'all';
  browseDict.unit = 'all';
  browseDict.page = 1;
  showReturnBar();
  const cho = choseongOf(ko || '');
  loadDictShard(cho).then(function () {
    showPanel('browse');
    focusDraftEntry();
  }).catch(function () {
    showPanel('browse');
  });
}
function focusDraftEntry() {
  if (!browseFocusId || currentPanel !== 'browse') return;
  const panel = document.getElementById('panel-browse');
  if (!panel) return;
  const it = getItem(browseFocusId);
  if (it && !document.getElementById('entry-drill')) {
    const card = '<div class="card entry-drill" id="entry-drill" data-id="'+esc(it.id)+'">'
      + '<div class="muted">'+esc(t('drillNote'))+'</div>'
      + entryBodyHTML(it)
      + '</div>';
    panel.insertAdjacentHTML('afterbegin', card);
  }
  panel.querySelectorAll('.card').forEach(function (card) {
    if (card.getAttribute('data-id') !== browseFocusId || card.id === 'entry-drill') return;
    card.classList.add('entry-focus');
    const mask = card.querySelector('.reveal-mask');
    if (mask) mask.classList.add('hidden');
  });
  const focus = document.getElementById('entry-drill') || panel.querySelector('.entry-focus');
  if (focus) focus.scrollIntoView({ block: 'start' });
  showReturnBar();
}
function practiceAgainWord(id) {
  const it = getItem(id);
  if (!it) return;
  const stem = (koStems(it.ko)[0] || it.ko || '');
  quiz = null;
  const other = TILE_BANK.findIndex(function (s, i) { return i !== tileIndex && stem && s.ko.indexOf(stem) !== -1; });
  if (other >= 0) {
    practiceMode = 'tiles';
    tileIndex = other;
    tileRound = null;
    showPanel('practice');
    return;
  }
  const pIdx = PERSON_ITEMS.findIndex(function (x) { return x.id === it.id; });
  if (pIdx >= 0) {
    practiceMode = 'dictation';
    state.dictationIndex = pIdx;
    dictAttempt = null;
    dictHide = true;
    showPanel('practice');
    return;
  }
  if ((it.zh && it.zh !== '(无对应词汇)') || (it.en && it.en !== '(no equivalent expression)')) {
    practiceMode = 'match';
    matchRound = null;
    matchPrefer = it.id;
    showPanel('practice');
    return;
  }
  const gIdx = GRAMMAR.findIndex(function (g) { return g.example && g.example.ko && stem && g.example.ko.indexOf(stem) !== -1; });
  if (gIdx >= 0) {
    practiceMode = 'grammar';
    gex = null;
    gexPrefer = gIdx;
    showPanel('practice');
  }
}
let gexPrefer = 0;

const DICT_GRADES = ['beginner', 'intermediate', 'advanced'];
function isDictGrade(level) { return DICT_GRADES.indexOf(level) >= 0; }
function packKeyForMode(mode) {
  if (mode === 'tiles') return 'tile';
  if (mode === 'choice' || mode === 'match' || mode === 'dictation') return mode;
  return '';
}
function gradedList(key) {
  const rows = gradedPack && gradedPack[key];
  return Array.isArray(rows) ? rows : [];
}
function gradedById(key, id) {
  return gradedList(key).find(function (row) { return row.id === id; }) || null;
}
function gradedPromptText(item) {
  // 题干随界面语言：中文用数据里的 promptZh，其他语言用 gprompt_<type> 文案
  if (!item) return '';
  const lang = state.uiLang || 'zh';
  if (lang !== 'zh' && item.type) {
    const key = 'gprompt_' + item.type;
    const txt = t(key);
    if (txt && txt !== key) return txt;
  }
  return item.promptZh || '';
}
// 分级练习里的中文提示：韩语界面用词典韩语释义，英语界面用英语释义，缺数据时标明是中文。
function gradedGlossForUi(vocabId, zhText) {
  const lang = state.uiLang || 'zh';
  const zh = zhText || '';
  if (lang === 'zh') return zh;
  const v = vocabId ? vocabById(vocabId) : (gradedVocab && Array.isArray(gradedVocab.items) ? gradedVocab.items.find(function (r) { return r.glossZh === zh; }) : null);
  if (lang === 'ko' && v && v.definitionKo) return v.definitionKo;
  if (v && v.glossEn) return v.glossEn;
  if (!zh) return '';
  return (lang === 'ko' ? '중국어 뜻: ' : 'Chinese: ') + zh;
}
function choiceOptionText(opt) {
  // 选项释义随界面语言：en 用词表 glossEn，ko 用词典韩语释义；缺数据时回落到中文
  if (!opt) return '';
  const lang = state.uiLang || 'zh';
  if (lang !== 'zh') {
    const v = opt.entryId ? vocabById(opt.entryId) : null;
    const txt = v ? (lang === 'en' ? v.glossEn : v.definitionKo) : '';
    if (txt) return txt;
  }
  return opt.textZh || '';
}
function readingExplanationText(item) {
  if (!item) return '';
  const lang = state.uiLang || 'zh';
  if (lang === 'zh') return item.explanationZh || item.explanationKo || item.explanationEn || '';
  return item.explanationKo || item.explanationEn || item.explanationZh || '';
}
function gradedItems(mode, grade) {
  const key = packKeyForMode(mode);
  if (!key) return [];
  return gradedList(key).filter(function (row) { return row.grade === grade; });
}
const NEW_MODE_KEYS = ['pic-word', 'pic-word-reverse', 'listen-meaning', 'spelling', 'flashcard'];
const IMAGE_MODE_KEYS = ['pic-word', 'pic-word-reverse'];
function isNewMode(mode) { return NEW_MODE_KEYS.indexOf(mode) >= 0; }
function isImageMode(mode) { return IMAGE_MODE_KEYS.indexOf(mode) >= 0; }
const HANJA_MODE_KEYS = ['hanja-pick-word', 'hanja-pick-root'];
const HANJA_ROUND_SIZE = 10; // 一轮 10 题，与「今日 x/10」默认目标一致；词库本身有上万条

function isHanjaMode(mode) { return HANJA_MODE_KEYS.indexOf(mode) >= 0; }
function hanjaSessionTokens() {
  if (!hanjaPracticePack || hanjaPracticeStatus !== 'ready' || !hanjaRootsHelper()) return [];
  return hanjaRootsHelper().buildSessionTokens(hanjaPracticePack);
}
function startHanjaModeReview(mode, tokens, thenPlan) {
  draftLevel = 'hanja';
  practiceMode = mode;
  quiz = null;
  setupPane = null;
  practiceHold = null;
  resetPracticeRounds();
  session = {
    mode: mode,
    level: 'hanja',
    graded: false,
    order: tokens.slice(),
    total: tokens.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
function renderHanjaExercise() {
  const body = document.getElementById('practice-body');
  const helper = hanjaRootsHelper();
  if (!body || !session || currentPanel !== 'practice' || !isHanjaMode(session.mode) || !helper || !hanjaPracticePack) return;
  const token = session.order[session.index];
  const q = session.mode === 'hanja-pick-root'
    ? helper.buildPickRootQuestion(hanjaPracticePack, token)
    : helper.buildPickWordQuestion(hanjaPracticePack, token);
  if (!hanjaRound || hanjaRound.token !== token || hanjaRound.mode !== session.mode) {
    hanjaRound = { mode: session.mode, token: token, picked: null, checked: false, ok: false, question: q };
  }
  let html = '<div class="card practice-question"><h3>'+esc(session.mode === 'hanja-pick-root' ? t('pmHanjaPickRoot') : t('pmHanjaPickWord'))+'</h3>';
  if (session.mode === 'hanja-pick-root') {
    html += koBigHTML(q.word ? q.word.ko : '')
      + (hanjaRound.checked && q.word && q.word.hanja ? '<div class="badge hanja" id="hanja-reveal">'+esc(q.word.hanja)+'</div>' : '')
      + '<p class="muted">'+(state.uiLang === 'ko' ? '중국어 뜻: ' : state.uiLang === 'en' ? 'Chinese: ' : '')+'<span'+(state.uiLang === 'zh' ? '' : ' lang="zh-CN"')+'>'+esc(q.word ? q.word.zh : '')+'</span></p>';
  } else {
    html += '<p><span class="badge hanja" style="font-size:1.2rem">'+esc(q.root ? q.root.char : '')+'</span>'
      + (q.root && q.root.readingKo ? ' <strong>'+esc(q.root.readingKo)+'</strong>' : '')+'</p>'
      + (q.root && q.root.zh ? '<p class="muted">'+(state.uiLang === 'ko' ? '중국어 뜻: ' : state.uiLang === 'en' ? 'Chinese: ' : '')+'<span'+(state.uiLang === 'zh' ? '' : ' lang="zh-CN"')+'>'+esc(q.root.zh)+'</span></p>' : '');
  }
  html += '<div class="row" id="hanja-options">';
  if (session.mode === 'hanja-pick-root') {
    html += q.options.map(function (ch) {
      const on = hanjaRound.picked === ch;
      return '<button type="button" class="btn '+(on ? '' : 'secondary')+' choice-opt hanja-opt" data-pick="'+esc(ch)+'"'+(hanjaRound.checked ? ' disabled' : '')+'><span class="badge hanja">'+esc(ch)+'</span></button>';
    }).join('');
  } else {
    html += (q.options || []).map(function (w) {
      if (!w) return '';
      const on = hanjaRound.picked === w.id;
      return '<span class="ko-speak-row"><button type="button" class="btn '+(on ? '' : 'secondary')+' choice-opt" data-pick="'+esc(w.id)+'"'+(hanjaRound.checked ? ' disabled' : '')+'>'+esc(w.ko)+'</button>'+glossSpeakBtnHTML(w.ko)+'</span>';
    }).join('');
  }
  html += '</div><div class="row" style="margin-top:10px">'
    +'<button type="button" class="btn" id="hanja-check"'+(hanjaRound.picked && !hanjaRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    +(hanjaRound.checked ? '<button type="button" class="btn" id="hanja-next">'+esc(t('tileNext'))+'</button>' : '')
    +'</div><div id="hanja-result" role="status" aria-live="polite"></div></div>';
  body.innerHTML = html;
  body.querySelectorAll('.hanja-opt, .choice-opt').forEach(function (btn) {
    btn.onclick = function () {
      if (hanjaRound.checked) return;
      hanjaRound.picked = btn.getAttribute('data-pick');
      renderPractice();
    };
  });
  const check = document.getElementById('hanja-check');
  if (check) check.onclick = function () {
    if (!hanjaRound.picked || hanjaRound.checked) return;
    hanjaRound.checked = true;
    if (session.mode === 'hanja-pick-root') hanjaRound.ok = hanjaRound.picked === q.answerChar;
    else hanjaRound.ok = hanjaRound.picked === q.answerWordId;
    const first = sessionRecord();
    if (hanjaRound.ok && first) {
      srsRecordSeen({ panel: 'hanja-roots', itemId: q.mistakeId, prompt: { mode: session.mode, token: session.order[session.index] }, answer: session.mode === 'hanja-pick-root' ? q.answerChar : q.answerWordId });
    }
    if (!hanjaRound.ok && first) {
      const hrToken = session.order[session.index];
      recordMistake(q.mistakeId, 'recognition', null, hanjaRound.picked, session.mode === 'hanja-pick-root' ? q.answerChar : q.answerWordId, {
        panel: 'hanja-roots', itemId: q.mistakeId,
        prompt: { mode: session.mode, token: hrToken },
        answer: session.mode === 'hanja-pick-root' ? q.answerChar : q.answerWordId
      });
    }
    const fb = document.getElementById('hanja-result');
    if (fb) fb.innerHTML = hanjaExerciseFeedbackHTML(q, hanjaRound);
    renderPractice();
  };
  const next = document.getElementById('hanja-next');
  if (next) next.onclick = function () { sessionNext(); };
  if (hanjaRound.checked) {
    const fb = document.getElementById('hanja-result');
    if (fb && !fb.innerHTML) fb.innerHTML = hanjaExerciseFeedbackHTML(q, hanjaRound);
  }
}
function hanjaExerciseFeedbackHTML(q, round) {
  let extra = '';
  if (session && session.mode === 'hanja-pick-word' && q) {
    const answer = (q.options || []).find(function (w) { return w && w.id === q.answerWordId; });
    if (answer && answer.ko) extra = '<p>'+koTextHTML(answer.ko)+'</p>';
  } else if (session && session.mode === 'hanja-pick-root' && q && q.word && q.word.ko) {
    extra = '<p>'+koTextHTML(q.word.ko)+'</p>';
  }
  if (!round.ok && session && session.mode === 'hanja-pick-root' && q && q.answerChar) {
    extra = '<p class="hanja-correct">'+esc(t('correctAnswer'))+uiColon()+'<span class="badge hanja">'+esc(q.answerChar)+'</span></p>' + extra;
  }
  return resultBarHTML(round.ok) + extra;
}
function vocabForGrade(grade) {
  const items = gradedVocab && gradedVocab.items;
  if (!Array.isArray(items)) return [];
  return items.filter(function (row) { return row.grade === grade; });
}
function vocabById(id) {
  const items = gradedVocab && gradedVocab.items;
  if (!Array.isArray(items)) return null;
  return items.find(function (row) { return row.id === id; }) || null;
}
function imageWordById(id) {
  const rows = imageManifest && imageManifest.images;
  if (!Array.isArray(rows)) return null;
  return rows.find(function (row) { return row.id === id; }) || null;
}
function imageWordsForGrade(grade) {
  const rows = imageManifest && imageManifest.images;
  if (!Array.isArray(rows)) return [];
  return rows.filter(function (row) { return row.grade === grade; });
}
function newModeCount(mode, grade) {
  if (isImageMode(mode)) return imageWordsForGrade(grade).length;
  if (mode === 'listen-meaning' || mode === 'spelling' || mode === 'flashcard') return vocabForGrade(grade).length;
  return 0;
}
function spellVariantFor(item, index) {
  const cycle = ['fill', 'assemble', 'full'];
  let variant = cycle[index % cycle.length];
  if (variant === 'fill' && Array.from(item.headwordKo || '').length < 2) variant = 'full';
  return variant;
}
function spellToken(item, variant) { return variant + '|' + item.id; }
function parseSpellToken(token) {
  const text = String(token || '');
  const cut = text.indexOf('|');
  if (cut < 0) return { variant: 'full', id: text, token: text };
  return { variant: text.slice(0, cut), id: text.slice(cut + 1), token: text };
}
function newModeTokens(mode, grade) {
  if (isImageMode(mode)) return imageWordsForGrade(grade).map(function (row) { return row.id; });
  const rows = vocabForGrade(grade);
  if (mode === 'spelling') {
    return rows.map(function (item, index) { return spellToken(item, spellVariantFor(item, index)); });
  }
  return rows.map(function (item) { return item.id; });
}
function newModeMistakeId(mode, key) {
  if (mode === 'spelling') return 'spell:' + key;
  if (mode === 'pic-word') return 'picword:' + key;
  if (mode === 'pic-word-reverse') return 'picwordrev:' + key;
  if (mode === 'listen-meaning') return 'listenmean:' + key;
  if (mode === 'flashcard') return 'flash:' + key;
  return '';
}
function findNewModeMistakeId(mistakeId) {
  if (typeof mistakeId !== 'string') return null;
  const table = [
    ['picword:', 'pic-word'],
    ['picwordrev:', 'pic-word-reverse'],
    ['listenmean:', 'listen-meaning'],
    ['spell:', 'spelling'],
    ['flash:', 'flashcard']
  ];
  for (const pair of table) {
    if (mistakeId.indexOf(pair[0]) === 0) return { mode: pair[1], key: mistakeId.slice(pair[0].length), mistakeId: mistakeId };
  }
  return null;
}
function newModeReviewItem(row) {
  const parsed = row.mode === 'spelling' ? parseSpellToken(row.key) : { id: row.key, variant: '' };
  const item = vocabById(parsed.id);
  if (!item) return null;
  const shell = reviewShell(item.headwordKo || '', item.glossZh || '');
  shell.id = row.mistakeId;
  shell.source = row.mode;
  shell.sample = true;
  return shell;
}
function newModeItemData(mode, key) {
  if (mode === 'spelling') {
    const parsed = parseSpellToken(key);
    return { variant: parsed.variant, token: parsed.token, item: vocabById(parsed.id) };
  }
  return { variant: '', token: key, item: vocabById(key) || imageWordById(key) };
}
function vocabCount(grade) {
  const items = gradedVocab && gradedVocab.items;
  if (!Array.isArray(items)) return 0;
  return items.filter(function (row) { return row.grade === grade && row.topikVerified !== true; }).length;
}
function fetchJsonOk(url) {
  return fetch(url).then(function (res) {
    if (!res || !res.ok) return null;
    return res.json();
  }).catch(function () { return null; });
}
function loadGradedPack() {
  packStatus = 'loading';
  readingStatus = 'loading';
  imageStatus = 'loading';
  return Promise.all([
    fetchJsonOk(siteAsset('data/krdict-graded-300/graded-exercises-pack.json')),
    fetchJsonOk(siteAsset('data/krdict-graded-300/graded-vocab-300.json')),
    fetchJsonOk(siteAsset('data/hangil-reading-55/hangil-text-mcq.json')),
    fetchJsonOk(siteAsset('data/practice-modes-20261128/image-manifest.json')),
    fetchJsonOk(siteAsset('data/practice-modes-20261128/practice-modes-pack.json')),
    fetchJsonOk(siteAsset('data/hangil-reading-55/explanations-zh.json'))
  ]).then(function (rows) {
    if (!rows[0] || !rows[1] || !Array.isArray(rows[0].choice)) {
      gradedPack = null;
      gradedVocab = null;
      packStatus = 'error';
    } else {
      gradedPack = rows[0];
      gradedVocab = rows[1];
      packStatus = 'ready';
    }
    if (!rows[2] || !Array.isArray(rows[2].items) || !rows[2].items.length) {
      readingPack = null;
      readingStatus = 'error';
    } else {
      readingPack = rows[2];
      // 中文解析放在单独文件里（原题文件保持不变），按题目 id 合并；没加载到就回落到原文说明
      const zhNotes = rows[5] && rows[5].explanationsZh;
      if (zhNotes) readingPack.items.forEach(function (row) { if (zhNotes[row.id]) row.explanationZh = zhNotes[row.id]; });
      readingStatus = 'ready';
    }
    if (rows[3] && Array.isArray(rows[3].images) && Array.isArray(rows[3].skipped)) {
      imageManifest = rows[3];
      imageStatus = 'ready';
    } else {
      imageManifest = null;
      imageStatus = 'error';
    }
    practiceModesPack = rows[4] || null;
    if (practiceModesPack && practiceModesPack.modeConfig && practiceModesPack.modeConfig.timedMatch && practiceModesPack.modeConfig.timedMatch.seconds) {
      matchTimedSeconds = practiceModesPack.modeConfig.timedMatch.seconds;
    }
  }).catch(function () {
    gradedPack = null;
    gradedVocab = null;
    readingPack = null;
    imageManifest = null;
    practiceModesPack = null;
    packStatus = 'error';
    readingStatus = 'error';
    imageStatus = 'error';
  });
}
function reviewShell(ko, zh) {
  return {
    ko: ko || '',
    zh: zh || '',
    en: zh || '',
    hanja: '',
    register: 'daily',
    topic: 'expression',
    category: 'expression',
    difficulty: 0,
    sample: true
  };
}
function gradedTileReviewItem(item) {
  const row = reviewShell(item.meaningHintZh || '', item.promptZh || '');
  row.id = 'tile:' + item.id;
  row.source = 'tile';
  return row;
}
function gradedMatchReviewItem(item) {
  const row = reviewShell(
    (item.left || []).map(function (side) { return side.textKo; }).join(' · '),
    (item.right || []).map(function (side) { return side.textZh; }).join(' · ')
  );
  row.id = 'match:' + item.id;
  row.source = 'match';
  return row;
}
function gradedChoiceReviewItem(item) {
  const row = reviewShell(item.targetKo || '', item.promptZh || '');
  row.id = 'choice:' + item.id;
  row.source = 'choice';
  return row;
}
function gradedDictationReviewItem(item) {
  const row = reviewShell(item.meaningHintZh || '', item.promptZh || '');
  row.id = 'dict:' + item.id;
  row.source = 'dictation';
  return row;
}
function findGradedMatchByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('match:') !== 0 || id.indexOf(',') >= 0) return null;
  return gradedById('match', id.slice(6));
}
function findGradedChoiceByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('choice:') !== 0) return null;
  return gradedById('choice', id.slice(7));
}
function findGradedDictationByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('dict:') !== 0) return null;
  return gradedById('dictation', id.slice(5));
}
function readingItems() {
  const rows = readingPack && readingPack.items;
  return Array.isArray(rows) ? rows : [];
}
function readingById(id) {
  return readingItems().find(function (row) { return row.id === id; }) || null;
}
function findReadingByMistakeId(id) {
  if (typeof id !== 'string' || id.indexOf('reading:') !== 0) return null;
  return readingById(id.slice(8));
}
function readingReviewItem(item) {
  const row = reviewShell(item.contextKo || '', '');
  row.id = 'reading:' + item.id;
  row.ko = item.contextKo || item.promptKo || '';
  row.zh = '';
  row.en = '';
  row.source = 'reading';
  return row;
}
function readingButtonLabel() {
  if (readingStatus === 'ready') return t('readingGrade') + ' · ' + readingItems().length;
  if (readingStatus === 'loading') return t('readingGrade') + ' · …';
  return t('readingGrade');
}
function startGradedSession(mode, ids, thenPlan) {
  const first = gradedById(packKeyForMode(mode), ids[0]);
  draftLevel = (first && first.grade) || draftLevel || 'beginner';
  practiceMode = mode;
  quiz = null;
  tileRound = null;
  matchRound = null;
  gex = null;
  dictAttempt = null;
  choiceRound = null;
  gradedTileRound = null;
  gradedMatchRound = null;
  readingRound = null;
  practiceHold = null;
  session = {
    mode: mode,
    level: draftLevel,
    graded: true,
    order: ids.slice(),
    total: ids.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
function startNewModeReview(mode, keys, thenPlan) {
  const first = newModeItemData(mode, keys[0]);
  draftLevel = (first.item && first.item.grade) || draftLevel || 'beginner';
  practiceMode = mode;
  quiz = null;
  setupPane = null;
  practiceHold = null;
  resetPracticeRounds();
  session = {
    mode: mode,
    level: draftLevel,
    graded: true,
    order: keys.slice(),
    total: keys.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question',
    fromDue: true,
    thenPlan: thenPlan || emptyReviewPlan()
  };
  showPanel('practice');
}
function renderGradedChoice() {
  const body = document.getElementById('practice-body');
  const item = gradedById('choice', session.order[session.index]);
  if (!body || !item) return;
  if (!choiceRound || choiceRound.id !== item.id) {
    choiceRound = { id: item.id, picked: null, checked: false, ok: false, order: shuffleCopy(item.options.map(function (opt) { return opt.id; })) };
  }
  const options = choiceRound.order.map(function (id) {
    return item.options.find(function (opt) { return opt.id === id; });
  }).filter(Boolean);
  body.innerHTML = '<div class="card practice-question"><h3>'+esc(t('sub_choice'))+'</h3>'
    + '<p>'+esc(gradedPromptText(item))+'</p>'
    + '<div id="question-stem" data-ko="'+esc(item.targetKo || '')+'">'+koBigHTML(item.targetKo || '')+'</div>'
    + (item.contextKo ? '<p class="ko-example-sentence">'+koTextHTML(item.contextKo)+'</p>' : '')
    + '<div class="row" id="choice-options">'
    + options.map(function (opt) {
        const on = choiceRound.picked === opt.id;
        const mark = choiceRound.checked ? (opt.id === item.answerOptionId ? ' correct' : (on ? ' wrong' : '')) : '';
        return '<button type="button" class="btn '+(on ? '' : 'secondary')+' choice-opt'+mark+'" data-choice="'+esc(opt.id)+'"'+(choiceRound.checked ? ' disabled' : '')+'>'+esc(choiceOptionText(opt))+'</button>';
      }).join('')
    + '</div><div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="choice-check"'+(choiceRound.picked && !choiceRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (choiceRound.checked ? '<button type="button" class="btn" id="choice-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="choice-result" role="status" aria-live="polite"></div></div>';
  body.querySelectorAll('.choice-opt').forEach(function (btn) {
    btn.onclick = function () {
      if (choiceRound.checked) return;
      choiceRound.picked = btn.getAttribute('data-choice');
      renderPractice();
    };
  });
  const check = document.getElementById('choice-check');
  if (check) check.onclick = function () {
    if (!choiceRound.picked || choiceRound.checked) return;
    choiceRound.checked = true;
    choiceRound.ok = choiceRound.picked === item.answerOptionId;
    const first = sessionRecord();
    kbFx(choiceRound.ok, first); if (first) practiceAnswer(choiceRound.ok, 'choice:' + item.id, 'recognition', null, choiceRound.picked, '', {
      panel: 'practice', itemId: 'choice:' + item.id, prompt: { kind: 'choice', id: item.id }, answer: item.answerOptionId
    });
    renderPractice();
  };
  const next = document.getElementById('choice-next');
  if (next) next.onclick = sessionNext;
  if (choiceRound.checked) {
    const result = document.getElementById('choice-result');
    const answerOpt = item.options.find(function (opt) { return opt.id === item.answerOptionId; });
    const askHtml = '<div class="row" style="margin-top:6px">' + askAiButtonHTML(askAiPromptForWord(item.targetKo || item.contextKo || '', answerOpt ? choiceOptionText(answerOpt) : '')) + '</div>';
    result.innerHTML = '<p class="'+(choiceRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(choiceRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + (answerOpt ? '<p class="choice-answer">'+(choiceRound.ok ? '' : esc(t('correctAnswer'))+uiColon())+'<strong>'+esc(choiceOptionText(answerOpt))+'</strong></p>' : '')
      + (item.explanationKo ? '<p class="muted">'+koTextHTML(item.explanationKo)+'</p>' : '');
    result.insertAdjacentHTML('beforeend', askHtml);
  }
}
function renderReading() {
  const body = document.getElementById('practice-body');
  if (!body || !session || currentPanel !== 'practice' || session.mode !== 'reading') return;
  const item = readingById(session.order[session.index]);
  if (!item) return;
  if (!readingRound || readingRound.id !== item.id) {
    readingRound = { id: item.id, picked: null, checked: false, ok: false, order: shuffleCopy(item.options.map(function (opt) { return opt.id; })) };
  }
  const options = readingRound.order.map(function (id) {
    return item.options.find(function (opt) { return opt.id === id; });
  }).filter(Boolean);
  body.innerHTML = '<div class="card practice-question" id="reading-card"><h3>'+esc(t('readingGrade'))+'</h3>'
    + '<div id="question-stem" data-ko="'+esc(item.contextKo || '')+'">'+koBigHTML(item.contextKo || '')+'</div>'
    + '<p id="reading-prompt">'+koTextHTML(item.promptKo || '')+'</p>'
    + '<div class="choices" id="choice-options">'
    + options.map(function (opt) {
        const on = readingRound.picked === opt.id;
        const label = opt.text || '';
        const mark = readingRound.checked ? (opt.id === item.answerOptionId ? ' correct' : (on ? ' wrong' : '')) : '';
        return '<span class="ko-speak-row"><button type="button" class="btn '+(on ? '' : 'secondary')+' choice-opt'+mark+'" data-choice="'+esc(opt.id)+'"'+(readingRound.checked ? ' disabled' : '')+'>'+esc(label)+'</button>'+glossSpeakBtnHTML(label)+'</span>';
      }).join('')
    + '</div><div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="choice-check"'+(readingRound.picked && !readingRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (readingRound.checked ? '<button type="button" class="btn" id="choice-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="choice-result" role="status" aria-live="polite"></div></div>';
  body.querySelectorAll('.choice-opt').forEach(function (btn) {
    btn.onclick = function () {
      if (readingRound.checked) return;
      readingRound.picked = btn.getAttribute('data-choice');
      renderPractice();
    };
  });
  const check = document.getElementById('choice-check');
  if (check) check.onclick = function () {
    if (!readingRound.picked || readingRound.checked) return;
    readingRound.checked = true;
    readingRound.ok = readingRound.picked === item.answerOptionId;
    const first = sessionRecord();
    kbFx(readingRound.ok, first); if (first) practiceAnswer(readingRound.ok, 'reading:' + item.id, 'recognition', null, readingRound.picked, '', {
      panel: 'practice', itemId: 'reading:' + item.id, prompt: { kind: 'reading', id: item.id }, answer: item.answerOptionId
    });
    renderPractice();
  };
  const next = document.getElementById('choice-next');
  if (next) next.onclick = sessionNext;
  if (readingRound.checked) {
    const result = document.getElementById('choice-result');
    const note = readingExplanationText(item);
    const noteIsZh = (state.uiLang || 'zh') === 'zh' && !!item.explanationZh;
    result.innerHTML = '<p class="'+(readingRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(readingRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + (note ? '<p class="muted">'+(noteIsZh ? esc(note) : koTextHTML(note))+'</p>' : '');
  }
}
function renderGradedTile() {
  const body = document.getElementById('practice-body');
  const item = gradedById('tile', session.order[session.index]);
  if (!body || !item) return;
  if (!gradedTileRound || gradedTileRound.id !== item.id) {
    gradedTileRound = { id: item.id, bank: shuffleCopy(item.tiles.map(function (tile) { return tile.id; })), picked: [], checked: false, ok: false };
  }
  const tileById = {};
  item.tiles.forEach(function (tile) { tileById[tile.id] = tile.text; });
  body.innerHTML = '<div class="card"><h3>'+esc(t('sub_tiles'))+'</h3>'
    + '<p>'+esc(gradedPromptText(item))+'</p>'
    + '<p><strong>'+esc(gradedGlossForUi(item.vocabId, item.meaningHintZh))+'</strong></p>'
    + '<div class="tile-answer">'+gradedTileRound.picked.map(function (id) {
        const tok = tileById[id] || '';
        return '<span class="ko-speak-row"><button type="button" class="btn tile" data-picked="'+esc(id)+'">'+esc(tok)+'</button>'+glossSpeakBtnHTML(tok)+'</span>';
      }).join('')+'</div>'
    + '<div class="tile-bank">'+gradedTileRound.bank.filter(function (id) { return gradedTileRound.picked.indexOf(id) < 0; }).map(function (id) {
        const tok = tileById[id] || '';
        return '<span class="ko-speak-row"><button type="button" class="btn secondary tile" data-tile="'+esc(id)+'">'+esc(tok)+'</button>'+glossSpeakBtnHTML(tok)+'</span>';
      }).join('')+'</div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="tile-check"'+(gradedTileRound.picked.length && !gradedTileRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (gradedTileRound.checked ? '<button type="button" class="btn" id="tile-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="tile-result" role="status" aria-live="polite"></div></div>';
  body.querySelectorAll('[data-tile]').forEach(function (btn) {
    btn.onclick = function () {
      if (gradedTileRound.checked) return;
      gradedTileRound.picked.push(btn.getAttribute('data-tile'));
      renderPractice();
    };
  });
  body.querySelectorAll('[data-picked]').forEach(function (btn) {
    btn.onclick = function () {
      if (gradedTileRound.checked) return;
      const id = btn.getAttribute('data-picked');
      gradedTileRound.picked = gradedTileRound.picked.filter(function (picked) { return picked !== id; });
      renderPractice();
    };
  });
  document.getElementById('tile-check').onclick = function () {
    if (gradedTileRound.checked || !gradedTileRound.picked.length) return;
    gradedTileRound.checked = true;
    gradedTileRound.ok = gradedTileRound.picked.join(',') === item.answerTokenIds.join(',');
    const first = sessionRecord();
    kbFx(gradedTileRound.ok, first); if (first) practiceAnswer(gradedTileRound.ok, 'tile:' + item.id, 'spelling', null, gradedTileRound.picked.join(' '), '', {
      panel: 'practice', itemId: 'tile:' + item.id, prompt: { kind: 'tile', id: item.id }, answer: item.targetKo || ''
    });
    renderPractice();
  };
  const next = document.getElementById('tile-next');
  if (next) next.onclick = sessionNext;
  if (gradedTileRound.checked) {
    document.getElementById('tile-result').innerHTML = '<p class="'+(gradedTileRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(gradedTileRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + '<p class="muted">'+esc(item.nonMatchingFeedbackZh || '')+'</p>';
  }
}
function startGradedMatchTimer(item) {
  stopMatchTimer();
  if (!gradedMatchRound || !gradedMatchRound.timed || gradedMatchRound.checked) return;
  matchTimerId = setInterval(function () {
    if (!gradedMatchRound || gradedMatchRound.checked) { stopMatchTimer(); return; }
    const left = Math.max(0, Math.ceil((gradedMatchRound.deadline - Date.now()) / 1000));
    const timer = document.getElementById('match-timer');
    if (timer) {
      timer.textContent = t('matchTimeLeft') + ' ' + left + 's';
      timer.setAttribute('data-seconds', String(left));
      timer.classList.toggle('low', left <= 10);
    }
    if (left <= 0) {
      stopMatchTimer();
      gradedMatchRound.checked = true;
      gradedMatchRound.ok = false;
      gradedMatchRound.timedOut = true;
      const first = sessionRecord();
      if (first) recordMistake('match:' + item.id, 'recognition', null, '', '', {
        panel: 'practice', itemId: 'match:' + item.id, prompt: { kind: 'match', id: item.id }, answer: item.id
      });
      renderPractice();
    }
  }, 200);
}
function renderGradedMatch() {
  const body = document.getElementById('practice-body');
  const item = gradedById('match', session.order[session.index]);
  if (!body || !item) return;
  if (!gradedMatchRound || gradedMatchRound.id !== item.id || (gradedMatchRound.timed !== matchTimed && !gradedMatchRound.checked)) {
    stopMatchTimer();
    gradedMatchRound = {
      id: item.id,
      left: shuffleCopy(item.left.map(function (side) { return side.id; })),
      right: shuffleCopy(item.right.map(function (side) { return side.id; })),
      links: [],
      selL: null,
      selR: null,
      checked: false,
      ok: false,
      timed: matchTimed,
      timedOut: false,
      deadline: matchTimed ? Date.now() + Math.max(1, matchTimedSeconds) * 1000 : 0
    };
  }
  const leftText = {};
  const rightText = {};
  item.left.forEach(function (side) { leftText[side.id] = side.textKo; });
  item.right.forEach(function (side) { rightText[side.id] = choiceOptionText({ entryId: side.vocabId, textZh: side.textZh }); });
  function linked(id) { return gradedMatchRound.links.some(function (pair) { return pair.l === id || pair.r === id; }); }
  function col(side, ids, labels) {
    return ids.map(function (id) {
      const on = linked(id);
      const sel = (side === 'l' ? gradedMatchRound.selL : gradedMatchRound.selR) === id;
      const label = labels[id] || '';
      const speak = side === 'l' && label ? glossSpeakBtnHTML(label) : '';
      return '<span class="ko-speak-row match-row"><button type="button" class="btn secondary match-item'+(on ? ' linked' : '')+(sel ? ' selected' : '')+(gradedMatchRound.timedOut && !on ? ' match-timeout' : '')+'" data-side="'+side+'" data-id="'+esc(id)+'"'+(gradedMatchRound.checked ? ' disabled' : '')+'>'+esc(label)+'</button>'+speak+'</span>';
    }).join('');
  }
  const ready = gradedMatchRound.links.length === item.left.length && !gradedMatchRound.checked;
  const secondsLeft = gradedMatchRound.timed && !gradedMatchRound.checked
    ? Math.max(0, Math.ceil((gradedMatchRound.deadline - Date.now()) / 1000))
    : 0;
  const timedText = gradedMatchRound.timed
    ? '<div class="row match-timer-row"><span id="match-timer" class="match-timer'+(secondsLeft <= 10 ? ' low' : '')+'" role="timer" aria-live="off" data-seconds="'+secondsLeft+'">'+esc(t('matchTimeLeft'))+' '+secondsLeft+'s</span></div>'
    : '';
  body.innerHTML = '<div class="card" id="graded-match-card" data-timed="'+(gradedMatchRound.timed ? '1' : '0')+'"><h3>'+esc(t('sub_match'))+'</h3>'
    + '<p>'+esc(gradedPromptText(item))+'</p>'
    + '<div class="row"><button type="button" class="btn '+(gradedMatchRound.timed ? '' : 'secondary')+'" id="match-timed-toggle" aria-pressed="'+(gradedMatchRound.timed ? 'true' : 'false')+'">'+esc(t('matchTimed'))+'</button>'
    + (gradedMatchRound.timed ? '<span class="muted">'+esc(tf('matchLimitInfo', { n: matchTimedSeconds }))+'</span>' : '')+'</div>'
    + timedText
    + '<div class="match-board"><div class="match-col">'+col('l', gradedMatchRound.left, leftText)+'</div>'
    + '<div class="match-col">'+col('r', gradedMatchRound.right, rightText)+'</div></div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="match-check"'+(ready ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (gradedMatchRound.checked ? '<button type="button" class="btn" id="match-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="match-result" role="status" aria-live="polite"></div></div>';
  startGradedMatchTimer(item);
  document.getElementById('match-timed-toggle').onclick = function () {
    matchTimed = !gradedMatchRound.timed;
    gradedMatchRound = null;
    stopMatchTimer();
    renderPractice();
  };
  body.querySelectorAll('.match-item').forEach(function (btn) {
    btn.onclick = function () {
      if (gradedMatchRound.checked) return;
      const id = btn.getAttribute('data-id');
      if (btn.getAttribute('data-side') === 'l') gradedMatchRound.selL = id;
      else gradedMatchRound.selR = id;
      if (gradedMatchRound.selL && gradedMatchRound.selR) {
        const l = gradedMatchRound.selL;
        const r = gradedMatchRound.selR;
        gradedMatchRound.links = gradedMatchRound.links.filter(function (pair) { return pair.l !== l && pair.r !== r; });
        gradedMatchRound.links.push({ l: l, r: r });
        gradedMatchRound.selL = null;
        gradedMatchRound.selR = null;
      }
      renderPractice();
    };
  });
  document.getElementById('match-check').onclick = function () {
    if (gradedMatchRound.checked || gradedMatchRound.links.length !== item.left.length) return;
    const expected = {};
    item.answerPairs.forEach(function (pair) { expected[pair.leftId] = pair.rightId; });
    gradedMatchRound.checked = true;
    gradedMatchRound.ok = gradedMatchRound.links.every(function (pair) { return expected[pair.l] === pair.r; });
    stopMatchTimer();
    const first = sessionRecord();
    kbFx(gradedMatchRound.ok, first); if (first) practiceAnswer(gradedMatchRound.ok, 'match:' + item.id, 'recognition', null, '', '', {
      panel: 'practice', itemId: 'match:' + item.id, prompt: { kind: 'match', id: item.id }, answer: item.id
    });
    renderPractice();
  };
  const next = document.getElementById('match-next');
  if (next) next.onclick = sessionNext;
  if (gradedMatchRound.checked) {
    document.getElementById('match-result').innerHTML = '<p class="'+(gradedMatchRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(gradedMatchRound.timedOut ? t('matchTimeUp') : (gradedMatchRound.ok ? t('correct') : t('incorrect')))+'</p>';
  }
}
function renderGradedDictation() {
  const el = document.getElementById('dictation-mount');
  const item = gradedById('dictation', session.order[session.index]);
  if (!el || !item) return;
  const answered = dictAttempt && dictAttempt.id === item.id;
  el.innerHTML = '<div class="card"><h3>'+esc(t('nav_dictation'))+'</h3>'
    + '<p>'+esc(gradedPromptText(item))+'</p>'
    + '<p><strong>'+esc(gradedGlossForUi(item.vocabId, item.meaningHintZh))+'</strong></p>'
    + '<div class="row"><button type="button" class="btn accent" id="d-play">🔊 '+esc(t('play'))+'</button></div>'
    + '<div class="field"><label>'+esc(t('typeKorean'))+'</label>'
    + '<input id="d-input" class="dict-input" autocomplete="off" value="'+esc(dictDraft)+'"></div>'
    + '<button type="button" class="btn block" id="d-submit"'+(dictDraft.trim() && !answered ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (answered ? '<button type="button" class="btn" id="d-next-session">'+esc(t('tileNext'))+'</button>' : '')
    + '<div id="d-feedback" role="status" aria-live="polite"></div></div>';
  const play = function () { speakKo(item.speechTextKo); };
  document.getElementById('d-play').onclick = play;
  const input = document.getElementById('d-input');
  input.oninput = function () {
    dictDraft = input.value;
    const submit = document.getElementById('d-submit');
    if (submit) submit.disabled = !dictDraft.trim() || !!(dictAttempt && dictAttempt.id === item.id);
  };
  document.getElementById('d-submit').onclick = function () {
    if (dictAttempt && dictAttempt.id === item.id) return;
    const val = input.value;
    if (!String(val || '').trim()) return;
    const ok = (item.acceptedAnswersKo || []).some(function (answer) { return normalizeAnswer(answer) === normalizeAnswer(val); });
    const first = sessionRecord();
    dictAttempt = { id: item.id, ok: ok };
    kbFx(ok, first); if (first) practiceAnswer(ok, 'dict:' + item.id, 'listening', null, val, '', {
      panel: 'practice', itemId: 'dict:' + item.id, prompt: { kind: 'dict', id: item.id }, answer: item.ko || ''
    });
    renderPractice();
  };
  const next = document.getElementById('d-next-session');
  if (next) next.onclick = sessionNext;
  if (answered) {
    document.getElementById('d-feedback').innerHTML = '<p class="'+(dictAttempt.ok ? 'result-ok' : 'result-bad')+'">'+esc(dictAttempt.ok ? t('correct') : t('incorrect'))+'</p>';
  }
}
function listenDistractorIds(item) {
  const pool = vocabForGrade(item.grade);
  const used = new Set([item.glossZh]);
  const candidates = [];
  shuffleCopy(pool).forEach(function (row) {
    if (!row || row.id === item.id || used.has(row.glossZh)) return;
    used.add(row.glossZh);
    candidates.push(row);
  });
  function sharesTag(row) {
    const tags = row.semanticTags || [];
    return (item.semanticTags || []).some(function (tag) { return tags.indexOf(tag) >= 0; });
  }
  const same = shuffleCopy(candidates.filter(sharesTag));
  const other = shuffleCopy(candidates.filter(function (row) { return !sharesTag(row); }));
  return same.concat(other).slice(0, 3).map(function (row) { return row.id; });
}
function pictureOptionIds(item) {
  return shuffleCopy([item.id].concat(item.distractorIds || []));
}
function renderPicWord() {
  const body = document.getElementById('practice-body');
  const item = imageWordById(session.order[session.index]);
  if (!body || !item) return;
  if (!picRound || picRound.id !== item.id) {
    picRound = { id: item.id, picked: null, checked: false, ok: false, order: pictureOptionIds(item) };
  }
  const options = picRound.order.map(function (id) { return imageWordById(id); }).filter(Boolean);
  body.innerHTML = '<div class="card practice-question" id="pic-word-card" data-pic-word-id="'+esc(item.id)+'">'
    + '<h3>'+esc(t('pmPicWord'))+'</h3>'
    + '<p class="muted">'+esc(t('picHint'))+'</p>'
    + '<div id="question-stem" data-ko="'+esc(item.headwordKo)+'">'+koBigHTML(item.headwordKo)+'</div>'
    + '<div class="row"><button type="button" class="btn accent" id="pic-play">🔊 '+esc(t('play'))+'</button></div>'
    + '<div class="pic-grid" id="pic-options">'
    + options.map(function (opt) {
        const on = picRound.picked === opt.id;
        return '<button type="button" class="btn pic-opt '+(on ? '' : 'secondary')+'" data-word-id="'+esc(opt.id)+'"'+(picRound.checked ? ' disabled' : '')+' aria-pressed="'+(on ? 'true' : 'false')+'">'
          + '<img src="'+esc(siteAsset(opt.file))+'" alt="'+esc(t('picOptionAlt'))+'" loading="eager" decoding="async">'
          + '</button>';
      }).join('')
    + '</div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="pic-check"'+(picRound.picked && !picRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (picRound.checked ? '<button type="button" class="btn" id="pic-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="pic-result" role="status" aria-live="polite"></div></div>';
  document.getElementById('pic-play').onclick = function () { speakKo(item.pronunciationKo || item.headwordKo); };
  body.querySelectorAll('.pic-opt').forEach(function (btn) {
    btn.onclick = function () {
      if (picRound.checked) return;
      picRound.picked = btn.getAttribute('data-word-id');
      renderPractice();
    };
  });
  document.getElementById('pic-check').onclick = function () {
    if (!picRound.picked || picRound.checked) return;
    picRound.checked = true;
    picRound.ok = picRound.picked === item.id;
    const first = sessionRecord();
    kbFx(picRound.ok, first); if (first) practiceAnswer(picRound.ok, newModeMistakeId('pic-word', item.id), 'recognition', null, picRound.picked, item.id, {
      panel: 'practice', itemId: newModeMistakeId('pic-word', item.id), prompt: { kind: 'pic-word', id: item.id }, answer: item.id
    });
    renderPractice();
  };
  const next = document.getElementById('pic-next');
  if (next) next.onclick = sessionNext;
  if (picRound.checked) {
    document.getElementById('pic-result').innerHTML = '<p class="'+(picRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(picRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + '<p><strong>'+esc(t('correctAnswer'))+':</strong> '+koTextHTML(item.headwordKo)+' · '+esc(gradedGlossForUi(item.id, item.glossZh))+'</p>'
      + (item.exampleKo ? '<p class="ko-example-sentence">'+koTextHTML(item.exampleKo)+'</p>' : '');
  }
}
function renderPicWordReverse() {
  const body = document.getElementById('practice-body');
  const item = imageWordById(session.order[session.index]);
  if (!body || !item) return;
  if (!picReverseRound || picReverseRound.id !== item.id) {
    picReverseRound = { id: item.id, picked: null, checked: false, ok: false, order: pictureOptionIds(item) };
  }
  const options = picReverseRound.order.map(function (id) { return imageWordById(id); }).filter(Boolean);
  body.innerHTML = '<div class="card practice-question" id="pic-reverse-card" data-pic-word-id="'+esc(item.id)+'">'
    + '<h3>'+esc(t('pmPicReverse'))+'</h3>'
    + '<p class="muted">'+esc(t('picReverseHint'))+'</p>'
    + '<img class="pic-prompt" id="pic-prompt" src="'+esc(siteAsset(item.file))+'" alt="'+esc(t('picPromptAlt'))+'">'
    + '<div class="choices" id="word-options" style="margin-top:8px">'
    + options.map(function (opt) {
        const on = picReverseRound.picked === opt.id;
        return '<span class="ko-speak-row"><button type="button" class="btn '+(on ? '' : 'secondary')+' word-opt" data-word-id="'+esc(opt.id)+'"'+(picReverseRound.checked ? ' disabled' : '')+'>'+esc(opt.headwordKo)+'</button>'+glossSpeakBtnHTML(opt.headwordKo)+'</span>';
      }).join('')
    + '</div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="picrev-check"'+(picReverseRound.picked && !picReverseRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (picReverseRound.checked ? '<button type="button" class="btn" id="picrev-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="picrev-result" role="status" aria-live="polite"></div></div>';
  body.querySelectorAll('.word-opt').forEach(function (btn) {
    btn.onclick = function () {
      if (picReverseRound.checked) return;
      picReverseRound.picked = btn.getAttribute('data-word-id');
      renderPractice();
    };
  });
  document.getElementById('picrev-check').onclick = function () {
    if (!picReverseRound.picked || picReverseRound.checked) return;
    picReverseRound.checked = true;
    picReverseRound.ok = picReverseRound.picked === item.id;
    const first = sessionRecord();
    kbFx(picReverseRound.ok, first); if (first) practiceAnswer(picReverseRound.ok, newModeMistakeId('pic-word-reverse', item.id), 'recognition', null, picReverseRound.picked, item.id, {
      panel: 'practice', itemId: newModeMistakeId('pic-word-reverse', item.id), prompt: { kind: 'pic-word-reverse', id: item.id }, answer: item.id
    });
    renderPractice();
  };
  const next = document.getElementById('picrev-next');
  if (next) next.onclick = sessionNext;
  if (picReverseRound.checked) {
    document.getElementById('picrev-result').innerHTML = '<p class="'+(picReverseRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(picReverseRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + '<p><strong>'+esc(t('correctAnswer'))+':</strong> '+koTextHTML(item.headwordKo)+' · '+esc(gradedGlossForUi(item.id, item.glossZh))+'</p>'
      + (item.exampleKo ? '<p class="ko-example-sentence">'+koTextHTML(item.exampleKo)+'</p>' : '');
  }
}
function renderListenMeaning() {
  const body = document.getElementById('practice-body');
  const item = vocabById(session.order[session.index]);
  if (!body || !item) return;
  if (!listenRound || listenRound.id !== item.id) {
    listenRound = { id: item.id, picked: null, checked: false, ok: false, order: shuffleCopy([item.id].concat(listenDistractorIds(item))) };
  }
  const options = listenRound.order.map(function (id) { return vocabById(id); }).filter(Boolean);
  body.innerHTML = '<div class="card practice-question" id="listen-card" data-listen-id="'+esc(item.id)+'">'
    + '<h3>'+esc(t('pmListenMeaning'))+'</h3>'
    + '<p class="muted">'+esc(t('listenHint'))+'</p>'
    + '<div class="row"><button type="button" class="btn accent" id="listen-play">🔊 '+esc(t('listenPlay'))+'</button></div>'
    + '<div class="choices" id="gloss-options" style="margin-top:8px">'
    + options.map(function (opt) {
        const on = listenRound.picked === opt.id;
        return '<button type="button" class="btn '+(on ? '' : 'secondary')+' gloss-opt" data-word-id="'+esc(opt.id)+'"'+(listenRound.checked ? ' disabled' : '')+'>'+esc(gradedGlossForUi(opt.id, opt.glossZh))+'</button>';
      }).join('')
    + '</div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="listen-check"'+(listenRound.picked && !listenRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (listenRound.checked ? '<button type="button" class="btn" id="listen-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="listen-result" role="status" aria-live="polite"></div></div>';
  document.getElementById('listen-play').onclick = function () { speakKo(item.pronunciationKo || item.headwordKo); };
  body.querySelectorAll('.gloss-opt').forEach(function (btn) {
    btn.onclick = function () {
      if (listenRound.checked) return;
      listenRound.picked = btn.getAttribute('data-word-id');
      renderPractice();
    };
  });
  document.getElementById('listen-check').onclick = function () {
    if (!listenRound.picked || listenRound.checked) return;
    listenRound.checked = true;
    listenRound.ok = listenRound.picked === item.id;
    const first = sessionRecord();
    kbFx(listenRound.ok, first); if (first) practiceAnswer(listenRound.ok, newModeMistakeId('listen-meaning', item.id), 'listening', null, listenRound.picked, item.id, {
      panel: 'practice', itemId: newModeMistakeId('listen-meaning', item.id), prompt: { kind: 'listen-meaning', id: item.id }, answer: item.id
    });
    renderPractice();
  };
  const next = document.getElementById('listen-next');
  if (next) next.onclick = sessionNext;
  if (listenRound.checked) {
    document.getElementById('listen-result').innerHTML = '<p class="'+(listenRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(listenRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + '<p>'+koTextHTML(item.headwordKo)+' · '+esc(gradedGlossForUi(item.id, item.glossZh))+'</p>'
      + (item.exampleKo ? '<p class="ko-example-sentence">'+koTextHTML(item.exampleKo)+'</p>' : '');
  }
}
function renderSpelling() {
  const body = document.getElementById('practice-body');
  const token = session.order[session.index];
  const parsed = parseSpellToken(token);
  const item = vocabById(parsed.id);
  if (!body || !item) return;
  if (!spellRound || spellRound.token !== token) {
    const variant = parsed.variant;
    const chars = Array.from(item.headwordKo || '');
    spellRound = {
      token: token,
      id: item.id,
      variant: variant,
      item: item,
      chars: chars,
      missingIndex: variant === 'fill' ? Math.max(0, chars.length - 1) : -1,
      picked: [],
      bank: shuffleCopy(chars.map(function (text, index) { return { index: index, text: text }; })),
      checked: false,
      ok: false,
      typed: ''
    };
    spellDraft = '';
  }
  const variantLabel = spellRound.variant === 'fill' ? t('spellFill') : (spellRound.variant === 'assemble' ? t('spellAssemble') : t('spellFull'));
  let prompt = '';
  let control = '';
  if (spellRound.variant === 'fill') {
    const visible = spellRound.chars.map(function (ch, index) { return index === spellRound.missingIndex ? '<span class="spell-blank" id="spell-blank">＿</span>' : esc(ch); }).join('');
    prompt = '<p class="ko-big spell-prompt" id="spell-prompt">'+visible+'</p>'
      + '<div class="field"><label>'+esc(t('spellMissing'))+'</label>'
      + '<input id="spell-input" class="dict-input" autocomplete="off" value="'+esc(spellDraft)+'" placeholder="'+esc(t('spellTypeSyllable'))+'"></div>';
  } else if (spellRound.variant === 'assemble') {
    prompt = '<div class="spell-answer" id="spell-answer">'+spellRound.picked.map(function (index) {
      const ch = spellRound.chars[index];
      return '<span class="ko-speak-row"><button type="button" class="btn tile" data-spell-picked="'+index+'">'+esc(ch)+'</button>'+glossSpeakBtnHTML(ch)+'</span>';
    }).join('')+'</div>'
      + '<div class="tile-bank" id="spell-bank">'+spellRound.bank.filter(function (tile) {
        return spellRound.picked.indexOf(tile.index) < 0;
      }).map(function (tile) {
        return '<span class="ko-speak-row"><button type="button" class="btn secondary tile" data-spell-tile="'+tile.index+'">'+esc(tile.text)+'</button>'+glossSpeakBtnHTML(tile.text)+'</span>';
      }).join('')+'</div>';
  } else {
    prompt = '<div class="field"><label>'+esc(t('spellTypeWord'))+'</label>'
      + '<input id="spell-input" class="dict-input" autocomplete="off" value="'+esc(spellDraft)+'" placeholder="'+esc(t('spellTypeWord'))+'"></div>';
  }
  const ready = spellRound.variant === 'assemble'
    ? spellRound.picked.length === spellRound.chars.length
    : !!String(spellDraft || '').trim();
  body.innerHTML = '<div class="card practice-question" id="spell-card" data-spell-variant="'+esc(spellRound.variant)+'" data-spell-id="'+esc(item.id)+'">'
    + '<h3>'+esc(t('pmSpelling'))+' · '+esc(variantLabel)+'</h3>'
    + '<p><strong>'+esc(gradedGlossForUi(item.id, item.glossZh))+'</strong></p>'
    + prompt
    + '<div class="row" style="margin-top:8px"><button type="button" class="btn accent" id="spell-play">🔊 '+esc(t('play'))+'</button></div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="spell-check"'+(!spellRound.checked && ready ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (spellRound.checked ? '<button type="button" class="btn" id="spell-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="spell-result" role="status" aria-live="polite"></div></div>';
  document.getElementById('spell-play').onclick = function () { speakKo(item.pronunciationKo || item.headwordKo); };
  const input = document.getElementById('spell-input');
  if (input) {
    input.oninput = function () {
      spellDraft = input.value;
      spellRound.typed = input.value;
      const submit = document.getElementById('spell-check');
      if (submit) submit.disabled = !String(spellDraft || '').trim() || spellRound.checked;
    };
  }
  body.querySelectorAll('[data-spell-tile]').forEach(function (btn) {
    btn.onclick = function () {
      if (spellRound.checked) return;
      spellRound.picked.push(Number(btn.getAttribute('data-spell-tile')));
      renderPractice();
    };
  });
  body.querySelectorAll('[data-spell-picked]').forEach(function (btn) {
    btn.onclick = function () {
      if (spellRound.checked) return;
      const index = Number(btn.getAttribute('data-spell-picked'));
      spellRound.picked = spellRound.picked.filter(function (value) { return value !== index; });
      renderPractice();
    };
  });
  document.getElementById('spell-check').onclick = function () {
    if (spellRound.checked) return;
    let typed = '';
    let ok = false;
    if (spellRound.variant === 'assemble') {
      if (spellRound.picked.length !== spellRound.chars.length) return;
      const answer = spellRound.picked.map(function (index) { return spellRound.chars[index]; }).join('');
      typed = answer;
      ok = answer === item.headwordKo;
    } else {
      typed = input ? input.value : spellDraft;
      if (!String(typed || '').trim()) return;
      if (spellRound.variant === 'fill') {
        const missing = spellRound.chars[spellRound.missingIndex] || '';
        ok = normalizeAnswer(typed) === normalizeAnswer(missing) || normalizeAnswer(typed) === normalizeAnswer(item.headwordKo);
      } else {
        ok = normalizeAnswer(typed) === normalizeAnswer(item.headwordKo);
      }
    }
    spellRound.checked = true;
    spellRound.ok = ok;
    spellRound.typed = typed;
    const first = sessionRecord();
    kbFx(ok, first); if (first) practiceAnswer(ok, newModeMistakeId('spelling', spellRound.token), 'spelling', null, typed, item.headwordKo, {
      panel: 'practice', itemId: newModeMistakeId('spelling', spellRound.token), prompt: { kind: 'spelling-vocab', token: spellRound.token, id: item.id }, answer: item.headwordKo
    });
    renderPractice();
  };
  const next = document.getElementById('spell-next');
  if (next) next.onclick = sessionNext;
  if (spellRound.checked) {
    document.getElementById('spell-result').innerHTML = '<p class="'+(spellRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(spellRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + '<p><strong>'+esc(t('correctAnswer'))+':</strong> '+koTextHTML(item.headwordKo)+'</p>'
      + (item.exampleKo ? '<p class="ko-example-sentence">'+koTextHTML(item.exampleKo)+'</p>' : '');
  }
}
function requeueFlashcard(id) {
  if (!session) return;
  session.order.push(id);
  session.total = session.order.length;
}
function renderFlashcard() {
  const body = document.getElementById('practice-body');
  const item = vocabById(session.order[session.index]);
  if (!body || !item) return;
  if (!flashRound || flashRound.id !== item.id) {
    flashRound = { id: item.id, checked: false, ok: false, requeued: false, typed: '' };
    flashDraft = '';
  }
  const known = flashRound.checked && flashRound.ok;
  body.innerHTML = '<div class="card practice-question" id="flash-card" data-flash-id="'+esc(item.id)+'">'
    + '<h3>'+esc(t('pmFlashcard'))+'</h3>'
    + '<p class="muted">'+esc(t('flashHint'))+'</p>'
    + '<p class="ko-big flash-gloss" id="flash-gloss">'+esc(gradedGlossForUi(item.id, item.glossZh))+'</p>'
    + '<div class="field"><label>'+esc(t('typeKorean'))+'</label>'
    + '<input id="flash-input" class="dict-input" autocomplete="off" value="'+esc(flashDraft)+'"'+(flashRound.checked ? ' disabled' : '')+'></div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="flash-check"'+(flashDraft.trim() && !flashRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (!flashRound.checked ? '<button type="button" class="btn secondary" id="flash-known">'+esc(t('flashKnown'))+'</button>'
      + '<button type="button" class="btn ghost" id="flash-unknown">'+esc(t('flashUnknown'))+'</button>' : '')
    + (flashRound.checked ? '<button type="button" class="btn" id="flash-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="flash-result" role="status" aria-live="polite"></div></div>';
  const input = document.getElementById('flash-input');
  if (input) {
    input.oninput = function () {
      flashDraft = input.value;
      const submit = document.getElementById('flash-check');
      if (submit) submit.disabled = !flashDraft.trim() || flashRound.checked;
    };
  }
  const finish = function (ok, typed) {
    if (flashRound.checked) return;
    flashRound.checked = true;
    flashRound.ok = ok;
    flashRound.typed = typed || '';
    if (sessionRecord() && ok) srsRecordSeen({ panel: 'practice', itemId: newModeMistakeId('flashcard', item.id), prompt: { kind: 'flashcard', id: item.id }, answer: item.headwordKo });
    if (!ok) {
      recordMistake(newModeMistakeId('flashcard', item.id), 'recognition', null, typed || '', item.headwordKo, {
        panel: 'practice', itemId: newModeMistakeId('flashcard', item.id), prompt: { kind: 'flashcard', id: item.id }, answer: item.headwordKo
      });
      if (!flashRound.requeued) {
        flashRound.requeued = true;
        requeueFlashcard(item.id);
      }
    }
    renderPractice();
  };
  document.getElementById('flash-check').onclick = function () {
    if (flashRound.checked) return;
    const typed = input ? input.value : flashDraft;
    if (!String(typed || '').trim()) return;
    finish(normalizeAnswer(typed) === normalizeAnswer(item.headwordKo), typed);
  };
  const knownBtn = document.getElementById('flash-known');
  if (knownBtn) knownBtn.onclick = function () { finish(true, flashDraft); };
  const unknownBtn = document.getElementById('flash-unknown');
  if (unknownBtn) unknownBtn.onclick = function () { finish(false, ''); };
  const next = document.getElementById('flash-next');
  if (next) next.onclick = sessionNext;
  if (flashRound.checked) {
    document.getElementById('flash-result').innerHTML = '<p class="'+(flashRound.ok ? 'result-ok' : 'result-bad')+'">'+esc(flashRound.ok ? t('correct') : t('incorrect'))+'</p>'
      + '<p><strong>'+esc(t('correctAnswer'))+':</strong> '+koTextHTML(item.headwordKo)+'</p>'
      + (!flashRound.ok ? '<p class="muted">'+esc(t('flashRequeued'))+'</p>' : '');
  }
}
let videoStudy = { cues: null, meta: null, show: { ko: true, zh: true, en: true }, failed: false };
let videoStudyLoadPromise = null;
function ensureVideoCaptionDefaults() {
  if (!videoStudy.show || typeof videoStudy.show !== 'object') videoStudy.show = { ko: true, zh: true, en: true };
  if (videoStudy.show.ko === undefined || videoStudy.show.ko === null) videoStudy.show.ko = true;
  if (videoStudy.show.zh === undefined || videoStudy.show.zh === null) videoStudy.show.zh = true;
  if (videoStudy.show.en === undefined || videoStudy.show.en === null) videoStudy.show.en = true;
}
function ensureVideoStudyMeta() {
  if (videoStudy.meta) return Promise.resolve(videoStudy.meta);
  if (videoStudyLoadPromise) return videoStudyLoadPromise;
  videoStudyLoadPromise = fetchJsonOk(siteAsset('data/videos/nmk-18863/nmk-18863-verified-cues.json')).then(function (data) {
    if (!data || !Array.isArray(data.cues) || !data.cues.length) return null;
    videoStudy.meta = data;
    videoStudy.cues = data.cues;
    return data;
  }).finally(function () {
    if (!videoStudy.meta) videoStudyLoadPromise = null;
  });
  return videoStudyLoadPromise;
}
function videoDataLoadFailedHTML() {
  return '<div class="card"><p class="result-bad">'+esc(t('videoDataLoadFailed'))+'</p>'
    + '<p class="dict-credit">'+esc(t('dictCreditBefore'))
    + ' <a href="https://krdict.korean.go.kr/" target="_blank" rel="noopener noreferrer">국립국어원 《한국어기초사전》</a>'
    + esc(t('dictCreditAfter'))+'</p></div>';
}
const SCENE3D_ASSET_V = '20270101a';
let scene3dController = null;
let scene3dImportPromise = null;
let scene3dDataPromise = null;

function disposeScene3d() {
  if (scene3dController) {
    scene3dController.dispose();
    scene3dController = null;
  }
}

function scene3dApi() {
  return {
    t: tf,
    romanizeHangul: romanizeHangul,
    speakKo: speakKo,
    glossSpeakBtnHTML: glossSpeakBtnHTML,
    installKoSpeakDelegation: installKoSpeakDelegation,
    siteAsset: siteAsset,
    escape: esc,
    getUiLang: function () { return state.uiLang; },
    storageGet: function (key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    storageSet: function (key, val) { try { localStorage.setItem(key, val); } catch (e) { /* ignore */ } },
  };
}

function renderScene3d() {
  const el = document.getElementById('panel-3d');
  if (!el) return;
  disposeScene3d();
  el.innerHTML = '<div class="card scene3d-shell"><h2>'+esc(t('scene3dTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('scene3dLead'))+'</p>'
    +'<div class="chip-row" role="tablist">'
    +'<button type="button" class="chip active" data-scene3d-scene="syllable" role="tab" aria-pressed="true">'+esc(t('scene3dTabSyllable'))+'</button>'
    +'<button type="button" class="chip" data-scene3d-scene="street" role="tab" aria-pressed="false">'+esc(t('scene3dTabStreet'))+'</button>'
    +'<button type="button" class="chip" data-scene3d-scene="hanja" role="tab" aria-pressed="false">'+esc(t('scene3dTabHanja'))+'</button>'
    +'</div>'
    +'<p id="scene3d-progress" class="muted"></p>'
    +'<div id="scene3d-stage" class="scene3d-stage"><canvas id="scene3d-canvas" role="img" aria-label="'+esc(t('scene3dTitle'))+'"></canvas></div>'
    +'<div id="scene3d-fallback" class="scene3d-fallback" hidden></div>'
    +'<div id="scene3d-detail" class="scene3d-detail card soft"></div>'
    +'<div class="row" id="scene3d-syllable-actions">'
    +'<button type="button" class="btn secondary" id="scene3d-clear-slots">'+esc(t('scene3dClearBtn'))+'</button>'
    +'<button type="button" class="btn" id="scene3d-next-lesson">'+esc(t('scene3dNextLesson'))+'</button>'
    +'</div></div>';

  function mountScene3dFallback() {
    const fb = el.querySelector('#scene3d-fallback');
    const stage = el.querySelector('#scene3d-stage');
    if (stage) stage.hidden = true;
    const act = el.querySelector('#scene3d-syllable-actions');
    if (act) act.hidden = true;
    if (!fb) return;
    fb.hidden = false;
    ensureScene3dData().then(function (pack) {
      if (currentPanel !== '3d') return;
      ensureScene3dModule().then(function (mod) {
        if (currentPanel !== '3d') return;
        fb.innerHTML = mod.buildScene3dFallbackHTML(pack, scene3dApi());
        if (typeof mod.mountSeoulFallback === 'function') mod.mountSeoulFallback(fb, scene3dApi());
        installKoSpeakDelegation();
      });
    });
  }

  // 减少动效时仍显示 3D（镜头瞬切、无待机动画）；无 WebGL 或上下文丢失时才降级为卡片。
  ensureScene3dModule().then(function (mod) {
    if (currentPanel !== '3d') return;
    const api3d = scene3dApi();
    api3d.fallback = mountScene3dFallback;
    scene3dController = mod.createScene3D(el, api3d);
    if (!scene3dController || typeof scene3dController.dispose !== 'function' || scene3dController.failed) {
      mountScene3dFallback();
    }
  }).catch(function () { mountScene3dFallback(); });
}

function ensureScene3dData() {
  if (!scene3dDataPromise) {
    scene3dDataPromise = Promise.all([
      fetch(siteAsset('data/scene3d/syllable-lessons.json')).then(function (r) { return r.ok ? r.json() : null; }),
      fetch(siteAsset('data/scene3d/words.json')).then(function (r) { return r.ok ? r.json() : null; }),
    ]).then(function (rows) {
      return { lessons: (rows[0] && rows[0].lessons) || [], places: (rows[1] && rows[1].places) || [] };
    });
  }
  return scene3dDataPromise;
}

function ensureScene3dModule() {
  if (!scene3dImportPromise) {
    scene3dImportPromise = import(siteAsset('scene3d/scene3d-panel.mjs?v=' + SCENE3D_ASSET_V));
  }
  return scene3dImportPromise;
}

function renderTopikMock() {
  const el = document.getElementById('panel-topik-mock');
  if (!el) return;
  const api = window.__topikMock;
  if (api && typeof api.mount === 'function') {
    api.mount(el);
    return;
  }
  el.innerHTML = '<div class="card"><p class="muted">…</p></div>';
  const tick = () => {
    if (currentPanel !== 'topik-mock') return;
    const retry = window.__topikMock;
    if (retry && typeof retry.mount === 'function') retry.mount(el);
    else setTimeout(tick, 50);
  };
  setTimeout(tick, 50);
}
/* 造句听写：模块脚本、样式和题库都在第一次打开这个面板时才加载（首页冷启动不请求）。 */
let sentenceLabApi = null;
let sentenceLabLoading = null;
let sentenceLabFocusId = '';
function ensureSentenceLabCss() {
  if (document.getElementById('sentence-lab-css')) return;
  const link = document.createElement('link');
  link.id = 'sentence-lab-css';
  link.rel = 'stylesheet';
  link.href = siteAsset('sentence-lab.css?v=20261212b');
  document.head.appendChild(link);
}
function renderSentenceLab() {
  const el = document.getElementById('panel-sentence-lab');
  if (!el) return;
  ensureSentenceLabCss();
  const focusId = sentenceLabFocusId;
  sentenceLabFocusId = '';
  const deps = {
    esc: esc,
    uiLang: function () { return state.uiLang || 'zh'; },
    onAnswer: function (ev) { recordPanelAnswer(ev); },
    base: siteAsset(''),
    focusItemId: focusId,
  };
  if (!sentenceLabLoading) {
    el.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">…</p></div>';
    sentenceLabLoading = import(siteAsset('sentence-lab.mjs?v=20270101a')).catch(function (e) { sentenceLabLoading = null; throw e; });
  }
  sentenceLabLoading.then(function (mod) {
    if (currentPanel !== 'sentence-lab') return;
    sentenceLabApi = mod.mountSentenceLab(el, deps);
    window.__sentenceLab = sentenceLabApi;
  }).catch(function (e) {
    console.warn('sentence lab load failed', e);
    el.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">'+esc(t('loadFailed') !== 'loadFailed' ? t('loadFailed') : '加载失败，请刷新重试。')+'</p></div>';
  });
}
/* 情景对话：模块脚本、样式和题库都在第一次打开这个面板时才加载（首页冷启动不请求）。 */
let dialoguesApi = null;
let dialoguesLoading = null;
let dialoguesFocusId = '';
function ensureDialoguesCss() {
  if (document.getElementById('dialogues-panel-css')) return;
  const link = document.createElement('link');
  link.id = 'dialogues-panel-css';
  link.rel = 'stylesheet';
  link.href = siteAsset('dialogues-panel.css?v=20261212c');
  document.head.appendChild(link);
}
function renderDialogues() {
  const el = document.getElementById('panel-dialogues');
  if (!el) return;
  ensureDialoguesCss();
  if (dialoguesApi && typeof dialoguesApi.stop === 'function') { try { dialoguesApi.stop(false); } catch (e) { /* ignore */ } }
  const focusId = dialoguesFocusId;
  dialoguesFocusId = '';
  const deps = {
    esc: esc,
    uiLang: function () { return state.uiLang || 'zh'; },
    onAnswer: function (ev) { recordPanelAnswer(ev); },
    base: siteAsset(''),
    focusItemId: focusId,
  };
  if (!dialoguesLoading) {
    el.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">…</p></div>';
    dialoguesLoading = import(siteAsset('dialogues-panel.mjs?v=20270101a')).catch(function (e) { dialoguesLoading = null; throw e; });
  }
  dialoguesLoading.then(function (mod) {
    if (currentPanel !== 'dialogues') return;
    dialoguesApi = mod.mountDialogues(el, deps);
    window.__dialogues = dialoguesApi;
  }).catch(function (e) {
    console.warn('dialogues load failed', e);
    el.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">'+esc(t('loadFailed') !== 'loadFailed' ? t('loadFailed') : '加载失败，请刷新重试。')+'</p></div>';
  });
}
/* 在韩生存速查卡包：模块脚本、样式和卡包都在第一次打开这个面板时才加载（首页冷启动不请求）。 */
let survivalApi = null;
let survivalLoading = null;
function ensureSurvivalCss() {
  if (document.getElementById('survival-cards-css')) return;
  const link = document.createElement('link');
  link.id = 'survival-cards-css';
  link.rel = 'stylesheet';
  link.href = siteAsset('survival-cards.css?v=20261212d');
  document.head.appendChild(link);
}
function renderSurvivalCards() {
  const el = document.getElementById('panel-survival-cards');
  if (!el) return;
  ensureSurvivalCss();
  if (survivalApi && typeof survivalApi.stop === 'function') { try { survivalApi.stop(); } catch (e) { /* ignore */ } }
  const deps = {
    esc: esc,
    uiLang: function () { return state.uiLang || 'zh'; },
    base: siteAsset(''),
  };
  if (!survivalLoading) {
    el.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">…</p></div>';
    survivalLoading = import(siteAsset('survival-cards.mjs?v=20270101a')).catch(function (e) { survivalLoading = null; throw e; });
  }
  survivalLoading.then(function (mod) {
    if (currentPanel !== 'survival-cards') return;
    survivalApi = mod.mountSurvivalCards(el, deps);
    window.__survivalCards = survivalApi;
  }).catch(function (e) {
    console.warn('survival cards load failed', e);
    el.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">'+esc(t('loadFailed') !== 'loadFailed' ? t('loadFailed') : '加载失败，请刷新重试。')+'</p></div>';
  });
}
function renderVideo() {
  const el = document.getElementById('panel-video');
  if (!el) return;
  ensureVideoCaptionDefaults();
  if (videoStudy.meta) {
    paintVideo(el);
    return;
  }
  el.innerHTML = '<div class="card"><p class="muted">…</p></div>';
  ensureVideoStudyMeta().then(function (data) {
    if (currentPanel !== 'video') return;
    if (!data) {
      el.innerHTML = videoDataLoadFailedHTML();
      return;
    }
    if (!videoStudy.meta) {
      videoStudy.meta = data;
      videoStudy.cues = data.cues || [];
    }
    paintVideo(el);
  });
}
function paintVideo(el) {
  const meta = videoStudy.meta;
  const cues = videoStudy.cues || [];
  const base = 'data/videos/nmk-18863/';
  el.innerHTML = '<div class="card"><h2>'+esc(state.uiLang === 'zh' ? (meta.titleZh || meta.titleKo || '') : (state.uiLang === 'ko' ? (meta.titleKo || meta.titleEn || '') : (meta.titleEn || meta.titleKo || '')))+'</h2>'
    + '<p>'+koTextHTML(meta.titleKo || '')+'</p>'
    + '<p class="muted">'+esc(meta.titleEn || '')+'</p>'
    + '<p>3:22 · '+esc(state.uiLang === 'ko' ? '문화·심화 보조 자료 (TOPIK 공식 등급 아님)' : state.uiLang === 'en' ? 'Culture · advanced support (not an official TOPIK level)' : (meta.levelLabel || ''))+'</p>'
    + '<video id="study-video" class="study-video" controls playsinline preload="metadata" src="'+esc(meta.officialMediaUrl || '')+'">'
    + '<track kind="subtitles" srclang="ko" label="한국어" src="'+esc(siteAsset(base + 'nmk-18863.ko.vtt'))+'">'
    + '<track kind="subtitles" srclang="zh" label="'+(state.uiLang === 'ko' ? '중국어' : state.uiLang === 'en' ? 'Chinese' : '中文')+'" src="'+esc(siteAsset(base + 'nmk-18863.zh.vtt'))+'">'
    + '<track kind="subtitles" srclang="en" label="English" src="'+esc(siteAsset(base + 'nmk-18863.en.vtt'))+'">'
    + '</video>'
    + '<p id="video-fallback" class="result-bad"'+(videoStudy.failed ? '' : ' hidden')+'>'+esc(t('videoFallback'))+'</p>'
    + '<div class="row" style="margin-top:8px">'
    + '<label class="chip"><input type="checkbox" id="cap-ko" checked> '+(state.uiLang === 'ko' ? '한국어' : state.uiLang === 'en' ? 'Korean' : '韩语')+'</label>'
    + '<label class="chip"><input type="checkbox" id="cap-zh" checked> '+(state.uiLang === 'ko' ? '중국어' : state.uiLang === 'en' ? 'Chinese' : '中文')+'</label>'
    + '<label class="chip"><input type="checkbox" id="cap-en" checked> '+(state.uiLang === 'ko' ? '영어' : state.uiLang === 'en' ? 'English' : '英语')+'</label>'
    + '</div>'
    + '<div class="row"><span class="muted">'+esc(t('videoSpeed'))+'</span>'
    + '<button type="button" class="btn secondary" data-rate="0.75">0.75x</button>'
    + '<button type="button" class="btn secondary" data-rate="1">1x</button>'
    + '<button type="button" class="btn secondary" data-rate="1.25">1.25x</button>'
    + '<button type="button" class="btn" id="cue-replay">'+esc(t('videoReplay'))+'</button>'
    + '</div>'
    + '<div class="card cue-now" id="cue-now"></div>'
    + '<div class="cue-list" id="cue-list"></div>'
    + '<p class="dict-credit">'+esc(meta.license && meta.license.attribution || '국립중앙박물관 · 공공누리 제1유형(KOGL1)')
    + ' · <a href="'+esc(meta.license && meta.license.url || 'https://www.kogl.or.kr/info/licenseType1.do')+'" target="_blank" rel="noopener noreferrer">KOGL1</a>'
    + ' · <a class="source-link" href="'+esc(meta.sourcePage || '')+'" target="_blank" rel="noopener noreferrer">'+esc(meta.sourcePage || '')+'</a></p>'
    + '</div>';
  const video = document.getElementById('study-video');
  video.addEventListener('error', function () {
    videoStudy.failed = true;
    const note = document.getElementById('video-fallback');
    if (note) note.hidden = false;
  });
  video.addEventListener('timeupdate', function () { highlightCue(video.currentTime); });
  ['ko', 'zh', 'en'].forEach(function (lang) {
    const box = document.getElementById('cap-' + lang);
    box.checked = videoStudy.show[lang] !== false;
    box.onchange = function () {
      videoStudy.show[lang] = box.checked;
      paintCueList();
      highlightCue(video.currentTime || 0);
      applyCaptionVisibility();
    };
  });
  el.querySelectorAll('[data-rate]').forEach(function (btn) {
    btn.onclick = function () { video.playbackRate = Number(btn.getAttribute('data-rate')); };
  });
  document.getElementById('cue-replay').onclick = function () {
    const cue = currentCue(video.currentTime || 0) || cues[0];
    if (!cue) return;
    video.currentTime = cue.startMs / 1000;
    const played = video.play();
    if (played && played.catch) played.catch(function () {});
  };
  paintCueList();
  highlightCue(0);
}
function currentCue(seconds) {
  const ms = seconds * 1000;
  const cues = videoStudy.cues || [];
  let found = null;
  cues.forEach(function (cue) { if (ms >= cue.startMs && ms < cue.endMs) found = cue; });
  return found;
}
function cueLine(text, lang) {
  const on = videoStudy.show[lang] !== false;
  if (lang === 'ko' && text) {
    return '<div class="'+(on ? '' : 'lang-off')+' ko-speak-row" data-lang="'+lang+'">'+esc(text)+glossSpeakBtnHTML(text)+'</div>';
  }
  return '<div class="'+(on ? '' : 'lang-off')+'" data-lang="'+lang+'">'+(lang === 'zh' && text && state.uiLang !== 'zh' ? '<span class="muted">'+(state.uiLang === 'ko' ? '중국어: ' : 'Chinese: ')+'</span><span lang="zh-CN">'+esc(text)+'</span>' : esc(text || ''))+'</div>';
}
function paintCueList() {
  const list = document.getElementById('cue-list');
  if (!list) return;
  list.innerHTML = (videoStudy.cues || []).map(function (cue, index) {
    return '<div class="cue-row" data-cue="'+index+'">'
      + cueLine(cue.ko, 'ko') + cueLine(cue.zh, 'zh') + cueLine(cue.en, 'en')
      + '<button type="button" class="btn ghost cue-read" data-cue="'+index+'">'+esc(t('videoRead'))+'</button></div>';
  }).join('');
  list.querySelectorAll('.cue-row').forEach(function (row) {
    row.onclick = function (event) {
      if (event.target && event.target.classList && event.target.classList.contains('cue-read')) return;
      const cue = videoStudy.cues[Number(row.getAttribute('data-cue'))];
      const video = document.getElementById('study-video');
      if (video && cue) video.currentTime = cue.startMs / 1000;
      highlightCue(cue.startMs / 1000);
    };
  });
  list.querySelectorAll('.cue-read').forEach(function (btn) {
    btn.onclick = function (event) {
      event.stopPropagation();
      const cue = videoStudy.cues[Number(btn.getAttribute('data-cue'))];
      if (cue) speakKo(cue.ko);
    };
  });
}
function applyCaptionVisibility() {
  document.querySelectorAll('#cue-list [data-lang], #cue-now [data-lang]').forEach(function (node) {
    node.classList.toggle('lang-off', videoStudy.show[node.getAttribute('data-lang')] === false);
  });
}
function highlightCue(seconds) {
  const cue = currentCue(seconds);
  const now = document.getElementById('cue-now');
  if (now) {
    now.innerHTML = cue ? (cueLine(cue.ko, 'ko') + cueLine(cue.zh, 'zh') + cueLine(cue.en, 'en')) : '';
  }
  document.querySelectorAll('#cue-list .cue-row').forEach(function (row) {
    const item = (videoStudy.cues || [])[Number(row.getAttribute('data-cue'))];
    row.classList.toggle('active', !!(cue && item && item.id === cue.id));
  });
  applyCaptionVisibility();
}
function verifiedTopikCount() { return 0; }
function ungradedPoolCount(mode) {
  const m = mode || practiceMode || 'tiles';
  if (m === 'tiles') return TILE_BANK.length;
  if (m === 'dictation') return PERSON_ITEMS.length;
  if (m === 'grammar') return GRAMMAR.length;
  if (m === 'quiz') return ALL_ITEMS.length;
  if (m === 'match') return matchTaskCount();
  return 0;
}
function dictGradeButtonLabel(grade) {
  const key = grade === 'intermediate' ? 'dictGradeIntermediate' : (grade === 'advanced' ? 'dictGradeAdvanced' : 'dictGradeBeginner');
  return t(key) + ' · ' + vocabCount(grade);
}
function readingCreditHTML() {
  const file = siteAsset('data/hangil-reading-55/LICENSE-HANGIL-MIT.txt');
  return esc(t('readingCreditBefore'))
    + ' <a href="https://github.com/itsdoubleem/Hangil_app" target="_blank" rel="noopener noreferrer">Hangil_app</a>'
    + esc(t('readingCreditMid'))
    + ' <a href="'+esc(file)+'" target="_blank" rel="noopener noreferrer">MIT</a>'
    + esc(t('readingCreditAfter'));
}
function shortCreditHTML() {
  const imageCredit = ' · <a href="https://openmoji.org/" target="_blank" rel="noopener noreferrer">OpenMoji</a>'
    + ' · <a href="'+esc(siteAsset('assets/practice-images/openmoji/LICENSE-CC-BY-SA-4.0.txt'))+'" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>';
  if (practiceMode === 'reading' || draftLevel === 'reading') {
    return '<a href="https://github.com/itsdoubleem/Hangil_app" target="_blank" rel="noopener noreferrer">Hangil_app</a>'
      + ' · <a href="https://opensource.org/license/mit" target="_blank" rel="noopener noreferrer">MIT</a>'
      + ' · '+esc(t('readingCreditShort')) + imageCredit;
  }
  return '<a href="https://krdict.korean.go.kr/" target="_blank" rel="noopener noreferrer">국립국어원 《한국어기초사전》</a>'
    + ' · <a href="https://creativecommons.org/licenses/by-sa/2.0/kr/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0 KR</a>' + imageCredit;
}
function levelBlockedHTML(level) {
  return '<div class="card"><h3>TOPIK '+esc(String(level))+'</h3>'
    + '<p>'+esc(t('gradeVerifiedCount'))+': <strong>0</strong></p>'
    + '<p class="muted">'+esc(t('levelEmpty'))+'</p></div>';
}
function matchPoolIdList() {
  const seen = {};
  const ids = [];
  ALL_ITEMS.forEach(function (it) {
    const label = matchMeaning(it);
    if (!label || seen[label]) return;
    seen[label] = 1;
    ids.push(it.id);
  });
  return ids;
}
function matchTaskCount() {
  return Math.floor(matchPoolIdList().length / 4);
}
function taskCountFor(mode) {
  if (isHanjaMode(mode)) return hanjaSessionTokens(mode).length;
  if (mode === 'grammar') return GRAMMAR.length;
  if (mode === 'reading' || draftLevel === 'reading') return readingStatus === 'ready' ? readingItems().length : 0;
  if (isNewMode(mode)) return isDictGrade(draftLevel) ? newModeCount(mode, draftLevel) : 0;
  if (isDictGrade(draftLevel)) return gradedItems(mode, draftLevel).length;
  if (draftLevel === 'ungraded') return ungradedPoolCount(mode);
  return 0;
}
function buildSessionOrder(mode) {
  if (isHanjaMode(mode)) return shuffleCopy(hanjaSessionTokens(mode)).slice(0, HANJA_ROUND_SIZE);
  if (mode === 'grammar') return GRAMMAR.map(function (item) { return item.id; });
  if (isNewMode(mode)) return isDictGrade(draftLevel) ? newModeTokens(mode, draftLevel) : [];
  if (mode === 'reading' || draftLevel === 'reading') {
    if (readingStatus !== 'ready') return [];
    return readingItems().map(function (item) { return item.id; });
  }
  if (isDictGrade(draftLevel)) return gradedItems(mode, draftLevel).map(function (item) { return item.id; });
  if (draftLevel !== 'ungraded') return [];
  if (mode === 'tiles') return TILE_BANK.map(function (_, i) { return i; });
  if (mode === 'dictation') return PERSON_ITEMS.map(function (it) { return it.id; });
  if (mode === 'match') {
    const ids = matchPoolIdList();
    const boards = [];
    for (let i = 0; i + 4 <= ids.length; i += 4) boards.push(ids.slice(i, i + 4));
    return boards;
  }
  return [];
}
function sessionRecord() {
  if (!session || session.phase !== 'question') return false;
  if (session.recorded[session.index]) return false;
  session.recorded[session.index] = true;
  session.done += 1;
  emitPracticeAnswer({ source: 'session', mode: session.mode });
  return true;
}
function resetPracticeRounds() {
  tileRound = null;
  matchRound = null;
  gex = null;
  dictAttempt = null;
  dictDraft = '';
  dictHide = true;
  choiceRound = null;
  gradedTileRound = null;
  gradedMatchRound = null;
  readingRound = null;
  picRound = null;
  picReverseRound = null;
  listenRound = null;
  spellRound = null;
  spellDraft = '';
  flashRound = null;
  flashDraft = '';
  hanjaRound = null;
  stopMatchTimer();
}
function stopMatchTimer() {
  if (matchTimerId) {
    clearInterval(matchTimerId);
    matchTimerId = null;
  }
}
function startPracticeSession(mode, level) {
  if (mode) practiceMode = mode;
  if (level) draftLevel = level;
  if (practiceMode === 'reading') draftLevel = 'reading';
  resetPracticeRounds();
  const order = buildSessionOrder(practiceMode);
  if (!order.length) {
    session = null;
    return false;
  }
  session = {
    mode: practiceMode,
    level: practiceMode === 'grammar' ? 'ungraded' : draftLevel,
    graded: practiceMode === 'reading' || (isDictGrade(draftLevel) && practiceMode !== 'grammar' && !isHanjaMode(practiceMode)),
    order: order,
    total: order.length,
    index: 0,
    done: 0,
    recorded: {},
    phase: 'question'
  };
  practiceHold = null;
  setupPane = null;
  quiz = null;
  return true;
}
function maybeStartColdSession() {
  if (bootSessionStarted || packStatus !== 'ready') return;
  if (currentPanel !== 'practice' || session || quiz || setupPane || practiceHold) return;
  bootSessionStarted = true;
  startPracticeSession(practiceMode || 'choice', draftLevel || 'beginner');
}
function practiceAgainRound() {
  practiceHold = null;
  startPracticeSession(practiceMode, draftLevel);
  renderPractice();
}
function finishOrChain(plan) {
  if (plan && planHasWork(plan)) {
    session = null;
    startDueReview(plan);
    return;
  }
  if (session) session.phase = 'done';
  practiceHold = 'done';
  renderPractice();
}
function sessionNext() {
  if (!session || !session.recorded[session.index]) return;
  resetPracticeRounds();
  if (session.reviewIndices) {
    const pos = session.reviewIndices.indexOf(session.index);
    const plan = session.thenPlan;
    if (pos < 0 || pos + 1 >= session.reviewIndices.length) {
      finishOrChain(plan);
      return;
    }
    session.index = session.reviewIndices[pos + 1];
  } else if (session.index + 1 >= session.total) {
    const plan = session.thenPlan || emptyReviewPlan();
    if (!session.thenPlan && session.thenWords) plan.words = session.thenWords.slice();
    finishOrChain(plan);
    return;
  } else session.index += 1;
  renderPractice();
}
function endSession() {
  session = null;
  setupPane = null;
  quiz = null;
  resetPracticeRounds();
  practiceHold = 'exited';
  renderPractice();
}
function progressHTML() {
  if (!session) return '';
  const total = session.total || 0;
  const done = session.done || 0;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return '<div class="session-progress" id="practice-quiz-progress"><span>'+esc(t('sessionProgress'))+'</span>'
    + '<div class="session-progress-track" role="progressbar" aria-label="'+esc(t('sessionProgress'))+'" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+done+'">'
    + '<div class="session-progress-fill" style="width:'+pct+'%"></div></div>'
    + '<strong>'+done+' / '+total+'</strong><span class="session-progress-pct">'+pct+'%</span></div>';
}
function countLineHTML(mode) {
  // Question totals live in the progress bar only; this line is kept for load errors.
  if (isHanjaMode(mode) && !hanjaSessionTokens(mode).length) return '<p class="muted">'+esc(t('hanjaPackError'))+'</p>';
  return '';
}
const GRADE_SHORT_KEYS = { beginner: 'gradeShortBeginner', intermediate: 'gradeShortIntermediate', advanced: 'gradeShortAdvanced' };
let practiceSourcesOpen = false;
let practiceMoreOpen = false;
function scopeButtonsHTML(mode) {
  // One short row: 初级 中级 高级 阅读 未分级 ?  (full label with counts stays in title / aria-label)
  let h = '<div class="practice-row practice-grades" role="group" aria-label="'+esc(t('levelPick'))+'">';
  DICT_GRADES.forEach(function (grade) {
    const on = draftLevel === grade && practiceMode !== 'reading';
    const full = dictGradeButtonLabel(grade);
    h += '<button type="button" data-grade="'+grade+'" class="btn'+(on ? ' active' : ' secondary')+'" aria-pressed="'+(on ? 'true' : 'false')+'" title="'+esc(full)+'" aria-label="'+esc(full)+'">'+esc(t(GRADE_SHORT_KEYS[grade]))+'</button>';
  });
  const onReading = draftLevel === 'reading' || practiceMode === 'reading';
  const readingFull = readingButtonLabel();
  h += '<button type="button" data-grade="reading" class="btn'+(onReading ? ' active' : ' secondary')+'" aria-pressed="'+(onReading ? 'true' : 'false')+'" title="'+esc(readingFull)+'" aria-label="'+esc(readingFull)+'">'+esc(t('gradeShortReading'))+'</button>';
  const poolMode = mode === 'reading' ? 'tiles' : mode;
  const poolN = ungradedPoolCount(poolMode);
  const onU = draftLevel === 'ungraded' && practiceMode !== 'reading';
  const ungradedFull = poolN ? (t('gradeNone') + ' · ' + poolN) : t('gradeNone');
  h += '<button type="button" data-level="ungraded" class="btn'+(onU ? ' active' : ' secondary')+'" aria-pressed="'+(onU ? 'true' : 'false')+'" title="'+esc(ungradedFull)+'" aria-label="'+esc(ungradedFull)+'">'+esc(t('gradeNone'))+'</button>';
  h += '<button type="button" class="btn ghost practice-help" id="practice-sources-toggle" aria-expanded="'+(practiceSourcesOpen ? 'true' : 'false')+'" aria-controls="practice-sources" title="'+esc(t('sourcesSummary'))+'" aria-label="'+esc(t('sourcesSummary'))+'">?</button>';
  h += '</div>';
  return h;
}
const PRACTICE_MODES = [
  ['choice', 'sub_choice'],
  ['pic-word', 'pmPicWord'],
  ['pic-word-reverse', 'pmPicReverse'],
  ['listen-meaning', 'pmListenMeaning'],
  ['spelling', 'pmSpelling'],
  ['flashcard', 'pmFlashcard'],
  ['tiles', 'sub_tiles'],
  ['match', 'sub_match'],
  ['dictation', 'nav_dictation'],
  ['grammar', 'nav_grammar'],
  ['reading', 'readingGrade'],
  ['hanja-pick-word', 'pmHanjaPickWord'],
  ['hanja-pick-root', 'pmHanjaPickRoot']
];
// Three chips are shown directly and everything else sits behind 更多.
// The current mode is always one of the three: if it is not a common one it takes the last common slot,
// so the row fits on one line at 375px without scrolling or cut-off buttons.
const PRACTICE_MODES_COMMON = ['choice', 'listen-meaning', 'spelling'];
const PRACTICE_MODES_VISIBLE = 3;
function practiceModeButtonHTML(pair, mode) {
  const on = mode === pair[0];
  return '<button type="button" role="tab" data-pmode="'+pair[0]+'" class="btn'+(on ? ' active' : ' secondary')+'" aria-selected="'+(on ? 'true' : 'false')+'">'+esc(t(pair[1]))+'</button>';
}
function modeButtonsHTML(mode) {
  const isCommon = PRACTICE_MODES_COMMON.indexOf(mode) >= 0;
  const keepCommon = PRACTICE_MODES_COMMON.slice(0, isCommon ? PRACTICE_MODES_VISIBLE : PRACTICE_MODES_VISIBLE - 1);
  const shown = PRACTICE_MODES.filter(function (pair) { return keepCommon.indexOf(pair[0]) >= 0 || pair[0] === mode; });
  const rest = PRACTICE_MODES.filter(function (pair) { return shown.indexOf(pair) < 0; });
  return '<div class="practice-row practice-modes" role="tablist">'
    + shown.map(function (pair) { return practiceModeButtonHTML(pair, mode); }).join('')
    + '<button type="button" class="btn secondary" id="practice-more-toggle" aria-expanded="'+(practiceMoreOpen ? 'true' : 'false')+'" aria-controls="practice-more-list">'+esc(t('moreModes'))+' '+(practiceMoreOpen ? '▴' : '▾')+'</button>'
    + '<div class="practice-more-list" id="practice-more-list"'+(practiceMoreOpen ? '' : ' hidden')+'>'
    + rest.map(function (pair) { return practiceModeButtonHTML(pair, mode); }).join('')
    + '<button type="button" class="btn ghost" id="pmode-quiz">'+esc(t('quizSecondary'))+'</button>'
    + '<button type="button" class="btn ghost" id="pmode-compose">'+esc(t('freeWriteOpen'))+'</button>'
    + '</div></div>';
}
function sourcesDetailsHTML(mode) {
  let levels = '';
  for (let n = 1; n <= 6; n++) {
    const on = draftLevel === String(n);
    levels += '<button type="button" data-level="'+n+'" class="btn'+(on ? ' active' : ' secondary')+'">TOPIK '+n+' · '+verifiedTopikCount()+'</button>';
  }
  const ungradedN = ungradedPoolCount(mode === 'reading' ? 'tiles' : mode);
  return '<div class="practice-sources" id="practice-sources"'+(practiceSourcesOpen ? '' : ' hidden')+'>'
    + '<p class="muted"><strong>'+esc(t('sourcesSummary'))+'</strong></p>'
    + '<p class="muted">'+esc(t('draftScopeNote'))+'</p>'
    + '<p class="muted">'+esc(t('dictGradeSource'))+'</p>'
    + '<p class="dict-credit">'+dictCreditHTML()+'</p>'
    + '<p class="muted">'+esc(t('readingNotice'))+'</p>'
    + '<p class="dict-credit">'+readingCreditHTML()+'</p>'
    + '<p class="muted">'+esc(t('imageCredit'))+'</p>'
    + '<p class="dict-credit" id="image-credit">'
    + '<a href="https://openmoji.org/" target="_blank" rel="noopener noreferrer">OpenMoji</a>'
    + ' · <a href="'+esc(siteAsset('assets/practice-images/openmoji/LICENSE-CC-BY-SA-4.0.txt'))+'" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>'
    + ' · <a href="'+esc(siteAsset('assets/practice-images/openmoji/ATTRIBUTION.md'))+'" target="_blank" rel="noopener noreferrer">'+esc(t('imageManifest'))+'</a>'
    + (imageManifest ? ' · '+esc(tf('imageSkipped', { n: (imageManifest.skipped || []).length })) : '')
    + '</p>'
    + '<p>'+esc(t('topikOfficialZero'))+'</p>'
    + '<div class="subnav level-bar">'+levels+'</div>'
    + '<p class="muted">'+esc(t('levelVerifiedNote'))+'</p>'
    + '<p>'+esc(t('gradeVerifiedCount'))+': 0</p>'
    + (draftLevel === 'ungraded' ? '<p class="muted">'+esc(t('levelUngradedNote'))+'</p><p>'+esc(t('gradeVerifiedCount'))+': 0 · '+esc(t('gradeNone'))+': '+ungradedN+'</p>' : '')
    + '</div>';
}
function practiceChromeHTML(mode) {
  const answering = session && session.phase === 'question';
  const showProgress = session && (session.phase === 'question' || session.phase === 'done');
  const topline = (showProgress || answering)
    ? '<div class="practice-topline">'
      + (answering ? '<div id="daily-goal-inline" class="daily-goal-inline" hidden></div>' : '')
      + (showProgress ? progressHTML() : '')
      + (answering ? '<button type="button" class="btn ghost" id="session-end">'+esc(t('sessionEnd'))+'</button>' : '')
      + '</div>'
    : '';
  const goalHome = isPracticeActiveForDailyGoal() ? '' : '<div id="daily-goal-home"></div>';
  const todayCard = '<div id="today-learning" class="card today-learning" role="region" aria-label="'+esc(t('todayTitle'))+'"></div>';
  const todayBelow = isPracticeActiveForDailyGoal() && todayExpanded !== true;
  return (todayBelow ? '' : todayCard)
    + goalHome + '<div class="card practice-toolbar">'
    + topline
    + scopeButtonsHTML(mode)
    + modeButtonsHTML(mode)
    + '<div class="practice-countline">'+countLineHTML(mode)+'</div>'
    + sourcesDetailsHTML(mode)
    + '</div><div id="practice-body"></div>'
    + (todayBelow ? todayCard : '')
    + '<p class="dict-credit practice-credit">'+shortCreditHTML()+'</p>';
}
function onPickMode(mode) {
  if (!mode) return;
  practiceMoreOpen = false;
  if (mode !== 'reading') lastDrillMode = mode;
  practiceMode = mode;
  if (isHanjaMode(mode)) draftLevel = 'hanja';
  else if (mode === 'reading') draftLevel = 'reading';
  else if (draftLevel === 'reading' || draftLevel === 'hanja') draftLevel = dictGrade || 'beginner';
  quiz = null;
  setupPane = null;
  practiceHold = null;
  if (isHanjaMode(mode)) {
    ensureHanjaPractice().then(function (ok) {
      if (!ok) { toast(t('hanjaPackError')); renderPractice(); return; }
      startPracticeSession(practiceMode, draftLevel);
      renderPractice();
    });
    return;
  }
  startPracticeSession(practiceMode, draftLevel);
  renderPractice();
}
function onPickGrade(grade) {
  if (grade === 'reading') {
    draftLevel = 'reading';
    practiceMode = 'reading';
  } else if (isDictGrade(grade)) {
    dictGrade = grade;
    draftLevel = grade;
    if (practiceMode === 'reading' || practiceMode === 'quiz') practiceMode = lastDrillMode || 'choice';
  }
  quiz = null;
  setupPane = null;
  practiceHold = null;
  startPracticeSession(practiceMode, draftLevel);
  renderPractice();
}
function onPickLevel(level) {
  quiz = null;
  setupPane = null;
  practiceHold = null;
  if (level === 'ungraded') {
    draftLevel = 'ungraded';
    if (practiceMode === 'reading' || practiceMode === 'quiz') practiceMode = lastDrillMode || 'choice';
    startPracticeSession(practiceMode, 'ungraded');
    renderPractice();
    return;
  }
  draftLevel = String(level);
  session = null;
  renderPractice();
}
function retryPack() {
  loadGradedPack().then(function () {
    if (packStatus === 'ready' && !session && !practiceHold) {
      bootSessionStarted = false;
      maybeStartColdSession();
    }
    renderFooter();
    renderPractice();
  });
}
function bindPracticeChrome(el) {
  const helpBtn = el.querySelector('#practice-sources-toggle');
  if (helpBtn) helpBtn.onclick = function () {
    practiceSourcesOpen = !practiceSourcesOpen;
    const box = el.querySelector('#practice-sources');
    if (box) box.hidden = !practiceSourcesOpen;
    helpBtn.setAttribute('aria-expanded', practiceSourcesOpen ? 'true' : 'false');
  };
  const moreBtn = el.querySelector('#practice-more-toggle');
  if (moreBtn) moreBtn.onclick = function () {
    practiceMoreOpen = !practiceMoreOpen;
    const list = el.querySelector('#practice-more-list');
    if (list) list.hidden = !practiceMoreOpen;
    moreBtn.setAttribute('aria-expanded', practiceMoreOpen ? 'true' : 'false');
    moreBtn.textContent = t('moreModes') + ' ' + (practiceMoreOpen ? '▴' : '▾');
  };
  const endBtn = el.querySelector('#session-end');
  if (endBtn) endBtn.onclick = endSession;
  el.querySelectorAll('[data-pmode]').forEach(function (btn) {
    btn.onclick = function () { onPickMode(btn.getAttribute('data-pmode')); };
  });
  el.querySelectorAll('[data-grade]').forEach(function (btn) {
    btn.onclick = function () { onPickGrade(btn.getAttribute('data-grade')); };
  });
  el.querySelectorAll('[data-level]').forEach(function (btn) {
    btn.onclick = function () { onPickLevel(btn.getAttribute('data-level')); };
  });
  const qbtn = el.querySelector('#pmode-quiz');
  if (qbtn) qbtn.onclick = function () {
    session = null;
    quiz = null;
    setupPane = 'quiz';
    practiceMode = 'quiz';
    practiceHold = 'quiz';
    renderPractice();
  };
  const cbtn = el.querySelector('#pmode-compose');
  if (cbtn) cbtn.onclick = function () {
    session = null;
    quiz = null;
    setupPane = 'compose';
    practiceHold = 'compose';
    renderPractice();
  };
}
function renderSessionQuestion() {
  if (!session || currentPanel !== 'practice') return;
  if (session.mode === 'reading') renderReading();
  else if (isNewMode(session.mode)) {
    if (session.mode === 'pic-word') renderPicWord();
    else if (session.mode === 'pic-word-reverse') renderPicWordReverse();
    else if (session.mode === 'listen-meaning') renderListenMeaning();
    else if (session.mode === 'spelling') renderSpelling();
    else if (session.mode === 'flashcard') renderFlashcard();
  }
  else if (isHanjaMode(session.mode)) renderHanjaExercise();
  else if (session.graded && session.mode === 'choice') renderGradedChoice();
  else if (session.graded && session.mode === 'tiles') renderGradedTile();
  else if (session.graded && session.mode === 'match') renderGradedMatch();
  else if (session.graded && session.mode === 'dictation') {
    document.getElementById('practice-body').innerHTML = '<div id="dictation-mount"></div>';
    renderGradedDictation();
  } else if (session.mode === 'dictation') {
    document.getElementById('practice-body').innerHTML = '<div id="dictation-mount"></div>';
    const cur = session.order[session.index];
    const ix = PERSON_ITEMS.findIndex(function (it) { return it.id === cur; });
    if (ix >= 0) state.dictationIndex = ix;
    renderDictation();
  } else if (session.mode === 'match') renderMatchMode();
  else if (session.mode === 'grammar') renderGrammarExercise();
  else renderTileMode();
}
function renderPractice() {
  const el = document.getElementById('panel-practice');
  if (!el) return;
  if (quiz && !session && !practiceHold) practiceMode = 'quiz';
  const mode = practiceMode || 'choice';
  if (packStatus === 'loading') {
    el.innerHTML = '<div class="card" id="pack-status" role="status"><p>'+esc(t('packLoading'))+'</p></div>';
    return;
  }
  if (packStatus === 'error') {
    el.innerHTML = '<div class="card" id="pack-status" role="alert"><p>'+esc(t('packError'))+'</p>'
      + '<button type="button" class="btn" id="pack-retry">'+esc(t('packRetry'))+'</button></div>';
    document.getElementById('pack-retry').onclick = retryPack;
    return;
  }
  el.innerHTML = practiceChromeHTML(mode);
  bindPracticeChrome(el);
  mountResumeBar(el);
  try { renderTodayLearning(); } catch (err) { console.warn('today-learning', err); }
  notifyDailyGoalRender();
  const body = document.getElementById('practice-body');
  if (session && session.phase === 'done') {
    body.innerHTML = '<div class="card"><h3>'+esc(t('sessionDoneTitle'))+'</h3>'
      + '<p>'+esc(tf('sessionDoneBody', { done: session.done, total: session.total }))+'</p>'
      + '<button type="button" class="btn" id="session-again">'+esc(t('sessionAgain'))+'</button></div>';
    document.getElementById('session-again').onclick = practiceAgainRound;
    notifyDailyGoalRender();
    return;
  }
  if (practiceHold === 'exited' && !session) {
    body.innerHTML = '<div class="card"><h3>'+esc(t('sessionExitedTitle'))+'</h3>'
      + '<p>'+esc(t('sessionExitedBody'))+'</p>'
      + '<button type="button" class="btn" id="session-again">'+esc(t('sessionAgain'))+'</button></div>';
    document.getElementById('session-again').onclick = practiceAgainRound;
    notifyDailyGoalRender();
    return;
  }
  if (session && session.phase === 'question') {
    renderSessionQuestion();
    notifyDailyGoalRender();
    return;
  }
  if ((practiceMode === 'reading' || draftLevel === 'reading') && readingStatus !== 'ready') {
    body.innerHTML = '<div class="card" role="alert"><p>'+esc(t('readingEmpty'))+'</p>'
      + '<button type="button" class="btn" id="pack-retry">'+esc(t('packRetry'))+'</button></div>';
    document.getElementById('pack-retry').onclick = retryPack;
    return;
  }
  if (isHanjaMode(mode)) {
    if (hanjaPracticeStatus === 'idle' || hanjaPracticeStatus === 'loading') {
      body.innerHTML = '<div class="card"><p>'+esc(t('hanjaPackLoading'))+'</p></div>';
      ensureHanjaPractice().then(function () {
        if (currentPanel !== 'practice') return;
        if (session && !isHanjaMode(session.mode)) return;
        if (!session && !isHanjaMode(practiceMode)) return;
        renderPractice();
      });
      return;
    }
    if (hanjaPracticeStatus !== 'ready') {
      body.innerHTML = '<div class="card" role="alert"><p>'+esc(t('hanjaPackError'))+'</p>'
        + '<button type="button" class="btn" id="hanja-pack-retry">'+esc(t('packRetry'))+'</button></div>';
      document.getElementById('hanja-pack-retry').onclick = function () {
        hanjaPracticeStatus = 'idle';
        hanjaPracticePromise = null;
        ensureHanjaPractice().then(function () {
          if (currentPanel !== 'practice') return;
          if (session && !isHanjaMode(session.mode)) return;
          if (!session && !isHanjaMode(practiceMode)) return;
          renderPractice();
        });
      };
      return;
    }
  }
  if ((quiz && quiz.fromDue) || setupPane === 'quiz' || practiceMode === 'quiz') {
    body.innerHTML = '<div id="practice-quiz-mount"></div>';
    renderPracticeQuiz();
    notifyDailyGoalRender();
    return;
  }
  if (setupPane === 'compose') {
    body.innerHTML = '<div class="card"><h3>'+esc(t('freeWriteTitle'))+'</h3><p class="muted">'+esc(t('freeWriteNote'))+'</p><div id="compose-mount"></div></div>';
    renderCompose();
    return;
  }
  if (draftLevel && draftLevel !== 'ungraded' && draftLevel !== 'reading' && !isDictGrade(draftLevel)) {
    body.innerHTML = levelBlockedHTML(draftLevel);
    return;
  }
  body.innerHTML = '<div class="card"><p>'+esc(t('scopeEmpty'))+'</p></div>';
  notifyDailyGoalRender();
}

function ensureTile() {
  if (session && session.mode === 'tiles' && session.phase === 'question') tileIndex = session.order[session.index];
  if (tileRound && tileRound.index === tileIndex) return;
  const sent = TILE_BANK[tileIndex] || TILE_BANK[0];
  tileIndex = TILE_BANK.indexOf(sent);
  const correct = sent.ko.split(/\s+/);
  const extra = [];
  TILE_BANK.forEach(function (s) {
    if (s === sent) return;
    s.ko.split(/\s+/).forEach(function (tok) {
      if (correct.indexOf(tok) === -1 && extra.indexOf(tok) === -1) extra.push(tok);
    });
  });
  tileRound = {
    index: tileIndex,
    bank: shuffleCopy(correct.concat(extra.slice(0, 2))),
    picked: [],
    checked: false,
    ok: false,
    explainOpen: false,
    leadToken: null
  };
}
function tileSource(sent) {
  return {
    id: sent.id, ko: sent.ko, head: sent.head, glossKo: sent.glossKo, zh: sent.zh, en: sent.en,
    url: 'https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=' + sent.oid + '&mainSearchWord=' + encodeURIComponent(sent.head)
  };
}
function renderTileMode() {
  ensureTile();
  const body = document.getElementById('practice-body');
  if (!body) return;
  const sent = TILE_BANK[tileRound.index];
  const gloss = state.uiLang === 'en' ? sent.en : (sent.zh || sent.en);
  let tiles = '';
  tileRound.bank.forEach(function (tok, i) {
    if (tileRound.picked.indexOf(i) !== -1) return;
    tiles += '<span class="ko-speak-row"><button type="button" class="btn secondary tile" data-tile="'+i+'">'+esc(tok)+'</button>'+glossSpeakBtnHTML(tok)+'</span>';
  });
  let picked = '';
  tileRound.picked.forEach(function (i) {
    const tok = tileRound.bank[i];
    picked += '<span class="ko-speak-row"><button type="button" class="btn tile" data-picked="'+i+'">'+esc(tok)+'</button>'+glossSpeakBtnHTML(tok)+'</span>';
  });
  body.innerHTML = '<div class="card"><h3>'+esc(t('sub_tiles'))+'</h3>'
    + '<p class="muted">'+esc(t('tileHint'))+'</p>'
    + '<p class="muted">'+esc(t('tileDemoLabel'))+' '+(tileRound.index+1)+' / '+TILE_BANK.length+'</p>'
    + '<p class="muted">'+esc(t('sentenceUngraded'))+'</p>'
    + '<p><strong>'+esc(sent.head)+'</strong> · '+esc(gloss)+'</p>'
    + '<p class="muted">'+esc(t('tileGlossNote'))+'</p>'
    + '<div class="tile-answer" id="tile-answer">'+picked+'</div>'
    + '<div class="tile-bank" id="tile-bank">'+tiles+'</div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="tile-check"'+(tileRound.picked.length && !tileRound.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + '<button type="button" class="btn secondary" id="tile-undo"'+(tileRound.checked ? ' disabled' : '')+'>'+esc(t('undoLast'))+'</button>'
    + '<button type="button" class="btn ghost" id="tile-reset"'+(tileRound.checked ? ' disabled' : '')+'>'+esc(t('tileReset'))+'</button>'
    + (tileRound.checked ? '<button type="button" class="btn" id="tile-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div>'
    + '<div id="tile-result" role="status" aria-live="polite"></div>'
    + '</div>'
    + (session ? '' : '<div class="card" id="free-write"><h3>'+esc(t('freeWriteTitle'))+'</h3>'
    + '<p class="muted">'+esc(t('freeWriteNote'))+'</p>'
    + '<div id="compose-mount"></div></div>');
  body.querySelectorAll('[data-tile]').forEach(function (btn) {
    btn.onclick = function () {
      if (tileRound.checked) return;
      tileRound.picked.push(parseInt(btn.getAttribute('data-tile'), 10));
      renderPractice();
    };
  });
  body.querySelectorAll('[data-picked]').forEach(function (btn) {
    btn.onclick = function () {
      if (tileRound.checked) return;
      const n = parseInt(btn.getAttribute('data-picked'), 10);
      tileRound.picked = tileRound.picked.filter(function (x) { return x !== n; });
      renderPractice();
    };
  });
  const undoBtn = document.getElementById('tile-undo');
  if (undoBtn) undoBtn.onclick = function () {
    if (tileRound.checked) return;
    tileRound.picked.pop();
    renderPractice();
  };
  const resetBtn = document.getElementById('tile-reset');
  if (resetBtn) resetBtn.onclick = function () {
    if (tileRound.checked) return;
    tileRound.picked = [];
    tileRound.ok = false;
    tileRound.explainOpen = false;
    tileRound.leadToken = null;
    renderPractice();
  };
  const nextBtn = document.getElementById('tile-next');
  if (nextBtn) nextBtn.onclick = sessionNext;
  document.getElementById('tile-check').onclick = function () {
    if (tileRound.checked) return;
    if (!tileRound.picked.length) return;
    const answer = sent.ko.split(/\s+/);
    const got = tileRound.picked.map(function (i) { return tileRound.bank[i]; });
    tileRound.checked = true;
    tileRound.ok = got.join(' ') === answer.join(' ');
    tileRound.explainOpen = false;
    tileRound.leadToken = null;
    if (!tileRound.ok) {
      const n = Math.max(got.length, answer.length);
      for (let i = 0; i < n; i++) {
        if (got[i] !== answer[i]) { tileRound.leadToken = answer[i] || got[i] || ''; break; }
      }
    }
    const firstRecord = sessionRecord();
    kbFx(tileRound.ok, firstRecord); if (firstRecord) practiceAnswer(tileRound.ok, tileMistakeId(sent), 'spelling', null, got.join(' '), answer.join(' '), {
      panel: 'practice', itemId: tileMistakeId(sent), prompt: { kind: 'legacy-tile', sentenceId: sent && sent.id }, answer: answer.join(' ')
    });
    renderPractice();
  };
  if (tileRound.checked) {
    const box = document.getElementById('tile-result');
    box.innerHTML = resultBarHTML(tileRound.ok, 'tile-explain');
    bindExplainRoot(box, function () {
      const hits = hitsForText(sent.ko);
      const leadId = null;
      return explainListHTML(hits, leadId, tileRound.ok ? null : tileRound.leadToken, tileSource(sent));
    });
    if (tileRound.explainOpen) {
      const b = box.querySelector('.explain-toggle');
      if (b) b.click();
    }
  }
  if (session) return;
  renderCompose();
}

function matchMeaning(it) {
  if (!it) return '';
  if (state.uiLang === 'en') return (it.en && it.en !== '(no equivalent expression)') ? it.en : '';
  if (state.uiLang === 'ko') {
    if (it.zh && it.zh !== '(无对应词汇)') return it.zh;
    if (it.en && it.en !== '(no equivalent expression)') return it.en;
    return '';
  }
  return (it.zh && it.zh !== '(无对应词汇)') ? it.zh : '';
}
function ensureMatch() {
  if (draftLevel !== 'ungraded' && !(session && session.mode === 'match')) {
    matchRound = { lang: state.uiLang || 'zh', ids: [], left: [], right: [], links: [], locked: [], selL: null, selR: null, flash: null, lastWrongId: null, explainOpen: false, submitted: false, checked: false, ok: false };
    return;
  }
  if (session && session.mode === 'match' && session.phase === 'question') {
    const ids = session.order[session.index] || [];
    if (matchRound && matchRound.boardKey === session.index && matchRound.ids.join() === ids.join()) return;
    matchRound = {
      lang: state.uiLang || 'zh',
      ids: ids.slice(),
      left: shuffleCopy(ids),
      right: shuffleCopy(ids.slice()),
      links: [],
      locked: [],
      selL: null,
      selR: null,
      flash: null,
      lastWrongId: null,
      explainOpen: false,
      submitted: false,
      checked: false,
      ok: false,
      boardKey: session.index
    };
    return;
  }
  if (matchRound && matchRound.lang === (state.uiLang || 'zh') && !matchPrefer) return;
  const lang = state.uiLang || 'zh';
  const pool = [];
  const seen = {};
  ALL_ITEMS.forEach(function (it) {
    const m = matchMeaning(it);
    if (!m || seen[m]) return;
    seen[m] = true;
    pool.push(it);
  });
  let picked = [];
  if (matchPrefer) {
    const pref = pool.find(function (it) { return it.id === matchPrefer; });
    if (pref) picked.push(pref);
    matchPrefer = null;
  }
  const rest = shuffleCopy(pool.filter(function (it) { return !picked.some(function (p) { return p.id === it.id; }); }));
  while (picked.length < 4 && rest.length) picked.push(rest.pop());
  matchRound = {
    lang: lang,
    ids: picked.map(function (it) { return it.id; }),
    left: shuffleCopy(picked.map(function (it) { return it.id; })),
    right: shuffleCopy(picked.map(function (it) { return it.id; })),
    links: [],
    locked: [],
    selL: null,
    selR: null,
    flash: null,
    lastWrongId: null,
    explainOpen: false,
    submitted: false,
    checked: false,
    ok: false
  };
}
function renderMatchMode() {
  ensureMatch();
  const body = document.getElementById('practice-body');
  if (!body) return;
  if (!matchRound.ids.length) {
    body.innerHTML = '<div class="card"><p class="muted">'+esc(t('explainMissing'))+'</p></div>';
    return;
  }
  const ready = (matchRound.links || []).length === matchRound.ids.length && !matchRound.checked;
  function linked(id) {
    return (matchRound.links || []).some(function (p) { return p.l === id || p.r === id; });
  }
  function col(side, ids) {
    return ids.map(function (id) {
      const it = getItem(id);
      if (!it) return '';
      const on = linked(id);
      const sel = (side === 'l' ? matchRound.selL : matchRound.selR) === id;
      const label = side === 'l' ? matchMeaning(it) : it.ko;
      const speak = side === 'r' ? glossSpeakBtnHTML(it.ko) : '';
      return '<span class="ko-speak-row match-row"><button type="button" class="btn secondary match-item'+(on ? ' linked' : '')+(sel ? ' selected' : '')+'" data-side="'+side+'" data-id="'+esc(id)+'"'+(matchRound.checked ? ' disabled' : '')+'>'+esc(label || '')+'</button>'+speak+'</span>';
    }).join('');
  }
  body.innerHTML = '<div class="card"><h3>'+esc(t('sub_match'))+'</h3>'
    + '<p class="muted">'+esc(t('matchHint'))+'</p>'
    + '<p class="muted">'+esc(t('matchTaskNote'))+'</p>'
    + '<div class="match-board" id="match-board"><svg class="match-svg" id="match-svg"></svg>'
    + '<div class="match-col">'+col('l', matchRound.left)+'</div>'
    + '<div class="match-col">'+col('r', matchRound.right)+'</div></div>'
    + '<div class="row" style="margin-top:10px">'
    + '<button type="button" class="btn" id="match-check"'+(ready ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + '<button type="button" class="btn ghost" id="match-reset"'+(matchRound.checked ? ' disabled' : '')+'>'+esc(t('tileReset'))+'</button>'
    + (matchRound.checked ? '<button type="button" class="btn" id="match-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div>'
    + '<div id="match-result" role="status" aria-live="polite"></div></div>';
  body.querySelectorAll('.match-item').forEach(function (btn) {
    btn.onclick = function () {
      if (matchRound.checked) return;
      const id = btn.getAttribute('data-id');
      const side = btn.getAttribute('data-side');
      if (side === 'l') matchRound.selL = id; else matchRound.selR = id;
      if (matchRound.selL && matchRound.selR) {
        const l = matchRound.selL;
        const r = matchRound.selR;
        matchRound.links = (matchRound.links || []).filter(function (p) { return p.l !== l && p.r !== r; });
        matchRound.links.push({ l: l, r: r });
        matchRound.selL = null;
        matchRound.selR = null;
      }
      renderPractice();
    };
  });
  document.getElementById('match-reset').onclick = function () {
    if (matchRound.checked) return;
    matchRound.links = [];
    matchRound.selL = null;
    matchRound.selR = null;
    matchRound.lastWrongId = null;
    renderPractice();
  };
  document.getElementById('match-check').onclick = function () {
    if (matchRound.checked) return;
    if ((matchRound.links || []).length !== matchRound.ids.length) return;
    matchRound.checked = true;
    matchRound.submitted = true;
    matchRound.ok = matchRound.links.every(function (p) { return p.l === p.r; });
    if (!matchRound.ok) {
      const bad = matchRound.links.find(function (p) { return p.l !== p.r; });
      matchRound.lastWrongId = bad ? bad.l : null;
    }
    const firstRecord = sessionRecord();
    kbFx(matchRound.ok, firstRecord); if (firstRecord) practiceAnswer(matchRound.ok, matchMistakeId(matchRound.ids), 'recognition', 'other', 'mismatch', matchRound.ids.join(','), {
      panel: 'practice', itemId: matchMistakeId(matchRound.ids), prompt: { kind: 'legacy-match', ids: matchRound.ids.slice() }, answer: matchRound.ids.join(',')
    });
    renderPractice();
  };
  const matchNext = document.getElementById('match-next');
  if (matchNext) matchNext.onclick = sessionNext;
  if (matchRound.checked) {
    const box = document.getElementById('match-result');
    box.innerHTML = resultBarHTML(!!matchRound.ok, 'match-explain');
    bindExplainRoot(box, function () {
      const hits = matchRound.ids.map(function (id) {
        const it = getItem(id);
        return { tok: it ? it.ko : id, item: it, kr: null };
      });
      return explainListHTML(hits, matchRound.ok ? null : matchRound.lastWrongId, null, null);
    });
    if (matchRound.explainOpen) {
      const b = box.querySelector('.explain-toggle');
      if (b) b.click();
    }
  }
  requestAnimationFrame(drawMatchLines);
}
function drawMatchLines() {
  const board = document.getElementById('match-board');
  const svg = document.getElementById('match-svg');
  if (!board || !svg || !matchRound) return;
  const br = board.getBoundingClientRect();
  svg.setAttribute('width', String(br.width));
  svg.setAttribute('height', String(br.height));
  svg.setAttribute('viewBox', '0 0 '+br.width+' '+br.height);
  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - br.left, y: r.top + r.height / 2 - br.top };
  }
  let lines = '';
  (matchRound.links || []).forEach(function (pair) {
    const a = board.querySelector('[data-side="l"][data-id="'+pair.l+'"]');
    const b = board.querySelector('[data-side="r"][data-id="'+pair.r+'"]');
    if (!a || !b) return;
    const p = center(a); const q = center(b);
    lines += '<line x1="'+p.x+'" y1="'+p.y+'" x2="'+q.x+'" y2="'+q.y+'" stroke="currentColor" stroke-width="3" />';
  });
  svg.innerHTML = lines;
}

function ensureGex() {
  if (session && session.mode === 'grammar' && session.phase === 'question') {
    if (gex && gex.sessionIndex === session.index) return;
    gex = { ids: session.order.slice(), index: session.index, sessionIndex: session.index, checked: false, choice: null, pending: null, ok: false, explainOpen: false };
    return;
  }
  if (gex) return;
  const ids = shuffleCopy(GRAMMAR.map(function (g) { return g.id; }));
  let index = 0;
  if (gexPrefer) {
    const g = GRAMMAR[gexPrefer];
    if (g) index = Math.max(0, ids.indexOf(g.id));
    gexPrefer = 0;
  }
  gex = { ids: ids, index: index, checked: false, choice: null, ok: false, explainOpen: false };
}
function renderGrammarExercise() {
  ensureGex();
  const body = document.getElementById('practice-body');
  if (!body) return;
  const gid = gex.ids[gex.index];
  const g = GRAMMAR.find(function (x) { return x.id === gid; }) || GRAMMAR[0];
  if (!gex.layout || gex.layoutFor !== g.id) {
    const others = gex.ids.filter(function (id) { return id !== g.id; }).slice(0, 3);
    gex.layout = shuffleCopy([g.id].concat(others));
    gex.layoutFor = g.id;
  }
  const choices = gex.layout;
  const prompt = state.uiLang === 'en' || state.uiLang === 'ko' ? (g.en || g.zh) : (g.zh || g.en);
  body.innerHTML = '<div class="card"><h3>'+esc(t('nav_grammar'))+'</h3>'
    + '<p class="muted">'+esc(t('grammarExHint'))+'</p>'
    + '<p><strong>'+esc(prompt || '')+'</strong></p>'
    + '<div class="choices" id="gex-choices">'
    + choices.map(function (id) {
        const item = GRAMMAR.find(function (x) { return x.id === id; });
        const on = (gex.pending === id || gex.choice === id);
        const pat = item ? item.pattern : id;
        return '<span class="ko-speak-row"><button type="button" class="choice'+(on ? ' selected' : '')+'" data-gid="'+esc(id)+'">'+esc(pat)+'</button>'+glossSpeakBtnHTML(pat)+'</span>';
      }).join('')
    + '</div>'
    + '<div class="row" style="margin-top:8px">'
    + '<button type="button" class="btn" id="gex-check"'+((gex.pending || gex.checked) && !gex.checked ? '' : ' disabled')+'>'+esc(t('check'))+'</button>'
    + (gex.checked ? '<button type="button" class="btn" id="gex-next">'+esc(t('tileNext'))+'</button>' : '')
    + '</div><div id="gex-result" role="status" aria-live="polite"></div>'
    + '</div>';
  if (!gex.checked) {
    body.querySelectorAll('.choice').forEach(function (btn) {
      btn.onclick = function () {
        gex.pending = btn.getAttribute('data-gid');
        renderPractice();
      };
    });
    document.getElementById('gex-check').onclick = function () {
      if (gex.checked || !gex.pending) return;
      gex.choice = gex.pending;
      gex.checked = true;
      gex.ok = gex.choice === g.id;
      gex.explainOpen = false;
      const firstRecord = sessionRecord();
      kbFx(gex.ok, firstRecord); if (firstRecord) practiceAnswer(gex.ok, grammarMistakeId(g), 'usage', 'other', gex.choice, g.id, {
        panel: 'grammar', itemId: grammarMistakeId(g), prompt: { kind: 'grammar-ex', id: g.id }, answer: g.id
      });
      renderPractice();
    };
  } else {
    body.querySelectorAll('.choice').forEach(function (btn) { btn.disabled = true; });
    const box = document.getElementById('gex-result');
    box.innerHTML = resultBarHTML(gex.ok, 'gex-explain');
    bindExplainRoot(box, function () {
      const hits = hitsForText(g.example && g.example.ko);
      let leadId = null;
      if (!gex.ok) {
        const chosen = GRAMMAR.find(function (x) { return x.id === gex.choice; });
        const wrongIds = {};
        hitsForText(chosen && chosen.example && chosen.example.ko).forEach(function (h) { if (h.item) wrongIds[h.item.id] = true; });
        const diff = hits.find(function (h) { return h.item && !wrongIds[h.item.id]; });
        if (diff && diff.item) leadId = diff.item.id;
      }
      let html = '<div class="explain-item"><div class="muted">'+esc(t('grammarPatternLabel'))+'</div>'
        + '<button type="button" class="btn secondary" data-grammar-jump="'+esc(g.id)+'">'+esc(g.pattern)+'</button>'
        + (g.zh ? '<div>'+esc(g.zh)+'</div>' : '')
        + (g.en ? '<div class="en">'+esc(g.en)+'</div>' : '')
        + (g.example && g.example.ko ? '<p class="ko-example-sentence">'+koTextHTML(g.example.ko)+'</p>' : fieldOrMissing(t('example'), '', ''))
        + '</div>';
      html += explainListHTML(hits, leadId, null, null);
      return html;
    });
    if (gex.explainOpen) {
      const b = box.querySelector('.explain-toggle');
      if (b) b.click();
    }
  }
  const gnext = document.getElementById('gex-next');
  if (gnext) gnext.onclick = function () {
    if (session && session.mode === 'grammar') { sessionNext(); return; }
    gex.index = (gex.index + 1) % gex.ids.length;
    gex.checked = false;
    gex.choice = null;
    gex.pending = null;
    gex.ok = false;
    gex.explainOpen = false;
    gex.sessionIndex = null;
    renderPractice();
  };
}

function dictExplainHTML(it, attempt) {
  const hits = [{ tok: it.ko, item: it, kr: null }];
  let html = explainListHTML(hits, attempt && !attempt.ok ? it.id : null, null, null);
  if (attempt && !attempt.ok) {
    html += '<div class="muted">'+esc(t('pickWrongPart'))+'</div><div class="row" id="d-fix">'
      + PARTS.map(function (p) { return '<button type="button" class="chip" data-p="'+p+'">'+esc(t('part_'+p))+'</button>'; }).join('')
      + '</div>';
  }
  return html;
}
function restoreDictAttempt() {
  if (!dictAttempt) return;
  const idx = state.dictationIndex || 0;
  const it = PERSON_ITEMS[idx];
  if (!it || dictAttempt.id !== it.id) return;
  const fb = document.getElementById('d-feedback');
  if (!fb) return;
  fb.innerHTML = resultBarHTML(!!dictAttempt.ok, 'dict-explain');
  bindExplainRoot(fb, function () { return dictExplainHTML(it, dictAttempt); });
  const box = document.getElementById('dict-explain');
  if (box) {
    box.addEventListener('click', function (ev) {
      const chip = ev.target && ev.target.closest ? ev.target.closest('#d-fix .chip') : null;
      if (!chip) return;
      setMistakePart(it.id, chip.getAttribute('data-p'));
      toast(t('saved'), 0, 'tap');
    });
  }
  if (dictAttempt.explainOpen) {
    const b = fb.querySelector('.explain-toggle');
    if (b) b.click();
  }
}

window.__draft = {
  get mode() { return practiceMode; },
  get tile() { return tileRound; },
  get match() { return matchRound; },
  get grammar() { return gex; },
  get session() { return session; },
  get packStatus() { return packStatus; },
  get imageStatus() { return imageStatus; },
  get pic() { return picRound; },
  get picReverse() { return picReverseRound; },
  get listen() { return listenRound; },
  get spell() { return spellRound; },
  get flash() { return flashRound; },
  get hanjaRound() { return hanjaRound; },
  get matchTimed() { return matchTimed; },
  get matchClock() {
    return {
      seconds: matchTimedSeconds,
      left: gradedMatchRound && gradedMatchRound.timed ? Math.max(0, Math.ceil((gradedMatchRound.deadline - Date.now()) / 1000)) : 0,
      timedOut: !!(gradedMatchRound && gradedMatchRound.timedOut)
    };
  },
  setTimedMatchSeconds(n) { matchTimedSeconds = Math.max(1, Math.floor(Number(n) || 1)); return matchTimedSeconds; }
};

window.__koreanSite = {
  state, PERSON_ITEMS, GRAMMAR, recordMistake, detectWrongPart, saveState, loadState,
  getState: () => state, setState: (s) => { state = s; }, showPanel, markPanelsDirty, isPanelCached, startQuiz, t, tf,
  topikLabel, stageLabel, enabledRegisters, enabledTopics, filterByPracticeTypes, buildQuizQueue, STAGES, REGISTERS, TOPICS, ALL_ITEMS,
  romanizeHangul, translate, renderTranslate, addUtterance,
  AI_ENDPOINT, TRANSLATE_ENDPOINT, REDEEM_ENDPOINT, MEMBERSHIP_ENDPOINT, apiEndpointForHost, EXAMPLE_AI_MODELS, callAI, fetchMembershipStatus, redeemMembershipCode, normalizeRedeemCode, renderAI, filteredAiModels, getSelectedAiModel,
  aiConversationPlainText, saveAiConversation, readTutorSession, aiErrorText, startAiMic, stopAiMic, speakTutorText, aiSttLang, TUTOR_AUTH_STORAGE_KEY, renderAbout, renderFeatures, renderLoginHelp, renderAiHelp, renderSiteStatus, renderDaily, renderFavorites, renderMaterials,
  glossKo, meaningLabel, meaningHTML, buildMeaningChoices, startItemQuiz, ensureHanjaPractice, ensureHanjaBrowseIndex,
  ensureVocabPacks, getVocabPackItems: () => vocabPackItems, ensureOpenVocab,
  get hanjaPracticePack() { return hanjaPracticePack; }, get hanjaPracticeStatus() { return hanjaPracticeStatus; },
  get hanjaBrowseStatus() { return hanjaBrowseStatus; },
  STORAGE_KEY, ACCOUNTS_KEY, SITE_AUTH_STORAGE_KEY, isAuthed, loginWithDemoCode, syncAuthGate, setSiteAuthSession, readSiteAuthSessionNow,
  openAuthPanel, closeAuthPanel, currentAccount, activeStorageKey, getAccounts: () => accounts,
  speakKo, speakKoFallback, speakKoWithEngineOrDevice, speakText, siteAsset, sanitizeKoVoiceChoice, applyKoVoiceEngine,
  getKoVoiceChoice, setKoVoiceChoice, KO_VOICE_ENGINE, KO_VOICE_ENGINES, KO_VOICE_ASSET_BASE, KO_VOICE_WORKER_REL, KO_TTS_RATE, KO_AUDIO_MANIFEST, KO_AUDIO_V, KO_AUDIO_BLOB_CACHE, rankKoVoice, pickBestKoVoice, isStaticTtsHost, ensureKoAudioManifest, prefetchKoAudio, normalizeKoAudioKey,
  glossSpeakBtnHTML, koBigHTML, koTextHTML, hasHangul, handleKoSpeakActivation, installKoSpeakDelegation,
  isPracticeActiveForDailyGoal, emitPracticeAnswer, renderTodayLearning, openPlacement, buildTodayPlanNow, openHangulRules,
  collectProgressExtras, writeProgressExtra, PROGRESS_EXTRA_KEYS,
  videoStudy, ensureVideoStudyMeta, renderVideo, renderReview, reviewDueCount,
  renderScene3d, disposeScene3d, ensureScene3dModule, SCENE3D_ASSET_V,
  recordPanelAnswer, markResume, readResume, goResume, RESUME_KEY,
  CHECKIN_DAYS_KEY, RETENTION_STATS_KEY, readCheckinDays, recordCheckinToday, computeCheckinSummary,
  readRetentionStats, recordRetentionEvent, getLearningMilestones, askAiTutorWithPrompt, askAiPromptForWord,
  endSession, getCurrentPanel: function () { return currentPanel; }, getQuiz: function () { return quiz; },
  get session() { return session; }
};
document.addEventListener('click', function (ev) {
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ask-ai]') : null;
  if (!btn) return;
  ev.preventDefault();
  ev.stopPropagation();
  askAiTutorWithPrompt(btn.getAttribute('data-ask-ai') || '');
});
window.addEventListener('mistake-review-ready', function () {
  if (typeof renderNav === 'function') renderNav();
});
