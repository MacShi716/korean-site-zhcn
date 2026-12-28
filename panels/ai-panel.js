/* 首屏不需要的面板代码，第一次打开该面板（或空闲时预取）才加载。依赖 app.js 里的全局函数和状态。 */
window.__lazyPanelReal = window.__lazyPanelReal || {};
window.__lazyPanelReal.renderAI = function renderAI() {
  ensureAiChat();
  const el = document.getElementById('panel-ai');
  if (!el) return;
  const msgs = state.aiChat.messages || [];
  const session = readTutorSession();
  const SR = getSpeechRecognition();
  const autoSpeak = state.aiChat.autoSpeak !== false;
  const quota = state.aiChat.lastQuotaRemaining;
  const sttLang = aiSttLang();
  const langOptions = [
    { value: 'zh-CN', label: state.uiLang === 'ko' ? '중국어' : state.uiLang === 'en' ? 'Chinese' : '中文' },
    { value: 'en-US', label: 'English' },
    { value: 'ko-KR', label: '한국어' },
  ];
  const sttOptions = langOptions.map(option =>
    '<option value="'+option.value+'"'+(option.value === sttLang ? ' selected' : '')+'>'+esc(option.label)+'</option>'
  ).join('');

  let guideHtml =
    '<div class="ai-filter-panel" id="ai-guide">'
    +'<div class="ai-filter-head"><h3>'+esc(t('aiGuideTitle'))+'</h3><span class="badge">'+esc(t('aiTutorTag'))+'</span></div>'
    +'<ul class="ai-guide-list">'
    +'<li>'+esc(t('aiGuide1'))+'</li>'
    +'<li>'+esc(t('aiGuide2'))+'</li>'
    +'<li>'+esc(t('aiGuide3'))+'</li>'
    +'<li>'+esc(t('aiGuide4'))+'</li>'
    +'</ul>'
    +'<div class="ai-gate-box" id="ai-gate-box">'
    +'<p class="muted" style="margin:0 0 8px">'+esc(session ? t('aiSignedIn') : t('aiNotSignedIn'))+'</p>'
    +(session ? '' : '<button type="button" class="btn secondary block" id="ai-login-btn">'+esc(t('aiSignIn'))+'</button>')
    +'<p class="ai-notice" style="margin:10px 0 0">'+esc(t('aiMembershipNote'))+'</p>'
    +'<p class="muted" style="margin:8px 0 0;font-size:.78rem">'+esc(t('aiPracticeFree'))+'</p>'
    +'<p class="muted" style="margin:4px 0 0;font-size:.78rem">'+esc(t('aiMembershipGap'))+'</p>'
    +'<p class="muted" style="margin:4px 0 0;font-size:.78rem">'+esc(t('aiHistoryLocal'))+'</p>'
    +'</div></div>';

  let msgsHtml = '';
  if (!msgs.length) {
    msgsHtml = '<div class="ai-empty">'+esc(t('aiEmpty'))+'</div>';
  } else {
    msgs.forEach(m => {
      const role = m.role === 'user' ? 'user' : (m.role === 'assistant' ? 'assistant' : 'system');
      const code = typeof m.code === 'string' ? m.code : '';
      msgsHtml +=
        '<div class="ai-msg '+role+'" data-msg-id="'+esc(m.id)+'"'+(code ? ' data-code="'+esc(code)+'"' : '')+'>'
        +'<div class="ai-msg-body">'+esc(m.content || '')+'</div>';
      if (role === 'assistant') {
        msgsHtml +=
          '<div class="ai-msg-actions">'
          +'<button type="button" class="chip" data-ai-speak-msg="'+esc(m.id)+'">🔊 '+esc(t('aiSpeakMsg'))+'</button>'
          +'<button type="button" class="chip" data-ai-copy-msg="'+esc(m.id)+'">'+esc(t('aiCopyMsg'))+'</button>'
          +'<button type="button" class="chip soft'+(isAiFav(m.id) ? ' active' : '')+'" data-ai-fav-msg="'+esc(m.id)+'">'+(isAiFav(m.id) ? '★ ' : '☆ ')+esc(isAiFav(m.id) ? t('trUnfav') : t('trFav'))+'</button>'
          +'</div>';
      } else if (role === 'user') {
        msgsHtml +=
          '<div class="ai-msg-actions">'
          +(hasHangul(m.content) ? '<button type="button" class="chip gloss-speak" data-ko="'+esc(String(m.content || '').trim())+'">🔊 '+esc(t('trSpeak'))+'</button>' : '')
          +'<button type="button" class="chip" data-ai-copy-msg="'+esc(m.id)+'">'+esc(t('aiCopyMsg'))+'</button>'
          +'<button type="button" class="chip soft'+(isAiFav(m.id) ? ' active' : '')+'" data-ai-fav-msg="'+esc(m.id)+'">'+(isAiFav(m.id) ? '★ ' : '☆ ')+esc(isAiFav(m.id) ? t('trUnfav') : t('trFav'))+'</button>'
          +'</div>';
      } else if (code === 'login_required') {
        msgsHtml +=
          '<div class="ai-msg-actions">'
          +'<button type="button" class="btn secondary" data-ai-login>'+esc(t('aiSignIn'))+'</button>'
          +'</div>';
      }
      msgsHtml += '</div>';
    });
  }

  const autoLabel = autoSpeak ? '🔊 ' + t('aiAutoSpeakOn') : '🔇 ' + t('aiAutoSpeakOff');
  let statusText = '';
  if (aiSending) statusText = t('aiSending');
  else if (typeof quota === 'number') statusText = tf('aiQuotaRemaining', { n: quota });
  else if (!session) statusText = t('aiNotSignedIn');
  const sessionNotice = session ? '' : '<div class="ai-notice" id="ai-session-notice">'+esc(t('aiLoginRequired'))+'</div>';

  el.innerHTML =
    '<div class="card" style="margin-bottom:10px">'
    +'<div class="row space"><h2 style="margin:0">'+esc(t('aiTitle'))+'</h2><span class="badge">'+esc(t('aiTutorTag'))+'</span></div>'
    +'<p class="muted" style="margin:6px 0 0">'+esc(t('aiDesc'))+'</p>'
    +'</div>'
    +'<div class="ai-layout">'
    + guideHtml
    +'<div class="ai-chat-card">'
    +'<div class="ai-chat-toolbar">'
    +'<button type="button" class="btn ghost" id="ai-autospeak" aria-pressed="'+(autoSpeak ? 'true' : 'false')+'">'+esc(autoLabel)+'</button>'
    +'<label class="muted ai-stt-label" for="ai-stt-lang">'+esc(t('aiSttLang'))+'</label>'
    +'<select id="ai-stt-lang" aria-label="'+esc(t('aiSttLang'))+'">'+sttOptions+'</select>'
    +'<span class="grow"></span>'
    +'<button type="button" class="btn ghost" id="ai-new-chat">'+esc(t('aiNewChat'))+'</button>'
    +'<button type="button" class="btn ghost" id="ai-clear-chat">'+esc(t('aiClearChat'))+'</button>'
    +'<button type="button" class="btn secondary" id="ai-copy-all">'+esc(t('aiCopyAll'))+'</button>'
    +'<div class="seg" id="ai-save-seg" aria-label="'+esc(t('aiSaveLocal'))+'">'
    +'<button type="button" data-ai-save="txt">'+esc(t('aiSaveTxt'))+'</button>'
    +'<button type="button" data-ai-save="json">'+esc(t('aiSaveJson'))+'</button>'
    +'</div>'
    +'</div>'
    + sessionNotice
    +'<div class="ai-msgs" id="ai-msgs">'+msgsHtml+'</div>'
    +'<div class="ai-compose">'
    +'<textarea id="ai-input" placeholder="'+esc(t('aiInputPh'))+'" rows="3"></textarea>'
    +'<div class="row">'
    +'<button type="button" class="btn secondary tr-mic'+(SR ? '' : ' mic-unsupported')+'" id="ai-mic" aria-disabled="'+(SR ? 'false' : 'true')+'">🎙 '+esc(t('aiMic'))+'</button>'
    +'<button type="button" class="btn" id="ai-send"'+(aiSending ? ' disabled' : '')+'>'+esc(t('aiSend'))+'</button>'
    +'<span class="muted grow" id="ai-status">'+esc(statusText)+'</span>'
    +'</div>'
    +(SR ? '' : '<div class="muted" id="ai-mic-note" style="font-size:.78rem">'+esc(t('aiMicUnsupported'))+'</div>')
    +'</div></div></div>';

  const openLogin = () => openAuthPanel();
  const guideLogin = document.getElementById('ai-login-btn');
  if (guideLogin) guideLogin.onclick = openLogin;
  el.querySelectorAll('[data-ai-login]').forEach(btn => { btn.onclick = openLogin; });

  const autoBtn = document.getElementById('ai-autospeak');
  if (autoBtn) autoBtn.onclick = () => {
    ensureAiChat();
    state.aiChat.autoSpeak = !state.aiChat.autoSpeak;
    saveState();
    const on = state.aiChat.autoSpeak;
    autoBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    autoBtn.textContent = on ? '🔊 ' + t('aiAutoSpeakOn') : '🔇 ' + t('aiAutoSpeakOff');
  };

  const sttSelect = document.getElementById('ai-stt-lang');
  if (sttSelect) sttSelect.onchange = () => {
    ensureAiChat();
    state.aiChat.sttLang = sttSelect.value;
    saveState();
  };

  const newBtn = document.getElementById('ai-new-chat');
  const clearBtn = document.getElementById('ai-clear-chat');
  const copyAllBtn = document.getElementById('ai-copy-all');
  if (newBtn) newBtn.onclick = () => {
    ensureAiChat();
    state.aiChat.messages = [];
    saveState();
    renderAI();
  };
  if (clearBtn) clearBtn.onclick = () => {
    ensureAiChat();
    state.aiChat.messages = [];
    saveState();
    renderAI();
  };
  if (copyAllBtn) copyAllBtn.onclick = async () => {
    ensureAiChat();
    const plain = aiConversationPlainText(state.aiChat.messages);
    const ok = await copyTextToClipboard(plain);
    toast(ok ? t('aiCopied') : t('aiErr'));
  };
  el.querySelectorAll('[data-ai-save]').forEach(btn => {
    btn.onclick = () => saveAiConversation(btn.getAttribute('data-ai-save'));
  });
  el.querySelectorAll('[data-ai-copy-msg]').forEach(btn => {
    btn.onclick = async () => {
      ensureAiChat();
      const id = btn.getAttribute('data-ai-copy-msg');
      const msg = (state.aiChat.messages || []).find(m => m.id === id);
      if (!msg) return;
      const plain = aiPlainLabel(msg.role) + ': ' + String(msg.content || '');
      const ok = await copyTextToClipboard(plain);
      toast(ok ? t('aiCopied') : t('aiErr'));
    };
  });
  el.querySelectorAll('[data-ai-fav-msg]').forEach(btn => {
    btn.onclick = () => toggleAiFavorite(btn.getAttribute('data-ai-fav-msg'));
  });
  el.querySelectorAll('[data-ai-speak-msg]').forEach(btn => {
    btn.onclick = () => {
      ensureAiChat();
      const id = btn.getAttribute('data-ai-speak-msg');
      const msg = (state.aiChat.messages || []).find(m => m.id === id);
      if (msg) speakTutorText(msg.content);
    };
  });

  const micBtn = document.getElementById('ai-mic');
  if (micBtn) micBtn.onclick = startAiMic;
  const sendBtn = document.getElementById('ai-send');
  const input = document.getElementById('ai-input');

  async function doSend() {
    if (aiSending || !input) return;
    const text = (input.value || '').trim();
    if (!text) return;
    ensureAiChat();
    const at = new Date().toISOString();
    if (!readTutorSession()) {
      state.aiChat.messages.push({
        id: aiUid(), role: 'system', content: t('aiLoginRequired'), at, code: 'login_required',
      });
      saveState();
      renderAI();
      return;
    }
    state.aiChat.messages.push({ id: aiUid(), role: 'user', content: text, at });
    input.value = '';
    aiSending = true;
    saveState();
    renderAI();

    const history = state.aiChat.messages
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role, content: m.content }));
    const result = await callAI(history);

    ensureAiChat();
    aiSending = false;
    if (result.ok) {
      state.aiChat.messages.push({
        id: aiUid(), role: 'assistant', content: result.content,
        at: new Date().toISOString(),
      });
      if (typeof result.quotaRemaining === 'number') {
        state.aiChat.lastQuotaRemaining = result.quotaRemaining;
      }
    } else {
      state.aiChat.messages.push({
        id: aiUid(), role: 'system', content: result.error || t('aiErr'),
        at: new Date().toISOString(), code: result.code || 'ai_error',
      });
    }
    saveState();
    renderAI();
    if (result.ok && state.aiChat.autoSpeak) speakTutorText(result.content);
  }

  if (sendBtn) sendBtn.onclick = doSend;
  if (input) {
    input.onkeydown = (ev) => {
      if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
        ev.preventDefault();
        if (!aiSending) doSend();
      }
    };
  }

  const box = document.getElementById('ai-msgs');
  if (box) box.scrollTop = box.scrollHeight;
};
