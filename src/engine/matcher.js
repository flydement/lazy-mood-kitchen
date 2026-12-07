import {
  LAZY_LEVELS,
  MOODS,
  INGREDIENT_CATEGORIES,
  INGREDIENT_ALIASES,
  RECIPES,
  recipeMatchesFilters,
} from '../data/catalog.js';

const ALL_CATALOG_INGREDIENTS = new Set(
  INGREDIENT_CATEGORIES.flatMap((cat) => cat.items)
);

const SAUCE_ITEMS = new Set(INGREDIENT_CATEGORIES[4]?.items || []);

const SAUCE_PRESETS = {
  soup: {
    name: '暖胃鲜汤底',
    ratio: '生抽 1 勺 + 蚝油 半勺 + 几滴香油 + 一撮白胡椒粉 + 热水 350ml',
    quotePrefix: '外面再冷、再忙，先用一碗热气腾腾的鲜汤把紧绷的胃捂暖',
  },
  crispy: {
    name: '焦香椒盐脆汁',
    ratio: '生抽 1 勺 + 少许黑胡椒/孜然 + 一点点蜂蜜或番茄酱',
    quotePrefix: '咬下去听见酥脆声的那一秒，今天积攒的烦躁也会跟着碎掉',
  },
  bold: {
    name: '重口唤醒酸辣汁',
    ratio: '生抽 1.5 勺 + 陈醋 1 勺 + 蚝油 半勺 + 老干妈/辣酱 1 勺 + 白糖 半勺',
    quotePrefix: '没什么疲惫是一口浓郁酸辣鲜香叫不醒的',
  },
  gentle: {
    name: '清润原味鲜汁',
    ratio: '生抽 1 勺 + 少许盐 + 半勺香油 + 温水 2 勺',
    quotePrefix: '不需要复杂调味，温和顺口的一餐最懂得安抚疲惫的肠胃',
  },
  carb: {
    name: '碳水放纵浓香汁',
    ratio: '生抽 1.5 勺 + 蚝油 1 勺 + 黄油/芝士或老干妈 1 份 + 温水 2 勺',
    quotePrefix: '深夜允许自己被热乎乎的碳水拥抱一次，快乐比克制更重要',
  },
  fresh: {
    name: '清爽解腻葱姜醋汁',
    ratio: '生抽 1.5 勺 + 陈醋 1.5 勺 + 葱蒜末 + 半勺香油 + 白糖 半勺',
    quotePrefix: '用清脆爽口的味道给今天按个轻盈的暂停键',
  },
};

const COLD_FRIENDLY_KEYWORDS = ['黄瓜', '嫩豆腐', '生菜', '皮蛋', '粉丝', '小番茄', '圣女果', '蟹柳', '木耳', '海带', '金针菇'];

/**
 * 解析并标准化用户输入的食材名（支持中文常见别名与口语量词剥离）
 */
export function resolveIngredientInput(raw) {
  const original = String(raw || '').trim();
  if (!original) {
    return { canonical: '', isCatalog: false, original: '', mapped: false };
  }

  if (ALL_CATALOG_INGREDIENTS.has(original)) {
    return { canonical: original, isCatalog: true, original, mapped: false };
  }

  if (INGREDIENT_ALIASES[original]) {
    const canonical = INGREDIENT_ALIASES[original];
    return { canonical, isCatalog: ALL_CATALOG_INGREDIENTS.has(canonical), original, mapped: true };
  }

  // 尝试去除口语前置量词（如「两颗西红柿」「半盒豆腐」「一把青菜」）
  const stripped = original
    .replace(/^(半|一|两|二|三|四|几|一小|一大|少许|一点|一点点|剩余|剩下的|昨晚的|隔夜的?)/, '')
    .replace(/^(根|个|颗|把|盒|块|片|只|碗|棵|袋|包|张|瓣|朵|勺)/, '')
    .trim();

  if (stripped && stripped !== original) {
    if (ALL_CATALOG_INGREDIENTS.has(stripped)) {
      return { canonical: stripped, isCatalog: true, original, mapped: true };
    }
    if (INGREDIENT_ALIASES[stripped]) {
      const canonical = INGREDIENT_ALIASES[stripped];
      return { canonical, isCatalog: ALL_CATALOG_INGREDIENTS.has(canonical), original, mapped: true };
    }
  }

  return { canonical: original, isCatalog: false, original, mapped: false };
}

