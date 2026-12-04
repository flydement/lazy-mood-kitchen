/* ==========================================================================
   一锅治愈所 · Lazy Mood Kitchen — 食谱库与情绪边角料万能公式引擎
   ========================================================================== */

(function (global) {
  'use strict';

  const LAZY_LEVELS = [
    {
      level: 1,
      code: 'Lv.1',
      title: '连火都不想开',
      shortTitle: '免开火',
      desc: '微波炉 / 焖泡 / 拌一拌，只洗 1 个碗',
      washTag: '洗 1 碗',
      potsSaved: 3,
      methodHint: '微波炉高火或开水焖泡，绝不动锅铲'
    },
    {
      level: 2,
      code: 'Lv.2',
      title: '只想洗一口锅',
      shortTitle: '一锅出',
      desc: '电饭煲一锅焖 / 小奶锅一锅煮，端锅直吃',
      washTag: '只洗 1 锅',
      potsSaved: 2,
      methodHint: '小奶锅或电饭煲一锅到底，连盘子都省了'
    },
    {
      level: 3,
      code: 'Lv.3',
      title: '稍微有点精力',
      shortTitle: '10分钟快手',
      desc: '10 分钟快手煎炒，只动一口不粘平底锅',
      washTag: '1 口平底锅',
      potsSaved: 1,
      methodHint: '一口平底锅依次煎炒出锅，厨房纸一擦即净'
    },
    {
      level: 4,
      code: 'Lv.4',
      title: '想好好犒劳自己',
      shortTitle: '15分钟治愈',
      desc: '15 分钟小仪式感料理，给今天一个体面收尾',
      washTag: '微仪式感',
      potsSaved: 1,
      methodHint: '多花 5 分钟收汁摆盘，烟火气里把自己哄好'
    }
  ];

  const MOODS = [
    { id: 'soup', label: '想喝热乎汤水', sub: '暖胃熨帖', accent: 'persimmon' },
    { id: 'crispy', label: '想咬酥脆的', sub: '咔嚓解压', accent: 'ochre' },
    { id: 'bold', label: '需要重口唤醒', sub: '酸辣鲜香', accent: 'persimmon' },
    { id: 'gentle', label: '清淡抚慰胃', sub: '软糯温和', accent: 'olive' },
    { id: 'carb', label: '深夜罪恶碳水', sub: '碳水放纵', accent: 'ochre' },
    { id: 'fresh', label: '清爽解腻', sub: '轻盈脆嫩', accent: 'olive' }
  ];

  const INGREDIENT_CATEGORIES = [
    {
      id: 'egg_dairy',
      label: '蛋奶豆',
      items: ['鸡蛋', '嫩豆腐', '老豆腐', '芝士片', '牛奶', '豆浆', '千张']
    },
    {
      id: 'carbs',
      label: '主食碳水',
      items: ['隔夜米饭', '挂面', '方便面', '吐司', '馒头', '年糕', '粉丝', '土豆', '红薯']
    },
    {
      id: 'veggies',
      label: '冷藏残菜',
      items: ['番茄', '娃娃菜', '青菜', '金针菇', '香菇', '黄瓜', '葱姜蒜', '洋葱', '胡萝卜', '包菜', '玉米粒']
    },
    {
      id: 'meat',
      label: '肉类囤货',
      items: ['午餐肉', '肥牛卷', '火腿肠', '培根', '鸡胸肉', '虾仁', '肉末', '蟹柳', '冻饺子']
    },
    {
      id: 'sauces',
      label: '灵魂调料',
      items: ['生抽', '老干妈', '番茄酱', '蚝油', '芝麻酱', '陈醋', '黄油', '咖喱块', '韩式辣酱', '黑胡椒']
    }
  ];

  /* 28 道原创实操低洗锅食谱（覆盖 Lv.1-Lv.4 与全部 6 种情绪） */
  const RECIPES = [
    /* ==================== Lv.1 免开火 / 微波炉 ==================== */
    {
      id: 'microwave-steamed-egg-tofu',
      title: '微波炉嫩豆腐滑蛋羹',
      subtitle: '6 分钟丝滑出锅，勺子舀下去像云朵',
      categoryTag: '微波炉奇迹',
      level: 1,
      moods: ['gentle', 'soup'],
      prepMinutes: 6,
      dishCost: '仅洗 1 碗 1 勺',
      potsSaved: 3,
      estimatedCost: '约 ¥5',
      servings: '1 人食',
      healingQuote: '今天已经很辛苦了，胃不需要任何尖锐的刺激，只要一碗温热顺滑的蛋羹轻轻托住。',
      coreIngredients: ['鸡蛋', '嫩豆腐'],
      optionalIngredients: ['葱姜蒜', '虾仁', '火腿肠'],
      pantryIngredients: ['生抽', '温水', '香油'],
      ingredientDetails: [
        '鸡蛋 2 颗',
        '嫩豆腐 半盒（约 150g）',
        '温水 约 120ml（蛋液的 1.5 倍）',
        '生抽 1 勺、香油 半勺、盐 1 小撮',
        '可选：虾仁 3 只或葱花少许'
      ],
      sauceFormula: '淋汁：生抽 1 勺 + 香油 半勺 + 一点点温开水搅匀，出炉浇面',
      steps: [
        { text: '找一只可进微波炉的深碗，将嫩豆腐用勺子直接挖成小块铺在碗底。', minutes: 0, tip: '不用切菜板，勺子直接舀省洗一块板' },
        { text: '磕入 2 颗鸡蛋，加一小撮盐与 120ml 温水搅散，轻轻撇去表面浮沫。', minutes: 0 },
        { text: '碗口扣一个耐热小碟或扎了孔的保鲜膜，微波炉中高火叮 4 分钟。', minutes: 4, tip: '不同微波炉功率不同，若中间还晃动再补叮 1 分钟' },
        { text: '取出后浇上生抽与香油，撒上葱花，趁热一勺勺挖着吃。', minutes: 0 }
      ],
      platingNote: '全程在一只大碗里完成，吃完清水一冲就干净。'
    },
    {
      id: 'sesame-cold-noodle-bowl',
      title: '三分钟麻酱酸辣拌粉丝',
      subtitle: '开水一闷，浓稠麻酱裹住每一根粉条',
      categoryTag: '开水闷泡',
      level: 1,
      moods: ['bold', 'fresh'],
      prepMinutes: 5,
      dishCost: '仅洗 1 碗 1 双筷子',
      potsSaved: 3,
      estimatedCost: '约 ¥6',
      servings: '1 人食',
      healingQuote: '发困或者提不起劲的时候，让麻酱的醇厚和陈醋的尖锐一秒钟把味蕾叫醒。',
      coreIngredients: ['粉丝', '芝麻酱'],
      optionalIngredients: ['黄瓜', '火腿肠', '葱姜蒜', '老干妈'],
      pantryIngredients: ['生抽', '陈醋', '白糖'],
      ingredientDetails: [
        '龙口粉丝 1 把（极细易泡软）',
        '芝麻酱 2 勺',
        '生抽 1.5 勺、陈醋 1.5 勺、老干妈 1 勺、白糖 半勺',
        '黄瓜 半根（可选，直接掰段或刮丝）',
        '蒜末或葱花 少许'
      ],
      sauceFormula: '灵魂麻酱汁：芝麻酱 2 勺 + 温开水 2 勺澥开 + 生抽 1.5 勺 + 陈醋 1.5 勺 + 辣油 1 勺',
      steps: [
        { text: '大碗里放入龙口粉丝，倒入滚烫开水没过粉丝，盖上盘子闷 3 分钟至透明软滑。', minutes: 3, tip: '龙口绿豆粉丝不需要煮，开水即可彻底泡熟' },
        { text: '趁闷泡时间，把黄瓜洗净拍碎或用削皮刀直接削成薄片备用。', minutes: 0 },
        { text: '倒掉碗里大部分泡粉水，留 2 勺热汤底，加入芝麻酱慢慢搅匀澥开。', minutes: 0 },
        { text: '依次拌入生抽、陈醋、白糖、老干妈与黄瓜片，拌匀直接开嗦。', minutes: 0 }
      ],
      platingNote: '泡粉丝留两勺温水正好用来澥麻酱，少洗一个调料碟。'
    },
    {
      id: 'microwave-cheese-baked-rice',
      title: '微波炉爆浆芝士番茄焗剩饭',
      subtitle: '隔夜冷饭华丽逆袭，拉丝的热量慰藉',
      categoryTag: '微波炉焗饭',
      level: 1,
      moods: ['carb', 'bold'],
      prepMinutes: 5,
      dishCost: '仅洗 1 碗 1 勺',
      potsSaved: 3,
      estimatedCost: '约 ¥8',
      servings: '1 人食',
      healingQuote: '隔夜饭不是残局，盖上一层融化的芝士，它就是深夜最温柔的放纵。',
      coreIngredients: ['隔夜米饭', '芝士片', '番茄酱'],
      optionalIngredients: ['午餐肉', '火腿肠', '玉米粒', '黑胡椒', '鸡蛋'],
      pantryIngredients: ['番茄酱', '黑胡椒', '牛奶'],
      ingredientDetails: [
        '隔夜米饭 1 碗',
        '芝士片 2 片（或马苏里拉碎）',
        '番茄酱 2 勺、黑胡椒 适量',
        '午餐肉或火腿肠 3 片（用手撕成小块）',
        '玉米粒 1 把、牛奶 2 勺（防米饭干硬）'
      ],
      sauceFormula: '快手焗饭底：番茄酱 2 勺 + 牛奶 2 勺 + 黑胡椒碎半勺，拌饭超浓郁',
      steps: [
        { text: '耐热大碗里倒入隔夜米饭，加 2 勺番茄酱、2 勺牛奶和黑胡椒拌匀。', minutes: 0 },
        { text: '把午餐肉或火腿肠直接撕成小丁，连同玉米粒铺在米饭上，轻轻压平。', minutes: 0, tip: '手撕午餐肉比切丁更省事，边缘还带不规则口感' },
        { text: '表面严严实实盖上 2 片芝士，微波炉高火叮 3 分钟至芝士冒泡融化。', minutes: 3 },
        { text: '小心烫手取出，再撒一圈现磨黑胡椒，趁拉丝大口挖着吃。', minutes: 0 }
      ],
      platingNote: '垫一张餐巾纸端碗，趁热一勺到底全是满足感。'
    },
    {
      id: 'crispy-toast-garlic-butter',
      title: '蒜香黄油脆边吐司配溏心蛋',
      subtitle: '微波+热压/烤香的咔嚓酥脆，五分钟咖啡馆早餐感',
      categoryTag: '免洗锅快手',
      level: 1,
      moods: ['crispy', 'carb'],
      prepMinutes: 5,
      dishCost: '仅洗 1 盘 1 刀',
      potsSaved: 3,
      estimatedCost: '约 ¥7',
      servings: '1 人食',
      healingQuote: '听见吐司边缘“咔嚓”碎裂的声音，一整天的烦躁好像也跟着散了一半。',
      coreIngredients: ['吐司', '黄油'],
      optionalIngredients: ['鸡蛋', '芝士片', '培根', '葱姜蒜', '黑胡椒'],
      pantryIngredients: ['黑胡椒', '盐'],
      ingredientDetails: [
        '厚切吐司 2 片（剩吐司放干了更好烤脆）',
        '黄油 15g（室温或微波 10 秒软化）',
        '蒜末 1 勺（或蒜粉）、黑胡椒 少许',
        '可选：芝士片 1 片、鸡蛋 1 颗'
      ],
      steps: [
        { text: '小块黄油放盘子里微波 10 秒融化，混入蒜末和一小撮盐搅匀。', minutes: 0 },
        { text: '把吐司正反面刷满蒜香黄油，若是厚吐司用勺背在中间压出一个浅凹槽。', minutes: 0 },
        { text: '放上芝士片（或打一颗蛋并用牙签在蛋黄轻扎两下防爆），空气炸锅 180℃ 4 分钟，或微波炉高火 2 分钟烘干至边缘酥脆。', minutes: 4, tip: '干掉的旧吐司加热后反而比新鲜吐司更酥脆' },
        { text: '撒现磨黑胡椒，趁热听着咔嚓声直接用手抓着吃。', minutes: 0 }
      ],
      platingNote: '盘底垫一张烘焙油纸，吃完纸一扔，盘子几乎不用洗。'
    },
    {
      id: 'smashed-cucumber-tofu-salad',
      title: '清爽姜醋皮蛋/嫩豆腐拌黄瓜',
      subtitle: '零油烟零负担，冰凉脆嫩一口解腻',
      categoryTag: '免开火凉拌',
      level: 1,
      moods: ['fresh', 'gentle'],
      prepMinutes: 4,
      dishCost: '仅洗 1 碗 1 勺',
      potsSaved: 3,
      estimatedCost: '约 ¥5',
      servings: '1 人食',
      healingQuote: '外卖吃腻了的晚上，给身体放个假，让黄瓜的清香把油腻感统统洗掉。',
      coreIngredients: ['黄瓜', '嫩豆腐'],
      optionalIngredients: ['葱姜蒜', '番茄', '老干妈'],
      pantryIngredients: ['生抽', '陈醋', '香油', '白糖'],
      ingredientDetails: [
        '黄瓜 1 根（装保鲜袋里用杯底拍裂掰段）',
        '嫩豆腐 半盒（倒扣进碗，划几刀）',
        '生抽 1.5 勺、陈醋 1.5 勺、白糖 半勺、香油 1 勺',
        '蒜末或姜末 少许'
      ],
      sauceFormula: '解腻酸香汁：生抽 1.5 勺 + 陈醋 1.5 勺 + 糖 半勺 + 香油 1 勺',
      steps: [
        { text: '黄瓜洗净放保鲜袋里，用厚水杯底拍裂后手掰成块丢进大碗，连刀和砧板都免洗。', minutes: 0, tip: '保鲜袋拍黄瓜，汁水不乱溅也不沾案板' },
        { text: '嫩豆腐直接倒扣进碗里，用勺子随意划成大块。', minutes: 0 },
        { text: '碗边淋入生抽、陈醋、白糖、香油和蒜末，轻轻翻拌均匀静置 2 分钟入味。', minutes: 2 },
        { text: '直接端碗开吃，冰凉爽口。', minutes: 0 }
      ],
      platingNote: '如果冰箱还有半颗番茄，手掰进去一起拌，酸甜度瞬间翻倍。'
    },
    {
      id: 'microwave-laoganma-potato',
      title: '微波炉粉糯老干妈拌土豆泥',
      subtitle: '一颗土豆 6 分钟变身碳水炸弹，香辣绵密',
      categoryTag: '微波炉奇迹',
      level: 1,
      moods: ['carb', 'bold'],
      prepMinutes: 7,
      dishCost: '仅洗 1 碗 1 勺',
      potsSaved: 3,
      estimatedCost: '约 ¥4',
      servings: '1 人食',
      healingQuote: '土豆是厨房里最诚实的治愈者，滚烫绵密的一口下去，所有委屈都有了着落。',
      coreIngredients: ['土豆', '老干妈'],
      optionalIngredients: ['火腿肠', '玉米粒', '芝士片', '牛奶', '葱姜蒜'],
      pantryIngredients: ['生抽', '黑胡椒'],
      ingredientDetails: [
        '中等土豆 1 颗（洗净切块或整颗扎孔）',
        '老干妈豆豉辣酱 1.5 勺',
        '生抽 1 勺、黑胡椒 少许',
        '可选：牛奶 2 勺或芝士 1 片（增加顺滑奶香）'
      ],
      steps: [
        { text: '土豆洗净不用削皮，用叉子在表面多扎十几个小孔，用湿厨房纸包住放进碗里。', minutes: 0, tip: '湿纸巾锁水，土豆叮出来不会干瘪发硬' },
        { text: '微波炉高火叮 5 分钟，筷子能轻松扎透即可（大土豆多叮 1 分钟）。', minutes: 5 },
        { text: '趁热在碗里直接用勺背压成粗颗粒土豆泥，拌入 2 勺温水或牛奶增加绵密感。', minutes: 0 },
        { text: '挖入一大勺老干妈和 1 勺生抽，拌匀趁热大口炫完。', minutes: 0 }
      ],
      platingNote: '带皮压碎更有 Rustic 乡村烤土豆的焦香风味，还省了削皮器。'
    },
    {
      id: 'milk-oat-sweet-potato-mug',
      title: '热牛奶红薯泥甜汤',
      subtitle: '不加一粒糖的自然暖甜，睡前喝完手脚都暖',
      categoryTag: '微波炉暖饮',
      level: 1,
      moods: ['gentle', 'soup'],
      prepMinutes: 7,
      dishCost: '仅洗 1 只马克杯/碗',
      potsSaved: 3,
      estimatedCost: '约 ¥5',
      servings: '1 人食',
      healingQuote: '有些夜晚不需要咸辣大餐，只要一杯滚烫奶香的红薯甜汤，就能安心睡个好觉。',
      coreIngredients: ['红薯', '牛奶'],
      optionalIngredients: ['芝士片', '黄油'],
      pantryIngredients: ['温水'],
      ingredientDetails: [
        '红薯 1 小根（约 150g）',
        '牛奶或豆浆 200ml',
        '可选：黄油 一小指甲盖（增香）'
      ],
      steps: [
        { text: '红薯洗净用湿厨房纸裹好，放进大杯或碗中，微波炉高火叮 5 分钟至软糯。', minutes: 5 },
        { text: '剥去外皮，在杯子里直接用勺子压成细腻红薯泥。', minutes: 0 },
        { text: '倒入牛奶搅匀，再放回微波炉高火叮 1 分钟至冒热气即可。', minutes: 1 },
        { text: '捧在手里暖暖手，慢慢舀着喝。', minutes: 0 }
      ],
      platingNote: '如果家里有豆浆，换成豆浆叮出来就是低脂版日系甘薯豆乳汤。'
    },

    /* ==================== Lv.2 只想洗一口锅 ==================== */
    {
      id: 'rice-cooker-tomato-rice',
      title: '电饭煲整颗番茄懒人焖饭',
      subtitle: '按键就去躺平，开盖是满屋酸甜茄香',
      categoryTag: '电饭煲一锅焖',
      level: 2,
      moods: ['carb', 'gentle'],
      prepMinutes: 15,
      dishCost: '仅洗 1 只电饭煲内胆',
      potsSaved: 2,
      estimatedCost: '约 ¥9',
      servings: '1-2 人食',
      healingQuote: '把所有食材丢进电饭煲，按下煮饭键的那一刻，你就可以先去洗个热水澡了。',
      coreIngredients: ['番茄', '午餐肉'],
      optionalIngredients: ['玉米粒', '香菇', '青菜', '鸡蛋', '胡萝卜', '黑胡椒'],
      pantryIngredients: ['生抽', '蚝油', '食用油', '大米'],
      ingredientDetails: [
        '大米 1 小杯（若用隔夜饭则加少许水焖 8 分钟即可）',
        '熟透的大番茄 1 颗（底部划十字）',
        '午餐肉 半盒（手掰块）或火腿肠 1 根',
        '玉米粒 / 香菇丁 1 把',
        '生抽 1.5 勺、蚝油 1 勺、黑胡椒 半勺、食用油 1 勺'
      ],
      sauceFormula: '焖饭底味：生抽 1.5 勺 + 蚝油 1 勺 + 食用油 1 勺 + 黑胡椒',
      steps: [
        { text: '大米淘洗干净放进电饭煲，水比平时少放 1/4（因为番茄会出水），拌入生抽、蚝油和食用油。', minutes: 0, tip: '如果是隔夜米饭，加水刚好润湿米粒即可' },
        { text: '番茄去蒂底部划十字摆在正中央，周围码上掰碎的午餐肉、玉米粒或手撕香菇。', minutes: 0 },
        { text: '盖盖按「快煮」键（约 15 分钟），此时可以去沙发上刷手机或洗脸。', minutes: 15 },
        { text: '跳闸后用饭勺直接把软烂的番茄戳碎，与米饭拌匀，撒黑胡椒直接端内胆开吃。', minutes: 0 }
      ],
      platingNote: '出锅前两分钟顺手打一颗鸡蛋焖进去，拌饭更滑嫩。'
    },
    {
      id: 'one-pot-tomato-beef-noodles',
      title: '一锅到底番茄肥牛酸汤面',
      subtitle: '连汤带面滚烫下肚，冷风天里的终极救赎',
      categoryTag: '一锅汤面',
      level: 2,
      moods: ['soup', 'bold'],
      prepMinutes: 10,
      dishCost: '仅洗 1 口小奶锅',
      potsSaved: 2,
      estimatedCost: '约 ¥14',
      servings: '1 人食',
      healingQuote: '没有什么难熬的傍晚，是一锅咕嘟咕嘟冒着酸甜热气的番茄肥牛面解决不了的。',
      coreIngredients: ['番茄', '肥牛卷', '挂面'],
      optionalIngredients: ['金针菇', '娃娃菜', '鸡蛋', '葱姜蒜', '番茄酱'],
      pantryIngredients: ['生抽', '蚝油', '盐'],
      ingredientDetails: [
        '番茄 1 颗（切大块）',
        '肥牛卷 100g',
        '挂面或拉面 1 把',
        '金针菇或娃娃菜 1 小把',
        '番茄酱 1 勺、生抽 1.5 勺、蚝油 1 勺'
      ],
      sauceFormula: '浓汤秘诀：番茄切块炒出沙 + 1 勺番茄酱提浓，汤色瞬间红亮',
      steps: [
        { text: '小奶锅滴少许油，丢进番茄块加一小撮盐，中火翻压 2 分钟出浓汁。', minutes: 2, tip: '加盐能让番茄快速出水成沙' },
        { text: '倒入两大碗清水，加 1 勺番茄酱、1.5 勺生抽和 1 勺蚝油大火煮沸。', minutes: 2 },
        { text: '下挂面和金针菇煮 4 分钟，再铺入肥牛卷烫 1 分钟至变色即可关火。', minutes: 5 },
        { text: '找块隔热垫直接把小奶锅端上桌，呼噜呼噜连汤喝光。', minutes: 0 }
      ],
      platingNote: '不另起锅焯肥牛，撇两勺浮沫就好，汤底带着肉香更浓郁。'
    },
    {
      id: 'milky-tofu-mushroom-soup',
      title: '奶白煎蛋金针菇豆腐汤',
      subtitle: '不用高汤也能煮出奶白鲜汤，喝完浑身舒展',
      categoryTag: '一锅暖汤',
      level: 2,
      moods: ['soup', 'gentle'],
      prepMinutes: 9,
      dishCost: '仅洗 1 口小汤锅',
      potsSaved: 2,
      estimatedCost: '约 ¥7',
      servings: '1 人食',
      healingQuote: '煎蛋遇上滚水那一瞬泛起的奶白色，是厨房里最温柔的小魔术。',
      coreIngredients: ['鸡蛋', '嫩豆腐', '金针菇'],
      optionalIngredients: ['青菜', '娃娃菜', '虾仁', '火腿肠', '葱姜蒜'],
      pantryIngredients: ['白胡椒', '盐', '香油'],
      ingredientDetails: [
        '鸡蛋 2 颗',
        '嫩豆腐或老豆腐 半块',
        '金针菇 1 把（撕散）',
        '青菜或娃娃菜 3 片',
        '盐、白胡椒粉、香油 适量'
      ],
      steps: [
        { text: '小汤锅倒少许油烧热，直接打入 2 颗鸡蛋煎至两面金黄，用锅铲切大块。', minutes: 2 },
        { text: '立刻倒入滚烫的开水（一定要开水！），大火滚煮 3 分钟汤色就会瞬间变奶白。', minutes: 3, tip: '滚烫开水冲击热煎蛋的油脂，是奶白汤的关键' },
        { text: '下入豆腐块和金针菇继续咕嘟 3 分钟，最后丢进青菜烫软。', minutes: 3 },
        { text: '加盐、多撒一点白胡椒粉和几滴香油，直接端锅喝。', minutes: 0 }
      ],
      platingNote: '如果饿了，丢一小把粉丝进去一起煮，连主食都一锅搞定。'
    },
    {
      id: 'korean-spicy-cheese-ramen',
      title: '韩式辣酱芝士泡面部队锅',
      subtitle: '冰箱残货大扫除，深夜罪恶感拉满的咕嘟一锅',
      categoryTag: '深夜一锅煮',
      level: 2,
      moods: ['carb', 'bold', 'soup'],
      prepMinutes: 8,
      dishCost: '仅洗 1 口小锅',
      potsSaved: 2,
      estimatedCost: '约 ¥11',
      servings: '1 人食',
      healingQuote: '把冰箱里剩下的边角料都扔进红彤彤的辣汤里，今晚只管痛快，热量明天再说。',
      coreIngredients: ['方便面', '芝士片'],
      optionalIngredients: ['午餐肉', '年糕', '肥牛卷', '娃娃菜', '金针菇', '韩式辣酱', '鸡蛋', '蟹柳'],
      pantryIngredients: ['韩式辣酱', '生抽'],
      ingredientDetails: [
        '方便面 1 块（自带调料包用一半即可）',
        '芝士片 1-2 片',
        '韩式辣酱 1 勺（没有就用自带辣包+半勺番茄酱）',
        '冰箱残货任选：午餐肉/年糕/娃娃菜/金针菇/蟹柳',
        '鸡蛋 1 颗'
      ],
      sauceFormula: '浓稠部队汤底：韩式辣酱 1 勺 + 泡面调料半包 + 少许蒜末',
      steps: [
        { text: '小锅里铺底放娃娃菜、金针菇、年糕与午餐肉，加清水至食材一半高，拌入 1 勺韩式辣酱。', minutes: 0 },
        { text: '中火煮开 3 分钟让配菜变软出甜味。', minutes: 3 },
        { text: '放入方便面饼、半包调料，在空隙处打入一颗鸡蛋，煮 3 分钟。', minutes: 3 },
        { text: '面刚散开时关火，趁滚烫盖上芝士片闷 30 秒，直接用锅盖当碗吃！', minutes: 1, tip: '韩剧经典操作：锅盖接面，连碗都省得洗' }
      ],
      platingNote: '越到锅底汤越浓，芝士融在汤里每一口都在犯罪边缘疯狂试探。'
    },
    {
      id: 'curry-potato-rice-pot',
      title: '一锅浓香土豆鸡肉/午餐肉咖喱',
      subtitle: '一块咖喱拯救所有剩菜，拌饭能吃两大碗',
      categoryTag: '一锅炖煮',
      level: 2,
      moods: ['carb', 'gentle'],
      prepMinutes: 12,
      dishCost: '仅洗 1 口奶锅',
      potsSaved: 2,
      estimatedCost: '约 ¥10',
      servings: '1-2 人食',
      healingQuote: '咖喱的魔法在于包容——不管冰箱剩下什么奇奇怪怪的蔬菜，放进去都会变得温柔好吃。',
      coreIngredients: ['咖喱块', '土豆'],
      optionalIngredients: ['胡萝卜', '洋葱', '鸡胸肉', '午餐肉', '隔夜米饭', '牛奶', '芝士片'],
      pantryIngredients: ['食用油'],
      ingredientDetails: [
        '咖喱块 1-2 小块',
        '土豆 1 颗（切小丁易熟）',
        '胡萝卜/洋葱/鸡胸肉或午餐肉 任意组合',
        '隔夜米饭 1 碗（热一下或直接铺锅边）',
        '可选：牛奶 3 勺（口感更丝滑）'
      ],
      steps: [
        { text: '土豆和配菜尽量切小丁（约指甲盖大，5 分钟就能煮透），小锅放一勺油翻炒 2 分钟出香。', minutes: 2, tip: '切小丁是 10 分钟搞定浓稠咖喱的捷径' },
        { text: '加热水没过食材，大火煮沸转中火咕嘟 6 分钟至土豆软糯。', minutes: 6 },
        { text: '转小火丢入咖喱块搅至完全融化，再淋 3 勺牛奶小火收浓 2 分钟。', minutes: 2 },
        { text: '把隔夜米饭直接扣进碗里，浇上滚烫咖喱即可大快朵颐。', minutes: 0 }
      ],
      platingNote: '如果懒得洗碗，甚至可以把冷饭直接倒进锅里拌成「咖喱烩饭」端锅吃。'
    },
    {
      id: 'soy-milk-nabe-pot',
      title: '日式豆乳娃娃菜嫩豆腐小锅',
      subtitle: '温润豆香裹着清甜白菜，喝一口像晒到冬日太阳',
      categoryTag: '日式一锅煮',
      level: 2,
      moods: ['soup', 'gentle', 'fresh'],
      prepMinutes: 10,
      dishCost: '仅洗 1 口小锅',
      potsSaved: 2,
      estimatedCost: '约 ¥9',
      servings: '1 人食',
      healingQuote: '把噪音留在门外，听着豆乳小锅微微冒泡的声音，给自己十分钟安静的独处。',
      coreIngredients: ['豆浆', '娃娃菜', '嫩豆腐'],
      optionalIngredients: ['肥牛卷', '金针菇', '香菇', '蟹柳', '粉丝'],
      pantryIngredients: ['生抽', '盐', '白胡椒'],
      ingredientDetails: [
        '无糖豆浆 250ml + 清水 150ml',
        '娃娃菜 1 小颗（手撕大片）',
        '嫩豆腐 半盒、香菇/金针菇 1 把',
        '可选：肥牛卷或蟹柳 少许',
        '生抽 1 勺、盐 少许、白胡椒 少许'
      ],
      steps: [
        { text: '小锅先放 150ml 清水和 1 勺生抽，铺入娃娃菜帮、香菇、嫩豆腐中火煮 4 分钟。', minutes: 4 },
        { text: '倒入无糖豆浆转中小火（不要大火猛滚防结皮），下入白菜叶和肥牛卷煮 3 分钟。', minutes: 3, tip: '豆浆一定要中小火微沸，才不会噗锅起渣' },
        { text: '加一点点盐和白胡椒粉调味即可关火。', minutes: 0 },
        { text: '趁温热连菜带汤慢慢吃，清爽不油腻。', minutes: 0 }
      ],
      platingNote: '没有无糖豆浆也可以用纯牛奶替代，一样是温柔奶白汤底。'
    },
    {
      id: 'congee-leftover-rice-egg',
      title: '10 分钟隔夜饭变身滑蛋青菜咸粥',
      subtitle: '不熬一小时也能绵密起胶，最懂疲惫肠胃',
      categoryTag: '一锅暖粥',
      level: 2,
      moods: ['gentle', 'soup'],
      prepMinutes: 10,
      dishCost: '仅洗 1 口小奶锅',
      potsSaved: 2,
      estimatedCost: '约 ¥4',
      servings: '1 人食',
      healingQuote: '胃有点发凉或者熬夜透支的时候，一碗热乎乎的咸粥比任何大道理都管用。',
      coreIngredients: ['隔夜米饭', '鸡蛋', '青菜'],
      optionalIngredients: ['火腿肠', '虾仁', '肉末', '葱姜蒜', '嫩豆腐'],
      pantryIngredients: ['盐', '香油', '白胡椒'],
      ingredientDetails: [
        '隔夜米饭 1 小碗',
        '鸡蛋 1 颗（打散或直接卧蛋）',
        '青菜 1 把（手撕碎）、可选火腿丁/虾仁',
        '姜丝 3 根、盐 半茶匙、香油 半勺、白胡椒 少许'
      ],
      steps: [
        { text: '隔夜米饭加 3 倍清水放进小奶锅，丢 3 根姜丝，大火煮开转中火不停搅动 6 分钟至米粒开花变稠。', minutes: 6, tip: '隔夜米饭淀粉已糊化，煮 6 分钟就能出浓稠米油' },
        { text: '放入手撕青菜碎和火腿丁再煮 1 分钟。', minutes: 1 },
        { text: '转极小火，沿着锅边缓缓淋入打散的蛋液，静置 10 秒再轻轻推散成蛋花。', minutes: 1 },
        { text: '加盐、白胡椒和香油搅匀，趁热呼呼吹着喝。', minutes: 0 }
      ],
      platingNote: '加一小勺榨菜碎或肉松，立刻升级成深夜粤式生滚粥。'
    },
    {
      id: 'hot-sour-dumpling-soup',
      title: '酸辣紫菜汤煮冻饺子',
      subtitle: '救命囤货冻饺子，配一碗酸辣红油汤爽翻天',
      categoryTag: '一锅酸辣汤',
      level: 2,
      moods: ['soup', 'bold', 'carb'],
      prepMinutes: 8,
      dishCost: '仅洗 1 锅 1 碗',
      potsSaved: 2,
      estimatedCost: '约 ¥8',
      servings: '1 人食',
      healingQuote: '冰箱冷冻室里永远躺着一袋救命饺子，今天给它换个酸辣汤底，幸福感立刻翻倍。',
      coreIngredients: ['冻饺子'],
      optionalIngredients: ['青菜', '老干妈', '葱姜蒜', '陈醋'],
      pantryIngredients: ['生抽', '陈醋', '香油'],
      ingredientDetails: [
        '速冻饺子 10-12 颗',
        '青菜 几片（顺锅烫熟）',
        '汤底：生抽 1.5 勺、陈醋 2 勺、老干妈/辣椒油 1 勺、香油 半勺、葱花蒜末'
      ],
      sauceFormula: '万能酸辣饺子汤：陈醋 2 勺 + 生抽 1.5 勺 + 辣椒油 1 勺 + 煮饺子原汤 2 勺',
      steps: [
        { text: '大碗里直接调好酸辣汤底：生抽、陈醋、辣椒油、葱花蒜末（有紫菜虾皮更绝）。', minutes: 0 },
        { text: '小锅烧水下冻饺子，煮沸后点两次冷水，约 6 分钟至饺子全部浮起鼓肚，最后 30 秒丢几片青菜。', minutes: 6 },
        { text: '先舀两勺滚烫的饺子汤冲开碗里的调料，瞬间香气扑鼻。', minutes: 0 },
        { text: '将饺子和青菜捞进酸辣汤碗里，大口连汤带饺一起吃。', minutes: 0 }
      ],
      platingNote: '水煮完饺子的锅干干净净没有油星，清水一冲直接晾干！'
    },
    {
      id: 'sweet-spicy-rice-cake-pot',
      title: '韩式甜辣拉丝年糕锅',
      subtitle: '糯叽叽的年糕裹满浓稠甜辣酱，咬一口超解压',
      categoryTag: '一锅糯叽叽',
      level: 2,
      moods: ['carb', 'bold'],
      prepMinutes: 8,
      dishCost: '仅洗 1 口小锅',
      potsSaved: 2,
      estimatedCost: '约 ¥9',
      servings: '1 人食',
      healingQuote: '糯叽叽的口感自带安抚魔法，甜辣酱咕嘟冒泡的瞬间，烦恼也跟着融化了。',
      coreIngredients: ['年糕', '韩式辣酱'],
      optionalIngredients: ['芝士片', '蟹柳', '包菜', '洋葱', '鸡蛋', '方便面'],
      pantryIngredients: ['生抽', '白糖', '番茄酱'],
      ingredientDetails: [
        '年糕条或年糕片 180g',
        '包菜或洋葱 1 把、蟹柳/鱼丸 适量',
        '酱汁：韩式辣酱 1.5 勺、番茄酱 1 勺、生抽 1 勺、白糖 半勺',
        '可选：芝士片 1 片'
      ],
      sauceFormula: '黄金甜辣年糕汁：韩式辣酱 1.5 勺 + 番茄酱 1 勺 + 生抽 1 勺 + 糖 半勺',
      steps: [
        { text: '小锅倒一碗半清水，将所有酱汁拌匀煮开。', minutes: 1 },
        { text: '下入年糕、手撕包菜和蟹柳，中火煮 5 分钟至年糕软糯、汤汁开始浓稠。', minutes: 5, tip: '期间轻搅两下防止年糕粘底' },
        { text: '大火收汁 1 分钟，关火后趁热盖一片芝士让它融化包裹年糕。', minutes: 1 },
        { text: '直接拿叉子或筷子从锅里戳着吃！', minutes: 0 }
      ],
      platingNote: '不放一滴油也能浓香挂汁，吃完泡 1 分钟温水一冲即净。'
    },

    /* ==================== Lv.3 稍微有点精力（10分钟平底锅） ==================== */
    {
      id: 'crispy-dumpling-egg-pan',
      title: '脆底抱蛋煎饺',
      subtitle: '咔嚓冰花脆底 + 嫩滑金黄蛋液，一口双倍快乐',
      categoryTag: '平底锅脆香',
      level: 3,
      moods: ['crispy', 'carb'],
      prepMinutes: 10,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥9',
      servings: '1 人食',
      healingQuote: '当平底锅里发出细密的滋滋声，焦香脆底会告诉你：今晚的自己值得好好被款待。',
      coreIngredients: ['冻饺子', '鸡蛋'],
      optionalIngredients: ['葱姜蒜', '黑胡椒', '老干妈'],
      pantryIngredients: ['食用油', '陈醋', '盐'],
      ingredientDetails: [
        '速冻饺子 8-10 颗（无需解冻）',
        '鸡蛋 2 颗（加一小撮盐打散）',
        '食用油 1 勺、清水 半碗',
        '葱花、黑芝麻（可选）、陈醋蘸料'
      ],
      steps: [
        { text: '不粘平底锅倒 1 勺油，码入冻饺子，中小火煎 1 分钟至底部微黄。', minutes: 1 },
        { text: '倒入清水至饺子高度的 1/3，立刻盖上锅盖，中火焖煎 5 分钟至水分完全收干。', minutes: 5, tip: '听见滋滋声变响、水汽消失就是收干信号' },
        { text: '转小火，沿着饺子缝隙均匀淋入鸡蛋液，盖盖再焖 2 分钟至蛋液凝固。', minutes: 2 },
        { text: '撒葱花和黑胡椒，直接整张滑进盘子或端锅蘸醋吃，底面酥到掉渣！', minutes: 0 }
      ],
      platingNote: '用不粘锅操作，出锅后拿厨房纸趁余温一擦就几乎干净。'
    },
    {
      id: 'crispy-mantou-egg-cubes',
      title: '金黄脆皮椒盐炒剩馒头',
      subtitle: '干硬剩馒头重获新生，外酥里软满口葱香',
      categoryTag: '剩主食逆袭',
      level: 3,
      moods: ['crispy', 'carb'],
      prepMinutes: 8,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥4',
      servings: '1 人食',
      healingQuote: '别小看冰箱角落那半个硬馒头，裹上金黄蛋液煎到焦脆，它是全天下最朴素的快乐。',
      coreIngredients: ['馒头', '鸡蛋'],
      optionalIngredients: ['火腿肠', '葱姜蒜', '黑胡椒', '老干妈'],
      pantryIngredients: ['盐', '食用油'],
      ingredientDetails: [
        '剩馒头 1 个（手掰或切小块，放干的更不易吸油）',
        '鸡蛋 2 颗（加半茶匙盐打散）',
        '葱花 1 把、黑胡椒或椒盐 适量',
        '可选：火腿丁 少许'
      ],
      steps: [
        { text: '馒头切小丁，直接倒进打散的鸡蛋液里翻拌 30 秒，让每块馒头裹满蛋液。', minutes: 0, tip: '裹蛋液后馒头不吸油，表面更金黄酥脆' },
        { text: '平底锅放少许油中火烧热，倒入馒头丁铺平，先别急着翻动，定型煎 2 分钟。', minutes: 2 },
        { text: '加入火腿丁翻炒 3 分钟，直到馒头每面都煎出咔嚓焦边。', minutes: 3 },
        { text: '出锅前撒一大把葱花和黑胡椒/椒盐颠匀，趁热咔嚓咔嚓吃完。', minutes: 0 }
      ],
      platingNote: '配一杯热茶或牛奶，5 块钱吃出深夜大排档的满足感。'
    },
    {
      id: 'laoganma-fried-rice',
      title: '锅气老干妈午餐肉黄金炒饭',
      subtitle: '粒粒分明焦香微辣，一勺挖到底的碳水暴击',
      categoryTag: '10分钟快手炒',
      level: 3,
      moods: ['carb', 'bold'],
      prepMinutes: 8,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥8',
      servings: '1 人食',
      healingQuote: '疲惫的时候不需要精致摆盘，一口带着焦香锅气的热炒饭就能把灵魂拉回身体。',
      coreIngredients: ['隔夜米饭', '鸡蛋', '老干妈'],
      optionalIngredients: ['午餐肉', '火腿肠', '玉米粒', '青菜', '葱姜蒜'],
      pantryIngredients: ['生抽', '食用油'],
      ingredientDetails: [
        '隔夜米饭 1 大碗',
        '鸡蛋 2 颗',
        '午餐肉 半盒（切丁煎出焦边超香）',
        '老干妈 1.5 勺、生抽 1 勺、葱花 适量'
      ],
      steps: [
        { text: '鸡蛋打散直接浇在隔夜米饭上拌匀，让每粒米都裹上黄金蛋液。', minutes: 0, tip: '蛋液拌饭法：新手也能炒出粒粒分明的黄金炒饭，还不粘锅' },
        { text: '平底锅少油中火，先下午餐肉丁煎 2 分钟至边缘微焦出油。', minutes: 2 },
        { text: '倒入黄金米饭中大火翻炒 4 分钟至米粒松散弹跳。', minutes: 4 },
        { text: '沿锅边烹入 1 勺生抽激香，拌入 1.5 勺老干妈和葱花翻匀出锅。', minutes: 1 }
      ],
      platingNote: '顺手切两片青菜梗最后 30 秒丢进去，脆爽解腻还不增加洗锅量。'
    },
    {
      id: 'garlic-butter-shrimp-cabbage',
      title: '黑椒黄油蒜香虾仁煎包菜',
      subtitle: '脆甜包菜吸饱虾油与蒜香，低脂高蛋白超爽口',
      categoryTag: '轻负担快炒',
      level: 3,
      moods: ['fresh', 'gentle'],
      prepMinutes: 9,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥13',
      servings: '1 人食',
      healingQuote: '想吃得轻盈一点但又不想啃冷冰冰的草？热乎脆甜的黄油蒜香包菜刚好接住你。',
      coreIngredients: ['虾仁', '包菜'],
      optionalIngredients: ['葱姜蒜', '黄油', '黑胡椒', '玉米粒', '胡萝卜'],
      pantryIngredients: ['生抽', '黑胡椒', '盐'],
      ingredientDetails: [
        '虾仁 10-12 只（解冻擦干水分）',
        '包菜 半颗（手撕大片）',
        '黄油 10g（或食用油）、蒜末 2 瓣',
        '生抽 1 勺、黑胡椒碎 适量'
      ],
      steps: [
        { text: '平底锅融化黄油，中小火煎虾仁至两面变红卷曲（约 2 分钟），推到锅边。', minutes: 2 },
        { text: '锅另一侧放蒜末爆香，丢进手撕包菜转大火快炒 3 分钟至边缘微焦、叶片脆嫩。', minutes: 3, tip: '包菜手撕比刀切更挂汁，也省洗案板' },
        { text: '将虾仁和包菜汇合，淋 1 勺生抽、多拧几圈黑胡椒碎翻匀 30 秒即可出锅。', minutes: 1 }
      ],
      platingNote: '全程不加水，锁住包菜清甜，吃起来像居酒屋铁板料理。'
    },
    {
      id: 'crispy-tofu-sweet-chili',
      title: '焦脆锅塌老豆腐配葱蒜汁',
      subtitle: '外皮焦香起壳，咬开是滚烫爆汁的豆香',
      categoryTag: '脆皮煎物',
      level: 3,
      moods: ['crispy', 'bold'],
      prepMinutes: 10,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥5',
      servings: '1 人食',
      healingQuote: '只要一块三块钱的老豆腐，耐心煎到两面金黄，就能收获极其踏实的烟火安慰。',
      coreIngredients: ['老豆腐'],
      optionalIngredients: ['鸡蛋', '葱姜蒜', '老干妈', '青菜'],
      pantryIngredients: ['生抽', '蚝油', '陈醋', '白糖'],
      ingredientDetails: [
        '老豆腐 1 块（切片用厨房纸吸干水）',
        '可选：鸡蛋 1 颗（裹蛋液更香嫩）',
        '灵魂脆壳汁：生抽 1.5 勺、蚝油 1 勺、陈醋 半勺、白糖 半勺、蒜末、半勺辣油、清水 3 勺'
      ],
      sauceFormula: '焦脆浇汁：生抽 1.5 勺 + 蚝油 1 勺 + 陈醋 半勺 + 糖 半勺 + 蒜末',
      steps: [
        { text: '老豆腐切片吸干表面水分，平底锅少油中火铺开，每面耐心煎 3 分钟至金黄起脆壳。', minutes: 6, tip: '不要频繁翻面，等底面完全结壳再翻就不会碎' },
        { text: '趁煎豆腐的空档，把调味料在小碗里搅匀备用。', minutes: 0 },
        { text: '两面焦脆后沿锅边淋入调料汁，大火咕嘟收汁 1 分钟让每块豆腐吸饱香气。', minutes: 1 },
        { text: '撒葱花关火，趁外酥里嫩直接夹着吃。', minutes: 0 }
      ],
      platingNote: '如果想吃干脆口感，也可以不收汁，煎脆后直接蘸椒盐或辣椒面！'
    },
    {
      id: 'onion-beef-rice-bowl',
      title: '10 分钟吉野家风洋葱肥牛盖饭',
      subtitle: '焦糖软洋葱配鲜嫩肥牛，咸甜汤汁浸透米饭',
      categoryTag: '日式盖饭',
      level: 3,
      moods: ['carb', 'gentle'],
      prepMinutes: 10,
      dishCost: '仅洗 1 锅 1 碗',
      potsSaved: 1,
      estimatedCost: '约 ¥15',
      servings: '1 人食',
      healingQuote: '洋葱炒软后的清甜和酱油的咸鲜撞在一起，就是加班回家最想闻到的味道。',
      coreIngredients: ['肥牛卷', '洋葱', '隔夜米饭'],
      optionalIngredients: ['鸡蛋', '青菜', '葱姜蒜'],
      pantryIngredients: ['生抽', '蚝油', '白糖'],
      ingredientDetails: [
        '肥牛卷 120g',
        '洋葱 半颗（切丝）',
        '隔夜米饭 1 碗（热好铺碗底）',
        '日式寿喜风汁：生抽 2 勺、蚝油 1 勺、白糖 1 勺、清水 半碗'
      ],
      sauceFormula: '快手牛丼汁：生抽 2 勺 + 蚝油 1 勺 + 白糖 1 勺 + 清水半碗',
      steps: [
        { text: '平底锅少油中小火，把洋葱丝炒 3 分钟至半透明微焦、散出甜香。', minutes: 3 },
        { text: '倒入调好的牛丼汁，煮开后铺入肥牛卷，中火煮 3 分钟至熟透并略微收汁。', minutes: 3, tip: '用筷子把肥牛滑散，沾满汤汁更入味' },
        { text: '把肥牛、洋葱连同鲜甜汤汁一起豪迈地浇在热米饭上。', minutes: 0 },
        { text: '若有可生食鸡蛋磕一颗蛋黄在正中，拌匀大口开炫！', minutes: 0 }
      ],
      platingNote: '边角烫两片青菜盖边，配色好看又解腻。'
    },
    {
      id: 'sour-spicy-potato-shreds',
      title: '脆爽酸辣炝炒土豆丝盖面',
      subtitle: '根根爽脆带醋香，专治没胃口的闷热傍晚',
      categoryTag: '爽脆快炒',
      level: 3,
      moods: ['fresh', 'bold', 'crispy'],
      prepMinutes: 10,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥5',
      servings: '1 人食',
      healingQuote: '清脆利落的“咯吱”口感和锅边激出的那一缕陈醋香，专治各种提不起精神。',
      coreIngredients: ['土豆', '陈醋'],
      optionalIngredients: ['胡萝卜', '葱姜蒜', '老干妈', '挂面'],
      pantryIngredients: ['陈醋', '生抽', '盐'],
      ingredientDetails: [
        '土豆 1 颗（用擦丝器直接擦成细丝，冲一遍水去淀粉）',
        '蒜片 2 瓣、干辣椒或老干妈半勺',
        '陈醋 2 勺、生抽 1 勺、盐 半茶匙'
      ],
      steps: [
        { text: '土豆擦丝后流水冲去表面淀粉并沥干（这是爽脆不粘锅的秘诀）。', minutes: 1, tip: '用擦丝器 30 秒搞定，完全不考验刀工' },
        { text: '平底锅热油，蒜片爆香后大火倒入土豆丝快速翻炒 2 分钟。', minutes: 2 },
        { text: '沿热锅边先淋 1 勺陈醋激香，加盐和生抽继续大火炒 2 分钟至断生仍脆爽。', minutes: 2 },
        { text: '关火前再沿锅边补 1 勺陈醋翻匀，酸香清脆直冲天灵盖。', minutes: 0 }
      ],
      platingNote: '分两次放醋——第一次入味，第二次留香，是饭馆级脆爽秘诀。'
    },

    /* ==================== Lv.4 今天想好好犒劳自己（15分钟治愈料理） ==================== */
    {
      id: 'creamy-mushroom-bacon-pasta',
      title: '15 分钟奶香培根口蘑一锅奶油面',
      subtitle: '不另煮面直接一锅收汁，每一根面都裹着浓醇奶香',
      categoryTag: '治愈西式一锅面',
      level: 4,
      moods: ['carb', 'gentle'],
      prepMinutes: 15,
      dishCost: '仅洗 1 口深平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥14',
      servings: '1 人食',
      healingQuote: '把灯光调暗一点，放一首喜欢的歌，用 15 分钟为自己做一盘堪比小酒馆的奶油意面。',
      coreIngredients: ['牛奶', '培根', '香菇'],
      optionalIngredients: ['挂面', '芝士片', '黄油', '洋葱', '黑胡椒', '葱姜蒜'],
      pantryIngredients: ['黑胡椒', '盐'],
      ingredientDetails: [
        '挂面或意面 1 把',
        '培根 2 片（或午餐肉/虾仁）、香菇或口蘑 4 朵',
        '纯牛奶 200ml + 清水 150ml',
        '芝士片 1 片、黄油 10g、蒜末 2 瓣、黑胡椒 适量'
      ],
      sauceFormula: '零淡奶油浓稠法：牛奶 + 1 片芝士 + 面条自带淀粉一锅收浓',
      steps: [
        { text: '深平底锅融化黄油，中小火把培根和切片香菇煎 3 分钟至边缘微焦出油，加蒜末炒香。', minutes: 3 },
        { text: '倒入清水和牛奶，加少许盐，直接下入面条中火咕嘟 7 分钟，期间轻轻翻动防粘。', minutes: 7, tip: '面条释放的淀粉会自动把牛奶收成浓稠奶油酱' },
        { text: '汤汁剩三分之一时转小火，丢入 1 片芝士搅融，再煮 2 分钟至酱汁顺滑挂面。', minutes: 2 },
        { text: '盛盘后大方磨上厚厚一层黑胡椒，像犒劳贵宾一样犒劳自己。', minutes: 0 }
      ],
      platingNote: '不用买淡奶油，纯牛奶+芝士片就能做出毫不腻口的轻盈奶香。'
    },
    {
      id: 'crispy-skin-chicken-teriyaki',
      title: '脆皮照烧鸡腿/鸡胸配滑蛋碗',
      subtitle: '焦糖琥珀色酱汁裹着嫩滑鸡肉，仪式感满分的日式定食',
      categoryTag: '治愈定食',
      level: 4,
      moods: ['crispy', 'carb'],
      prepMinutes: 15,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥14',
      servings: '1 人食',
      healingQuote: '认真把鸡肉煎到金黄焦香的那几分钟，你会突然觉得生活其实还是牢牢握在自己手里。',
      coreIngredients: ['鸡胸肉', '隔夜米饭'],
      optionalIngredients: ['鸡蛋', '青菜', '胡萝卜', '玉米粒', '黑胡椒'],
      pantryIngredients: ['生抽', '蚝油', '白糖', '黑胡椒'],
      ingredientDetails: [
        '鸡胸肉或去骨鸡腿肉 150g（切厚片或划花刀）',
        '照烧汁：生抽 2 勺、蚝油 1 勺、蜂蜜或白糖 1 勺、清水 3 勺、黑胡椒少许',
        '热米饭 1 碗、烫青菜几根、煎蛋 1 颗'
      ],
      sauceFormula: '琥珀照烧汁：生抽 2 勺 + 蚝油 1 勺 + 糖/蜂蜜 1 勺 + 水 3 勺',
      steps: [
        { text: '鸡肉吸干水分，撒少许盐和黑胡椒，平底锅少油中小火两面共煎 5 分钟至表面金黄微焦。', minutes: 5, tip: '煎鸡胸肉切勿大火久煎，两面金黄即锁水' },
        { text: '倒入照烧汁，加盖焖煮 3 分钟让肉完全熟透。', minutes: 3 },
        { text: '开盖大火收汁 2 分钟至汤汁起密集亮泡、浓稠裹满鸡肉。', minutes: 2 },
        { text: '利用锅底余汁顺手煎颗溏心蛋或拌入青菜，码在热米饭上，淋一勺琥珀酱汁。', minutes: 2 }
      ],
      platingNote: '切开鸡肉斜码在米饭上，一秒复刻街角深夜食堂定食。'
    },
    {
      id: 'thai-basil-minced-pork-rice',
      title: '泰式焦边打抛风肉末煎蛋饭',
      subtitle: '香辣下饭的东南亚夜市烟火，配一颗流心焦边蛋',
      categoryTag: '重口治愈饭',
      level: 4,
      moods: ['bold', 'crispy', 'carb'],
      prepMinutes: 13,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥12',
      servings: '1 人食',
      healingQuote: '戳破焦边荷包蛋、让金黄蛋液淌进香辣肉末里的那一秒，所有坏情绪都会被一扫而空。',
      coreIngredients: ['肉末', '鸡蛋', '隔夜米饭'],
      optionalIngredients: ['葱姜蒜', '洋葱', '番茄', '老干妈', '黄瓜'],
      pantryIngredients: ['生抽', '蚝油', '白糖', '黑胡椒'],
      ingredientDetails: [
        '猪肉末或牛肉末 120g',
        '鸡蛋 1 颗（多一点油煎出脆蕾丝边）',
        '蒜末 3 瓣、洋葱丁或番茄丁 少许',
        '酱汁：生抽 1.5 勺、蚝油 1 勺、老干妈/小米辣 1 勺、白糖 半勺、陈醋几滴（模拟青柠酸香）'
      ],
      sauceFormula: '下饭打抛风汁：生抽 1.5 勺 + 蚝油 1 勺 + 糖 半勺 + 辣油 + 几滴醋',
      steps: [
        { text: '平底锅稍多放一勺油，高油温打入鸡蛋煎 2 分钟至蛋白边缘焦脆起蕾丝、蛋黄流心，盛出放饭上。', minutes: 2 },
        { text: '用锅里底油中大火把肉末炒散、炒 3 分钟至出油脂微微发焦。', minutes: 3, tip: '肉末煸出焦香就不腥，锅气十足' },
        { text: '下蒜末、洋葱/番茄丁炒 2 分钟，倒入酱汁大火翻炒收干 2 分钟。', minutes: 4 },
        { text: '铺在热米饭旁，切两片冰黄瓜解腻，拌开流心蛋大口享用。', minutes: 0 }
      ],
      platingNote: '先煎蛋再炒肉末，一口锅连洗都不用中间过水。'
    },
    {
      id: 'golden-tomato-shrimp-tofu-pot',
      title: '砂锅风浓番茄虾仁滑豆腐煲',
      subtitle: '红亮酸甜汤汁里卧着嫩豆腐与弹牙虾仁，暖胃又清爽',
      categoryTag: '暖胃小煲',
      level: 4,
      moods: ['soup', 'fresh', 'gentle'],
      prepMinutes: 14,
      dishCost: '仅洗 1 口小炖锅',
      potsSaved: 1,
      estimatedCost: '约 ¥15',
      servings: '1 人食',
      healingQuote: '把节奏放慢十分钟，看番茄在锅里慢慢化作温柔浓汤，今天也好好照顾自己了。',
      coreIngredients: ['番茄', '虾仁', '嫩豆腐'],
      optionalIngredients: ['金针菇', '玉米粒', '葱姜蒜', '番茄酱', '青菜'],
      pantryIngredients: ['生抽', '蚝油', '盐'],
      ingredientDetails: [
        '大番茄 2 颗（切小丁易化沙）',
        '虾仁 10 只、嫩豆腐 半盒',
        '金针菇或玉米粒 1 把',
        '葱蒜末、番茄酱 1 勺、生抽 1 勺、盐与糖 少许'
      ],
      steps: [
        { text: '小炖锅少油爆香葱蒜，先下虾仁两面煎红盛出（或推锅边），让锅底沾满鲜虾油。', minutes: 2 },
        { text: '倒入番茄丁加一小撮盐，中小火慢压炒 4 分钟成浓稠茄汁，加 1 勺番茄酱和 1 碗热水。', minutes: 4 },
        { text: '轻放入嫩豆腐块与金针菇，小火咕嘟 5 分钟入味。', minutes: 5 },
        { text: '放回虾仁再煮 1 分钟，撒葱花连锅端上桌，鲜掉眉毛！', minutes: 1 }
      ],
      platingNote: '汤汁酸甜浓郁低负担，配半碗米饭或者直接当晚餐汤煲都很舒服。'
    },
    {
      id: 'sweet-potato-cheese-skillet',
      title: '焦糖黄油烤芝士红薯小锅',
      subtitle: '拉丝芝士配绵密焦香红薯，把家变成温暖烘焙屋',
      categoryTag: '甜品治愈锅',
      level: 4,
      moods: ['crispy', 'gentle', 'carb'],
      prepMinutes: 14,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥8',
      servings: '1 人食',
      healingQuote: '成年人也有权利把甜点当正餐——焦黄酥脆的芝士和温热红薯，专治今天的不开心。',
      coreIngredients: ['红薯', '芝士片', '黄油'],
      optionalIngredients: ['牛奶', '玉米粒', '吐司'],
      pantryIngredients: ['黑胡椒', '盐'],
      ingredientDetails: [
        '红薯 1 根（约 200g，切小薄片快熟）',
        '黄油 15g、芝士片 2 片',
        '牛奶 3 勺、可选玉米粒 1 把',
        '一点点盐（咸甜交织更绝）'
      ],
      steps: [
        { text: '红薯切 0.5cm 薄片，平底锅放黄油中小火煎 3 分钟至表面微焦起香。', minutes: 3 },
        { text: '加 3 勺牛奶与 2 勺清水，盖上锅盖小火焖 6 分钟至红薯彻底软糯。', minutes: 6, tip: '小火焖煮让红薯自然渗出焦糖香' },
        { text: '用勺子稍微压松，撒上玉米粒和一小撮盐，表面铺满芝士片，盖盖再焖 2 分钟至融化微焦。', minutes: 2 },
        { text: '趁热挖着吃，拉丝的奶香混着红薯焦糖甜，幸福感爆棚。', minutes: 0 }
      ],
      platingNote: '撒一点黑胡椒或肉桂粉，立刻有咖啡馆现烤舒芙蕾的高级感。'
    },
    {
      id: 'crispy-tofu-skin-rolls',
      title: '香煎椒麻脆皮千张卷（配清爽蘸汁）',
      subtitle: '低脂酥脆的豆香卷，一口咬出咔嚓声与饱满馅料',
      categoryTag: '轻食犒劳',
      level: 4,
      moods: ['crispy', 'fresh', 'bold'],
      prepMinutes: 14,
      dishCost: '仅洗 1 口平底锅',
      potsSaved: 1,
      estimatedCost: '约 ¥9',
      servings: '1 人食',
      healingQuote: '想咬点酥脆的又怕油炸太沉重？煎到焦黄的千张卷，轻盈和满足可以同时拥有。',
      coreIngredients: ['千张', '金针菇'],
      optionalIngredients: ['胡萝卜', '黄瓜', '肥牛卷', '火腿肠', '蟹柳', '葱姜蒜'],
      pantryIngredients: ['生抽', '陈醋', '老干妈', '白糖'],
      ingredientDetails: [
        '千张/豆腐皮 2 张（切巴掌大方形）',
        '内馅任选：金针菇 / 胡萝卜丝 / 蟹柳 / 火腿丝 / 肥牛',
        '清爽蘸汁：生抽 1 勺、陈醋 1.5 勺、蒜末、半勺辣油、少许葱花'
      ],
      sauceFormula: '解腻酸辣蘸汁：陈醋 1.5 勺 + 生抽 1 勺 + 蒜末 + 辣油半勺',
      steps: [
        { text: '把金针菇和手边配菜条码在千张一端，像卷春卷一样紧紧卷起，接口朝下压实。', minutes: 3, tip: '接口朝下先煎，不用牙签也能自然封口' },
        { text: '平底锅刷一层薄油，接口朝下放入千张卷，中小火每面煎 3 分钟至表面焦黄起泡酥脆。', minutes: 6 },
        { text: '锅边滴两勺水盖盖焖 1 分钟确保内馅金针菇熟透，再开盖煎 30 秒恢复脆皮。', minutes: 2 },
        { text: '斜刀切段或直接抓着蘸酸辣汁吃，外酥里嫩又清爽！', minutes: 0 }
      ],
      platingNote: '如果懒得卷，直接把千张切宽条和金针菇一起一锅煎炒淋汁，味道一样惊艳。'
    }
  ];

  /* ==========================================================================
     情绪边角料万能公式引擎（当用户输入奇葩/自定义食材或无完美匹配时启动）
     ========================================================================== */

  const INGREDIENT_CLASSIFIERS = {
    protein: [
      '蛋', '豆腐', '肉', '牛', '猪', '鸡', '鸭', '鹅', '鱼', '虾', '蟹', '贝',
      '培根', '火腿', '香肠', '烤肠', '腊肠', '烧烤', '烤鸭', '叉烧', '卤',
      '丸', '肥牛', '午餐肉', '排骨', '羊', '千张', '豆干', '腐竹', '毛豆', '金枪鱼'
    ],
    carb: [
      '饭', '米', '面', '粉', '吐司', '面包', '馒头', '包子', '饺', '馄饨',
      '年糕', '土豆', '红薯', '山药', '芋头', '玉米', '燕麦', '意面', '乌冬', '饼', '馕'
    ],
    veggie: [
      '菜', '瓜', '茄', '椒', '笋', '菇', '菌', '藕', '萝卜', '洋葱', '西葫芦',
      '番茄', '西红柿', '西兰花', '花菜', '芹菜', '韭菜', '豆角', '豌豆', '秋葵',
      '生菜', '油麦', '菠菜', '木耳', '海带', '紫菜', '芦笋', '蒜苔', '葱'
    ],
    dairy: ['奶', '芝士', '奶酪', '黄油', '酸奶', '奶油', '豆浆'],
    cookedLeftover: ['剩', '昨晚', '外卖', '烤鸭', '烧烤', '卤味', '炸鸡', '肯德基', '麦当劳', '烤肉', '火锅']
  };

  function classifyIngredients(ingredients) {
    const groups = {
      protein: [],
      carb: [],
      veggie: [],
      dairy: [],
      cookedLeftover: [],
      other: []
    };

    const sauceNames = new Set(
      INGREDIENT_CATEGORIES.find((c) => c.id === 'sauces').items
    );

    ingredients.forEach((raw) => {
      const name = raw.trim();
      if (!name || sauceNames.has(name)) return;

      let matched = false;
      if (INGREDIENT_CLASSIFIERS.cookedLeftover.some((k) => name.includes(k))) {
        groups.cookedLeftover.push(name);
        matched = true;
      }
      if (INGREDIENT_CLASSIFIERS.protein.some((k) => name.includes(k))) {
        groups.protein.push(name);
        matched = true;
      } else if (INGREDIENT_CLASSIFIERS.carb.some((k) => name.includes(k))) {
        groups.carb.push(name);
        matched = true;
      } else if (INGREDIENT_CLASSIFIERS.veggie.some((k) => name.includes(k))) {
        groups.veggie.push(name);
        matched = true;
      } else if (INGREDIENT_CLASSIFIERS.dairy.some((k) => name.includes(k))) {
        groups.dairy.push(name);
        matched = true;
      }

      if (!matched) {
        groups.other.push(name);
      }
    });

    return groups;
  }

  const MOOD_SAUCE_FORMULAS = {
    soup: {
      name: '暖胃白胡椒浓鲜汤底',
      ratio: '生抽 1 勺 + 蚝油 半勺 + 白胡椒粉 半茶匙 + 香油 半勺 + 滚烫开水 350ml（有牛奶/豆浆加 3 勺更奶白）',
      styleName: '暖心一锅热汤',
      quotePrefix: '外面风大，先把冰箱里的边角料都聚进一锅热汤里'
    },
    crispy: {
      name: '咔嚓蒜香椒盐脆壳淋汁',
      ratio: '少许油把表面煎/烤焦脆 + 蒜末 1 勺 + 黑胡椒/椒盐 适量 + 锅边点半勺生抽激香',
      styleName: '焦香脆边料理',
      quotePrefix: '把零散的食材煎出金黄焦边，听着滋滋声就是今晚最好的白噪音'
    },
    bold: {
      name: '万能酸辣油泼醒神汁',
      ratio: '生抽 1.5 勺 + 陈醋 1.5 勺 + 蚝油 1 勺 + 老干妈/辣油 1.5 勺 + 白糖 半勺 + 蒜末 2 瓣',
      styleName: '重口香辣烩',
      quotePrefix: '情绪低电量的时候，就用一勺酸辣滚烫的万能汁把味蕾彻底唤醒'
    },
    gentle: {
      name: '温柔姜葱清鲜焖汁',
      ratio: '生抽 1 勺 + 温水 3 勺 + 姜丝 2 根 + 香油 半勺 + 一小撮盐',
      styleName: '温润清鲜焖锅',
      quotePrefix: '不折腾复杂调味，用最温和的一勺清鲜汁把冰箱残局收编成温柔晚餐'
    },
    carb: {
      name: '深夜灵魂黄油酱油拌汁',
      ratio: '生抽 1.5 勺 + 蚝油 1 勺 + 番茄酱/辣酱 1 勺 + 芝士或黄油 一小块 + 黑胡椒',
      styleName: '碳水满足一锅烩',
      quotePrefix: '别管什么营养公式了，今晚让碳水和浓郁酱汁把你的疲惫紧紧抱住'
    },
    fresh: {
      name: '轻盈酸爽油醋解腻汁',
      ratio: '陈醋 2 勺 + 生抽 1 勺 + 白糖 半勺 + 蒜末 1 勺 + 香油/橄榄油 1 勺 + 黑胡椒',
      styleName: '清爽脆嫩拌碗',
      quotePrefix: '给味蕾减减负，把冰箱角落的新鲜边角料拌出一碗脆爽轻盈'
    }
  };

  function generateLeftoverFormula({ level = 2, moods = [], ingredients = [], customIngredients = [] }) {
    const activeMood = moods[0] || 'bold';
    const sauce = MOOD_SAUCE_FORMULAS[activeMood] || MOOD_SAUCE_FORMULAS.bold;
    const lvlInfo = LAZY_LEVELS.find((l) => l.level === level) || LAZY_LEVELS[1];

    const allFoods = ingredients.filter((item) => {
      const sauceSet = new Set(INGREDIENT_CATEGORIES.find((c) => c.id === 'sauces').items);
      return !sauceSet.has(item);
    });

    const featured = customIngredients.length > 0
      ? customIngredients.slice(0, 2)
      : allFoods.slice(0, 2);

    const groups = classifyIngredients(allFoods);
    const hasCarb = groups.carb.length > 0;
    const hasProtein = groups.protein.length > 0;
    const hasVeggie = groups.veggie.length > 0;
    const hasCooked = groups.cookedLeftover.length > 0;

    const leadName = featured.length > 0 ? featured.join('×') : '冰箱残局';
    const methodNames = {
      1: activeMood === 'fresh' ? '免开火凉拌碗' : '微波炉一碗焖',
      2: activeMood === 'soup' ? '一锅暖鲜煮' : '电饭煲/小锅一锅烩',
      3: '10分钟平底锅焦香炒',
      4: '15分钟小酒馆风特调锅'
    };

    const title = `万能公式 · ${leadName}${methodNames[level] || sauce.styleName}`;
    const subtitle = `为你的「${featured.length ? featured.join('、') : '手边食材'}」实时定制，附带${sauce.name}`;

    const ingredientDetails = [];
    if (allFoods.length > 0) {
      allFoods.forEach((f) => {
        ingredientDetails.push(`${f} 适量（冰箱里剩多少用多少，无需强求精确克重）`);
      });
    } else {
      ingredientDetails.push('冰箱里任意 1-2 样蔬菜或熟食边角料');
      ingredientDetails.push('鸡蛋 1 颗或任意主食（面条/剩饭）');
    }
    if (!hasProtein) {
      ingredientDetails.push('建议补 1 颗鸡蛋或半块豆腐（增加饱腹与鲜味，没有也可省）');
    }
    if (!hasCarb && (activeMood === 'carb' || level >= 2)) {
      ingredientDetails.push('可选主食：隔夜米饭 1 碗 / 挂面 1 把 / 粉丝 1 把');
    }
    ingredientDetails.push(`黄金万能酱汁：${sauce.ratio}`);

    const leadText = allFoods.length > 0 ? allFoods.join('、') : '手边边角料';
    const steps = [];

    if (level === 1) {
      if (activeMood === 'fresh') {
        steps.push({
          text: `把「${leadText}」简单冲洗，能手撕的绝不动刀；若有需要加热的生食材（如蔬菜/粉丝），先用滚烫开水在大碗里闷泡 3 分钟后沥水。`,
          minutes: 3,
          tip: '免开火核心：手撕 + 开水闷烫，省掉菜板和炒锅'
        });
        steps.push({
          text: `直接在同一只大碗里淋入【${sauce.name}】（${sauce.ratio}），拌匀静置 2 分钟让味道渗进去。`,
          minutes: 2
        });
        steps.push({
          text: '撒点手边有的葱花、黑胡椒或熟芝麻，直接端碗享受清爽一餐。',
          minutes: 0
        });
      } else {
        steps.push({
          text: `找一只深口微波炉适用碗，把较耐热的「${groups.carb[0] || groups.veggie[0] || leadText}」铺在碗底，${hasCooked ? '熟食边角料撕块' : '其余食材'}铺在上面。`,
          minutes: 0,
          tip: '底部铺耐热或易吸汁的食材，上层放肉类或熟食'
        });
        steps.push({
          text: `调好【${sauce.name}】均匀浇在食材上，沿碗边补 2-3 勺温水防干（若想喝汤则加水至食材齐平）。`,
          minutes: 0
        });
        steps.push({
          text: '扣上一个耐热盘子留一丝缝隙，微波炉中高火叮 4 分钟；取出翻拌一下，如未完全热透再补叮 1 分钟。',
          minutes: 4,
          tip: '扣盘子代替保鲜膜，既锁水又环保'
        });
        steps.push({
          text: '趁热拌匀让每一口都挂满酱汁，只洗这一只碗就搞定！',
          minutes: 0
        });
      }
    } else if (level === 2) {
      steps.push({
        text: `小奶锅或电饭煲直接上场：把「${leadText}」简单撕成或剪成一口大小（用厨房剪刀连案板都不用洗）。`,
        minutes: 0,
        tip: '厨房剪刀是懒人救星，剪菜剪肉一步到位'
      });
      if (activeMood === 'soup') {
        steps.push({
          text: `锅里倒 350ml 清水和【${sauce.name}】煮沸，先下耐煮的${groups.carb[0] || groups.veggie[0] || '食材'}煮 4 分钟。`,
          minutes: 4
        });
        steps.push({
          text: `再放入易熟的${groups.protein[0] || groups.cookedLeftover[0] || '剩余食材'}一起咕嘟 3 分钟，尝一口咸淡微调即可关火。`,
          minutes: 3
        });
      } else {
        steps.push({
          text: `锅底刷薄油或直接加半碗水，先铺入${groups.veggie[0] || groups.carb[0] || '底菜'}，再码上其余食材，淋上【${sauce.name}】。`,
          minutes: 0
        });
        steps.push({
          text: '盖盖中小火一锅焖煮 6 分钟，开盖翻匀转中大火收汁 2 分钟至浓稠挂汁。',
          minutes: 8,
          tip: '一锅到底，食材互相借味，比单炒更香'
        });
      }
      steps.push({
        text: '桌垫一铺直接端锅开吃，吃完温水泡两分钟一冲即净。',
        minutes: 0
      });
    } else {
      const extraTime = level === 4 ? 12 : 9;
      steps.push({
        text: `平底锅倒 1 勺油中火预热，先把「${groups.protein[0] || groups.cookedLeftover[0] || featured[0] || '主食材'}」下锅煎炒 2 分钟逼出焦香与油脂。`,
        minutes: 2,
        tip: hasCooked ? '昨晚剩下的熟食干煸 2 分钟，立刻恢复刚出炉的焦香' : '煎出一点焦边是锅气的灵魂'
      });
      steps.push({
        text: `接着丢进「${hasVeggie ? groups.veggie.join('、') : (groups.carb[0] || '其余配菜')}」中大火快炒 ${level === 4 ? 4 : 3} 分钟至断生带焦边。`,
        minutes: level === 4 ? 4 : 3
      });
      steps.push({
        text: `沿滚烫锅边淋入【${sauce.name}】（${sauce.ratio}），${activeMood === 'crispy' ? '大火快颠 1 分钟锁住酥脆' : '转中火咕嘟收汁 2 分钟裹匀'}。`,
        minutes: activeMood === 'crispy' ? 1 : 2
      });
      if (level === 4) {
        steps.push({
          text: '关火前顺手窝一颗鸡蛋或铺一片芝士利用余温焖 1 分钟，撒现磨黑胡椒，体面装盘犒劳今晚的自己。',
          minutes: 1
        });
      } else {
        steps.push({
          text: '出锅装进一只大碗，厨房纸趁热一抹平底锅，轻松收工！',
          minutes: 0
        });
      }
      void extraTime;
    }

    const customMention = customIngredients.length > 0
      ? `就算冰箱里只剩下「${customIngredients.join('、')}」，`
      : '';

    return {
      id: `formula-${level}-${activeMood}-${leadName.slice(0, 12)}`,
      isFormula: true,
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
      platingNote: `万能兜底法则：只要掌握「${sauce.name}」，冰箱里任何残局都能变成下饭神器。`
    };
  }

  /* ==========================================================================
     智能匹配排序引擎
     ========================================================================== */
  function matchRecipes({ level = 2, moods = [], ingredients = [], customIngredients = [] }) {
    const selectedSet = new Set(ingredients);
    const customSet = new Set(customIngredients);

    const scored = RECIPES.map((recipe) => {
      let score = 0;
      const matchedCore = [];
      const matchedOpt = [];
      const missingCore = [];

      // 1. 洗锅底线匹配（绝不强迫懒人多洗锅）
      if (recipe.level === level) {
        score += 36;
      } else if (recipe.level < level) {
        // 更省事的菜谱依然很受欢迎
        score += 24 - (level - recipe.level) * 4;
      } else {
        // 超过当前洗锅底线，显著降权
        score -= (recipe.level - level) * 32;
      }

      // 2. 情绪/胃口匹配
      const matchedMoods = moods.filter((m) => recipe.moods.includes(m));
      if (moods.length > 0) {
        score += matchedMoods.length * 26;
        if (matchedMoods.length === 0) {
          score -= 10;
        }
      } else {
        score += 8;
      }

      // 3. 食材匹配（含模糊包含，例如“半根黄瓜”也能命中“黄瓜”）
      const matchItem = (target) => {
        if (selectedSet.has(target)) return true;
        for (const userIng of ingredients) {
          if (userIng.includes(target) || target.includes(userIng)) {
            return true;
          }
        }
        return false;
      };

      recipe.coreIngredients.forEach((ing) => {
        if (matchItem(ing)) {
          matchedCore.push(ing);
        } else {
          missingCore.push(ing);
        }
      });

      recipe.optionalIngredients.forEach((ing) => {
        if (matchItem(ing)) {
          matchedOpt.push(ing);
        }
      });

      const coreRatio = recipe.coreIngredients.length > 0
        ? matchedCore.length / recipe.coreIngredients.length
        : 0;

      if (ingredients.length > 0) {
        score += matchedCore.length * 22 + coreRatio * 28 + matchedOpt.length * 9;
        score -= missingCore.length * 8;
      }

      // 检查是否有自定义食材完全没被这道菜用上
      let matchedCustomCount = 0;
      customSet.forEach((cIng) => {
        const allRecipeIngs = [...recipe.coreIngredients, ...recipe.optionalIngredients];
        if (allRecipeIngs.some((rIng) => cIng.includes(rIng) || rIng.includes(cIng))) {
          matchedCustomCount += 1;
        }
      });

      // 计算直观匹配百分比（52% ~ 99%）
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
        matchedCustomCount
      };
    });

    scored.sort((a, b) => b.score - a.score);

    // 判断是否自动触发「情绪边角料万能公式」
    const topMatch = scored[0];
    const hasUnmatchedCustom = customIngredients.length > 0 && topMatch.matchedCustomCount < customIngredients.length;
    const poorIngredientCoverage = ingredients.length >= 2 && topMatch.matchedCore.length === 0 && topMatch.matchedOpt.length <= 1;
    const shouldTriggerFormula = hasUnmatchedCustom || poorIngredientCoverage;

    const formulaRecipe = generateLeftoverFormula({
      level,
      moods,
      ingredients,
      customIngredients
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
        : '当前食材组合较特别，已为你实时合成专属一锅万能公式'
    };

    const results = shouldTriggerFormula
      ? [formulaEntry, ...scored.slice(0, 5)]
      : scored.slice(0, 6);

    return {
      primary: results[0],
      alternatives: results.slice(1, 5),
      formulaEntry,
      formulaTriggered: shouldTriggerFormula,
      totalMatches: scored.filter((s) => s.recipe.level <= level).length
    };
  }

  global.LazyKitchenData = {
    LAZY_LEVELS,
    MOODS,
    INGREDIENT_CATEGORIES,
    RECIPES,
    generateLeftoverFormula,
    matchRecipes
  };
})(typeof window !== 'undefined' ? window : globalThis);
