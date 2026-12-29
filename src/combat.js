const damage={Wooden:4,Stone:5,Iron:6,Golden:4,Diamond:7,Netherite:8};
export function meleeDamage(item){return item?.name==='Resonance Blade'?12:item?.name==="Eclipse Saber"?11:item?.name==='Trident'?7:item?.kind==='Sword'?(damage[item.name.split(' ')[0]]||4):2}
export function combatCooldown(){let ready=0;return {use(now,delay){if(now<ready)return false;ready=now+delay;return true}}}
export function shieldDamage(amount,blocking){return amount*(blocking?.35:1)}
