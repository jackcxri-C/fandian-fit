import {createExtraRecipes} from './extra-recipes.ts';
import {createFitnessRecipes} from './fitness-recipes.ts';
export type Ingredient = { name: string; grams: number; note?: string; referenceKey: string; protein: number; carbs: number; fat: number };
export type Recipe = { id: string; name: string; description: string; minutes: number; prep: number; servings: number; category: string; format?:string; image: string; imageTile?: number; goal?:'cut'|'gain'|'balance'; imageCredit: string; imageSource?: string; license?: string; ingredients: Ingredient[]; steps: { title: string; body: string }[]; tip: string; allergens: string; riceIncluded: boolean };
// Approximate reference macros per 100 g, not laboratory/brand-specific data.
export const food = {
  tomato:[0.88,3.89,0.2], egg:[12.56,0.72,9.51], oil:[0,0,100], sugar:[0,100,0], scallion:[1.8,7.3,0.2],
  chicken:[22.5,0,2.62], peanut:[24.35,21.26,49.66], soy:[8.14,4.93,0.57], starch:[0,86,0], vinegar:[0,1,0],
  garlic:[6.4,33,0.5], ginger:[1.8,17.8,0.8], chili:[12,50,14], tofu:[8.08,1.87,4.78], beef:[23.49,0,3.34],
  beanPaste:[7,18,6], pepper:[10,40,10], riceCooked:[2.69,28.17,0.28], shrimp:[20.1,0,0.51],
  peas:[5.4,14,0.4], carrot:[0.93,9.58,0.24], onion:[1.1,9.34,0.1], potato:[2.05,17.49,0.09],
  curry:[5,45,30], riceDry:[7.13,79.95,0.66], pastaDry:[13.04,74.67,1.51], cheese:[35.75,3.22,25], salt:[0,0,0], water:[0,0,0],
  bread:[12.45,42.71,3.5], oats:[16.89,66.27,6.9], milk:[3.2,4.8,3.3], yogurt:[3.5,5,3], banana:[1.09,22.84,0.33],
  corn:[3.27,18.7,1.35], noodles:[10,72,1.5], broccoli:[2.82,6.64,0.37], salmon:[20.42,0,13.42],
  mushroom:[2.24,6.79,0.49], wintermelon:[0.4,3,0.2], spinach:[2.86,3.63,0.39], bokchoy:[1.5,2.18,0.2],
  pumpkin:[1,6.5,0.1], cucumber:[0.65,3.63,0.11], bellpepper:[0.99,6.03,0.3], lettuce:[1.36,2.87,0.15], wrap:[9.76,45.89,9.76],
  brownRice:[7.54,76.25,3.2], quinoa:[14.12,64.16,6.07], soba:[12,70,2], millet:[11.02,72.85,4.22], sweetPotato:[1.57,20.12,0.05],
  pork:[20.95,0,2.17], turkey:[23.34,0,2.33], chickenThigh:[19.66,0,4.12], cod:[17.81,0,0.67], bass:[18.86,0,3.69],
  tuna:[25.51,0,0.82], edamame:[11.91,8.91,5.2], chickpea:[8.86,27.42,2.59], asparagus:[2.2,3.88,0.12], cauliflower:[1.92,4.97,0.28],
  lemon:[0.4,7,0.2], cumin:[18,44,22], herb:[3,7,0.8], sesame:[17.73,23.45,49.67], curryPowder:[14,58,14],
  avocado:[2,8.53,14.66], greekYogurt:[10.19,3.6,0.39], blueberry:[0.74,14.49,0.33], miso:[12.79,25.37,6.01],
  seaweed:[31.8,52.4,4.01], cinnamon:[4,80.6,1.2],
} satisfies Record<string, number[]>;
export type NutritionReference={source:'USDA-FDC'|'proxy';sourceId?:number;basis:string;checkedAt:'2026-09-12'};
const fdc=(sourceId:number,basis:string):NutritionReference=>({source:'USDA-FDC',sourceId,basis,checkedAt:'2026-09-12'});
const proxy=(basis:string):NutritionReference=>({source:'proxy',basis,checkedAt:'2026-09-12'});
export const foodReferences:Record<keyof typeof food,NutritionReference>={
  tomato:fdc(170457,'生，可食部分'),egg:fdc(171287,'生，去壳'),oil:fdc(172370,'大豆油代理'),sugar:proxy('白砂糖通用值'),scallion:proxy('生鲜小葱代理'),
  chicken:fdc(171077,'生，去皮去骨纯肉'),peanut:fdc(173806,'干烤无盐'),soy:fdc(174277,'shoyu 生抽代理；包装优先'),starch:proxy('淀粉通用代理'),vinegar:proxy('香醋低能量代理；包装优先'),
  garlic:proxy('生蒜代理'),ginger:proxy('生姜代理'),chili:proxy('干辣椒代理'),tofu:fdc(172476,'硫酸钙凝固普通豆腐代理'),beef:fdc(171743,'生，上后腿，去可见脂肪'),
  beanPaste:proxy('豆瓣酱品牌代理；包装优先'),pepper:proxy('干香辛料代理'),riceCooked:fdc(168935,'长粒熟米饭'),shrimp:fdc(175179,'生，混合品种'),peas:proxy('豌豆可食部分代理'),
  carrot:fdc(170393,'生，可食部分'),onion:fdc(170000,'生，可食部分'),potato:fdc(170026,'生，带皮可食部分'),curry:proxy('咖喱块品牌代理；包装优先'),riceDry:fdc(169756,'生，长粒大米干重'),
  pastaDry:fdc(168927,'干意大利面'),cheese:fdc(170848,'帕尔马干酪代理；包装优先'),salt:proxy('食盐，宏量营养为零'),water:proxy('饮用水，宏量营养为零'),bread:fdc(172688,'商业全麦吐司代理；包装优先'),
  oats:fdc(169705,'原味燕麦干重'),milk:proxy('全脂牛奶代理；包装优先'),yogurt:proxy('原味酸奶代理；包装优先'),banana:fdc(173944,'生，去皮可食部分'),corn:fdc(169998,'生甜玉米粒，可食部分'),
  noodles:proxy('挂面品牌代理；包装优先'),broccoli:fdc(170379,'生，可食部分'),salmon:fdc(175167,'生，大西洋养殖三文鱼代理'),mushroom:fdc(169242,'生鲜香菇'),wintermelon:fdc(170069,'生冬瓜代理'),
  spinach:fdc(168462,'生，可食部分'),bokchoy:fdc(170390,'生小青菜代理'),pumpkin:fdc(168448,'生，可食部分'),cucumber:fdc(168409,'生，可食部分'),bellpepper:fdc(170108,'生红彩椒代理'),
  lettuce:fdc(169249,'生绿叶生菜'),wrap:fdc(174081,'商业全麦卷饼代理；包装优先'),brownRice:fdc(169703,'生，长粒糙米干重'),quinoa:fdc(168874,'未烹调藜麦干重'),soba:proxy('荞麦面品牌代理；包装优先'),
  millet:fdc(169702,'生小米干重'),sweetPotato:fdc(168482,'生，可食部分'),pork:fdc(168249,'生猪里脊可分离瘦肉'),turkey:fdc(174515,'生火鸡胸纯肉'),chickenThigh:fdc(173627,'生，去皮鸡腿纯肉'),
  cod:fdc(171955,'生大西洋鳕鱼代理'),bass:fdc(174184,'生淡水鲈鱼混合品种代理'),tuna:fdc(171986,'水浸罐头，沥干，无盐代理'),edamame:fdc(168411,'冷冻后熟制毛豆仁'),chickpea:fdc(173757,'水煮无盐熟鹰嘴豆'),
  asparagus:fdc(168389,'生，可食部分'),cauliflower:fdc(169986,'生，可食部分'),lemon:proxy('柠檬汁代理'),cumin:proxy('孜然粉低用量代理'),herb:proxy('鲜欧芹代理'),
  sesame:fdc(170150,'芝麻籽'),curryPowder:proxy('咖喱粉品牌代理；包装优先'),avocado:fdc(171705,'生，商品平均'),greekYogurt:fdc(170894,'原味脱脂希腊酸奶；包装优先'),blueberry:fdc(171711,'生，可食部分'),
  miso:fdc(172442,'味噌品牌代理；包装优先'),seaweed:fdc(2709988,'干海藻/紫菜代理；包装优先'),cinnamon:proxy('肉桂粉低用量代理'),
};
export function i(name: string, grams: number, key: keyof typeof food, note?: string): Ingredient {
  const [protein, carbs, fat] = food[key]; return { name, grams, note, referenceKey:key, protein, carbs, fat };
}
export const originalRecipes: Recipe[] = [
  {id:'tomato-eggs',name:'番茄炒蛋',description:'番茄的酸甜，刚好裹住鸡蛋的柔软。',minutes:15,prep:5,servings:2,category:'家常快手',image:'/images/tomato-eggs.webp',imageCredit:'AI 生成菜品示意图 · 非实拍',riceIncluded:false,allergens:'鸡蛋',
  ingredients:[i('番茄',400,'tomato','约 2 个，去蒂后'),i('鸡蛋',150,'egg','约 3 个，去壳后'),i('食用油',10,'oil'),i('白糖',4,'sugar'),i('小葱',10,'scallion'),i('盐',2,'salt')],
  steps:[{title:'先把食材准备好',body:'番茄洗净切块，小葱切葱花。鸡蛋打入碗中，加入一半盐，搅打均匀。生鸡蛋接触过的碗与工具及时清洗。'},{title:'把鸡蛋炒得蓬松',body:'不粘锅中火预热，加入 6 克油。倒入蛋液，待底部凝固后轻推成大块，炒至蛋液全部凝固后盛出。'},{title:'让番茄慢慢出汁',body:'锅中加剩余 4 克油，放入番茄翻炒。加入糖和剩余盐，中小火炒至番茄变软出汁；偏干时加少量水。'},{title:'合在一起，趁热上桌',body:'倒回鸡蛋，轻轻翻拌约 1 分钟，让番茄汁包裹鸡蛋。撒葱花，充分加热后关火。'}],tip:'营养数值不含米饭。喜欢更浓的汤汁，可多炒一会儿番茄，不必额外加油。'},
  {id:'kung-pao',name:'宫保鸡丁',description:'一口鲜香微辣，花生的酥脆是点睛之笔。',minutes:25,prep:12,servings:2,category:'鲜香下饭',image:'/images/kung-pao.webp',imageCredit:'AI 生成菜品示意图 · 非实拍',riceIncluded:false,allergens:'花生、大豆；部分酱油含小麦',
  ingredients:[i('去皮鸡胸肉',300,'chicken','生重'),i('熟花生仁',30,'peanut'),i('大葱',40,'scallion'),i('食用油',15,'oil'),i('生抽',15,'soy'),i('白糖',10,'sugar'),i('淀粉',10,'starch'),i('香醋',15,'vinegar'),i('蒜',10,'garlic'),i('姜',5,'ginger'),i('干辣椒',3,'chili'),i('水',35,'water')],
  steps:[{title:'切丁，分开生熟工具',body:'鸡胸肉切约 1.5 厘米小丁，拌入 5 克生抽、5 克淀粉和 10 克水，腌 10 分钟。葱切段，姜蒜切片，干辣椒剪段。处理生鸡肉后洗手并清洁刀板。'},{title:'提前调好碗汁',body:'把剩余生抽、淀粉、水与糖、醋搅匀。炒制前再搅一下，避免淀粉沉底。'},{title:'把鸡丁炒熟',body:'锅里加油，中火下鸡丁炒散，再加入葱姜蒜和干辣椒翻炒。鸡肉最厚处中心达到 74°C；用食品温度计确认，不以表面变白替代测温。'},{title:'裹汁，最后再放花生',body:'倒入碗汁，翻炒至酱汁沸腾、略微浓稠。加入熟花生，快速翻匀后出锅。'}],tip:'花生最后放才更脆。营养估算包括列出的全部用油和酱汁，不含配饭。'},
  {id:'chicken-curry',name:'日式咖喱鸡饭',description:'浓香咖喱和热米饭，给今天一个满足的收尾。',minutes:35,prep:10,servings:2,category:'一盘吃好',image:'/images/chicken-curry.webp',imageCredit:'AI 生成菜品示意图 · 非实拍',riceIncluded:true,allergens:'咖喱块可能含小麦、大豆或乳制品，请查看包装',
  ingredients:[i('去皮鸡胸肉',300,'chicken','生重'),i('大米',120,'riceDry','干重，煮成 2 份米饭'),i('土豆',250,'potato','去皮后'),i('胡萝卜',100,'carrot'),i('洋葱',100,'onion'),i('咖喱块',40,'curry','实际营养以品牌标签为准'),i('食用油',10,'oil'),i('水',450,'water','另备煮饭用水')],
  steps:[{title:'米饭先煮起来',body:'大米淘洗后，按电饭煲对应水位和程序煮熟。土豆、胡萝卜切约 2 厘米块，洋葱切块，鸡肉切块。生熟食材分开处理。'},{title:'炒出洋葱的香气',body:'锅中加入油，中火炒软洋葱。加入鸡肉翻炒，再加入土豆、胡萝卜拌炒。'},{title:'炖到食材熟软',body:'加水煮沸，转小火炖约 15 分钟，直到土豆能被筷子轻松穿透；鸡肉中心须达到 74°C。若水太少，少量补加热水。'},{title:'关小火，融化咖喱',body:'暂时关火，加入咖喱块并搅匀。重新小火加热 3–5 分钟，勤搅拌防粘底。分成两份，配米饭盛盘。'}],tip:'每份估算已包括半锅咖喱和用 60 克干米煮出的米饭，不要把这份米饭重复记录。'},
  {id:'mapo-tofu',name:'麻婆豆腐',description:'嫩豆腐浸在红亮酱汁里，热乎乎地开饭。',minutes:25,prep:8,servings:2,category:'鲜香下饭',image:'/images/mapo-tofu.jpg',imageCredit:'ZhengZhou / Wikimedia Commons · 展示时裁切',imageSource:'https://commons.wikimedia.org/wiki/File:Chen_Mapo_Tofu.jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/',riceIncluded:false,allergens:'大豆；豆瓣酱可能含小麦',
  ingredients:[i('嫩豆腐',400,'tofu'),i('瘦牛肉末',100,'beef','生重'),i('豆瓣酱',20,'beanPaste'),i('食用油',10,'oil'),i('淀粉',8,'starch'),i('蒜',10,'garlic'),i('姜',5,'ginger'),i('小葱',10,'scallion'),i('花椒粉',1,'pepper'),i('水',180,'water')],
  steps:[{title:'豆腐轻拿轻放',body:'豆腐切约 2 厘米方块，放入微沸水中焯 1 分钟，轻轻捞起。蒜姜切末，小葱切碎。'},{title:'炒香肉末和酱料',body:'锅中加油，放牛肉末炒散至熟，肉末中心达到 71°C。转小火，放姜蒜和豆瓣酱炒香，避免酱料烧焦。'},{title:'让豆腐吸收滋味',body:'加入 160 克水，煮开后放入豆腐。小火煮 5 分钟，用锅铲背面轻推，不要大力翻炒。'},{title:'薄薄勾芡就够了',body:'淀粉与剩余水搅匀，分两次加入锅中。轻推并煮开，酱汁能挂在豆腐上即可。撒小葱和花椒粉。'}],tip:'豆瓣酱本身含盐，先尝味道再决定是否加盐；本配方不额外加盐。'},
  {id:'fried-rice',name:'鲜虾鸡蛋炒饭',description:'米粒松散，虾仁弹嫩，一盘装下好几种颜色。',minutes:20,prep:8,servings:2,category:'一盘吃好',image:'/images/fried-rice.jpg',imageCredit:'LN9267 / Wikimedia Commons · 扬州炒饭示意，配料与本配方不同，展示时裁切',imageSource:'https://commons.wikimedia.org/wiki/File:Hung_Hom_Station_Maxim%27s_MX_Yangzhou_fried_rice_11-01-2023.jpg',license:'https://creativecommons.org/licenses/by-sa/4.0/',riceIncluded:true,allergens:'虾、鸡蛋、大豆；部分酱油含小麦',
  ingredients:[i('熟米饭',350,'riceCooked','妥善冷藏的熟饭，不是干米'),i('去壳虾仁',150,'shrimp','生重'),i('鸡蛋',100,'egg','约 2 个，去壳后'),i('豌豆',80,'peas'),i('胡萝卜',80,'carrot'),i('食用油',10,'oil'),i('生抽',15,'soy'),i('小葱',10,'scallion')],
  steps:[{title:'把食材切成小粒',body:'胡萝卜切小丁，虾仁去虾线，鸡蛋打散，米饭提前拨松。豌豆和胡萝卜焯至熟后沥干。'},{title:'先炒鸡蛋和虾仁',body:'锅中加 6 克油，把鸡蛋炒至凝固后盛出。放入虾仁，炒至中心不透明、充分熟透后盛出。'},{title:'把饭炒散炒热',body:'加入余下 4 克油，放入米饭，中火翻炒至松散。加入豌豆、胡萝卜，再倒回鸡蛋和虾仁。'},{title:'调味后充分加热',body:'加入生抽炒匀，整份炒饭中心达到 74°C 后撒葱花出锅。熟饭应及时冷藏，不使用长时间室温放置的剩饭。'}],tip:'这里的米饭用量是熟重。图片是同类炒饭示意，实际配料以本页清单为准。'},
  {id:'bolognese',name:'意式番茄肉酱面',description:'把肉酱慢慢煮浓，再让每根面都裹上滋味。',minutes:40,prep:10,servings:2,category:'一盘吃好',image:'/images/bolognese.jpg',imageCredit:'Tayzar44 / Wikimedia Commons · 展示时裁切',imageSource:'https://commons.wikimedia.org/wiki/File:Homemade_Spaghetti_Bolognese.jpg',license:'https://creativecommons.org/licenses/by/4.0/',riceIncluded:true,allergens:'小麦、乳制品',
  ingredients:[i('意大利面',160,'pastaDry','干重'),i('瘦牛肉末',200,'beef','生重'),i('番茄',400,'tomato'),i('洋葱',100,'onion'),i('胡萝卜',80,'carrot'),i('橄榄油',10,'oil'),i('帕尔马干酪',20,'cheese'),i('蒜',10,'garlic'),i('盐',2,'salt')],
  steps:[{title:'切碎蔬菜',body:'洋葱、胡萝卜和蒜切碎，番茄切小块。锅里放油，小火把洋葱胡萝卜炒软，再加蒜末。'},{title:'肉末炒散，再炖酱',body:'加入牛肉末炒散，随后加入番茄和盐。小火炖 20 分钟，间歇搅拌，偏干时少量补水。牛肉末中心须达到 71°C。'},{title:'按包装煮面',body:'另一锅水烧开，按意面包装建议时间煮至合适口感。捞面前留半碗面汤。'},{title:'让面和酱在锅里相遇',body:'把面放进肉酱锅，必要时加少量面汤拌匀，再加热约 1 分钟。分成两盘，撒上干酪。'}],tip:'营养已包括意面和干酪。不同脂肪比例的牛肉末，会明显改变这一餐的热量。'},
];
export const classicRecipes:Recipe[]=[...originalRecipes,...createExtraRecipes()].map((recipe,index)=>{
  if(index<6&&recipe.id!=='fried-rice')return recipe;
  const sheet=Math.floor(index/9),tile=index%9;
  return {...recipe,image:`/images/food-sheet-${sheet+1}.webp`,imageTile:tile,imageSource:undefined,license:undefined,imageCredit:'AI 生成菜品示意图 · 非实拍',
    ...(recipe.id==='fried-rice'?{tip:'米饭用量是熟重。示意图不用于判断份量，实际配料以清单为准。'}:{})};
});
export const fitnessRecipes:Recipe[]=createFitnessRecipes();
export const recipes:Recipe[]=[...classicRecipes,...fitnessRecipes];
export function nutrition(recipe: Recipe) {
  const totals = recipe.ingredients.reduce((acc, item) => ({protein:acc.protein+item.protein*item.grams/100,carbs:acc.carbs+item.carbs*item.grams/100,fat:acc.fat+item.fat*item.grams/100}),{protein:0,carbs:0,fat:0});
  return { protein:Math.round(totals.protein/recipe.servings),carbs:Math.round(totals.carbs/recipe.servings),fat:Math.round(totals.fat/recipe.servings),kcal:Math.round((totals.protein*4+totals.carbs*4+totals.fat*9)/recipe.servings/10)*10 };
}
export function dayKey(date = new Date()) { return new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Shanghai'}).format(date); }
export function dailyRecipes(key: string) { const day = Number(key.replaceAll('-','')); const offset = Number.isFinite(day) ? day % recipes.length : 0; return [...recipes.slice(offset),...recipes.slice(0,offset)]; }
