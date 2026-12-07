/**
 * 一锅治愈所 · Lazy Mood Kitchen v3.6
 * 72 道原创低洗锅治愈食谱库 + 94 种日常冰箱食材 + 全量食材平替与中文俗名词典
 */

import { EXTRA_RECIPES } from './recipesExtra.js';

export const LAZY_LEVELS = [
  {
    "level": 1,
    "code": "Lv.1",
    "title": "连火都不想开",
    "shortTitle": "免开火",
    "desc": "微波炉 / 焖泡 / 拌一拌，只洗 1 个碗",
    "washTag": "洗 1 碗",
    "potsSaved": 3,
    "methodHint": "微波炉高火或开水焖泡，绝不动锅铲"
  },
  {
    "level": 2,
    "code": "Lv.2",
    "title": "只想洗一口锅",
    "shortTitle": "一锅出",
    "desc": "电饭煲一锅焖 / 小奶锅一锅煮，端锅直吃",
    "washTag": "只洗 1 锅",
    "potsSaved": 2,
    "methodHint": "小奶锅或电饭煲一锅到底，连盘子都省了"
  },
  {
    "level": 3,
    "code": "Lv.3",
    "title": "稍微有点精力",
    "shortTitle": "10分钟快手",
    "desc": "10 分钟快手煎炒，只动一口不粘平底锅",
    "washTag": "1 口平底锅",
    "potsSaved": 1,
    "methodHint": "一口平底锅依次煎炒出锅，厨房纸一擦即净"
  },
  {
    "level": 4,
    "code": "Lv.4",
    "title": "想好好犒劳自己",
    "shortTitle": "15分钟治愈",
    "desc": "15 分钟小仪式感料理，给今天一个体面收尾",
    "washTag": "微仪式感",
    "potsSaved": 1,
    "methodHint": "多花 5 分钟收汁摆盘，烟火气里把自己哄好"
  }
];

export const MOODS = [
  {
    "id": "soup",
    "label": "想喝热乎汤水",
    "sub": "暖胃熨帖",
    "accent": "persimmon"
  },
  {
    "id": "crispy",
    "label": "想咬酥脆的",
    "sub": "咔嚓解压",
    "accent": "ochre"
  },
  {
    "id": "bold",
    "label": "需要重口唤醒",
    "sub": "酸辣鲜香",
    "accent": "persimmon"
  },
  {
    "id": "gentle",
    "label": "清淡抚慰胃",
    "sub": "软糯温和",
    "accent": "olive"
  },
  {
    "id": "carb",
    "label": "深夜罪恶碳水",
    "sub": "碳水放纵",
    "accent": "ochre"
  },
  {
    "id": "fresh",
    "label": "清爽解腻",
    "sub": "轻盈脆嫩",
    "accent": "olive"
  }
];

export const INGREDIENT_CATEGORIES = [
  {
    "id": "egg_dairy",
    "label": "蛋奶豆",
    "items": [
      "鸡蛋",
      "嫩豆腐",
      "老豆腐",
      "玉子豆腐",
      "芝士片",
      "牛奶",
      "豆浆",
      "酸奶",
      "淡奶油",
      "千张",
      "腐竹",
      "皮蛋",
      "咸鸭蛋",
      "鹌鹑蛋"
    ]
  },
  {
    "id": "carbs",
    "label": "主食碳水",
    "items": [
      "隔夜米饭",
      "挂面",
      "方便面",
      "乌冬面",
      "意面",
      "米粉",
      "粉丝",
      "吐司",
      "馒头",
      "手抓饼",
      "饺子皮",
      "年糕",
      "燕麦片",
      "土豆",
      "红薯",
      "贝贝南瓜",
      "山药",
      "魔芋丝"
    ]
  },
  {
    "id": "veggies",
    "label": "蔬菜菌菇",
    "items": [
      "番茄",
      "娃娃菜",
      "青菜",
      "菠菜",
      "生菜",
      "包菜",
      "黄瓜",
      "西葫芦",
      "茄子",
      "青椒",
      "豆芽",
      "西兰花",
      "洋葱",
      "胡萝卜",
      "玉米粒",
      "白萝卜",
      "冬瓜",
      "金针菇",
      "香菇",
      "口蘑",
      "杏鲍菇",
      "木耳",
      "紫菜",
      "葱姜蒜"
    ]
  },
  {
    "id": "meat",
    "label": "肉蛋海鲜",
    "items": [
      "午餐肉",
      "肥牛卷",
      "肥羊卷",
      "火腿肠",
      "培根",
      "五花肉",
      "广式腊肠",
      "鸡胸肉",
      "鸡腿肉",
      "鸡翅",
      "肉末",
      "卤牛肉",
      "牛肉丸",
      "虾仁",
      "蟹柳",
      "巴沙鱼",
      "金枪鱼罐头",
      "鸭血",
      "冻饺子",
      "速冻馄饨"
    ]
  },
  {
    "id": "sauces",
    "label": "灵魂调料",
    "items": [
      "生抽",
      "老干妈",
      "番茄酱",
      "蚝油",
      "芝麻酱",
      "陈醋",
      "黄油",
      "咖喱块",
      "韩式辣酱",
      "黑胡椒",
      "豆瓣酱",
      "沙茶酱",
      "腐乳",
      "榨菜",
      "酸菜",
      "泡菜",
      "辣椒面",
      "蜂蜜"
    ]
  }
];

export const INGREDIENT_ALIASES = {
  "西红柿": "番茄",
  "圣女果": "番茄",
  "小番茄": "番茄",
  "泡面": "方便面",
  "方便面饼": "方便面",
  "拉面": "方便面",
  "公仔面": "方便面",
  "米饭": "隔夜米饭",
  "剩饭": "隔夜米饭",
  "冷饭": "隔夜米饭",
  "白米饭": "隔夜米饭",
  "面条": "挂面",
  "细面": "挂面",
  "龙须面": "挂面",
  "意大利面": "意面",
  "通心粉": "意面",
  "乌冬": "乌冬面",
  "肥牛": "肥牛卷",
  "牛肉卷": "肥牛卷",
  "牛肉片": "肥牛卷",
  "肥羊": "肥羊卷",
  "羊肉卷": "肥羊卷",
  "饺子": "冻饺子",
  "水饺": "冻饺子",
  "速冻饺子": "冻饺子",
  "速冻水饺": "冻饺子",
  "馄饨": "速冻馄饨",
  "云吞": "速冻馄饨",
  "抄手": "速冻馄饨",
  "芝士": "芝士片",
  "奶酪": "芝士片",
  "马苏里拉": "芝士片",
  "豆腐": "嫩豆腐",
  "内酯豆腐": "嫩豆腐",
  "日本豆腐": "玉子豆腐",
  "鸡蛋豆腐": "玉子豆腐",
  "北豆腐": "老豆腐",
  "卤水豆腐": "老豆腐",
  "松花蛋": "皮蛋",
  "咸蛋": "咸鸭蛋",
  "咸蛋黄": "咸鸭蛋",
  "大白菜": "娃娃菜",
  "白菜": "娃娃菜",
  "油菜": "青菜",
  "上海青": "青菜",
  "小白菜": "青菜",
  "圆白菜": "包菜",
  "卷心菜": "包菜",
  "甘蓝": "包菜",
  "大头菜": "包菜",
  "绿豆芽": "豆芽",
  "黄豆芽": "豆芽",
  "西蓝花": "西兰花",
  "花椰菜": "西兰花",
  "菜花": "西兰花",
  "彩椒": "青椒",
  "尖椒": "青椒",
  "甜椒": "青椒",
  "白蘑菇": "口蘑",
  "蘑菇": "香菇",
  "平菇": "香菇",
  "黑木耳": "木耳",
  "海苔": "紫菜",
  "小葱": "葱姜蒜",
  "大葱": "葱姜蒜",
  "葱花": "葱姜蒜",
  "蒜末": "葱姜蒜",
  "大蒜": "葱姜蒜",
  "生姜": "葱姜蒜",
  "干豆腐": "千张",
  "豆腐皮": "千张",
  "百叶": "千张",
  "火腿": "火腿肠",
  "香肠": "火腿肠",
  "烤肠": "火腿肠",
  "腊肠": "广式腊肠",
  "广味香肠": "广式腊肠",
  "鸡肉": "鸡胸肉",
  "鸡腿": "鸡腿肉",
  "琵琶腿": "鸡腿肉",
  "鸡中翅": "鸡翅",
  "大虾": "虾仁",
  "鲜虾": "虾仁",
  "龙利鱼": "巴沙鱼",
  "鱼柳": "巴沙鱼",
  "吞拿鱼": "金枪鱼罐头",
  "金枪鱼": "金枪鱼罐头",
  "鱼丸": "牛肉丸",
  "肉丸": "牛肉丸",
  "猪肉末": "肉末",
  "牛肉末": "肉末",
  "肉馅": "肉末",
  "地瓜": "红薯",
  "番薯": "红薯",
  "南瓜": "贝贝南瓜",
  "马铃薯": "土豆",
  "洋芋": "土豆",
  "玉米": "玉米粒",
  "甜玉米": "玉米粒",
  "燕麦": "燕麦片",
  "麦片": "燕麦片",
  "魔芋结": "魔芋丝",
  "魔芋": "魔芋丝",
  "米线": "米粉",
  "河粉": "米粉",
  "纯牛奶": "牛奶",
  "鲜奶": "牛奶",
  "奶油": "淡奶油",
  "辣椒油": "老干妈",
  "辣酱": "老干妈",
  "辣白菜": "泡菜",
  "韩国泡菜": "泡菜",
  "郫县豆瓣酱": "豆瓣酱",
  "老坛酸菜": "酸菜",
  "米醋": "陈醋",
  "香醋": "陈醋",
  "酱油": "生抽",
  "龙口粉丝": "粉丝",
  "粉条": "粉丝",
  "面包": "吐司",
  "方包": "吐司"
};

