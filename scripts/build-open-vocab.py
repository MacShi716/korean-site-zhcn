#!/usr/bin/env python3
"""
Build categorized open-source Korean vocabulary shards into data/open-vocab/.
Sources (all license-vetted, zero textbooks / TOPIK past papers / copyrighted examples):
  1. NIKL 2003 Learner Vocabulary + 2002 Frequency (KOGL Type 1 / 공공누리 제1유형)
  2. Chinese & Korean Wiktionary via kaikki.org (CC BY-SA 4.0)
  3. Tatoeba Korean-Chinese sentence pairs (CC BY 2.0 FR)
  4. HanjaDict native <-> Sino-Korean synonym pairs (CC BY-SA 4.0, glosses from site dict)
"""
import csv
import json
import os
import re
import sys
from collections import Counter
import zhconv

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC_ROOT = sys.argv[1] if len(sys.argv) > 1 else "/workspace/open-korean-vocab"
OUT_DIR = os.path.join(REPO_ROOT, "data", "open-vocab")
os.makedirs(OUT_DIR, exist_ok=True)

HANGUL_RE = re.compile(r"[\uac00-\ud7a3]")
HAN_RE = re.compile(r"[\u4e00-\u9fff]")

NIKL_POS_MAP = {
    "명": "명사",
    "동": "동사",
    "형": "형용사",
    "부": "부사",
    "의": "의존 명사",
    "대": "대명사",
    "수": "수사",
    "관": "관형사",
    "감": "감탄사",
    "보": "보조 용언",
    "고": "고유명사",
    "조": "조사",
    "어": "어미",
    "접": "접사",
}

WIKT_POS_MAP = {
    "noun": "명사",
    "verb": "동사",
    "adj": "형용사",
    "adv": "부사",
    "name": "고유명사",
    "pron": "대명사",
    "num": "수사",
    "det": "관형사",
    "intj": "감탄사",
    "phrase": "관용구",
    "proverb": "속담",
    "particle": "조사",
    "conj": "접속사",
}


def norm_ko(s: str) -> str:
    s = re.sub(r"\d+$", "", s or "")
    s = re.sub(r"[-^\s]", "", s)
    return s.strip()


def clean_headword(s: str) -> str:
    s = re.sub(r"\d+$", "", (s or "").strip())
    return s.strip()


def to_simp(s: str) -> str:
    if not s:
        return ""
    res = zhconv.convert(s, "zh-cn")
    # Fix a few common residual Taiwan/HK -> Mainland lexicon/character variants if any
    return res.strip()


def load_site_dict():
    dict_path = os.path.join(REPO_ROOT, "dict", "index.json")
    with open(dict_path, encoding="utf-8") as f:
        rows = json.load(f)
    by_ko = {}
    for row in rows:
        # [id, ko, zh, hanja, pos, level, unit]
        nk = norm_ko(row[1])
        if not nk:
            continue
        by_ko.setdefault(nk, []).append({
            "id": row[0],
            "ko": row[1],
            "zh": row[2],
            "hanja": row[3],
            "pos": row[4],
            "level": row[5],
            "unit": row[6],
        })
    return by_ko


def load_vocab_packs():
    vp_path = os.path.join(REPO_ROOT, "data", "vocab-packs", "vocab-packs.json")
    with open(vp_path, encoding="utf-8") as f:
        data = json.load(f)
    words = set()
    for p in data.get("packs", []):
        for w in p.get("words", []):
            words.add(norm_ko(w.get("ko", "")))
    return words


def load_nikl_freq2002():
    path = os.path.join(SRC_ROOT, "nikl-frequency-2002", "txt", "단어_빈도색인.txt")
    freq = {}
    with open(path, encoding="cp949", errors="replace") as f:
        f.readline()  # header
        for line in f:
            parts = line.rstrip("\r\n").split("\t")
            if len(parts) < 5:
                continue
            try:
                rank = int(parts[0].strip().replace(",", ""))
            except ValueError:
                continue
            nk = norm_ko(parts[1])
            if nk and nk not in freq:
                freq[nk] = rank
    return freq


