import * as THREE from 'three';
const palettes=[[0x568a35,0x679d40,0x79aa48],[0x795038,0x906345,0x67432d],[0x777c83,0x91969b,0x666b72],[0xdac58e,0xe8d6a1,0xc9b37c],[0x77502e,0x9b7046,0x604126],[0x357b32,0x4d903d,0x28622b],[0xb88a51,0xd0a56a,0x96703f],[0x777b81,0x92969a,0x555a60],[0x397dbd,0x4d91cc,0x326da9]];
function texture(id,face='all'){
const c=document.createElement('canvas');c.width=c.height=16;const ctx=c.getContext('2d');
for(let y=0;y<16;y++)for(let x=0;x<16;x++){let type=id;if(id===0&&face==='side'&&y>3+(x%3))type=1;if(id===0&&face==='bottom')type=1;let v=(Math.imul(x+1,73856093)^Math.imul(y+3,19349663)^Math.imul(type+7,83492791))>>>0;let i=v%3;if(type===4)i=(x%5===0?2:v%2);if(type===6)i=y%4===0?2:v%2;if(type===7)i=(y%5===0||(x+(Math.floor(y/5)%2)*4)%8===0)?2:v%2;ctx.fillStyle='#'+palettes[type][i].toString(16).padStart(6,'0');ctx.fillRect(x,y,1,1);}
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;return t;
}
export function makeMaterials(blocks){return blocks.map((b,id)=>{const mat=(face)=>new THREE.MeshLambertMaterial({map:texture(id,face),transparent:id===8,opacity:id===8?.72:1,depthWrite:id!==8});if(id===0){const side=mat('side');return [side,side,mat('top'),mat('bottom'),side,side];}return mat('all');});}
