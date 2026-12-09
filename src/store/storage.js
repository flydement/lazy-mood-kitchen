/**
 * 本地治愈食记、收藏、主题、饮食偏好、买菜清单、周计划与成就统计存储引擎（v5.0）
 * 兼容旧版 v1/v3/v4 localStorage 数据并平滑升级
 */

const STORAGE_KEY = 'lazy_mood_kitchen_v3';
const LEGACY_KEYS = ['lazy_mood_kitchen_v1', 'lazy_kitchen_state_v1'];

const DEFAULT_STATE = {
  theme: 'light', // 'light' (瓷白小馆) | 'dark' (深夜食堂)
  level: 2,
  moods: ['soup'],
  filters: [], // e.g. ['no_spicy', 'vegetarian', 'low_cal', 'no_microwave', 'under_10min']
  ingredients: [],
  customIngredients: [],
  servings: 1,
  ambientMode: 'rain', // 'rain' | 'simmer' | 'hearth'
  ambientVolume: 0.65,
  favorites: [], // array of recipe objects
  diary: [], // array of cooked log entries
  shoppingList: [], // array of { id, name, fromRecipe, checked }
  weeklyPlan: [], // array of 7 recipe IDs for Mon–Sun
  lockedPlanDays: [], // array of day indices 0..6 locked from regeneration
  planMaxLevel: null, // optional override 1..4 for weekly plan
  customRecipes: [], // user-created private lazy recipes
  totalPotsSaved: 0,
  legacyPotsOffset: 0,
};

const VALID_FILTERS = new Set(['no_spicy', 'vegetarian', 'low_cal', 'no_microwave', 'under_10min']);

function sanitizeStore(parsed) {
  const base = structuredClone(DEFAULT_STATE);
  if (!parsed || typeof parsed !== 'object') return base;

  const diary = Array.isArray(parsed.diary) ? parsed.diary : [];
  const diaryPots = diary.reduce((acc, d) => acc + (Number(d.potsSaved) || 1), 0);
  const savedTotal = Number(parsed.totalPotsSaved) || 0;
  const legacyPotsOffset =
    typeof parsed.legacyPotsOffset === 'number'
      ? Math.max(0, parsed.legacyPotsOffset)
      : Math.max(0, savedTotal - diaryPots);

  const lvl = Number(parsed.level);
  const srv = Number(parsed.servings);
  const vol = Number(parsed.ambientVolume);

  const shoppingList = Array.isArray(parsed.shoppingList)
    ? parsed.shoppingList
        .filter((it) => it && typeof it.name === 'string' && it.name.trim())
        .map((it) => ({
          id: String(it.id || `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
          name: it.name.trim(),
          fromRecipe: String(it.fromRecipe || ''),
          checked: Boolean(it.checked),
        }))
    : [];

  return {
    ...base,
    ...parsed,
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    level: lvl >= 1 && lvl <= 4 ? lvl : 2,
    moods: Array.isArray(parsed.moods) ? parsed.moods : ['soup'],
    filters: Array.isArray(parsed.filters)
      ? parsed.filters.filter((f) => VALID_FILTERS.has(f))
      : [],
    ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
    customIngredients: Array.isArray(parsed.customIngredients) ? parsed.customIngredients : [],
    servings: srv >= 1 && srv <= 3 ? srv : 1,
    ambientMode: ['rain', 'simmer', 'hearth'].includes(parsed.ambientMode) ? parsed.ambientMode : 'rain',
    ambientVolume: Number.isFinite(vol) ? Math.max(0.1, Math.min(1, vol)) : 0.65,
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    diary,
    shoppingList,
    weeklyPlan: Array.isArray(parsed.weeklyPlan)
      ? parsed.weeklyPlan.filter((id) => typeof id === 'string' && id.trim()).slice(0, 7)
      : [],
    lockedPlanDays: Array.isArray(parsed.lockedPlanDays)
      ? [...new Set(parsed.lockedPlanDays.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))]
      : [],
    planMaxLevel:
      Number(parsed.planMaxLevel) >= 1 && Number(parsed.planMaxLevel) <= 4
        ? Number(parsed.planMaxLevel)
        : null,
    customRecipes: Array.isArray(parsed.customRecipes)
      ? parsed.customRecipes.filter((r) => r && r.id && r.title)
      : [],
    legacyPotsOffset,
    totalPotsSaved: diaryPots + legacyPotsOffset,
  };
}

export function loadStore() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const oldKey of LEGACY_KEYS) {
        const legacy = localStorage.getItem(oldKey);
        if (legacy) {
          raw = legacy;
          break;
        }
      }
    }
    if (!raw) return structuredClone(DEFAULT_STATE);
    return sanitizeStore(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveStore(store) {
  try {
    const diaryPots = (store.diary || []).reduce((acc, d) => acc + (Number(d.potsSaved) || 1), 0);
    store.totalPotsSaved = diaryPots + (Number(store.legacyPotsOffset) || 0);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('保存状态失败:', err);
  }
}

export function computeKitchenStats(store) {
  const diary = store.diary || [];
  const totalCooked = diary.length;
  const diaryPots = diary.reduce((acc, d) => acc + (Number(d.potsSaved) || 1), 0);
  const totalPotsSaved = diaryPots + (Number(store.legacyPotsOffset) || 0);
  const dishMinutesSaved = totalPotsSaved * 6;
  const takeoutMoneySaved = diary.reduce(
    (acc, d) => acc + (Number(d.savedYuan) > 0 ? Number(d.savedYuan) : 28),
    0
  );
  const lv1Cooked = diary.filter((d) => d.level === 1).length;
  const formulaUsed =
    diary.filter((d) => d.isFormula).length +
    (store.favorites || []).filter((f) => f.isFormula).length;
  const airfryerCount =
    diary.filter((d) => String(d.recipeId || '').startsWith('airfryer-') || String(d.title || '').includes('空气炸锅')).length +
    (store.favorites || []).filter((f) => String(f.id || '').startsWith('airfryer-') || String(f.title || '').includes('空气炸锅')).length;
  const hasWeeklyPlan = Array.isArray(store.weeklyPlan) && store.weeklyPlan.length >= 7;

  const levelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const cookedByRecipe = {};
  diary.forEach((d) => {
    if (d.level >= 1 && d.level <= 4) levelCounts[d.level] += 1;
    if (d.recipeId) cookedByRecipe[d.recipeId] = (cookedByRecipe[d.recipeId] || 0) + 1;
  });
  const distinctLevels = Object.values(levelCounts).filter((n) => n > 0).length;

  return {
    totalCooked,
    totalPotsSaved,
    dishMinutesSaved,
    takeoutMoneySaved,
    lv1Cooked,
    airfryerCount,
    hasWeeklyPlan,
    formulaUsed,
    distinctLevels,
    levelCounts,
    cookedByRecipe,
    favoritesCount: (store.favorites || []).length,
    uncheckedShoppingCount: (store.shoppingList || []).filter((i) => !i.checked).length,
  };
}

export function getUnlockedBadgeIds(stats, badges) {
  return new Set(badges.filter((b) => b.check(stats)).map((b) => b.id));
}

export function exportKitchenBackup(store) {
  return JSON.stringify(
    {
      app: 'lazy-mood-kitchen',
      version: 5.5,
      exportedAt: new Date().toISOString(),
      data: store,
    },
    null,
    2
  );
}

export function parseKitchenBackup(rawText) {
  const parsed = JSON.parse(rawText);
  const src = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!src || typeof src !== 'object') throw new Error('无效备份文件');
  return sanitizeStore(src);
}
