const tiers={Leather:1,Iron:2,Golden:1.5,Diamond:3,Netherite:3.5};
export function armorSlot(name){const [tier,slot]=String(name).split(' ');return Object.hasOwn(tiers,tier)&&['Helmet','Chestplate','Leggings','Boots'].includes(slot)?slot:null}
export function armorProtection(equipment){return Math.min(.65,Object.values(equipment).reduce((sum,name)=>{const slot=armorSlot(name);return sum+(slot?tiers[name.split(' ')[0]]*({Helmet:2,Chestplate:3,Leggings:3,Boots:1}[slot])/50:0)},0))}

export const armorSlots=['Helmet','Chestplate','Leggings','Boots'];
// Read only valid, owned pieces; old or deposited armor cannot grant armor.
export function ownedArmor(equipment,stock,allowed=()=>true){
 return Object.fromEntries(armorSlots.flatMap(slot=>{
  const name=equipment?.[slot];
  return armorSlot(name)===slot&&stock.get(name)>0&&allowed(name)?[[slot,name]]:[];
 }));
}
export function changeArmor(equipment,stock,slot,name,allowed=()=>true){
 if(!armorSlots.includes(slot))return null;
 const next=ownedArmor(equipment,stock,allowed);
 if(name===null){delete next[slot];return next}
 if(armorSlot(name)!==slot||!(stock.get(name)>0)||!allowed(name))return null;
 next[slot]=name;return next;
}
