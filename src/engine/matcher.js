import { LAZY_LEVELS, INGREDIENT_CATEGORIES, RECIPES } from '../data/catalog.js';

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
    ratio: '生抽 1.5 勺 + 陈醋 1.5 勺 + 葱蒜末 + 半勺香油 + 一点点白糖',
    quotePrefix: '用清脆爽口的味道给今天按个轻盈的暂停键',
  },
};

function classifyLeftovers(allIngredients) {
  const groups = {
    protein: [],
    carb: [],
    veggie: [],
    cookedLeftover: [],
    sauce: [],
  };

  const sauceKeywords = INGREDIENT_CATEGORIES[4].items;
  const carbKeywords = ['饭', '面', '粉', '吐司', '馒头', '年糕', '土豆', '红薯', '饺', '乌冬', '面包', '饼', '燕麦', '玉米'];
  const proteinKeywords = ['蛋', '豆腐', '肉', '牛', '鸡', '猪', '鸭', '虾', '鱼', '培根', '肠', '蟹', '芝士', '千张', '奶', '豆浆'];
  const cookedKeywords = ['剩的', '昨晚', '卤', '烤鸭', '烧鹅', '炸鸡', '熟', '排骨', '红烧'];

  allIngredients.forEach((raw) => {
    const item = raw.trim();
    if (!item) return;
    if (sauceKeywords.some((k) => item.includes(k))) {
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

function pickFormulaCover(level, activeMood) {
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
}) {
  const activeMood = moods[0] || (level === 1 ? 'gentle' : 'carb');
  const sauce = SAUCE_PRESETS[activeMood] || SAUCE_PRESETS.bold;
  const lvlInfo = LAZY_LEVELS.find((l) => l.level === level) || LAZY_LEVELS[1];

  const allFoods = ingredients.filter((item) => !INGREDIENT_CATEGORIES[4].items.includes(item));
  const groups = classifyLeftovers(ingredients);

  const featured = [
    ...groups.cookedLeftover,
    ...groups.protein,
    ...groups.veggie,
    ...groups.carb,
  ].slice(0, 3);

  const leadName = featured.length > 0 ? featured.join(' × ') : '冰箱清仓盲盒';
  const hasCarb = groups.carb.length > 0;
  const hasVeggie = groups.veggie.length > 0;
  const hasCooked = groups.cookedLeftover.length > 0;

  let title = '';
  let subtitle = '';
  if (level === 1) {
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
  if (!hasCarb && (activeMood === 'carb' || level >= 2)) {
    ingredientDetails.push('可选主食：隔夜米饭 1 碗 / 挂面或粉丝 1 把');
  }
  if (groups.protein.length === 0 && !hasCooked) {
    ingredientDetails.push('推荐加码：顺手磕 1 颗鸡蛋，立刻提升满足感');
  }
  ingredientDetails.push(`万能灵魂汁（${sauce.name}）：${sauce.ratio}`);

  const steps = [];
  if (level === 1) {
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
    steps.push({
      text: `小奶锅或电饭煲内胆直接下锅：先把难熟的「${groups.veggie[0] || groups.carb[0] || featured[0] || '耐煮食材'}」铺在锅底，其余残菜依次叠放。`,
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
    steps.push({
      text: `平底锅倒 1 勺油中火预热，先把「${groups.protein[0] || groups.cookedLeftover[0] || featured[0] || '主食材'}」下锅煎炒 2 分钟逼出焦香与油脂。`,
      minutes: 2,
      tip: hasCooked ? '昨晚剩下的熟食干煸 2 分钟，立刻恢复刚出炉的焦香' : '煎出一点焦边是锅气的灵魂',
    });
    steps.push({
      text: `接着丢进「${hasVeggie ? groups.veggie.join('、') : (groups.carb[0] || '其余配菜')}」中大火快炒 ${level === 4 ? 4 : 3} 分钟至断生带焦边。`,
      minutes: level === 4 ? 4 : 3,
    });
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

  return {
    id: `formula-${level}-${activeMood}-${leadName.slice(0, 12)}`,
    isFormula: true,
    cover: pickFormulaCover(level, activeMood),
    title,
    subtitle,
    categoryTag: '情绪边角料万能公式',
    level,
    moods: moods.length ? moods : [activeMood],
    prepMinutes: level === 1 ? 6 : level === 2 ? 10 : level === 3 ? 10 : 14,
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
 * 智能匹配排序引擎
 */
export function matchRecipes({ level = 2, moods = [], ingredients = [], customIngredients = [] }) {
  const selectedSet = new Set(ingredients);
  const customSet = new Set(customIngredients);

  const scored = RECIPES.map((recipe) => {
    let score = 0;
    const matchedCore = [];
    const matchedOpt = [];
    const missingCore = [];

    if (recipe.level === level) {
      score += 36;
    } else if (recipe.level < level) {
      score += 24 - (level - recipe.level) * 4;
    } else {
      score -= (recipe.level - level) * 32;
    }

    const matchedMoods = moods.filter((m) => recipe.moods.includes(m));
    if (moods.length > 0) {
      score += matchedMoods.length * 26;
      if (matchedMoods.length === 0) score -= 10;
    } else {
      score += 8;
    }

    const matchItem = (target) => {
      if (selectedSet.has(target)) return true;
      for (const userIng of ingredients) {
        if (userIng.includes(target) || target.includes(userIng)) return true;
      }
      return false;
    };

    recipe.coreIngredients.forEach((ing) => {
      if (matchItem(ing)) matchedCore.push(ing);
      else missingCore.push(ing);
    });

    recipe.optionalIngredients.forEach((ing) => {
      if (matchItem(ing)) matchedOpt.push(ing);
    });

    const coreRatio = recipe.coreIngredients.length > 0
      ? matchedCore.length / recipe.coreIngredients.length
      : 0;

    if (ingredients.length > 0) {
      score += matchedCore.length * 22 + coreRatio * 28 + matchedOpt.length * 9;
      score -= missingCore.length * 8;
    }

    let matchedCustomCount = 0;
    customSet.forEach((cIng) => {
      const allRecipeIngs = [...recipe.coreIngredients, ...recipe.optionalIngredients];
      if (allRecipeIngs.some((rIng) => cIng.includes(rIng) || rIng.includes(cIng))) {
        matchedCustomCount += 1;
      }
    });

    const rawPct = Math.round(
      52 +
      (recipe.level <= level ? 18 : 0) +
      (moods.length === 0 ? 12 : (matchedMoods.length / moods.length) * 14) +
      (ingredients.length === 0 ? 10 : coreRatio * 14 + Math.min(matchedOpt.length * 2, 4))
    );
    const matchPercent = Math.max(45, Math.min(99, rawPct));

    return {
      recipe,
      score,
      matchPercent,
      matchedCore,
      matchedOpt,
      missingCore,
      matchedMoods,
      matchedCustomCount,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const topMatch = scored[0];
  const hasUnmatchedCustom = customIngredients.length > 0 && topMatch.matchedCustomCount < customIngredients.length;
  const poorIngredientCoverage = ingredients.length >= 2 && topMatch.matchedCore.length === 0 && topMatch.matchedOpt.length <= 1;
  const shouldTriggerFormula = hasUnmatchedCustom || poorIngredientCoverage;

  const formulaRecipe = generateLeftoverFormula({
    level,
    moods,
    ingredients,
    customIngredients,
  });

  const formulaEntry = {
    recipe: formulaRecipe,
    score: shouldTriggerFormula ? 999 : 60,
    matchPercent: 98,
    matchedCore: ingredients.filter((i) => !INGREDIENT_CATEGORIES[4].items.includes(i)),
    matchedOpt: [],
    missingCore: [],
    matchedMoods: moods,
    isFormulaResult: true,
    formulaReason: hasUnmatchedCustom
      ? `检测到你的特别食材「${customIngredients.join('、')}」，已自动启用万能公式`
      : '当前食材组合较特别，已为你实时合成专属一锅万能公式',
  };

  const results = shouldTriggerFormula
    ? [formulaEntry, ...scored.slice(0, 5)]
    : scored.slice(0, 6);

  return {
    primary: results[0],
    alternatives: results.slice(1, 5),
    formulaEntry,
    formulaTriggered: shouldTriggerFormula,
    totalMatches: scored.filter((s) => s.recipe.level <= level).length,
  };
}

/**
 * 按人份倍数智能换算食材明细（1人食 / 2人食 / 3人食）
 */
export function scaleIngredientLine(text, multiplier = 1) {
  if (multiplier === 1) return text;
  const fmt = (n) => {
    const val = Math.round(n * 10) / 10;
    return Number.isInteger(val) ? String(val) : String(val);
  };
  let result = text.replace(
    /(\d+(?:\.\d+)?)\s*(颗|个|把|勺|片|根|块|只|碗|棵|袋|盒|ml|g|克|毫升)/g,
    (_, num, unit) => `${fmt(Number(num) * multiplier)} ${unit}`
  );
  result = result.replace(
    /半\s*(盒|勺|根|个|块|碗|把|颗|片)/g,
    (_, unit) => `${fmt(0.5 * multiplier)} ${unit}`
  );
  return result;
}
