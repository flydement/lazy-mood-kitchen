import {
  LAZY_LEVELS,
  MOODS,
  INGREDIENT_CATEGORIES,
  INGREDIENT_SWAPS,
  RECIPES,
  getRecipeAppliance,
  APPLIANCE_FILTERS,
  DIETARY_FILTERS,
  FRIDGE_PRESETS,
  recipeMatchesFilters,
} from './data/catalog.js';
import {
  QUICK_RESCUE_PRESETS,
  SAUCE_LAB_FORMULAS,
  LAZY_KITCHEN_HACKS,
  KITCHEN_BADGES,
  DAILY_HEALING_QUOTES,
  KITCHEN_MEASURE_GUIDE,
} from './data/sauces.js';
import {
  matchRecipes,
  scoreSingleRecipe,
  generateLeftoverFormula,
  scaleIngredientLine,
  resolveIngredientInput,
  parseDishCost,
  estimateTakeoutSavings,
  estimateNutrition,
  getIngredientCategoryLabel,
  suggestMealPairings,
} from './engine/matcher.js';
import {
  AMBIENT_MODES,
  playKitchenChime,
  startKitchenAmbient,
  stopKitchenAmbient,
  setAmbientVolume,
  getAmbientStatus,
  speakStepText,
  stopSpeech,
  isSpeechActive,
} from './audio/kitchenAudio.js';
import {
  loadStore,
  saveStore,
  computeKitchenStats,
  getUnlockedBadgeIds,
  exportKitchenBackup,
  parseKitchenBackup,
  toLocalDateKey,
} from './store/storage.js';
import { renderRecipeCardAsset } from './canvas/recipeCard.js';
import { svgIcon } from './ui/icons.js';

let store = loadStore();
let activeView = 'studio';
let activeIngCat = INGREDIENT_CATEGORIES[0].id;
let activeRescueId = null;
let currentMatchBundle = null;
let activeEntry = null;
let activeServings = store.servings || 1;
let checkedSteps = new Set();
let activeSwapIng = null;
let cookedRecentlyId = null;

// Catalog scenes (v8.0)
const CATALOG_SCENES = [
  { id: 'all', label: '全部场景' },
  { id: 'breakfast', label: '快手早餐' },
  { id: 'bento', label: '打工人带饭' },
  { id: 'under10', label: '10分钟极速' },
  { id: 'highprotein', label: '高蛋白 ≥25g' },
  { id: 'night', label: '深夜解馋' },
];

// Catalog filters
const catalogFilters = {
  keyword: '',
  level: 'all',
  appliance: '全部厨具',
  mood: 'all',
  scene: 'all',
  onlyFav: false,
  onlyCustom: false,
  onlyReady: false,
  sort: 'level',
};

// Daily fortune & random roll state
let fortuneIndex = Math.floor(Date.now() / 86400000) % DAILY_HEALING_QUOTES.length;
let isRandomRolling = false;

const COVER_OPTIONS = [
  { path: 'assets/dish_onepot_rice.jpg', label: '一锅焖饭' },
  { path: 'assets/dish_noodle_bowl.jpg', label: '治愈面碗' },
  { path: 'assets/dish_hot_soup.jpg', label: '滚烫热汤' },
  { path: 'assets/dish_pan_fried.jpg', label: '焦香煎烤' },
  { path: 'assets/dish_baked_rice.jpg', label: '芝士焗烤' },
  { path: 'assets/dish_microwave_egg.jpg', label: '免火蒸蛋' },
];

// Sauce lab multiplier & heat filter
let sauceMultiplier = 1;
let sauceHeatFilter = '全部';

// Diary UI state
let diaryShowAll = false;
let editingNoteLogId = null;

// Poster state
let posterTheme = store.theme || 'light';
let lastPosterBlob = null;

// Focus Cooking Mode & drift-proof Timer + Wake Lock state
const cookState = {
  stepIndex: 0,
  totalSeconds: 300,
  remainingSeconds: 300,
  endTimestamp: 0,
  running: false,
  finished: false,
  intervalId: null,
  ingDrawerOpen: false,
  wakeLock: null,
};

const RING_CIRCUMFERENCE = 2 * Math.PI * 34;

/* ==========================================================================
   工具函数
   ========================================================================== */
function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(msg, { celebrate = false, duration = 2600 } = {}) {
  const wrap = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${celebrate ? 'is-celebrate' : ''}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = '0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, duration);
}

async function copyText(text, successMsg = '已复制到剪贴板') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
  }
}

function formatScaledNumber(n, mult = 1) {
  const v = Math.round(n * mult * 10) / 10;
  return Number.isInteger(v) ? String(v) : String(v);
}

function applyTheme(theme) {
  store.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = store.theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', store.theme === 'dark' ? '#0f1217' : '#e84a36');
  }
  const btn = document.getElementById('themeToggleBtn');
  btn.innerHTML = svgIcon(store.theme === 'dark' ? 'sun' : 'moon', { size: 17 });
  btn.title = store.theme === 'dark' ? '切换回瓷白小馆亮色主题' : '切换为深夜食堂暗色主题';
  saveStore(store);
}

function getAllRecipes() {
  return [...(store.customRecipes || []), ...RECIPES];
}

function renderDailyFortune() {
  const textEl = document.getElementById('dailyFortuneText');
  if (!textEl || !DAILY_HEALING_QUOTES.length) return;
  textEl.textContent = DAILY_HEALING_QUOTES[fortuneIndex % DAILY_HEALING_QUOTES.length];
}

function updateHeaderBadges() {
  const stats = computeKitchenStats(store);
  document.getElementById('headerPotsSaved').textContent = String(stats.totalPotsSaved);
  document.getElementById('navCatalogCount').textContent = String(getAllRecipes().length);
  document.getElementById('navDiaryCount').textContent = String(
    stats.totalCooked + stats.favoritesCount
  );
  const shopBadge = document.getElementById('headerShopCount');
  if (shopBadge) {
    shopBadge.textContent = String(stats.uncheckedShoppingCount);
    shopBadge.style.display = stats.uncheckedShoppingCount > 0 ? 'inline-flex' : 'none';
  }
}