export const INGREDIENT_SWAPS = {
  "鸡蛋": ["嫩豆腐（补嫩滑口感）", "午餐肉丁", "蟹柳丝"],
  "嫩豆腐": ["老豆腐切薄片", "玉子豆腐", "鸡蛋羹替代", "千张丝"],
  "老豆腐": ["千张 / 豆干", "嫩豆腐（轻煎）", "杏鲍菇厚片"],
  "玉子豆腐": ["嫩豆腐", "鸡蛋羹", "老豆腐薄片"],
  "芝士片": ["马苏里拉芝士碎", "黄油 + 2 勺牛奶", "咸蛋黄碎"],
  "牛奶": ["无糖豆浆", "淡奶 / 奶粉冲调", "椰奶"],
  "豆浆": ["纯牛奶", "燕麦奶", "清水 + 1 片芝士"],
  "酸奶": ["纯牛奶", "淡奶油", "沙拉酱少许"],
  "淡奶油": ["纯牛奶 100ml + 芝士半片", "黄油 + 纯牛奶", "椰浆"],
  "千张": ["老豆腐薄片", "腐竹（泡软）", "蛋皮"],
  "腐竹": ["千张", "油豆腐泡", "老豆腐条"],
  "皮蛋": ["熟鸡蛋", "卤蛋", "咸鸭蛋"],
  "咸鸭蛋": ["芝士片（补咸香）", "皮蛋", "腐乳半块"],
  "鹌鹑蛋": ["鸡蛋 1 颗", "牛肉丸", "卤蛋"],
  "隔夜米饭": ["方便面饼", "年糕片", "剩馒头丁", "热米饭晾 5 分钟"],
  "挂面": ["方便面", "龙口粉丝", "乌冬面", "米粉"],
  "方便面": ["细挂面 + 少许老抽", "乌冬面", "年糕条"],
  "乌冬面": ["宽挂面", "方便面", "年糕条", "意面"],
  "意面": ["粗挂面", "乌冬面", "通心粉"],
  "米粉": ["龙口粉丝", "细挂面", "魔芋丝"],
  "粉丝": ["细挂面", "米粉", "金针菇（低碳水版）", "魔芋丝"],
  "吐司": ["剩馒头切片", "手抓饼", "法棍 / 餐包"],
  "馒头": ["厚吐司切丁", "剩大饼", "年糕丁"],
  "手抓饼": ["吐司", "饺子皮叠铺", "剩大饼"],
  "饺子皮": ["手抓饼", "吐司压薄", "混沌皮"],
  "年糕": ["宽粉 / 粉丝", "方便面饼", "切小块的土豆"],
  "燕麦片": ["隔夜米饭", "小米", "吐司撕碎"],
  "土豆": ["红薯", "山药", "贝贝南瓜"],
  "红薯": ["贝贝南瓜", "土豆 + 少许蜂蜜", "山药"],
  "贝贝南瓜": ["红薯", "土豆", "老南瓜"],
  "山药": ["土豆", "白萝卜", "嫩南瓜"],
  "魔芋丝": ["龙口粉丝", "金针菇", "细米粉"],
  "番茄": ["番茄酱 2 勺 + 半勺糖", "小番茄 1 把", "番茄底料半块"],
  "娃娃菜": ["大白菜叶", "手撕包菜", "青菜 / 生菜"],
  "青菜": ["娃娃菜", "生菜", "菠菜", "手撕包菜"],
  "菠菜": ["青菜", "娃娃菜", "生菜"],
  "生菜": ["黄瓜片", "娃娃菜叶", "包菜丝"],
  "包菜": ["娃娃菜", "生菜", "青菜"],
  "黄瓜": ["生菜丝", "白萝卜薄片", "西葫芦（快烫）"],
  "西葫芦": ["黄瓜", "冬瓜薄片", "青菜"],
  "茄子": ["西葫芦", "杏鲍菇厚片", "土豆条"],
  "青椒": ["洋葱块", "西葫芦", "包菜"],
  "豆芽": ["金针菇", "包菜丝", "娃娃菜丝"],
  "西兰花": ["青菜", "包菜", "西葫芦"],
  "洋葱": ["大葱白段", "包菜丝（同样清甜）", "胡萝卜细丝"],
  "胡萝卜": ["玉米粒", "番茄丁", "青椒丁"],
  "玉米粒": ["胡萝卜丁", "青豆", "土豆小丁"],
  "白萝卜": ["冬瓜", "山药", "娃娃菜帮"],
  "冬瓜": ["白萝卜", "西葫芦", "娃娃菜"],
  "金针菇": ["香菇切片", "杏鲍菇撕条", "豆芽", "粉丝"],
  "香菇": ["口蘑", "金针菇", "杏鲍菇"],
  "口蘑": ["香菇", "杏鲍菇", "金针菇"],
  "杏鲍菇": ["口蘑", "香菇", "老豆腐条"],
  "木耳": ["香菇", "海带丝", "金针菇"],
  "紫菜": ["青菜碎", "葱花 + 几滴香油", "海苔碎"],
  "葱姜蒜": ["洋葱碎", "蒜粉 / 胡椒粉", "直接省略也不翻车"],
  "午餐肉": ["火腿肠", "培根", "肥牛卷", "煎蛋"],
  "肥牛卷": ["午餐肉片", "培根", "肥羊卷", "鸡胸肉薄片"],
  "肥羊卷": ["肥牛卷", "五花肉薄片", "牛肉丸"],
  "火腿肠": ["午餐肉", "培根", "蟹柳", "广式腊肠"],
  "培根": ["火腿肠", "午餐肉", "广式腊肠", "五花肉薄片"],
  "五花肉": ["肥牛卷", "培根", "午餐肉"],
  "广式腊肠": ["培根", "午餐肉", "火腿肠"],
  "鸡胸肉": ["去骨鸡腿肉", "午餐肉", "巴沙鱼", "虾仁"],
  "鸡腿肉": ["鸡胸肉", "鸡翅", "午餐肉"],
  "鸡翅": ["去骨鸡腿肉", "鸡胸肉块", "五花肉"],
  "肉末": ["火腿 / 午餐肉捏碎", "肥牛剪碎", "老豆腐捏碎（素版）"],
  "卤牛肉": ["肥牛卷", "午餐肉", "火腿肠"],
  "牛肉丸": ["鱼丸 / 贡丸", "午餐肉块", "蟹柳"],
  "虾仁": ["蟹柳", "巴沙鱼块", "午餐肉", "鸡蛋"],
  "蟹柳": ["虾仁", "火腿肠", "牛肉丸 / 午餐肉"],
  "巴沙鱼": ["虾仁", "鸡胸肉薄片", "嫩豆腐"],
  "金枪鱼罐头": ["午餐肉丁", "煎蛋碎", "即食鸡胸肉撕丝"],
  "鸭血": ["嫩豆腐", "牛肉丸", "千张丝"],
  "冻饺子": ["速冻馄饨", "云吞", "年糕条 + 肉丸"],
  "速冻馄饨": ["冻饺子", "细挂面", "牛肉丸 + 粉丝"],
  "生抽": ["味极鲜 / 蒸鱼豉油", "盐 + 少许蚝油"],
  "老干妈": ["辣椒面 + 热油", "韩式辣酱", "豆瓣酱半勺"],
  "番茄酱": ["熟番茄多放半颗炒沙", "糖醋汁（陈醋 + 白糖）"],
  "蚝油": ["生抽 1 勺 + 半小撮白糖", "鸡精 / 菌菇鲜"],
  "芝麻酱": ["花生酱", "蚝油 + 香油 + 熟芝麻"],
  "陈醋": ["米醋 / 香醋", "新鲜柠檬汁"],
  "黄油": ["普通食用油 + 1 勺牛奶", "猪油", "香油"],
  "咖喱块": ["黑胡椒 + 牛奶 + 生抽", "番茄酱 + 蚝油"],
  "韩式辣酱": ["老干妈 + 番茄酱 + 半勺糖", "豆瓣酱 + 番茄酱"],
  "黑胡椒": ["白胡椒粉", "孜然粉 / 椒盐", "五香粉"],
  "豆瓣酱": ["老干妈 + 半勺生抽", "韩式辣酱", "甜面酱 + 辣椒面"],
  "沙茶酱": ["花生酱 1 勺 + 蚝油 1 勺 + 少许蒜末", "老干妈 + 蚝油"],
  "腐乳": ["芝麻酱 + 半勺生抽", "咸蛋黄半颗", "豆瓣酱少许"],
  "榨菜": ["酸菜", "泡菜", "萝卜干 / 咸菜"],
  "酸菜": ["泡菜", "榨菜 + 1 勺陈醋", "番茄（酸甜风替代）"],
  "泡菜": ["酸菜 + 半勺辣酱", "榨菜 + 老干妈", "番茄 + 辣酱"],
  "辣椒面": ["老干妈", "黑胡椒 + 孜然", "小米辣圈"],
  "蜂蜜": ["白糖", "冰糖", "雪碧 2 勺"]
};

export function getRecipeAppliance(recipe) {
  const hay = `${recipe.categoryTag || ''} ${recipe.dishCost || ''} ${recipe.title || ''} ${(recipe.steps || []).map((s) => s.text).join(' ')}`;
  if (hay.includes('微波炉')) return '微波炉';
  if (hay.includes('电饭煲')) return '电饭煲';
  if (recipe.level === 1) return '免开火 / 开水焖';
  if (hay.includes('平底锅')) return '不粘平底锅';
  if (hay.includes('炖锅') || hay.includes('砂锅')) return '小炖锅';
  if (hay.includes('奶锅') || hay.includes('汤锅')) return '小奶锅';
  return recipe.level <= 2 ? '一口小锅' : '不粘平底锅';
}

export const APPLIANCE_FILTERS = [
  '全部厨具',
  '微波炉',
  '电饭煲',
  '小奶锅',
  '不粘平底锅',
  '免开火 / 开水焖',
];

export const DIETARY_FILTERS = [
  { id: 'no_spicy', label: '不吃辣', desc: '过滤辣酱/泡菜/麻辣风味' },
  { id: 'vegetarian', label: '蛋奶素', desc: '仅看无肉蛋奶豆蔬食' },
  { id: 'no_microwave', label: '无微波炉', desc: '排除需要微波炉的菜谱' },
  { id: 'under_10min', label: '10分钟内', desc: '极速出锅不等待' },
];

export const FRIDGE_PRESETS = [
  { id: 'rental', label: '租房标配', items: ['鸡蛋', '挂面', '番茄', '青菜'] },
  { id: 'freezer', label: '冷冻囤货', items: ['肥牛卷', '冻饺子', '金针菇', '速冻馄饨'] },
  { id: 'fitness', label: '轻食减脂', items: ['鸡胸肉', '西兰花', '嫩豆腐', '魔芋丝'] },
  { id: 'midnight', label: '深夜放纵', items: ['方便面', '芝士片', '午餐肉', '泡菜'] },
];

const MEAT_CORE_SET = new Set([
  '午餐肉', '肥牛卷', '肥羊卷', '火腿肠', '培根', '五花肉', '广式腊肠',
  '鸡胸肉', '鸡腿肉', '鸡翅', '肉末', '卤牛肉', '牛肉丸', '虾仁',
  '蟹柳', '巴沙鱼', '金枪鱼罐头', '鸭血', '冻饺子', '速冻馄饨',
]);

const SPICY_CORE_SET = new Set([
  '老干妈', '韩式辣酱', '豆瓣酱', '泡菜', '辣椒面',
]);

export function recipeMatchesFilters(recipe, filters = []) {
  if (!filters || filters.length === 0) return true;
  const cores = recipe.coreIngredients || [];
  const titleSub = `${recipe.title || ''} ${recipe.subtitle || ''} ${recipe.categoryTag || ''}`;

  for (const f of filters) {
    if (f === 'no_spicy') {
      if (cores.some((c) => SPICY_CORE_SET.has(c))) return false;
      if (/(麻辣|香辣|酸辣|甜辣|辣酱|椒麻|打抛)/.test(titleSub)) return false;
    } else if (f === 'vegetarian') {
      if (cores.some((c) => MEAT_CORE_SET.has(c))) return false;
      if (/(肥牛|肥羊|鸡|肉|虾|鱼|培根|腊肠|鸭血|饺子|馄饨|午餐肉|金枪鱼)/.test(recipe.title || '')) {
        return false;
      }
    } else if (f === 'no_microwave') {
      if (getRecipeAppliance(recipe) === '微波炉') return false;
    } else if (f === 'under_10min') {
      if ((recipe.prepMinutes || 10) > 10) return false;
    }
  }
  return true;
}