export function normalizeIngredient(raw) {
  return resolveIngredientInput(raw).canonical;
}

/**
 * 解析菜谱估算成本字符串（如 "约 ¥14"、"约 ¥0-8（清冰箱）"）为数值（元）
 */
export function parseDishCost(estimatedCost) {
  const str = String(estimatedCost || '');
  const rangeMatch = str.match(/(\d+(?:\.\d+)?)\s*[-–~]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    return Math.round((Number(rangeMatch[1]) + Number(rangeMatch[2])) / 2);
  }
  const singleMatch = str.match(/(\d+(?:\.\d+)?)/);
  if (singleMatch) {
    return Math.round(Number(singleMatch[1]));
  }
  return 8;
}

/**
 * 对比点一次普通外卖（基准 ¥36）的估算节省金额
 */
export function estimateTakeoutSavings(estimatedCost, takeoutBaseline = 36) {
  const cost = typeof estimatedCost === 'number' ? estimatedCost : parseDishCost(estimatedCost);
  return Math.max(12, Math.round(takeoutBaseline - cost));
}

function isSauceLike(item) {
  if (SAUCE_ITEMS.has(item)) return true;
  return /(酱|醋|油|胡椒|咖喱|盐|糖|料酒|孜然|辣椒面|五香粉|花椒|腐乳|蜂蜜)/.test(item);
}

function classifyLeftovers(allIngredients) {
  const groups = {
    protein: [],
    carb: [],
    veggie: [],
    cookedLeftover: [],
    sauce: [],
  };

  const carbKeywords = ['饭', '面', '粉', '吐司', '馒头', '年糕', '土豆', '红薯', '南瓜', '山药', '饺', '馄饨', '乌冬', '面包', '饼', '燕麦', '玉米', '魔芋'];
  const proteinKeywords = ['蛋', '豆腐', '肉', '牛', '羊', '鸡', '猪', '鸭', '虾', '鱼', '培根', '肠', '蟹', '芝士', '千张', '腐竹', '奶', '豆浆', '丸', '金枪鱼'];
  const cookedKeywords = ['剩的', '昨晚', '卤', '烤鸭', '烧鹅', '炸鸡', '熟', '排骨', '红烧', '叉烧', '腊肠', '罐头'];

  allIngredients.forEach((raw) => {
    const item = String(raw || '').trim();
    if (!item) return;
    if (isSauceLike(item)) {
      groups.sauce.push(item);
    } else if (cookedKeywords.some((k) => item.includes(k))) {
      groups.cookedLeftover.push(item);
    } else if (carbKeywords.some((k) => item.includes(k))) {
      groups.carb.push(item);
    } else if (proteinKeywords.some((k) => item.includes(k))) {
      groups.protein.push(item);
    } else {
      groups.veggie.push(item);
    }
  });
  return groups;
}

function pickFormulaCover(level, activeMood, isColdDish = false) {
  if (isColdDish) return 'assets/dish_noodle_bowl.jpg';
  if (activeMood === 'soup') return 'assets/dish_hot_soup.jpg';
  if (activeMood === 'crispy') return 'assets/dish_pan_fried.jpg';
  if (level === 1 && activeMood === 'carb') return 'assets/dish_baked_rice.jpg';
  if (level === 1) return 'assets/dish_microwave_egg.jpg';
  if (activeMood === 'bold') return 'assets/dish_noodle_bowl.jpg';
  return 'assets/dish_onepot_rice.jpg';
}

/**
 * 情绪边角料万能公式引擎：任意残菜组合都能生成靠谱可执行的一锅料理
 */
