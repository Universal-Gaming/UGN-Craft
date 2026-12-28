export function survivalVitals(initial={},onDamage=()=>{}){
 const clamp=n=>Math.max(0,Math.min(20,Number.isFinite(n)?n:20));
 let health=clamp(initial.health),hunger=clamp(initial.hunger),clock=0;
 let cause=health===0&&Object.hasOwn(recovery,initial.cause)?initial.cause:null;
 return {
 get cause(){return cause},
 get health(){return health},get hunger(){return hunger},get dead(){return health===0},
 damage(n,source,guarded=false){if(health>0&&Number.isFinite(n)&&n>0){
  const before=health;health=clamp(health-n);if(!health)cause=Object.hasOwn(recovery,source)?source:null;
  onDamage(before-health,source,guarded);
 }},
 eat(n){if(health===0||hunger===20||!Number.isFinite(n)||n<=0)return false;hunger=clamp(hunger+n);return true},
 step(dt,moving=false,sprinting=false){if(health===0||!Number.isFinite(dt)||dt<=0)return;hunger=clamp(hunger-dt*(sprinting&&moving?.12:moving?.035:.008));clock+=dt;while(clock>=4){clock-=4;if(hunger===0){const before=health;health=clamp(health-1);if(!health)cause='hunger';onDamage(before-health,'hunger',false);}else if(hunger>=18&&health<20){health=clamp(health+1);hunger=clamp(hunger-.5)}}},
 reset(){cause=null;health=hunger=20;clock=0},
 snapshot(){return cause?{health,hunger,cause}:{health,hunger}}
 };
}

export const recovery={
 hunger:['Hunger','Eat before a long climb. Sprinting consumes food faster.'],
 lava:['Lava','Ashwalker reduces lava damage once you reach level 4.'],
 fall:['Hard landing','Hold Edge or left Ctrl to build safely near drops.'],
 void:['Beyond the world','Use a bridge and hold Edge or left Ctrl near gaps.'],
 water:['Out of air','Hold Jump to swim up. Pearl Diver doubles your air time.'],
 combat:['Creature attack','Select a shield and use Block or right-click before impact.']
};