def load_wikt_lookup():
    """Quick zh lookup from zhwikt/kowikt for the ~33 NIKL words absent from site dict."""
    lookup = {}
    zh_path = os.path.join(SRC_ROOT, "wiktionary-zh-korean", "zhwikt_korean.jsonl")
    with open(zh_path, encoding="utf-8") as f:
        for line in f:
            obj = json.loads(line)
            nk = norm_ko(obj.get("word", ""))
            if not nk or nk in lookup:
                continue
            for s in obj.get("senses", []):
                for g in s.get("zh", []):
                    g = to_simp(g)
                    if g and HAN_RE.search(g) and ":汉字词" not in g:
                        lookup[nk] = g[:60]
                        break
                if nk in lookup:
                    break
    return lookup


def best_dict_entry(entries, pos_ko, hint_hanja=""):
    if not entries:
        return None
    # Prefer matching hanja if hint_hanja is clean hanja
    clean_h = re.sub(r"[^\u4e00-\u9fff]", "", hint_hanja or "")
    if clean_h:
        for e in entries:
            if e["hanja"] and clean_h in e["hanja"]:
                return e
    # Prefer matching POS
    if pos_ko:
        for e in entries:
            if e["pos"] == pos_ko and e["zh"]:
                return e
    # Fallback to first with zh
    for e in entries:
        if e["zh"]:
            return e
    return entries[0]


