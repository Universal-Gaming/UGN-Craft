export const meals={
 'Sun Crisp':{effect:'stride',label:'Speed',factor:1.1,benefit:'Move 10% faster'},
 'Mooncap Soup':{effect:'ward',label:'Guard',factor:.85,benefit:'Take 15% less creature damage'},
 'Reed Cake':{effect:'diver',label:'Breath',factor:.65,benefit:'Use 35% less air while diving'},
 'Lily Jam':{effect:'ember',label:'Heat guard',factor:.65,benefit:'Take 35% less lava damage'}
};
export function trailMeals(saved){
 let name=Object.hasOwn(meals,saved?.name)&&Number.isFinite(saved.seconds)&&saved.seconds>0?saved.name:null;
 let left=name?Math.min(120,saved.seconds):0;
 return {
  get active(){return name},
  get label(){return name?meals[name].label+' '+Math.ceil(left)+'s':''},
  start(food){
   if(!Object.hasOwn(meals,food))return false;
   name=food;left=120;return true;
  },
  advance(dt){
   if(!name||!Number.isFinite(dt)||dt<=0)return;
   left=Math.max(0,left-dt);if(!left)name=null;
  },
  clear(){name=null;left=0},
  scale(type){return name&&meals[name].effect===type?meals[name].factor:1},
  snapshot(){return name?{name,seconds:left}:null}
 };
}
