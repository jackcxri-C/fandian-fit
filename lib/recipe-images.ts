export function thumbnailFor(image:string,tile?:number){
  const sheet=image.match(/^\/images\/fitness-sheet-(\d+)\.webp$/);
  if(!sheet||!Number.isInteger(tile)||tile!<0||tile!>8)return image;
  return `/images/fitness-tiles/sheet-${Number(sheet[1])}-tile-${tile}.webp`;
}
