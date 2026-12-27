export const rangedDelay=name=>name==='Bow'?650:name==='Crossbow'?1100:0;
export function shoot(name,survival,inv,attacks,now){
 const delay=rangedDelay(name);
 if(!delay)return 'invalid';
 const ammo=inv.stock.get('Arrow')||0;
 if(survival&&ammo<1)return 'empty';
 if(!attacks.use(now,delay))return 'cooldown';
 if(survival){
  inv.stock.set('Arrow',ammo-1);
  inv.refresh();
 }
 return 'fired';
}