export const RECIPES = [
  {
    "id": "microwave-steamed-egg-tofu",
    "title": "微波炉嫩豆腐滑蛋羹",
    "subtitle": "6 分钟丝滑出锅，勺子舀下去像云朵",
    "categoryTag": "微波炉奇迹",
    "level": 1,
    "moods": [
      "gentle",
      "soup"
    ],
    "prepMinutes": 6,
    "dishCost": "仅洗 1 碗 1 勺",
    "potsSaved": 3,
    "estimatedCost": "约 ¥5",
    "servings": "1 人食",
    "healingQuote": "今天已经很辛苦了，胃不需要任何尖锐的刺激，只要一碗温热顺滑的蛋羹轻轻托住。",
    "coreIngredients": [
      "鸡蛋",
      "嫩豆腐"
    ],
    "optionalIngredients": [
      "葱姜蒜",
      "虾仁",
      "火腿肠"
    ],
    "pantryIngredients": [
      "生抽",
      "温水",
      "香油"
    ],
    "ingredientDetails": [
      "鸡蛋 2 颗",
      "嫩豆腐 半盒（约 150g）",
      "温水 约 120ml（蛋液的 1.5 倍）",
      "生抽 1 勺、香油 半勺、盐 1 小撮",
      "可选：虾仁 3 只或葱花少许"
    ],
    "sauceFormula": "淋汁：生抽 1 勺 + 香油 半勺 + 一点点温开水搅匀，出炉浇面",
    "steps": [
      {
        "text": "找一只可进微波炉的深碗，将嫩豆腐用勺子直接挖成小块铺在碗底。",
        "minutes": 0,
        "tip": "不用切菜板，勺子直接舀省洗一块板"
      },
      {
        "text": "磕入 2 颗鸡蛋，加一小撮盐与 120ml 温水搅散，轻轻撇去表面浮沫。",
        "minutes": 0
      },
      {
        "text": "碗口扣一个耐热小碟或扎了孔的保鲜膜，微波炉中高火叮 4 分钟。",
        "minutes": 4,
        "tip": "不同微波炉功率不同，若中间还晃动再补叮 1 分钟"
      },
      {
        "text": "取出后浇上生抽与香油，撒上葱花，趁热一勺勺挖着吃。",
        "minutes": 0
      }
    ],
    "platingNote": "全程在一只大碗里完成，吃完清水一冲就干净。",
    "cover": "assets/dish_microwave_egg.jpg"
  },
  {
    "id": "sesame-cold-noodle-bowl",
    "title": "三分钟麻酱酸辣拌粉丝",
    "subtitle": "开水一闷，浓稠麻酱裹住每一根粉条",
    "categoryTag": "开水闷泡",
    "level": 1,
    "moods": [
      "bold",
      "fresh"
    ],
    "prepMinutes": 5,
    "dishCost": "仅洗 1 碗 1 双筷子",
    "potsSaved": 3,
    "estimatedCost": "约 ¥6",
    "servings": "1 人食",
    "healingQuote": "发困或者提不起劲的时候，让麻酱的醇厚和陈醋的尖锐一秒钟把味蕾叫醒。",
    "coreIngredients": [
      "粉丝",
      "芝麻酱"
    ],
    "optionalIngredients": [
      "黄瓜",
      "火腿肠",
      "葱姜蒜",
      "老干妈"
    ],
    "pantryIngredients": [
      "生抽",
      "陈醋",
      "白糖"
    ],
    "ingredientDetails": [
      "龙口粉丝 1 把（极细易泡软）",
      "芝麻酱 2 勺",
      "生抽 1.5 勺、陈醋 1.5 勺、老干妈 1 勺、白糖 半勺",
      "黄瓜 半根（可选，直接掰段或刮丝）",
      "蒜末或葱花 少许"
    ],
    "sauceFormula": "灵魂麻酱汁：芝麻酱 2 勺 + 温开水 2 勺澥开 + 生抽 1.5 勺 + 陈醋 1.5 勺 + 辣油 1 勺",
    "steps": [
      {
        "text": "大碗里放入龙口粉丝，倒入滚烫开水没过粉丝，盖上盘子闷 3 分钟至透明软滑。",
        "minutes": 3,
        "tip": "龙口绿豆粉丝不需要煮，开水即可彻底泡熟"
      },
      {
        "text": "趁闷泡时间，把黄瓜洗净拍碎或用削皮刀直接削成薄片备用。",
        "minutes": 0
      },
      {
        "text": "倒掉碗里大部分泡粉水，留 2 勺热汤底，加入芝麻酱慢慢搅匀澥开。",
        "minutes": 0
      },
      {
        "text": "依次拌入生抽、陈醋、白糖、老干妈与黄瓜片，拌匀直接开嗦。",
        "minutes": 0
      }
    ],
    "platingNote": "泡粉丝留两勺温水正好用来澥麻酱，少洗一个调料碟。",
    "cover": "assets/dish_noodle_bowl.jpg"
  },
  {
    "id": "microwave-cheese-baked-rice",
    "title": "微波炉爆浆芝士番茄焗剩饭",
    "subtitle": "隔夜冷饭华丽逆袭，拉丝的热量慰藉",
    "categoryTag": "微波炉焗饭",
    "level": 1,
    "moods": [
      "carb",
      "bold"
    ],
    "prepMinutes": 5,
    "dishCost": "仅洗 1 碗 1 勺",
    "potsSaved": 3,
    "estimatedCost": "约 ¥8",
    "servings": "1 人食",
    "healingQuote": "隔夜饭不是残局，盖上一层融化的芝士，它就是深夜最温柔的放纵。",
    "coreIngredients": [
      "隔夜米饭",
      "芝士片",
      "番茄酱"
    ],
    "optionalIngredients": [
      "午餐肉",
      "火腿肠",
      "玉米粒",
      "黑胡椒",
      "鸡蛋"
    ],
    "pantryIngredients": [
      "番茄酱",
      "黑胡椒",
      "牛奶"
    ],
    "ingredientDetails": [
      "隔夜米饭 1 碗",
      "芝士片 2 片（或马苏里拉碎）",
      "番茄酱 2 勺、黑胡椒 适量",
      "午餐肉或火腿肠 3 片（用手撕成小块）",
      "玉米粒 1 把、牛奶 2 勺（防米饭干硬）"
    ],
    "sauceFormula": "快手焗饭底：番茄酱 2 勺 + 牛奶 2 勺 + 黑胡椒碎半勺，拌饭超浓郁",
    "steps": [
      {
        "text": "耐热大碗里倒入隔夜米饭，加 2 勺番茄酱、2 勺牛奶和黑胡椒拌匀。",
        "minutes": 0
      },
      {
        "text": "把午餐肉或火腿肠直接撕成小丁，连同玉米粒铺在米饭上，轻轻压平。",
        "minutes": 0,
        "tip": "手撕午餐肉比切丁更省事，边缘还带不规则口感"
      },
      {
        "text": "表面严严实实盖上 2 片芝士，微波炉高火叮 3 分钟至芝士冒泡融化。",
        "minutes": 3
      },
      {
        "text": "小心烫手取出，再撒一圈现磨黑胡椒，趁拉丝大口挖着吃。",
        "minutes": 0
      }
    ],
    "platingNote": "垫一张餐巾纸端碗，趁热一勺到底全是满足感。",
    "cover": "assets/dish_baked_rice.jpg"
  },
  {
    "id": "crispy-toast-garlic-butter",
    "title": "蒜香黄油脆边吐司配溏心蛋",
    "subtitle": "微波+热压/烤香的咔嚓酥脆，五分钟咖啡馆早餐感",
    "categoryTag": "免洗锅快手",
    "level": 1,
    "moods": [
      "crispy",
      "carb"
    ],
    "prepMinutes": 5,
    "dishCost": "仅洗 1 盘 1 刀",
    "potsSaved": 3,
    "estimatedCost": "约 ¥7",
    "servings": "1 人食",
    "healingQuote": "听见吐司边缘“咔嚓”碎裂的声音，一整天的烦躁好像也跟着散了一半。",
    "coreIngredients": [
      "吐司",
      "黄油"
    ],
    "optionalIngredients": [
      "鸡蛋",
      "芝士片",
      "培根",
      "葱姜蒜",
      "黑胡椒"
    ],
    "pantryIngredients": [
      "黑胡椒",
      "盐"
    ],
    "ingredientDetails": [
      "厚切吐司 2 片（剩吐司放干了更好烤脆）",
      "黄油 15g（室温或微波 10 秒软化）",
      "蒜末 1 勺（或蒜粉）、黑胡椒 少许",
      "可选：芝士片 1 片、鸡蛋 1 颗"
    ],
    "steps": [
      {
        "text": "小块黄油放盘子里微波 10 秒融化，混入蒜末和一小撮盐搅匀。",
        "minutes": 0
      },
      {
        "text": "把吐司正反面刷满蒜香黄油，若是厚吐司用勺背在中间压出一个浅凹槽。",
        "minutes": 0
      },
      {
        "text": "放上芝士片（或打一颗蛋并用牙签在蛋黄轻扎两下防爆），空气炸锅 180℃ 4 分钟，或微波炉高火 2 分钟烘干至边缘酥脆。",
        "minutes": 4,
        "tip": "干掉的旧吐司加热后反而比新鲜吐司更酥脆"
      },
      {
        "text": "撒现磨黑胡椒，趁热听着咔嚓声直接用手抓着吃。",
        "minutes": 0
      }
    ],
    "platingNote": "盘底垫一张烘焙油纸，吃完纸一扔，盘子几乎不用洗。",
    "cover": "assets/dish_pan_fried.jpg"
  },
  {
    "id": "smashed-cucumber-tofu-salad",
    "title": "清爽姜醋皮蛋/嫩豆腐拌黄瓜",
    "subtitle": "零油烟零负担，冰凉脆嫩一口解腻",
    "categoryTag": "免开火凉拌",
    "level": 1,
    "moods": [
      "fresh",
      "gentle"
    ],
    "prepMinutes": 4,
    "dishCost": "仅洗 1 碗 1 勺",
    "potsSaved": 3,
    "estimatedCost": "约 ¥5",
    "servings": "1 人食",
    "healingQuote": "外卖吃腻了的晚上，给身体放个假，让黄瓜的清香把油腻感统统洗掉。",
    "coreIngredients": [
      "黄瓜",
      "嫩豆腐"
    ],
    "optionalIngredients": [
      "葱姜蒜",
      "番茄",
      "老干妈"
    ],
    "pantryIngredients": [
      "生抽",
      "陈醋",
      "香油",
      "白糖"
    ],
    "ingredientDetails": [
      "黄瓜 1 根（装保鲜袋里用杯底拍裂掰段）",
      "嫩豆腐 半盒（倒扣进碗，划几刀）",
      "生抽 1.5 勺、陈醋 1.5 勺、白糖 半勺、香油 1 勺",
      "蒜末或姜末 少许"
    ],
    "sauceFormula": "解腻酸香汁：生抽 1.5 勺 + 陈醋 1.5 勺 + 糖 半勺 + 香油 1 勺",
    "steps": [
      {
        "text": "黄瓜洗净放保鲜袋里，用厚水杯底拍裂后手掰成块丢进大碗，连刀和砧板都免洗。",
        "minutes": 0,
        "tip": "保鲜袋拍黄瓜，汁水不乱溅也不沾案板"
      },
      {
        "text": "嫩豆腐直接倒扣进碗里，用勺子随意划成大块。",
        "minutes": 0
      },
      {
        "text": "碗边淋入生抽、陈醋、白糖、香油和蒜末，轻轻翻拌均匀静置 2 分钟入味。",
        "minutes": 2
      },
      {
        "text": "直接端碗开吃，冰凉爽口。",
        "minutes": 0
      }
    ],
    "platingNote": "如果冰箱还有半颗番茄，手掰进去一起拌，酸甜度瞬间翻倍。",
    "cover": "assets/dish_microwave_egg.jpg"
  },
  {
    "id": "microwave-laoganma-potato",
    "title": "微波炉粉糯老干妈拌土豆泥",
    "subtitle": "一颗土豆 6 分钟变身碳水炸弹，香辣绵密",
    "categoryTag": "微波炉奇迹",
    "level": 1,
    "moods": [
      "carb",
      "bold"
    ],
    "prepMinutes": 7,
    "dishCost": "仅洗 1 碗 1 勺",
    "potsSaved": 3,
    "estimatedCost": "约 ¥4",
    "servings": "1 人食",
    "healingQuote": "土豆是厨房里最诚实的治愈者，滚烫绵密的一口下去，所有委屈都有了着落。",
    "coreIngredients": [
      "土豆",
      "老干妈"
    ],
    "optionalIngredients": [
      "火腿肠",
      "玉米粒",
      "芝士片",
      "牛奶",
      "葱姜蒜"
    ],
    "pantryIngredients": [
      "生抽",
      "黑胡椒"
    ],
    "ingredientDetails": [
      "中等土豆 1 颗（洗净切块或整颗扎孔）",
      "老干妈豆豉辣酱 1.5 勺",
      "生抽 1 勺、黑胡椒 少许",
      "可选：牛奶 2 勺或芝士 1 片（增加顺滑奶香）"
    ],
    "steps": [
      {
        "text": "土豆洗净不用削皮，用叉子在表面多扎十几个小孔，用湿厨房纸包住放进碗里。",
        "minutes": 0,
        "tip": "湿纸巾锁水，土豆叮出来不会干瘪发硬"
      },
      {
        "text": "微波炉高火叮 5 分钟，筷子能轻松扎透即可（大土豆多叮 1 分钟）。",
        "minutes": 5
      },
      {
        "text": "趁热在碗里直接用勺背压成粗颗粒土豆泥，拌入 2 勺温水或牛奶增加绵密感。",
        "minutes": 0
      },
      {
        "text": "挖入一大勺老干妈和 1 勺生抽，拌匀趁热大口炫完。",
        "minutes": 0
      }
    ],
    "platingNote": "带皮压碎更有 Rustic 乡村烤土豆的焦香风味，还省了削皮器。",
    "cover": "assets/dish_baked_rice.jpg"
  },
  {
    "id": "milk-oat-sweet-potato-mug",
    "title": "热牛奶红薯泥甜汤",
    "subtitle": "不加一粒糖的自然暖甜，睡前喝完手脚都暖",
    "categoryTag": "微波炉暖饮",
    "level": 1,
    "moods": [
      "gentle",
      "soup"
    ],
    "prepMinutes": 7,
    "dishCost": "仅洗 1 只马克杯/碗",
    "potsSaved": 3,
    "estimatedCost": "约 ¥5",
    "servings": "1 人食",
    "healingQuote": "有些夜晚不需要咸辣大餐，只要一杯滚烫奶香的红薯甜汤，就能安心睡个好觉。",
    "coreIngredients": [
      "红薯",
      "牛奶"
    ],
    "optionalIngredients": [
      "芝士片",
      "黄油"
    ],
    "pantryIngredients": [
      "温水"
    ],
    "ingredientDetails": [
      "红薯 1 小根（约 150g）",
      "牛奶或豆浆 200ml",
      "可选：黄油 一小指甲盖（增香）"
    ],
    "steps": [
      {
        "text": "红薯洗净用湿厨房纸裹好，放进大杯或碗中，微波炉高火叮 5 分钟至软糯。",
        "minutes": 5
      },
      {
        "text": "剥去外皮，在杯子里直接用勺子压成细腻红薯泥。",
        "minutes": 0
      },
      {
        "text": "倒入牛奶搅匀，再放回微波炉高火叮 1 分钟至冒热气即可。",
        "minutes": 1
      },
      {
        "text": "捧在手里暖暖手，慢慢舀着喝。",
        "minutes": 0
      }
    ],
    "platingNote": "如果家里有豆浆，换成豆浆叮出来就是低脂版日系甘薯豆乳汤。",
    "cover": "assets/dish_microwave_egg.jpg"
  },
  {
    "id": "rice-cooker-tomato-rice",
    "title": "电饭煲整颗番茄懒人焖饭",
    "subtitle": "按键就去躺平，开盖是满屋酸甜茄香",
    "categoryTag": "电饭煲一锅焖",
    "level": 2,
    "moods": [
      "carb",
      "gentle"
    ],
    "prepMinutes": 15,
    "dishCost": "仅洗 1 只电饭煲内胆",
    "potsSaved": 2,
    "estimatedCost": "约 ¥9",
    "servings": "1-2 人食",
    "healingQuote": "把所有食材丢进电饭煲，按下煮饭键的那一刻，你就可以先去洗个热水澡了。",
    "coreIngredients": [
      "番茄",
      "午餐肉"
    ],
    "optionalIngredients": [
      "玉米粒",
      "香菇",
      "青菜",
      "鸡蛋",
      "胡萝卜",
      "黑胡椒"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "食用油",
      "大米"
    ],
    "ingredientDetails": [
      "大米 1 小杯（若用隔夜饭则加少许水焖 8 分钟即可）",
      "熟透的大番茄 1 颗（底部划十字）",
      "午餐肉 半盒（手掰块）或火腿肠 1 根",
      "玉米粒 / 香菇丁 1 把",
      "生抽 1.5 勺、蚝油 1 勺、黑胡椒 半勺、食用油 1 勺"
    ],
    "sauceFormula": "焖饭底味：生抽 1.5 勺 + 蚝油 1 勺 + 食用油 1 勺 + 黑胡椒",
    "steps": [
      {
        "text": "大米淘洗干净放进电饭煲，水比平时少放 1/4（因为番茄会出水），拌入生抽、蚝油和食用油。",
        "minutes": 0,
        "tip": "如果是隔夜米饭，加水刚好润湿米粒即可"
      },
      {
        "text": "番茄去蒂底部划十字摆在正中央，周围码上掰碎的午餐肉、玉米粒或手撕香菇。",
        "minutes": 0
      },
      {
        "text": "盖盖按「快煮」键（约 15 分钟），此时可以去沙发上刷手机或洗脸。",
        "minutes": 15
      },
      {
        "text": "跳闸后用饭勺直接把软烂的番茄戳碎，与米饭拌匀，撒黑胡椒直接端内胆开吃。",
        "minutes": 0
      }
    ],
    "platingNote": "出锅前两分钟顺手打一颗鸡蛋焖进去，拌饭更滑嫩。",
    "cover": "assets/dish_onepot_rice.jpg"
  },
  {
    "id": "one-pot-tomato-beef-noodles",
    "title": "一锅到底番茄肥牛酸汤面",
    "subtitle": "连汤带面滚烫下肚，冷风天里的终极救赎",
    "categoryTag": "一锅汤面",
    "level": 2,
    "moods": [
      "soup",
      "bold"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 口小奶锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥14",
    "servings": "1 人食",
    "healingQuote": "没有什么难熬的傍晚，是一锅咕嘟咕嘟冒着酸甜热气的番茄肥牛面解决不了的。",
    "coreIngredients": [
      "番茄",
      "肥牛卷",
      "挂面"
    ],
    "optionalIngredients": [
      "金针菇",
      "娃娃菜",
      "鸡蛋",
      "葱姜蒜",
      "番茄酱"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "盐"
    ],
    "ingredientDetails": [
      "番茄 1 颗（切大块）",
      "肥牛卷 100g",
      "挂面或拉面 1 把",
      "金针菇或娃娃菜 1 小把",
      "番茄酱 1 勺、生抽 1.5 勺、蚝油 1 勺"
    ],
    "sauceFormula": "浓汤秘诀：番茄切块炒出沙 + 1 勺番茄酱提浓，汤色瞬间红亮",
    "steps": [
      {
        "text": "小奶锅滴少许油，丢进番茄块加一小撮盐，中火翻压 2 分钟出浓汁。",
        "minutes": 2,
        "tip": "加盐能让番茄快速出水成沙"
      },
      {
        "text": "倒入两大碗清水，加 1 勺番茄酱、1.5 勺生抽和 1 勺蚝油大火煮沸。",
        "minutes": 2
      },
      {
        "text": "下挂面和金针菇煮 4 分钟，再铺入肥牛卷烫 1 分钟至变色即可关火。",
        "minutes": 5
      },
      {
        "text": "找块隔热垫直接把小奶锅端上桌，呼噜呼噜连汤喝光。",
        "minutes": 0
      }
    ],
    "platingNote": "不另起锅焯肥牛，撇两勺浮沫就好，汤底带着肉香更浓郁。",
    "cover": "assets/dish_hot_soup.jpg"
  },
  {
    "id": "milky-tofu-mushroom-soup",
    "title": "奶白煎蛋金针菇豆腐汤",
    "subtitle": "不用高汤也能煮出奶白鲜汤，喝完浑身舒展",
    "categoryTag": "一锅暖汤",
    "level": 2,
    "moods": [
      "soup",
      "gentle"
    ],
    "prepMinutes": 9,
    "dishCost": "仅洗 1 口小汤锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥7",
    "servings": "1 人食",
    "healingQuote": "煎蛋遇上滚水那一瞬泛起的奶白色，是厨房里最温柔的小魔术。",
    "coreIngredients": [
      "鸡蛋",
      "嫩豆腐",
      "金针菇"
    ],
    "optionalIngredients": [
      "青菜",
      "娃娃菜",
      "虾仁",
      "火腿肠",
      "葱姜蒜"
    ],
    "pantryIngredients": [
      "白胡椒",
      "盐",
      "香油"
    ],
    "ingredientDetails": [
      "鸡蛋 2 颗",
      "嫩豆腐或老豆腐 半块",
      "金针菇 1 把（撕散）",
      "青菜或娃娃菜 3 片",
      "盐、白胡椒粉、香油 适量"
    ],
    "steps": [
      {
        "text": "小汤锅倒少许油烧热，直接打入 2 颗鸡蛋煎至两面金黄，用锅铲切大块。",
        "minutes": 2
      },
      {
        "text": "立刻倒入滚烫的开水（一定要开水！），大火滚煮 3 分钟汤色就会瞬间变奶白。",
        "minutes": 3,
        "tip": "滚烫开水冲击热煎蛋的油脂，是奶白汤的关键"
      },
      {
        "text": "下入豆腐块和金针菇继续咕嘟 3 分钟，最后丢进青菜烫软。",
        "minutes": 3
      },
      {
        "text": "加盐、多撒一点白胡椒粉和几滴香油，直接端锅喝。",
        "minutes": 0
      }
    ],
    "platingNote": "如果饿了，丢一小把粉丝进去一起煮，连主食都一锅搞定。",
    "cover": "assets/dish_microwave_egg.jpg"
  },
  {
    "id": "korean-spicy-cheese-ramen",
    "title": "韩式辣酱芝士泡面部队锅",
    "subtitle": "冰箱残货大扫除，深夜罪恶感拉满的咕嘟一锅",
    "categoryTag": "深夜一锅煮",
    "level": 2,
    "moods": [
      "carb",
      "bold",
      "soup"
    ],
    "prepMinutes": 8,
    "dishCost": "仅洗 1 口小锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥11",
    "servings": "1 人食",
    "healingQuote": "把冰箱里剩下的边角料都扔进红彤彤的辣汤里，今晚只管痛快，热量明天再说。",
    "coreIngredients": [
      "方便面",
      "芝士片"
    ],
    "optionalIngredients": [
      "午餐肉",
      "年糕",
      "肥牛卷",
      "娃娃菜",
      "金针菇",
      "韩式辣酱",
      "鸡蛋",
      "蟹柳"
    ],
    "pantryIngredients": [
      "韩式辣酱",
      "生抽"
    ],
    "ingredientDetails": [
      "方便面 1 块（自带调料包用一半即可）",
      "芝士片 1-2 片",
      "韩式辣酱 1 勺（没有就用自带辣包+半勺番茄酱）",
      "冰箱残货任选：午餐肉/年糕/娃娃菜/金针菇/蟹柳",
      "鸡蛋 1 颗"
    ],
    "sauceFormula": "浓稠部队汤底：韩式辣酱 1 勺 + 泡面调料半包 + 少许蒜末",
    "steps": [
      {
        "text": "小锅里铺底放娃娃菜、金针菇、年糕与午餐肉，加清水至食材一半高，拌入 1 勺韩式辣酱。",
        "minutes": 0
      },
      {
        "text": "中火煮开 3 分钟让配菜变软出甜味。",
        "minutes": 3
      },
      {
        "text": "放入方便面饼、半包调料，在空隙处打入一颗鸡蛋，煮 3 分钟。",
        "minutes": 3
      },
      {
        "text": "面刚散开时关火，趁滚烫盖上芝士片闷 30 秒，直接用锅盖当碗吃！",
        "minutes": 1,
        "tip": "韩剧经典操作：锅盖接面，连碗都省得洗"
      }
    ],
    "platingNote": "越到锅底汤越浓，芝士融在汤里每一口都在犯罪边缘疯狂试探。",
    "cover": "assets/dish_hot_soup.jpg"
  },
  {
    "id": "curry-potato-rice-pot",
    "title": "一锅浓香土豆鸡肉/午餐肉咖喱",
    "subtitle": "一块咖喱拯救所有剩菜，拌饭能吃两大碗",
    "categoryTag": "一锅炖煮",
    "level": 2,
    "moods": [
      "carb",
      "gentle"
    ],
    "prepMinutes": 12,
    "dishCost": "仅洗 1 口奶锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥10",
    "servings": "1-2 人食",
    "healingQuote": "咖喱的魔法在于包容——不管冰箱剩下什么奇奇怪怪的蔬菜，放进去都会变得温柔好吃。",
    "coreIngredients": [
      "咖喱块",
      "土豆"
    ],
    "optionalIngredients": [
      "胡萝卜",
      "洋葱",
      "鸡胸肉",
      "午餐肉",
      "隔夜米饭",
      "牛奶",
      "芝士片"
    ],
    "pantryIngredients": [
      "食用油"
    ],
    "ingredientDetails": [
      "咖喱块 1-2 小块",
      "土豆 1 颗（切小丁易熟）",
      "胡萝卜/洋葱/鸡胸肉或午餐肉 任意组合",
      "隔夜米饭 1 碗（热一下或直接铺锅边）",
      "可选：牛奶 3 勺（口感更丝滑）"
    ],
    "steps": [
      {
        "text": "土豆和配菜尽量切小丁（约指甲盖大，5 分钟就能煮透），小锅放一勺油翻炒 2 分钟出香。",
        "minutes": 2,
        "tip": "切小丁是 10 分钟搞定浓稠咖喱的捷径"
      },
      {
        "text": "加热水没过食材，大火煮沸转中火咕嘟 6 分钟至土豆软糯。",
        "minutes": 6
      },
      {
        "text": "转小火丢入咖喱块搅至完全融化，再淋 3 勺牛奶小火收浓 2 分钟。",
        "minutes": 2
      },
      {
        "text": "把隔夜米饭直接扣进碗里，浇上滚烫咖喱即可大快朵颐。",
        "minutes": 0
      }
    ],
    "platingNote": "如果懒得洗碗，甚至可以把冷饭直接倒进锅里拌成「咖喱烩饭」端锅吃。",
    "cover": "assets/dish_onepot_rice.jpg"
  },
  {
    "id": "soy-milk-nabe-pot",
    "title": "日式豆乳娃娃菜嫩豆腐小锅",
    "subtitle": "温润豆香裹着清甜白菜，喝一口像晒到冬日太阳",
    "categoryTag": "日式一锅煮",
    "level": 2,
    "moods": [
      "soup",
      "gentle",
      "fresh"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 口小锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥9",
    "servings": "1 人食",
    "healingQuote": "把噪音留在门外，听着豆乳小锅微微冒泡的声音，给自己十分钟安静的独处。",
    "coreIngredients": [
      "豆浆",
      "娃娃菜",
      "嫩豆腐"
    ],
    "optionalIngredients": [
      "肥牛卷",
      "金针菇",
      "香菇",
      "蟹柳",
      "粉丝"
    ],
    "pantryIngredients": [
      "生抽",
      "盐",
      "白胡椒"
    ],
    "ingredientDetails": [
      "无糖豆浆 250ml + 清水 150ml",
      "娃娃菜 1 小颗（手撕大片）",
      "嫩豆腐 半盒、香菇/金针菇 1 把",
      "可选：肥牛卷或蟹柳 少许",
      "生抽 1 勺、盐 少许、白胡椒 少许"
    ],
    "steps": [
      {
        "text": "小锅先放 150ml 清水和 1 勺生抽，铺入娃娃菜帮、香菇、嫩豆腐中火煮 4 分钟。",
        "minutes": 4
      },
      {
        "text": "倒入无糖豆浆转中小火（不要大火猛滚防结皮），下入白菜叶和肥牛卷煮 3 分钟。",
        "minutes": 3,
        "tip": "豆浆一定要中小火微沸，才不会噗锅起渣"
      },
      {
        "text": "加一点点盐和白胡椒粉调味即可关火。",
        "minutes": 0
      },
      {
        "text": "趁温热连菜带汤慢慢吃，清爽不油腻。",
        "minutes": 0
      }
    ],
    "platingNote": "没有无糖豆浆也可以用纯牛奶替代，一样是温柔奶白汤底。",
    "cover": "assets/dish_hot_soup.jpg"
  },
  {
    "id": "congee-leftover-rice-egg",
    "title": "10 分钟隔夜饭变身滑蛋青菜咸粥",
    "subtitle": "不熬一小时也能绵密起胶，最懂疲惫肠胃",
    "categoryTag": "一锅暖粥",
    "level": 2,
    "moods": [
      "gentle",
      "soup"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 口小奶锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥4",
    "servings": "1 人食",
    "healingQuote": "胃有点发凉或者熬夜透支的时候，一碗热乎乎的咸粥比任何大道理都管用。",
    "coreIngredients": [
      "隔夜米饭",
      "鸡蛋",
      "青菜"
    ],
    "optionalIngredients": [
      "火腿肠",
      "虾仁",
      "肉末",
      "葱姜蒜",
      "嫩豆腐"
    ],
    "pantryIngredients": [
      "盐",
      "香油",
      "白胡椒"
    ],
    "ingredientDetails": [
      "隔夜米饭 1 小碗",
      "鸡蛋 1 颗（打散或直接卧蛋）",
      "青菜 1 把（手撕碎）、可选火腿丁/虾仁",
      "姜丝 3 根、盐 半茶匙、香油 半勺、白胡椒 少许"
    ],
    "steps": [
      {
        "text": "隔夜米饭加 3 倍清水放进小奶锅，丢 3 根姜丝，大火煮开转中火不停搅动 6 分钟至米粒开花变稠。",
        "minutes": 6,
        "tip": "隔夜米饭淀粉已糊化，煮 6 分钟就能出浓稠米油"
      },
      {
        "text": "放入手撕青菜碎和火腿丁再煮 1 分钟。",
        "minutes": 1
      },
      {
        "text": "转极小火，沿着锅边缓缓淋入打散的蛋液，静置 10 秒再轻轻推散成蛋花。",
        "minutes": 1
      },
      {
        "text": "加盐、白胡椒和香油搅匀，趁热呼呼吹着喝。",
        "minutes": 0
      }
    ],
    "platingNote": "加一小勺榨菜碎或肉松，立刻升级成深夜粤式生滚粥。",
    "cover": "assets/dish_microwave_egg.jpg"
  },
  {
    "id": "hot-sour-dumpling-soup",
    "title": "酸辣紫菜汤煮冻饺子",
    "subtitle": "救命囤货冻饺子，配一碗酸辣红油汤爽翻天",
    "categoryTag": "一锅酸辣汤",
    "level": 2,
    "moods": [
      "soup",
      "bold",
      "carb"
    ],
    "prepMinutes": 8,
    "dishCost": "仅洗 1 锅 1 碗",
    "potsSaved": 2,
    "estimatedCost": "约 ¥8",
    "servings": "1 人食",
    "healingQuote": "冰箱冷冻室里永远躺着一袋救命饺子，今天给它换个酸辣汤底，幸福感立刻翻倍。",
    "coreIngredients": [
      "冻饺子"
    ],
    "optionalIngredients": [
      "青菜",
      "老干妈",
      "葱姜蒜",
      "陈醋"
    ],
    "pantryIngredients": [
      "生抽",
      "陈醋",
      "香油"
    ],
    "ingredientDetails": [
      "速冻饺子 10-12 颗",
      "青菜 几片（顺锅烫熟）",
      "汤底：生抽 1.5 勺、陈醋 2 勺、老干妈/辣椒油 1 勺、香油 半勺、葱花蒜末"
    ],
    "sauceFormula": "万能酸辣饺子汤：陈醋 2 勺 + 生抽 1.5 勺 + 辣椒油 1 勺 + 煮饺子原汤 2 勺",
    "steps": [
      {
        "text": "大碗里直接调好酸辣汤底：生抽、陈醋、辣椒油、葱花蒜末（有紫菜虾皮更绝）。",
        "minutes": 0
      },
      {
        "text": "小锅烧水下冻饺子，煮沸后点两次冷水，约 6 分钟至饺子全部浮起鼓肚，最后 30 秒丢几片青菜。",
        "minutes": 6
      },
      {
        "text": "先舀两勺滚烫的饺子汤冲开碗里的调料，瞬间香气扑鼻。",
        "minutes": 0
      },
      {
        "text": "将饺子和青菜捞进酸辣汤碗里，大口连汤带饺一起吃。",
        "minutes": 0
      }
    ],
    "platingNote": "水煮完饺子的锅干干净净没有油星，清水一冲直接晾干！",
    "cover": "assets/dish_hot_soup.jpg"
  },
  {
    "id": "sweet-spicy-rice-cake-pot",
    "title": "韩式甜辣拉丝年糕锅",
    "subtitle": "糯叽叽的年糕裹满浓稠甜辣酱，咬一口超解压",
    "categoryTag": "一锅糯叽叽",
    "level": 2,
    "moods": [
      "carb",
      "bold"
    ],
    "prepMinutes": 8,
    "dishCost": "仅洗 1 口小锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥9",
    "servings": "1 人食",
    "healingQuote": "糯叽叽的口感自带安抚魔法，甜辣酱咕嘟冒泡的瞬间，烦恼也跟着融化了。",
    "coreIngredients": [
      "年糕",
      "韩式辣酱"
    ],
    "optionalIngredients": [
      "芝士片",
      "蟹柳",
      "包菜",
      "洋葱",
      "鸡蛋",
      "方便面"
    ],
    "pantryIngredients": [
      "生抽",
      "白糖",
      "番茄酱"
    ],
    "ingredientDetails": [
      "年糕条或年糕片 180g",
      "包菜或洋葱 1 把、蟹柳/鱼丸 适量",
      "酱汁：韩式辣酱 1.5 勺、番茄酱 1 勺、生抽 1 勺、白糖 半勺",
      "可选：芝士片 1 片"
    ],
    "sauceFormula": "黄金甜辣年糕汁：韩式辣酱 1.5 勺 + 番茄酱 1 勺 + 生抽 1 勺 + 糖 半勺",
    "steps": [
      {
        "text": "小锅倒一碗半清水，将所有酱汁拌匀煮开。",
        "minutes": 1
      },
      {
        "text": "下入年糕、手撕包菜和蟹柳，中火煮 5 分钟至年糕软糯、汤汁开始浓稠。",
        "minutes": 5,
        "tip": "期间轻搅两下防止年糕粘底"
      },
      {
        "text": "大火收汁 1 分钟，关火后趁热盖一片芝士让它融化包裹年糕。",
        "minutes": 1
      },
      {
        "text": "直接拿叉子或筷子从锅里戳着吃！",
        "minutes": 0
      }
    ],
    "platingNote": "不放一滴油也能浓香挂汁，吃完泡 1 分钟温水一冲即净。",
    "cover": "assets/dish_baked_rice.jpg"
  },
  {
    "id": "crispy-dumpling-egg-pan",
    "title": "脆底抱蛋煎饺",
    "subtitle": "咔嚓冰花脆底 + 嫩滑金黄蛋液，一口双倍快乐",
    "categoryTag": "平底锅脆香",
    "level": 3,
    "moods": [
      "crispy",
      "carb"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥9",
    "servings": "1 人食",
    "healingQuote": "当平底锅里发出细密的滋滋声，焦香脆底会告诉你：今晚的自己值得好好被款待。",
    "coreIngredients": [
      "冻饺子",
      "鸡蛋"
    ],
    "optionalIngredients": [
      "葱姜蒜",
      "黑胡椒",
      "老干妈"
    ],
    "pantryIngredients": [
      "食用油",
      "陈醋",
      "盐"
    ],
    "ingredientDetails": [
      "速冻饺子 8-10 颗（无需解冻）",
      "鸡蛋 2 颗（加一小撮盐打散）",
      "食用油 1 勺、清水 半碗",
      "葱花、黑芝麻（可选）、陈醋蘸料"
    ],
    "steps": [
      {
        "text": "不粘平底锅倒 1 勺油，码入冻饺子，中小火煎 1 分钟至底部微黄。",
        "minutes": 1
      },
      {
        "text": "倒入清水至饺子高度的 1/3，立刻盖上锅盖，中火焖煎 5 分钟至水分完全收干。",
        "minutes": 5,
        "tip": "听见滋滋声变响、水汽消失就是收干信号"
      },
      {
        "text": "转小火，沿着饺子缝隙均匀淋入鸡蛋液，盖盖再焖 2 分钟至蛋液凝固。",
        "minutes": 2
      },
      {
        "text": "撒葱花和黑胡椒，直接整张滑进盘子或端锅蘸醋吃，底面酥到掉渣！",
        "minutes": 0
      }
    ],
    "platingNote": "用不粘锅操作，出锅后拿厨房纸趁余温一擦就几乎干净。",
    "cover": "assets/dish_pan_fried.jpg"
  },
  {
    "id": "crispy-mantou-egg-cubes",
    "title": "金黄脆皮椒盐炒剩馒头",
    "subtitle": "干硬剩馒头重获新生，外酥里软满口葱香",
    "categoryTag": "剩主食逆袭",
    "level": 3,
    "moods": [
      "crispy",
      "carb"
    ],
    "prepMinutes": 8,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥4",
    "servings": "1 人食",
    "healingQuote": "别小看冰箱角落那半个硬馒头，裹上金黄蛋液煎到焦脆，它是全天下最朴素的快乐。",
    "coreIngredients": [
      "馒头",
      "鸡蛋"
    ],
    "optionalIngredients": [
      "火腿肠",
      "葱姜蒜",
      "黑胡椒",
      "老干妈"
    ],
    "pantryIngredients": [
      "盐",
      "食用油"
    ],
    "ingredientDetails": [
      "剩馒头 1 个（手掰或切小块，放干的更不易吸油）",
      "鸡蛋 2 颗（加半茶匙盐打散）",
      "葱花 1 把、黑胡椒或椒盐 适量",
      "可选：火腿丁 少许"
    ],
    "steps": [
      {
        "text": "馒头切小丁，直接倒进打散的鸡蛋液里翻拌 30 秒，让每块馒头裹满蛋液。",
        "minutes": 0,
        "tip": "裹蛋液后馒头不吸油，表面更金黄酥脆"
      },
      {
        "text": "平底锅放少许油中火烧热，倒入馒头丁铺平，先别急着翻动，定型煎 2 分钟。",
        "minutes": 2
      },
      {
        "text": "加入火腿丁翻炒 3 分钟，直到馒头每面都煎出咔嚓焦边。",
        "minutes": 3
      },
      {
        "text": "出锅前撒一大把葱花和黑胡椒/椒盐颠匀，趁热咔嚓咔嚓吃完。",
        "minutes": 0
      }
    ],
    "platingNote": "配一杯热茶或牛奶，5 块钱吃出深夜大排档的满足感。",
    "cover": "assets/dish_pan_fried.jpg"
  },
  {
    "id": "laoganma-fried-rice",
    "title": "锅气老干妈午餐肉黄金炒饭",
    "subtitle": "粒粒分明焦香微辣，一勺挖到底的碳水暴击",
    "categoryTag": "10分钟快手炒",
    "level": 3,
    "moods": [
      "carb",
      "bold"
    ],
    "prepMinutes": 8,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥8",
    "servings": "1 人食",
    "healingQuote": "疲惫的时候不需要精致摆盘，一口带着焦香锅气的热炒饭就能把灵魂拉回身体。",
    "coreIngredients": [
      "隔夜米饭",
      "鸡蛋",
      "老干妈"
    ],
    "optionalIngredients": [
      "午餐肉",
      "火腿肠",
      "玉米粒",
      "青菜",
      "葱姜蒜"
    ],
    "pantryIngredients": [
      "生抽",
      "食用油"
    ],
    "ingredientDetails": [
      "隔夜米饭 1 大碗",
      "鸡蛋 2 颗",
      "午餐肉 半盒（切丁煎出焦边超香）",
      "老干妈 1.5 勺、生抽 1 勺、葱花 适量"
    ],
    "steps": [
      {
        "text": "鸡蛋打散直接浇在隔夜米饭上拌匀，让每粒米都裹上黄金蛋液。",
        "minutes": 0,
        "tip": "蛋液拌饭法：新手也能炒出粒粒分明的黄金炒饭，还不粘锅"
      },
      {
        "text": "平底锅少油中火，先下午餐肉丁煎 2 分钟至边缘微焦出油。",
        "minutes": 2
      },
      {
        "text": "倒入黄金米饭中大火翻炒 4 分钟至米粒松散弹跳。",
        "minutes": 4
      },
      {
        "text": "沿锅边烹入 1 勺生抽激香，拌入 1.5 勺老干妈和葱花翻匀出锅。",
        "minutes": 1
      }
    ],
    "platingNote": "顺手切两片青菜梗最后 30 秒丢进去，脆爽解腻还不增加洗锅量。",
    "cover": "assets/dish_onepot_rice.jpg"
  },
  {
    "id": "garlic-butter-shrimp-cabbage",
    "title": "黑椒黄油蒜香虾仁煎包菜",
    "subtitle": "脆甜包菜吸饱虾油与蒜香，低脂高蛋白超爽口",
    "categoryTag": "轻负担快炒",
    "level": 3,
    "moods": [
      "fresh",
      "gentle"
    ],
    "prepMinutes": 9,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥13",
    "servings": "1 人食",
    "healingQuote": "想吃得轻盈一点但又不想啃冷冰冰的草？热乎脆甜的黄油蒜香包菜刚好接住你。",
    "coreIngredients": [
      "虾仁",
      "包菜"
    ],
    "optionalIngredients": [
      "葱姜蒜",
      "黄油",
      "黑胡椒",
      "玉米粒",
      "胡萝卜"
    ],
    "pantryIngredients": [
      "生抽",
      "黑胡椒",
      "盐"
    ],
    "ingredientDetails": [
      "虾仁 10-12 只（解冻擦干水分）",
      "包菜 半颗（手撕大片）",
      "黄油 10g（或食用油）、蒜末 2 瓣",
      "生抽 1 勺、黑胡椒碎 适量"
    ],
    "steps": [
      {
        "text": "平底锅融化黄油，中小火煎虾仁至两面变红卷曲（约 2 分钟），推到锅边。",
        "minutes": 2
      },
      {
        "text": "锅另一侧放蒜末爆香，丢进手撕包菜转大火快炒 3 分钟至边缘微焦、叶片脆嫩。",
        "minutes": 3,
        "tip": "包菜手撕比刀切更挂汁，也省洗案板"
      },
      {
        "text": "将虾仁和包菜汇合，淋 1 勺生抽、多拧几圈黑胡椒碎翻匀 30 秒即可出锅。",
        "minutes": 1
      }
    ],
    "platingNote": "全程不加水，锁住包菜清甜，吃起来像居酒屋铁板料理。",
    "cover": "assets/dish_pan_fried.jpg"
  },
  {
    "id": "crispy-tofu-sweet-chili",
    "title": "焦脆锅塌老豆腐配葱蒜汁",
    "subtitle": "外皮焦香起壳，咬开是滚烫爆汁的豆香",
    "categoryTag": "脆皮煎物",
    "level": 3,
    "moods": [
      "crispy",
      "bold"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥5",
    "servings": "1 人食",
    "healingQuote": "只要一块三块钱的老豆腐，耐心煎到两面金黄，就能收获极其踏实的烟火安慰。",
    "coreIngredients": [
      "老豆腐"
    ],
    "optionalIngredients": [
      "鸡蛋",
      "葱姜蒜",
      "老干妈",
      "青菜"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "陈醋",
      "白糖"
    ],
    "ingredientDetails": [
      "老豆腐 1 块（切片用厨房纸吸干水）",
      "可选：鸡蛋 1 颗（裹蛋液更香嫩）",
      "灵魂脆壳汁：生抽 1.5 勺、蚝油 1 勺、陈醋 半勺、白糖 半勺、蒜末、半勺辣油、清水 3 勺"
    ],
    "sauceFormula": "焦脆浇汁：生抽 1.5 勺 + 蚝油 1 勺 + 陈醋 半勺 + 糖 半勺 + 蒜末",
    "steps": [
      {
        "text": "老豆腐切片吸干表面水分，平底锅少油中火铺开，每面耐心煎 3 分钟至金黄起脆壳。",
        "minutes": 6,
        "tip": "不要频繁翻面，等底面完全结壳再翻就不会碎"
      },
      {
        "text": "趁煎豆腐的空档，把调味料在小碗里搅匀备用。",
        "minutes": 0
      },
      {
        "text": "两面焦脆后沿锅边淋入调料汁，大火咕嘟收汁 1 分钟让每块豆腐吸饱香气。",
        "minutes": 1
      },
      {
        "text": "撒葱花关火，趁外酥里嫩直接夹着吃。",
        "minutes": 0
      }
    ],
    "platingNote": "如果想吃干脆口感，也可以不收汁，煎脆后直接蘸椒盐或辣椒面！",
    "cover": "assets/dish_pan_fried.jpg"
  },
  {
    "id": "onion-beef-rice-bowl",
    "title": "10 分钟吉野家风洋葱肥牛盖饭",
    "subtitle": "焦糖软洋葱配鲜嫩肥牛，咸甜汤汁浸透米饭",
    "categoryTag": "日式盖饭",
    "level": 3,
    "moods": [
      "carb",
      "gentle"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 锅 1 碗",
    "potsSaved": 1,
    "estimatedCost": "约 ¥15",
    "servings": "1 人食",
    "healingQuote": "洋葱炒软后的清甜和酱油的咸鲜撞在一起，就是加班回家最想闻到的味道。",
    "coreIngredients": [
      "肥牛卷",
      "洋葱",
      "隔夜米饭"
    ],
    "optionalIngredients": [
      "鸡蛋",
      "青菜",
      "葱姜蒜"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "白糖"
    ],
    "ingredientDetails": [
      "肥牛卷 120g",
      "洋葱 半颗（切丝）",
      "隔夜米饭 1 碗（热好铺碗底）",
      "日式寿喜风汁：生抽 2 勺、蚝油 1 勺、白糖 1 勺、清水 半碗"
    ],
    "sauceFormula": "快手牛丼汁：生抽 2 勺 + 蚝油 1 勺 + 白糖 1 勺 + 清水半碗",
    "steps": [
      {
        "text": "平底锅少油中小火，把洋葱丝炒 3 分钟至半透明微焦、散出甜香。",
        "minutes": 3
      },
      {
        "text": "倒入调好的牛丼汁，煮开后铺入肥牛卷，中火煮 3 分钟至熟透并略微收汁。",
        "minutes": 3,
        "tip": "用筷子把肥牛滑散，沾满汤汁更入味"
      },
      {
        "text": "把肥牛、洋葱连同鲜甜汤汁一起豪迈地浇在热米饭上。",
        "minutes": 0
      },
      {
        "text": "若有可生食鸡蛋磕一颗蛋黄在正中，拌匀大口开炫！",
        "minutes": 0
      }
    ],
    "platingNote": "边角烫两片青菜盖边，配色好看又解腻。",
    "cover": "assets/dish_onepot_rice.jpg"
  },
  {
    "id": "sour-spicy-potato-shreds",
    "title": "脆爽酸辣炝炒土豆丝盖面",
    "subtitle": "根根爽脆带醋香，专治没胃口的闷热傍晚",
    "categoryTag": "爽脆快炒",
    "level": 3,
    "moods": [
      "fresh",
      "bold",
      "crispy"
    ],
    "prepMinutes": 10,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥5",
    "servings": "1 人食",
    "healingQuote": "清脆利落的“咯吱”口感和锅边激出的那一缕陈醋香，专治各种提不起精神。",
    "coreIngredients": [
      "土豆",
      "陈醋"
    ],
    "optionalIngredients": [
      "胡萝卜",
      "葱姜蒜",
      "老干妈",
      "挂面"
    ],
    "pantryIngredients": [
      "陈醋",
      "生抽",
      "盐"
    ],
    "ingredientDetails": [
      "土豆 1 颗（用擦丝器直接擦成细丝，冲一遍水去淀粉）",
      "蒜片 2 瓣、干辣椒或老干妈半勺",
      "陈醋 2 勺、生抽 1 勺、盐 半茶匙"
    ],
    "steps": [
      {
        "text": "土豆擦丝后流水冲去表面淀粉并沥干（这是爽脆不粘锅的秘诀）。",
        "minutes": 1,
        "tip": "用擦丝器 30 秒搞定，完全不考验刀工"
      },
      {
        "text": "平底锅热油，蒜片爆香后大火倒入土豆丝快速翻炒 2 分钟。",
        "minutes": 2
      },
      {
        "text": "沿热锅边先淋 1 勺陈醋激香，加盐和生抽继续大火炒 2 分钟至断生仍脆爽。",
        "minutes": 2
      },
      {
        "text": "关火前再沿锅边补 1 勺陈醋翻匀，酸香清脆直冲天灵盖。",
        "minutes": 0
      }
    ],
    "platingNote": "分两次放醋——第一次入味，第二次留香，是饭馆级脆爽秘诀。",
    "cover": "assets/dish_noodle_bowl.jpg"
  },
  {
    "id": "creamy-mushroom-bacon-pasta",
    "title": "15 分钟奶香培根口蘑一锅奶油面",
    "subtitle": "不另煮面直接一锅收汁，每一根面都裹着浓醇奶香",
    "categoryTag": "治愈西式一锅面",
    "level": 4,
    "moods": [
      "carb",
      "gentle"
    ],
    "prepMinutes": 15,
    "dishCost": "仅洗 1 口深平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥14",
    "servings": "1 人食",
    "healingQuote": "把灯光调暗一点，放一首喜欢的歌，用 15 分钟为自己做一盘堪比小酒馆的奶油意面。",
    "coreIngredients": [
      "牛奶",
      "培根",
      "香菇"
    ],
    "optionalIngredients": [
      "挂面",
      "芝士片",
      "黄油",
      "洋葱",
      "黑胡椒",
      "葱姜蒜"
    ],
    "pantryIngredients": [
      "黑胡椒",
      "盐"
    ],
    "ingredientDetails": [
      "挂面或意面 1 把",
      "培根 2 片（或午餐肉/虾仁）、香菇或口蘑 4 朵",
      "纯牛奶 200ml + 清水 150ml",
      "芝士片 1 片、黄油 10g、蒜末 2 瓣、黑胡椒 适量"
    ],
    "sauceFormula": "零淡奶油浓稠法：牛奶 + 1 片芝士 + 面条自带淀粉一锅收浓",
    "steps": [
      {
        "text": "深平底锅融化黄油，中小火把培根和切片香菇煎 3 分钟至边缘微焦出油，加蒜末炒香。",
        "minutes": 3
      },
      {
        "text": "倒入清水和牛奶，加少许盐，直接下入面条中火咕嘟 7 分钟，期间轻轻翻动防粘。",
        "minutes": 7,
        "tip": "面条释放的淀粉会自动把牛奶收成浓稠奶油酱"
      },
      {
        "text": "汤汁剩三分之一时转小火，丢入 1 片芝士搅融，再煮 2 分钟至酱汁顺滑挂面。",
        "minutes": 2
      },
      {
        "text": "盛盘后大方磨上厚厚一层黑胡椒，像犒劳贵宾一样犒劳自己。",
        "minutes": 0
      }
    ],
    "platingNote": "不用买淡奶油，纯牛奶+芝士片就能做出毫不腻口的轻盈奶香。",
    "cover": "assets/dish_noodle_bowl.jpg"
  },
  {
    "id": "crispy-skin-chicken-teriyaki",
    "title": "脆皮照烧鸡腿/鸡胸配滑蛋碗",
    "subtitle": "焦糖琥珀色酱汁裹着嫩滑鸡肉，仪式感满分的日式定食",
    "categoryTag": "治愈定食",
    "level": 4,
    "moods": [
      "crispy",
      "carb"
    ],
    "prepMinutes": 15,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥14",
    "servings": "1 人食",
    "healingQuote": "认真把鸡肉煎到金黄焦香的那几分钟，你会突然觉得生活其实还是牢牢握在自己手里。",
    "coreIngredients": [
      "鸡胸肉",
      "隔夜米饭"
    ],
    "optionalIngredients": [
      "鸡蛋",
      "青菜",
      "胡萝卜",
      "玉米粒",
      "黑胡椒"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "白糖",
      "黑胡椒"
    ],
    "ingredientDetails": [
      "鸡胸肉或去骨鸡腿肉 150g（切厚片或划花刀）",
      "照烧汁：生抽 2 勺、蚝油 1 勺、蜂蜜或白糖 1 勺、清水 3 勺、黑胡椒少许",
      "热米饭 1 碗、烫青菜几根、煎蛋 1 颗"
    ],
    "sauceFormula": "琥珀照烧汁：生抽 2 勺 + 蚝油 1 勺 + 糖/蜂蜜 1 勺 + 水 3 勺",
    "steps": [
      {
        "text": "鸡肉吸干水分，撒少许盐和黑胡椒，平底锅少油中小火两面共煎 5 分钟至表面金黄微焦。",
        "minutes": 5,
        "tip": "煎鸡胸肉切勿大火久煎，两面金黄即锁水"
      },
      {
        "text": "倒入照烧汁，加盖焖煮 3 分钟让肉完全熟透。",
        "minutes": 3
      },
      {
        "text": "开盖大火收汁 2 分钟至汤汁起密集亮泡、浓稠裹满鸡肉。",
        "minutes": 2
      },
      {
        "text": "利用锅底余汁顺手煎颗溏心蛋或拌入青菜，码在热米饭上，淋一勺琥珀酱汁。",
        "minutes": 2
      }
    ],
    "platingNote": "切开鸡肉斜码在米饭上，一秒复刻街角深夜食堂定食。",
    "cover": "assets/dish_onepot_rice.jpg"
  },
  {
    "id": "thai-basil-minced-pork-rice",
    "title": "泰式焦边打抛风肉末煎蛋饭",
    "subtitle": "香辣下饭的东南亚夜市烟火，配一颗流心焦边蛋",
    "categoryTag": "重口治愈饭",
    "level": 4,
    "moods": [
      "bold",
      "crispy",
      "carb"
    ],
    "prepMinutes": 13,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥12",
    "servings": "1 人食",
    "healingQuote": "戳破焦边荷包蛋、让金黄蛋液淌进香辣肉末里的那一秒，所有坏情绪都会被一扫而空。",
    "coreIngredients": [
      "肉末",
      "鸡蛋",
      "隔夜米饭"
    ],
    "optionalIngredients": [
      "葱姜蒜",
      "洋葱",
      "番茄",
      "老干妈",
      "黄瓜"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "白糖",
      "黑胡椒"
    ],
    "ingredientDetails": [
      "猪肉末或牛肉末 120g",
      "鸡蛋 1 颗（多一点油煎出脆蕾丝边）",
      "蒜末 3 瓣、洋葱丁或番茄丁 少许",
      "酱汁：生抽 1.5 勺、蚝油 1 勺、老干妈/小米辣 1 勺、白糖 半勺、陈醋几滴（模拟青柠酸香）"
    ],
    "sauceFormula": "下饭打抛风汁：生抽 1.5 勺 + 蚝油 1 勺 + 糖 半勺 + 辣油 + 几滴醋",
    "steps": [
      {
        "text": "平底锅稍多放一勺油，高油温打入鸡蛋煎 2 分钟至蛋白边缘焦脆起蕾丝、蛋黄流心，盛出放饭上。",
        "minutes": 2
      },
      {
        "text": "用锅里底油中大火把肉末炒散、炒 3 分钟至出油脂微微发焦。",
        "minutes": 3,
        "tip": "肉末煸出焦香就不腥，锅气十足"
      },
      {
        "text": "下蒜末、洋葱/番茄丁炒 2 分钟，倒入酱汁大火翻炒收干 2 分钟。",
        "minutes": 4
      },
      {
        "text": "铺在热米饭旁，切两片冰黄瓜解腻，拌开流心蛋大口享用。",
        "minutes": 0
      }
    ],
    "platingNote": "先煎蛋再炒肉末，一口锅连洗都不用中间过水。",
    "cover": "assets/dish_onepot_rice.jpg"
  },
  {
    "id": "golden-tomato-shrimp-tofu-pot",
    "title": "砂锅风浓番茄虾仁滑豆腐煲",
    "subtitle": "红亮酸甜汤汁里卧着嫩豆腐与弹牙虾仁，暖胃又清爽",
    "categoryTag": "暖胃小煲",
    "level": 4,
    "moods": [
      "soup",
      "fresh",
      "gentle"
    ],
    "prepMinutes": 14,
    "dishCost": "仅洗 1 口小炖锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥15",
    "servings": "1 人食",
    "healingQuote": "把节奏放慢十分钟，看番茄在锅里慢慢化作温柔浓汤，今天也好好照顾自己了。",
    "coreIngredients": [
      "番茄",
      "虾仁",
      "嫩豆腐"
    ],
    "optionalIngredients": [
      "金针菇",
      "玉米粒",
      "葱姜蒜",
      "番茄酱",
      "青菜"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "盐"
    ],
    "ingredientDetails": [
      "大番茄 2 颗（切小丁易化沙）",
      "虾仁 10 只、嫩豆腐 半盒",
      "金针菇或玉米粒 1 把",
      "葱蒜末、番茄酱 1 勺、生抽 1 勺、盐与糖 少许"
    ],
    "steps": [
      {
        "text": "小炖锅少油爆香葱蒜，先下虾仁两面煎红盛出（或推锅边），让锅底沾满鲜虾油。",
        "minutes": 2
      },
      {
        "text": "倒入番茄丁加一小撮盐，中小火慢压炒 4 分钟成浓稠茄汁，加 1 勺番茄酱和 1 碗热水。",
        "minutes": 4
      },
      {
        "text": "轻放入嫩豆腐块与金针菇，小火咕嘟 5 分钟入味。",
        "minutes": 5
      },
      {
        "text": "放回虾仁再煮 1 分钟，撒葱花连锅端上桌，鲜掉眉毛！",
        "minutes": 1
      }
    ],
    "platingNote": "汤汁酸甜浓郁低负担，配半碗米饭或者直接当晚餐汤煲都很舒服。",
    "cover": "assets/dish_hot_soup.jpg"
  },
  {
    "id": "sweet-potato-cheese-skillet",
    "title": "焦糖黄油烤芝士红薯小锅",
    "subtitle": "拉丝芝士配绵密焦香红薯，把家变成温暖烘焙屋",
    "categoryTag": "甜品治愈锅",
    "level": 4,
    "moods": [
      "crispy",
      "gentle",
      "carb"
    ],
    "prepMinutes": 14,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥8",
    "servings": "1 人食",
    "healingQuote": "成年人也有权利把甜点当正餐——焦黄酥脆的芝士和温热红薯，专治今天的不开心。",
    "coreIngredients": [
      "红薯",
      "芝士片",
      "黄油"
    ],
    "optionalIngredients": [
      "牛奶",
      "玉米粒",
      "吐司"
    ],
    "pantryIngredients": [
      "黑胡椒",
      "盐"
    ],
    "ingredientDetails": [
      "红薯 1 根（约 200g，切小薄片快熟）",
      "黄油 15g、芝士片 2 片",
      "牛奶 3 勺、可选玉米粒 1 把",
      "一点点盐（咸甜交织更绝）"
    ],
    "steps": [
      {
        "text": "红薯切 0.5cm 薄片，平底锅放黄油中小火煎 3 分钟至表面微焦起香。",
        "minutes": 3
      },
      {
        "text": "加 3 勺牛奶与 2 勺清水，盖上锅盖小火焖 6 分钟至红薯彻底软糯。",
        "minutes": 6,
        "tip": "小火焖煮让红薯自然渗出焦糖香"
      },
      {
        "text": "用勺子稍微压松，撒上玉米粒和一小撮盐，表面铺满芝士片，盖盖再焖 2 分钟至融化微焦。",
        "minutes": 2
      },
      {
        "text": "趁热挖着吃，拉丝的奶香混着红薯焦糖甜，幸福感爆棚。",
        "minutes": 0
      }
    ],
    "platingNote": "撒一点黑胡椒或肉桂粉，立刻有咖啡馆现烤舒芙蕾的高级感。",
    "cover": "assets/dish_baked_rice.jpg"
  },
  {
    "id": "crispy-tofu-skin-rolls",
    "title": "香煎椒麻脆皮千张卷（配清爽蘸汁）",
    "subtitle": "低脂酥脆的豆香卷，一口咬出咔嚓声与饱满馅料",
    "categoryTag": "轻食犒劳",
    "level": 4,
    "moods": [
      "crispy",
      "fresh",
      "bold"
    ],
    "prepMinutes": 14,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥9",
    "servings": "1 人食",
    "healingQuote": "想咬点酥脆的又怕油炸太沉重？煎到焦黄的千张卷，轻盈和满足可以同时拥有。",
    "coreIngredients": [
      "千张",
      "金针菇"
    ],
    "optionalIngredients": [
      "胡萝卜",
      "黄瓜",
      "肥牛卷",
      "火腿肠",
      "蟹柳",
      "葱姜蒜"
    ],
    "pantryIngredients": [
      "生抽",
      "陈醋",
      "老干妈",
      "白糖"
    ],
    "ingredientDetails": [
      "千张/豆腐皮 2 张（切巴掌大方形）",
      "内馅任选：金针菇 / 胡萝卜丝 / 蟹柳 / 火腿丝 / 肥牛",
      "清爽蘸汁：生抽 1 勺、陈醋 1.5 勺、蒜末、半勺辣油、少许葱花"
    ],
    "sauceFormula": "解腻酸辣蘸汁：陈醋 1.5 勺 + 生抽 1 勺 + 蒜末 + 辣油半勺",
    "steps": [
      {
        "text": "把金针菇和手边配菜条码在千张一端，像卷春卷一样紧紧卷起，接口朝下压实。",
        "minutes": 3,
        "tip": "接口朝下先煎，不用牙签也能自然封口"
      },
      {
        "text": "平底锅刷一层薄油，接口朝下放入千张卷，中小火每面煎 3 分钟至表面焦黄起泡酥脆。",
        "minutes": 6
      },
      {
        "text": "锅边滴两勺水盖盖焖 1 分钟确保内馅金针菇熟透，再开盖煎 30 秒恢复脆皮。",
        "minutes": 2
      },
      {
        "text": "斜刀切段或直接抓着蘸酸辣汁吃，外酥里嫩又清爽！",
        "minutes": 0
      }
    ],
    "platingNote": "如果懒得卷，直接把千张切宽条和金针菇一起一锅煎炒淋汁，味道一样惊艳。",
    "cover": "assets/dish_pan_fried.jpg"
  },
  {
    "id": "microwave-soy-butter-egg-rice",
    "title": "微波炉 3 分钟黄油酱油溏心拌饭",
    "subtitle": "日本深夜食堂经典灵魂吃法，3 分钟把冷饭变成人间美味",
    "categoryTag": "微波炉奇迹",
    "cover": "assets/dish_onepot_rice.jpg",
    "level": 1,
    "moods": [
      "carb",
      "gentle"
    ],
    "prepMinutes": 3,
    "dishCost": "仅洗 1 碗 1 勺",
    "potsSaved": 3,
    "estimatedCost": "约 ¥4",
    "servings": "1 人食",
    "healingQuote": "热米饭融化黄油的那十秒钟，足以抵消一整天的疲惫和委屈。",
    "coreIngredients": [
      "隔夜米饭",
      "鸡蛋",
      "黄油"
    ],
    "optionalIngredients": [
      "葱姜蒜",
      "火腿肠",
      "芝士片"
    ],
    "pantryIngredients": [
      "生抽",
      "黑胡椒"
    ],
    "ingredientDetails": [
      "隔夜米饭 1 碗",
      "黄油 1 小块（约 10g）",
      "可生食鸡蛋 1 颗（或微波叮 45 秒半熟）",
      "生抽 1.5 勺、现磨黑胡椒 少许",
      "可选：葱花或海苔碎 1 把"
    ],
    "sauceFormula": "灵魂拌饭汁：融化黄油 10g + 生抽 1.5 勺 + 黑胡椒，拌匀即刻封神",
    "steps": [
      {
        "text": "隔夜冷饭放进微波碗，中间压一个小坑，塞进一小块黄油。",
        "minutes": 0
      },
      {
        "text": "碗面盖湿厨房纸，微波炉高火叮 2 分钟让米饭滚烫、黄油彻底融化。",
        "minutes": 2
      },
      {
        "text": "取出立刻磕入鸡蛋（若不习惯生蛋，扎破蛋黄补叮 40 秒），淋生抽撒黑胡椒和葱花。",
        "minutes": 1,
        "tip": "一定要用牙签扎破蛋黄再进微波炉，防止爆开"
      },
      {
        "text": "趁热疯狂搅拌均匀，每一粒米都裹着金黄蛋液与奶香直接开炫！",
        "minutes": 0
      }
    ],
    "platingNote": "从头到尾只需一只碗一把勺，吃完 10 秒冲干净。"
  },
  {
    "id": "one-pot-scallion-soy-noodles",
    "title": "一锅到底葱油溏心蛋拌面",
    "subtitle": "小奶锅先煎蛋炸葱再煮面，香到邻居敲门",
    "categoryTag": "一锅到底",
    "cover": "assets/dish_noodle_bowl.jpg",
    "level": 2,
    "moods": [
      "carb",
      "bold"
    ],
    "prepMinutes": 8,
    "dishCost": "仅洗 1 口小奶锅",
    "potsSaved": 2,
    "estimatedCost": "约 ¥5",
    "servings": "1 人食",
    "healingQuote": "葱油滋滋作响的香气，是深夜独居厨房里最踏实的安全感。",
    "coreIngredients": [
      "挂面",
      "葱姜蒜",
      "鸡蛋"
    ],
    "optionalIngredients": [
      "青菜",
      "火腿肠",
      "虾仁"
    ],
    "pantryIngredients": [
      "生抽",
      "蚝油",
      "白糖",
      "食用油"
    ],
    "ingredientDetails": [
      "细挂面 1 把",
      "小葱 3 根（切长段，葱白葱绿分开）",
      "鸡蛋 1 颗、青菜 2 棵（可选）",
      "生抽 2 勺、蚝油 半勺、白糖 半勺、食用油 2 勺"
    ],
    "sauceFormula": "快手葱油汁：炸焦葱油 + 生抽 2 勺 + 蚝油 半勺 + 白糖 半勺",
    "steps": [
      {
        "text": "小奶锅倒油中小火先煎一颗焦边溏心蛋盛到碗里，留底油放葱段小火煎 2 分钟至微焦发香。",
        "minutes": 2
      },
      {
        "text": "直接往锅里加半锅清水烧开，下挂面和青菜一锅煮 3 分钟至断生。",
        "minutes": 3,
        "tip": "不用换锅，葱油底煮出来的面自带香气"
      },
      {
        "text": "倒掉多余面汤（留 2 勺底汤），淋入生抽、蚝油、白糖在锅里拌匀。",
        "minutes": 0
      },
      {
        "text": "盖上煎好的荷包蛋，端锅直接开嗦！",
        "minutes": 0
      }
    ],
    "platingNote": "煎蛋、熬葱油、煮面全在一口小奶锅搞定。"
  },
  {
    "id": "pan-crispy-cheese-corn-pancake",
    "title": "平底锅脆边芝士玉米培根烙饼",
    "subtitle": "吐司或剩米饭压成脆底，拉丝奶香咔嚓解压",
    "categoryTag": "脆香解压",
    "cover": "assets/dish_baked_rice.jpg",
    "level": 3,
    "moods": [
      "crispy",
      "carb",
      "bold"
    ],
    "prepMinutes": 9,
    "dishCost": "仅洗 1 口平底锅",
    "potsSaved": 1,
    "estimatedCost": "约 ¥8",
    "servings": "1 人食",
    "healingQuote": "咬下焦脆芝士边发出咔嚓一声时，脑子里的烦心事也会跟着碎掉。",
    "coreIngredients": [
      "玉米粒",
      "芝士片",
      "鸡蛋"
    ],
    "optionalIngredients": [
      "培根",
      "火腿肠",
      "隔夜米饭",
      "吐司"
    ],
    "pantryIngredients": [
      "黑胡椒",
      "番茄酱",
      "食用油"
    ],
    "ingredientDetails": [
      "甜玉米粒 1 小碗（约 100g）",
      "鸡蛋 2 颗、芝士片 2 片（或马苏里拉）",
      "培根 2 片或火腿肠 1 根（剪小丁）",
      "黑胡椒、番茄酱 少许"
    ],
    "sauceFormula": "表面点睛：挤一圈番茄酱 + 现磨黑胡椒，奶香酸甜不腻",
    "steps": [
      {
        "text": "碗里打散鸡蛋，拌入玉米粒、培根丁与一小撮黑胡椒（有剩米饭也可加两勺增加饱腹感）。",
        "minutes": 0
      },
      {
        "text": "不粘平底锅刷薄油中小火预热，倒入全部蛋液铺平，盖盖小火煎 3 分钟至底部金黄定型。",
        "minutes": 3
      },
      {
        "text": "表面铺上芝士片，再盖盖焖 2 分钟至芝士彻底融化、边缘焦脆微卷。",
        "minutes": 2,
        "tip": "芝士流到锅边煎出的焦脆裙边最好吃"
      },
      {
        "text": "直接滑进盘子，剪刀剪成披萨三角块，挤上番茄酱趁热拉丝开吃。",
        "minutes": 0
      }
    ],
    "platingNote": "用不粘平底锅煎完几乎不粘底，温水配海绵 15 秒洗净。"
  },
  ...EXTRA_RECIPES
];
