/**
 * 本地治愈食记、收藏、主题与成就统计存储引擎（v3.0）
 * 兼容旧版 v1 localStorage 数据并平滑升级
 */

const STORAGE_KEY = 'lazy_mood_kitchen_v3';
const LEGACY_KEYS = ['lazy_mood_kitchen_v1', 'lazy_kitchen_state_v1'];

const DEFAULT_STATE = {
  theme: 'light', // 'light' (瓷白小馆) | 'dark' (深夜食堂)
  level: 2,
  moods: ['soup'],
  ingredients: [],
  customIngredients: [],
  favorites: [], // array of recipe objects
  diary: [], // array of cooked log entries
  totalPotsSaved: 0,
};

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
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      moods: Array.isArray(parsed.moods) ? parsed.moods : ['soup'],
      ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
      customIngredients: Array.isArray(parsed.customIngredients) ? parsed.customIngredients : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
      totalPotsSaved: Number(parsed.totalPotsSaved) || 0,
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('保存状态失败:', err);
  }
}

export function computeKitchenStats(store) {
  const diary = store.diary || [];
  const totalCooked = diary.length;
  const totalPotsSaved = store.totalPotsSaved || diary.reduce((acc, d) => acc + (d.potsSaved || 1), 0);
  const dishMinutesSaved = totalPotsSaved * 6; // 每少洗1口锅平均省6分钟
  const takeoutMoneySaved = totalCooked * 28; // 每自己做一顿平均省¥28外卖钱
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

export function exportKitchenBackup(store) {
  return JSON.stringify(
    {
      app: 'lazy-mood-kitchen',
      version: 3,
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
  return {
    ...structuredClone(DEFAULT_STATE),
    ...src,
    favorites: Array.isArray(src.favorites) ? src.favorites : [],
    diary: Array.isArray(src.diary) ? src.diary : [],
    totalPotsSaved: Number(src.totalPotsSaved) || 0,
  };
}