function syncUrlHash(hash) {
  try {
    const nextHash = hash.startsWith('#') ? hash : `#${hash}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  } catch {
    // ignore in restricted contexts
  }
}

function switchView(view, { updateHash = true } = {}) {
  activeView = view;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.view === view;
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `view-${view}`);
  });
  if (view === 'studio') renderActiveRecipe();
  if (view === 'catalog') renderCatalog();
  if (view === 'plan') renderWeeklyPlan();
  if (view === 'sauces') renderSauceLab();
  if (view === 'diary') renderDiaryView();
  if (updateHash) {
    if (view === 'studio' && activeEntry?.recipe && !activeEntry.recipe.isFormula) {
      syncUrlHash(`recipe=${activeEntry.recipe.id}`);
    } else {
      syncUrlHash(view);
    }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToRecipeOnCompact() {
  if (window.innerWidth <= 1080) {
    requestAnimationFrame(() => {
      document.getElementById('recipeStage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

function checkNewBadges(prevUnlockedIds) {
  const nextStats = computeKitchenStats(store);
  const nextUnlocked = getUnlockedBadgeIds(nextStats, KITCHEN_BADGES);
  const newlyUnlocked = KITCHEN_BADGES.filter(
    (b) => nextUnlocked.has(b.id) && !prevUnlockedIds.has(b.id)
  );
  if (newlyUnlocked.length > 0) {
    playKitchenChime('celebrate');
    newlyUnlocked.forEach((b, idx) => {
      setTimeout(() => {
        showToast(`🏅 解锁新徽章：${b.icon} ${b.name}！`, { celebrate: true, duration: 3400 });
      }, idx * 450);
    });
  }
}

/* ==========================================================================
   声音氛围面板
   ========================================================================== */
function renderAmbientPopover() {
  const status = getAmbientStatus();
  const btn = document.getElementById('ambientSoundBtn');
  btn.classList.toggle('is-on', status.playing);
  btn.innerHTML = svgIcon(status.playing ? 'soundwave' : 'rain', { size: 17 });

  const toggleBtn = document.getElementById('ambientMasterToggle');
  toggleBtn.textContent = status.playing ? '暂停' : '开启';
  toggleBtn.className = status.playing ? 'btn btn-primary btn-sm' : 'btn btn-soft btn-sm';

  const slider = document.getElementById('ambientVolSlider');
  slider.value = String(Math.round((store.ambientVolume || 0.65) * 100));

  document.getElementById('ambientModeList').innerHTML = AMBIENT_MODES.map((m) => {
    const active = (store.ambientMode || 'rain') === m.id;
    return `
      <button class="ambient-mode-btn ${active ? 'is-active' : ''}" data-ambient-mode="${m.id}" type="button">
        <span class="ambient-mode-name">${escapeHtml(m.label)}${active && status.playing ? ' · 播放中' : ''}</span>
        <span class="ambient-mode-desc">${escapeHtml(m.desc)}</span>
      </button>
    `;
  }).join('');
}

function setAmbientPopoverOpen(open) {
  const pop = document.getElementById('ambientPopover');
  const btn = document.getElementById('ambientSoundBtn');
  pop.classList.toggle('is-open', open);
  btn.setAttribute('aria-expanded', String(open));
  if (open) renderAmbientPopover();
}

/* ==========================================================================
   视图一：1秒救命条 & 智能料理台
   ========================================================================== */
function renderRescueStrip() {
  const el = document.getElementById('rescueGrid');
  el.innerHTML = QUICK_RESCUE_PRESETS.map(
    (p) => `
    <button
      class="rescue-card ${activeRescueId === p.id ? 'is-active' : ''}"
      data-rescue-id="${p.id}"
      type="button"
      aria-pressed="${activeRescueId === p.id}"
    >
      <span class="rescue-icon-wrap">${svgIcon(p.svgIcon || 'sparkle', { size: 17 })}</span>
      <span class="rescue-title">${escapeHtml(p.title)}</span>
      <span class="rescue-desc">${escapeHtml(p.desc)}</span>
    </button>
  `
  ).join('');
}

function renderWorkbench() {
  // 01 洗锅底线
  document.getElementById('levelGrid').innerHTML = LAZY_LEVELS.map(
    (l) => `
    <button
      class="level-card ${store.level === l.level ? 'is-active' : ''}"
      data-level="${l.level}"
      type="button"
      role="radio"
      aria-checked="${store.level === l.level}"
    >
      <div class="level-top">
        <span class="level-code">${l.code}</span>
        <span class="level-wash">${escapeHtml(l.washTag)}</span>
      </div>
      <div class="level-title">${escapeHtml(l.title)}</div>
      <div class="level-desc">${escapeHtml(l.desc)}</div>
    </button>
  `
  ).join('');

  // 02 情绪标签
  document.getElementById('moodPills').innerHTML = MOODS.map(
    (m) => `
    <button
      class="mood-pill ${store.moods.includes(m.id) ? 'is-active' : ''}"
      data-mood="${m.id}"
      type="button"
      aria-pressed="${store.moods.includes(m.id)}"
    >
      <span class="mood-pill-label">${escapeHtml(m.label)}</span>
      <span class="mood-pill-sub">${escapeHtml(m.sub)}</span>
    </button>
  `
  ).join('');

  // 饮食忌口与厨具偏好
  const dietaryEl = document.getElementById('dietaryFilters');
  if (dietaryEl) {
    dietaryEl.innerHTML = DIETARY_FILTERS.map((f) => {
      const active = (store.filters || []).includes(f.id);
      return `
        <button
          class="dietary-pill ${active ? 'is-active' : ''}"
          data-dietary-filter="${f.id}"
          type="button"
          title="${escapeHtml(f.desc)}"
          aria-pressed="${active}"
        >${active ? '✓ ' : ''}${escapeHtml(f.label)}</button>
      `;
    }).join('');
  }

  // 03 已选托盘（支持点「急」标记快过期食材优先消化）
  const tray = document.getElementById('selectedTray');
  const allSelected = [...store.ingredients];
  const expiringSet = new Set(store.expiringIngredients || []);
  if (allSelected.length === 0) {
    tray.innerHTML = `<span class="tray-hint">不选食材也能按洗锅底线与情绪出菜，或点上方「1秒救命」；已选食材可点「急」优先消耗</span>`;
  } else {
    tray.innerHTML = allSelected
      .map((item) => {
        const isCustom = store.customIngredients.includes(item);
        const isExpiring = expiringSet.has(item);
        return `
          <span class="selected-chip ${isCustom ? 'is-custom' : ''} ${isExpiring ? 'is-expiring' : ''}">
            <button
              class="chip-expiring-btn ${isExpiring ? 'is-active' : ''}"
              data-toggle-expiring="${escapeHtml(item)}"
              type="button"
              title="${isExpiring ? '已标记快过期，智能推荐将优先消化（点此取消）' : '标记快过期，智能推荐将优先消化它'}"
              aria-label="${isExpiring ? '取消快过期标记' : '标记快过期'} ${escapeHtml(item)}"
              aria-pressed="${isExpiring}"
            >急</button>
            <span>${escapeHtml(item)}</span>
            <button
              class="chip-remove-btn"
              data-remove-ing="${escapeHtml(item)}"
              type="button"
              aria-label="移除 ${escapeHtml(item)}"
            >✕</button>
          </span>
        `;
      })
      .join('');
  }

  // 常见冰箱一键填入
  const presetEl = document.getElementById('fridgePresetsRow');
  if (presetEl) {
    presetEl.innerHTML =
      `<span class="fridge-preset-label">一键填：</span>` +
      FRIDGE_PRESETS.map(
        (p) =>
          `<button class="fridge-preset-btn" data-fridge-preset="${p.id}" type="button" title="${escapeHtml(p.items.join('、'))}">${escapeHtml(p.label)}</button>`
      ).join('');
  }

  // 食材分类 tabs（含当前分类已选计数）
  document.getElementById('ingCatTabs').innerHTML = INGREDIENT_CATEGORIES.map((cat) => {
    const selectedInCat = cat.items.filter((i) => store.ingredients.includes(i)).length;
    return `
      <button
        class="ing-cat-tab ${activeIngCat === cat.id ? 'is-active' : ''}"
        data-ing-cat="${cat.id}"
        type="button"
        role="tab"
        aria-selected="${activeIngCat === cat.id}"
      >
        <span>${escapeHtml(cat.label)}</span>
        ${selectedInCat > 0 ? `<span class="ing-cat-count">${selectedInCat}</span>` : ''}
      </button>
    `;
  }).join('');

  const curCat = INGREDIENT_CATEGORIES.find((c) => c.id === activeIngCat) || INGREDIENT_CATEGORIES[0];
  document.getElementById('ingPool').innerHTML = curCat.items
    .map(
      (item) => `
      <button
        class="ing-chip ${store.ingredients.includes(item) ? 'is-selected' : ''}"
        data-toggle-ing="${escapeHtml(item)}"
        type="button"
        aria-pressed="${store.ingredients.includes(item)}"
      >${escapeHtml(item)}</button>
    `
    )
    .join('');

  // 更新按钮图标
  document.getElementById('matchNowBtn').innerHTML = `${svgIcon('sparkle', { size: 16 })} <span>翻开今晚的治愈食谱</span>`;
  document.getElementById('forceFormulaBtn').innerHTML = `${svgIcon('flask', { size: 15 })} <span>边角料万能公式</span>`;
  document.getElementById('randomRescueBtn').innerHTML = `${svgIcon('dice', { size: 15 })} <span>随机盲选救命</span>`;
}

function runMatching({ forceFormula = false, syncHash = false } = {}) {
  currentMatchBundle = matchRecipes({
    level: store.level,
    moods: store.moods,
    ingredients: store.ingredients,
    customIngredients: store.customIngredients,
    expiringIngredients: store.expiringIngredients || [],
    filters: store.filters,
    extraRecipes: store.customRecipes || [],
  });

  if (forceFormula) {
    const formulaRecipe = generateLeftoverFormula({
      level: store.level,
      moods: store.moods,
      ingredients: store.ingredients,
      customIngredients: store.customIngredients,
      filters: store.filters,
    });
    activeEntry = {
      recipe: formulaRecipe,
      matchPercent: 99,
      matchedCore: store.ingredients,
      missingCore: [],
      matchReason: '按现有边角料实时合成',
      isFormulaResult: true,
      formulaReason: '已按你的洗锅底线与当前残菜实时合成专属一锅万能公式',
    };
  } else {
    activeEntry = currentMatchBundle.primary;
  }

  checkedSteps.clear();
  activeSwapIng = null;
  cookedRecentlyId = null;
  renderActiveRecipe();
  renderAlternatives();
  if (syncHash && activeEntry?.recipe && !activeEntry.recipe.isFormula) {
    syncUrlHash(`recipe=${activeEntry.recipe.id}`);
  }
}

function selectRecipeIntoStudio(recipe, { switchToStudio = true, updateHash = true } = {}) {
  // 若是菜谱库或私房菜中的正式菜谱，优先取最新定义
  const latestRecipe = recipe.isFormula
    ? recipe
    : getAllRecipes().find((r) => r.id === recipe.id) || recipe;

  // 确保有备选池可供切换
  if (!currentMatchBundle) {
    currentMatchBundle = matchRecipes({
      level: store.level,
      moods: store.moods,
      ingredients: store.ingredients,
      customIngredients: store.customIngredients,
      expiringIngredients: store.expiringIngredients || [],
      filters: store.filters,
      extraRecipes: store.customRecipes || [],
    });
  }

  activeEntry = latestRecipe.isFormula
    ? {
        recipe: latestRecipe,
        matchPercent: 98,
        matchedCore: latestRecipe.coreIngredients || [],
        missingCore: [],
        matchReason: '专属边角料万能公式',
        isFormulaResult: true,
        formulaReason: '来自情绪边角料万能公式',
      }
    : scoreSingleRecipe(latestRecipe, {
        level: store.level,
        moods: store.moods,
        ingredients: store.ingredients,
        customIngredients: store.customIngredients,
        expiringIngredients: store.expiringIngredients || [],
      });

  checkedSteps.clear();
  activeSwapIng = null;
  cookedRecentlyId = null;
  renderActiveRecipe();
  renderAlternatives();

  if (switchToStudio) {
    switchView('studio', { updateHash: false });
  }
  if (updateHash && !latestRecipe.isFormula) {
    syncUrlHash(`recipe=${latestRecipe.id}`);
  }
}

function renderActiveRecipe() {
  if (!activeEntry) return;
  const r = activeEntry.recipe;
  const isFav = store.favorites.some((f) => f.id === r.id);
  const appliance = getRecipeAppliance(r);
  const savedYuan = estimateTakeoutSavings(r.estimatedCost);
  const justCooked = cookedRecentlyId === r.id;

  // 万能公式提示
  const alertEl = document.getElementById('formulaAlert');
  if (activeEntry.isFormulaResult && activeEntry.formulaReason) {
    alertEl.classList.add('is-visible');
    document.getElementById('formulaAlertIcon').innerHTML = svgIcon('flask', { size: 17 });
    document.getElementById('formulaAlertText').textContent = activeEntry.formulaReason;
  } else {
    alertEl.classList.remove('is-visible');
  }

  // 高一档洗锅等级温和提示（永不越级强推）
  const hintEl = document.getElementById('higherLevelHint');
  const higher = currentMatchBundle?.higherLevelHint;
  if (higher && higher.recipe.id !== r.id && r.level <= store.level) {
    hintEl.classList.add('is-visible');
    document.getElementById('higherLevelHintText').textContent =
      `冰箱食材刚好命中 Lv.${higher.recipe.level}「${higher.recipe.title}」（${higher.matchedCore.length} 项核心料）`;
    document.getElementById('acceptHigherLevelBtn').dataset.higherRecipeId = higher.recipe.id;
  } else {
    hintEl.classList.remove('is-visible');
  }

  const totalSteps = (r.steps || []).length;
  const doneCount = checkedSteps.size;
  const pct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;

  // 食材匹配状态（缺少的可点看替代方案 + 一键复制缺料清单）
  const haveChips = (activeEntry.matchedCore || []).map(
    (i) => `<span class="ing-status-pill is-have">${svgIcon('check', { size: 13 })} 已有 ${escapeHtml(i)}</span>`
  );
  const missList = activeEntry.missingCore || [];
  const missChips = missList.map((i) => {
    const isActive = activeSwapIng === i;
    return `<button class="ing-status-pill is-miss ${isActive ? 'is-active' : ''}" data-swap-ing="${escapeHtml(i)}" type="button" title="点击查看厨房平替食材">${svgIcon('swap', { size: 13 })} 缺 ${escapeHtml(i)} · 看平替</button>`;
  });

  const copyMissingBtn =
    missList.length > 0
      ? `<button id="copyMissingBtn" class="btn btn-ghost btn-sm" type="button">${svgIcon('copy', { size: 13 })} 复制缺料</button>`
      : '';

  const scaledDetails = (r.ingredientDetails || []).map((line) =>
    scaleIngredientLine(line, activeServings)
  );
  const scaledSauce = r.sauceFormula ? scaleIngredientLine(r.sauceFormula, activeServings) : '';

  // 渲染平替提示框
  let swapBoxHtml = '<div id="swapHintBox" class="swap-hint-box"></div>';
  if (activeSwapIng) {
    const swaps = INGREDIENT_SWAPS[activeSwapIng];
    if (swaps && swaps.length > 0) {
      swapBoxHtml = `
        <div id="swapHintBox" class="swap-hint-box is-visible">
          <div class="swap-hint-title">家里没有「${escapeHtml(activeSwapIng)}」？可以直接用这些厨房平替：</div>
          <div class="swap-chip-list">
            ${swaps.map((s) => `<span class="swap-option-tag">${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      `;
    } else {
      swapBoxHtml = `
        <div id="swapHintBox" class="swap-hint-box is-visible">
          <div class="swap-hint-title">没有「${escapeHtml(activeSwapIng)}」也可以省略，或点左侧「边角料万能公式」按现有食材重组。</div>
        </div>
      `;
    }
  }

  const nutrition = estimateNutrition(r, activeServings);
  const userRating = (store.recipeRatings && store.recipeRatings[r.id]) || 0;
  const personalNote = (store.recipeNotes && store.recipeNotes[r.id]) || '';
  const pairings = r.isFormula
    ? []
    : suggestMealPairings(r, {
        level: store.level,
        filters: store.filters,
        extraRecipes: store.customRecipes || [],
      });
  const starButtonsHtml = [1, 2, 3, 4, 5]
    .map(
      (n) => `
        <button
          class="star-rate-btn ${n <= userRating ? 'is-filled' : ''}"
          data-rate-recipe="${escapeHtml(r.id)}"
          data-rate-value="${n}"
          type="button"
          aria-label="给这道菜打 ${n} 星"
          title="${n} 星评价"
        >${svgIcon(n <= userRating ? 'starFilled' : 'star', { size: 15 })}</button>
      `
    )
    .join('');

  const stage = document.getElementById('recipeStage');
  stage.innerHTML = `
    <div class="stage-hero">
      <img
        class="stage-hero-img"
        src="${escapeHtml(r.cover || 'assets/dish_onepot_rice.jpg')}"
        alt="${escapeHtml(r.title)}"
        width="1200"
        height="670"
        decoding="async"
      />
      <div class="stage-hero-scrim"></div>
      <div class="stage-hero-top">
        <div class="hero-badge-group">
          <span class="glass-pill is-accent">Lv.${r.level} · ${escapeHtml(r.categoryTag)}</span>
          <span class="glass-pill is-mint">${escapeHtml(r.dishCost)}</span>
          <span class="glass-pill">契合度 ${activeEntry.matchPercent || 95}%</span>
        </div>
        <div class="hero-badge-group">
          ${
            r.isCustom
              ? `<button id="stageEditCustomBtn" class="glass-pill" type="button" title="编辑这道私房菜">${svgIcon('edit', { size: 14 })}<span>编辑</span></button>`
              : ''
          }
          <button id="cycleRecipeBtn" class="glass-pill" type="button" title="在当前匹配结果里换下一道">
            ${svgIcon('refresh', { size: 14 })}
            <span>换一道</span>
          </button>
          <button id="stageFavBtn" class="glass-pill ${isFav ? 'is-fav-active' : ''}" type="button" aria-pressed="${isFav}">
            ${svgIcon(isFav ? 'heartFilled' : 'heart', { size: 14 })}
            <span>${isFav ? '已收藏' : '收藏'}</span>
          </button>
          <button id="stageShareBtn" class="glass-pill" type="button" title="复制这道菜的直达分享链接">
            ${svgIcon('share', { size: 14 })}
            <span>分享</span>
          </button>
          <button id="stageExportBtn" class="glass-pill" type="button">
            ${svgIcon('image', { size: 14 })}
            <span>存卡片</span>
          </button>
        </div>
      </div>
      <div class="stage-hero-bottom">
        ${
          activeEntry.matchReason
            ? `<div class="stage-match-kicker">${svgIcon('sparkle', { size: 13 })} ${escapeHtml(activeEntry.matchReason)} · ${escapeHtml(appliance)}</div>`
            : ''
        }
        <h2 class="stage-title">${escapeHtml(r.title)}</h2>
        <p class="stage-subtitle">${escapeHtml(r.subtitle)}</p>
      </div>
    </div>

    <div class="stage-body">
      <blockquote class="healing-banner">“${escapeHtml(r.healingQuote)}”</blockquote>

      <div class="metrics-row">
        <div class="metric-box">
          <div class="metric-label">预计耗时</div>
          <div class="metric-val">${svgIcon('clock', { size: 15 })} ${r.prepMinutes} 分钟</div>
          <div class="metric-sub">${escapeHtml(appliance)}</div>
        </div>
        <div class="metric-box is-mint">
          <div class="metric-label">洗锅成本</div>
          <div class="metric-val">${escapeHtml(r.dishCost)}</div>
          <div class="metric-sub">少洗 ${r.potsSaved || 2} 口锅</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">预估食材成本</div>
          <div class="metric-val">${escapeHtml(r.estimatedCost || '约 ¥6')}</div>
          <div class="metric-sub">对比外卖约省 ¥${savedYuan}</div>
        </div>
        <div class="metric-box is-mint">
          <div class="metric-label">洗碗省时</div>
          <div class="metric-val">约 ${(r.potsSaved || 2) * 6} 分钟</div>
          <div class="metric-sub">多留点时间休息</div>
        </div>
      </div>

      <div class="nutrition-rating-strip">
        <div class="nutrition-macros">
          <span class="nutrition-badge">${escapeHtml(nutrition.badge)}</span>
          <span class="nutrition-item"><strong>≈ ${nutrition.kcal}</strong> kcal（${activeServings}人份）</span>
          <span class="nutrition-item">蛋白 <strong>${nutrition.protein}g</strong></span>
          <span class="nutrition-item">碳水 <strong>${nutrition.carbs}g</strong></span>
          <span class="nutrition-item">脂肪 <strong>${nutrition.fat}g</strong></span>
        </div>
        <div class="rating-widget" role="group" aria-label="个人星级评分">
          <span class="rating-label">${userRating > 0 ? `我的评分 ${userRating}.0` : '尝过打个分'}</span>
          <div class="star-rate-group">${starButtonsHtml}</div>
        </div>
      </div>

      <div class="stage-cta-bar">
        <button id="enterFocusCookBtn" class="btn btn-primary btn-lg" type="button">
          ${svgIcon('flame', { size: 17 })}
          <span>${doneCount > 0 && doneCount < totalSteps ? `继续第 ${findResumeStepIndex(totalSteps) + 1} 步 · 专注下厨` : '开始做这道菜 · 进入专注下厨模式'}</span>
        </button>
        <button id="markCookedBtn" class="btn btn-mint" type="button" ${justCooked ? 'disabled' : ''}>
          ${svgIcon('checkCircle', { size: 16 })}
          <span>${justCooked ? '已记入今晚治愈食记' : `今晚做过了（+少洗${r.potsSaved || 2}锅）`}</span>
        </button>
        <button id="addToShopBtn" class="btn btn-outline btn-sm" type="button" title="把本菜所需食材加入顶部买菜清单">
          ${svgIcon('cart', { size: 15 })}
          <span>加入买菜清单</span>
        </button>
      </div>

      <!-- 准备食材 + 人份缩放 -->
      <div class="block-head">
        <h3 class="block-title">${svgIcon('list', { size: 16 })} 准备食材</h3>
        <div class="block-head-actions">
          ${copyMissingBtn}
          <div class="serving-switcher" role="group" aria-label="人份自动换算">
            ${[1, 2, 3]
              .map(
                (n) =>
                  `<button class="serving-btn ${activeServings === n ? 'is-active' : ''}" data-servings="${n}" type="button">${n} 人食</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      ${
        haveChips.length || missChips.length
          ? `<div class="match-status-row">${haveChips.join('')}${missChips.join('')}</div>`
          : ''
      }
      ${swapBoxHtml}

      <ul class="ing-detail-grid">
        ${scaledDetails.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
      </ul>

      ${
        scaledSauce
          ? `<div class="sauce-callout"><strong>黄金灵魂酱汁${activeServings > 1 ? `（${activeServings} 人份）` : ''}：</strong>${escapeHtml(scaledSauce)}</div>`
          : ''
      }

      <!-- 互动手顺勾选 -->
      <div class="block-head">
        <h3 class="block-title">${svgIcon('pot', { size: 16 })} 一锅手顺（点圆圈打卡进度）</h3>
        <span class="wb-hint">已完成 ${doneCount} / ${totalSteps} 步</span>
      </div>
      <div class="step-progress-bar" aria-hidden="true">
        <div class="step-progress-fill" style="width:${pct}%"></div>
      </div>

      <ol class="steps-list">
        ${(r.steps || [])
          .map((st, idx) => {
            const done = checkedSteps.has(idx);
            return `
            <li class="step-row ${done ? 'is-done' : ''}">
              <button class="step-check-btn" data-toggle-step="${idx}" type="button" aria-label="标记第 ${idx + 1} 步完成" aria-pressed="${done}">✓</button>
              <div class="step-content">
                <div class="step-text">${idx + 1}. ${escapeHtml(st.text)}</div>
                ${st.tip ? `<div class="step-tip">小贴士：${escapeHtml(st.tip)}</div>` : ''}
              </div>
              ${
                st.minutes > 0
                  ? `<button class="btn btn-soft btn-sm" data-step-timer-idx="${idx}" type="button" title="进入专注下厨并启动 ${st.minutes} 分钟倒计时">${svgIcon('clock', { size: 13 })} ${st.minutes}分</button>`
                  : ''
              }
            </li>
          `;
          })
          .join('')}
      </ol>

      <div class="plating-callout"><strong>少洗锅收尾：</strong>${escapeHtml(r.platingNote)}</div>

      <div class="recipe-note-box">
        <div class="recipe-note-head">
          <span class="recipe-note-title">${svgIcon('note', { size: 14 })} 我的独家改良小记</span>
          <span class="wb-hint">${personalNote ? '已保存到本地' : '记录少放盐、加芝士等独家调整'}</span>
        </div>
        <form id="recipeNoteForm" class="recipe-note-form" data-note-recipe="${escapeHtml(r.id)}">
          <input
            class="text-input"
            name="recipeNote"
            type="text"
            maxlength="140"
            value="${escapeHtml(personalNote)}"
            placeholder="例如：少放半勺生抽、出锅前多加一把葱花和芝士…"
            aria-label="这道菜的独家改良小记"
          />
          <button class="btn btn-soft btn-sm" type="submit">保存小记</button>
        </form>
      </div>

      ${
        pairings.length > 0
          ? `
        <div class="pairing-section">
          <div class="block-head" style="margin-bottom:10px;">
            <h3 class="block-title">${svgIcon('sparkle', { size: 15 })} 同桌省锅搭配（凑一顿热乎）</h3>
            <span class="wb-hint">均符合当前低洗锅与忌口偏好</span>
          </div>
          <div class="pairing-grid">
            ${pairings
              .map(
                (p) => `
              <button class="pairing-card" data-open-pairing="${escapeHtml(p.recipe.id)}" type="button">
                <img
                  class="pairing-thumb"
                  src="${escapeHtml(p.recipe.cover)}"
                  alt="${escapeHtml(p.recipe.title)}"
                  width="128"
                  height="100"
                  loading="lazy"
                  decoding="async"
                />
                <div class="pairing-info">
                  <span class="pairing-role">${escapeHtml(p.pairRole)}</span>
                  <div class="pairing-title">${escapeHtml(p.recipe.title)}</div>
                  <div class="pairing-meta">Lv.${p.recipe.level} · ${p.recipe.prepMinutes}分 · ${escapeHtml(p.recipe.dishCost)}</div>
                </div>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }
    </div>
  `;
}

function findResumeStepIndex(totalSteps) {
  for (let i = 0; i < totalSteps; i++) {
    if (!checkedSteps.has(i)) return i;
  }
  return 0;
}

function getDisplayedAlternatives() {
  if (!currentMatchBundle) return [];
  const activeId = activeEntry?.recipe?.id;
  const pool = [
    ...(currentMatchBundle.formulaTriggered ? [currentMatchBundle.formulaEntry] : []),
    ...(currentMatchBundle.candidatePool || currentMatchBundle.alternatives || []),
  ];
  const unique = [];
  const seen = new Set();
  for (const entry of pool) {
    if (!entry?.recipe || entry.recipe.id === activeId || seen.has(entry.recipe.id)) continue;
    seen.add(entry.recipe.id);
    unique.push(entry);
    if (unique.length >= 4) break;
  }
  return unique;
}

function renderAlternatives() {
  const alts = getDisplayedAlternatives();
  document.getElementById('altCountHint').textContent = `当前 Lv.${store.level} 底线共有 ${currentMatchBundle?.totalMatches || 0} 道可选`;
  document.getElementById('altGrid').innerHTML = alts
    .map(
      (entry) => `
      <button class="alt-card" data-pick-alt="${escapeHtml(entry.recipe.id)}" type="button">
        <img
          class="alt-thumb"
          src="${escapeHtml(entry.recipe.cover)}"
          alt="${escapeHtml(entry.recipe.title)}"
          width="192"
          height="152"
          loading="lazy"
          decoding="async"
        />
        <div class="alt-info">
          <div class="alt-title">${escapeHtml(entry.recipe.title)}</div>
          <div class="alt-meta">Lv.${entry.recipe.level} · ${entry.recipe.prepMinutes}分 · ${escapeHtml(entry.recipe.dishCost)}</div>
          <div class="alt-reason">契合度 ${entry.matchPercent}% · ${escapeHtml(entry.matchReason || '')}</div>
        </div>
      </button>
    `
    )
    .join('');
}

/* ==========================================================================
   视图二：32 道全量菜谱库
   ========================================================================== */
function renderCatalog() {
  const allRecipes = getAllRecipes();
  const customCount = (store.customRecipes || []).length;
  document.getElementById('catalogLevelFilters').innerHTML = [
    `<button class="filter-pill ${catalogFilters.level === 'all' ? 'is-active' : ''}" data-cat-level="all" type="button">全部洗锅等级</button>`,
    ...LAZY_LEVELS.map(
      (l) =>
        `<button class="filter-pill ${catalogFilters.level === String(l.level) ? 'is-active' : ''}" data-cat-level="${l.level}" type="button">${l.code} ${escapeHtml(l.shortTitle)}</button>`
    ),
    `<button class="filter-pill ${catalogFilters.onlyReady ? 'is-active' : ''}" data-cat-only-ready="1" type="button" title="筛选当前冰箱已有核心食材即可开做的菜谱">${svgIcon('checkCircle', { size: 13 })} 冰箱可直接做</button>`,
    `<button class="filter-pill ${catalogFilters.onlyFav ? 'is-active' : ''}" data-cat-only-fav="1" type="button">${svgIcon(catalogFilters.onlyFav ? 'heartFilled' : 'heart', { size: 13 })} 仅看收藏 (${store.favorites.length})</button>`,
    `<button class="filter-pill ${catalogFilters.onlyCustom ? 'is-active' : ''}" data-cat-only-custom="1" type="button">${svgIcon('sparkle', { size: 13 })} 仅看私房 (${customCount})</button>`,
  ].join('');

  const appFilterEl = document.getElementById('catalogApplianceFilters');
  if (appFilterEl) {
    appFilterEl.innerHTML = APPLIANCE_FILTERS.map(
      (ap) =>
        `<button class="filter-pill ${catalogFilters.appliance === ap ? 'is-active' : ''}" data-cat-appliance="${escapeHtml(ap)}" type="button">${escapeHtml(ap)}</button>`
    ).join('');
  }

  document.getElementById('catalogMoodFilters').innerHTML = [
    `<button class="filter-pill ${catalogFilters.mood === 'all' ? 'is-active' : ''}" data-cat-mood="all" type="button">全部情绪胃口</button>`,
    ...MOODS.map(
      (m) =>
        `<button class="filter-pill ${catalogFilters.mood === m.id ? 'is-active' : ''}" data-cat-mood="${m.id}" type="button">${escapeHtml(m.label)}</button>`
    ),
  ].join('');

  const sceneFilterEl = document.getElementById('catalogSceneFilters');
  if (sceneFilterEl) {
    sceneFilterEl.innerHTML = CATALOG_SCENES.map(
      (s) =>
        `<button class="filter-pill ${catalogFilters.scene === s.id ? 'is-active' : ''}" data-cat-scene="${s.id}" type="button">${escapeHtml(s.label)}</button>`
    ).join('');
  }

  const rawKw = catalogFilters.keyword.trim();
  const kwLower = rawKw.toLowerCase();
  const resolvedKw = resolveIngredientInput(rawKw).canonical.toLowerCase();
  const favIdSet = new Set(store.favorites.map((f) => f.id));
  const stats = computeKitchenStats(store);

  const scoredMap = new Map(
    allRecipes.map((r) => [
      r.id,
      scoreSingleRecipe(r, {
        level: store.level,
        moods: store.moods,
        ingredients: store.ingredients,
        customIngredients: store.customIngredients,
        expiringIngredients: store.expiringIngredients || [],
      }),
    ])
  );
  const nutMap = new Map(
    allRecipes.map((r) => [r.id, estimateNutrition(r, 1)])
  );
  const kcalMap = new Map(
    allRecipes.map((r) => [r.id, nutMap.get(r.id)?.kcal || 0])
  );

  const list = allRecipes.filter((r) => {
    if (catalogFilters.level !== 'all' && String(r.level) !== catalogFilters.level) return false;
    if (catalogFilters.appliance !== '全部厨具') {
      const app = getRecipeAppliance(r);
      if (catalogFilters.appliance === '小奶锅') {
        if (app !== '小奶锅' && app !== '小炖锅' && app !== '一口小锅') return false;
      } else if (app !== catalogFilters.appliance) {
        return false;
      }
    }
    if (catalogFilters.mood !== 'all' && !(r.moods || []).includes(catalogFilters.mood)) return false;
    if (catalogFilters.scene !== 'all') {
      if (catalogFilters.scene === 'breakfast') {
        const isBreakfast =
          r.id.includes('breakfast') ||
          (r.categoryTag || '').includes('早餐') ||
          r.title.includes('早餐') ||
          r.title.includes('吐司') ||
          r.title.includes('贝果') ||
          r.title.includes('燕麦');
        if (!isBreakfast) return false;
      } else if (catalogFilters.scene === 'bento') {
        const isBento =
          r.id.includes('bento') ||
          (r.categoryTag || '').includes('带饭') ||
          (r.categoryTag || '').includes('便当') ||
          r.title.includes('便当') ||
          r.title.includes('带饭');
        if (!isBento) return false;
      } else if (catalogFilters.scene === 'under10') {
        if ((r.prepMinutes || 10) > 10) return false;
      } else if (catalogFilters.scene === 'highprotein') {
        if ((nutMap.get(r.id)?.protein || 0) < 25) return false;
      } else if (catalogFilters.scene === 'night') {
        const isNight =
          (r.moods || []).includes('midnight') ||
          (r.categoryTag || '').includes('宵夜') ||
          r.id.includes('airfryer-v8');
        if (!isNight) return false;
      }
    }
    if (catalogFilters.onlyFav && !favIdSet.has(r.id)) return false;
    if (catalogFilters.onlyCustom && !r.isCustom) return false;
    if (catalogFilters.onlyReady) {
      const sc = scoredMap.get(r.id);
      if (!sc || store.ingredients.length === 0 || sc.matchedCore.length === 0) return false;
    }
    if (!recipeMatchesFilters(r, store.filters)) return false;
    if (kwLower) {
      const hay = [
        r.title,
        r.subtitle,
        r.categoryTag,
        r.dishCost,
        getRecipeAppliance(r),
        ...(r.coreIngredients || []),
        ...(r.optionalIngredients || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(kwLower) && !(resolvedKw && hay.includes(resolvedKw))) return false;
    }
    return true;
  });

  if (catalogFilters.sort === 'time') {
    list.sort((a, b) => a.prepMinutes - b.prepMinutes || a.level - b.level);
  } else if (catalogFilters.sort === 'fridge') {
    list.sort((a, b) => (scoredMap.get(b.id)?.score || 0) - (scoredMap.get(a.id)?.score || 0));
  } else if (catalogFilters.sort === 'rating') {
    const ratings = store.recipeRatings || {};
    list.sort((a, b) => (ratings[b.id] || 0) - (ratings[a.id] || 0) || a.level - b.level);
  } else if (catalogFilters.sort === 'kcal') {
    list.sort((a, b) => (kcalMap.get(a.id) || 0) - (kcalMap.get(b.id) || 0) || a.level - b.level);
  } else {
    list.sort((a, b) => a.level - b.level || a.prepMinutes - b.prepMinutes);
  }

  const hasFilters =
    Boolean(rawKw) ||
    catalogFilters.level !== 'all' ||
    catalogFilters.appliance !== '全部厨具' ||
    catalogFilters.mood !== 'all' ||
    catalogFilters.onlyFav ||
    catalogFilters.onlyCustom ||
    catalogFilters.scene !== 'all' ||
    catalogFilters.onlyReady ||
    (store.filters || []).length > 0;

  const activeDietaryNames = DIETARY_FILTERS.filter((f) => (store.filters || []).includes(f.id)).map((f) => f.label);
  document.getElementById('catalogSummary').textContent = `共展示 ${list.length} / ${allRecipes.length} 道低洗锅治愈食谱${
    customCount > 0 ? `（含 ${customCount} 道私房菜）` : ''
  }${activeDietaryNames.length > 0 ? ` · 已生效偏好：${activeDietaryNames.join(' / ')}` : ''}${
    store.ingredients.length > 0 ? ` · 冰箱已选 ${store.ingredients.length} 样` : ''
  }`;
  document.getElementById('catalogResetBtn').style.display = hasFilters ? 'inline-flex' : 'none';

  const grid = document.getElementById('catalogGrid');
  if (list.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty">
        <div style="font-weight:800; font-size:1rem;">没有找到符合当前筛选条件的菜谱</div>
        <div class="wb-hint">试试放宽洗锅等级、厨具或忌口筛选，或者回料理台用「边角料万能公式」实时合成一道！</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
          <button class="btn btn-primary btn-sm" data-reset-catalog="1" type="button">重置全部筛选</button>
          <button class="btn btn-soft btn-sm" data-go-formula="1" type="button">去用边角料万能公式</button>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((r) => {
      const isFav = favIdSet.has(r.id);
      const entry = scoredMap.get(r.id);
      const appliance = getRecipeAppliance(r);
      const cookedTimes = stats.cookedByRecipe[r.id] || 0;
      const rating = (store.recipeRatings && store.recipeRatings[r.id]) || 0;
      const matchBadge =
        store.ingredients.length > 0 && entry && entry.matchedCore.length > 0
          ? `<span class="dish-meta-tag is-match">已有 ${entry.matchedCore.length}/${r.coreIngredients.length} 核心料</span>`
          : '';
      const cookedBadge =
        cookedTimes > 0
          ? `<span class="dish-meta-tag is-cooked">做过 ${cookedTimes} 次</span>`
          : '';
      const ratingBadge =
        rating > 0
          ? `<span class="dish-meta-tag is-rated">★ ${rating}.0</span>`
          : '';
      return `
      <article class="dish-card">
        <div class="dish-card-media">
          <button class="dish-card-open-hit" data-open-recipe="${escapeHtml(r.id)}" type="button" aria-label="打开 ${escapeHtml(r.title)}">
            <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(r.title)}" width="1200" height="670" loading="lazy" decoding="async" />
          </button>
          <div class="dish-card-badges">
            <span class="glass-pill is-accent">Lv.${r.level}</span>
            <span class="glass-pill is-mint">${escapeHtml(r.dishCost)}</span>
          </div>
          <button
            class="dish-card-fav-btn ${isFav ? 'is-fav' : ''}"
            data-toggle-cat-fav="${escapeHtml(r.id)}"
            type="button"
            aria-label="${isFav ? '取消收藏' : '收藏'} ${escapeHtml(r.title)}"
            aria-pressed="${isFav}"
          >
            ${svgIcon(isFav ? 'heartFilled' : 'heart', { size: 16 })}
          </button>
        </div>
        <div class="dish-card-body">
          <button class="dish-card-title-btn" data-open-recipe="${escapeHtml(r.id)}" type="button">${escapeHtml(r.title)}</button>
          <p class="dish-card-sub">${escapeHtml(r.subtitle)}</p>
          <div class="dish-card-tags">
            ${r.isCustom ? '<span class="dish-meta-tag is-custom">我的私房菜</span>' : ''}
            <span class="dish-meta-tag">${escapeHtml(appliance)}</span>
            <span class="dish-meta-tag is-kcal">≈${kcalMap.get(r.id) || 0} kcal</span>
            ${ratingBadge}
            ${matchBadge}
            ${cookedBadge}
          </div>
          <div class="dish-card-foot">
            <span class="wb-hint">${r.prepMinutes} 分钟 · ${escapeHtml(r.estimatedCost)}</span>
            <div style="display:flex; gap:6px; align-items:center;">
              ${r.isCustom ? `<button class="btn btn-ghost btn-sm" data-edit-custom="${escapeHtml(r.id)}" type="button" title="编辑这道私房菜">编</button><button class="btn btn-ghost btn-sm" data-delete-custom="${escapeHtml(r.id)}" type="button" title="删除这道私房菜">删</button>` : ''}
              <button class="btn btn-primary btn-sm" data-open-recipe="${escapeHtml(r.id)}" type="button">去做这道</button>
            </div>
          </div>
        </div>
      </article>
    `;
    })
    .join('');
}

/* ==========================================================================
   视图三：一周少洗锅治愈菜单（周一至周日）
   ========================================================================== */
const WEEKDAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function getEffectivePlanLevel() {
  return store.planMaxLevel || store.level || 2;
}

function getPlanEligiblePool() {
  const all = getAllRecipes();
  const maxLv = getEffectivePlanLevel();
  const primary = all.filter(
    (r) => r.level <= maxLv && recipeMatchesFilters(r, store.filters)
  );
  if (primary.length >= 7) return primary;
  const relaxed = all.filter((r) => recipeMatchesFilters(r, store.filters));
  return relaxed.length >= 7 ? relaxed : all;
}

function generateWeeklyPlan({ silent = false } = {}) {
  const prevBadges = getUnlockedBadgeIds(computeKitchenStats(store), KITCHEN_BADGES);
  const lockedSet = new Set(store.lockedPlanDays || []);
  const existing = Array.isArray(store.weeklyPlan) ? [...store.weeklyPlan] : [];
  const lockedIds = new Set(
    [...lockedSet].map((idx) => existing[idx]).filter(Boolean)
  );
  const pool = getPlanEligiblePool().filter((r) => !lockedIds.has(r.id));
  // Fisher-Yates 洗牌
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const nextPlan = [];
  let ptr = 0;
  for (let day = 0; day < 7; day++) {
    if (lockedSet.has(day) && existing[day]) {
      nextPlan.push(existing[day]);
    } else if (pool[ptr]) {
      nextPlan.push(pool[ptr].id);
      ptr += 1;
    }
  }
  store.weeklyPlan = nextPlan;
  saveStore(store);
  renderWeeklyPlan();
  if (!silent) {
    const lockedCount = lockedSet.size;
    showToast(
      lockedCount > 0
        ? `已保留 ${lockedCount} 天锁定菜谱，其余天数已重新排好！`
        : '已为你排好本周 7 天不重样少洗锅菜单！'
    );
    checkNewBadges(prevBadges);
  }
}

function togglePlanDayLock(dayIdx) {
  const locked = new Set(store.lockedPlanDays || []);
  if (locked.has(dayIdx)) {
    locked.delete(dayIdx);
    showToast(`已解锁 ${WEEKDAY_LABELS[dayIdx]}`);
  } else {
    locked.add(dayIdx);
    showToast(`已锁定 ${WEEKDAY_LABELS[dayIdx]}，重新生成时将自动保留`);
  }
  store.lockedPlanDays = [...locked].sort((a, b) => a - b);
  saveStore(store);
  renderWeeklyPlan();
}

function swapWeeklyPlanDay(dayIdx) {
  const pool = getPlanEligiblePool();
  const currentIds = new Set(store.weeklyPlan || []);
  const candidates = pool.filter((r) => !currentIds.has(r.id));
  const pickPool = candidates.length > 0 ? candidates : pool;
  if (pickPool.length === 0) return;
  const picked = pickPool[Math.floor(Math.random() * pickPool.length)];
  store.weeklyPlan[dayIdx] = picked.id;
  saveStore(store);
  renderWeeklyPlan();
  showToast(`${WEEKDAY_LABELS[dayIdx]} 已换为：${picked.title}`);
}

function getWeeklyPlanRecipes() {
  const all = getAllRecipes();
  if (!Array.isArray(store.weeklyPlan) || store.weeklyPlan.length < 7) {
    generateWeeklyPlan({ silent: true });
  }
  return (store.weeklyPlan || [])
    .map((id) => all.find((r) => r.id === id))
    .filter(Boolean);
}

function renderPlanLevelSwitch() {
  const el = document.getElementById('planLevelSwitch');
  if (!el) return;
  const options = [
    { val: 'follow', label: `跟随料理台 (Lv.${store.level})` },
    { val: '1', label: 'Lv.1 免火' },
    { val: '2', label: '≤ Lv.2' },
    { val: '3', label: '≤ Lv.3' },
    { val: '4', label: '全部 Lv.4' },
  ];
  const currentVal = store.planMaxLevel ? String(store.planMaxLevel) : 'follow';
  el.innerHTML = options
    .map(
      (o) =>
        `<button class="serving-btn ${currentVal === o.val ? 'is-active' : ''}" data-plan-level="${o.val}" type="button">${escapeHtml(o.label)}</button>`
    )
    .join('');
}

function renderWeeklyPlan() {
  renderPlanLevelSwitch();
  const recipes = getWeeklyPlanRecipes();
  const lockedSet = new Set(store.lockedPlanDays || []);
  const totalPots = recipes.reduce((acc, r) => acc + (r.potsSaved || 2), 0);
  const totalCost = recipes.reduce((acc, r) => acc + parseDishCost(r.estimatedCost), 0);
  const totalSavedYuan = recipes.reduce((acc, r) => acc + estimateTakeoutSavings(r.estimatedCost), 0);
  const totalMinutes = totalPots * 6;

  const summaryEl = document.getElementById('weeklyPlanSummary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="stat-card is-mint">
        <div class="stat-label">本周预计少洗</div>
        <div class="stat-value">${totalPots} 口锅</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">预计洗碗省时</div>
        <div class="stat-value">${totalMinutes} 分钟</div>
      </div>
      <div class="stat-card is-mint">
        <div class="stat-label">7 顿食材总估算</div>
        <div class="stat-value">约 ¥${totalCost}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">对比外卖约省</div>
        <div class="stat-value">¥${totalSavedYuan}</div>
      </div>
    `;
  }

  const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;

  const grid = document.getElementById('weeklyPlanGrid');
  if (!grid) return;
  grid.innerHTML = recipes
    .map((r, idx) => {
      const isToday = idx === todayIdx;
      const isLocked = lockedSet.has(idx);
      const appliance = getRecipeAppliance(r);
      const coreText = (r.coreIngredients || []).slice(0, 3).join('、') || '家常食材';
      return `
      <article class="plan-day-card ${isToday ? 'is-today' : ''} ${isLocked ? 'is-locked' : ''}">
        <div class="plan-day-head">
          <span class="plan-day-label">
            ${WEEKDAY_LABELS[idx]}
            ${isToday ? '<span class="plan-today-tag">今天</span>' : ''}
          </span>
          <div class="plan-day-head-right">
            <span class="wb-hint">Lv.${r.level} · ${r.prepMinutes}分</span>
            <button
              class="plan-lock-btn ${isLocked ? 'is-locked' : ''}"
              data-lock-plan-day="${idx}"
              type="button"
              title="${isLocked ? '已锁定，点击解锁' : '锁定这一天，重排时不换掉'}"
              aria-pressed="${isLocked}"
            >${svgIcon(isLocked ? 'lock' : 'unlock', { size: 13 })}</button>
          </div>
        </div>
        <div class="plan-day-media">
          <button class="dish-card-open-hit" data-open-plan-recipe="${escapeHtml(r.id)}" type="button" aria-label="打开 ${escapeHtml(r.title)}">
            <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(r.title)}" loading="lazy" decoding="async" />
          </button>
        </div>
        <div class="plan-day-body">
          <button class="plan-day-title" data-open-plan-recipe="${escapeHtml(r.id)}" type="button">${escapeHtml(r.title)}</button>
          <div class="plan-day-meta">${escapeHtml(appliance)} · ${escapeHtml(r.dishCost)} · ${escapeHtml(r.estimatedCost)} · ≈${estimateNutrition(r, 1).kcal} kcal</div>
          <div class="plan-day-ings">核心料：${escapeHtml(coreText)}</div>
          <div class="plan-day-actions">
            <button class="btn btn-ghost btn-sm" data-swap-plan-day="${idx}" type="button">${svgIcon('refresh', { size: 13 })} 换一道</button>
            <button class="btn btn-primary btn-sm" data-open-plan-recipe="${escapeHtml(r.id)}" type="button">去做</button>
          </div>
        </div>
      </article>
    `;
    })
    .join('');
}

