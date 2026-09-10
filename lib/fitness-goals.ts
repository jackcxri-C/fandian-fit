import {nutrition,type Recipe} from './recipes.ts';
export type FitnessGoal='cut'|'gain'|'balance';
export const fitnessGoals:{id:FitnessGoal;title:string;subtitle:string;description:string}[]=[
  {id:'cut',title:'减脂控能',subtitle:'份量清楚，蛋白质不缺席',description:'以相对适中的单餐能量、蛋白质与蔬菜搭配为选餐方向；仍需结合你的全天摄入。'},
  {id:'gain',title:'增肌补能',subtitle:'给训练多一点能量',description:'提供较充足的主食与蛋白质，适合需要增加摄入时参考；份量不必一次吃完。'},
  {id:'balance',title:'日常均衡',subtitle:'把每一餐吃得丰富一点',description:'主食、蛋白食材与两种蔬菜组合，作为日常维持和规律用餐的参考。'},
];
export function goalRecipes(items:readonly Recipe[],goal:FitnessGoal){return items.filter(r=>r.goal===goal);}
export function goalRange(items:readonly Recipe[]){
  const values=items.map(nutrition);return values.length?{minKcal:Math.min(...values.map(n=>n.kcal)),maxKcal:Math.max(...values.map(n=>n.kcal)),minProtein:Math.min(...values.map(n=>n.protein)),maxProtein:Math.max(...values.map(n=>n.protein))}:null;
}
