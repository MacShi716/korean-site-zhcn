/* 侧栏菜单的唯一来源：首页、翻译页、学习星云页都读这里，增删菜单只改这一个文件。
 * 条目 page 表示它有独立页面；没有 page 的条目在首页内是面板，其他页面用 index.html?panel=<id> 打开。 */
(function (global) {
  var ITEMS = [
    { id: 'translate', icon: '💬', key: 'nav_translate', page: 'translate.html' },
    { id: 'practice', icon: '✏️', key: 'nav_practice' },
    { id: 'hangul-basics', icon: '🔤', key: 'nav_hangul_basics' },
    { id: 'sentence-lab', icon: '✍️', key: 'nav_sentence_lab' },
    { id: 'dialogues', icon: '🗣️', key: 'nav_dialogues' },
    { id: 'survival-cards', icon: '🧳', key: 'nav_survival_cards' },
    { id: 'nebula', icon: '🌌', key: 'nav_nebula', page: 'nebula.html' },
    { id: '3d', icon: '🧊', key: 'nav_3d' },
    { id: 'video', icon: '🎬', key: 'nav_video' },
    { id: 'review-hub', icon: '🔁', key: 'nav_review_hub' },
    { id: 'favorites', icon: '⭐', key: 'nav_favorites' },
    { id: 'ai', icon: '🤖', key: 'nav_ai' },
    { id: 'settings', icon: '⚙️', key: 'nav_settings' },
    { spacer: true },
    { id: 'grammar', icon: '🧩', key: 'nav_grammar' },
    { id: 'topik-mock', icon: '📝', key: 'nav_topik_mock' },
    { id: 'browse', icon: '📚', key: 'nav_browse' },
    { id: 'hanja-roots', icon: '🀄', key: 'nav_hanja_roots' }
  ];

  var LABELS = {
    zh: {
      nav_translate: '翻译', nav_practice: '练习', nav_hangul_basics: '韩文字母', nav_sentence_lab: '造句听写', nav_dialogues: '情景对话', nav_survival_cards: '生存速查', nav_nebula: '学习星云',
      nav_3d: '3D 互动', nav_video: '视频学习', nav_review_hub: '复习', nav_favorites: '收藏', nav_ai: 'AI 导师',
      nav_settings: '设置', nav_grammar: '语法', nav_topik_mock: 'TOPIK 模考', nav_browse: '词库', nav_hanja_roots: '汉字词根'
    },
    ko: {
      nav_translate: '번역', nav_practice: '연습', nav_hangul_basics: '한글 기초', nav_sentence_lab: '문장·받아쓰기', nav_dialogues: '상황 회화', nav_survival_cards: '생활 카드', nav_nebula: '학습 성운',
      nav_3d: '3D 체험', nav_video: '영상', nav_review_hub: '복습', nav_favorites: '즐겨찾기', nav_ai: 'AI 튜터',
      nav_settings: '설정', nav_grammar: '문법', nav_topik_mock: 'TOPIK 모의고사', nav_browse: '목록', nav_hanja_roots: '한자 어근'
    },
    en: {
      nav_translate: 'Translate', nav_practice: 'Practice', nav_hangul_basics: 'Hangul basics', nav_sentence_lab: 'Sentence lab', nav_dialogues: 'Dialogues', nav_survival_cards: 'Survival cards', nav_nebula: 'Learning nebula',
      nav_3d: '3D practice', nav_video: 'Video', nav_review_hub: 'Review', nav_favorites: 'Favorites', nav_ai: 'AI Tutor',
      nav_settings: 'Settings', nav_grammar: 'Grammar', nav_topik_mock: 'TOPIK mock', nav_browse: 'Browse', nav_hanja_roots: 'Hanja roots'
    }
  };

  /** 其他页面（翻译、星云）用：每项都给出可点的 href。 */
  function hrefFor(item) {
    if (item.page) return item.page;
    if (item.id === 'practice') return 'index.html';
    return 'index.html?panel=' + item.id;
  }
  function label(lang, key) {
    var pack = LABELS[lang] || LABELS.zh;
    return pack[key] != null ? pack[key] : (LABELS.zh[key] || key);
  }

  /* 移动端抽屉：菜单按钮的 aria-label 跟界面语言走，按 Esc 关闭。三个页面共用。 */
  /* 「跳到正文」链接文案（三个页面共用，跟界面语言走）。 */
  var SKIP_LABELS = { zh: '跳到正文', ko: '본문으로 건너뛰기', en: 'Skip to main content' };
  function paintSkipLink(doc) {
    var link = doc && doc.querySelector ? doc.querySelector('.skip-link') : null;
    if (link) link.textContent = SKIP_LABELS[uiLang(doc)] || SKIP_LABELS.zh;
  }
  var DRAWER_LABELS = {
    zh: { open: '打开菜单', close: '关闭菜单' },
    ko: { open: '메뉴 열기', close: '메뉴 닫기' },
    en: { open: 'Open menu', close: 'Close menu' }
  };
  function uiLang(doc) {
    var l = String((doc.documentElement && doc.documentElement.lang) || 'zh').toLowerCase();
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('en') === 0) return 'en';
    return 'zh';
  }
  function drawerLabel(lang, open) {
    var pack = DRAWER_LABELS[lang] || DRAWER_LABELS.zh;
    return open ? pack.close : pack.open;
  }
  function wireDrawer(doc) {
    doc = doc || (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.body) return false;
    var toggle = doc.getElementById('nav-toggle');
    if (!toggle || toggle.getAttribute('data-drawer-wired') === '1') return false;
    toggle.setAttribute('data-drawer-wired', '1');
    if (doc.getElementById('main-nav')) toggle.setAttribute('aria-controls', 'main-nav');
    function paint() {
      var open = doc.body.classList.contains('nav-open');
      toggle.setAttribute('aria-label', drawerLabel(uiLang(doc), open));
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      paintSkipLink(doc);
    }
    paint();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(paint).observe(doc.body, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(paint).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    doc.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      if (!doc.body.classList.contains('nav-open')) return;
      doc.body.classList.remove('nav-open');
      paint();
      try { toggle.focus(); } catch (e) { /* ignore */ }
    });
    return true;
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { wireDrawer(document); });
    else wireDrawer(document);
  }

  global.SITE_NAV = { items: ITEMS, labels: LABELS, hrefFor: hrefFor, label: label, drawerLabels: DRAWER_LABELS, drawerLabel: drawerLabel, wireDrawer: wireDrawer, skipLabels: SKIP_LABELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.SITE_NAV;
})(typeof window !== 'undefined' ? window : globalThis);
