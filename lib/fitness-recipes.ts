import menu from './fitness-menu.json' with {type:'json'};
import {i,type Recipe,type Ingredient,type food} from './recipes.ts';

type FoodKey=keyof typeof food;
type Portion=[string,number,FoodKey,string?];
type Goal='cut'|'gain'|'balance';
const proteins:Record<string,Portion[]>={
  chicken:[['去皮鸡胸肉',170,'chicken','生重']],beef:[['瘦牛肉',160,'beef','生重，切薄片']],pork:[['猪里脊',170,'pork','生重']],
  turkey:[['火鸡胸肉',170,'turkey','生重']],chickenThigh:[['去皮鸡腿肉',180,'chickenThigh','生重，去骨']],
  shrimp:[['去壳虾仁',190,'shrimp','生重']],cod:[['鳕鱼',210,'cod','生重，去刺']],bass:[['鲈鱼鱼柳',200,'bass','生重，去刺']],
  salmon:[['三文鱼',150,'salmon','生重，去刺']],tuna:[['水浸金枪鱼',160,'tuna','罐头沥干重，选可直接食用产品']],
  tofuEgg:[['豆腐',180,'tofu'],['鸡蛋',100,'egg','去壳重']],tofuEdamame:[['豆腐',180,'tofu'],['毛豆仁',130,'edamame','去壳可食部分']],
  shrimpTofu:[['虾仁',130,'shrimp'],['豆腐',140,'tofu']],shrimpEgg:[['虾仁',130,'shrimp'],['鸡蛋',100,'egg','去壳重']],
  chickenEgg:[['鸡胸肉',130,'chicken'],['鸡蛋',100,'egg','去壳重']],tunaEgg:[['水浸金枪鱼',120,'tuna','罐头沥干重'],['鸡蛋',100,'egg','去壳重']],
  turkeyEgg:[['火鸡胸肉',130,'turkey'],['鸡蛋',100,'egg','去壳重']],salmonEdamame:[['三文鱼',140,'salmon'],['毛豆仁',100,'edamame']],
  chickenChickpea:[['鸡胸肉',140,'chicken'],['熟鹰嘴豆',100,'chickpea','熟重；罐头沥干并按包装使用']],
  beefChickpea:[['瘦牛肉',140,'beef'],['熟鹰嘴豆',100,'chickpea','熟重']],codTofu:[['鳕鱼',160,'cod'],['豆腐',130,'tofu']],
  shrimpTofuEgg:[['虾仁',100,'shrimp'],['豆腐',100,'tofu'],['鸡蛋',50,'egg','去壳重']],
  shrimpEdamame:[['虾仁',150,'shrimp'],['毛豆仁',100,'edamame']],
};
const names:Partial<Record<FoodKey,string>>={riceDry:'大米',brownRice:'糙米',quinoa:'藜麦',pastaDry:'意大利面',noodles:'挂面',soba:'荞麦面',millet:'小米',sweetPotato:'红薯',potato:'土豆',corn:'玉米粒',bread:'全麦吐司',wrap:'全麦卷饼',oats:'原味燕麦片',broccoli:'西兰花',carrot:'胡萝卜',bokchoy:'小青菜',mushroom:'鲜香菇',spinach:'菠菜',tomato:'番茄',onion:'洋葱',bellpepper:'彩椒',lettuce:'生菜',pumpkin:'南瓜',cucumber:'黄瓜',wintermelon:'冬瓜',peas:'豌豆',edamame:'毛豆仁',asparagus:'芦笋',cauliflower:'花菜'};
const flavor:Record<string,{label:string;items:Portion[]}>={
  lemon:{label:'柠檬清香',items:[['柠檬汁',12,'lemon'],['盐',1,'salt']]},
  garlic:{label:'蒜香',items:[['蒜',8,'garlic'],['生抽',8,'soy']]},
  ginger:{label:'姜葱鲜香',items:[['姜',6,'ginger'],['小葱',5,'scallion'],['盐',1,'salt']]},
  tomato:{label:'番茄鲜香',items:[['蒜',6,'garlic'],['盐',1,'salt']]},
  pepper:{label:'黑椒香',items:[['黑胡椒',1,'pepper'],['生抽',8,'soy']]},
  cumin:{label:'孜然香',items:[['孜然粉',2,'cumin'],['生抽',8,'soy']]},
  soy:{label:'咸鲜酱香',items:[['生抽',12,'soy'],['姜',4,'ginger'],['白糖',3,'sugar']]},
  herb:{label:'香草清香',items:[['鲜欧芹',5,'herb'],['蒜',5,'garlic'],['盐',1,'salt']]},
  sesame:{label:'芝麻香',items:[['熟芝麻',5,'sesame'],['生抽',8,'soy']]},
  curry:{label:'咖喱香',items:[['咖喱粉',3,'curryPowder','营养与过敏原以包装为准'],['盐',1,'salt']]},
};
const goalLabel:Record<Goal,string>={cut:'减脂控能',gain:'增肌补能',balance:'日常均衡'};
const isGrain=(key:string)=>['riceDry','brownRice','quinoa','millet'].includes(key);
const isNoodle=(key:string)=>['pastaDry','noodles','soba'].includes(key);
const isRoot=(key:string)=>['potato','sweetPotato','corn'].includes(key);