function addWeeklyPlanToShopping() {
  const recipes = getWeeklyPlanRecipes();
  const haveSet = new Set(store.ingredients || []);
  const ingMap = new Map();
  recipes.forEach((r, idx) => {
    (r.coreIngredients || []).forEach((ing) => {
      if (haveSet.has(ing)) return;
      if (!ingMap.has(ing)) ingMap.set(ing, []);
      ingMap.get(ing).push(WEEKDAY_LABELS[idx]);
    });
  });

  let added = 0;
  ingMap.forEach((days, name) => {
    const exists = store.shoppingList.some((it) => it.name === name && !it.checked);
    if (!exists) {
      store.shoppingList.unshift({
        id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        fromRecipe: `周菜单（${days.join('/')}）`,
        checked: false,
      });
      added += 1;
    }
  });
  saveStore(store);
  updateHeaderBadges();
  if (added > 0) {
    showToast(`已把本周 ${added} 样待买核心食材加入买菜清单！`);
  } else {
    showToast('本周核心食材都已在买菜清单或冰箱里啦！');
  }
}

function copyWeeklyPlanText() {
  const recipes = getWeeklyPlanRecipes();
  const totalPots = recipes.reduce((acc, r) => acc + (r.potsSaved || 2), 0);
  const text =
    `📅 【一锅治愈所 · 一周少洗锅菜单】（预计少洗 ${totalPots} 口锅）\n` +
    recipes
      .map(
        (r, i) =>
          `${WEEKDAY_LABELS[i]}：${r.title}（Lv.${r.level} · ${r.prepMinutes}分 · ${r.dishCost}）`
      )
      .join('\n');
  copyText(text, '已复制本周 7 天少洗锅菜单！');
}

