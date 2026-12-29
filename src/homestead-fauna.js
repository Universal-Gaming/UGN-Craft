// New original local-preset fauna; use registered existing resources so
// older inventory keys and the live hosted server remain compatible.
export const homesteadFauna={
 Mossback:{food:'Glowfern',product:['Shears','Prism Moss',45],loot:['Glint Scale','Prism Moss'],speed:.52,habitat:'Tideglass Fen & shaded meadows'},
 Suncrest:{food:'Sunspike',product:[null,'Egg',45],loot:['Raw Chicken','Feather'],speed:1.45,habitat:'Sunveil Steppe & open meadows'}
};
export function homesteadSpecies(region){
 return ['Tideglass Fen','Mooncap Hollow'].includes(region)?'Mossback':'Suncrest';
}
