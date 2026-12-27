export const paths=[
 {id:'stride',name:'Trailrunner',level:1,hint:'Move 12% faster while walking or sprinting.',color:'#72e4d6'},
 {id:'diver',name:'Pearl Diver',level:1,hint:'Spend twice as long underwater before losing air.',color:'#6ac7ff'},
 {id:'delver',name:'Vein Seeker',level:2,hint:'Mine rock and ore one hit faster with a suitable pickaxe.',color:'#ffcf86'},
 {id:'landing',name:'Cloudstep',level:2,hint:'Halve fall damage. The void is still fatal.',color:'#baa5ff'},
 {id:'ward',name:'Aegis',level:3,hint:'Reduce incoming creature damage by 20% after armor.',color:'#ffa284'},
 {id:'ember',name:'Ashwalker',level:4,hint:'Halve damage from contact with lava.',color:'#ff7d66'}
];
export function loadout(xp,saved){
 let current=paths.find(p=>p.id===saved&&p.level<=xp.level);
 return {
  get current(){return current},
  equip(id){
   if(id===null){current=undefined;return true}
   const path=paths.find(p=>p.id===id);
   if(!path||path.level>xp.level)return false;
   current=path;return true;
  },
  scale(type){return current?.id!==type?1:({stride:1.12,diver:.5,ward:.8,ember:.5,landing:.5})[type]??1},
  mining(rule,item,block){
   if(block&&!/Stone|Cobble|Ore|Granite|Diorite|Andesite|Slate|Obsidian|Bricks|Aetherstone|Shale|Basalt/.test(block.name))return rule;
   if(current?.id!=='delver'||item?.kind!=='Pickaxe'||!rule.drop||rule.hits<2||rule.hits>4||!Number.isFinite(rule.hits))return rule;
   return {...rule,hits:rule.hits-1};
  }
 };
}