/* ==========================================================================
   视图四：黄金万能酱汁实验室（10 款）与少洗锅黑科技
   ========================================================================== */
function renderSauceLab() {
  const heatTabs = ['全部', '不辣', '微辣', '过瘾辣'];
  const filterEl = document.getElementById('sauceHeatFilters');
  if (filterEl) {
    filterEl.innerHTML = heatTabs
      .map(
        (h) =>
          `<button class="filter-pill ${sauceHeatFilter === h ? 'is-active' : ''}" data-sauce-heat="${h}" type="button">${h === '全部' ? `全部酱汁 (${SAUCE_LAB_FORMULAS.length})` : h}</button>`
      )
      .join('');
  }

  const visibleSauces =
    sauceHeatFilter === '全部'
      ? SAUCE_LAB_FORMULAS
      : SAUCE_LAB_FORMULAS.filter((s) => s.heat === sauceHeatFilter);

  document.getElementById('sauceGrid').innerHTML = visibleSauces.map((s) => {
    const relatedRecipes = (s.relatedRecipeIds || [])
      .map((id) => RECIPES.find((r) => r.id === id))
      .filter(Boolean);

    return `
    <article class="sauce-card">
      <div class="sauce-card-head">
        <div>
          <h3 class="sauce-card-title">${escapeHtml(s.name)}</h3>
          <div class="wb-hint">${escapeHtml(s.tag)}</div>
        </div>
        <span class="ing-status-pill is-have">${escapeHtml(s.heat)}</span>
      </div>

      <div class="sauce-mood-line">${escapeHtml(s.mood)}</div>

      <ul class="sauce-ratio-list">
        ${s.items
          .map(
            (it) =>
              `<li><span>${escapeHtml(it.name)}</span><strong>${formatScaledNumber(it.amount, sauceMultiplier)} ${escapeHtml(it.unit)}</strong></li>`
          )
          .join('')}
      </ul>

      <div class="sauce-best-for">
        <strong>百搭食材：</strong>${escapeHtml(s.bestFor)}
      </div>

      <div class="sauce-tip">小贴士：${escapeHtml(s.tip)}</div>

      ${
        relatedRecipes.length > 0
          ? `
        <div class="sauce-related-row">
          ${relatedRecipes
            .map(
              (r) =>
                `<button class="sauce-recipe-chip" data-open-sauce-recipe="${escapeHtml(r.id)}" type="button">直达：${escapeHtml(r.title.slice(0, 11))}${r.title.length > 11 ? '…' : ''}</button>`
            )
            .join('')}
        </div>
      `
          : ''
      }

      <button class="btn btn-soft btn-sm" data-copy-sauce="${s.id}" type="button">
        ${svgIcon('copy', { size: 14 })} 复制 ${sauceMultiplier} 人份配比
      </button>
    </article>
  `;
  }).join('');

  const hacksEl = document.getElementById('lazyHacksGrid');
  if (hacksEl) {
    hacksEl.innerHTML = LAZY_KITCHEN_HACKS.map(
      (h) => `
      <article class="hack-card">
        <span class="hack-badge">${escapeHtml(h.badge)}</span>
        <h4 class="hack-title">${escapeHtml(h.title)}</h4>
        <p class="hack-desc">${escapeHtml(h.desc)}</p>
      </article>
    `
    ).join('');
  }

  const measureEl = document.getElementById('measureGuideGrid');
  if (measureEl) {
    measureEl.innerHTML = KITCHEN_MEASURE_GUIDE.map(
      (m) => `
      <article class="hack-card">
        <span class="hack-badge">${escapeHtml(m.badge)}</span>
        <h4 class="hack-title">${escapeHtml(m.title)}</h4>
        <p class="hack-desc">${escapeHtml(m.desc)}</p>
      </article>
    `
    ).join('');
  }
}

/* ==========================================================================
   视图四：治愈食记与少洗锅成就
   ========================================================================== */
