import {impactProfile,impactSounds} from './mining-feedback.js';
import {miningDebris} from './mining-debris.js';
export function effects(scene){
 const debris=miningDebris(scene);let audio=null;let muted=false;
 const button=document.createElement('button');button.id='ugn-sound-toggle';try{muted=localStorage.getItem('ugncraft-muted')==='1';}catch{}button.textContent=muted?'Sound: Off':'Sound: On';button.style.cssText='position:fixed;top:56px;right:12px;z-index:6;padding:8px;color:white;background:#252844;border:1px solid #aaa;border-radius:8px';document.body.append(button);button.onclick=()=>{muted=!muted;try{localStorage.setItem('ugncraft-muted',muted?'1':'0')}catch{}button.textContent=muted?'Sound: Off':'Sound: On';};
 function sound(type,block){
  if(muted)return;
  try{
   audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});
   const spec=block?impactSounds[impactProfile(block)]:null,broken=type==='break';
   const n=Math.floor(audio.sampleRate*(spec?spec.duration*(broken?1.35:1):.10)),buf=audio.createBuffer(1,n,audio.sampleRate),a=buf.getChannelData(0);
   for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,broken?1.6:2)*(spec?.volume??.15);
   const src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.type='lowpass';
   filter.frequency.value=spec?(broken?spec.breakFilter:spec.filter):type==='step'?450:type==='place'?850:1600;
   src.buffer=buf;src.connect(filter);filter.connect(audio.destination);src.onended=()=>{src.disconnect();filter.disconnect()};src.start();
  }catch{}
 }
 return {sound,impact(point,normal,block,broken=false){debris.impact(point,normal,block,broken);sound(broken?'break':'mine',block)},update:debris.update};
}