function carbAmount(key:string,goal:Goal){
  const index={cut:0,gain:1,balance:2}[goal];
  if(isRoot(key))return [200,400,280][index];
  if(['wrap','bread'].includes(key))return [65,130,90][index];
  return [45,115,75][index];
}
function safety(items:Portion[]){
  const keys=items.map(p=>p[2]);
  if(keys.some(k=>['chicken','chickenThigh','turkey'].includes(k)))return '禽肉最厚处中心须达到 74°C，用食品温度计确认。';
  if(keys.some(k=>['beef','pork'].includes(k)))return '完整牛、猪肉最厚处达到 63°C 后静置至少 3 分钟；若改用肉末，需达到 71°C。';
  if(keys.some(k=>['cod','bass','salmon'].includes(k)))return '鱼肉最厚处达到 63°C，确认没有残留鱼刺。';
  if(keys.includes('shrimp'))return '虾仁中心不透明、肉质紧实并充分熟透。';
  return '豆腐与毛豆充分煮熟，鸡蛋须蛋白蛋黄全部凝固；即食罐头按包装说明使用。';
}
function allergens(items:Ingredient[]){
  const keys=items.map(p=>p.name).join(' '),list:string[]=[];
  if(/鱼/.test(keys))list.push('鱼类');if(/虾/.test(keys))list.push('甲壳类');if(/蛋/.test(keys))list.push('鸡蛋');
  if(/豆腐|毛豆|生抽/.test(keys))list.push('大豆');if(/面|吐司|卷饼/.test(keys))list.push('小麦；荞麦面可能含荞麦');
  if(/芝麻/.test(keys))list.push('芝麻');return (list.join('、')||'无常见主要过敏原')+'；加工调味品以包装标签为准';
}

