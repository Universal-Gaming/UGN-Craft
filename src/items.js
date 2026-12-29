import {relics,blade,riftRelics,riftBlade,crownRelics} from './vaults.js';
import {wildItems} from './wilds.js';
import {frontierItems} from './frontier.js';
export const items=[
  {
    "name": "Wooden Pickaxe",
    "color": 10976328,
    "kind": "Pickaxe",
    "category": "Tools"
  },
  {
    "name": "Wooden Axe",
    "color": 10976328,
    "kind": "Axe",
    "category": "Tools"
  },
  {
    "name": "Wooden Shovel",
    "color": 10976328,
    "kind": "Shovel",
    "category": "Tools"
  },
  {
    "name": "Wooden Hoe",
    "color": 10976328,
    "kind": "Hoe",
    "category": "Tools"
  },
  {
    "name": "Wooden Sword",
    "color": 10976328,
    "kind": "Sword",
    "category": "Combat"
  },
  {
    "name": "Stone Pickaxe",
    "color": 8949401,
    "kind": "Pickaxe",
    "category": "Tools"
  },
  {
    "name": "Stone Axe",
    "color": 8949401,
    "kind": "Axe",
    "category": "Tools"
  },
  {
    "name": "Stone Shovel",
    "color": 8949401,
    "kind": "Shovel",
    "category": "Tools"
  },
  {
    "name": "Stone Hoe",
    "color": 8949401,
    "kind": "Hoe",
    "category": "Tools"
  },
  {
    "name": "Stone Sword",
    "color": 8949401,
    "kind": "Sword",
    "category": "Combat"
  },
  {
    "name": "Iron Pickaxe",
    "color": 14014424,
    "kind": "Pickaxe",
    "category": "Tools"
  },
  {
    "name": "Iron Axe",
    "color": 14014424,
    "kind": "Axe",
    "category": "Tools"
  },
  {
    "name": "Iron Shovel",
    "color": 14014424,
    "kind": "Shovel",
    "category": "Tools"
  },
  {
    "name": "Iron Hoe",
    "color": 14014424,
    "kind": "Hoe",
    "category": "Tools"
  },
  {
    "name": "Iron Sword",
    "color": 14014424,
    "kind": "Sword",
    "category": "Combat"
  },
  {
    "name": "Golden Pickaxe",
    "color": 15319883,
    "kind": "Pickaxe",
    "category": "Tools"
  },
  {
    "name": "Golden Axe",
    "color": 15319883,
    "kind": "Axe",
    "category": "Tools"
  },
  {
    "name": "Golden Shovel",
    "color": 15319883,
    "kind": "Shovel",
    "category": "Tools"
  },
  {
    "name": "Golden Hoe",
    "color": 15319883,
    "kind": "Hoe",
    "category": "Tools"
  },
  {
    "name": "Golden Sword",
    "color": 15319883,
    "kind": "Sword",
    "category": "Combat"
  },
  {
    "name": "Diamond Pickaxe",
    "color": 5625812,
    "kind": "Pickaxe",
    "category": "Tools"
  },
  {
    "name": "Diamond Axe",
    "color": 5625812,
    "kind": "Axe",
    "category": "Tools"
  },
  {
    "name": "Diamond Shovel",
    "color": 5625812,
    "kind": "Shovel",
    "category": "Tools"
  },
  {
    "name": "Diamond Hoe",
    "color": 5625812,
    "kind": "Hoe",
    "category": "Tools"
  },
  {
    "name": "Diamond Sword",
    "color": 5625812,
    "kind": "Sword",
    "category": "Combat"
  },
  {
    "name": "Netherite Pickaxe",
    "color": 4801354,
    "kind": "Pickaxe",
    "category": "Tools"
  },
  {
    "name": "Netherite Axe",
    "color": 4801354,
    "kind": "Axe",
    "category": "Tools"
  },
  {
    "name": "Netherite Shovel",
    "color": 4801354,
    "kind": "Shovel",
    "category": "Tools"
  },
  {
    "name": "Netherite Hoe",
    "color": 4801354,
    "kind": "Hoe",
    "category": "Tools"
  },
  {
    "name": "Netherite Sword",
    "color": 4801354,
    "kind": "Sword",
    "category": "Combat"
  },
  {
    "name": "Leather Helmet",
    "color": 10976328,
    "kind": "Helmet",
    "category": "Armor"
  },
  {
    "name": "Leather Chestplate",
    "color": 10976328,
    "kind": "Chestplate",
    "category": "Armor"
  },
  {
    "name": "Leather Leggings",
    "color": 10976328,
    "kind": "Leggings",
    "category": "Armor"
  },
  {
    "name": "Leather Boots",
    "color": 10976328,
    "kind": "Boots",
    "category": "Armor"
  },
  {
    "name": "Iron Helmet",
    "color": 14014424,
    "kind": "Helmet",
    "category": "Armor"
  },
  {
    "name": "Iron Chestplate",
    "color": 14014424,
    "kind": "Chestplate",
    "category": "Armor"
  },
  {
    "name": "Iron Leggings",
    "color": 14014424,
    "kind": "Leggings",
    "category": "Armor"
  },
  {
    "name": "Iron Boots",
    "color": 14014424,
    "kind": "Boots",
    "category": "Armor"
  },
  {
    "name": "Golden Helmet",
    "color": 15319883,
    "kind": "Helmet",
    "category": "Armor"
  },
  {
    "name": "Golden Chestplate",
    "color": 15319883,
    "kind": "Chestplate",
    "category": "Armor"
  },
  {
    "name": "Golden Leggings",
    "color": 15319883,
    "kind": "Leggings",
    "category": "Armor"
  },
  {
    "name": "Golden Boots",
    "color": 15319883,
    "kind": "Boots",
    "category": "Armor"
  },
  {
    "name": "Diamond Helmet",
    "color": 5625812,
    "kind": "Helmet",
    "category": "Armor"
  },
  {
    "name": "Diamond Chestplate",
    "color": 5625812,
    "kind": "Chestplate",
    "category": "Armor"
  },
  {
    "name": "Diamond Leggings",
    "color": 5625812,
    "kind": "Leggings",
    "category": "Armor"
  },
  {
    "name": "Diamond Boots",
    "color": 5625812,
    "kind": "Boots",
    "category": "Armor"
  },
  {
    "name": "Netherite Helmet",
    "color": 4801354,
    "kind": "Helmet",
    "category": "Armor"
  },
  {
    "name": "Netherite Chestplate",
    "color": 4801354,
    "kind": "Chestplate",
    "category": "Armor"
  },
  {
    "name": "Netherite Leggings",
    "color": 4801354,
    "kind": "Leggings",
    "category": "Armor"
  },
  {
    "name": "Netherite Boots",
    "color": 4801354,
    "kind": "Boots",
    "category": "Armor"
  },
  {
    "name": "Apple",
    "color": 14238520,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Bread",
    "color": 13870174,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Carrot",
    "color": 15043126,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Potato",
    "color": 12952684,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Cooked Beef",
    "color": 8867897,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Cooked Chicken",
    "color": 14000490,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Cookie",
    "color": 13012304,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Melon Slice",
    "color": 14703444,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Golden Apple",
    "color": 15319883,
    "kind": "food",
    "category": "Food"
  },
  {
    "name": "Stick",
    "color": 9659448,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Coal",
    "color": 3684413,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Iron Ingot",
    "color": 14014424,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Gold Ingot",
    "color": 15319883,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Copper Ingot",
    "color": 13073749,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Diamond",
    "color": 5625812,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Emerald",
    "color": 3781995,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Lapis Lazuli",
    "color": 3429284,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Redstone Dust",
    "color": 12003122,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Netherite Ingot",
    "color": 4801354,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "String",
    "color": 15066597,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Leather",
    "color": 10976328,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Feather",
    "color": 15066597,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Wheat",
    "color": 12824146,
    "kind": "resource",
    "category": "Resources"
  },
  {
    "name": "Bow",
    "color": 9922620,
    "kind": "bow",
    "category": "Combat"
  },
  {
    "name": "Crossbow",
    "color": 9726787,
    "kind": "bow",
    "category": "Combat"
  },
  {
    "name": "Arrow",
    "color": 12172740,
    "kind": "arrow",
    "category": "Combat"
  },
  {
    "name": "Shield",
    "color": 10188106,
    "kind": "shield",
    "category": "Combat"
  },
  {
    "name": "Trident",
    "color": 6928307,
    "kind": "trident",
    "category": "Combat"
  },
  {
    "name": "Fishing Rod",
    "color": 9922620,
    "kind": "rod",
    "category": "Tools"
  },
  {
    "name": "Shears",
    "color": 13027790,
    "kind": "shears",
    "category": "Tools"
  },
  {
    "name": "Flint and Steel",
    "color": 8750989,
    "kind": "shears",
    "category": "Tools"
  },
  {
    "name": "Compass",
    "color": 12830412,
    "kind": "compass",
    "category": "Tools"
  },
  {
    "name": "Clock",
    "color": 15319883,
    "kind": "clock",
    "category": "Tools"
  },
  {
    "name": "Bucket",
    "color": 12172996,
    "kind": "bucket",
    "category": "Tools"
  },
  {
    "name": "Water Bucket",
    "color": 3767741,
    "kind": "bucket",
    "category": "Tools"
  },
  {
    "name": "Lava Bucket",
    "color": 15829810,
    "kind": "bucket",
    "category": "Tools"
  },
  {
    "name": "Milk Bucket",
    "color": 15920866,
    "kind": "bucket",
    "category": "Tools"
  },
  {
    "name": "Glass Bottle",
    "color": 11458529,
    "kind": "bottle",
    "category": "Resources"
  },
  {
    "name": "Water Bottle",
    "color": 3767741,
    "kind": "bottle",
    "category": "Resources"
  },
  {
    "name": "Book",
    "color": 9922620,
    "kind": "book",
    "category": "Resources"
  },
  {
    "name": "Paper",
    "color": 15328728,
    "kind": "paper",
    "category": "Resources"
  },
  {
    "name": "Map",
    "color": 14206620,
    "kind": "paper",
    "category": "Tools"
  },
  {
    "name": "Ender Pearl",
    "color": 3246976,
    "kind": "pearl",
    "category": "Resources"
  },
  {
    "name": "Blaze Rod",
    "color": 15315515,
    "kind": "rod",
    "category": "Resources"
  },
  {
    "name": "Bone",
    "color": 15064520,
    "kind": "bone",
    "category": "Resources"
  },
  {
    "name": "Gunpowder",
    "color": 5461083,
    "kind": "dust",
    "category": "Resources"
  },
  {
    "name": "Glowstone Dust",
    "color": 14923085,
    "kind": "dust",
    "category": "Resources"
  },
  {
    "name": "Sugar",
    "color": 15526109,
    "kind": "dust",
    "category": "Resources"
  },
  {
    "name": "Amethyst Shard",
    "color": 10975705,
    "kind": "shard",
    "category": "Resources"
  },
  {
    "name": "Flint",
    "color": 5461083,
    "kind": "shard",
    "category": "Resources"
  },
  {
    "name": "Raw Iron",
    "color": 11636344,
    "kind": "shard",
    "category": "Resources"
  },
  {
    "name": "Raw Gold",
    "color": 14268494,
    "kind": "shard",
    "category": "Resources"
  },
  {
    "name": "Raw Copper",
    "color": 13073749,
    "kind": "shard",
    "category": "Resources"
  },
  {
    "name": "Egg",
    "color": 14997949,
    "kind": "egg",
    "category": "Food"
  },
  {
    "name": "Beetroot",
    "color": 12074317,
    "kind": "root",
    "category": "Food"
  },
  {
    "name": "Sweet Berries",
    "color": 12074317,
    "kind": "berries",
    "category": "Food"
  },
  {
    "name": "Glow Berries",
    "color": 15184712,
    "kind": "berries",
    "category": "Food"
  },
  {
    "name": "Cooked Salmon",
    "color": 14912121,
    "kind": "fish",
    "category": "Food"
  },
  {
    "name": "Cooked Cod",
    "color": 14269841,
    "kind": "fish",
    "category": "Food"
  },
  {
    "name": "Pumpkin Pie",
    "color": 14258755,
    "kind": "pie",
    "category": "Food"
  },
  {
    "name": "Mushroom Stew",
    "color": 10186822,
    "kind": "bowl",
    "category": "Food"
  },
  {
    "name": "Rabbit Stew",
    "color": 10976328,
    "kind": "bowl",
    "category": "Food"
  }
];
export function itemIcon(item){return itemCanvas(item).toDataURL()}
export function itemCanvas(item){
const c=document.createElement('canvas');c.width=c.height=16;const ctx=c.getContext('2d');const col=item.color;
const shade=f=>'#'+[16,8,0].map(s=>Math.min(255,Math.round((col>>s&255)*f)).toString(16).padStart(2,'0')).join('');
const palette={o:shade(.42),d:shade(.72),m:shade(1),h:shade(1.28),w:'#51351f',b:'#91613a',l:'#c18b55',g:'#427b35',r:'#8b392a',s:'#f1d5a0'};
function draw(rows,x=0,y=0){rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(palette[v]){ctx.fillStyle=palette[v];ctx.fillRect(x+i,y+j,1,1)}}));}
const tool=['Pickaxe','Axe','Shovel','Hoe','Sword'].includes(item.kind);
if(tool){for(let i=0;i<10;i++){draw(['wb','bl'],2+i,12-i);}const heads={Pickaxe:['..oooooo.','.ohhmmddo','ohmmddddo','odoo..odo','oo....odo','.......oo'],Axe:['..oooo.','.ohhmdo','ohhmmdo','ommmddo','.odddo.','..oo...'],Shovel:['.oooo.','ohhmdo','ohmmdo','.oddo.','..oo..'],Hoe:['.oooooo','ohhmmdo','oddddoo','.....oo'],Sword:['.....ooo','....ohdo','...ohdo.','..ohdo..','.ohdo...','ohdo....','odo.....','oo......']};draw(heads[item.kind],item.kind==='Sword'?7:6,1);if(item.kind==='Sword')draw(['oo..','ohod','.odoo','..oo.'],4,8);}
else if(item.kind==='Helmet')draw(['..oooooooo..','.ohhhhhhmdo.','ohmmmmmmmddo','ommmmmmmmddo','omdo....oddo','oddo....oddo','oooo....oooo'],2,3);
else if(item.kind==='Chestplate')draw(['ooo....ooo','ohmo..omdo','ohhmoomddo','ohmmmmmmdo','oodmmmmdoo','..ommmdo..','..ommmdo..','..oddddo..','..oooooo..'],3,3);
else if(item.kind==='Leggings')draw(['oooooooooo','ohhmmmmddo','ommmmmmmdo','omdo..oddo','omdo..oddo','omdo..oddo','oddo..oddo','oooo..oooo'],3,4);
else if(item.kind==='Boots')draw(['oooo..oooo','ohdo..ohdo','omdo..omdo','omdo..omdo','ohmdo.ohmdo','odddo.odddo','ooooo.ooooo'],2,6);
else if(item.name==='Bow')draw(['.........oo','.......oobo','.....oobbho','....obbhho.','...obhho.h.','..obho..h..','.obho..h...','obho..h....','obo..h.....','obo.h......','oohh.......'],2,2);
else if(item.name==='Crossbow')draw(['oo.......oo','oboo...oobo','.obbo.obbo.','..obbobbo..','...ohhho...','..hhhhhhh..','....obo....','...obo.....','..obo......','.obo.......','ooo........'],2,2);
else if(item.name==='Fishing Rod')draw(['.........oo','.......oobo','.....oobboh','....obbo..h','...obbo...h','..obbo....h','.obbo.....h','obbo......h','obo.......h','oo........r','..........r'],2,2);
else if(item.name==='Blaze Rod')draw(['.........oo','........oho','.......ohmo','......ohmo.','.....ohmo..','....ohmo...','...ohmo....','..ohmo.....','.ohmo......','ohmo.......','omo........','oo.........'],2,2);
else if(item.kind==='bucket'){palette.m='#aeb5be';palette.h='#e3e8ed';palette.d='#68717e';palette.o='#343c48';palette.f=shade(1);draw(['..oooooooo..','.ohhhhhhhddo','ohffffffffdo','ohffffffffdo','.ohmmmmmmdo.','.ohmmmmmmdo.','..ohmmmmdo..','..ohmmmmdo..','...oddddo...','...oooooo...'],2,3);}
else if(item.name==='Flint and Steel')draw(['..oooo.....','.ohhdo.....','ohdo.......','ohdo...ooo.','.ohdo.omddo','..ooo.omddo','......oddo.','.......oo..'],2,4);
else if(item.kind==='shears')draw(['oo......oo','oh......ho','ohh....hho','.ohh..hho.','..ohhhho..','...oddo...','..oo.oo...','.obo.obo..','obo...obo.','ooo...ooo.'],3,3);
else if(item.kind==='skiff'){
 Object.assign(palette,{t:'#64dfd4',v:'#68568b'});
 draw(['.....oo.....','....ohho....','...ohmmho...','..ohmmmdho..','..ohbmbdho..','..ohtttdho..','..ohbmbdho..','..ohmmmdho..','..ohmmmdho..','...ovvvo....','....ooo.....'],2,2);
}
else if(item.kind==='fish')draw(['....oooo....','..oohhmdoo..','ohhmmmmddooo','ohmmmmddddho','.oddddddooo.','...oooo.....','....o.......'],2,5);
else if(item.kind==='bowl')draw(['..oooooooo..','.ohmmmmmmhdo','ohmrmgrmrmdo','oddddddddddo','.obbbbbbbbo.','..obbbbbbo..','...oooooo...'],2,5);
else if(item.kind==='shield'){
 Object.assign(palette,{o:'#20182f',h:'#ffd491',m:'#b5734e',d:'#7d4937',v:'#4c3c79',t:'#86ffe5',p:'#8867cb'});
 draw(['..oooooooo..','oohhhhhhhhoo','ohvvvppvvvmo','ohvvtvvttvmo','ohvtvvvvttmo','ohvtvvvvttmo','ohvtvvvvttmo','ohvvttttvvmo','.ohvppppvmo.','.ohvvvvvmo..','..ohvppvmo..','...ohvvmo...','....ohmo....','.....oo.....'],2,1);
}
else if(item.kind==='book')draw(['..oooooooo','..obbbbbdo','.obhhhhbdo','obhhhhhbdo','obhhhhhbdo','obhhhhhbdo','obdddddbdo','oooooooooo'],3,4);
else if(["bow","arrow","shield","trident","rod","shears","compass","clock","bucket","bottle","book","paper","pearl","bone","dust","shard","egg","root","berries","fish","pie","bowl"].includes(item.kind)){const rows=({"bow":["....ooo...","...ob.ho..","..ob...ho.","..ob...ho.","..ob...ho.","...ob.ho..","....ooo..."],"arrow":["......hhh",".....hhho","....hho..","...bo....","..bo.....",".bo......","hbo......"],"shield":["oooooooooo","ohhhhhhmdo","obbbbbbddo","obbbbbdddo","obbbbbdddo",".obbbdddo.","..obdddo..","...oooo..."],"trident":["o..o..o","h..h..h","hhhhhhh","...h...","...h...","...h...","...h...","...h...","...h..."],"rod":["......ooo",".....ob.h","....ob..h","...ob...h","..ob....h",".ob.....h","ob......o"],"shears":["oo....oo","oh....ho",".oh..ho.","..ohho..","...oo...","..o..o..",".o....o."],"compass":["..oooo..",".ohhhdo.","ohhhdddo","ohhrdddo","ohrrdddo","ohhdddoo",".oddddo.","..oooo.."],"clock":["..oooo..",".ohhhdo.","ohhhdddo","ohhodddo","ohhodddo","ohhdddoo",".oddddo.","..oooo.."],"bucket":["oooooooooo","ohhhhhhmdo",".ohmmmddo.",".ohmmmddo.","..omdddo..","..oooooo.."],"bottle":["...ooo...","...hhh...","...odo...","..ohmdo..",".ohmmmdo.","ohmmmmddo","odddddddo",".ooooooo."],"book":["ooooooooo","obhhhhddo","obhhhhddo","obhhhhddo","obhhhhddo","obddddddo","ooooooooo"],"paper":["..hhhhhh..",".hhhhhhh..",".hhmhhhh..",".hhhhmhh..",".hhhhhhh..","hhhhhhh..."],"pearl":["..oooo..",".ohhhdo.","ohhmmddo","ohmmmddo","ommmdddo",".oddddo.","..oooo.."],"bone":["oo.....oo","hho...ohh",".ohhohho.","..ohhho..",".ohhohho.","hho...ohh","oo.....oo"],"dust":["..oo..oo.",".omdo.omd","..oo.ooo.","omdoomdo.",".ooooo.oo","..omdo..."],"shard":["....oo...","...ohdo..","..ohmdo..",".ohmmdo..","ohmmddo..","odddoo...","ooo......"],"egg":["...oooo...","..ohhmdo..",".ohhmmddo.","ohmmmmdddo","ommmmddddo",".oddddddo.","..oooooo.."],"root":["...ggg...","..ggggg..","..ooooo..",".ohmmmdo.","ohmmmmddo",".ommmddo.","..odddo..","...oo...."],"berries":["...ggg...","..oooo...","..ohdo...","...oo.oo.",".oo..ohdo","ohdo..oo.",".oo......"],"fish":["...oooo..","..ohhmdoo",".ohmmmmdo","ohmmmmdoo",".oddddoo.","..oooo..."],"pie":["..oooooo..",".ohhhhhdo.","ohmmmmdddo","obbbbbbbdo",".oooooooo."],"bowl":["..mmmmmm..",".mmmmmmmm.","oooooooooo",".obbbbbbo.","..obbbbo..","...oooo..."]})[item.kind];draw(rows,Math.floor((16-Math.max(...rows.map(r=>r.length)))/2),Math.floor((16-rows.length)/2));}
else if(/Ingot/.test(item.name))draw(['...ooooooo..','..ohhhhhmdo.','.ohmmmmmdodo','ohmmmmmdoddo','odddddodddo.','.ooooooooo..'],2,5);
else if(/Diamond|Emerald|Lapis/.test(item.name))draw(['...oooo...','..ohhmdo..','.ohhmmddo.','ohhmmmmddo','ohmmmmdddo','.ommmdddo.','..omdddo..','...oddo...','....oo....'],3,3);
else if(item.name==='Stick'){for(let i=0;i<11;i++)draw(['wb','bl'],2+i,12-i);}
else if(item.name==='String')draw(['..hhh.....','.h...h....','h.....h...','.h...h....','..hhh.h...','......h...','..hhhh....','.h........'],3,4);
else if(item.name==='Feather')draw(['.......hh','.....hhho','...hhhho.','..hhhho..','.hhhho...','hhhho....','..bo.....','.bo......','bo.......'],3,3);
else if(item.name==='Wheat'){draw(['..hh..hh','..hm..hm','hh.hmhm.','hm.hm...','.hmhm.hh','..hm.hhm','...hmhm.','....b...','....b...','....b...'],4,2);}
else if(/Apple/.test(item.name))draw(['.....bg....','....bgg....','..ooo.ooo..','.ohhmmmmmdo','ohmmmmmmmdo','ommmmmmmmdo','ommmmmmmddo','.ommmmdddo.','..oddddoo..','...oooo....'],2,2);
else if(item.name==='Carrot')draw(['......ggg','.....ggg.','....oomo.','...ohmdo.','..ohmdo..','.ohmdo...','ohmdo....','oddo.....','oo.......'],3,3);
else if(item.name==='Melon Slice')draw(['o.........o','oo.......oo','omoo...oomo','ohmmooommdo','.ohmdmmdmo.','..ogggggo..','...ooooo...'],2,5);
else if(item.name==='Cookie')draw(['..oooooo..','.ohhmmddo.','ohmrmmrddo','ommmrmmmdo','omrmmmrmdo','ommmrmmddo','.oddddddo.','..oooooo..'],3,4);
else if(item.name==='Bread')draw(['.....oooo','...oohhmo','..ohhmmdo','.ohhmmddo','ohhmmddo.','ommmddo..','odddoo...','oooo.....'],3,4);
else if(/Beef|Chicken/.test(item.name))draw(['...oooo...','..ohhmdo..','.ohmmmmdo.','ohmmrmmddo','ommmmmdddo','.oddddoo..','..oooos...','.....ss...'],3,4);
else if(item.name==='Potato')draw(['..ooooo...','.ohhmmdo..','ohmrmdddo.','ommmmmdrdo','omrmmddddo','.oddddddo.','..oooooo..'],3,5);
else if(item.name==='Leather')draw(['oo......oo','ohoooooohd','ohmmmmmmdo','.ommmmmdo.','.ommmmmdo.','ohmmmmmmdo','odoooooodo','oo......oo'],3,4);
else if(item.name==='Redstone Dust')draw(['...oo.....','..omdo.oo.','...oo.omdo','.oo..oooo.','omdoomdo..','.oooooo.oo','..omdo.omd','...oo...oo'],3,4);
else draw(['...oooo...','..ohhmdo..','.ohmmmddo.','ohmmmmdddo','ommmdddddo','.omdddddo.','..oooooo..'],3,5);
return c;
}

for(const name of ['Raw Beef','Raw Pork','Raw Mutton','Raw Chicken','Cooked Pork','Cooked Mutton'])items.push({name,color:name.startsWith('Raw')?0xc96969:0x985a35,kind:'food',category:'Food'});

items.push({name:'Rotten Flesh',color:0x886044,kind:'resource',category:'Resources'});

items.push(...frontierItems);

items.push({name:'River Trout',color:0xe7927c,kind:'fish',category:'Resources'},{name:'Silverfin',color:0x81bacb,kind:'fish',category:'Resources'});

items.push(...wildItems);
items.push(...relics,blade);

items.push({name:'Reed Skiff',color:0xb58b57,kind:'skiff',category:'Tools'});

items.push(...riftRelics,riftBlade);
items.push(...crownRelics);