def build_nikl(dict_by_ko, freq2002, wikt_lookup):
    path = os.path.join(SRC_ROOT, "nikl-learner-vocab-2003", "한국어_학습용_어휘_목록_utf8.txt")
    # Manual clean glosses for the handful of proper nouns / derived verbs not in dict or wikt
    fallback_zh = {
        "도쿄(동경)": "东京",
        "베이징(북경)": "北京",
        "대학로": "大学路（首尔地名）",
        "안동": "安东（韩国城市）",
        "가능해지다": "变得可能",
        "그려지다": "被画出；浮现",
        "그제서야": "直到那时才",
        "느껴지다": "被感觉到",
        "다양해지다": "变得多样化",
        "만들어지다": "被制作出来；形成",
        "몇십": "几十",
        "문제되다": "成为问题",
        "분명해지다": "变得清楚明确",
        "세워지다": "被建立；竖立起来",
        "심각해지다": "变得严重",
        "심해지다": "变得严重、加剧",
        "싶어지다": "变得想要",
        "약해지다": "变弱",
        "어두워지다": "变暗",
        "어려워지다": "变难",
    }
    raw_items = []
    seen_key = set()
    with open(path, encoding="utf-8") as f:
        f.readline()  # header
        for line in f:
            raw = line.rstrip("\r\n")
            if not raw.strip():
                continue
            parts = raw.split("\t")
            if len(parts) < 5:
                continue
            rank_s, word_raw, pos_raw, gloss_hint, grade = (
                parts[0].strip(),
                parts[1].strip(),
                parts[2].strip(),
                parts[3].strip(),
                parts[4].strip(),
            )
            if grade not in ("A", "B", "C"):
                continue
            ko = clean_headword(word_raw)
            if not ko or not HANGUL_RE.search(ko):
                continue
            nk = norm_ko(ko)
            pos_ko = NIKL_POS_MAP.get(pos_raw, pos_raw or "명사")
            entries = dict_by_ko.get(nk)
            if not entries and "(" in ko:
                base_ko = ko.split("(")[0].strip()
                entries = dict_by_ko.get(norm_ko(base_ko))
            match = best_dict_entry(entries, pos_ko, gloss_hint)
            zh = ""
            hanja = ""
            if match:
                zh = to_simp(match["zh"])
                hanja = match["hanja"] or ""
            if not hanja and gloss_hint and HAN_RE.search(gloss_hint) and not HANGUL_RE.search(gloss_hint):
                hanja = gloss_hint.strip("-")
            if not zh:
                zh = fallback_zh.get(ko) or wikt_lookup.get(nk) or (to_simp(gloss_hint) if gloss_hint and HAN_RE.search(gloss_hint) else "")
            if not zh:
                continue
            # Rank: prefer 2003 rank, then 2002 freq rank, else 99999
            try:
                rank = int(rank_s.replace(",", ""))
            except ValueError:
                rank = freq2002.get(nk, 99999)
            dedup_key = (grade, ko, pos_ko, zh)
            if dedup_key in seen_key:
                continue
            seen_key.add(dedup_key)
            raw_items.append({
                "ko": ko,
                "pos": pos_ko,
                "grade": grade,
                "rank": rank,
                "hanja": hanja,
                "zh": zh,
                "cat": f"nikl-{grade.lower()}",
            })

    # Sort by grade (A, B, C), then frequency rank ascending, then Korean alphabetical
    grade_ord = {"A": 0, "B": 1, "C": 2}
    raw_items.sort(key=lambda x: (grade_ord[x["grade"]], x["rank"], x["ko"]))

    counts = Counter()
    final_items = []
    for it in raw_items:
        g = it["grade"].lower()
        counts[g] += 1
        entry = {
            "id": f"ov-nikl-{g}-{counts[g]:04d}",
            "ko": it["ko"],
            "pos": it["pos"],
            "grade": it["grade"],
            "zh": it["zh"],
            "cat": it["cat"],
        }
        if it["rank"] < 99999:
            entry["rank"] = it["rank"]
        if it["hanja"]:
            entry["hanja"] = it["hanja"]
        final_items.append(entry)

    out = {
        "id": "nikl-graded",
        "categories": [
            {"id": "nikl-a", "titleZh": "国语院初级 A 级", "descZh": "国立国语院学习用基础词汇 A 级，按现代语料词频排序", "count": counts["a"]},
            {"id": "nikl-b", "titleZh": "国语院中级 B 级", "descZh": "国立国语院学习用进阶词汇 B 级，按现代语料词频排序", "count": counts["b"]},
            {"id": "nikl-c", "titleZh": "国语院高级 C 级", "descZh": "国立国语院学习用高级词汇 C 级，按现代语料词频排序", "count": counts["c"]},
        ],
        "items": final_items,
    }
    with open(os.path.join(OUT_DIR, "nikl-graded.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    return out


# Category classification rules for Wiktionary extended words
TECH_KW = re.compile(r"(电脑|计算机|网络|软件|硬件|程序|数据|电子|芯片|手机|互联网|科技|科学|物理|化学|生物|医学|基因|病毒|细菌|数学|几何|代数|公式|方程|天文|星球|卫星|机器|算法|编码|频率|电压|电流|原子|分子|元素|矿物|工程|机械|航空|航天|能源|核能|激光|光学|量子|生态|气候)")
SOCIETY_KW = re.compile(r"(政治|政府|国家|法律|法院|宪法|制度|经济|金融|银行|货币|贸易|商业|公司|企业|市场|税收|社会|历史|朝代|王朝|战争|军队|军事|外交|宗教|佛教|基督教|伊斯兰|寺庙|教堂|哲学|思想|文化|传统|习俗|节日|教育|学校|大学|考试|文学|诗歌|小说|艺术|音乐|绘画|戏剧|电影|体育|运动|比赛|职业|官员|皇帝|国王|贵族|阶级|民主|共和|政策|选举|新闻|媒体|报纸)")
LIFE_KW = re.compile(r"(食物|饮食|料理|菜|汤|饭|面|面包|水果|蔬菜|肉|鱼|茶|酒|饮料|味道|甜|咸|辣|穿|衣服|裤|鞋|帽|布|丝|家|房|屋|床|桌|椅|窗|门|灯|厨房|浴室|身体|头|眼|耳|鼻|口|手|脚|心|血|骨|皮肤|病|痛|药|医院|动物|鸟|虫|狗|猫|马|牛|羊|猪|植物|树|花|草|叶|根|果|天气|风|雨|雪|云|山|河|海|湖|水|火|路|桥|车|船|飞机|火车|地铁|旅行|酒店|颜色|红|蓝|绿|黄|白|黑|时间|季节|春|夏|秋|冬|家庭|父母|兄弟|姐妹|朋友|结婚)")
PROPER_KW = re.compile(r"(国名|地名|首都|城市|省|州|郡|市|县|自治区|半岛|群岛|山脉|河流|海峡|大洋|洲名|民族|语言|朝代|姓氏|人名|品牌|简称)")


def clean_wikt_gloss(g: str) -> str:
    g = re.sub(r"\s+", " ", (g or "").strip())
    if not g:
        return ""
    # Reject raw wiki hanja character lookup tables or jamo breakdown lines
    if ":漢字詞" in g or ":汉字词" in g or "〈" in g and "〉" in g and len(g) > 30:
        return ""
    if re.search(r"[ㄱ-ㅎ]\s*\+\s*[ㅏ-ㅣ]", g):
        return ""
    # Strip leading wiki template artifacts
    g = re.sub(r"^[:：;；,，、\s]+", "", g)
    g = to_simp(g)
    if not HAN_RE.search(g):
        return ""
    # Skip overly noisy cross-reference-only stubs if they have no actual Chinese meaning
    if re.match(r'^[a-zA-Z\uac00-\ud7a3\s()（）“”"‘’]+之?(同义词|异体字|简写|缩写|旧词|方言|另一种写法)[。.]?$', g):
        return ""
    if len(g) > 100:
        g = g[:97].rstrip("，、；;, ") + "…"
    return g


def classify_wikt(ko: str, pos_raw: str, pos_ko: str, zh: str) -> str:
    if pos_raw in ("phrase", "proverb") or " " in ko or "成语" in zh or "谚语" in zh or "惯用" in zh:
        return "wikt-idiom"
    if pos_raw == "name" or pos_ko == "고유명사" or PROPER_KW.search(zh):
        return "wikt-proper"
    if pos_raw == "verb" or pos_ko == "동사" or (pos_raw == "unknown" and ko.endswith("다") and len(ko) >= 2 and not zh.endswith("的")):
        return "wikt-verb"
    if pos_raw in ("adj", "adv") or pos_ko in ("형용사", "부사"):
        return "wikt-adj"
    if TECH_KW.search(zh):
        return "wikt-tech"
    if SOCIETY_KW.search(zh):
        return "wikt-society"
    if LIFE_KW.search(zh):
        return "wikt-life"
    return "wikt-general"


def build_wiktionary(dict_by_ko, vp_words):
    seen = set()
    items = []

    def add_entry(ko, pos_raw, hanja, glosses, ex_ko, ex_zh, src):
        ko = ko.strip()
        nk = norm_ko(ko)
        if not nk or len(nk) > 20 or not HANGUL_RE.search(nk):
            return
        # Skip pure jamo or punctuation-heavy entries
        if re.search(r"[ㄱ-ㅎㅏ-ㅣ]", ko) or ko.startswith("-") or ko.endswith("-"):
            return
        if nk in dict_by_ko or nk in vp_words or nk in seen:
            return
        clean_gs = []
        for g in glosses:
            cg = clean_wikt_gloss(g)
            if cg and cg not in clean_gs:
                clean_gs.append(cg)
        if not clean_gs:
            return
        zh = "；".join(clean_gs[:3])
        if len(zh) > 110:
            zh = zh[:107].rstrip("；，、 ") + "…"
        pos_ko = WIKT_POS_MAP.get(pos_raw, "명사" if pos_raw == "unknown" else "기타")
        if pos_raw == "unknown" and ko.endswith("다") and len(ko) >= 2:
            pos_ko = "동사"
        cat = classify_wikt(ko, pos_raw, pos_ko, zh)
        seen.add(nk)
        entry = {
            "ko": ko,
            "pos": pos_ko,
            "zh": zh,
            "cat": cat,
            "src": src,
        }
        if hanja and HAN_RE.search(hanja) and len(hanja) <= 12:
            entry["hanja"] = hanja.strip()
        if ex_ko and ex_zh and HANGUL_RE.search(ex_ko) and HAN_RE.search(ex_zh):
            entry["exKo"] = ex_ko.strip()[:120]
            entry["exZh"] = to_simp(ex_zh)[:120]
        items.append(entry)

    # 1. Chinese Wiktionary
    zh_path = os.path.join(SRC_ROOT, "wiktionary-zh-korean", "zhwikt_korean.jsonl")
    with open(zh_path, encoding="utf-8") as f:
        for line in f:
            obj = json.loads(line)
            glosses = []
            ex_ko, ex_zh = "", ""
            for s in obj.get("senses", []):
                glosses.extend(s.get("zh", []))
                if not ex_ko:
                    for ex in s.get("examples", []):
                        ek = (ex.get("ko") or "").strip()
                        ez = (ex.get("zh") or "").strip()
                        if ek and ez:
                            ex_ko, ex_zh = ek, ez
                            break
            add_entry(
                obj.get("word", ""),
                obj.get("pos", "unknown"),
                obj.get("hanja", ""),
                glosses,
                ex_ko,
                ex_zh,
                "zhwikt",
            )

    # 2. Korean Wiktionary (additional words with Chinese translations)
    ko_path = os.path.join(SRC_ROOT, "wiktionary-ko-korean-zh", "kowikt_korean_zh.jsonl")
    with open(ko_path, encoding="utf-8") as f:
        for line in f:
            obj = json.loads(line)
            zhs = obj.get("zh", [])
            if not zhs:
                continue
            gloss = "，".join([to_simp(z) for z in zhs[:5] if z.strip()])
            add_entry(
                obj.get("word", ""),
                obj.get("pos", "noun"),
                "",
                [gloss],
                "",
                "",
                "kowikt",
            )

    cat_order = [
        ("wikt-life", "日常与生活", "饮食、身体、动植物、自然、家居与出行扩展词汇"),
        ("wikt-society", "社会文化与制度", "历史、经济、法律、教育、艺术、体育与文化词汇"),
        ("wikt-tech", "科技与现代生活", "计算机、科学、医学、数学、工程与现代概念"),
        ("wikt-verb", "动词与动作", "维基词典收录的扩展韩语动词"),
        ("wikt-adj", "形容词与副词", "维基词典收录的扩展形容词与副词"),
        ("wikt-proper", "专有名词与地名", "国家、城市、地域、语言与专有名称"),
        ("wikt-idiom", "成语与惯用表达", "四字成语、俗语、固定短语与惯用表达"),
        ("wikt-general", "其他扩展词汇", "其余去重后的实用扩展名词与词条"),
    ]
    cat_rank = {cid: i for i, (cid, _, _) in enumerate(cat_order)}
    items.sort(key=lambda x: (cat_rank.get(x["cat"], 99), x["ko"]))

    counts = Counter()
    final_items = []
    for i, it in enumerate(items, 1):
        counts[it["cat"]] += 1
        it["id"] = f"ov-wikt-{i:04d}"
        final_items.append(it)

    categories = [
        {"id": cid, "titleZh": title, "descZh": desc, "count": counts[cid]}
        for cid, title, desc in cat_order
        if counts[cid] > 0
    ]

    out = {
        "id": "wikt-ext",
        "categories": categories,
        "items": final_items,
    }
    with open(os.path.join(OUT_DIR, "wikt-ext.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    return out


TATO_DAILY_KW = re.compile(r"(吃|喝|饭|菜|茶|咖啡|水|买|钱|家|睡觉|起床|工作|学校|老师|学生|朋友|天气|冷|热|雨|雪|今天|明天|昨天|时间|点|火车|地铁|公交|汽车|喜欢|爱|高兴|开心|累|病|医院|手机|电话|书|电影|音乐)")


def classify_tatoeba(ko: str, zh: str) -> str:
    if len(ko) <= 13 and "?" not in ko and "？" not in zh:
        return "tato-basic"
    if "?" in ko or "？" in zh:
        return "tato-question"
    if len(ko) >= 32:
        return "tato-advanced"
    if TATO_DAILY_KW.search(zh):
        return "tato-daily"
    if len(ko) <= 18:
        return "tato-basic"
    return "tato-advanced"


def build_tatoeba():
    path = os.path.join(SRC_ROOT, "tatoeba-ko-zh", "ko-zh-pairs.tsv")
    seen_ko = {}
    with open(path, encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            ko = (row.get("ko") or "").strip()
            zh = to_simp((row.get("zh") or "").strip())
            if not ko or not zh or not HANGUL_RE.search(ko) or not HAN_RE.search(zh):
                continue
            ko_id = (row.get("ko_id") or "").strip()
            zh_id = (row.get("zh_id") or "").strip()
            ko_author = (row.get("ko_author") or "").strip() or "Tatoeba"
            zh_author = (row.get("zh_author") or "").strip() or "Tatoeba"
            # Keep one clean pair per distinct Korean sentence (prefer shorter/cleaner zh if multiple)
            if ko not in seen_ko:
                seen_ko[ko] = {
                    "ko": ko,
                    "zh": zh,
                    "koId": ko_id,
                    "koAuthor": ko_author,
                    "zhId": zh_id,
                    "zhAuthor": zh_author,
                    "cat": classify_tatoeba(ko, zh),
                }

    cat_order = [
        ("tato-basic", "简短入门句", "简短高频句，适合新手跟读与记忆基础句型"),
        ("tato-question", "常用疑问与交流", "日常提问、确认、请求与对话表达"),
        ("tato-daily", "日常会话与生活", "饮食、时间、出行、情感与生活场景例句"),
        ("tato-advanced", "进阶长句与表达", "较长复句、书面叙述与进阶句式"),
    ]
    cat_rank = {cid: i for i, (cid, _, _) in enumerate(cat_order)}
    items = list(seen_ko.values())
    items.sort(key=lambda x: (cat_rank.get(x["cat"], 99), len(x["ko"]), x["ko"]))

    counts = Counter()
    final_items = []
    for i, it in enumerate(items, 1):
        counts[it["cat"]] += 1
        it["id"] = f"ov-tato-{i:04d}"
        final_items.append(it)

    categories = [
        {"id": cid, "titleZh": title, "descZh": desc, "count": counts[cid]}
        for cid, title, desc in cat_order
        if counts[cid] > 0
    ]

    out = {
        "id": "tatoeba-ko-zh",
        "categories": categories,
        "items": final_items,
    }
    with open(os.path.join(OUT_DIR, "tatoeba-ko-zh.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    return out


def build_hanja_synonyms(dict_by_ko):
    words_path = os.path.join(SRC_ROOT, "hanjadict-data", "tsv", "ko_words.tsv")
    syn_path = os.path.join(SRC_ROOT, "hanjadict-data", "tsv", "ko_synonyms.tsv")
    words_map = {}
    with open(words_path, encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            words_map[row["id"]] = (
                row["headword"].strip(),
                row["hanja"].strip(),
                row["word_type"].strip(),
                row["pos"].strip(),
                row["level"].strip(),
            )

    seen_pair = set()
    items = []
    with open(syn_path, encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            a = words_map.get(row["word_id"])
            b = words_map.get(row["syn_id"])
            if not a or not b:
                continue
            native, sino = None, None
            if a[2] == "고유어" and b[2] == "한자어" and b[1]:
                native, sino = a, b
            elif b[2] == "고유어" and a[2] == "한자어" and a[1]:
                native, sino = b, a
            else:
                continue
            n_ko = clean_headword(native[0])
            s_ko = clean_headword(sino[0])
            nn, ns = norm_ko(n_ko), norm_ko(s_ko)
            if not nn or not ns or nn == ns:
                continue
            if nn not in dict_by_ko or ns not in dict_by_ko:
                continue
            key = (nn, ns)
            if key in seen_pair:
                continue
            seen_pair.add(key)
            n_entry = best_dict_entry(dict_by_ko[nn], native[3])
            s_entry = best_dict_entry(dict_by_ko[ns], sino[3], sino[1])
            zh = to_simp((n_entry["zh"] if n_entry else "") or (s_entry["zh"] if s_entry else ""))
            if not zh:
                continue
            lvl = (n_entry["level"] if n_entry else "") or (s_entry["level"] if s_entry else "")
            if lvl == "초급":
                cat = "hsyn-basic"
            elif lvl == "중급":
                cat = "hsyn-mid"
            else:
                cat = "hsyn-adv"
            items.append({
                "ko": n_ko,
                "sinoKo": s_ko,
                "hanja": sino[1],
                "pos": native[3] or (n_entry["pos"] if n_entry else "명사"),
                "zh": zh,
                "cat": cat,
            })

    cat_order = [
        ("hsyn-basic", "初级固有词↔汉字词", "基础高频固有词对应的汉字词联想"),
        ("hsyn-mid", "中级固有词↔汉字词", "中级固有词与同义汉字词对照"),
        ("hsyn-adv", "高级与扩展联想", "高级书面语与更多固有词↔汉字词对照"),
    ]
    cat_rank = {cid: i for i, (cid, _, _) in enumerate(cat_order)}
    items.sort(key=lambda x: (cat_rank.get(x["cat"], 99), x["ko"], x["sinoKo"]))

    counts = Counter()
    final_items = []
    for i, it in enumerate(items, 1):
        counts[it["cat"]] += 1
        it["id"] = f"ov-hsyn-{i:04d}"
        final_items.append(it)

    categories = [
        {"id": cid, "titleZh": title, "descZh": desc, "count": counts[cid]}
        for cid, title, desc in cat_order
        if counts[cid] > 0
    ]

    out = {
        "id": "hanja-synonyms",
        "categories": categories,
        "items": final_items,
    }
    with open(os.path.join(OUT_DIR, "hanja-synonyms.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    return out


def main():
    dict_by_ko = load_site_dict()
    vp_words = load_vocab_packs()
    freq2002 = load_nikl_freq2002()
    wikt_lookup = load_wikt_lookup()

    nikl = build_nikl(dict_by_ko, freq2002, wikt_lookup)
    wikt = build_wiktionary(dict_by_ko, vp_words)
    tato = build_tatoeba()
    hsyn = build_hanja_synonyms(dict_by_ko)

    manifest = {
        "version": "20261228b",
        "collections": [
            {
                "id": "nikl-graded",
                "titleZh": "国语院分级词库（A/B/C）",
                "shortZh": "国语院分级",
                "descZh": "韩国国立国语院《韩国语学习用词汇目录（2003）》按 A/B/C 分级并结合 2002 现代语料词频排序，释义对齐站内《韩国语基础词典》。",
                "kind": "vocab",
                "file": "data/open-vocab/nikl-graded.json",
                "count": len(nikl["items"]),
                "categories": nikl["categories"],
                "license": "공공누리 제1유형 (KOGL Type 1)",
                "attribution": "국립국어원(2003) 「한국어 학습용 어휘 목록」 및 국립국어원(2002) 「현대 국어 사용 빈도 조사」 (공공누리 제1유형, 출처 표시); 中文释义对齐 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR).",
                "sourceUrl": "https://www.korean.go.kr/front/etcData/etcDataView.do?etc_seq=71",
            },
            {
                "id": "wikt-ext",
                "titleZh": "维基词典中文扩展词库",
                "shortZh": "维基扩展词库",
                "descZh": "源自中文与韩文维基词典（kaikki.org 导出），仅保留站内词典与主题词库尚未收录的去重新词，已统一转为简体中文并按领域分类。",
                "kind": "vocab",
                "file": "data/open-vocab/wikt-ext.json",
                "count": len(wikt["items"]),
                "categories": wikt["categories"],
                "license": "CC BY-SA 4.0",
                "attribution": "Wiktionary contributors (zh.wiktionary.org & ko.wiktionary.org) via kaikki.org (CC BY-SA 4.0，署名并以相同方式共享).",
                "sourceUrl": "https://kaikki.org/zhwiktionary/rawdata.html",
            },
            {
                "id": "tatoeba-ko-zh",
                "titleZh": "韩中双语例句库（Tatoeba）",
                "shortZh": "双语例句",
                "descZh": "Tatoeba 开源社区贡献的韩中双语对照例句，已统一转为简体中文，按句长与场景分类，每条保留原作者署名与原句链接。",
                "kind": "sentences",
                "file": "data/open-vocab/tatoeba-ko-zh.json",
                "count": len(tato["items"]),
                "categories": tato["categories"],
                "license": "CC BY 2.0 FR",
                "attribution": "Tatoeba.org 及各位例句贡献者 (CC BY 2.0 FR，每条均附原作者署名与 Tatoeba 原句链接).",
                "sourceUrl": "https://tatoeba.org/en/downloads",
            },
            {
                "id": "hanja-synonyms",
                "titleZh": "固有词↔汉字词联想",
                "shortZh": "固有↔汉字词",
                "descZh": "精选站内词典双端均收录的韩语固有词与同义汉字词对照（不含出版物引用例句），帮助中文母语者通过汉字词快速记忆固有词。",
                "kind": "vocab",
                "file": "data/open-vocab/hanja-synonyms.json",
                "count": len(hsyn["items"]),
                "categories": hsyn["categories"],
                "license": "CC BY-SA 4.0",
                "attribution": "hanjadict-data (ongocompany/hanjadict-data, CC BY-SA 4.0，仅采用词目同义关系，不含版权例句) + 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR).",
                "sourceUrl": "https://github.com/ongocompany/hanjadict-data",
            },
        ],
    }
    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print("=== BUILD SUMMARY ===")
    total_bytes = 0
    for fn in sorted(os.listdir(OUT_DIR)):
        sz = os.path.getsize(os.path.join(OUT_DIR, fn))
        total_bytes += sz
        print(f"  {fn}: {sz:,} bytes ({sz/1024:.1f} KB)")
    print(f"  TOTAL: {total_bytes:,} bytes ({total_bytes/1024/1024:.2f} MB)")
    for c in manifest["collections"]:
        print(f"\n[{c['id']}] total={c['count']}")
        for cat in c["categories"]:
            print(f"  - {cat['id']} ({cat['titleZh']}): {cat['count']}")


if __name__ == "__main__":
    main()