export function generateLeftoverFormula({
  level = 2,
  moods = [],
  ingredients = [],
  customIngredients = [],
  filters = [],
}) {
  const noSpicy = filters.includes('no_spicy');
  const noMicrowave = filters.includes('no_microwave');
  const rawMood = moods[0] || (level === 1 ? 'gentle' : 'carb');
  const activeMood = noSpicy && rawMood === 'bold' ? 'fresh' : rawMood;
  const sauce = SAUCE_PRESETS[activeMood] || SAUCE_PRESETS.gentle;
  const lvlInfo = LAZY_LEVELS.find((l) => l.level === level) || LAZY_LEVELS[1];

  const allFoods = ingredients.filter((item) => !isSauceLike(item));
  const groups = classifyLeftovers(ingredients);

  const featured = [
    ...groups.cookedLeftover,
    ...groups.protein,
    ...groups.veggie,
    ...groups.carb,
  ].slice(0, 3);

  const leadName = featured.length > 0 ? featured.join(' × ') : '冰箱清仓盲盒';
  const hasCarb = groups.carb.length > 0;
  const hasCooked = groups.cookedLeftover.length > 0;

  // 判断 Lv.1 是否更适合免开火凉拌（如选了「清爽解腻」「无微波炉」或全是适合凉拌的食材）
  const isColdSalad =
    level === 1 &&
    (noMicrowave ||
      activeMood === 'fresh' ||
      (featured.length > 0 &&
        featured.every((item) => COLD_FRIENDLY_KEYWORDS.some((k) => item.includes(k))) &&
        featured.some((item) => item.includes('黄瓜') || item.includes('生菜'))));

  let title = '';
  let subtitle = '';
  if (isColdSalad) {
    title = `免开火清爽凉拌 · ${leadName}解腻碗`;
    subtitle = `零油烟凉拌万能公式 · 只需 1 只大碗与「${sauce.name}」`;
  } else if (level === 1) {
    title = `微波炉一碗闷 · ${leadName}治愈碗`;
    subtitle = `免开火万能公式 · 只需 1 只大碗与「${sauce.name}」`;
  } else if (level === 2) {
    title = activeMood === 'soup'
      ? `一锅鲜汤煮 · ${leadName}暖锅`
      : `一锅焖煮 · ${leadName}懒人盖锅`;
    subtitle = `只洗 1 口锅万能公式 · ${hasCarb ? '主食配菜一锅出' : '连汤带菜端锅直吃'}`;
  } else if (level === 3) {
    title = `平底锅快手焦香 · ${leadName}`;
    subtitle = `10 分钟不粘锅万能公式 · 逼出边角料的锅气香气`;
  } else {
    title = `深夜小馆犒劳锅 · ${leadName}`;
    subtitle = `15 分钟微仪式感万能公式 · 把冰箱残局做成体面独食`;
  }

  const ingredientDetails = [];
  if (featured.length > 0) {
    featured.forEach((f) => ingredientDetails.push(`${f} 适量（直接剪/掰成一口大小，少洗案板）`));
  } else {
    ingredientDetails.push('冰箱里任意 1–2 样主食材或剩菜');
  }
  if (!hasCarb && !isColdSalad && (activeMood === 'carb' || level >= 2)) {
    ingredientDetails.push('可选主食：隔夜米饭 1 碗 / 挂面或粉丝 1 把');
  }
  if (groups.protein.length === 0 && !hasCooked && !isColdSalad) {
    ingredientDetails.push('推荐加码：顺手磕 1 颗鸡蛋，立刻提升满足感');
  }
  ingredientDetails.push(`万能灵魂汁（${sauce.name}）：${sauce.ratio}`);

  const steps = [];
  if (isColdSalad) {
    const needsSoak = featured.some((item) => item.includes('粉丝') || item.includes('粉条'));
    steps.push({
      text: `准备一只大拌碗，把「${featured.join('、') || '爽口蔬菜与豆制品'}」洗净，用保鲜袋拍裂或手掰成一口大小直接入碗（省去案板）。`,
      minutes: 0,
      tip: '黄瓜装保鲜袋用杯底拍裂，清脆入味又不溅汁',
    });
    if (needsSoak) {
      steps.push({
        text: '粉丝先用滚烫开水单独在碗里闷泡 3 分钟至软滑，倒掉泡水后再加入其余脆嫩食材。',
        minutes: 3,
      });
    }
    steps.push({
      text: `直接淋入【${sauce.name}】（${sauce.ratio}），轻轻翻拌均匀静置 2 分钟让食材吸饱酸香。`,
      minutes: 2,
      tip: '有冰块或冰水过一下蔬菜，口感会更脆甜',
    });
    steps.push({
      text: '端碗直接开吃，零油烟零油星，吃完清水一冲即净！',
      minutes: 0,
    });
  } else if (level === 1) {
    steps.push({
      text: `准备一只可进微波炉的大碗，把「${featured.join('、') || '手头食材'}」直接用厨房剪刀剪成小块铺进碗里（耐熟的垫底，易熟的放上面）。`,
      minutes: 0,
      tip: '用厨房剪刀代替菜刀和菜板，直接少洗两件厨具',
    });
    steps.push({
      text: `顺手把【${sauce.name}】（${sauce.ratio}）直接浇在食材上拌匀${activeMood === 'soup' ? '，加滚烫开水没过食材' : '，加 2 勺清水防干'}。`,
      minutes: 0,
    });
    steps.push({
      text: '盖上耐热小碟或留缝保鲜膜，微波炉高火叮 4 分钟；取出翻拌一下，如未完全热透再补叮 1 分钟。',
      minutes: 4,
      tip: '出炉前可趁热盖一片芝士或撒一把葱花，幸福感倍增',
    });
    steps.push({
      text: '端碗直接开吃，全程只用洗这一只碗！',
      minutes: 0,
    });
  } else if (level === 2) {
    const firstItem = groups.veggie[0] || groups.carb[0] || featured[0] || '耐煮食材';
    const restItems = featured.filter((x) => x !== firstItem);
    steps.push({
      text: `小奶锅或电饭煲内胆直接下锅：先把「${firstItem}」铺在锅底${restItems.length ? `，再依次叠放「${restItems.join('、')}」` : '，其余边角料铺在上层'}。`,
      minutes: 0,
    });
    steps.push({
      text: `倒入提前搅匀的【${sauce.name}】（${sauce.ratio}）${activeMood === 'soup' ? '，加足量热水煮沸' : '，加半碗清水刚好没过锅底'}。`,
      minutes: 0,
    });
    if (activeMood === 'soup') {
      steps.push({
        text: '大火煮沸后转中火咕嘟 6 分钟，最后 2 分钟下易熟青菜或窝一颗鸡蛋焖熟。',
        minutes: 8,
        tip: '尝一口汤咸淡，淡了补半勺生抽，绝不翻车',
      });
    } else {
      steps.push({
        text: '盖盖中小火一锅焖煮 6 分钟，开盖翻匀转中大火收汁 2 分钟至浓稠挂汁。',
        minutes: 8,
        tip: '一锅到底，食材互相借味，比单炒更香',
      });
    }
    steps.push({
      text: '桌垫一铺直接端锅开吃，吃完温水泡两分钟一冲即净。',
      minutes: 0,
    });
  } else {
    const step1Item = groups.protein[0] || groups.cookedLeftover[0] || featured[0] || '主食材';
    const remainingItems = featured.filter((x) => x !== step1Item);

    steps.push({
      text: `平底锅倒 1 勺油中火预热，先把「${step1Item}」下锅煎炒 2 分钟逼出焦香与油脂。`,
      minutes: 2,
      tip: hasCooked ? '昨晚剩下的熟食干煸 2 分钟，立刻恢复刚出炉的焦香' : '煎出一点焦边是锅气的灵魂',
    });

    if (remainingItems.length > 0) {
      steps.push({
        text: `接着丢进「${remainingItems.join('、')}」中大火快炒 ${level === 4 ? 4 : 3} 分钟至断生带焦边。`,
        minutes: level === 4 ? 4 : 3,
      });
    } else {
      const hasEgg = featured.some((item) => item.includes('蛋'));
      steps.push({
        text: `转中大火继续翻炒 ${level === 4 ? 3 : 2} 分钟，${hasEgg ? '顺手撒一把葱蒜或黑胡椒提香' : '顺手可磕一颗鸡蛋或加一把葱蒜提香'}。`,
        minutes: level === 4 ? 3 : 2,
      });
    }

    steps.push({
      text: `沿滚烫锅边淋入【${sauce.name}】（${sauce.ratio}），${activeMood === 'crispy' ? '大火快颠 1 分钟锁住酥脆' : '转中火咕嘟收汁 2 分钟裹匀'}。`,
      minutes: activeMood === 'crispy' ? 1 : 2,
    });

    if (level === 4) {
      steps.push({
        text: '关火前顺手窝一颗鸡蛋或铺一片芝士利用余温焖 1 分钟，撒现磨黑胡椒，体面装盘犒劳今晚的自己。',
        minutes: 1,
      });
    } else {
      steps.push({
        text: '出锅装进一只大碗，厨房纸趁热一抹平底锅，轻松收工！',
        minutes: 0,
      });
    }
  }

  const customMention = customIngredients.length > 0
    ? `就算冰箱里只剩下「${customIngredients.join('、')}」，`
    : '';

  const slug = Array.from(leadName).slice(0, 12).join('');

  return {
    id: `formula-${level}-${activeMood}-${slug}`,
    isFormula: true,
    cover: pickFormulaCover(level, activeMood, isColdSalad),
    title,
    subtitle,
    categoryTag: isColdSalad ? '免开火凉拌公式' : '情绪边角料万能公式',
    level,
    moods: moods.length ? moods : [activeMood],
    prepMinutes: isColdSalad ? 5 : level === 1 ? 6 : level === 2 ? 10 : level === 3 ? 10 : 14,
    dishCost: level === 1 ? '仅洗 1 碗 1 勺' : level === 2 ? '仅洗 1 口小锅' : '仅洗 1 口平底锅',
    potsSaved: lvlInfo.potsSaved,
    estimatedCost: '约 ¥0-8（清冰箱）',
    servings: '1 人食',
    healingQuote: `${customMention}${sauce.quotePrefix}——把剩下的东西变成热腾腾的一餐，也是一种很酷的生活自救。`,
    coreIngredients: allFoods,
    optionalIngredients: [],
    pantryIngredients: ['生抽', '蚝油', '食用油'],
    ingredientDetails,
    sauceFormula: `${sauce.name}：${sauce.ratio}`,
    steps,
    platingNote: `万能兜底法则：只要掌握「${sauce.name}」，冰箱里任何残局都能变成下饭神器。`,
  };
}

