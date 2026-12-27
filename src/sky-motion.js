// Wrap beyond the longest terrain fog range. Recenter each bank independently
// to keep clouds continuous as the player moves between distant chunks.
export const wrap=(value,center)=>value-192*Math.round((value-center)/192);
export function orbit(day){
 const angle=day*2*Math.PI;
 return [Math.cos(angle),Math.sin(angle),.375];
}
