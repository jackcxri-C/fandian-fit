export const FAVORITES_STORAGE_KEY='fandian-favorites-v1';

export function readFavoriteIds(raw:string|null,validIds:ReadonlySet<string>){
  if(!raw)return [];
  try{
    const value:unknown=JSON.parse(raw);
    if(!Array.isArray(value))return [];
    return [...new Set(value.filter((id):id is string=>typeof id==='string'&&validIds.has(id)))];
  }catch{return [];}
}

export function toggleFavoriteId(ids:ReadonlySet<string>,id:string){
  const next=new Set(ids);
  if(next.has(id))next.delete(id);else next.add(id);
  return next;
}
