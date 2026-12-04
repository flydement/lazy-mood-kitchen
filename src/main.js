import {
  LAZY_LEVELS,
  MOODS,
  INGREDIENT_CATEGORIES,
  INGREDIENT_SWAPS,
  RECIPES,
} from './data/catalog.js';
import {
  QUICK_RESCUE_PRESETS,
  SAUCE_LAB_FORMULAS,
  KITCHEN_BADGES,
} from './data/sauces.js';
import {
  matchRecipes,
  generateLeftoverFormula,
  scaleIngredientLine,
} from './engine/matcher.js';
import {
  playKitchenChime,
  toggleKitchenAmbient,
  speakStepText,
  stopSpeech,
} from './audio/kitchenAudio.js';
import {
  loadStore,
  saveStore,
  computeKitchenStats,
  exportKitchenBackup,
  parseKitchenBackup,
} from './store/storage.js';
import { renderRecipeCardPng } from './canvas/recipeCard.js';

let store = loadStore();
let activeView = 'studio';
let activeIngCat = INGREDIENT_CATEGORIES[0].id;
let activeRescueId = null;
let currentMatchBundle = null;
let activeEntry = null;
let activeServings = 1;
let checkedSteps = new Set();

// Catalog filters
const catalogFilters = {
  keyword: '',
  level: 'all',
  mood: 'all',
  sort: 'level',
};

// Sauce lab multiplier
let sauceMultiplier = 1;

// Poster state
let posterTheme = store.theme || 'light';

// Focus Cooking Mode & Timer state
const cookState = {
  stepIndex: 0,
  totalSeconds: 300,
  remainingSeconds: 300,
  running: false,
  intervalId: null,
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

function showToast(msg) {
  const wrap = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = '0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 2500);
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

function applyTheme(theme) {
  store.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = store.theme;
  const btn = document.getElementById('themeToggleBtn');
  btn.textContent = store.theme === 'dark' ? '☀️' : '🌙';
  btn.title = store.theme === 'dark' ? '切换回瓷白小馆亮色主题' : '切换为深夜食堂暗色主题';
  saveStore(store);
}

function updateHeaderBadges() {
  const stats = computeKitchenStats(store);
  document.getElementById('headerPotsSaved').textContent = String(stats.totalPotsSaved);
  document.getElementById('navCatalogCount').textContent = String(RECIPES.length);
  document.getElementById('navDiaryCount').textContent = String(
    stats.totalCooked + stats.favoritesCount
  );
}

function switchView(view) {
  activeView = view;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === view);
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `view-${view}`);
  });
  if (view === 'catalog') renderCatalog();
  if (view === 'sauces') renderSauceLab();
  if (view === 'diary') renderDiaryView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
    >
      <span class="rescue-icon">${p.icon}</span>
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

  // 03 已选托盘
  const tray = document.getElementById('selectedTray');
  const allSelected = [...store.ingredients];
  if (allSelected.length === 0) {
    tray.innerHTML = `<span class="tray-hint">不选食材也能按洗锅底线和情绪直接出菜，或点上方「1秒救命」</span>`;
  } else {
    tray.innerHTML = allSelected
      .map((item) => {
        const isCustom = store.customIngredients.includes(item);
        return `
          <button class="selected-chip ${isCustom ? 'is-custom' : ''}" data-remove-ing="${escapeHtml(item)}" type="button">
            <span>${escapeHtml(item)}</span>
            <span aria-hidden="true">✕</span>
          </button>
        `;
      })
      .join('');
  }

  // 食材分类 tabs
  document.getElementById('ingCatTabs').innerHTML = INGREDIENT_CATEGORIES.map(
    (cat) => `
    <button
      class="ing-cat-tab ${activeIngCat === cat.id ? 'is-active' : ''}"
      data-ing-cat="${cat.id}"
      type="button"
      role="tab"
      aria-selected="${activeIngCat === cat.id}"
    >${escapeHtml(cat.label)}</button>
  `
  ).join('');

  const curCat = INGREDIENT_CATEGORIES.find((c) => c.id === activeIngCat) || INGREDIENT_CATEGORIES[0];
  document.getElementById('ingPool').innerHTML = curCat.items
    .map(
      (item) => `
      <button
        class="ing-chip ${store.ingredients.includes(item) ? 'is-selected' : ''}"
        data-toggle-ing="${escapeHtml(item)}"
        type="button"
      >${escapeHtml(item)}</button>
    `
    )
    .join('');
}

