/**
 * 本地治愈食记、收藏、主题、饮食偏好、买菜清单、周计划、星级评价、菜谱改良小记、快过期急救与每日热量预算存储引擎（v8.0）
 * 兼容旧版 v1/v3/v4/v5/v6/v7 localStorage 数据并平滑升级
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
  expiringIngredients: [], // priority ingredients marked as "快过期优先消耗"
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
  recipeRatings: {}, // { [recipeId]: 1..5 }
  recipeNotes: {}, // { [recipeId]: '我的独家改良小记' }
  dailyKcalGoal: 1800, // daily calorie target for diary tracker
  cookedDates: [], // array of 'YYYY-MM-DD' strings
  totalPotsSaved: 0,
  legacyPotsOffset: 0,
};

const VALID_FILTERS = new Set(['no_spicy', 'vegetarian', 'low_cal', 'no_microwave', 'under_10min']);
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function toLocalDateKey(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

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

  const recipeRatings = {};
  if (parsed.recipeRatings && typeof parsed.recipeRatings === 'object') {
    Object.entries(parsed.recipeRatings).forEach(([k, v]) => {
      const n = Math.round(Number(v));
      if (k && Number.isInteger(n) && n >= 1 && n <= 5) {
        recipeRatings[String(k)] = n;
      }
    });
  }

  const cookedDatesSet = new Set();
  if (Array.isArray(parsed.cookedDates)) {
    parsed.cookedDates.forEach((d) => {
      if (typeof d === 'string' && DATE_KEY_RE.test(d)) cookedDatesSet.add(d);
    });
  }
  diary.forEach((entry) => {
    if (entry?.dateKey && DATE_KEY_RE.test(entry.dateKey)) {
      cookedDatesSet.add(entry.dateKey);
    } else if (entry?.timestamp) {
      const dk = toLocalDateKey(entry.timestamp);
      if (dk) cookedDatesSet.add(dk);
    }
  });

  const ingredients = Array.isArray(parsed.ingredients) ? parsed.ingredients : [];
  const ingSet = new Set(ingredients);
  const expiringIngredients = Array.isArray(parsed.expiringIngredients)
    ? [...new Set(parsed.expiringIngredients.filter((x) => typeof x === 'string' && ingSet.has(x)))]
    : [];

  const recipeNotes = {};
  if (parsed.recipeNotes && typeof parsed.recipeNotes === 'object') {
    Object.entries(parsed.recipeNotes).forEach(([k, v]) => {
      const trimmed = String(v || '').trim().slice(0, 140);
      if (k && trimmed) recipeNotes[String(k)] = trimmed;
    });
  }

  return {
    ...base,
    ...parsed,
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    level: lvl >= 1 && lvl <= 4 ? lvl : 2,
    moods: Array.isArray(parsed.moods) ? parsed.moods : ['soup'],
    filters: Array.isArray(parsed.filters)
      ? parsed.filters.filter((f) => VALID_FILTERS.has(f))
      : [],
    ingredients,
    customIngredients: Array.isArray(parsed.customIngredients) ? parsed.customIngredients : [],
    expiringIngredients,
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
    recipeRatings,
    recipeNotes,
    dailyKcalGoal:
      Number.isFinite(Number(parsed.dailyKcalGoal)) && Number(parsed.dailyKcalGoal) >= 1000 && Number(parsed.dailyKcalGoal) <= 4000
        ? Math.round(Number(parsed.dailyKcalGoal))
        : 1800,
    cookedDates: [...cookedDatesSet].sort(),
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

function computeStreakAndHeatmap(diary, cookedDates) {
  const dateCounts = {};
  const dateKcals = {};
  const dateProteins = {};
  (cookedDates || []).forEach((dk) => {
    if (DATE_KEY_RE.test(dk)) dateCounts[dk] = Math.max(dateCounts[dk] || 0, 1);
  });
  (diary || []).forEach((d) => {
    const dk =
      d?.dateKey && DATE_KEY_RE.test(d.dateKey)
        ? d.dateKey
        : d?.timestamp
          ? toLocalDateKey(d.timestamp)
          : '';
    if (dk) {
      dateCounts[dk] = (dateCounts[dk] || 0) + 1;
      dateKcals[dk] = (dateKcals[dk] || 0) + (Number(d.kcal) > 0 ? Number(d.kcal) : 420);
      dateProteins[dk] = (dateProteins[dk] || 0) + (Number(d.protein) > 0 ? Number(d.protein) : 20);
    }
  });

  const sortedDays = Object.keys(dateCounts).sort();
  let longestStreak = 0;
  let run = 0;
  let prevMs = null;

  for (const dk of sortedDays) {
    const [y, m, d] = dk.split('-').map(Number);
    const ms = Date.UTC(y, m - 1, d);
    if (prevMs !== null && ms - prevMs === 86400000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevMs = ms;
  }

  const today = new Date();
  const todayKey = toLocalDateKey(today);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  let currentStreak = 0;
  let cursor = null;
  if (dateCounts[todayKey]) {
    cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  } else if (dateCounts[yesterdayKey]) {
    cursor = yesterday;
  }
  while (cursor) {
    const key = toLocalDateKey(cursor);
    if (dateCounts[key]) {
      currentStreak += 1;
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
    } else {
      break;
    }
  }

  const last14DaysActivity = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const dateKey = toLocalDateKey(dt);
    last14DaysActivity.push({
      dateKey,
      shortLabel: `${dt.getMonth() + 1}/${dt.getDate()}`,
      count: dateCounts[dateKey] || 0,
      kcal: dateKcals[dateKey] || 0,
      isToday: offset === 0,
    });
  }

  return {
    currentStreak,
    longestStreak,
    last14DaysActivity,
    todayKcal: dateKcals[todayKey] || 0,
    todayProtein: dateProteins[todayKey] || 0,
    todayCookedCount: dateCounts[todayKey] || 0,
  };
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
  const customRecipesCount = Array.isArray(store.customRecipes) ? store.customRecipes.length : 0;
  const ratedCount = store.recipeRatings ? Object.keys(store.recipeRatings).length : 0;
  const notesCount = store.recipeNotes ? Object.keys(store.recipeNotes).length : 0;
  const expiringRescueCount = diary.filter((d) => Boolean(d.rescuedExpiring)).length;
  const quickUnder10Cooked = diary.filter((d) => Number(d.prepMinutes || 0) > 0 && Number(d.prepMinutes) <= 10).length;

  const levelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const cookedByRecipe = {};
  diary.forEach((d) => {
    if (d.level >= 1 && d.level <= 4) levelCounts[d.level] += 1;
    if (d.recipeId) cookedByRecipe[d.recipeId] = (cookedByRecipe[d.recipeId] || 0) + 1;
  });
  const distinctLevels = Object.values(levelCounts).filter((n) => n > 0).length;
  const distinctRecipesCooked = Object.keys(cookedByRecipe).length;

  const {
    currentStreak,
    longestStreak,
    last14DaysActivity,
    todayKcal,
    todayProtein,
    todayCookedCount,
  } = computeStreakAndHeatmap(diary, store.cookedDates || []);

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
    distinctRecipesCooked,
    quickUnder10Cooked,
    levelCounts,
    cookedByRecipe,
    customRecipesCount,
    ratedCount,
    notesCount,
    expiringRescueCount,
    currentStreak,
    longestStreak,
    last14DaysActivity,
    todayKcal,
    todayProtein,
    todayCookedCount,
    dailyKcalGoal: Number(store.dailyKcalGoal) || 1800,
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
      version: 8.0,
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
