/* 首屏不需要的面板代码，第一次打开该面板（或空闲时预取）才加载。依赖 app.js 里的全局函数和状态。 */
window.__lazyPanelReal = window.__lazyPanelReal || {};
window.__lazyPanelReal.renderSettings = function renderSettings() {
  const el = document.getElementById('panel-settings');
  if (!state.translateSetup) state.translateSetup = defaultState().translateSetup;
  const setup = state.translateSetup;
  const levels = ['beginner',1,2,3,4,5,6];
  el.innerHTML =
    '<div class="card"><h2>'+esc(t('settingsTitle'))+'</h2>'
    +'<p class="muted">'+esc(t('settingsHint'))+'</p>'
    +'<p class="muted">'+esc(t('topikNote'))+'</p>'
    +'<p class="muted">'+esc(t('privacy'))+'</p>'
    +'</div>'
    +'<div class="card" id="s-account"><h3>'+esc(t('authAccount'))+'</h3>'
    +'<p class="muted" id="s-auth-status">'+esc(authStatusText())+'</p>'
    +(isAuthed()
      ? '<p class="muted">'+esc(t('authSavedLocal'))+'</p>'
        +'<button type="button" class="btn secondary" id="s-manage">'+esc(t('authManage'))+'</button>'
      : '<p class="muted">'+esc(t('authGuestSaveHint'))+'</p>'
        +'<button type="button" class="btn" id="s-login">'+esc(t('authTopLogin'))+'</button>')
    +'</div>'
    +'<div class="card"><h3>'+esc(t('settingsProfile'))+'</h3>'
    +'<p class="muted">'+esc(t('settingsProfileHint'))+'</p>'
    +'<div class="field"><label>'+esc(t('trNative'))+'</label>'
    +'<div class="choice-grid" id="set-native" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
    +['zh','en','ko'].map(l =>
      '<button type="button" class="chip '+(setup.nativeLang===l?'active':'')+'" data-v="'+l+'">'+esc(t('lang_'+l))+'</button>'
    ).join('')
    +'</div></div>'
    +'<div class="field"><label>'+esc(t('trGoal'))+'</label>'
    +'<input type="text" id="set-goal" value="'+esc(setup.goal||'')+'" placeholder="'+esc(t('trGoalPh'))+'"></div>'
    +'<div class="field"><label>'+esc(t('trLevel'))+'</label>'
    +'<select id="set-level">'
    + levels.map(lv => {
        const label = lv === 'beginner' ? t('trLevelBeginner') : ('TOPIK '+lv);
        return '<option value="'+lv+'"'+(String(setup.level)===String(lv)?' selected':'')+'>'+esc(label)+'</option>';
      }).join('')
    +'</select></div>'
    +'<div class="field"><label>'+esc(t('trVoice'))+'</label>'
    +'<div class="seg" id="set-voice">'
    +'<button type="button" data-v="1" class="'+(setup.voiceOn?'active':'')+'">'+esc(t('trVoiceOn'))+'</button>'
    +'<button type="button" data-v="0" class="'+(!setup.voiceOn?'active':'')+'">'+esc(t('trVoiceOff'))+'</button>'
    +'</div></div>'
    +'<button type="button" class="btn block" id="set-save-profile">'+esc(t('saveProfile'))+'</button>'
    +'</div>'
    +'<div id="daily-goal-settings-clear"></div>'
    +'<div class="card" id="s-ko-voice"><h3>'+esc(t('koVoiceTitle'))+'</h3>'
    +'<p class="muted">'+esc(t('koVoiceHint'))+'</p>'
    +'<div class="field"><label for="s-ko-engine">'+esc(t('koVoiceTitle'))+'</label>'
    +'<select id="s-ko-engine">'
    +'<option value="device"'+(getKoVoiceChoice().engine==='device'?' selected':'')+'>'+esc(t('koVoiceDevice'))+'</option>'
    +'<option value="supertonic"'+(getKoVoiceChoice().engine==='supertonic'?' selected':'')+'>'+esc(t('koVoiceSupertonic'))+'</option>'
    +'<option value="piper" disabled>'+esc(t('koVoicePiper')+' — '+t('koVoiceUnavailable')+'：'+t('koVoicePiperWhy'))+'</option>'
    +'<option value="kokoro" disabled>'+esc(t('koVoiceKokoro')+' — '+t('koVoiceUnavailable')+'：'+t('koVoiceKokoroWhy'))+'</option>'
    +'<option value="cosyvoice" disabled>'+esc(t('koVoiceCosy')+' — '+t('koVoiceUnavailable')+'：'+t('koVoiceCosyWhy'))+'</option>'
    +'</select></div>'
    +'<div class="field" id="s-ko-sid-wrap"'+(getKoVoiceChoice().engine==='supertonic'?'':' style="display:none"')+'>'
    +'<label for="s-ko-sid">'+esc(t('koVoiceSpeaker'))+'</label>'
    +'<select id="s-ko-sid">'
    +[0,1,2,3,4,5,6,7,8,9].map(function (n) {
      return '<option value="'+n+'"'+(getKoVoiceChoice().sid===n?' selected':'')+'>'+esc(tf('koVoiceSpeakerN', { n: n }))+'</option>';
    }).join('')
    +'</select></div>'
    +'<div class="row"><button type="button" class="btn secondary" id="s-ko-preview">'+esc(t('koVoicePreview'))+'</button></div>'
    +'<p class="muted" id="s-ko-status"></p>'
    +'</div>'
    +'<div class="card" id="s-help"><h3>'+esc(t('helpTitle'))+'</h3>'
    +'<p class="muted">'+esc(t('helpHint'))+'</p>'
    +'<div class="about-jumps">'
    +'<button type="button" class="btn secondary" data-jump="about">'+esc(t('nav_about'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="features">'+esc(t('nav_features'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="login-help">'+esc(t('nav_login_help'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="ai-help">'+esc(t('nav_ai_help'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="site-status">'+esc(t('nav_site_status'))+'</button>'
    +'<button type="button" class="btn secondary" data-jump="materials">'+esc(t('nav_materials'))+'</button>'
    +'</div></div>'
    +'<div class="card">'
    +'<div class="row" style="flex-direction:column;align-items:stretch">'
    +'<button type="button" class="btn secondary" id="s-tr-setup">'+esc(t('trEditSetup'))+'</button>'
    +'<button type="button" class="btn" id="s-export">'+esc(t('exportProgress'))+'</button>'
    +'<label class="import-mode muted">'+esc(t('importModeLabel'))+uiColon()+'<select id="s-import-mode">'
    +'<option value="merge" selected>'+esc(t('importModeMerge'))+'</option>'
    +'<option value="overwrite">'+esc(t('importModeOverwrite'))+'</option></select></label>'
    +'<button type="button" class="btn secondary" id="s-import">'+esc(t('importProgress'))+'</button>'
    +'<input type="file" id="s-file" accept="application/json,.json" style="display:none">'
    +'<button type="button" class="btn secondary" id="s-reset">'+esc(t('resetProgress'))+'</button>'
    +'</div>'
    +'<div class="muted" style="margin-top:12px">items: '+ALL_ITEMS.length+' · grammar: '+GRAMMAR.length
    +' · mistakes: '+Object.keys(state.mistakes).length
    +' · favs: '+((state.translateFavorites||[]).length + (state.aiFavorites||[]).length)+'</div>'
    +'</div>';

  bindPanelJumps(el);
  el.querySelectorAll('#set-native .chip').forEach(btn => {
    btn.onclick = () => {
      el.querySelectorAll('#set-native .chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });
  el.querySelectorAll('#set-voice button').forEach(btn => {
    btn.onclick = () => {
      el.querySelectorAll('#set-voice button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
  });
  const engineSel = document.getElementById('s-ko-engine');
  const sidSel = document.getElementById('s-ko-sid');
  const sidWrap = document.getElementById('s-ko-sid-wrap');
  if (engineSel) engineSel.onchange = function () {
    const next = setKoVoiceChoice(engineSel.value, sidSel ? sidSel.value : 0);
    if (sidWrap) sidWrap.style.display = next.engine === 'supertonic' ? '' : 'none';
  };
  if (sidSel) sidSel.onchange = function () {
    setKoVoiceChoice('supertonic', sidSel.value);
  };
  const previewBtn = document.getElementById('s-ko-preview');
  if (previewBtn) previewBtn.onclick = function () {
    speakKo(t('koVoicePreviewText') || '안녕하세요. 한국어를 연습합시다.');
  };

  document.getElementById('set-save-profile').onclick = () => {
    const nativeBtn = el.querySelector('#set-native .chip.active');
    const voiceBtn = el.querySelector('#set-voice button.active');
    state.translateSetup = Object.assign({}, state.translateSetup, {
      done: true,
      nativeLang: (nativeBtn && nativeBtn.dataset.v) || 'zh',
      goal: (document.getElementById('set-goal').value || '').trim(),
      level: document.getElementById('set-level').value,
      voiceOn: voiceBtn ? voiceBtn.dataset.v === '1' : true,
    });
    saveState();
    toast(t('saved'));
    renderSettings();
  };

  const sLoginBtn = document.getElementById('s-login');
  if (sLoginBtn) sLoginBtn.onclick = () => openAuthPanel();
  const manageBtn = document.getElementById('s-manage');
  if (manageBtn) manageBtn.onclick = () => openAuthPanel();

  document.getElementById('s-tr-setup').onclick = () => {
    if (!state.translateSetup) state.translateSetup = defaultState().translateSetup;
    state.translateSetup.done = false;
    saveState();
    showPanel('translate');
  };
  document.getElementById('s-export').onclick = exportProgress;
  document.getElementById('s-import').onclick = () => document.getElementById('s-file').click();
  document.getElementById('s-file').onchange = importProgressFile;
  document.getElementById('s-reset').onclick = () => {
    if (!confirm(t('confirmReset'))) return;
    const keepMistakes = state.mistakes;
    const keepAuth = state.auth;
    const uiLang = state.uiLang;
    const showEN = state.showEN;
    const showZH = state.showZH;
    const koVoiceChoice = sanitizeKoVoiceChoice(state.koVoiceChoice);
    state = defaultState();
    state.mistakes = keepMistakes;
    state.auth = keepAuth;
    state.uiLang = uiLang;
    state.showEN = showEN;
    state.showZH = showZH;
    state.koVoiceChoice = koVoiceChoice;
    applyKoVoiceEngine();
    saveState();
    toast(t('saved'));
    renderAll();
  };
  notifyDailyGoalRender();
};
window.__lazyPanelReal.importProgressFile = function importProgressFile(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const incoming = data.state || data;
      if (!incoming || typeof incoming !== 'object') throw new Error('bad');
      const modeSel = document.getElementById('s-import-mode');
      const mode = modeSel ? modeSel.value : 'merge';
      const extras = (data && data.extras && typeof data.extras === 'object') ? data.extras : {};
      const merger = window.__progressMerge;
      if (mode !== 'overwrite' && merger) {
        const res = merger.mergeLearningState(state, incoming);
        state = Object.assign(defaultState(), res.state);
        let added = res.added;
        const curExtras = collectProgressExtras();
        if (extras.review) {
          const r = merger.mergeReviewStores(curExtras.review, extras.review);
          writeProgressExtra('review', r.store);
          added += r.added;
        }
        if (extras.dailyGoal) {
          const g = merger.mergeDailyGoalStores(curExtras.dailyGoal, extras.dailyGoal);
          if (window.__koreanSiteDailyGoal && window.__koreanSiteDailyGoal.setStore) window.__koreanSiteDailyGoal.setStore(g.store);
          else writeProgressExtra('dailyGoal', g.store);
          added += g.added;
        }
        if (extras.placement) writeProgressExtra('placement', merger.mergePlacement(curExtras.placement, extras.placement));
        if (extras.grammarEx) writeProgressExtra('grammarEx', merger.mergeGrammarProgress(curExtras.grammarEx, extras.grammarEx));
        applyKoVoiceEngine();
        saveState();
        toast(tf('importMerged', { n: added, k: res.kept }));
        renderAll();
        e.target.value = '';
        return;
      }
      if (mode === 'overwrite' && !confirm(t('importOverwriteConfirm'))) { e.target.value = ''; return; }
      Object.keys(extras).forEach(function (name) {
        if (PROGRESS_EXTRA_KEYS[name]) writeProgressExtra(name, extras[name]);
      });
      if (extras.dailyGoal && window.__koreanSiteDailyGoal && window.__koreanSiteDailyGoal.setStore) window.__koreanSiteDailyGoal.setStore(extras.dailyGoal);
      const keepAuth = (state && state.auth && state.auth.signedIn) ? state.auth : null;
      state = Object.assign(defaultState(), incoming, {
        revealFields: Object.assign(defaultState().revealFields, incoming.revealFields||{}),
        practiceTypes: Object.assign(defaultState().practiceTypes, incoming.practiceTypes||{}),
        practice: Object.assign(defaultState().practice, incoming.practice||{}),
        translateSetup: Object.assign(defaultState().translateSetup, incoming.translateSetup||{}),
        translateSides: Object.assign(defaultState().translateSides, incoming.translateSides||{}, {
          a: Object.assign(defaultState().translateSides.a, ((incoming.translateSides||{}).a||{})),
          b: Object.assign(defaultState().translateSides.b, ((incoming.translateSides||{}).b||{})),
        }),
        translateFavorites: Array.isArray(incoming.translateFavorites) ? incoming.translateFavorites : [],
        aiFavorites: Array.isArray(incoming.aiFavorites) ? incoming.aiFavorites : [],
        practiceTopics: Object.assign(defaultState().practiceTopics, incoming.practiceTopics||{}),
        aiChat: Object.assign(defaultState().aiChat, (incoming.aiChat||{}), {
          filters: Object.assign(defaultState().aiChat.filters, ((incoming.aiChat||{}).filters||{})),
          messages: Array.isArray((incoming.aiChat||{}).messages) ? incoming.aiChat.messages : [],
        }),
        auth: Object.assign(defaultState().auth, incoming.auth||{}),
        koVoiceChoice: sanitizeKoVoiceChoice(incoming.koVoiceChoice),
      });
      if (keepAuth && !(state.auth && state.auth.signedIn)) state.auth = keepAuth;
      applyKoVoiceEngine();
      saveState();
      toast(t('importOk'));
      renderAll();
    } catch (err) {
      console.warn(err);
      toast(t('importFail'));
    }
    e.target.value = '';
  };
  reader.readAsText(file);
};