function runMatching({ forceFormula = false } = {}) {
  currentMatchBundle = matchRecipes({
    level: store.level,
    moods: store.moods,
    ingredients: store.ingredients,
    customIngredients: store.customIngredients,
  });

  if (forceFormula) {
    const formulaRecipe = generateLeftoverFormula({
      level: store.level,
      moods: store.moods,
      ingredients: store.ingredients,
      customIngredients: store.customIngredients,
    });
    activeEntry = {
      recipe: formulaRecipe,
      matchPercent: 99,
      matchedCore: store.ingredients,
      missingCore: [],
      isFormulaResult: true,
      formulaReason: '已按你的洗锅底线与当前残菜实时合成专属一锅万能公式',
    };
  } else {
    activeEntry = currentMatchBundle.primary;
  }

  checkedSteps.clear();
  renderActiveRecipe();
  renderAlternatives();
}

function selectRecipeIntoStudio(recipe) {
  activeEntry = {
    recipe,
    matchPercent: 96,
    matchedCore: (recipe.coreIngredients || []).filter((i) => store.ingredients.includes(i)),
    missingCore: (recipe.coreIngredients || []).filter((i) => !store.ingredients.includes(i)),
    isFormulaResult: Boolean(recipe.isFormula),
    formulaReason: recipe.isFormula ? '来自边角料万能公式' : '',
  };
  checkedSteps.clear();
  renderActiveRecipe();
  switchView('studio');
}

