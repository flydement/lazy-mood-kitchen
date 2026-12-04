/* ==========================================================================
   一锅治愈所 · Lazy Mood Kitchen — 交互逻辑、计时器音频、Canvas 杂志卡片与本地食记
   ========================================================================== */

(function () {
  'use strict';

  const Data = window.LazyKitchenData;
  if (!Data) {
    console.error('LazyKitchenData 未加载，请确认 recipes.js 已引入。');
    return;
  }

  const STORAGE_KEY = 'lazy_mood_kitchen_v1';

  /* ==========================================================================
     应用状态
     ========================================================================== */
  const state = {
    view: 'kitchen', // 'kitchen' | 'diary'
    selectedLevel: 2,
    selectedMoods: ['soup'],
    selectedIngredients: ['番茄', '鸡蛋'],
    customIngredients: [],
    activeCategory: 'egg_dairy',

    matchResult: null,
    activeEntry: null, // { recipe, matchPercent, matchedCore, missingCore, ... }
    checkedSteps: new Set(),

    // 本地持久化数据
    favorites: [], // array of recipe objects
    cookedLogs: [], // array of { id, recipeId, title, dateISO, dishCost, potsSaved, moodLabel, note, recipeSnapshot }

    // 烹饪倒计时状态
    timer: {
      defaultSeconds: 5 * 60,
      remainingSeconds: 5 * 60,
      running: false,
      finished: false,
      endTimestamp: null,
      intervalId: null,
      label: '烹饪倒计时'
    },

    audioCtx: null,
    latestCardDataUrl: ''
  };

  /* ==========================================================================
     DOM 引用
     ========================================================================== */
  const $ = (id) => document.getElementById(id);

  const dom = {
    mastheadDate: $('masthead-date'),
    headerPotsCounter: $('header-pots-counter'),
    totalPotsSaved: $('total-pots-saved'),
    navTabKitchen: $('nav-tab-kitchen'),
    navTabDiary: $('nav-tab-diary'),
    navDiaryCount: $('nav-diary-count'),

    viewKitchen: $('view-kitchen'),
    viewDiary: $('view-diary'),

    lazyLevelList: $('lazy-level-list'),
    moodGrid: $('mood-grid'),
    customForm: $('custom-ingredient-form'),
    customInput: $('custom-ingredient-input'),
    btnClearIngredients: $('btn-clear-ingredients'),
    selectedTray: $('selected-ingredients-tray'),
    categoryTabs: $('ingredient-category-tabs'),
    ingredientPool: $('ingredient-chip-pool'),

    btnMatchRecipes: $('btn-match-recipes'),
    btnForceFormula: $('btn-force-formula'),
    btnRandomRescue: $('btn-random-rescue'),

    formulaBanner: $('formula-banner'),
    formulaBannerText: $('formula-banner-text'),
    activeRecipeFolio: $('active-recipe-folio'),
    recipeCategoryTag: $('recipe-category-tag'),
    recipeMatchTag: $('recipe-match-tag'),
    btnToggleFavorite: $('btn-toggle-favorite'),
    btnFavoriteLabel: $('btn-favorite-label'),
    btnExportCard: $('btn-export-card'),
    btnExportCardBottom: $('btn-export-card-bottom'),

    recipeTitle: $('recipe-title'),
    recipeSubtitle: $('recipe-subtitle'),
    recipeHealingQuote: $('recipe-healing-quote'),
    recipePrepTime: $('recipe-prep-time'),
    recipeWashCost: $('recipe-wash-cost'),
    recipeEstCost: $('recipe-est-cost'),
    ingredientMatchSummary: $('ingredient-match-summary'),
    recipeServings: $('recipe-servings'),
    recipeIngredientsList: $('recipe-ingredients-list'),
    recipeSauceFormula: $('recipe-sauce-formula'),
    recipeSauceText: $('recipe-sauce-text'),

    stepProgressText: $('step-progress-text'),
    stepProgressFill: $('step-progress-fill'),
    recipeStepsList: $('recipe-steps-list'),
    recipePlatingNote: $('recipe-plating-note'),

    cookingTimer: $('cooking-timer'),
    timerActiveLabel: $('timer-active-label'),
    timerClock: $('timer-clock'),
    btnTimerSound: $('btn-timer-sound'),
    btnTimerToggle: $('btn-timer-toggle'),
    btnTimerReset: $('btn-timer-reset'),
    timerMinus1: $('timer-minus-1'),
    timerPlus1: $('timer-plus-1'),

    btnMarkCooked: $('btn-mark-cooked'),
    cookNoteDrawer: $('cook-note-drawer'),
    cookDiaryNoteInput: $('cook-diary-note-input'),
    btnConfirmCooked: $('btn-confirm-cooked'),
    btnCancelCooked: $('btn-cancel-cooked'),

    alternativesGrid: $('alternatives-grid'),
    alternativesSub: $('alternatives-sub'),

    statCookedCount: $('stat-cooked-count'),
    statPotsSaved: $('stat-pots-saved'),
    statFavCount: $('stat-fav-count'),
    favoritesList: $('favorites-list'),
    cookedHistoryList: $('cooked-history-list'),

    cardModal: $('card-modal'),
    recipeCardCanvas: $('recipe-card-canvas'),
    recipeCardPreviewImg: $('recipe-card-preview-img'),
    btnDownloadPng: $('btn-download-png'),
    btnCloseModal: $('btn-close-modal'),
    btnCloseModalBottom: $('btn-close-modal-bottom'),

    toastRegion: $('toast-region')
  };

  /* ==========================================================================
     工具函数
     ========================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateLabel(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${y}.${m}.${d} ${weekdays[date.getDay()]}`;
  }

  function formatClock(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = message;
    dom.toastRegion.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  /* ==========================================================================
     本地存储（收藏 + 治愈食记）
     ========================================================================== */
  function loadStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.favorites)) state.favorites = parsed.favorites;
      if (Array.isArray(parsed.cookedLogs)) state.cookedLogs = parsed.cookedLogs;
    } catch (err) {
      console.warn('读取本地食记失败，将使用空白记录。', err);
    }
  }

  function saveStorage() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          favorites: state.favorites,
          cookedLogs: state.cookedLogs
        })
      );
    } catch (err) {
      console.warn('保存本地食记失败：', err);
    }
  }

  function getTotalPotsSaved() {
    return state.cookedLogs.reduce((sum, item) => sum + (Number(item.potsSaved) || 1), 0);
  }

  function updateGlobalCounters(bump = false) {
    const totalPots = getTotalPotsSaved();
    dom.totalPotsSaved.textContent = String(totalPots);
    dom.navDiaryCount.textContent = String(state.favorites.length + state.cookedLogs.length);

    if (bump) {
      dom.headerPotsCounter.classList.remove('is-bumped');
      void dom.headerPotsCounter.offsetWidth;
      dom.headerPotsCounter.classList.add('is-bumped');
      setTimeout(() => dom.headerPotsCounter.classList.remove('is-bumped'), 450);
    }
  }

  /* ==========================================================================
     Web Audio API 温和提示音（倒计时完成提醒）
     ========================================================================== */
  function playGentleChime() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!state.audioCtx) {
        state.audioCtx = new AudioContextClass();
      }
      if (state.audioCtx.state === 'suspended') {
        state.audioCtx.resume();
      }

      const ctx = state.audioCtx;
      const now = ctx.currentTime;
      // 温暖的 C 大调风铃音阶（C5 -> E5 -> G5 -> C6）
      const notes = [523.25, 659.25, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const start = now + idx * 0.16;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, start);

        const overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.06, start);
        overtoneGain.gain.exponentialRampToValueAtTime(0.001, start + 0.6);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 1.15);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 1.2);
        overtone.stop(start + 1.2);
      });
    } catch (err) {
      console.warn('音频播放受限：', err);
    }
  }

  /* ==========================================================================
     烹饪倒计时器逻辑
     ========================================================================== */
  function renderTimer() {
    dom.timerClock.textContent = formatClock(state.timer.remainingSeconds);
    dom.timerActiveLabel.textContent = state.timer.label;
    dom.btnTimerToggle.textContent = state.timer.running
      ? '暂停'
      : state.timer.finished
      ? '重新开始'
      : '开始计时';

    dom.cookingTimer.classList.toggle('is-running', state.timer.running);
    dom.cookingTimer.classList.toggle('is-finished', state.timer.finished);

    document.querySelectorAll('.timer-preset-btn').forEach((btn) => {
      const mins = Number(btn.dataset.minutes);
      btn.classList.toggle('is-selected', !state.timer.running && state.timer.defaultSeconds === mins * 60);
    });
  }

  function stopTimerInterval() {
    if (state.timer.intervalId) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    }
  }

  function setTimerDuration(minutes, label = '烹饪倒计时', autoStart = false) {
    stopTimerInterval();
    const clampedMins = Math.max(1, Math.min(60, minutes));
    state.timer.defaultSeconds = clampedMins * 60;
    state.timer.remainingSeconds = clampedMins * 60;
    state.timer.running = false;
    state.timer.finished = false;
    state.timer.label = label;
    renderTimer();

    if (autoStart) {
      startTimer();
    }
  }

  function startTimer() {
    if (state.timer.remainingSeconds <= 0) {
      state.timer.remainingSeconds = state.timer.defaultSeconds;
    }
    stopTimerInterval();
    state.timer.running = true;
    state.timer.finished = false;
    state.timer.endTimestamp = Date.now() + state.timer.remainingSeconds * 1000;

    state.timer.intervalId = setInterval(() => {
      const left = Math.ceil((state.timer.endTimestamp - Date.now()) / 1000);
      if (left <= 0) {
        stopTimerInterval();
        state.timer.remainingSeconds = 0;
        state.timer.running = false;
        state.timer.finished = true;
        renderTimer();
        playGentleChime();
        showToast(`叮～「${state.timer.label}」时间到，香气应该刚刚好！`);
      } else {
        state.timer.remainingSeconds = left;
        renderTimer();
      }
    }, 250);

    renderTimer();
  }

  function pauseTimer() {
    stopTimerInterval();
    state.timer.running = false;
    renderTimer();
  }

  function resetTimer() {
    stopTimerInterval();
    state.timer.running = false;
    state.timer.finished = false;
    state.timer.remainingSeconds = state.timer.defaultSeconds;
    state.timer.label = '烹饪倒计时';
    renderTimer();
  }

  /* ==========================================================================
     左栏渲染：洗锅底线、情绪、冰箱食材
     ========================================================================== */
  function renderLazyLevels() {
    dom.lazyLevelList.innerHTML = Data.LAZY_LEVELS.map((item) => {
      const selected = state.selectedLevel === item.level;
      return `
        <button
          type="button"
          class="level-option ${selected ? 'is-selected' : ''}"
          id="lazy-level-${item.level}"
          role="radio"
          aria-checked="${selected}"
          data-level="${item.level}"
        >
          <span class="level-code">${escapeHtml(item.code)}</span>
          <span class="level-text">
            <span class="level-name">${escapeHtml(item.title)}</span>
            <span class="level-desc">${escapeHtml(item.desc)}</span>
          </span>
          <span class="level-wash-tag">${escapeHtml(item.washTag)}</span>
        </button>
      `;
    }).join('');
  }

  function renderMoods() {
    dom.moodGrid.innerHTML = Data.MOODS.map((mood) => {
      const selected = state.selectedMoods.includes(mood.id);
      return `
        <button
          type="button"
          class="mood-pill ${selected ? 'is-selected' : ''}"
          id="mood-${mood.id}"
          aria-pressed="${selected}"
          data-mood="${mood.id}"
        >
          <span class="mood-label">${escapeHtml(mood.label)}</span>
          <span class="mood-sub">${escapeHtml(mood.sub)}</span>
        </button>
      `;
    }).join('');
  }

  function renderSelectedTray() {
    const allSelected = [...state.selectedIngredients, ...state.customIngredients];
    if (allSelected.length === 0) {
      dom.selectedTray.innerHTML =
        '<span class="tray-empty-hint">还没点选食材也没关系，可以直接按情绪匹配或点下方「随机拯救」</span>';
      return;
    }

    dom.selectedTray.innerHTML = allSelected
      .map((item) => {
        const isCustom = state.customIngredients.includes(item);
        return `
          <span class="selected-chip ${isCustom ? 'is-custom' : ''}">
            <span>${escapeHtml(item)}</span>
            <button
              type="button"
              class="chip-remove"
              data-remove-ingredient="${escapeHtml(item)}"
              data-is-custom="${isCustom}"
              aria-label="移除 ${escapeHtml(item)}"
            >×</button>
          </span>
        `;
      })
      .join('');
  }

  function renderIngredientCategories() {
    dom.categoryTabs.innerHTML = Data.INGREDIENT_CATEGORIES.map((cat) => {
      const active = state.activeCategory === cat.id;
      return `
        <button
          type="button"
          class="cat-tab ${active ? 'is-active' : ''}"
          id="cat-tab-${cat.id}"
          role="tab"
          aria-selected="${active}"
          data-cat="${cat.id}"
        >${escapeHtml(cat.label)}</button>
      `;
    }).join('');

    const currentCat =
      Data.INGREDIENT_CATEGORIES.find((c) => c.id === state.activeCategory) ||
      Data.INGREDIENT_CATEGORIES[0];

    dom.ingredientPool.innerHTML = currentCat.items
      .map((item, idx) => {
        const selected = state.selectedIngredients.includes(item);
        return `
          <button
            type="button"
            class="ingredient-chip ${selected ? 'is-selected' : ''}"
            id="ing-${currentCat.id}-${idx}"
            aria-pressed="${selected}"
            data-ingredient="${escapeHtml(item)}"
          >${escapeHtml(item)}</button>
        `;
      })
      .join('');
  }

  /* ==========================================================================
     右栏渲染：主推食谱展开页 + 互动步骤 + 备选食谱
     ========================================================================== */
  function runMatching(forceFormula = false) {
    const combinedIngredients = Array.from(
      new Set([...state.selectedIngredients, ...state.customIngredients])
    );

    const result = Data.matchRecipes({
      level: state.selectedLevel,
      moods: state.selectedMoods,
      ingredients: combinedIngredients,
      customIngredients: state.customIngredients
    });

    state.matchResult = result;
    const entryToShow = forceFormula ? result.formulaEntry : result.primary;
    setActiveEntry(entryToShow, forceFormula);
    renderAlternatives();
  }

  function setActiveEntry(entry, forceBanner = false) {
    state.activeEntry = entry;
    state.checkedSteps = new Set();
    dom.cookNoteDrawer.hidden = true;
    dom.cookDiaryNoteInput.value = '';
    renderActiveFolio(forceBanner);
  }

  function renderActiveFolio(forceBanner = false) {
    const entry = state.activeEntry;
    if (!entry || !entry.recipe) return;

    const recipe = entry.recipe;
    const showFormulaBanner = Boolean(recipe.isFormula || forceBanner);
    dom.formulaBanner.hidden = !showFormulaBanner;
    if (showFormulaBanner) {
      dom.formulaBannerText.textContent =
        entry.formulaReason ||
        '已根据你的洗锅底线、当下情绪与冰箱残局，实时拼出一套零失败的一锅万能公式。';
    }

    // 轻微重播进入动画
    dom.activeRecipeFolio.style.animation = 'none';
    void dom.activeRecipeFolio.offsetWidth;
    dom.activeRecipeFolio.style.animation = '';

    dom.recipeCategoryTag.textContent = recipe.categoryTag || '一锅治愈';
    dom.recipeMatchTag.textContent = recipe.isFormula
      ? '情绪边角料特调 · 实时生成'
      : `此刻契合度 ${entry.matchPercent || 92}%`;

    // 收藏按钮状态
    const isFav = state.favorites.some((f) => f.id === recipe.id);
    dom.btnToggleFavorite.classList.toggle('is-favorited', isFav);
    dom.btnToggleFavorite.setAttribute('aria-pressed', String(isFav));
    dom.btnFavoriteLabel.textContent = isFav ? '已收藏' : '收藏';

    dom.recipeTitle.textContent = recipe.title;
    dom.recipeSubtitle.textContent = recipe.subtitle;
    dom.recipeHealingQuote.textContent = `“${recipe.healingQuote}”`;

    dom.recipePrepTime.textContent = `约 ${recipe.prepMinutes} 分钟`;
    dom.recipeWashCost.textContent = `${recipe.dishCost}（少洗 ${recipe.potsSaved} 口锅）`;
    dom.recipeEstCost.textContent = `${recipe.estimatedCost} · ${recipe.servings}`;
    dom.recipeServings.textContent = recipe.servings;

    // 食材匹配状态提示
    const summaryParts = [];
    if (recipe.isFormula) {
      summaryParts.push('<span class="match-have">✓ 100% 就地取材，冰箱剩什么就放什么</span>');
    } else {
      if (entry.matchedCore && entry.matchedCore.length > 0) {
        summaryParts.push(
          `<span class="match-have">✓ 冰箱已有：${escapeHtml(entry.matchedCore.join('、'))}</span>`
        );
      }
      if (entry.missingCore && entry.missingCore.length > 0) {
        summaryParts.push(
          `<span class="match-need">顺手可备：${escapeHtml(entry.missingCore.join('、'))}</span>`
        );
      }
      if (summaryParts.length === 0) {
        summaryParts.push('<span class="match-have">✓ 符合你今晚的洗锅底线与胃口偏好</span>');
      }
    }
    dom.ingredientMatchSummary.innerHTML = summaryParts.join('');

    // 食材列表
    dom.recipeIngredientsList.innerHTML = recipe.ingredientDetails
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join('');

    // 黄金万能酱汁
    if (recipe.sauceFormula) {
      dom.recipeSauceFormula.hidden = false;
      dom.recipeSauceText.textContent = recipe.sauceFormula;
    } else {
      dom.recipeSauceFormula.hidden = true;
    }

    // 互动步骤列表
    renderSteps();

    // 收尾洗锅批注
    dom.recipePlatingNote.innerHTML = `<strong>少洗锅小撇步：</strong>${escapeHtml(recipe.platingNote)}`;
  }

  function renderSteps() {
    const recipe = state.activeEntry && state.activeEntry.recipe;
    if (!recipe) return;

    const total = recipe.steps.length;
    const done = state.checkedSteps.size;
    dom.stepProgressText.textContent = `已完成 ${done} / ${total} 步`;
    dom.stepProgressFill.style.width = total > 0 ? `${Math.round((done / total) * 100)}%` : '0%';

    dom.recipeStepsList.innerHTML = recipe.steps
      .map((step, idx) => {
        const isDone = state.checkedSteps.has(idx);
        const timerChip =
          step.minutes && step.minutes > 0
            ? `<button type="button" class="step-timer-trigger" id="step-timer-btn-${idx}" data-step-minutes="${step.minutes}" data-step-index="${idx}">⏱ 计时 ${step.minutes} 分钟</button>`
            : '';
        const tipHtml = step.tip
          ? `<span class="step-tip">小贴士：${escapeHtml(step.tip)}</span>`
          : '';
        const metaRow = timerChip || tipHtml ? `<div class="step-meta-row">${timerChip}${tipHtml}</div>` : '';

        return `
          <li class="step-item ${isDone ? 'is-done' : ''}" data-step-idx="${idx}">
            <button
              type="button"
              class="step-check-btn"
              id="step-check-${idx}"
              aria-pressed="${isDone}"
              aria-label="标记第 ${idx + 1} 步${isDone ? '未完成' : '已完成'}"
              data-toggle-step="${idx}"
            >${isDone ? '✓' : idx + 1}</button>
            <div class="step-body">
              <p class="step-text" data-toggle-step="${idx}">${escapeHtml(step.text)}</p>
              ${metaRow}
            </div>
          </li>
        `;
      })
      .join('');
  }

  function renderAlternatives() {
    if (!state.matchResult) return;
    const activeId = state.activeEntry && state.activeEntry.recipe.id;

    // 组合备选：包含常规备选 + 若当前未展示万能公式，则把万能公式也放进备选卡片方便随时一键试玩
    const pool = [state.matchResult.primary, ...state.matchResult.alternatives];
    const uniqueAlts = [];
    const seen = new Set([activeId]);

    pool.forEach((item) => {
      if (item && !seen.has(item.recipe.id)) {
        seen.add(item.recipe.id);
        uniqueAlts.push(item);
      }
    });

    if (!seen.has(state.matchResult.formulaEntry.recipe.id)) {
      uniqueAlts.push(state.matchResult.formulaEntry);
    }

    const displayList = uniqueAlts.slice(0, 4);
    dom.alternativesSub.textContent = `当前洗锅底线内共收录 ${state.matchResult.totalMatches} 道好菜，点击切换`;

    dom.alternativesGrid.innerHTML = displayList
      .map((entry, idx) => {
        const r = entry.recipe;
        return `
          <button
            type="button"
            class="alt-card ${r.isFormula ? 'is-formula' : ''}"
            id="alt-recipe-${idx}"
            data-alt-index="${idx}"
          >
            <div class="alt-card-top">
              <span>${escapeHtml(r.categoryTag)}</span>
              <span class="alt-match">${r.isFormula ? '万能公式' : `契合 ${entry.matchPercent}%`}</span>
            </div>
            <h4 class="alt-title">${escapeHtml(r.title)}</h4>
            <div class="alt-meta">${r.prepMinutes} 分钟 · ${escapeHtml(r.dishCost)}</div>
          </button>
        `;
      })
      .join('');

    dom.alternativesGrid._entries = displayList;
  }

  /* ==========================================================================
     治愈食记与收藏夹视图渲染
     ========================================================================== */
  function renderDiaryView() {
    dom.statCookedCount.textContent = String(state.cookedLogs.length);
    dom.statPotsSaved.textContent = String(getTotalPotsSaved());
    dom.statFavCount.textContent = String(state.favorites.length);

    if (state.favorites.length === 0) {
      dom.favoritesList.innerHTML =
        '<div class="diary-empty">还没有收藏食谱。遇到让你心动的低洗锅菜谱，点右上角「收藏」留在这里吧。</div>';
    } else {
      dom.favoritesList.innerHTML = state.favorites
        .map(
          (recipe, idx) => `
          <article class="saved-item">
            <div class="saved-item-head">
              <h3 class="saved-item-title">${escapeHtml(recipe.title)}</h3>
              <span class="level-wash-tag">${escapeHtml(recipe.dishCost)}</span>
            </div>
            <div class="saved-item-meta">${escapeHtml(recipe.categoryTag)} · 约 ${recipe.prepMinutes} 分钟 · ${escapeHtml(recipe.estimatedCost)}</div>
            <div class="saved-item-actions">
              <button type="button" class="link-btn" id="open-fav-${idx}" data-open-fav="${escapeHtml(recipe.id)}">打开这道菜</button>
              <button type="button" class="link-btn link-btn-muted" id="remove-fav-${idx}" data-remove-fav="${escapeHtml(recipe.id)}">取消收藏</button>
            </div>
          </article>
        `
        )
        .join('');
    }

    if (state.cookedLogs.length === 0) {
      dom.cookedHistoryList.innerHTML =
        '<div class="diary-empty">还没有吃过记录。今晚做完一顿热饭后，点「今晚做过了」记下你少洗了几口锅吧。</div>';
    } else {
      dom.cookedHistoryList.innerHTML = state.cookedLogs
        .map(
          (log, idx) => `
          <article class="history-item">
            <div class="history-item-head">
              <h3 class="history-item-title">${escapeHtml(log.title)}</h3>
              <span class="level-wash-tag">少洗 ${log.potsSaved} 口锅</span>
            </div>
            <div class="history-item-meta">${escapeHtml(log.dateLabel)} · ${escapeHtml(log.dishCost)} · ${escapeHtml(log.moodLabel)}</div>
            ${log.note ? `<p class="history-note">${escapeHtml(log.note)}</p>` : ''}
            <div class="saved-item-actions">
              <button type="button" class="link-btn" id="reopen-log-${idx}" data-reopen-log="${escapeHtml(log.id)}">再做一次</button>
              <button type="button" class="link-btn link-btn-muted" id="delete-log-${idx}" data-delete-log="${escapeHtml(log.id)}">删除记录</button>
            </div>
          </article>
        `
        )
        .join('');
    }
  }

  function switchView(targetView) {
    state.view = targetView;
    const isKitchen = targetView === 'kitchen';
    dom.viewKitchen.hidden = !isKitchen;
    dom.viewDiary.hidden = isKitchen;

    dom.navTabKitchen.classList.toggle('is-active', isKitchen);
    dom.navTabKitchen.setAttribute('aria-pressed', String(isKitchen));
    dom.navTabDiary.classList.toggle('is-active', !isKitchen);
    dom.navTabDiary.setAttribute('aria-pressed', String(!isKitchen));

    if (!isKitchen) {
      renderDiaryView();
    }
  }

  /* ==========================================================================
     日杂风竖版菜谱卡片 Canvas PNG 渲染器（900 × 1400）
     ========================================================================== */
  function wrapCanvasText(ctx, text, maxWidth) {
    const lines = [];
    let current = '';
    for (const ch of String(text)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function renderMagazineCardPng(recipe) {
    const canvas = dom.recipeCardCanvas;
    const ctx = canvas.getContext('2d');
    const W = 900;
    const H = 1400;
    canvas.width = W;
    canvas.height = H;

    const serif = '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';
    const sans = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';

    // 1. 宣纸底色
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, 0, W, H);

    // 细腻纸张微点肌理（非网格）
    ctx.fillStyle = 'rgba(42, 33, 27, 0.022)';
    for (let i = 0; i < 650; i++) {
      const x = (i * 197) % W;
      const y = (i * 313) % H;
      ctx.fillRect(x, y, 2, 2);
    }

    // 2. 杂志内页白纸卡片框
    const pad = 42;
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    // 顶部粗墨线
    const innerL = pad + 44;
    const innerR = W - pad - 44;
    const contentW = innerR - innerL;
    let y = pad + 44;

    ctx.fillStyle = '#2A211B';
    ctx.fillRect(innerL, y, contentW, 3);
    y += 28;

    // 刊头眉标
    ctx.font = `600 18px ${sans}`;
    ctx.fillStyle = '#2A211B';
    ctx.textAlign = 'left';
    ctx.fillText('一锅治愈所 · LAZY MOOD KITCHEN', innerL, y);

    ctx.font = `400 17px ${sans}`;
    ctx.fillStyle = '#706257';
    ctx.textAlign = 'right';
    ctx.fillText(formatDateLabel(), innerR, y);
    ctx.textAlign = 'left';

    y += 18;
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerL, y);
    ctx.lineTo(innerR, y);
    ctx.stroke();

    // 3. 分类印章标签 + 右侧极简手绘热气碗线稿
    y += 38;
    ctx.font = `600 17px ${sans}`;
    const tagText = recipe.categoryTag || '一锅治愈';
    const tagW = ctx.measureText(tagText).width + 26;
    ctx.strokeStyle = '#2A211B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(innerL, y - 22, tagW, 32);
    ctx.fillStyle = '#2A211B';
    ctx.fillText(tagText, innerL + 13, y);

    // 右侧极简热气小碗矢量插画
    const bx = innerR - 46;
    const by = y + 4;
    ctx.save();
    ctx.strokeStyle = '#D4602B';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    // 碗身
    ctx.beginPath();
    ctx.arc(bx, by - 4, 24, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.closePath();
    ctx.stroke();
    // 碗底
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + 21);
    ctx.lineTo(bx + 10, by + 21);
    ctx.stroke();
    // 三缕热气
    [-10, 0, 10].forEach((dx, i) => {
      ctx.beginPath();
      ctx.moveTo(bx + dx, by - 12);
      ctx.quadraticCurveTo(bx + dx - 4, by - 22 - i * 2, bx + dx + 2, by - 30 - (i % 2) * 4);
      ctx.stroke();
    });
    ctx.restore();

    // 4. 菜谱主标题与副标题
    y += 58;
    ctx.font = `700 42px ${serif}`;
    ctx.fillStyle = '#2A211B';
    const titleLines = wrapCanvasText(ctx, recipe.title, contentW - 80);
    titleLines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, innerL, y);
      y += 54;
    });

    ctx.font = `400 21px ${sans}`;
    ctx.fillStyle = '#706257';
    const subLines = wrapCanvasText(ctx, recipe.subtitle, contentW);
    subLines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, innerL, y);
      y += 30;
    });

    // 5. 治愈开场白
    y += 14;
    ctx.font = `500 22px ${serif}`;
    const quoteLines = wrapCanvasText(ctx, `“${recipe.healingQuote}”`, contentW - 40);
    const quoteBoxH = quoteLines.length * 34 + 28;
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(innerL, y, contentW, quoteBoxH);
    ctx.fillStyle = '#D4602B';
    ctx.fillRect(innerL, y, 5, quoteBoxH);

    ctx.fillStyle = '#2A211B';
    let qy = y + 36;
    quoteLines.forEach((line) => {
      ctx.fillText(line, innerL + 22, qy);
      qy += 34;
    });
    y += quoteBoxH + 26;

    // 6. 三栏细线指标（耗时 / 洗锅成本 / 成本）
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerL, y);
    ctx.lineTo(innerR, y);
    ctx.moveTo(innerL, y + 78);
    ctx.lineTo(innerR, y + 78);
    ctx.stroke();

    const colW = contentW / 3;
    const metrics = [
      { label: '预计耗时', value: `约 ${recipe.prepMinutes} 分钟`, accent: '#2A211B' },
      { label: '洗锅成本', value: recipe.dishCost, accent: '#5D6F4B' },
      { label: '估算成本', value: `${recipe.estimatedCost} · ${recipe.servings}`, accent: '#2A211B' }
    ];

    metrics.forEach((m, idx) => {
      const cx = innerL + idx * colW;
      if (idx > 0) {
        ctx.beginPath();
        ctx.moveTo(cx, y + 12);
        ctx.lineTo(cx, y + 66);
        ctx.stroke();
      }
      ctx.font = `400 16px ${sans}`;
      ctx.fillStyle = '#96877A';
      ctx.fillText(m.label, cx + (idx === 0 ? 4 : 18), y + 28);

      ctx.font = `600 21px ${serif}`;
      ctx.fillStyle = m.accent;
      ctx.fillText(m.value, cx + (idx === 0 ? 4 : 18), y + 60);
    });
    y += 108;

    // 7. 食材清单
    ctx.font = `700 24px ${serif}`;
    ctx.fillStyle = '#2A211B';
    ctx.fillText('准备食材', innerL, y);
    y += 14;
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.14)';
    ctx.beginPath();
    ctx.moveTo(innerL, y);
    ctx.lineTo(innerR, y);
    ctx.stroke();
    y += 30;

    ctx.font = `400 20px ${sans}`;
    const ingredientsToDraw = recipe.ingredientDetails.slice(0, 6);
    ingredientsToDraw.forEach((ing) => {
      const lines = wrapCanvasText(ctx, `· ${ing}`, contentW);
      lines.slice(0, 2).forEach((l) => {
        ctx.fillStyle = '#2A211B';
        ctx.fillText(l, innerL, y);
        y += 30;
      });
    });

    // 黄金万能酱汁高亮条
    if (recipe.sauceFormula) {
      y += 6;
      ctx.font = `500 18px ${sans}`;
      const sauceLines = wrapCanvasText(ctx, `黄金酱汁：${recipe.sauceFormula}`, contentW - 34);
      const sauceH = sauceLines.length * 26 + 22;
      ctx.fillStyle = '#FBF3E2';
      ctx.fillRect(innerL, y, contentW, sauceH);
      ctx.fillStyle = '#D69A28';
      ctx.fillRect(innerL, y, 4, sauceH);
      ctx.fillStyle = '#6E4909';
      let sy = y + 28;
      sauceLines.forEach((l) => {
        ctx.fillText(l, innerL + 18, sy);
        sy += 26;
      });
      y += sauceH + 22;
    } else {
      y += 14;
    }

    // 8. 烹饪手顺
    ctx.font = `700 24px ${serif}`;
    ctx.fillStyle = '#2A211B';
    ctx.fillText('烹饪手顺', innerL, y);
    y += 14;
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.14)';
    ctx.beginPath();
    ctx.moveTo(innerL, y);
    ctx.lineTo(innerR, y);
    ctx.stroke();
    y += 30;

    const footerTopLimit = H - pad - 110;
    ctx.font = `400 19px ${sans}`;
    recipe.steps.forEach((step, idx) => {
      if (y > footerTopLimit - 34) return;
      const prefix = `0${idx + 1}  `;
      const lines = wrapCanvasText(ctx, `${prefix}${step.text}`, contentW);
      lines.slice(0, 3).forEach((line, lIdx) => {
        if (y > footerTopLimit - 24) return;
        ctx.fillStyle = lIdx === 0 ? '#2A211B' : '#4C3F37';
        ctx.fillText(line, innerL, y);
        y += 28;
      });
      y += 8;
    });

    // 9. 底部杂志印章与签名
    const footerY = H - pad - 88;
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerL, footerY);
    ctx.lineTo(innerR, footerY);
    ctx.stroke();

    ctx.font = `500 18px ${serif}`;
    ctx.fillStyle = '#706257';
    ctx.fillText('少洗一口锅 · 多爱自己一点', innerL, footerY + 36);
    ctx.font = `400 15px ${sans}`;
    ctx.fillStyle = '#96877A';
    ctx.fillText(`此道料理比常规做饭少洗约 ${recipe.potsSaved} 口锅 · 一锅治愈所`, innerL, footerY + 62);

    // 柿红方形印章（少洗一锅）
    const sealSize = 54;
    const sealX = innerR - sealSize;
    const sealY = footerY + 18;
    ctx.strokeStyle = '#D4602B';
    ctx.lineWidth = 2;
    ctx.strokeRect(sealX, sealY, sealSize, sealSize);
    ctx.font = `700 17px ${serif}`;
    ctx.fillStyle = '#D4602B';
    ctx.textAlign = 'center';
    ctx.fillText('少洗', sealX + sealSize / 2, sealY + 23);
    ctx.fillText('一锅', sealX + sealSize / 2, sealY + 45);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  }

  function openCardModal() {
    const recipe = state.activeEntry && state.activeEntry.recipe;
    if (!recipe) return;

    const dataUrl = renderMagazineCardPng(recipe);
    state.latestCardDataUrl = dataUrl;
    dom.recipeCardPreviewImg.src = dataUrl;
    dom.cardModal.hidden = false;
    dom.btnDownloadPng.focus();
  }

  function closeCardModal() {
    dom.cardModal.hidden = true;
  }

  function downloadMagazineCard() {
    const recipe = state.activeEntry && state.activeEntry.recipe;
    if (!recipe || !state.latestCardDataUrl) return;
    const a = document.createElement('a');
    a.href = state.latestCardDataUrl;
    const safeTitle = recipe.title.replace(/[\\/:*?"<>|\s]+/g, '-');
    a.download = `一锅治愈所-${safeTitle}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('日杂风菜谱卡片 PNG 已保存！');
  }

  /* ==========================================================================
     事件绑定
     ========================================================================== */
  function bindEvents() {
    // 顶部视图切换
    dom.navTabKitchen.addEventListener('click', () => switchView('kitchen'));
    dom.navTabDiary.addEventListener('click', () => switchView('diary'));

    // 01. 洗锅底线选择
    dom.lazyLevelList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-level]');
      if (!btn) return;
      state.selectedLevel = Number(btn.dataset.level);
      renderLazyLevels();
      runMatching(false);
    });

    // 02. 情绪/胃口多选
    dom.moodGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mood]');
      if (!btn) return;
      const moodId = btn.dataset.mood;
      if (state.selectedMoods.includes(moodId)) {
        state.selectedMoods = state.selectedMoods.filter((m) => m !== moodId);
      } else {
        // 保持最多选 3 项，体验更聚焦
        if (state.selectedMoods.length >= 3) {
          state.selectedMoods.shift();
        }
        state.selectedMoods.push(moodId);
      }
      renderMoods();
      runMatching(false);
    });

    // 03. 自定义食材添加（支持逗号、顿号一次添加多个）
    dom.customForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = dom.customInput.value.trim();
      if (!raw) return;

      const items = raw
        .split(/[，,、\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      let addedCount = 0;
      items.forEach((item) => {
        if (!state.customIngredients.includes(item) && !state.selectedIngredients.includes(item)) {
          state.customIngredients.push(item);
          addedCount += 1;
        }
      });

      dom.customInput.value = '';
      if (addedCount > 0) {
        renderSelectedTray();
        runMatching(false);
        showToast(`已把「${items.join('、')}」放进冰箱篮子`);
      }
    });

    // 清空已选食材
    dom.btnClearIngredients.addEventListener('click', () => {
      state.selectedIngredients = [];
      state.customIngredients = [];
      renderSelectedTray();
      renderIngredientCategories();
      runMatching(false);
      showToast('已清空食材选择');
    });

    // 托盘内移除单个食材
    dom.selectedTray.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-ingredient]');
      if (!btn) return;
      const name = btn.dataset.removeIngredient;
      if (btn.dataset.isCustom === 'true') {
        state.customIngredients = state.customIngredients.filter((i) => i !== name);
      } else {
        state.selectedIngredients = state.selectedIngredients.filter((i) => i !== name);
      }
      renderSelectedTray();
      renderIngredientCategories();
      runMatching(false);
    });

    // 分类标签切换
    dom.categoryTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      renderIngredientCategories();
    });

    // 食材点选切换
    dom.ingredientPool.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ingredient]');
      if (!btn) return;
      const item = btn.dataset.ingredient;
      if (state.selectedIngredients.includes(item)) {
        state.selectedIngredients = state.selectedIngredients.filter((i) => i !== item);
      } else {
        state.selectedIngredients.push(item);
      }
      renderSelectedTray();
      renderIngredientCategories();
      runMatching(false);
    });

    // 操作按钮：匹配、强制万能公式、随机拯救
    dom.btnMatchRecipes.addEventListener('click', () => {
      runMatching(false);
      dom.activeRecipeFolio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    dom.btnForceFormula.addEventListener('click', () => {
      runMatching(true);
      dom.activeRecipeFolio.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('已启动「情绪边角料万能公式」为你现编一锅！');
    });

    dom.btnRandomRescue.addEventListener('click', () => {
      const candidates = Data.RECIPES.filter((r) => r.level <= state.selectedLevel);
      const pool = candidates.length > 0 ? candidates : Data.RECIPES;
      const activeId = state.activeEntry && state.activeEntry.recipe.id;
      const filtered = pool.length > 1 ? pool.filter((r) => r.id !== activeId) : pool;
      const picked = filtered[Math.floor(Math.random() * filtered.length)];

      setActiveEntry({
        recipe: picked,
        matchPercent: 95,
        matchedCore: [],
        missingCore: [],
        isFormulaResult: false
      });
      dom.activeRecipeFolio.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`今晚随机拯救方案：${picked.title}`);
    });

    // 备选食谱切换
    dom.alternativesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-alt-index]');
      if (!card) return;
      const entries = dom.alternativesGrid._entries || [];
      const chosen = entries[Number(card.dataset.altIndex)];
      if (!chosen) return;
      setActiveEntry(chosen, Boolean(chosen.recipe.isFormula));
      renderAlternatives();
      dom.activeRecipeFolio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // 收藏切换
    dom.btnToggleFavorite.addEventListener('click', () => {
      const recipe = state.activeEntry && state.activeEntry.recipe;
      if (!recipe) return;

      const existsIdx = state.favorites.findIndex((f) => f.id === recipe.id);
      if (existsIdx >= 0) {
        state.favorites.splice(existsIdx, 1);
        showToast('已从收藏夹移除');
      } else {
        state.favorites.unshift(JSON.parse(JSON.stringify(recipe)));
        showToast(`已收藏「${recipe.title}」`);
      }
      saveStorage();
      updateGlobalCounters();
      renderActiveFolio(Boolean(recipe.isFormula));
    });

    // 步骤勾选与步骤内一键启动计时器
    dom.recipeStepsList.addEventListener('click', (e) => {
      const timerBtn = e.target.closest('[data-step-minutes]');
      if (timerBtn) {
        const mins = Number(timerBtn.dataset.stepMinutes);
        const stepIdx = Number(timerBtn.dataset.stepIndex);
        setTimerDuration(mins, `第 ${stepIdx + 1} 步计时中`, true);
        showToast(`已为第 ${stepIdx + 1} 步开启 ${mins} 分钟倒计时`);
        return;
      }

      const toggleTarget = e.target.closest('[data-toggle-step]');
      if (toggleTarget) {
        const idx = Number(toggleTarget.dataset.toggleStep);
        if (state.checkedSteps.has(idx)) {
          state.checkedSteps.delete(idx);
        } else {
          state.checkedSteps.add(idx);
        }
        renderSteps();

        const total = state.activeEntry.recipe.steps.length;
        if (state.checkedSteps.size === total && total > 0) {
          showToast('全部步骤完成！趁热享用今晚的治愈一餐吧～');
        }
      }
    });

    // 计时器控制
    document.querySelectorAll('.timer-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.minutes);
        setTimerDuration(mins, `快捷计时 · ${mins} 分钟`, false);
      });
    });

    dom.timerMinus1.addEventListener('click', () => {
      const curMins = Math.max(1, Math.round(state.timer.remainingSeconds / 60) - 1);
      setTimerDuration(curMins, '烹饪倒计时', state.timer.running);
    });

    dom.timerPlus1.addEventListener('click', () => {
      const curMins = Math.min(60, Math.round(state.timer.remainingSeconds / 60) + 1);
      setTimerDuration(curMins, '烹饪倒计时', state.timer.running);
    });

    dom.btnTimerToggle.addEventListener('click', () => {
      if (state.timer.running) {
        pauseTimer();
      } else {
        startTimer();
      }
    });

    dom.btnTimerReset.addEventListener('click', resetTimer);
    dom.btnTimerSound.addEventListener('click', () => {
      playGentleChime();
      showToast('叮～倒计时结束时会播放这段温和提示音');
    });

    // 今晚做过了（打卡记录少洗锅）
    dom.btnMarkCooked.addEventListener('click', () => {
      dom.cookNoteDrawer.hidden = !dom.cookNoteDrawer.hidden;
      if (!dom.cookNoteDrawer.hidden) {
        dom.cookDiaryNoteInput.focus();
      }
    });

    dom.btnCancelCooked.addEventListener('click', () => {
      dom.cookNoteDrawer.hidden = true;
    });

    dom.btnConfirmCooked.addEventListener('click', () => {
      const recipe = state.activeEntry && state.activeEntry.recipe;
      if (!recipe) return;

      const moodLabels = state.selectedMoods
        .map((id) => {
          const found = Data.MOODS.find((m) => m.id === id);
          return found ? found.label : '';
        })
        .filter(Boolean);

      const entry = {
        id: `log-${Date.now()}`,
        recipeId: recipe.id,
        title: recipe.title,
        dateISO: new Date().toISOString(),
        dateLabel: formatDateLabel(),
        dishCost: recipe.dishCost,
        potsSaved: recipe.potsSaved || 1,
        moodLabel: moodLabels.length ? moodLabels.join(' / ') : '随心治愈',
        note: dom.cookDiaryNoteInput.value.trim(),
        recipeSnapshot: JSON.parse(JSON.stringify(recipe))
      };

      state.cookedLogs.unshift(entry);
      saveStorage();
      updateGlobalCounters(true);

      dom.cookNoteDrawer.hidden = true;
      dom.cookDiaryNoteInput.value = '';
      showToast(`已写入治愈食记！今晚少洗 ${entry.potsSaved} 口锅，干得漂亮～`);
    });

    // 导出日杂卡片 PNG
    dom.btnExportCard.addEventListener('click', openCardModal);
    dom.btnExportCardBottom.addEventListener('click', openCardModal);
    dom.btnDownloadPng.addEventListener('click', downloadMagazineCard);
    dom.btnCloseModal.addEventListener('click', closeCardModal);
    dom.btnCloseModalBottom.addEventListener('click', closeCardModal);

    dom.cardModal.addEventListener('click', (e) => {
      if (e.target === dom.cardModal) {
        closeCardModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.cardModal.hidden) {
        closeCardModal();
      }
    });

    // 收藏夹交互
    dom.favoritesList.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-fav]');
      if (openBtn) {
        const recipe = state.favorites.find((f) => f.id === openBtn.dataset.openFav);
        if (recipe) {
          switchView('kitchen');
          setActiveEntry({ recipe, matchPercent: 99, matchedCore: [], missingCore: [] }, Boolean(recipe.isFormula));
          showToast(`已打开收藏食谱：${recipe.title}`);
        }
        return;
      }

      const removeBtn = e.target.closest('[data-remove-fav]');
      if (removeBtn) {
        state.favorites = state.favorites.filter((f) => f.id !== removeBtn.dataset.removeFav);
        saveStorage();
        updateGlobalCounters();
        renderDiaryView();
        showToast('已取消收藏');
      }
    });

    // 吃过食记交互
    dom.cookedHistoryList.addEventListener('click', (e) => {
      const reopenBtn = e.target.closest('[data-reopen-log]');
      if (reopenBtn) {
        const log = state.cookedLogs.find((l) => l.id === reopenBtn.dataset.reopenLog);
        const recipe =
          (log && log.recipeSnapshot) ||
          Data.RECIPES.find((r) => log && r.id === log.recipeId);
        if (recipe) {
          switchView('kitchen');
          setActiveEntry({ recipe, matchPercent: 99, matchedCore: [], missingCore: [] }, Boolean(recipe.isFormula));
          showToast(`重温这道好菜：${recipe.title}`);
        }
        return;
      }

      const delBtn = e.target.closest('[data-delete-log]');
      if (delBtn) {
        state.cookedLogs = state.cookedLogs.filter((l) => l.id !== delBtn.dataset.deleteLog);
        saveStorage();
        updateGlobalCounters();
        renderDiaryView();
        showToast('已删除该条食记');
      }
    });
  }

  /* ==========================================================================
     启动初始化
     ========================================================================== */
  function init() {
    dom.mastheadDate.textContent = `VOL. 01 · ${formatDateLabel()}`;
    loadStorage();
    updateGlobalCounters();
    renderLazyLevels();
    renderMoods();
    renderSelectedTray();
    renderIngredientCategories();
    renderTimer();
    bindEvents();
    runMatching(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
