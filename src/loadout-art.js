// Original UGN expedition suit portrait, rendered at a fixed 64x80 pixel
// resolution. A read-only preview of equipped armor, not a remote avatar.
const metal={
 Leather:['#806149','#af8963','#503a33'],
 Iron:['#788b9f','#cedce5','#44556b'],
 Golden:['#ad8a49','#eccc79','#675038'],
 Diamond:['#409c9b','#a2e6d9','#246164'],
 Netherite:['#574768','#9085af','#332945']
};
export function suitArmor(equipment,part){
 const name=equipment?.[part],tier=typeof name==='string'?name.split(' ')[0]:'';
 return metal[tier]??null;
}
export function drawLoadout(ctx,equipment={},suit='#6250a1',trim='#d3c4ff'){
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const box=(x,y,w,h,base,edge,shadow)=>{rect(x,y,w,h,shadow);rect(x+1,y+1,w-2,h-2,base);rect(x+1,y+1,w-2,2,edge);rect(x+1,y+1,2,h-3,edge)};
 ctx.clearRect(0,0,64,80);
 // Platform, expedition undersuit and field helmet with distinctive visor.
 rect(12,74,40,2,'#2a415d');rect(9,76,46,1,'#18283e');
 box(23,47,8,23,'#344361','#637a90','#1b2841');box(33,47,8,23,'#344361','#637a90','#1b2841');
 box(20,65,12,8,'#40516c','#7c92b0','#242b43');box(32,65,12,8,'#40516c','#7c92b0','#242b43');
 box(13,27,10,22,suit,trim,'#302b49');box(41,27,10,22,suit,trim,'#302b49');
 rect(14,43,8,6,'#33455c');rect(42,43,8,6,'#33455c');
 box(22,25,20,27,suit,trim,'#302b49');rect(24,43,16,4,'#25344e');rect(30,44,4,3,'#91e5de');
 // Iconic UGN chevron patch.
 rect(27,31,2,5,trim);rect(35,31,2,5,trim);rect(29,36,6,2,trim);rect(31,38,2,2,'#92f2e6');
 box(23,8,18,18,'#44516a','#8199b3','#18253f');
 rect(26,12,12,7,'#0d223c');rect(27,13,10,2,'#9de8e5');rect(26,20,12,2,'#52657f');
 rect(29,6,6,2,trim);
 const helmet=suitArmor(equipment,'Helmet'),body=suitArmor(equipment,'Chestplate'),legs=suitArmor(equipment,'Leggings'),boots=suitArmor(equipment,'Boots');
 if(helmet){const [b,e,s]=helmet;box(21,6,22,6,b,e,s);box(20,11,5,13,b,e,s);box(39,11,5,13,b,e,s);rect(26,23,12,3,s);rect(30,24,4,1,e)}
 if(body){const [b,e,s]=body;box(19,25,26,6,b,e,s);box(23,30,18,17,b,e,s);box(12,26,10,9,b,e,s);box(42,26,10,9,b,e,s);rect(30,35,4,7,'#75ded6');rect(26,38,12,2,s)}
 if(legs){const [b,e,s]=legs;box(22,48,10,16,b,e,s);box(32,48,10,16,b,e,s);rect(25,57,6,3,s);rect(33,57,6,3,s)}
 if(boots){const [b,e,s]=boots;box(19,63,13,10,b,e,s);box(32,63,13,10,b,e,s)}
}