/**
 * 为单道菜谱计算与当前冰箱/情绪/洗锅底线的真实契合度与匹配理由
 */
export function scoreSingleRecipe(recipe, { level = 2, moods = [], ingredients = [], customIngredients = [] } = {}) {
  const normalizedUserIngs = ingredients.map((i) => normalizeIngredient(i)).filter(Boolean);
  const selectedSet = new Set([...ingredients, ...normalizedUserIngs]);
  const customSet = new Set(customIngredients);

  let score = 0;
  const matchedCore = [];
  const matchedOpt = [];
  const missingCore = [];

  if (recipe.level === level) {
    score += 36;
  } else if (recipe.level < level) {
    score += 26 - (level - recipe.level) * 4;
  } else {
    score -= (recipe.level - level) * 34;
  }

  const matchedMoods = moods.filter((m) => (recipe.moods || []).includes(m));
  if (moods.length > 0) {
    score += matchedMoods.length * 26;
    if (matchedMoods.length === 0) score -= 12;
  } else {
    score += 8;
  }

  const matchItem = (target) => {
    if (selectedSet.has(target)) return true;
    for (const userIng of selectedSet) {
      if (userIng.includes(target) || target.includes(userIng)) return true;
    }
    return false;
  };

  (recipe.coreIngredients || []).forEach((ing) => {
    if (matchItem(ing)) matchedCore.push(ing);
    else missingCore.push(ing);
  });

  (recipe.optionalIngredients || []).forEach((ing) => {
    if (matchItem(ing)) matchedOpt.push(ing);
  });

  const coreCount = (recipe.coreIngredients || []).length;
  const coreRatio = coreCount > 0 ? matchedCore.length / coreCount : 0;

  if (ingredients.length > 0) {
    score += matchedCore.length * 24 + coreRatio * 28 + matchedOpt.length * 9;
    score -= missingCore.length * 7;
  }

  // 精细化决胜权重（出锅越快、少洗锅越多，同分时越靠前）
  const speedBonus = Math.max(0, 15 - (recipe.prepMinutes || 10)) * 0.45;
  const lazyBonus = (recipe.potsSaved || 1) * 0.6;
  score += speedBonus + lazyBonus;

  let matchedCustomCount = 0;
  customSet.forEach((cIng) => {
    const norm = normalizeIngredient(cIng);
    const allRecipeIngs = [...(recipe.coreIngredients || []), ...(recipe.optionalIngredients || [])];
    if (allRecipeIngs.some((rIng) => cIng.includes(rIng) || rIng.includes(cIng) || norm === rIng)) {
      matchedCustomCount += 1;
    }
  });

  const moodPct = moods.length === 0 ? 11 : (matchedMoods.length / moods.length) * 15;
  const ingPct = ingredients.length === 0
    ? 9
    : coreRatio * 18 + Math.min(matchedOpt.length * 2, 4) - Math.min(missingCore.length * 2, 6);
  const levelPct = recipe.level === level ? 18 : recipe.level < level ? 15 : 4;
  const timeMicroPct = Math.max(0, Math.min(4, Math.round((15 - (recipe.prepMinutes || 10)) / 3)));

  const rawPct = Math.round(50 + levelPct + moodPct + ingPct + timeMicroPct);
  const matchPercent = Math.max(42, Math.min(99, rawPct));

  // 生成人类可读的匹配理由
  let matchReason = '';
  if (ingredients.length > 0 && matchedCore.length > 0) {
    if (missingCore.length === 0) {
      matchReason = `核心食材 ${matchedCore.length}/${coreCount} 全齐，立刻开做`;
    } else {
      matchReason = `已有 ${matchedCore.length}/${coreCount} 核心食材`;
    }
  } else if (matchedMoods.length > 0) {
    const moodObj = MOODS.find((m) => m.id === matchedMoods[0]);
    matchReason = `${recipe.prepMinutes}分钟出锅 · 贴合「${moodObj ? moodObj.label : '当前胃口'}」`;
  } else if (recipe.level === 1) {
    matchReason = `${recipe.prepMinutes}分钟极速免开火`;
  } else {
    matchReason = `符合 Lv.${recipe.level} 洗锅底线 · ${recipe.dishCost}`;
  }

  return {
    recipe,
    score,
    matchPercent,
    matchedCore,
    matchedOpt,
    missingCore,
    matchedMoods,
    matchedCustomCount,
    matchReason,
    isFormulaResult: Boolean(recipe.isFormula),
    formulaReason: recipe.isFormula ? '来自情绪边角料万能公式' : '',
  };
}