function renderDiaryView() {
  const stats = computeKitchenStats(store);

  document.getElementById('exportKitchenBtn').innerHTML = `${svgIcon('download', { size: 14 })} 导出食记备份`;
  document.getElementById('importKitchenBtn').innerHTML = `${svgIcon('upload', { size: 14 })} 导入备份`;

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card is-mint">
      <div class="stat-label">累计少洗锅数</div>
      <div class="stat-value">${stats.totalPotsSaved} 口</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">累计治愈热饭</div>
      <div class="stat-value">${stats.totalCooked} 顿</div>
    </div>
    <div class="stat-card is-mint">
      <div class="stat-label">省下洗碗时间</div>
      <div class="stat-value">${stats.dishMinutesSaved} 分钟</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">估算省下外卖费</div>
      <div class="stat-value">¥${stats.takeoutMoneySaved}</div>
    </div>
  `;

  const calorieEl = document.getElementById('diaryCalorieCard');
  if (calorieEl) {
    const todayKcal = stats.todayKcal || 0;
    const goal = stats.dailyKcalGoal || 1800;
    const pct = Math.min(100, Math.round((todayKcal / goal) * 100));
    const isOver = todayKcal > goal;
    const diff = Math.abs(goal - todayKcal);
    const goalButtons = [1400, 1600, 1800, 2200]
      .map(
        (g) =>
          `<button class="kcal-goal-btn ${goal === g ? 'is-active' : ''}" data-kcal-goal="${g}" type="button">${g} kcal</button>`
      )
      .join('');
    calorieEl.innerHTML = `
      <div class="kcal-card-head">
        <strong style="font-size:0.9rem; display:inline-flex; align-items:center; gap:6px;">${svgIcon('flame', { size: 15 })} 今日热饭热量目标</strong>
        <div class="kcal-goal-pills">${goalButtons}</div>
      </div>
      <div class="kcal-metrics-row">
        <span><strong>${todayKcal}</strong> / ${goal} kcal</span>
        <span>今日蛋白 <strong>${stats.todayProtein || 0}g</strong></span>
        <span>今日已做 <strong>${stats.todayCookedCount || 0} 顿</strong></span>
        <span>${isOver ? `超出 ${diff} kcal` : `剩余预算 ${diff} kcal`}</span>
      </div>
      <div class="kcal-progress-track">
        <div class="kcal-progress-fill ${isOver ? 'is-over' : ''}" style="width:${pct}%"></div>
      </div>
    `;
  }

  const heatmapEl = document.getElementById('diaryHeatmapCard');
  if (heatmapEl) {
    const cells = (stats.last14DaysActivity || [])
      .map((day) => {
        const lv = day.count >= 2 ? 'lv-2' : day.count === 1 ? 'lv-1' : 'lv-0';
        return `
          <div class="heatmap-day ${day.isToday ? 'is-today' : ''}" title="${day.dateKey}：${day.count} 顿热饭${day.kcal ? ` · ≈${day.kcal} kcal` : ''}">
            <div class="heatmap-cell ${lv}">${day.count > 0 ? day.count : ''}</div>
            <span class="heatmap-date">${day.isToday ? '今天' : day.shortLabel}</span>
          </div>
        `;
      })
      .join('');
    heatmapEl.innerHTML = `
      <div class="block-head" style="margin-bottom:10px;">
        <strong style="font-size:0.9rem;">${svgIcon('calendar', { size: 15 })} 近 14 天烟火打卡热力条</strong>
        <div class="heatmap-streak-pills">
          <span class="streak-pill is-accent">当前连续 ${stats.currentStreak || 0} 天</span>
          <span class="streak-pill">历史最长 ${stats.longestStreak || 0} 天</span>
          <span class="streak-pill">已评分 ${stats.ratedCount || 0} 道</span>
        </div>
      </div>
      <div class="heatmap-grid">${cells}</div>
    `;
  }

  const breakdownEl = document.getElementById('levelBreakdownCard');
  if (breakdownEl) {
    if (stats.totalCooked > 0) {
      const colors = { 1: '#10b981', 2: '#0ea5e9', 3: '#f59e0b', 4: '#e84a36' };
      const segs = LAZY_LEVELS.map((l) => {
        const cnt = stats.levelCounts[l.level] || 0;
        const pct = Math.round((cnt / stats.totalCooked) * 100);
        return cnt > 0
          ? `<div class="breakdown-seg is-lv${l.level}" style="width:${pct}%" title="${l.code} ${l.shortTitle}：${cnt} 顿（${pct}%）"></div>`
          : '';
      }).join('');
      const legends = LAZY_LEVELS.map((l) => {
        const cnt = stats.levelCounts[l.level] || 0;
        return `<span class="breakdown-legend-item"><span class="breakdown-dot" style="background:${colors[l.level]}"></span>${l.code} ${escapeHtml(l.shortTitle)}：${cnt} 顿</span>`;
      }).join('');
      breakdownEl.style.display = 'block';
      breakdownEl.innerHTML = `
        <div class="block-head" style="margin-bottom:0;">
          <strong style="font-size:0.9rem;">我的懒人下厨偏好分布</strong>
          <span class="wb-hint">共体验 ${stats.distinctLevels} / 4 个洗锅等级</span>
        </div>
        <div class="breakdown-bar">${segs}</div>
        <div class="breakdown-legend">${legends}</div>
      `;
    } else {
      breakdownEl.style.display = 'none';
    }
  }

  document.getElementById('badgeGrid').innerHTML = KITCHEN_BADGES.map((b) => {
    const unlocked = b.check(stats);
    return `
      <div class="achievement-card ${unlocked ? 'is-unlocked' : ''}">
        <div class="achievement-icon">${b.icon}</div>
        <div class="achievement-name">${escapeHtml(b.name)}</div>
        <div class="achievement-desc">${unlocked ? '✓ 已解锁' : escapeHtml(b.desc)}</div>
      </div>
    `;
  }).join('');

  const notesBox = document.getElementById('diaryNotesBox');
  if (notesBox) {
    const noteEntries = Object.entries(store.recipeNotes || {}).filter(([, val]) => Boolean(val && val.trim()));
    if (noteEntries.length === 0) {
      notesBox.style.display = 'none';
      notesBox.innerHTML = '';
    } else {
      const allMap = new Map(getAllRecipes().map((r) => [r.id, r]));
      notesBox.style.display = 'block';
      notesBox.innerHTML = `
        <h3 class="block-title" style="margin-bottom:12px;">${svgIcon('note', { size: 15 })} 我的菜谱独家改良心得墙（${noteEntries.length} 条）</h3>
        <div class="diary-notes-grid">
          ${noteEntries
            .map(([rid, val]) => {
              const title = allMap.get(rid)?.title || rid;
              return `
                <button class="diary-note-item" data-open-noted-recipe="${escapeHtml(rid)}" type="button">
                  <div class="diary-note-item-title">${escapeHtml(title)}</div>
                  <div class="diary-note-item-text">${escapeHtml(val.trim())}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  const favEl = document.getElementById('favoritesList');
  if (store.favorites.length === 0) {
    favEl.innerHTML = `<div class="diary-empty">还没收藏食谱，在料理台或菜谱库点击「收藏」即可收入你的私房低洗锅菜单。</div>`;
  } else {
    favEl.innerHTML = store.favorites
      .map(
        (f) => `
      <div class="diary-item">
        <div class="diary-item-top">
          <div class="diary-item-info">
            <button class="diary-item-title-btn" data-open-fav="${escapeHtml(f.id)}" type="button">${escapeHtml(f.title)}</button>
            <div class="wb-hint">Lv.${f.level} · ${f.prepMinutes}分 · ${escapeHtml(f.dishCost)}</div>
          </div>
          <div class="diary-item-actions">
            <button class="btn btn-primary btn-sm" data-open-fav="${escapeHtml(f.id)}" type="button">去做</button>
            <button class="btn btn-ghost btn-sm" data-remove-fav="${escapeHtml(f.id)}" type="button">删</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  const histEl = document.getElementById('cookedHistoryList');
  if (store.diary.length === 0) {
    histEl.innerHTML = `<div class="diary-empty">做完一顿热饭后点击「今晚做过了」，自动记录少洗锅战绩，还可以写下你的独家调味心得。</div>`;
  } else {
    const visibleItems = diaryShowAll ? store.diary : store.diary.slice(0, 20);
    const itemsHtml = visibleItems
      .map((d) => {
        const isEditing = editingNoteLogId === d.logId;
        const canReopen = Boolean(
          getAllRecipes().some((r) => r.id === d.recipeId) ||
            store.favorites.some((f) => f.id === d.recipeId)
        );
        return `
        <div class="diary-item">
          <div class="diary-item-top">
            <div class="diary-item-info">
              ${
                canReopen
                  ? `<button class="diary-item-title-btn" data-reopen-diary="${escapeHtml(d.recipeId)}" type="button" title="再次打开这道菜谱">${escapeHtml(d.title)}</button>`
                  : `<div style="font-weight:800; font-size:0.9rem;">${escapeHtml(d.title)}</div>`
              }
              <div class="wb-hint">${escapeHtml(d.dateLabel)} · 少洗 ${d.potsSaved || 2} 口锅${d.savedYuan ? ` · 约省 ¥${d.savedYuan}` : ''}</div>
            </div>
            <div class="diary-item-actions">
              <button class="btn btn-ghost btn-sm" data-edit-note="${escapeHtml(d.logId)}" type="button">${svgIcon('note', { size: 13 })} ${d.note ? '改心得' : '记心得'}</button>
              <button class="btn btn-ghost btn-sm" data-delete-diary="${escapeHtml(d.logId)}" type="button">移除</button>
            </div>
          </div>
          ${
            d.note && !isEditing
              ? `<div class="diary-note-preview">${escapeHtml(d.note)}</div>`
              : ''
          }
          ${
            isEditing
              ? `
            <form class="diary-note-form" data-save-note-form="${escapeHtml(d.logId)}">
              <input class="text-input" name="note" type="text" maxlength="80" value="${escapeHtml(d.note || '')}" placeholder="记一句调味心得，如：少放半勺盐正好，加芝士超香" />
              <button class="btn btn-primary btn-sm" type="submit">保存</button>
              <button class="btn btn-ghost btn-sm" data-cancel-note="1" type="button">取消</button>
            </form>
          `
              : ''
          }
        </div>
      `;
      })
      .join('');

    const moreBtn =
      store.diary.length > 20
        ? `<div style="text-align:center; margin-top:8px;"><button id="toggleDiaryAllBtn" class="btn btn-outline btn-sm" type="button">${
            diaryShowAll ? '收起早期记录' : `展开全部 ${store.diary.length} 条食记`
          }</button></div>`
        : '';

    histEl.innerHTML = itemsHtml + moreBtn;
  }
}

/* ==========================================================================
   专注下厨模式（一步一卡 + 防漂移环形计时 + 食材速览 + 屏幕常亮 + 语音）
   ========================================================================== */
async function acquireWakeLock() {
  const badge = document.getElementById('cookWakeBadge');
  if (!('wakeLock' in navigator)) {
    badge.classList.remove('is-active');
    return;
  }
  try {
    cookState.wakeLock = await navigator.wakeLock.request('screen');
    badge.innerHTML = `${svgIcon('awake', { size: 12 })} 屏幕常亮中`;
    badge.classList.add('is-active');
    cookState.wakeLock.addEventListener('release', () => {
      badge.classList.remove('is-active');
    });
  } catch {
    badge.classList.remove('is-active');
  }
}

async function releaseWakeLock() {
  const badge = document.getElementById('cookWakeBadge');
  badge.classList.remove('is-active');
  if (cookState.wakeLock) {
    try {
      await cookState.wakeLock.release();
    } catch {
      // ignore
    }
    cookState.wakeLock = null;
  }
}

function renderCookIngredientsDrawer() {
  const drawer = document.getElementById('cookIngDrawer');
  const btn = document.getElementById('cookToggleIngBtn');
  drawer.classList.toggle('is-open', cookState.ingDrawerOpen);
  btn.setAttribute('aria-expanded', String(cookState.ingDrawerOpen));
  if (!cookState.ingDrawerOpen || !activeEntry?.recipe) return;

  const r = activeEntry.recipe;
  const scaled = (r.ingredientDetails || []).map((l) => scaleIngredientLine(l, activeServings));
  const scaledSauce = r.sauceFormula ? scaleIngredientLine(r.sauceFormula, activeServings) : '';

  drawer.innerHTML = `
    <div class="block-head" style="margin-bottom:10px;">
      <strong style="font-size:0.9rem;">本菜食材速览（${activeServings} 人食）</strong>
      <span class="wb-hint">${escapeHtml(r.dishCost)}</span>
    </div>
    <ul class="ing-detail-grid" style="margin-bottom:${scaledSauce ? '10px' : '0'};">
      ${scaled.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
    </ul>
    ${
      scaledSauce
        ? `<div class="sauce-callout" style="margin-bottom:0;"><strong>灵魂酱汁：</strong>${escapeHtml(scaledSauce)}</div>`
        : ''
    }
  `;
}

function updateVoiceBtnState() {
  const btn = document.getElementById('cookVoiceBtn');
  const active = isSpeechActive();
  btn.innerHTML = `${svgIcon('volume', { size: 15 })} <span>${active ? '停止播报' : '语音读这一步'}</span>`;
  btn.className = active ? 'btn btn-primary btn-sm' : 'btn btn-soft btn-sm';
}

function openFocusCookMode(startStepIndex = null) {
  if (!activeEntry?.recipe) return;
  const r = activeEntry.recipe;
  const steps = r.steps || [];
  const initialIdx =
    typeof startStepIndex === 'number' ? startStepIndex : findResumeStepIndex(steps.length);

  cookState.stepIndex = Math.max(0, Math.min(initialIdx, steps.length - 1));
  cookState.ingDrawerOpen = false;
  document.getElementById('cookOverlayTitle').textContent = r.title;
  document.getElementById('cookOverlayMeta').textContent = `Lv.${r.level} · ${r.dishCost} · ${activeServings} 人食`;
  renderCookIngredientsDrawer();
  renderFocusCookStep();

  const overlay = document.getElementById('cookOverlay');
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  acquireWakeLock();
}

function closeFocusCookMode() {
  stopTimer();
  stopSpeech();
  updateVoiceBtnState();
  releaseWakeLock();
  const overlay = document.getElementById('cookOverlay');
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  // 退出专注模式时立即把已勾选进度同步回主推食谱页
  renderActiveRecipe();
}

function renderFocusCookStep() {
  const r = activeEntry.recipe;
  const steps = r.steps || [];
  const step = steps[cookState.stepIndex];
  if (!step) return;

  stopSpeech();
  updateVoiceBtnState();

  document.getElementById('cookStepKicker').textContent = `第 ${cookState.stepIndex + 1} / ${steps.length} 步`;
  const topFill = document.getElementById('cookTopProgressFill');
  if (topFill && steps.length > 0) {
    topFill.style.width = `${Math.round(((cookState.stepIndex + 1) / steps.length) * 100)}%`;
  }
  document.getElementById('cookProgressDots').innerHTML = steps
    .map((_, idx) => {
      const cls =
        idx === cookState.stepIndex
          ? 'is-current'
          : checkedSteps.has(idx)
            ? 'is-done'
            : '';
      return `<button class="cook-dot ${cls}" data-jump-step="${idx}" type="button" aria-label="跳到第 ${idx + 1} 步" aria-selected="${idx === cookState.stepIndex}"></button>`;
    })
    .join('');

  document.getElementById('cookStepText').textContent = step.text;

  const tipEl = document.getElementById('cookStepTip');
  if (step.tip) {
    tipEl.style.display = 'block';
    tipEl.textContent = `厨师贴士：${step.tip}`;
  } else {
    tipEl.style.display = 'none';
  }

  document.getElementById('cookPrevStepBtn').disabled = cookState.stepIndex === 0;
  const nextBtn = document.getElementById('cookNextStepBtn');
  if (cookState.stepIndex >= steps.length - 1) {
    nextBtn.textContent = `做完开吃！记录少洗 ${r.potsSaved || 2} 锅`;
    nextBtn.className = 'btn btn-mint';
  } else {
    nextBtn.textContent = '下一步 →';
    nextBtn.className = 'btn btn-primary';
  }

  // 自动同步当前步骤建议时长
  stopTimer();
  const mins = step.minutes > 0 ? step.minutes : 5;
  setTimerSeconds(mins * 60, step.minutes > 0 ? `本步建议 ${mins} 分钟` : '自由倒计时');
}

function setTimerSeconds(seconds, label = '步骤倒计时') {
  stopTimer();
  cookState.totalSeconds = Math.max(30, seconds);
  cookState.remainingSeconds = cookState.totalSeconds;
  cookState.finished = false;
  document.getElementById('cookTimerLabel').textContent = label;
  updateTimerDisplay();
}

function nudgeTimerSeconds(deltaSec) {
  const nextRem = Math.max(30, cookState.remainingSeconds + deltaSec);
  cookState.remainingSeconds = nextRem;
  cookState.totalSeconds = Math.max(cookState.totalSeconds, nextRem);
  cookState.finished = false;
  if (cookState.running) {
    cookState.endTimestamp = Date.now() + nextRem * 1000;
  }
  document.getElementById('cookTimerLabel').textContent = '已微调时长';
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const m = Math.floor(cookState.remainingSeconds / 60);
  const s = cookState.remainingSeconds % 60;
  document.getElementById('cookTimerDigits').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const ratio = cookState.totalSeconds > 0 ? cookState.remainingSeconds / cookState.totalSeconds : 1;
  const offset = RING_CIRCUMFERENCE * (1 - ratio);
  document.getElementById('timerRingFg').setAttribute('stroke-dashoffset', offset.toFixed(1));
  document.getElementById('timerRingWrap').classList.toggle('is-finished', cookState.finished);

  const btn = document.getElementById('cookTimerToggleBtn');
  btn.innerHTML = cookState.running
    ? `${svgIcon('pause', { size: 13 })} 暂停`
    : `${svgIcon('play', { size: 13 })} ${cookState.finished ? '再来一次' : '开始计时'}`;
}

function toggleTimer() {
  if (cookState.running) {
    stopTimer();
    return;
  }
  if (cookState.remainingSeconds <= 0) {
    cookState.remainingSeconds = cookState.totalSeconds;
  }
  cookState.finished = false;
  cookState.running = true;
  cookState.endTimestamp = Date.now() + cookState.remainingSeconds * 1000;
  updateTimerDisplay();

  cookState.intervalId = setInterval(() => {
    const rem = Math.max(0, Math.ceil((cookState.endTimestamp - Date.now()) / 1000));
    cookState.remainingSeconds = rem;
    if (rem <= 0) {
      cookState.finished = true;
      stopTimer();
      playKitchenChime('timer');
      showToast('叮咚！倒计时结束，可以掀锅啦！', { celebrate: true });
    } else {
      updateTimerDisplay();
    }
  }, 250);
}

function stopTimer() {
  cookState.running = false;
  if (cookState.intervalId) {
    clearInterval(cookState.intervalId);
    cookState.intervalId = null;
  }
  updateTimerDisplay();
}

/* ==========================================================================
   收藏、打卡与高清 PNG 菜谱卡导出
   ========================================================================== */
function toggleFavorite(recipe) {
  const prevBadges = getUnlockedBadgeIds(computeKitchenStats(store), KITCHEN_BADGES);
  const idx = store.favorites.findIndex((f) => f.id === recipe.id);
  if (idx >= 0) {
    store.favorites.splice(idx, 1);
    showToast('已从私房收藏移除');
  } else {
    store.favorites.unshift(recipe);
    showToast('已收藏到私房低洗锅菜单 ♥');
  }
  saveStore(store);
  updateHeaderBadges();
  if (activeView === 'studio') renderActiveRecipe();
  if (activeView === 'catalog') renderCatalog();
  if (activeView === 'diary') renderDiaryView();
  checkNewBadges(prevBadges);
}

function recordCookedMeal(recipe) {
  const prevBadges = getUnlockedBadgeIds(computeKitchenStats(store), KITCHEN_BADGES);
  const now = new Date();
  const dateKey = toLocalDateKey(now);
  const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const pots = recipe.potsSaved || 2;
  const savedYuan = estimateTakeoutSavings(recipe.estimatedCost);
  const nut = estimateNutrition(recipe, activeServings || 1);
  const expiringSet = new Set(store.expiringIngredients || []);
  const recipeIngs = [
    ...(recipe.coreIngredients || []),
    ...(recipe.optionalIngredients || []),
  ];
  const rescuedExpiring = expiringSet.size > 0 && recipeIngs.some((ing) => expiringSet.has(ing));

  store.diary.unshift({
    logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    recipeId: recipe.id,
    title: recipe.title,
    level: recipe.level,
    prepMinutes: recipe.prepMinutes || 10,
    kcal: nut.kcal,
    protein: nut.protein,
    potsSaved: pots,
    savedYuan,
    isFormula: Boolean(recipe.isFormula),
    rescuedExpiring,
    dateLabel,
    dateKey,
    timestamp: now.toISOString(),
    note: '',
  });
  if (!Array.isArray(store.cookedDates)) store.cookedDates = [];
  if (dateKey && !store.cookedDates.includes(dateKey)) store.cookedDates.push(dateKey);
  saveStore(store);
  cookedRecentlyId = recipe.id;
  updateHeaderBadges();
  playKitchenChime('timer');
  showToast(
    `打卡成功！本顿少洗 ${pots} 口锅、约省 ¥${savedYuan}${rescuedExpiring ? '，还成功消化了快过期食材！' : '，好好享用热饭吧！'}`
  );
  checkNewBadges(prevBadges);
  if (activeView === 'studio') renderActiveRecipe();
  if (activeView === 'diary') renderDiaryView();
}

async function openRecipeCardModal() {
  if (!activeEntry?.recipe) return;
  posterTheme = store.theme || 'light';
  document.querySelectorAll('#posterThemeSwitch .serving-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.posterTheme === posterTheme);
  });

  const modal = document.getElementById('cardModal');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');

  // 检验剪贴板图片复制能力
  const copyImgBtn = document.getElementById('copyCardImgBtn');
  const canCopyImg = typeof ClipboardItem !== 'undefined' && Boolean(navigator.clipboard?.write);
  copyImgBtn.style.display = canCopyImg ? 'inline-flex' : 'none';

  await refreshPosterPreview();
}

function closeRecipeCardModal() {
  const modal = document.getElementById('cardModal');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

async function refreshPosterPreview() {
  const r = activeEntry.recipe;
  const imgEl = document.getElementById('cardPreviewImg');
  imgEl.style.opacity = '0.45';

  const scaledRecipe = {
    ...r,
    ingredientDetails: (r.ingredientDetails || []).map((l) => scaleIngredientLine(l, activeServings)),
    sauceFormula: r.sauceFormula ? scaleIngredientLine(r.sauceFormula, activeServings) : '',
  };

  const nutrition = estimateNutrition(r, activeServings);
  const rating = (store.recipeRatings && store.recipeRatings[r.id]) || 0;
  const { dataUrl, blob } = await renderRecipeCardAsset(scaledRecipe, {
    theme: posterTheme,
    servings: activeServings,
    nutrition,
    rating,
  });
  lastPosterBlob = blob;
  imgEl.src = dataUrl;
  imgEl.style.opacity = '1';

  const dl = document.getElementById('downloadCardLink');
  dl.href = dataUrl;
  dl.download = `一锅治愈所-${r.title.slice(0, 12)}.png`;
}

/* ==========================================================================
   买菜清单（Shopping List）与「换一道」快捷切换
   ========================================================================== */
function addRecipeToShoppingList(entry) {
  if (!entry?.recipe) return;
  const r = entry.recipe;
  const targets =
    entry.missingCore && entry.missingCore.length > 0
      ? entry.missingCore
      : r.coreIngredients && r.coreIngredients.length > 0
        ? r.coreIngredients
        : [];

  if (targets.length === 0) {
    showToast('这道菜的核心食材已经全齐啦！');
    return;
  }

  let added = 0;
  targets.forEach((name) => {
    const exists = store.shoppingList.some((it) => it.name === name && !it.checked);
    if (!exists) {
      store.shoppingList.unshift({
        id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        fromRecipe: r.title,
        checked: false,
      });
      added += 1;
    }
  });

  saveStore(store);
  updateHeaderBadges();
  if (added > 0) {
    showToast(`已将 ${added} 样食材加入买菜清单：${targets.slice(0, 3).join('、')}`);
  } else {
    showToast('这些食材已经在你的买菜清单里啦！');
  }
}

const SHOP_AISLE_ORDER = ['肉蛋海鲜', '蔬菜菌菇', '主食碳水', '蛋奶豆', '灵魂调料', '其他采购'];

function renderShoppingModal() {
  const wrap = document.getElementById('shoppingListContainer');
  if (!wrap) return;
  const items = store.shoppingList || [];
  const toggleAllBtn = document.getElementById('toggleAllShopBtn');
  const allChecked = items.length > 0 && items.every((it) => it.checked);
  if (toggleAllBtn) {
    toggleAllBtn.textContent = allChecked ? '取消全选' : '一键全选';
    toggleAllBtn.style.display = items.length > 0 ? 'inline-flex' : 'none';
  }
  if (items.length === 0) {
    wrap.innerHTML = `<div class="diary-empty">买菜清单还是空的～ 在任意菜谱点击「加入买菜清单」，或在上方手动添加。</div>`;
    return;
  }

  const groups = new Map();
  SHOP_AISLE_ORDER.forEach((cat) => groups.set(cat, []));
  items.forEach((it) => {
    const cat = getIngredientCategoryLabel(it.name);
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(it);
  });

  wrap.innerHTML = [...groups.entries()]
    .filter(([, list]) => list.length > 0)
    .map(([cat, list]) => {
      const uncheckedCnt = list.filter((x) => !x.checked).length;
      const rowsHtml = list
        .map(
          (it) => `
          <div class="shop-row ${it.checked ? 'is-checked' : ''}">
            <button
              class="step-check-btn"
              data-toggle-shop="${escapeHtml(it.id)}"
              type="button"
              aria-label="标记 ${escapeHtml(it.name)} ${it.checked ? '未买' : '已买'}"
              aria-pressed="${it.checked}"
              style="${it.checked ? 'background:var(--mint-btn-bg);border-color:var(--mint-btn-bg);color:#fff;' : ''}"
            >✓</button>
            <div class="shop-row-info">
              <div class="shop-row-name">${escapeHtml(it.name)}</div>
              ${it.fromRecipe ? `<div class="shop-row-from">来自：${escapeHtml(it.fromRecipe)}</div>` : ''}
            </div>
            <button class="btn btn-ghost btn-sm" data-remove-shop="${escapeHtml(it.id)}" type="button" aria-label="删除 ${escapeHtml(it.name)}">✕</button>
          </div>
        `
        )
        .join('');
      return `
        <div class="shop-aisle-group">
          <div class="shop-aisle-head">
            <span class="shop-aisle-title">${escapeHtml(cat)}</span>
            <span class="shop-aisle-count">${uncheckedCnt > 0 ? `待买 ${uncheckedCnt}` : '已购齐'} / ${list.length}</span>
          </div>
          ${rowsHtml}
        </div>
      `;
    })
    .join('');
}

function openShoppingModal() {
  renderShoppingModal();
  const modal = document.getElementById('shoppingModal');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeShoppingModal() {
  const modal = document.getElementById('shoppingModal');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function cycleNextMatchRecipe() {
  const pool = currentMatchBundle?.candidatePool || [];
  if (pool.length <= 1) {
    showToast('当前筛选下没有更多备选菜谱啦，试试放宽条件');
    return;
  }
  const curId = activeEntry?.recipe?.id;
  const curIdx = pool.findIndex((e) => e.recipe.id === curId);
  const nextEntry = pool[(curIdx + 1) % pool.length];
  if (nextEntry) {
    activeEntry = nextEntry;
    checkedSteps.clear();
    activeSwapIng = null;
    cookedRecentlyId = null;
    renderActiveRecipe();
    renderAlternatives();
    if (!nextEntry.recipe.isFormula) syncUrlHash(`recipe=${nextEntry.recipe.id}`);
    showToast(`换一道试试：${nextEntry.recipe.title}`);
  }
}

/* ==========================================================================
   v5.5：私房菜谱录入、已买食材入冰箱闭环与分享链接
   ========================================================================== */
function renderCoverPicker(selectedPath = COVER_OPTIONS[0].path) {
  const wrap = document.getElementById('customCoverPicker');
  if (!wrap) return;
  wrap.innerHTML = COVER_OPTIONS.map(
    (opt) => `
      <button
        class="cover-pick-btn ${opt.path === selectedPath ? 'is-selected' : ''}"
        data-pick-cover="${escapeHtml(opt.path)}"
        type="button"
        role="radio"
        aria-checked="${opt.path === selectedPath}"
        title="${escapeHtml(opt.label)}"
      >
        <img src="${escapeHtml(opt.path)}" alt="${escapeHtml(opt.label)}" />
      </button>
    `
  ).join('');
}

function openCustomRecipeModal(editRecipe = null) {
  const form = document.getElementById('customRecipeForm');
  const titleEl = document.getElementById('customRecipeModalTitle');
  const isEdit = Boolean(editRecipe && editRecipe.id);
  if (titleEl) {
    titleEl.textContent = isEdit ? '✏️ 编辑我的私房低洗锅菜谱' : '✨ 记一道我的私房低洗锅菜谱';
  }
  let coverPath = COVER_OPTIONS[0].path;
  if (form) {
    form.reset();
    if (isEdit) {
      form.elements.editId.value = editRecipe.id;
      form.elements.title.value = editRecipe.title || '';
      form.elements.subtitle.value = editRecipe.subtitle || '';
      form.elements.level.value = String(editRecipe.level || 2);
      form.elements.prepMinutes.value = String(editRecipe.prepMinutes || 10);
      form.elements.dishCost.value = editRecipe.dishCost || '只洗1口锅';
      form.elements.coreIngredients.value = (editRecipe.coreIngredients || []).join(', ');
      form.elements.sauceFormula.value = editRecipe.sauceFormula || '';
      form.elements.stepsText.value = (editRecipe.steps || []).map((s, idx) => `${idx + 1}. ${s.text}`).join('\n');
      coverPath = editRecipe.cover || COVER_OPTIONS[0].path;
    } else {
      form.elements.editId.value = '';
    }
    form.elements.cover.value = coverPath;
  }
  renderCoverPicker(coverPath);
  const modal = document.getElementById('customRecipeModal');
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  form?.elements.title?.focus();
}

function closeCustomRecipeModal() {
  const modal = document.getElementById('customRecipeModal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function deleteCustomRecipe(id) {
  const target = (store.customRecipes || []).find((r) => r.id === id);
  if (!target) return;
  store.customRecipes = (store.customRecipes || []).filter((r) => r.id !== id);
  store.favorites = (store.favorites || []).filter((f) => f.id !== id);
  saveStore(store);
  updateHeaderBadges();
  if (activeView === 'catalog') renderCatalog();
  if (activeView === 'diary') renderDiaryView();
  showToast(`已删除私房菜「${target.title}」`);
}

function moveCheckedShoppingToFridge() {
  const checked = (store.shoppingList || []).filter((it) => it.checked);
  if (checked.length === 0) {
    showToast('请先勾选你已经买回来的食材～');
    return;
  }
  let added = 0;
  checked.forEach((it) => {
    const res = resolveIngredientInput(it.name);
    if (!res.canonical) return;
    if (!store.ingredients.includes(res.canonical)) {
      store.ingredients.push(res.canonical);
      added += 1;
    }
    if (!res.isCatalog && !store.customIngredients.includes(res.canonical)) {
      store.customIngredients.push(res.canonical);
    }
  });
  store.shoppingList = (store.shoppingList || []).filter((it) => !it.checked);
  saveStore(store);
  updateHeaderBadges();
  renderShoppingModal();
  renderWorkbench();
  runMatching();
  showToast(
    added > 0
      ? `已将 ${added} 样已买食材放入冰箱，并刷新今晚推荐！`
      : '已清掉已勾选食材，它们已经在你的冰箱里啦！'
  );
}

function shareActiveRecipe() {
  if (!activeEntry?.recipe) return;
  const r = activeEntry.recipe;
  if (r.isFormula || r.isCustom) {
    const shareText = `🍲 【一锅治愈所】${r.title}（Lv.${r.level} · ${r.prepMinutes}分 · ${r.dishCost}）\n${r.subtitle || ''}\n${window.location.origin}${window.location.pathname}`;
    copyText(shareText, '已复制这道私房/公式食谱的分享文案！');
    return;
  }
  const url = `${window.location.origin}${window.location.pathname}#recipe=${encodeURIComponent(r.id)}`;
  copyText(url, `已复制「${r.title}」直达分享链接！`);
}

/* ==========================================================================
   URL Hash 深度链接解析
   ========================================================================== */
function applyInitialHash() {
  const rawHash = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
  if (!rawHash) return false;
  if (rawHash.startsWith('recipe=')) {
    const id = rawHash.slice('recipe='.length);
    const found = getAllRecipes().find((r) => r.id === id);
    if (found) {
      selectRecipeIntoStudio(found, { switchToStudio: true, updateHash: false });
      return true;
    }
  }
  if (['studio', 'catalog', 'plan', 'sauces', 'diary'].includes(rawHash)) {
    switchView(rawHash, { updateHash: false });
    return rawHash !== 'studio';
  }
  return false;
}

/* ==========================================================================
   事件绑定与初始化
   ========================================================================== */
function bindEvents() {
  // 导航与品牌回首页
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('studio'));

  // 主题切换
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    applyTheme(store.theme === 'dark' ? 'light' : 'dark');
    showToast(store.theme === 'dark' ? '已切换至深夜食堂暗色模式' : '已切换至瓷白小馆亮色模式');
  });

  // 顶部买菜清单入口
  document.getElementById('shoppingListBtn').addEventListener('click', openShoppingModal);

  // 饮食忌口与厨具偏好
  document.getElementById('dietaryFilters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dietary-filter]');
    if (!btn) return;
    const fid = btn.dataset.dietaryFilter;
    const cur = store.filters || [];
    if (cur.includes(fid)) {
      store.filters = cur.filter((x) => x !== fid);
    } else {
      store.filters = [...cur, fid];
    }
    saveStore(store);
    renderWorkbench();
    runMatching();
  });

  // 常见冰箱一键填入
  document.getElementById('fridgePresetsRow')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fridge-preset]');
    if (!btn) return;
    const preset = FRIDGE_PRESETS.find((p) => p.id === btn.dataset.fridgePreset);
    if (!preset) return;
    activeRescueId = null;
    store.ingredients = [...preset.items];
    store.customIngredients = [];
    store.expiringIngredients = [];
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
    showToast(`已一键填入「${preset.label}」：${preset.items.join('、')}`);
  });

  // 声音氛围浮层与控制
  document.getElementById('ambientSoundBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = document.getElementById('ambientPopover').classList.contains('is-open');
    setAmbientPopoverOpen(!isOpen);
  });
  document.getElementById('ambientMasterToggle').addEventListener('click', () => {
    const status = getAmbientStatus();
    if (status.playing) {
      stopKitchenAmbient();
      showToast('已暂停下厨白噪音');
    } else {
      startKitchenAmbient(store.ambientMode, store.ambientVolume);
      const modeObj = AMBIENT_MODES.find((m) => m.id === store.ambientMode);
      showToast(`已开启「${modeObj ? modeObj.label : '治愈白噪音'}」`);
    }
    renderAmbientPopover();
  });
  document.getElementById('ambientModeList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ambient-mode]');
    if (!btn) return;
    const mode = btn.dataset.ambientMode;
    store.ambientMode = mode;
    saveStore(store);
    startKitchenAmbient(mode, store.ambientVolume);
    const modeObj = AMBIENT_MODES.find((m) => m.id === mode);
    showToast(`已切换至「${modeObj?.label || mode}」`);
    renderAmbientPopover();
  });
  document.getElementById('ambientVolSlider').addEventListener('input', (e) => {
    const vol = Number(e.target.value) / 100;
    store.ambientVolume = vol;
    saveStore(store);
    setAmbientVolume(vol);
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ambient-wrap')) {
      setAmbientPopoverOpen(false);
    }
  });

  // 1秒救命模式点击
  document.getElementById('rescueGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-rescue-id]');
    if (!card) return;
    const preset = QUICK_RESCUE_PRESETS.find((p) => p.id === card.dataset.rescueId);
    if (!preset) return;
    activeRescueId = preset.id;
    store.level = preset.level;
    store.moods = [...preset.moods];
    store.ingredients = [...preset.ingredients];
    store.customIngredients = [];
    store.expiringIngredients = [];
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching({ syncHash: true });
    scrollToRecipeOnCompact();
    showToast(`已触发「${preset.title}」救命食谱！`);
  });

  // 左侧工作台交互
  document.getElementById('levelGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-level]');
    if (!card) return;
    activeRescueId = null;
    store.level = Number(card.dataset.level);
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
  });

  document.getElementById('moodPills').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-mood]');
    if (!pill) return;
    activeRescueId = null;
    const m = pill.dataset.mood;
    if (store.moods.includes(m)) {
      store.moods = store.moods.filter((x) => x !== m);
    } else {
      store.moods = [...store.moods.slice(-1), m];
    }
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
  });

  document.getElementById('ingCatTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-ing-cat]');
    if (!tab) return;
    activeIngCat = tab.dataset.ingCat;
    renderWorkbench();
  });

  document.getElementById('ingPool').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-toggle-ing]');
    if (!chip) return;
    activeRescueId = null;
    const item = chip.dataset.toggleIng;
    if (store.ingredients.includes(item)) {
      store.ingredients = store.ingredients.filter((i) => i !== item);
      store.expiringIngredients = (store.expiringIngredients || []).filter((i) => i !== item);
    } else {
      store.ingredients.push(item);
    }
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
  });

  document.getElementById('selectedTray').addEventListener('click', (e) => {
    const expBtn = e.target.closest('[data-toggle-expiring]');
    if (expBtn) {
      const item = expBtn.dataset.toggleExpiring;
      const cur = store.expiringIngredients || [];
      if (cur.includes(item)) {
        store.expiringIngredients = cur.filter((i) => i !== item);
        showToast(`已取消「${item}」的优先消化标记`);
      } else {
        store.expiringIngredients = [...cur, item];
        showToast(`已标记「${item}」快过期，智能推荐将优先消化它！`);
      }
      saveStore(store);
      renderWorkbench();
      runMatching();
      return;
    }
    const chip = e.target.closest('[data-remove-ing]');
    if (!chip) return;
    activeRescueId = null;
    const item = chip.dataset.removeIng;
    store.ingredients = store.ingredients.filter((i) => i !== item);
    store.customIngredients = store.customIngredients.filter((i) => i !== item);
    store.expiringIngredients = (store.expiringIngredients || []).filter((i) => i !== item);
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
  });

  document.getElementById('clearIngBtn').addEventListener('click', () => {
    store.ingredients = [];
    store.customIngredients = [];
    store.expiringIngredients = [];
    activeRescueId = null;
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
  });

  document.getElementById('customIngForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('customIngInput');
    const rawItems = input.value
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!rawItems.length) return;

    activeRescueId = null;
    const mappedNotes = [];
    const addedLabels = [];

    rawItems.forEach((raw) => {
      const res = resolveIngredientInput(raw);
      if (!res.canonical) return;
      if (!store.ingredients.includes(res.canonical)) {
        store.ingredients.push(res.canonical);
      }
      if (!res.isCatalog && !store.customIngredients.includes(res.canonical)) {
        store.customIngredients.push(res.canonical);
      }
      if (res.mapped && res.original !== res.canonical) {
        mappedNotes.push(`「${res.original}」→「${res.canonical}」`);
      } else {
        addedLabels.push(res.canonical);
      }
    });

    input.value = '';
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();

    if (mappedNotes.length > 0) {
      showToast(`已智能识别 ${mappedNotes.join('、')}`);
    } else if (addedLabels.length > 0) {
      showToast(`已加入冰箱残菜：${addedLabels.join('、')}`);
    }
  });

  document.getElementById('matchNowBtn').addEventListener('click', () => {
    runMatching({ syncHash: true });
    document.getElementById('recipeStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('forceFormulaBtn').addEventListener('click', () => {
    runMatching({ forceFormula: true });
    scrollToRecipeOnCompact();
    showToast('已为你即时合成专属「边角料万能公式」！');
  });

  document.getElementById('randomRescueBtn').addEventListener('click', () => {
    if (isRandomRolling) return;
    const curId = activeEntry?.recipe?.id;
    const within = getAllRecipes().filter(
      (r) => r.level <= store.level && recipeMatchesFilters(r, store.filters)
    );
    const nonRepeat = within.filter((r) => r.id !== curId);
    const pool = nonRepeat.length > 0 ? nonRepeat : within;
    if (pool.length === 0) {
      runMatching({ forceFormula: true });
      showToast('当前忌口与洗锅底线下暂无现成菜，已随机生成万能公式！');
      return;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const stageEl = document.getElementById('recipeStage');
    if (pool.length < 3 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      selectRecipeIntoStudio(picked, { switchToStudio: false, updateHash: true });
      scrollToRecipeOnCompact();
      playKitchenChime('timer');
      showToast(`随机盲选救命：今晚就吃「${picked.title}」！`);
      return;
    }
    isRandomRolling = true;
    stageEl?.classList.add('is-rolling');
    let ticks = 0;
    const rollTimer = setInterval(() => {
      ticks += 1;
      const preview = pool[Math.floor(Math.random() * pool.length)];
      const titleEl = stageEl?.querySelector('.stage-title');
      if (titleEl && preview) titleEl.textContent = `🎲 ${preview.title}`;
      if (ticks >= 4) {
        clearInterval(rollTimer);
        isRandomRolling = false;
        stageEl?.classList.remove('is-rolling');
        selectRecipeIntoStudio(picked, { switchToStudio: false, updateHash: true });
        scrollToRecipeOnCompact();
        playKitchenChime('timer');
        showToast(`随机盲选救命：今晚就吃「${picked.title}」！`);
      }
    }, 95);
  });

  // 高一档推荐点击
  document.getElementById('acceptHigherLevelBtn').addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.higherRecipeId;
    const r = RECIPES.find((x) => x.id === id);
    if (r) {
      selectRecipeIntoStudio(r, { switchToStudio: false, updateHash: true });
      showToast(`已切换至「${r.title}」（Lv.${r.level}）`);
    }
  });

  // 主推食谱卡片内事件委托
  document.getElementById('recipeStage').addEventListener('click', (e) => {
    if (e.target.closest('#cycleRecipeBtn')) {
      cycleNextMatchRecipe();
      return;
    }
    if (e.target.closest('#stageFavBtn')) {
      toggleFavorite(activeEntry.recipe);
      return;
    }
    if (e.target.closest('#stageShareBtn')) {
      shareActiveRecipe();
      return;
    }
    if (e.target.closest('#stageExportBtn')) {
      openRecipeCardModal();
      return;
    }
    if (e.target.closest('#stageEditCustomBtn')) {
      if (activeEntry?.recipe?.isCustom) openCustomRecipeModal(activeEntry.recipe);
      return;
    }
    const rateBtn = e.target.closest('[data-rate-recipe]');
    if (rateBtn) {
      const rid = rateBtn.dataset.rateRecipe;
      const val = Number(rateBtn.dataset.rateValue);
      if (rid && val >= 1 && val <= 5) {
        const prevBadges = getUnlockedBadgeIds(computeKitchenStats(store), KITCHEN_BADGES);
        if (!store.recipeRatings) store.recipeRatings = {};
        store.recipeRatings[rid] = val;
        saveStore(store);
        renderActiveRecipe();
        if (activeView === 'catalog') renderCatalog();
        if (activeView === 'diary') renderDiaryView();
        showToast(`已给这道菜打 ${val} 星 ★`);
        checkNewBadges(prevBadges);
      }
      return;
    }
    if (e.target.closest('#enterFocusCookBtn')) {
      openFocusCookMode(null);
      return;
    }
    if (e.target.closest('#markCookedBtn')) {
      recordCookedMeal(activeEntry.recipe);
      return;
    }
    if (e.target.closest('#addToShopBtn')) {
      addRecipeToShoppingList(activeEntry);
      return;
    }
    if (e.target.closest('#copyMissingBtn')) {
      const miss = activeEntry.missingCore || [];
      const text = `🛒 【${activeEntry.recipe.title}】缺料采购清单（${activeServings}人食）：\n` +
        miss
          .map((ing) => {
            const swaps = INGREDIENT_SWAPS[ing];
            return `• ${ing}${swaps ? `（也可用 ${swaps.slice(0, 2).join('/')} 替代）` : ''}`;
          })
          .join('\n');
      copyText(text, '已复制缺料清单与平替建议！');
      return;
    }
    const srvBtn = e.target.closest('[data-servings]');
    if (srvBtn) {
      activeServings = Number(srvBtn.dataset.servings) || 1;
      store.servings = activeServings;
      saveStore(store);
      renderActiveRecipe();
      return;
    }
    const swapBtn = e.target.closest('[data-swap-ing]');
    if (swapBtn) {
      const ing = swapBtn.dataset.swapIng;
      activeSwapIng = activeSwapIng === ing ? null : ing;
      renderActiveRecipe();
      return;
    }
    const stepBtn = e.target.closest('[data-toggle-step]');
    if (stepBtn) {
      const idx = Number(stepBtn.dataset.toggleStep);
      if (checkedSteps.has(idx)) checkedSteps.delete(idx);
      else checkedSteps.add(idx);
      renderActiveRecipe();
      return;
    }
    const pairingBtn = e.target.closest('[data-open-pairing]');
    if (pairingBtn) {
      const found = getAllRecipes().find((x) => x.id === pairingBtn.dataset.openPairing);
      if (found) {
        selectRecipeIntoStudio(found, { switchToStudio: false, updateHash: true });
        document.getElementById('recipeStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`已切换至同桌搭档「${found.title}」`);
      }
      return;
    }
    const timerTrigger = e.target.closest('[data-step-timer-idx]');
    if (timerTrigger) {
      openFocusCookMode(Number(timerTrigger.dataset.stepTimerIdx) || 0);
      toggleTimer();
    }
  });

  document.getElementById('recipeStage').addEventListener('submit', (e) => {
    const noteForm = e.target.closest('#recipeNoteForm');
    if (!noteForm) return;
    e.preventDefault();
    const rid = noteForm.dataset.noteRecipe;
    if (!rid) return;
    const prevBadges = getUnlockedBadgeIds(computeKitchenStats(store), KITCHEN_BADGES);
    const val = (noteForm.elements.recipeNote?.value || '').trim().slice(0, 140);
    if (!store.recipeNotes) store.recipeNotes = {};
    if (val) {
      store.recipeNotes[rid] = val;
    } else {
      delete store.recipeNotes[rid];
    }
    saveStore(store);
    renderActiveRecipe();
    if (activeView === 'diary') renderDiaryView();
    showToast(val ? '已保存这道菜的独家改良小记！' : '已清空这道菜的小记');
    checkNewBadges(prevBadges);
  });

  // 备选卡片点击（切换后同步刷新备选网格，绝不出现自重复）
  document.getElementById('altGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-alt]');
    if (!btn || !currentMatchBundle) return;
    const targetId = btn.dataset.pickAlt;
    const pool = [
      currentMatchBundle.formulaEntry,
      ...(currentMatchBundle.candidatePool || []),
      ...(currentMatchBundle.alternatives || []),
    ].filter(Boolean);
    const found = pool.find((a) => a.recipe.id === targetId);
    if (found) {
      activeEntry = found;
      checkedSteps.clear();
      activeSwapIng = null;
      cookedRecentlyId = null;
      renderActiveRecipe();
      renderAlternatives();
      if (!found.recipe.isFormula) syncUrlHash(`recipe=${found.recipe.id}`);
      document.getElementById('recipeStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // 菜谱库搜索与筛选
  document.getElementById('catalogSearchInput').addEventListener('input', (e) => {
    catalogFilters.keyword = e.target.value;
    renderCatalog();
  });
  document.getElementById('catalogSortSelect').addEventListener('change', (e) => {
    catalogFilters.sort = e.target.value;
    renderCatalog();
  });
  document.getElementById('catalogLevelFilters').addEventListener('click', (e) => {
    const readyToggle = e.target.closest('[data-cat-only-ready]');
    if (readyToggle) {
      if (!catalogFilters.onlyReady && store.ingredients.length === 0) {
        showToast('请先去料理台勾选冰箱里的现有食材，再按「冰箱可直接做」筛选～');
        return;
      }
      catalogFilters.onlyReady = !catalogFilters.onlyReady;
      renderCatalog();
      return;
    }
    const favToggle = e.target.closest('[data-cat-only-fav]');
    if (favToggle) {
      catalogFilters.onlyFav = !catalogFilters.onlyFav;
      renderCatalog();
      return;
    }
    const customToggle = e.target.closest('[data-cat-only-custom]');
    if (customToggle) {
      catalogFilters.onlyCustom = !catalogFilters.onlyCustom;
      renderCatalog();
      return;
    }
    const b = e.target.closest('[data-cat-level]');
    if (!b) return;
    catalogFilters.level = b.dataset.catLevel;
    renderCatalog();
  });
  document.getElementById('catalogApplianceFilters')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat-appliance]');
    if (!b) return;
    catalogFilters.appliance = b.dataset.catAppliance;
    renderCatalog();
  });
  document.getElementById('catalogMoodFilters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat-mood]');
    if (!b) return;
    catalogFilters.mood = b.dataset.catMood;
    renderCatalog();
  });
  document.getElementById('catalogSceneFilters')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat-scene]');
    if (!b) return;
    catalogFilters.scene = b.dataset.catScene;
    renderCatalog();
  });

  const resetCatalogFilters = () => {
    catalogFilters.keyword = '';
    catalogFilters.level = 'all';
    catalogFilters.appliance = '全部厨具';
    catalogFilters.mood = 'all';
    catalogFilters.scene = 'all';
    catalogFilters.onlyFav = false;
    catalogFilters.onlyCustom = false;
    catalogFilters.onlyReady = false;
    store.filters = [];
    saveStore(store);
    document.getElementById('catalogSearchInput').value = '';
    renderWorkbench();
    renderCatalog();
  };
  document.getElementById('catalogResetBtn').addEventListener('click', resetCatalogFilters);

  document.getElementById('catalogGrid').addEventListener('click', (e) => {
    if (e.target.closest('[data-reset-catalog]')) {
      resetCatalogFilters();
      return;
    }
    if (e.target.closest('[data-go-formula]')) {
      switchView('studio');
      runMatching({ forceFormula: true });
      return;
    }
    const editCustomBtn = e.target.closest('[data-edit-custom]');
    if (editCustomBtn) {
      const target = (store.customRecipes || []).find((x) => x.id === editCustomBtn.dataset.editCustom);
      if (target) openCustomRecipeModal(target);
      return;
    }
    const delCustomBtn = e.target.closest('[data-delete-custom]');
    if (delCustomBtn) {
      deleteCustomRecipe(delCustomBtn.dataset.deleteCustom);
      return;
    }
    const favBtn = e.target.closest('[data-toggle-cat-fav]');
    if (favBtn) {
      const r = getAllRecipes().find((x) => x.id === favBtn.dataset.toggleCatFav);
      if (r) toggleFavorite(r);
      return;
    }
    const el = e.target.closest('[data-open-recipe]');
    if (!el) return;
    const r = getAllRecipes().find((x) => x.id === el.dataset.openRecipe);
    if (r) selectRecipeIntoStudio(r);
  });

  // 一周少洗锅菜单事件
  document.getElementById('regenWeeklyPlanBtn')?.addEventListener('click', () => generateWeeklyPlan());
  document.getElementById('addPlanToShopBtn')?.addEventListener('click', addWeeklyPlanToShopping);
  document.getElementById('openShopFromPlanBtn')?.addEventListener('click', openShoppingModal);
  document.getElementById('copyWeeklyPlanBtn')?.addEventListener('click', copyWeeklyPlanText);
  document.getElementById('planLevelSwitch')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-plan-level]');
    if (!btn) return;
    const raw = btn.dataset.planLevel;
    store.planMaxLevel = raw === 'follow' ? null : Number(raw);
    saveStore(store);
    generateWeeklyPlan();
  });
  document.getElementById('weeklyPlanGrid')?.addEventListener('click', (e) => {
    const lockBtn = e.target.closest('[data-lock-plan-day]');
    if (lockBtn) {
      togglePlanDayLock(Number(lockBtn.dataset.lockPlanDay));
      return;
    }
    const swapBtn = e.target.closest('[data-swap-plan-day]');
    if (swapBtn) {
      swapWeeklyPlanDay(Number(swapBtn.dataset.swapPlanDay));
      return;
    }
    const openBtn = e.target.closest('[data-open-plan-recipe]');
    if (openBtn) {
      const r = getAllRecipes().find((x) => x.id === openBtn.dataset.openPlanRecipe);
      if (r) selectRecipeIntoStudio(r);
    }
  });

  // 酱汁实验室
  document.getElementById('sauceHeatFilters')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sauce-heat]');
    if (!b) return;
    sauceHeatFilter = b.dataset.sauceHeat || '全部';
    renderSauceLab();
  });
  document.getElementById('sauceServingSwitch').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sauce-mult]');
    if (!b) return;
    sauceMultiplier = Number(b.dataset.sauceMult) || 1;
    document.querySelectorAll('#sauceServingSwitch .serving-btn').forEach((x) => {
      x.classList.toggle('is-active', Number(x.dataset.sauceMult) === sauceMultiplier);
    });
    renderSauceLab();
  });
  document.getElementById('sauceGrid').addEventListener('click', (e) => {
    const openRec = e.target.closest('[data-open-sauce-recipe]');
    if (openRec) {
      const r = RECIPES.find((x) => x.id === openRec.dataset.openSauceRecipe);
      if (r) selectRecipeIntoStudio(r);
      return;
    }
    const b = e.target.closest('[data-copy-sauce]');
    if (!b) return;
    const s = SAUCE_LAB_FORMULAS.find((x) => x.id === b.dataset.copySauce);
    if (!s) return;
    const text =
      `🧪 【${s.name}（${sauceMultiplier}人份）】\n` +
      s.items.map((it) => `• ${it.name}：${formatScaledNumber(it.amount, sauceMultiplier)} ${it.unit}`).join('\n') +
      `\n💡 贴士：${s.tip}`;
    copyText(text, `已复制「${s.name}」${sauceMultiplier}人份配比！`);
  });

  // 食记与收藏事件
  document.getElementById('diaryCalorieCard')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-kcal-goal]');
    if (!btn) return;
    const nextGoal = Number(btn.dataset.kcalGoal);
    if (!Number.isFinite(nextGoal)) return;
    store.dailyKcalGoal = nextGoal;
    saveStore(store);
    renderDiaryView();
    showToast(`每日热量目标已设为 ${nextGoal} kcal`);
  });

  document.getElementById('diaryNotesBox')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-noted-recipe]');
    if (!btn) return;
    const found = getAllRecipes().find((x) => x.id === btn.dataset.openNotedRecipe);
    if (found) selectRecipeIntoStudio(found);
  });

  document.getElementById('favoritesList').addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-fav]');
    if (openBtn) {
      const fav = store.favorites.find((f) => f.id === openBtn.dataset.openFav);
      if (fav) selectRecipeIntoStudio(fav);
      return;
    }
    const rmBtn = e.target.closest('[data-remove-fav]');
    if (rmBtn) {
      store.favorites = store.favorites.filter((f) => f.id !== rmBtn.dataset.removeFav);
      saveStore(store);
      updateHeaderBadges();
      renderDiaryView();
      renderActiveRecipe();
      showToast('已移出私房收藏');
    }
  });

  document.getElementById('cookedHistoryList').addEventListener('click', (e) => {
    if (e.target.closest('#toggleDiaryAllBtn')) {
      diaryShowAll = !diaryShowAll;
      renderDiaryView();
      return;
    }
    const reopenBtn = e.target.closest('[data-reopen-diary]');
    if (reopenBtn) {
      const rid = reopenBtn.dataset.reopenDiary;
      const found =
        getAllRecipes().find((r) => r.id === rid) || store.favorites.find((f) => f.id === rid);
      if (found) selectRecipeIntoStudio(found);
      return;
    }
    const editBtn = e.target.closest('[data-edit-note]');
    if (editBtn) {
      const id = editBtn.dataset.editNote;
      editingNoteLogId = editingNoteLogId === id ? null : id;
      renderDiaryView();
      return;
    }
    if (e.target.closest('[data-cancel-note]')) {
      editingNoteLogId = null;
      renderDiaryView();
      return;
    }
    const del = e.target.closest('[data-delete-diary]');
    if (!del) return;
    store.diary = store.diary.filter((d) => d.logId !== del.dataset.deleteDiary);
    if (editingNoteLogId === del.dataset.deleteDiary) editingNoteLogId = null;
    saveStore(store);
    updateHeaderBadges();
    renderDiaryView();
    showToast('已移除该条食记');
  });

  document.getElementById('cookedHistoryList').addEventListener('submit', (e) => {
    const form = e.target.closest('[data-save-note-form]');
    if (!form) return;
    e.preventDefault();
    const logId = form.dataset.saveNoteForm;
    const noteText = (form.elements.note?.value || '').trim();
    const entry = store.diary.find((d) => d.logId === logId);
    if (entry) {
      entry.note = noteText;
      saveStore(store);
      editingNoteLogId = null;
      renderDiaryView();
      showToast(noteText ? '已保存这道菜的调味心得' : '已清空心得');
    }
  });

  // 备份导出与导入
  document.getElementById('exportKitchenBtn').addEventListener('click', () => {
    const blob = new Blob([exportKitchenBackup(store)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `一锅治愈所-食记备份-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出治愈食记与收藏备份');
  });
  const importInput = document.getElementById('importKitchenFile');
  document.getElementById('importKitchenBtn').addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      store = parseKitchenBackup(await file.text());
      activeServings = store.servings || 1;
      saveStore(store);
      applyTheme(store.theme);
      updateHeaderBadges();
      renderWorkbench();
      runMatching();
      renderDiaryView();
      showToast('备份恢复成功！');
    } catch {
      showToast('备份文件格式不正确');
    } finally {
      importInput.value = '';
    }
  });

  // 专注下厨全屏层事件
  document.getElementById('closeCookOverlayBtn').addEventListener('click', closeFocusCookMode);
  document.getElementById('cookToggleIngBtn').addEventListener('click', () => {
    cookState.ingDrawerOpen = !cookState.ingDrawerOpen;
    renderCookIngredientsDrawer();
  });
  document.getElementById('cookProgressDots').addEventListener('click', (e) => {
    const dot = e.target.closest('[data-jump-step]');
    if (!dot) return;
    cookState.stepIndex = Number(dot.dataset.jumpStep) || 0;
    renderFocusCookStep();
  });
  document.getElementById('cookVoiceBtn').addEventListener('click', () => {
    if (isSpeechActive()) {
      stopSpeech();
      updateVoiceBtnState();
      return;
    }
    const step = activeEntry?.recipe?.steps?.[cookState.stepIndex];
    if (!step) return;
    const ok = speakStepText(`第${cookState.stepIndex + 1}步，${step.text}`, {
      onStart: updateVoiceBtnState,
      onEnd: updateVoiceBtnState,
    });
    updateVoiceBtnState();
    showToast(ok ? '正在语音播报当前步骤…' : '当前浏览器不支持语音播报');
  });
  document.getElementById('cookPrevStepBtn').addEventListener('click', () => {
    if (cookState.stepIndex > 0) {
      cookState.stepIndex -= 1;
      renderFocusCookStep();
    }
  });
  document.getElementById('cookNextStepBtn').addEventListener('click', () => {
    const r = activeEntry.recipe;
    checkedSteps.add(cookState.stepIndex);
    if (cookState.stepIndex >= r.steps.length - 1) {
      recordCookedMeal(r);
      closeFocusCookMode();
    } else {
      cookState.stepIndex += 1;
      renderFocusCookStep();
    }
  });
  document.getElementById('cookTimerToggleBtn').addEventListener('click', toggleTimer);
  document.getElementById('cookTimerResetBtn').addEventListener('click', () => {
    stopTimer();
    cookState.remainingSeconds = cookState.totalSeconds;
    cookState.finished = false;
    updateTimerDisplay();
  });
  document.getElementById('cookChimeTestBtn').addEventListener('click', () => {
    playKitchenChime('timer');
    showToast('温和风铃提示音');
  });
  document.querySelectorAll('[data-timer-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = Number(btn.dataset.timerPreset);
      setTimerSeconds(m * 60, `快捷 ${m} 分钟`);
    });
  });
  document.querySelectorAll('[data-timer-nudge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nudgeTimerSeconds(Number(btn.dataset.timerNudge) || 0);
    });
  });

  // 页面切回前台时，如仍在专注下厨模式则自动重新申请防息屏锁
  document.addEventListener('visibilitychange', () => {
    if (
      document.visibilityState === 'visible' &&
      document.getElementById('cookOverlay').classList.contains('is-open')
    ) {
      acquireWakeLock();
    }
  });

  // PNG 菜谱卡弹窗事件
  document.getElementById('closeCardModalBtn').addEventListener('click', closeRecipeCardModal);
  document.getElementById('cardModal').addEventListener('click', (e) => {
    if (e.target.id === 'cardModal') closeRecipeCardModal();
  });
  document.getElementById('posterThemeSwitch').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-poster-theme]');
    if (!b) return;
    posterTheme = b.dataset.posterTheme;
    document.querySelectorAll('#posterThemeSwitch .serving-btn').forEach((x) => {
      x.classList.toggle('is-active', x.dataset.posterTheme === posterTheme);
    });
    await refreshPosterPreview();
  });
  document.getElementById('copyCardImgBtn').addEventListener('click', async () => {
    if (!lastPosterBlob || typeof ClipboardItem === 'undefined') {
      showToast('当前浏览器不支持直接复制图片，请点「下载高清 PNG」');
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': lastPosterBlob })]);
      showToast('高清菜谱卡图片已复制到剪贴板！');
    } catch {
      showToast('复制图片被浏览器拦截，请点击「下载高清 PNG」');
    }
  });
  document.getElementById('copyRecipeTextBtn').addEventListener('click', () => {
    const r = activeEntry.recipe;
    const scaledSauce = r.sauceFormula ? scaleIngredientLine(r.sauceFormula, activeServings) : '';
    const text = [
      `🍲 【一锅治愈所】${r.title}`,
      `Lv.${r.level} · ${r.dishCost} · ${r.prepMinutes} 分钟 · ${activeServings} 人食`,
      `“${r.healingQuote}”`,
      '',
      '🥬 食材：',
      ...(r.ingredientDetails || []).map((l) => `• ${scaleIngredientLine(l, activeServings)}`),
      scaledSauce ? `\n🧪 酱汁：${scaledSauce}` : '',
      '\n🍳 步骤：',
      ...(r.steps || []).map((st, i) => `${i + 1}. ${st.text}`),
    ]
      .filter((line) => line !== undefined)
      .join('\n');
    copyText(text, '已复制完整纯文本食谱！');
  });

  // URL Hash 变化同步
  window.addEventListener('hashchange', () => {
    applyInitialHash();
  });

  // 买菜清单弹窗事件
  document.getElementById('closeShoppingModalBtn').addEventListener('click', closeShoppingModal);
  document.getElementById('shoppingModal').addEventListener('click', (e) => {
    if (e.target.id === 'shoppingModal') closeShoppingModal();
  });
  document.getElementById('addShopItemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('addShopItemInput');
    const parts = input.value
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    parts.forEach((name) => {
      store.shoppingList.unshift({
        id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        fromRecipe: '手动添加',
        checked: false,
      });
    });
    input.value = '';
    saveStore(store);
    updateHeaderBadges();
    renderShoppingModal();
    showToast(`已加入买菜清单：${parts.join('、')}`);
  });
  document.getElementById('shoppingListContainer').addEventListener('click', (e) => {
    const tog = e.target.closest('[data-toggle-shop]');
    if (tog) {
      const item = store.shoppingList.find((x) => x.id === tog.dataset.toggleShop);
      if (item) {
        item.checked = !item.checked;
        saveStore(store);
        updateHeaderBadges();
        renderShoppingModal();
      }
      return;
    }
    const rm = e.target.closest('[data-remove-shop]');
    if (rm) {
      store.shoppingList = store.shoppingList.filter((x) => x.id !== rm.dataset.removeShop);
      saveStore(store);
      updateHeaderBadges();
      renderShoppingModal();
    }
  });
  document.getElementById('copyShoppingListBtn').addEventListener('click', () => {
    const unchecked = (store.shoppingList || []).filter((x) => !x.checked);
    if (unchecked.length === 0) {
      showToast('没有未勾选的待买食材啦！');
      return;
    }
    const text =
      '🛒 【一锅治愈所 · 买菜清单】\n' +
      unchecked.map((it) => `☐ ${it.name}${it.fromRecipe ? `（${it.fromRecipe}）` : ''}`).join('\n');
    copyText(text, `已复制 ${unchecked.length} 项待买清单！`);
  });
  document.getElementById('moveCheckedToFridgeBtn')?.addEventListener('click', moveCheckedShoppingToFridge);
  document.getElementById('clearCheckedShopBtn').addEventListener('click', () => {
    const before = store.shoppingList.length;
    store.shoppingList = store.shoppingList.filter((x) => !x.checked);
    saveStore(store);
    updateHeaderBadges();
    renderShoppingModal();
    showToast(before !== store.shoppingList.length ? '已清掉勾选的食材' : '没有已勾选的条目');
  });
  document.getElementById('clearAllShopBtn').addEventListener('click', () => {
    store.shoppingList = [];
    saveStore(store);
    updateHeaderBadges();
    renderShoppingModal();
    showToast('已清空买菜清单');
  });

  // 每日厨房松弛签换一签
  document.getElementById('rerollFortuneBtn')?.addEventListener('click', () => {
    if (DAILY_HEALING_QUOTES.length <= 1) return;
    let next = fortuneIndex;
    while (next === fortuneIndex) {
      next = Math.floor(Math.random() * DAILY_HEALING_QUOTES.length);
    }
    fortuneIndex = next;
    renderDailyFortune();
  });

  // 买菜清单「一键全选 / 取消全选」
  document.getElementById('toggleAllShopBtn')?.addEventListener('click', () => {
    const items = store.shoppingList || [];
    if (items.length === 0) return;
    const allChecked = items.every((it) => it.checked);
    items.forEach((it) => {
      it.checked = !allChecked;
    });
    saveStore(store);
    updateHeaderBadges();
    renderShoppingModal();
    showToast(allChecked ? '已取消全选' : '已勾选全部待买食材，可一键入冰箱！');
  });

  // 私房菜录入 / 编辑弹窗事件
  document.getElementById('openCustomRecipeBtn')?.addEventListener('click', () => openCustomRecipeModal(null));
  document.getElementById('openCustomRecipeDiaryBtn')?.addEventListener('click', () => openCustomRecipeModal(null));
  document.getElementById('closeCustomRecipeModalBtn')?.addEventListener('click', closeCustomRecipeModal);
  document.getElementById('cancelCustomRecipeBtn')?.addEventListener('click', closeCustomRecipeModal);
  document.getElementById('customRecipeModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'customRecipeModal') closeCustomRecipeModal();
  });
  document.getElementById('customCoverPicker')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-cover]');
    if (!btn) return;
    const coverPath = btn.dataset.pickCover;
    const form = document.getElementById('customRecipeForm');
    if (form?.elements.cover) form.elements.cover.value = coverPath;
    renderCoverPicker(coverPath);
  });
  document.getElementById('customRecipeForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const editId = (form.elements.editId?.value || '').trim();
    const title = (form.elements.title.value || '').trim();
    const subtitle = (form.elements.subtitle.value || '').trim() || '我的独家低洗锅私房菜';
    const level = Math.min(4, Math.max(1, Number(form.elements.level.value) || 2));
    const prepMinutes = Math.min(90, Math.max(1, Number(form.elements.prepMinutes.value) || 10));
    const dishCost = (form.elements.dishCost.value || '').trim() || '只洗1口锅';
    const coreIngredients = (form.elements.coreIngredients.value || '')
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const sauceFormula = (form.elements.sauceFormula.value || '').trim();
    const steps = (form.elements.stepsText.value || '')
      .split(/\n+/)
      .map((line) => line.replace(/^\s*\d+[.、)\s]+/, '').trim())
      .filter(Boolean)
      .map((text) => {
        const m = text.match(/(\d+)\s*分/);
        return { text, minutes: m ? Number(m[1]) : 0, tip: '' };
      });
    const cover = form.elements.cover.value || COVER_OPTIONS[0].path;

    if (!title || coreIngredients.length === 0 || steps.length === 0) {
      showToast('请填写菜名、核心食材与至少 1 个步骤');
      return;
    }

    const prevBadges = getUnlockedBadgeIds(computeKitchenStats(store), KITCHEN_BADGES);
    const savedRecipe = {
      id: editId || `custom-${Date.now()}`,
      isCustom: true,
      title,
      subtitle,
      categoryTag: '我的私房菜',
      level,
      prepMinutes,
      dishCost,
      potsSaved: Math.max(1, 5 - level),
      estimatedCost: '约 ¥8',
      cover,
      moods: ['gentle', 'carb'],
      coreIngredients,
      optionalIngredients: [],
      ingredientDetails: coreIngredients.map((i) => `${i} 适量`),
      sauceFormula,
      steps,
      healingQuote: '自己记下来的拿手热饭，永远最合胃口。',
      platingNote: '趁热开吃，享受自己的私房美味。',
    };

    if (editId) {
      store.customRecipes = (store.customRecipes || []).map((r) => (r.id === editId ? savedRecipe : r));
      store.favorites = (store.favorites || []).map((f) => (f.id === editId ? savedRecipe : f));
    } else {
      store.customRecipes = [savedRecipe, ...(store.customRecipes || [])];
    }
    saveStore(store);
    updateHeaderBadges();
    closeCustomRecipeModal();
    if (activeView === 'catalog') renderCatalog();
    if (activeView === 'diary') renderDiaryView();
    selectRecipeIntoStudio(savedRecipe, { switchToStudio: true, updateHash: false });
    showToast(
      editId ? `已更新私房菜「${title}」` : `已保存私房菜「${title}」，支持专注下厨自动计时！`,
      { celebrate: !editId }
    );
    checkNewBadges(prevBadges);
  });

  // 全局与专注下厨快捷键
  document.addEventListener('keydown', (e) => {
    const cookOpen = document.getElementById('cookOverlay').classList.contains('is-open');
    const cardOpen = document.getElementById('cardModal').classList.contains('is-open');
    const shopOpen = document.getElementById('shoppingModal').classList.contains('is-open');
    const customOpen = document.getElementById('customRecipeModal')?.classList.contains('is-open');

    if (e.key === 'Escape') {
      setAmbientPopoverOpen(false);
      if (customOpen) closeCustomRecipeModal();
      if (shopOpen) closeShoppingModal();
      if (cardOpen) closeRecipeCardModal();
      if (cookOpen) closeFocusCookMode();
      return;
    }

    if (cookOpen) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (cookState.stepIndex > 0) {
          cookState.stepIndex -= 1;
          renderFocusCookStep();
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        document.getElementById('cookNextStepBtn').click();
        return;
      }
      if (e.key === ' ' && tag !== 'BUTTON') {
        e.preventDefault();
        toggleTimer();
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        document.getElementById('cookVoiceBtn').click();
        return;
      }
      if (e.key.toLowerCase() === 'i') {
        e.preventDefault();
        cookState.ingDrawerOpen = !cookState.ingDrawerOpen;
        renderCookIngredientsDrawer();
        return;
      }
      return;
    }

    const tag = document.activeElement?.tagName;
    if (
      (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') ||
      ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
    ) {
      e.preventDefault();
      switchView('catalog');
      document.getElementById('catalogSearchInput').focus();
    }
  });
}

function populateIngredientDatalist() {
  const dl = document.getElementById('ingredientSuggestions');
  if (!dl) return;
  const all = INGREDIENT_CATEGORIES.flatMap((c) => c.items);
  dl.innerHTML = all.map((item) => `<option value="${escapeHtml(item)}"></option>`).join('');
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

function init() {
  populateIngredientDatalist();
  applyTheme(store.theme);
  updateHeaderBadges();
  renderDailyFortune();
  renderAmbientPopover();
  renderRescueStrip();
  renderWorkbench();
  runMatching();
  bindEvents();
  applyInitialHash();
  registerServiceWorker();
}

init();