function renderActiveRecipe() {
  if (!activeEntry) return;
  const r = activeEntry.recipe;
  const isFav = store.favorites.some((f) => f.id === r.id);

  // 万能公式提示
  const alertEl = document.getElementById('formulaAlert');
  if (activeEntry.isFormulaResult && activeEntry.formulaReason) {
    alertEl.classList.add('is-visible');
    document.getElementById('formulaAlertText').textContent = activeEntry.formulaReason;
  } else {
    alertEl.classList.remove('is-visible');
  }

  const totalSteps = (r.steps || []).length;
  const doneCount = checkedSteps.size;
  const pct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;

  // 食材匹配状态（缺少的可点看替代方案）
  const haveChips = (activeEntry.matchedCore || []).map(
    (i) => `<span class="ing-status-pill is-have">✓ 已有 ${escapeHtml(i)}</span>`
  );
  const missChips = (activeEntry.missingCore || []).map((i) => {
    const hasSwap = Boolean(INGREDIENT_SWAPS[i]);
    return `<button class="ing-status-pill is-miss" data-swap-ing="${escapeHtml(i)}" type="button" title="点击查看替代食材">${
      hasSwap ? `🔄 缺 ${escapeHtml(i)}（点我看替代）` : `需备 ${escapeHtml(i)}`
    }</button>`;
  });

  const scaledDetails = (r.ingredientDetails || []).map((line) =>
    scaleIngredientLine(line, activeServings)
  );

  const stage = document.getElementById('recipeStage');
  stage.innerHTML = `
    <div class="stage-hero">
      <img class="stage-hero-img" src="${escapeHtml(r.cover || 'assets/dish_onepot_rice.jpg')}" alt="${escapeHtml(r.title)}" />
      <div class="stage-hero-scrim"></div>
      <div class="stage-hero-top">
        <div class="hero-badge-group">
          <span class="glass-pill is-accent">Lv.${r.level} · ${escapeHtml(r.categoryTag)}</span>
          <span class="glass-pill is-mint">🫧 ${escapeHtml(r.dishCost)}</span>
          <span class="glass-pill">契合度 ${activeEntry.matchPercent || 95}%</span>
        </div>
        <div class="hero-badge-group">
          <button id="stageFavBtn" class="glass-pill" type="button" style="border:none;">
            ${isFav ? '♥ 已收藏' : '♡ 收藏'}
          </button>
          <button id="stageExportBtn" class="glass-pill" type="button" style="border:none;">
            🖼️ 存卡片
          </button>
        </div>
      </div>
      <div class="stage-hero-bottom">
        <h2 class="stage-title">${escapeHtml(r.title)}</h2>
        <p class="stage-subtitle">${escapeHtml(r.subtitle)}</p>
      </div>
    </div>

    <div class="stage-body">
      <blockquote class="healing-banner">“${escapeHtml(r.healingQuote)}”</blockquote>

      <div class="metrics-row">
        <div class="metric-box">
          <div class="metric-label">预计耗时</div>
          <div class="metric-val">⏱ ${r.prepMinutes} 分钟</div>
        </div>
        <div class="metric-box is-mint">
          <div class="metric-label">洗锅成本</div>
          <div class="metric-val">${escapeHtml(r.dishCost)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">比外卖省</div>
          <div class="metric-val">${escapeHtml(r.estimatedCost || '约 ¥6')}</div>
        </div>
        <div class="metric-box is-mint">
          <div class="metric-label">本顿少洗</div>
          <div class="metric-val">少洗 ${r.potsSaved || 2} 口锅</div>
        </div>
      </div>

      <div class="stage-cta-bar">
        <button id="enterFocusCookBtn" class="btn btn-primary btn-lg" type="button">
          🔥 开始做这道菜 · 进入专注下厨模式
        </button>
        <button id="markCookedBtn" class="btn btn-mint" type="button">
          ✅ 今晚做过了（+少洗${r.potsSaved || 2}锅）
        </button>
      </div>

      <!-- 准备食材 + 人份缩放 -->
      <div class="block-head">
        <h3 class="block-title">🥬 准备食材</h3>
        <div class="serving-switcher" role="group" aria-label="人份自动换算">
          ${[1, 2, 3]
            .map(
              (n) =>
                `<button class="serving-btn ${activeServings === n ? 'is-active' : ''}" data-servings="${n}" type="button">${n} 人食</button>`
            )
            .join('')}
        </div>
      </div>

      ${
        haveChips.length || missChips.length
          ? `<div class="match-status-row">${haveChips.join('')}${missChips.join('')}</div>`
          : ''
      }
      <div id="swapHintBox" class="swap-hint-box"></div>

      <ul class="ing-detail-grid">
        ${scaledDetails.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
      </ul>

      ${
        r.sauceFormula
          ? `<div class="sauce-callout"><strong>🧪 黄金灵魂酱汁：</strong>${escapeHtml(r.sauceFormula)}</div>`
          : ''
      }

      <!-- 互动手顺勾选 -->
      <div class="block-head">
        <h3 class="block-title">🍳 一锅手顺（点圆圈打卡进度）</h3>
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
              <button class="step-check-btn" data-toggle-step="${idx}" type="button" aria-label="标记第 ${idx + 1} 步完成">✓</button>
              <div class="step-content">
                <div class="step-text">${idx + 1}. ${escapeHtml(st.text)}</div>
                ${st.tip ? `<div class="step-tip">💡 小贴士：${escapeHtml(st.tip)}</div>` : ''}
              </div>
              ${
                st.minutes > 0
                  ? `<button class="btn btn-soft btn-sm" data-step-timer-idx="${idx}" type="button">⏱ ${st.minutes}分</button>`
                  : ''
              }
            </li>
          `;
          })
          .join('')}
      </ol>

      <div class="plating-callout">🫧 <strong>少洗锅收尾：</strong>${escapeHtml(r.platingNote)}</div>
    </div>
  `;
}

function renderAlternatives() {
  const alts = currentMatchBundle?.alternatives || [];
  document.getElementById('altCountHint').textContent = `当前洗锅底线共有 ${currentMatchBundle?.totalMatches || 0} 道可选`;
  document.getElementById('altGrid').innerHTML = alts
    .map(
      (entry) => `
      <button class="alt-card" data-pick-alt="${escapeHtml(entry.recipe.id)}" type="button">
        <img class="alt-thumb" src="${escapeHtml(entry.recipe.cover)}" alt="${escapeHtml(entry.recipe.title)}" />
        <div class="alt-info">
          <div class="alt-title">${escapeHtml(entry.recipe.title)}</div>
          <div class="alt-meta">Lv.${entry.recipe.level} · ⏱ ${entry.recipe.prepMinutes}分 · ${escapeHtml(entry.recipe.dishCost)}</div>
          <div class="alt-meta" style="color:var(--accent); font-weight:700;">契合度 ${entry.matchPercent}%</div>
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
  document.getElementById('catalogLevelFilters').innerHTML = [
    `<button class="filter-pill ${catalogFilters.level === 'all' ? 'is-active' : ''}" data-cat-level="all" type="button">全部洗锅等级</button>`,
    ...LAZY_LEVELS.map(
      (l) =>
        `<button class="filter-pill ${catalogFilters.level === String(l.level) ? 'is-active' : ''}" data-cat-level="${l.level}" type="button">${l.code} ${escapeHtml(l.shortTitle)}</button>`
    ),
  ].join('');

  document.getElementById('catalogMoodFilters').innerHTML = [
    `<button class="filter-pill ${catalogFilters.mood === 'all' ? 'is-active' : ''}" data-cat-mood="all" type="button">全部情绪胃口</button>`,
    ...MOODS.map(
      (m) =>
        `<button class="filter-pill ${catalogFilters.mood === m.id ? 'is-active' : ''}" data-cat-mood="${m.id}" type="button">${escapeHtml(m.label)}</button>`
    ),
  ].join('');

  const kw = catalogFilters.keyword.trim().toLowerCase();
  const list = RECIPES.filter((r) => {
    if (catalogFilters.level !== 'all' && String(r.level) !== catalogFilters.level) return false;
    if (catalogFilters.mood !== 'all' && !r.moods.includes(catalogFilters.mood)) return false;
    if (kw) {
      const hay = [
        r.title,
        r.subtitle,
        r.categoryTag,
        r.dishCost,
        ...(r.coreIngredients || []),
        ...(r.optionalIngredients || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  if (catalogFilters.sort === 'time') {
    list.sort((a, b) => a.prepMinutes - b.prepMinutes);
  } else {
    list.sort((a, b) => a.level - b.level || a.prepMinutes - b.prepMinutes);
  }

  document.getElementById('catalogSummary').textContent = `共展示 ${list.length} / ${RECIPES.length} 道原创低洗锅治愈食谱`;

  document.getElementById('catalogGrid').innerHTML = list
    .map(
      (r) => `
      <article class="dish-card">
        <div class="dish-card-media" data-open-recipe="${escapeHtml(r.id)}">
          <img src="${escapeHtml(r.cover)}" alt="${escapeHtml(r.title)}" />
          <div class="dish-card-badges">
            <span class="glass-pill is-accent">Lv.${r.level}</span>
            <span class="glass-pill is-mint">${escapeHtml(r.dishCost)}</span>
          </div>
        </div>
        <div class="dish-card-body">
          <h3 class="dish-card-title" data-open-recipe="${escapeHtml(r.id)}">${escapeHtml(r.title)}</h3>
          <p class="dish-card-sub">${escapeHtml(r.subtitle)}</p>
          <div class="dish-card-foot">
            <span class="wb-hint">⏱ ${r.prepMinutes} 分钟 · ${escapeHtml(r.estimatedCost)}</span>
            <button class="btn btn-primary btn-sm" data-open-recipe="${escapeHtml(r.id)}" type="button">去做这道</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

/* ==========================================================================
   视图三：黄金万能酱汁实验室
   ========================================================================== */
function renderSauceLab() {
  const fmt = (n) => {
    const v = Math.round(n * sauceMultiplier * 10) / 10;
    return Number.isInteger(v) ? String(v) : String(v);
  };

  document.getElementById('sauceGrid').innerHTML = SAUCE_LAB_FORMULAS.map(
    (s) => `
    <article class="sauce-card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div>
          <h3 style="margin:0 0 4px; font-size:1.05rem; font-weight:800;">${escapeHtml(s.name)}</h3>
          <div class="wb-hint">${escapeHtml(s.tag)}</div>
        </div>
        <span class="ing-status-pill is-have">${escapeHtml(s.heat)}</span>
      </div>

      <div style="font-size:0.82rem; color:var(--accent); font-weight:700;">✨ ${escapeHtml(s.mood)}</div>

      <ul class="sauce-ratio-list">
        ${s.items
          .map(
            (it) =>
              `<li><span>${escapeHtml(it.name)}</span><strong>${fmt(it.amount)} ${escapeHtml(it.unit)}</strong></li>`
          )
          .join('')}
      </ul>

      <div style="font-size:0.8rem; color:var(--text-secondary); background:var(--bg-subtle); padding:10px 12px; border-radius:11px;">
        <strong>百搭食材：</strong>${escapeHtml(s.bestFor)}
      </div>

      <div style="font-size:0.78rem; color:var(--text-muted); margin-top:auto;">💡 ${escapeHtml(s.tip)}</div>

      <button class="btn btn-soft btn-sm" data-copy-sauce="${s.id}" type="button">📋 复制 ${sauceMultiplier} 人份配比</button>
    </article>
  `
  ).join('');
}

/* ==========================================================================
   视图四：治愈食记与少洗锅成就
   ========================================================================== */
function renderDiaryView() {
  const stats = computeKitchenStats(store);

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

  const favEl = document.getElementById('favoritesList');
  if (store.favorites.length === 0) {
    favEl.innerHTML = `<div class="wb-hint" style="padding:18px 0;">还没收藏食谱，点主推菜谱右上角「♡ 收藏」即可收入私房菜单。</div>`;
  } else {
    favEl.innerHTML = store.favorites
      .map(
        (f) => `
      <div class="diary-item">
        <div>
          <div style="font-weight:800; font-size:0.9rem;">${escapeHtml(f.title)}</div>
          <div class="wb-hint">Lv.${f.level} · ⏱ ${f.prepMinutes}分 · ${escapeHtml(f.dishCost)}</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-primary btn-sm" data-open-fav="${escapeHtml(f.id)}" type="button">去做</button>
          <button class="btn btn-ghost btn-sm" data-remove-fav="${escapeHtml(f.id)}" type="button">删</button>
        </div>
      </div>
    `
      )
      .join('');
  }

  const histEl = document.getElementById('cookedHistoryList');
  if (store.diary.length === 0) {
    histEl.innerHTML = `<div class="wb-hint" style="padding:18px 0;">做完一顿饭后点击「✅ 今晚做过了」，记录你的少洗锅治愈食记。</div>`;
  } else {
    histEl.innerHTML = store.diary
      .slice(0, 20)
      .map(
        (d) => `
      <div class="diary-item">
        <div>
          <div style="font-weight:800; font-size:0.9rem;">${escapeHtml(d.title)}</div>
          <div class="wb-hint">${escapeHtml(d.dateLabel)} · 少洗 ${d.potsSaved || 2} 口锅</div>
        </div>
        <button class="btn btn-ghost btn-sm" data-delete-diary="${escapeHtml(d.logId)}" type="button">移除</button>
      </div>
    `
      )
      .join('');
  }
}

/* ==========================================================================
   专注下厨模式（一步一卡 + 环形计时 + 语音播报）
   ========================================================================== */
function openFocusCookMode(startStepIndex = 0) {
  if (!activeEntry?.recipe) return;
  const r = activeEntry.recipe;
  cookState.stepIndex = Math.max(0, Math.min(startStepIndex, r.steps.length - 1));
  document.getElementById('cookOverlayTitle').textContent = r.title;
  document.getElementById('cookOverlayMeta').textContent = `Lv.${r.level} · ${r.dishCost} · ${activeServings} 人食`;
  renderFocusCookStep();
  document.getElementById('cookOverlay').classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeFocusCookMode() {
  stopTimer();
  stopSpeech();
  document.getElementById('cookOverlay').classList.remove('is-open');
  document.body.style.overflow = '';
}

function renderFocusCookStep() {
  const r = activeEntry.recipe;
  const steps = r.steps || [];
  const step = steps[cookState.stepIndex];
  if (!step) return;

  document.getElementById('cookStepKicker').textContent = `第 ${cookState.stepIndex + 1} / ${steps.length} 步`;
  document.getElementById('cookStepText').textContent = step.text;

  const tipEl = document.getElementById('cookStepTip');
  if (step.tip) {
    tipEl.style.display = 'block';
    tipEl.textContent = `💡 厨师贴士：${step.tip}`;
  } else {
    tipEl.style.display = 'none';
  }

  document.getElementById('cookPrevStepBtn').disabled = cookState.stepIndex === 0;
  const nextBtn = document.getElementById('cookNextStepBtn');
  if (cookState.stepIndex >= steps.length - 1) {
    nextBtn.textContent = `🎉 做完开吃！记录少洗 ${r.potsSaved || 2} 锅`;
    nextBtn.className = 'btn btn-mint';
  } else {
    nextBtn.textContent = '下一步 →';
    nextBtn.className = 'btn btn-primary';
  }

  // 自动同步当前步骤建议时长
  stopTimer();
  const mins = step.minutes > 0 ? step.minutes : 5;
  setTimerMinutes(mins, step.minutes > 0 ? `本步建议 ${mins} 分钟` : '自由倒计时');
}

function setTimerMinutes(minutes, label = '步骤倒计时') {
  stopTimer();
  cookState.totalSeconds = Math.max(60, minutes * 60);
  cookState.remainingSeconds = cookState.totalSeconds;
  document.getElementById('cookTimerLabel').textContent = label;
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const m = Math.floor(cookState.remainingSeconds / 60);
  const s = cookState.remainingSeconds % 60;
  document.getElementById('cookTimerDigits').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const ratio = cookState.totalSeconds > 0 ? cookState.remainingSeconds / cookState.totalSeconds : 1;
  const offset = RING_CIRCUMFERENCE * (1 - ratio);
  document.getElementById('timerRingFg').setAttribute('stroke-dashoffset', offset.toFixed(1));
  document.getElementById('cookTimerToggleBtn').textContent = cookState.running ? '⏸ 暂停' : '▶ 开始计时';
}

function toggleTimer() {
  if (cookState.running) {
    stopTimer();
    return;
  }
  if (cookState.remainingSeconds <= 0) {
    cookState.remainingSeconds = cookState.totalSeconds;
  }
  cookState.running = true;
  updateTimerDisplay();
  cookState.intervalId = setInterval(() => {
    cookState.remainingSeconds -= 1;
    if (cookState.remainingSeconds <= 0) {
      cookState.remainingSeconds = 0;
      stopTimer();
      playKitchenChime();
      showToast('🔔 叮咚！倒计时结束，可以掀锅啦！');
    }
    updateTimerDisplay();
  }, 1000);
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
  renderActiveRecipe();
}

function recordCookedMeal(recipe) {
  const now = new Date();
  const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const pots = recipe.potsSaved || 2;
  store.diary.unshift({
    logId: `log-${Date.now()}`,
    recipeId: recipe.id,
    title: recipe.title,
    level: recipe.level,
    potsSaved: pots,
    isFormula: Boolean(recipe.isFormula),
    dateLabel,
  });
  store.totalPotsSaved = (store.totalPotsSaved || 0) + pots;
  saveStore(store);
  updateHeaderBadges();
  playKitchenChime();
  showToast(`🎉 打卡成功！本顿少洗了 ${pots} 口锅，好好享用热饭吧！`);
}

async function openRecipeCardModal() {
  if (!activeEntry?.recipe) return;
  posterTheme = store.theme || 'light';
  document.querySelectorAll('#posterThemeSwitch .serving-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.posterTheme === posterTheme);
  });
  await refreshPosterPreview();
  document.getElementById('cardModal').classList.add('is-open');
}

async function refreshPosterPreview() {
  const r = activeEntry.recipe;
  const scaledRecipe = {
    ...r,
    ingredientDetails: (r.ingredientDetails || []).map((l) => scaleIngredientLine(l, activeServings)),
  };
  const dataUrl = await renderRecipeCardPng(scaledRecipe, {
    theme: posterTheme,
    servings: activeServings,
  });
  document.getElementById('cardPreviewImg').src = dataUrl;
  const dl = document.getElementById('downloadCardLink');
  dl.href = dataUrl;
  dl.download = `一锅治愈所-${r.title.slice(0, 12)}.png`;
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

  // 主题与雨夜白噪音
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    applyTheme(store.theme === 'dark' ? 'light' : 'dark');
    showToast(store.theme === 'dark' ? '已切换至深夜食堂暗色模式 🌙' : '已切换至瓷白小馆亮色模式 ☀️');
  });
  document.getElementById('ambientSoundBtn').addEventListener('click', (e) => {
    const playing = toggleKitchenAmbient();
    e.currentTarget.classList.toggle('is-on', playing);
    showToast(playing ? '🌧️ 已开启温柔雨夜下厨白噪音' : '已关闭下厨白噪音');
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
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
    showToast(`⚡ 已触发「${preset.title}」救命食谱！`);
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
    const item = chip.dataset.toggleIng;
    if (store.ingredients.includes(item)) {
      store.ingredients = store.ingredients.filter((i) => i !== item);
    } else {
      store.ingredients.push(item);
    }
    saveStore(store);
    renderWorkbench();
    runMatching();
  });

  document.getElementById('selectedTray').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-remove-ing]');
    if (!chip) return;
    const item = chip.dataset.removeIng;
    store.ingredients = store.ingredients.filter((i) => i !== item);
    store.customIngredients = store.customIngredients.filter((i) => i !== item);
    saveStore(store);
    renderWorkbench();
    runMatching();
  });

  document.getElementById('clearIngBtn').addEventListener('click', () => {
    store.ingredients = [];
    store.customIngredients = [];
    activeRescueId = null;
    saveStore(store);
    renderRescueStrip();
    renderWorkbench();
    runMatching();
  });

  document.getElementById('customIngForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('customIngInput');
    const items = input.value
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;
    items.forEach((it) => {
      if (!store.ingredients.includes(it)) store.ingredients.push(it);
      if (!store.customIngredients.includes(it)) store.customIngredients.push(it);
    });
    input.value = '';
    saveStore(store);
    renderWorkbench();
    runMatching();
    showToast(`已加入冰箱边角料：${items.join('、')}`);
  });

  document.getElementById('matchNowBtn').addEventListener('click', () => {
    runMatching();
    document.getElementById('recipeStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('forceFormulaBtn').addEventListener('click', () => {
    runMatching({ forceFormula: true });
    showToast('🧪 已为你即时生成专属「边角料万能公式」！');
  });

  document.getElementById('randomRescueBtn').addEventListener('click', () => {
    const pool = RECIPES.filter((r) => r.level <= store.level);
    const picked = pool[Math.floor(Math.random() * pool.length)] || RECIPES[0];
    selectRecipeIntoStudio(picked);
    showToast(`🎲 随机盲选救命：今晚就吃「${picked.title}」！`);
  });

  // 主推食谱卡片内事件委托
  document.getElementById('recipeStage').addEventListener('click', (e) => {
    if (e.target.closest('#stageFavBtn')) {
      toggleFavorite(activeEntry.recipe);
      return;
    }
    if (e.target.closest('#stageExportBtn')) {
      openRecipeCardModal();
      return;
    }
    if (e.target.closest('#enterFocusCookBtn')) {
      openFocusCookMode(0);
      return;
    }
    if (e.target.closest('#markCookedBtn')) {
      recordCookedMeal(activeEntry.recipe);
      return;
    }
    const srvBtn = e.target.closest('[data-servings]');
    if (srvBtn) {
      activeServings = Number(srvBtn.dataset.servings) || 1;
      renderActiveRecipe();
      return;
    }
    const swapBtn = e.target.closest('[data-swap-ing]');
    if (swapBtn) {
      const ing = swapBtn.dataset.swapIng;
      const swaps = INGREDIENT_SWAPS[ing];
      const box = document.getElementById('swapHintBox');
      if (swaps) {
        box.classList.add('is-visible');
        box.textContent = `🔄 家里没有「${ing}」？可以直接用：${swaps.join(' / ')} 代替，一样超好吃！`;
      } else {
        box.classList.add('is-visible');
        box.textContent = `💡 没有「${ing}」可以直接省略，或点左侧「🧪 边角料万能公式」按现有食材重排！`;
      }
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
    const timerTrigger = e.target.closest('[data-step-timer-idx]');
    if (timerTrigger) {
      openFocusCookMode(Number(timerTrigger.dataset.stepTimerIdx) || 0);
      toggleTimer();
    }
  });

  // 备选卡片点击
  document.getElementById('altGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-alt]');
    if (!btn || !currentMatchBundle) return;
    const found = currentMatchBundle.alternatives.find((a) => a.recipe.id === btn.dataset.pickAlt);
    if (found) {
      activeEntry = found;
      checkedSteps.clear();
      renderActiveRecipe();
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
    const b = e.target.closest('[data-cat-level]');
    if (!b) return;
    catalogFilters.level = b.dataset.catLevel;
    renderCatalog();
  });
  document.getElementById('catalogMoodFilters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat-mood]');
    if (!b) return;
    catalogFilters.mood = b.dataset.catMood;
    renderCatalog();
  });
  document.getElementById('catalogGrid').addEventListener('click', (e) => {
    const el = e.target.closest('[data-open-recipe]');
    if (!el) return;
    const r = RECIPES.find((x) => x.id === el.dataset.openRecipe);
    if (r) selectRecipeIntoStudio(r);
  });

  // 酱汁实验室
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
    const b = e.target.closest('[data-copy-sauce]');
    if (!b) return;
    const s = SAUCE_LAB_FORMULAS.find((x) => x.id === b.dataset.copySauce);
    if (!s) return;
    const fmt = (n) => {
      const v = Math.round(n * sauceMultiplier * 10) / 10;
      return Number.isInteger(v) ? String(v) : String(v);
    };
    const text = `🧪 【${s.name}（${sauceMultiplier}人份）】\n` +
      s.items.map((it) => `• ${it.name}：${fmt(it.amount)} ${it.unit}`).join('\n') +
      `\n💡 贴士：${s.tip}`;
    copyText(text, `已复制「${s.name}」${sauceMultiplier}人份配比！`);
  });

  // 食记与收藏事件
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
    }
  });
  document.getElementById('cookedHistoryList').addEventListener('click', (e) => {
    const del = e.target.closest('[data-delete-diary]');
    if (!del) return;
    store.diary = store.diary.filter((d) => d.logId !== del.dataset.deleteDiary);
    store.totalPotsSaved = store.diary.reduce((acc, d) => acc + (d.potsSaved || 1), 0);
    saveStore(store);
    updateHeaderBadges();
    renderDiaryView();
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
    showToast('💾 已导出治愈食记与收藏备份');
  });
  const importInput = document.getElementById('importKitchenFile');
  document.getElementById('importKitchenBtn').addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      store = parseKitchenBackup(await file.text());
      saveStore(store);
      applyTheme(store.theme);
      updateHeaderBadges();
      renderWorkbench();
      renderDiaryView();
      showToast('📂 备份恢复成功！');
    } catch {
      showToast('备份文件格式不正确');
    } finally {
      importInput.value = '';
    }
  });

  // 专注下厨全屏层事件
  document.getElementById('closeCookOverlayBtn').addEventListener('click', closeFocusCookMode);
  document.getElementById('cookVoiceBtn').addEventListener('click', () => {
    const step = activeEntry?.recipe?.steps?.[cookState.stepIndex];
    if (!step) return;
    const ok = speakStepText(`第${cookState.stepIndex + 1}步，${step.text}`);
    showToast(ok ? '🔊 正在语音播报当前步骤…' : '当前浏览器不支持语音播报');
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
      renderActiveRecipe();
    } else {
      cookState.stepIndex += 1;
      renderFocusCookStep();
    }
  });
  document.getElementById('cookTimerToggleBtn').addEventListener('click', toggleTimer);
  document.getElementById('cookTimerResetBtn').addEventListener('click', () => {
    stopTimer();
    cookState.remainingSeconds = cookState.totalSeconds;
    updateTimerDisplay();
  });
  document.getElementById('cookChimeTestBtn').addEventListener('click', () => {
    playKitchenChime();
    showToast('🔔 温和风铃提示音');
  });
  document.querySelectorAll('[data-timer-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = Number(btn.dataset.timerPreset);
      setTimerMinutes(m, `快捷 ${m} 分钟`);
    });
  });

  // PNG 菜谱卡弹窗事件
  document.getElementById('closeCardModalBtn').addEventListener('click', () => {
    document.getElementById('cardModal').classList.remove('is-open');
  });
  document.getElementById('cardModal').addEventListener('click', (e) => {
    if (e.target.id === 'cardModal') e.target.classList.remove('is-open');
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
  document.getElementById('copyRecipeTextBtn').addEventListener('click', () => {
    const r = activeEntry.recipe;
    const text = [
      `🍲 【一锅治愈所】${r.title}`,
      `Lv.${r.level} · ${r.dishCost} · ⏱ ${r.prepMinutes} 分钟 · ${activeServings} 人食`,
      `“${r.healingQuote}”`,
      '',
      '🥬 食材：',
      ...(r.ingredientDetails || []).map((l) => `• ${scaleIngredientLine(l, activeServings)}`),
      r.sauceFormula ? `\n🧪 酱汁：${r.sauceFormula}` : '',
      '\n🍳 步骤：',
      ...(r.steps || []).map((st, i) => `${i + 1}. ${st.text}`),
    ].join('\n');
    copyText(text, '已复制完整纯文本食谱 📋');
  });

  // 全局快捷键：Esc 关闭弹窗/下厨层，/ 或 Cmd+K 跳去搜索菜谱库
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('cardModal').classList.remove('is-open');
      if (document.getElementById('cookOverlay').classList.contains('is-open')) {
        closeFocusCookMode();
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

function init() {
  applyTheme(store.theme);
  updateHeaderBadges();
  renderRescueStrip();
  renderWorkbench();
  runMatching();
  bindEvents();
}

init();