/**
 * 智能匹配排序引擎（严格尊重洗锅底线，永不越级强推多洗锅菜谱）
 */
export function matchRecipes({
  level = 2,
  moods = [],
  ingredients = [],
  customIngredients = [],
  filters = [],
}) {
  const ctx = { level, moods, ingredients, customIngredients, filters };
  const eligibleRecipes = RECIPES.filter((r) => recipeMatchesFilters(r, filters));
  const allScored = eligibleRecipes.map((recipe) => scoreSingleRecipe(recipe, ctx));
  allScored.sort((a, b) => b.score - a.score);

  // 严格按用户洗锅底线筛选主推与备选池
  const withinLevel = allScored.filter((s) => s.recipe.level <= level);
  const aboveLevel = allScored.filter((s) => s.recipe.level > level);

  const topMatch = withinLevel[0] || null;
  const hasUnmatchedCustom =
    customIngredients.length > 0 &&
    (!topMatch || topMatch.matchedCustomCount < customIngredients.length);
  const nonSauceIngs = ingredients.filter((i) => !isSauceLike(i));
  const poorIngredientCoverage =
    !topMatch ||
    (nonSauceIngs.length >= 2 && topMatch.matchedCore.length === 0 && topMatch.matchedOpt.length <= 1);
  const shouldTriggerFormula = !topMatch || hasUnmatchedCustom || poorIngredientCoverage;

  // 如果用户有食材刚好高度命中高一档洗锅等级，提供温和可选提示（绝不自动越级替换主推）
  let higherLevelHint = null;
  if (nonSauceIngs.length >= 2 && aboveLevel.length > 0) {
    const bestHigher = aboveLevel[0];
    if (
      bestHigher.recipe.level === level + 1 &&
      bestHigher.matchedCore.length >= 2 &&
      (!topMatch || bestHigher.matchedCore.length > topMatch.matchedCore.length)
    ) {
      higherLevelHint = bestHigher;
    }
  }

  const formulaRecipe = generateLeftoverFormula(ctx);
  const formulaEntry = {
    recipe: formulaRecipe,
    score: shouldTriggerFormula ? 999 : 60,
    matchPercent: 98,
    matchedCore: nonSauceIngs,
    matchedOpt: [],
    missingCore: [],
    matchedMoods: moods,
    matchReason: '按现有条件实时合成',
    isFormulaResult: true,
    formulaReason: !topMatch
      ? '当前洗锅底线与忌口筛选下暂无现成菜谱，已为你实时合成专属一锅万能公式'
      : hasUnmatchedCustom
        ? `检测到你的特别食材「${customIngredients.join('、')}」，已自动启用万能公式`
        : '当前食材组合较特别，已为你实时合成专属一锅万能公式',
  };

  const results = shouldTriggerFormula
    ? [formulaEntry, ...withinLevel.slice(0, 5)]
    : withinLevel.slice(0, 6);

  return {
    primary: results[0],
    alternatives: results.slice(1, 5),
    candidatePool: withinLevel,
    allScored,
    formulaEntry,
    formulaTriggered: shouldTriggerFormula,
    higherLevelHint,
    totalMatches: withinLevel.length,
  };
}

