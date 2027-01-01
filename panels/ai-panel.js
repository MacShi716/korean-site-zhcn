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

  function currentMemberState() {
    const s = readTutorSession();
    const st = window.__aiMemberState;
    if (!s || !st || st.userId !== s.userId) return null;
    return st;
  }

  function isConfirmedActiveMember() {
    const st = currentMemberState();
    return !!(st && st.loaded && st.ok && st.isMember && st.quotaRemaining > 0);
  }

  function isConfirmedLockedMember() {
    const st = currentMemberState();
    return !!(st && st.loaded && st.ok && (!st.isMember || !(st.quotaRemaining > 0)));
  }

  function lockBannerText() {
    const st = currentMemberState();
    if (st && st.loaded && st.ok && st.isMember && !(st.quotaRemaining > 0)) {
      return t('aiMemberLockQuota');
    }
    return t('aiMemberLockBanner');
  }

  function focusMembershipSection() {
    const card = document.getElementById('ai-membership-card');
    if (card) {
      try { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      card.classList.add('highlight');
      setTimeout(() => { try { card.classList.remove('highlight'); } catch (e) {} }, 1800);
    }
    if (!readTutorSession()) {
      const loginBtn = document.getElementById('ai-login-btn');
      if (loginBtn) { try { loginBtn.focus(); } catch (e) {} }
    } else {
      const redeemInp = document.getElementById('ai-redeem-input');
      if (redeemInp) { try { redeemInp.focus(); } catch (e) {} }
    }
  }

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
    +'<div class="ai-member-card" id="ai-membership-card">'
    +'<div class="ai-member-head"><h4>'+esc(t('aiMembershipTitle'))+'</h4><span class="badge">'+esc(t('aiPilotTag'))+'</span></div>'
    +(session ? '<div class="ai-member-status"><span id="ai-member-status-text">'+esc(
        window.__aiMemberState && window.__aiMemberState.userId === session.userId && window.__aiMemberState.loaded
          ? (window.__aiMemberState.ok
              ? (window.__aiMemberState.isMember ? t('aiStatusMember') : t('aiStatusFree')).replace('{n}', String(window.__aiMemberState.quotaRemaining))
              : t('aiStatusUnavailable'))
          : t('aiStatusChecking')
      )+'</span><button type="button" class="chip" id="ai-membership-refresh">'+esc(t('aiStatusRefresh'))+'</button></div>' : '')
    +'<div class="muted" style="font-size:.76rem;margin-bottom:4px">'+esc(t('aiPlansHeading'))+'</div>'
    +'<div class="ai-plans" id="ai-plans-list">'
    +'<div class="ai-plan-item"><strong>'+esc(t('aiPlanStarter'))+'</strong><span>'+esc(t('aiPlanStarterDesc'))+'</span></div>'
    +'<div class="ai-plan-item"><strong>'+esc(t('aiPlanMonthly'))+'</strong><span>'+esc(t('aiPlanMonthlyDesc'))+'</span></div>'
    +'<div class="ai-plan-item"><strong>'+esc(t('aiPlanTerm'))+'</strong><span>'+esc(t('aiPlanTermDesc'))+'</span></div>'
    +'</div>'
    +'<form id="ai-redeem-form" autocomplete="off">'
    +'<label for="ai-redeem-input" class="muted" style="font-size:.76rem;display:block">'+esc(t('aiRedeemHeading'))+'</label>'
    +'<div class="ai-redeem-row">'
    +'<input type="text" id="ai-redeem-input" maxlength="24" placeholder="'+esc(t('aiRedeemPlaceholder'))+'" aria-label="'+esc(t('aiRedeemHeading'))+'">'
    +'<button type="submit" class="btn secondary" id="ai-redeem-btn">'+esc(t('aiRedeemBtn'))+'</button>'
    +'</div>'
    +'<p class="ai-redeem-msg" id="ai-redeem-msg" role="status" aria-live="polite"></p>'
    +'</form>'
    +'</div>'
    +'</div></div>';

  const compareHtml =
    '<div class="card" id="ai-compare-card" style="margin-bottom:10px">'
    +'<h3 style="margin:0 0 8px;font-size:.96rem">'+esc(t('aiCompareTitle'))+'</h3>'
    +'<div class="ai-compare-grid">'
    +'<div class="ai-compare-col"><h4>'+esc(t('aiCompareFreeTitle'))+'</h4><ul>'
    +'<li>'+esc(t('aiCompareFree1'))+'</li>'
    +'<li>'+esc(t('aiCompareFree2'))+'</li>'
    +'<li>'+esc(t('aiCompareFree3'))+'</li>'
    +'</ul></div>'
    +'<div class="ai-compare-col member"><h4>'+esc(t('aiCompareMemberTitle'))+'</h4><ul>'
    +'<li>'+esc(t('aiCompareMember1'))+'</li>'
    +'<li>'+esc(t('aiCompareMember2'))+'</li>'
    +'<li>'+esc(t('aiCompareMember3'))+'</li>'
    +'</ul></div>'
    +'</div></div>';

  const demos = [
    { tab: t('aiDemoTab1'), input: t('aiDemo1In'), output: t('aiDemo1Out') },
    { tab: t('aiDemoTab2'), input: t('aiDemo2In'), output: t('aiDemo2Out') },
    { tab: t('aiDemoTab3'), input: t('aiDemo3In'), output: t('aiDemo3Out') },
  ];
  const activeDemo = Math.max(0, Math.min(demos.length - 1, Number(window.__aiDemoTab) || 0));
  const curDemo = demos[activeDemo];
  const demoHtml =
    '<div class="card ai-demo-card" id="ai-demo-showcase">'
    +'<div class="row space"><h3 style="margin:0;font-size:.96rem">'+esc(t('aiDemoTitle'))+'</h3><span class="badge">'+esc(t('aiDemoBadge'))+'</span></div>'
    +'<div class="ai-demo-tabs" role="tablist" aria-label="'+esc(t('aiDemoTitle'))+'">'
    + demos.map((d, idx) =>
        '<button type="button" class="chip soft'+(idx === activeDemo ? ' active' : '')+'" role="tab" aria-selected="'+(idx === activeDemo ? 'true' : 'false')+'" data-ai-demo-tab="'+idx+'">'+esc(d.tab)+'</button>'
      ).join('')
    +'</div>'
    +'<div class="ai-demo-box" id="ai-demo-box">'
    +'<div class="ai-demo-row"><span class="ai-demo-label">'+esc(t('aiDemoYou'))+'</span><div id="ai-demo-input">'+esc(curDemo.input)+'</div></div>'
    +'<div class="ai-demo-row"><span class="ai-demo-label">'+esc(t('aiDemoTutor'))+'</span><div class="ai-demo-reply" id="ai-demo-output">'+esc(curDemo.output)+'</div></div>'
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
      } else if (code === 'membership_required' || code === 'quota_exhausted') {
        msgsHtml +=
          '<div class="ai-msg-actions">'
          +'<button type="button" class="btn secondary" data-ai-goto-member>'+esc(t('aiMemberLockCta'))+'</button>'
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
  const showLockBanner = !isConfirmedActiveMember();
  const lockBannerHtml =
    '<div class="ai-lock-banner" id="ai-member-lock-banner"'+(showLockBanner ? '' : ' hidden')+'>'
    +'<span id="ai-member-lock-text">🔒 '+esc(lockBannerText())+'</span>'
    +'<button type="button" class="btn secondary" id="ai-lock-cta">'+esc(t('aiMemberLockCta'))+'</button>'
    +'</div>';

  el.innerHTML =
    '<div class="card" style="margin-bottom:10px">'
    +'<div class="row space"><h2 style="margin:0">'+esc(t('aiTitle'))+'</h2><span class="badge">'+esc(t('aiTutorTag'))+'</span></div>'
    +'<p class="muted" style="margin:6px 0 0">'+esc(t('aiDesc'))+'</p>'
    +'</div>'
    + compareHtml
    + demoHtml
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
    + lockBannerHtml
    +'<div class="ai-compose">'
    +'<textarea id="ai-input" placeholder="'+esc(t('aiInputPh'))+'" rows="3"></textarea>'
    +'<div class="row">'
    +'<button type="button" class="btn secondary tr-mic'+(SR ? '' : ' mic-unsupported')+'" id="ai-mic" aria-disabled="'+(SR ? 'false' : 'true')+'">🎙 '+esc(t('aiMic'))+'</button>'
    +'<button type="button" class="btn" id="ai-send"'+(aiSending ? ' disabled' : '')+'>'+esc(t('aiSend'))+'</button>'
    +'<span class="muted grow" id="ai-status">'+esc(statusText)+'</span>'
    +'</div>'
    +(SR ? '' : '<div class="muted" id="ai-mic-note" style="font-size:.78rem">'+esc(t('aiMicUnsupported'))+'</div>')
    +'</div></div></div>';

  // Demo showcase tabs
  el.querySelectorAll('[data-ai-demo-tab]').forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.getAttribute('data-ai-demo-tab')) || 0;
      window.__aiDemoTab = idx;
      const d = demos[idx] || demos[0];
      el.querySelectorAll('[data-ai-demo-tab]').forEach((b, i) => {
        b.classList.toggle('active', i === idx);
        b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      const inEl = document.getElementById('ai-demo-input');
      const outEl = document.getElementById('ai-demo-output');
      if (inEl) inEl.textContent = d.input;
      if (outEl) outEl.textContent = d.output;
    };
  });

  const openLogin = () => openAuthPanel();
  const guideLogin = document.getElementById('ai-login-btn');
  if (guideLogin) guideLogin.onclick = openLogin;
  el.querySelectorAll('[data-ai-login]').forEach(btn => { btn.onclick = openLogin; });
  el.querySelectorAll('[data-ai-goto-member]').forEach(btn => { btn.onclick = focusMembershipSection; });
  const lockCta = document.getElementById('ai-lock-cta');
  if (lockCta) lockCta.onclick = focusMembershipSection;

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

  // Pre-fill prompt if navigated from "Ask AI Tutor (Member)"
  const prefill = window.__pendingAiPrompt || (state.aiChat && state.aiChat.draftPrompt) || '';
  if (input && prefill) {
    input.value = prefill;
    window.__pendingAiPrompt = '';
    if (state.aiChat && state.aiChat.draftPrompt) {
      state.aiChat.draftPrompt = '';
      saveState();
    }
    try { input.focus(); } catch (e) {}
  }

  function syncLockBanner() {
    const banner = document.getElementById('ai-member-lock-banner');
    const txt = document.getElementById('ai-member-lock-text');
    if (txt) txt.textContent = '🔒 ' + lockBannerText();
    if (banner) banner.hidden = isConfirmedActiveMember();
  }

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
      toast(t('aiMemberLockBanner'));
      focusMembershipSection();
      return;
    }
    if (isConfirmedLockedMember()) {
      const st = currentMemberState();
      const code = (st && st.isMember) ? 'quota_exhausted' : 'membership_required';
      const msgText = lockBannerText();
      state.aiChat.messages.push({
        id: aiUid(), role: 'system', content: msgText, at, code,
      });
      saveState();
      renderAI();
      toast(msgText);
      focusMembershipSection();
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
        const st = currentMemberState();
        if (st) st.quotaRemaining = result.quotaRemaining;
      }
    } else {
      state.aiChat.messages.push({
        id: aiUid(), role: 'system', content: result.error || t('aiErr'),
        at: new Date().toISOString(), code: result.code || 'ai_error',
      });
      if (result.code === 'membership_required' || result.code === 'quota_exhausted') {
        focusMembershipSection();
      }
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

  async function refreshMemberStatus(force) {
    const curSession = readTutorSession();
    const statusEl = document.getElementById('ai-member-status-text');
    if (!curSession || !statusEl) return;
    window.__aiMemberState = window.__aiMemberState || {};
    if (!force && window.__aiMemberState.userId === curSession.userId && (window.__aiMemberState.loaded || window.__aiMemberState.loading)) {
      syncLockBanner();
      return;
    }
    window.__aiMemberState = { userId: curSession.userId, loading: true, loaded: false, ok: false, isMember: false, quotaRemaining: 0 };
    statusEl.textContent = t('aiStatusChecking');
    const res = await fetchMembershipStatus();
    window.__aiMemberState = {
      userId: curSession.userId,
      loading: false,
      loaded: true,
      ok: !!res.ok,
      isMember: !!res.isMember,
      quotaRemaining: typeof res.quotaRemaining === 'number' ? res.quotaRemaining : 0,
    };
    const latestEl = document.getElementById('ai-member-status-text');
    if (latestEl) {
      latestEl.textContent = res.ok
        ? (res.isMember ? t('aiStatusMember') : t('aiStatusFree')).replace('{n}', String(res.quotaRemaining))
        : t('aiStatusUnavailable');
    }
    syncLockBanner();
  }

  const refreshBtn = document.getElementById('ai-membership-refresh');
  if (refreshBtn) refreshBtn.onclick = () => refreshMemberStatus(true);
  if (session) refreshMemberStatus(false);

  const redeemForm = document.getElementById('ai-redeem-form');
  const redeemInput = document.getElementById('ai-redeem-input');
  const redeemBtn = document.getElementById('ai-redeem-btn');
  const redeemMsg = document.getElementById('ai-redeem-msg');
  if (redeemInput) {
    redeemInput.oninput = () => {
      const pos = redeemInput.selectionStart;
      redeemInput.value = redeemInput.value.toUpperCase();
      if (pos != null) {
        try { redeemInput.setSelectionRange(pos, pos); } catch (e) {}
      }
    };
  }
  if (redeemForm && redeemInput && redeemBtn && redeemMsg) {
    redeemForm.onsubmit = async (ev) => {
      ev.preventDefault();
      if (redeemBtn.disabled) return;
      redeemBtn.disabled = true;
      redeemBtn.textContent = t('aiRedeeming');
      redeemMsg.className = 'ai-redeem-msg';
      redeemMsg.textContent = '';
      const result = await redeemMembershipCode(redeemInput.value);
      redeemBtn.disabled = false;
      redeemBtn.textContent = t('aiRedeemBtn');
      if (result.ok) {
        redeemInput.value = '';
        redeemMsg.className = 'ai-redeem-msg ok';
        redeemMsg.textContent = result.message;
        window.__aiMemberState = {
          userId: (readTutorSession() || {}).userId || '',
          loading: false,
          loaded: true,
          ok: true,
          isMember: true,
          quotaRemaining: result.quotaRemaining,
        };
        const latestEl = document.getElementById('ai-member-status-text');
        if (latestEl) {
          latestEl.textContent = t('aiStatusMember').replace('{n}', String(result.quotaRemaining));
        }
        syncLockBanner();
      } else {
        redeemMsg.className = 'ai-redeem-msg err';
        redeemMsg.textContent = result.error || t('aiErr');
      }
    };
  }

  const box = document.getElementById('ai-msgs');
  if (box) box.scrollTop = box.scrollHeight;
};
