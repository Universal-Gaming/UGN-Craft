export function climateMap(seed){
const hash=(x,z,s=0)=>{const v=Math.sin(x*127.1+z*311.7+(seed+s)*19.3)*43758.5453;return v-Math.floor(v);};
function noise(x,z,scale,s=0){x/=scale;z/=scale;const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(a,b,s)*(1-u)+hash(a+1,b,s)*u)*(1-v)+(hash(a,b+1,s)*(1-u)+hash(a+1,b+1,s)*u)*v;}
return (x,z)=>{
const climate=noise(x,z,40,7),wet=noise(x,z,30,9),mountain=Math.max(0,noise(x,z,45,3)-.48)*34;
const continental=noise(x,z,180,31),ridge=1-Math.abs(noise(x,z,70,33)*2-1),river=Math.max(0,1-Math.abs(noise(x,z,65,5)-.5)*18);const inland=Math.max(0,(continental-.43)*2);const h=Math.floor(Math.max(-7,2+noise(x,z,28)*8+noise(x,z,9,2)*3+mountain+inland*ridge*15-Math.max(0,.48-continental)*48-river*7));const desert=climate>.68&&wet<.48,cold=climate<.32||h>17;const biome=cold?'taiga':desert?'desert':climate>.65&&wet>.68?'jungle':climate>.59&&wet<.55?'savanna':wet>.76?'dark forest':climate>.43&&climate<.58&&wet>.58&&wet<.68?'cherry grove':wet>.55?'forest':'plains';
return {wet,h,cold,desert,biome};
};
}