/** Curated distinct combinations; amounts are explicit, not inferred from photographs. */
export function createFitnessRecipes():Recipe[]{return menu.map((row,index)=>{
  const [goalRaw,name,proteinKey,carbRaw,v1Raw,v2Raw,taste,method]=row;
  const goal=goalRaw as Goal,carb=carbRaw as FoodKey,v1=v1Raw as FoodKey,v2=v2Raw as FoodKey;
  const multiplier=goal==='cut'?0.9:goal==='gain'?1.3:1;
  const portions:Portion[]=proteins[proteinKey].map(([label,g,key,note])=>[label,Math.round(g*multiplier/5)*5,key,note]);
  const quantity=carbAmount(carb,goal),oil=goal==='cut'?4:goal==='gain'?8:6;
  const ingredients=[...portions.map(p=>i(...p)),i(names[carb]!,quantity,carb,isGrain(carb)||isNoodle(carb)||carb==='oats'?'干重':carb==='corn'?'可食玉米粒重，不含芯':'可食部分重'),
    i(names[v1]!,120,v1,'清洗后可食部分'),i(names[v2]!,100,v2,'清洗后可食部分'),i('食用油',oil,'oil'),...flavor[taste].items.map(p=>i(...p))];
  const watery=['soup','porridge','stew'].includes(method);
  ingredients.push(i('水',watery?600:100,'water',watery?'烹煮用水，可按蒸发情况少量补足':'焖煮备用；另备煮主食或蒸锅用水，不全部食用'));
  const proteinNames=portions.map(p=>p[0]).join('、'),vegs=names[v1]+'和'+names[v2];
  const staple=isGrain(carb)?names[carb]+'淘洗，按包装或电饭煲对应水位煮熟；糙米通常约 35–45 分钟。':isNoodle(carb)?names[carb]+'按包装时间煮熟，捞出；热吃，不必过冷水。':isRoot(carb)?names[carb]+'切小块（玉米无需切碎），蒸或煮到熟软，约 15–25 分钟。':carb==='oats'?'燕麦按包装说明煮至柔软，咸粥先以水煮，不加牛奶。':names[carb]+'按包装要求加热备用。';
  let cooking='不粘锅加入清单里的油，将切小块的肉或鱼虾分批煎炒至熟；豆腐轻翻煎热，毛豆先煮熟，熟鹰嘴豆热透，罐头金枪鱼最后加入。';
  if(method==='steam')cooking='肉或鱼放耐热盘，拌入清单调味料；水开后蒸约 10–18 分钟，时间随厚度调整。豆腐一同蒸熟；清单用油用于拌熟蔬菜。';
  if(method==='roast')cooking='烤箱预热至 200°C；把切小块的肉、鱼或蔬菜拌油与清单调味料，平铺烤盘烤约 20–30 分钟。海鲜先达到安全温度时先取出；不只凭时间判断熟度。';
  if(watery)cooking='锅中加油，先炒香非蛋类蛋白食材与耐煮蔬菜，加清单中的水煮开，转小火煮至食材熟透。炖牛肉需约 45–60 分钟至软。';
  const hasEgg=portions.some(p=>p[2]==='egg');
  cooking+=hasEgg?'鸡蛋另在干净不粘锅充分煎熟（从总油量中取油）；汤粥则在最后淋入蛋液，煮到全部凝固。':'';
  let finish='把主食、蛋白食材和蔬菜盛入一个碗或盘中，清单内的调味料拌匀；未额外加酱。';
  if(method==='wrap'||method==='toast')finish='把熟蛋白食材和蔬菜放在已加热的'+names[carb]+'中，'+(method==='wrap'?'折起底边卷紧':'合上另一片吐司，对切')+'，现做现吃。';
  if(method==='noodle')finish='把煮熟的面加入熟蛋白食材和蔬菜，拌入清单调味料，小火翻匀，偏干时加少量预留煮面水。';
  if(method==='fried')finish='把现煮熟并沥去多余水分的米饭加入锅中，与熟蛋白食材和蔬菜翻炒，加入清单调味料炒散热透。';
  if(watery)finish='把已煮熟的主食加入汤或粥，调味后再次煮开。蛋液完全凝固、所有食材熟透后盛出，放至适口温度。';
  const vegetableStep=vegs+'切成大小相近的小块。生菜、黄瓜、番茄可洗净后直接搭配；其余蔬菜煮熟或炒熟。'+(taste==='tomato'?'番茄先炒软出汁。':'');
  return {id:'fitness-'+String(index+1).padStart(3,'0'),name,goal,category:goalLabel[goal],servings:1,riceIncluded:true,
    prep:10,minutes:method==='stew'?75:method==='roast'?45:carb==='brownRice'?50:method==='steam'?30:25,
    description:flavor[taste].label+'，搭配'+names[carb]+'与'+vegs+'。',
    ingredients,steps:[{title:'称量并准备食材',body:'按清单称量'+proteinNames+'、'+names[carb]+'与蔬菜。生肉、鱼虾与即食食物分开刀板；处理生食后洗手。'+vegetableStep},
      {title:'先准备主食',body:staple},{title:'把蛋白食材做熟',body:cooking+safety(portions)},{title:'搭配成一餐',body:finish+'全部清单为 1 人份；额外主食或酱料另计。'}],
    tip:'这是可调整的家常参考配方，未经厨房实测。需要减脂或增肌时，应结合全天总摄入与训练；这份配方不能保证体重或肌肉变化。食材替换后需重新估算营养。',
    allergens:allergens(ingredients),image:'/images/fitness-sheet-'+(Math.floor(index/9)+1)+'.webp',imageTile:index%9,imageCredit:'AI 生成成品示意图 · 配方份量以食材清单为准'};
});}