/**
 * 按人份倍数智能换算食材明细与酱汁配比（1人食 / 2人食 / 3人食）
 * 完整支持数字区间（如 1-2 片、10-12 颗）、小数、半+量词以及全部中文厨房单位
 */
export function scaleIngredientLine(text, multiplier = 1) {
  if (!text || multiplier === 1) return text;

  const fmt = (n) => {
    const val = Math.round(n * 10) / 10;
    return Number.isInteger(val) ? String(val) : String(val);
  };

  const units =
    '小杯|小碗|大碗|小块|小根|小颗|大颗|大撮|小撮|茶匙|毫升|ml|g|克|颗|个|把|勺|片|根|块|只|碗|棵|袋|盒|张|瓣|朵|包|撮';

  // 1. 先处理数字区间（如 "1-2 片"、"10-12 颗"、"8–10 颗"），避免只缩放区间后半段
  const rangeRe = new RegExp(
    `(\\d+(?:\\.\\d+)?)\\s*([-–~])\\s*(\\d+(?:\\.\\d+)?)\\s*(${units})`,
    'g'
  );
  const tokens = [];
  let result = String(text).replace(rangeRe, (_, a, sep, b, unit) => {
    const idx = tokens.length;
    tokens.push(`${fmt(Number(a) * multiplier)}${sep}${fmt(Number(b) * multiplier)} ${unit}`);
    return `@@SCALE_${idx}@@`;
  });

  // 2. 处理单个数字 + 单位（如 "2 颗"、"150g"、"1.5 勺"）
  const singleRe = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(${units})`, 'g');
  result = result.replace(singleRe, (_, num, unit) => `${fmt(Number(num) * multiplier)} ${unit}`);

  // 3. 处理「半」+ 单位（如 "半盒"、"半勺"、"半茶匙"、"半包"）
  const halfRe = new RegExp(`半\\s*(${units})`, 'g');
  result = result.replace(halfRe, (_, unit) => `${fmt(0.5 * multiplier)} ${unit}`);

  // 4. 还原区间占位符
  result = result.replace(/@@SCALE_(\d+)@@/g, (_, idx) => tokens[Number(idx)] || '');

  return result;
}
