// Original UGN regional weather. Presentation only: derive fronts from the
// world seed, position and existing day phase rather than new save state.
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t)};
const TAU=2*Math.PI;
const rain={kind:'rain',label:'Rain shower',color:0xb4d9ec,sky:0x738a9e,threshold:.38,fall:-10,drift:1.5,size:.045};
const snow={kind:'snow',label:'Snow flurry',color:0xe5f8ff,sky:0xc1d3e6,threshold:.42,fall:-1.7,drift:.75,size:.11};
const dust={kind:'dust',label:'Dust squall',color:0xffd29a,sky:0xbb8867,threshold:.51,fall:-.15,drift:4,size:.095};
const ash={kind:'ash',label:'Ember drift',color:0xffb17a,sky:0xaf746d,threshold:.42,fall:1.7,drift:1.3,size:.075};
const crystals={kind:'crystal',label:'Prism flurry',color:0xdbceff,sky:0x8f8ac3,threshold:.39,fall:-.9,drift:.8,size:.1};
const spore={kind:'spore',label:'Spore bloom',color:0xb1f5ac,sky:0x86a8a1,threshold:.37,fall:.65,drift:.7,size:.085};
const moon={...spore,label:'Moonspore bloom',color:0xe3a6ff,sky:0x9278bf};
const mist={...rain,label:'Tideglass shower',color:0x89fff3,sky:0x6399a2,threshold:.30};
const climates={
 taiga:snow,desert:dust,savanna:dust,jungle:rain,'dark forest':rain,
 'cherry grove':rain,forest:rain,plains:rain,coast:rain,
 'Aurora Highlands':crystals,'Jade Basin':spore,'Ember Reach':ash,Glasswake:snow,
 'Sunveil Steppe':dust,'Mooncap Hollow':moon,'Tideglass Fen':mist,'Rosefire Grove':ash
};
export function weatherFront(seed,x,z,day,region){
 const s=Number.isFinite(seed)?seed:0,a=Number.isFinite(x)?x:0,b=Number.isFinite(z)?z:0;
 const phase=((Number.isFinite(day)?day:0)%1+1)%1*TAU;
 // A broad, continuously moving front plus a slower spatial variation.
 // Both harmonics repeat smoothly at the existing midnight wrap.
 const wind=phase+a/105+b/137+Math.sin(s*.913)*TAU;
 const band=.68*(.5+.5*Math.sin(wind))+.32*(.5+.5*Math.sin(2*phase-a/153+b/102+Math.cos(s*.371)*TAU));
 const theme=Object.hasOwn(climates,region)?climates[region]:rain;
 const strength=smooth((band-theme.threshold)/(.94-theme.threshold));
 return {...theme,strength,label:strength<.025?'Clear':theme.label};
}
export const stormCapacity=192;
export function weatherCount(quality,strength){
 const cap=quality===0?56:quality===1?112:stormCapacity;
 return Number.isFinite(strength)&&strength>=.025?Math.round(cap*clamp(strength)):0;
}
// Check the vertical cell column above the camera, including tall player
// roofs (up to the current checkpoint ceiling). Foliage can provide cover;
// decorative plants, fluid, and open doors do not count as roofs.
export function weatherSheltered(world,blocks,p,terrainHeight){
 if(p.y<=terrainHeight)return true;
 const x=Math.round(p.x),z=Math.round(p.z);
 for(let y=Math.floor(p.y+.5)+1;y<=512;y++){
  const block=blocks[world.get([x,y,z].join(','))];
  if(block&&!block.fluid&&!block.open&&
    !['plant','button','plate','torch','lantern'].includes(block.shape)&&
    !['Ladder','Scaffolding','Water','Lava'].includes(block.name))return true;
 }
 return false;
}
