export function survivalVitals(initial={}){
 const clamp=n=>Math.max(0,Math.min(20,Number.isFinite(n)?n:20));
 let health=clamp(initial.health),hunger=clamp(initial.hunger),clock=0;
 return {
 get health(){return health},get hunger(){return hunger},get dead(){return health===0},
 damage(n){if(Number.isFinite(n)&&n>0)health=clamp(health-n)},
 eat(n){if(health===0||hunger===20||!Number.isFinite(n)||n<=0)return false;hunger=clamp(hunger+n);return true},
 step(dt,moving=false,sprinting=false){if(health===0||!Number.isFinite(dt)||dt<=0)return;hunger=clamp(hunger-dt*(sprinting&&moving?.12:moving?.035:.008));clock+=dt;while(clock>=4){clock-=4;if(hunger===0)health=clamp(health-1);else if(hunger>=18&&health<20){health=clamp(health+1);hunger=clamp(hunger-.5)}}},
 reset(){health=hunger=20;clock=0},
 snapshot(){return {health,hunger}}
 };
}
