const tiers={Leather:1,Iron:2,Golden:1.5,Diamond:3,Netherite:3.5};
export function armorSlot(name){const [tier,slot]=String(name).split(' ');return Object.hasOwn(tiers,tier)&&['Helmet','Chestplate','Leggings','Boots'].includes(slot)?slot:null}
export function armorProtection(equipment){return Math.min(.65,Object.values(equipment).reduce((sum,name)=>{const slot=armorSlot(name);return sum+(slot?tiers[name.split(' ')[0]]*({Helmet:2,Chestplate:3,Leggings:3,Boots:1}[slot])/50:0)},0))}
