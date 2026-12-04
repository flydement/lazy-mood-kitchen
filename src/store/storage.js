/**
 * 本地治愈食记、收藏、主题与成就统计存储引擎（v3.5）
 * 兼容旧版 v1/v3 localStorage 数据并平滑升级
 */

const STORAGE_KEY = 'lazy_mood_kitchen_v3';
const LEGACY_KEYS = ['lazy_mood_kitchen_v1', 'lazy_kitchen_state_v1'];

const DEFAULT_STATE = {
  theme: 'light', // 'light' (瓷白小馆) | 'dark' (深夜食堂)
  level: 2,
  moods: ['soup'],
  ingredients: [],
  customIngredients: [],
  servings: 1,
  ambientMode: 'rain', // 'rain' | 'simmer' | 'hearth'
  ambientVolume: 0.65,
  favorites: [], // array of recipe objects
  diary: [], // array of cooked log entries
  totalPotsSaved: 0,
  legacyPotsOffset: 0,
};

function sanitizeStore(parsed) {
  const base = structuredClone(DEFAULT_STATE);
  if (!parsed || typeof parsed !== 'object') return base;

  const diary = Array.isArray(parsed.diary) ? parsed.diary : [];
  const diaryPots = diary.reduce((acc, d) => acc + (Number(d.potsSaved) || 1), 0);
  const savedTotal = Number(parsed.totalPotsSaved) || 0;
  // 若旧版数据只有 totalPotsSaved 而无对应 diary 明细，保留为 legacyPotsOffset，避免删除食记时数据错乱
  const legacyPotsOffset =
    typeof parsed.legacyPotsOffset === 'number'
      ? Math.max(0, parsed.legacyPotsOffset)
      : Math.max(0, savedTotal - diaryPots);

  const lvl = Number(parsed.level);
  const srv = Number(parsed.servings);
  const vol = Number(parsed.ambientVolume);

  return {
    ...base,
    ...parsed,
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    level: lvl >= 1 && lvl <= 4 ? lvl : 2,
    moods: Array.isArray(parsed.moods) ? parsed.moods : ['soup'],
    ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
    customIngredients: Array.isArray(parsed.customIngredients) ? parsed.customIngredients : [],
    servings: srv >= 1 && srv <= 3 ? srv : 1,
    ambientMode: ['rain', 'simmer', 'hearth'].includes(parsed.ambientMode) ? parsed.ambientMode : 'rain',
    ambientVolume: Number.isFinite(vol) ? Math.max(0.1, Math.min(1, vol)) : 0.65,
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    diary,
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
  const dishMinutesSaved = totalPotsSaved * 6; // 每少洗 1 口锅平均省 6 分钟
  const takeoutMoneySaved = diary.reduce(
    (acc, d) => acc + (Number(d.savedYuan) > 0 ? Number(d.savedYuan) : 28),
    0
  );
  const lv1Cooked = diary.filter((d) => d.level === 1).length;
  const formulaUsed =
    diary.filter((d) => d.isFormula).length +
    (store.favorites || []).filter((f) => f.isFormula).length;

  return {
    totalCooked,
    totalPotsSaved,
    dishMinutesSaved,
    takeoutMoneySaved,
    lv1Cooked,
    formulaUsed,
    favoritesCount: (store.favorites || []).length,
  };
}

export function getUnlockedBadgeIds(stats, badges) {
  return new Set(badges.filter((b) => b.check(stats)).map((b) => b.id));
}

export function exportKitchenBackup(store) {
  return JSON.stringify(
    {
      app: 'lazy-mood-kitchen',
      version: 3.5,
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
