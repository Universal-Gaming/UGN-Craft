import {look,updateLook} from './look.js';
import {applyTouchLayout} from './touch-layout.js';
import {applyReadability} from './readability.js';

export function mountLook(settings){
 const panel=document.createElement('details');
 panel.className='ugn-look';
 panel.innerHTML=`<summary>Camera, visibility &amp; touch controls</summary>
 <div class="ugn-settings">
 <button data-invert>Invert vertical look</button>
 <button data-swap>Left-handed layout</button>
 <button data-hop>Auto-jump steps</button>
 <button data-sprint>Thumb sprint at outer ring</button>
 <button data-compass>Navigation compass</button>
 <button data-placement>Block placement guide</button>
 <button data-wind>Plant breeze animation</button>
 <button data-contrast>High contrast HUD</button>
 <button data-reset>Reset controls</button>
 </div><small data-fit></small><small data-hud-fit></small><small role="status"></small>`;
 const grid=panel.querySelector('div');
 const option=(selector,field)=>{
  const button=panel.querySelector(selector);
  button.onclick=()=>apply({...look,[field]:!look[field]});
  return ()=>button.setAttribute('aria-pressed',String(look[field]));
 };
 const sync=[option('[data-hop]','autoJump'),option('[data-sprint]','autoSprint'),option('[data-compass]','compass'),option('[data-placement]','placementGuide'),option('[data-wind]','plantMotion'),option('[data-contrast]','hudContrast'),option('[data-invert]','invert'),option('[data-swap]','leftHanded')];
 for(const [field,label,min,max,unit] of [['touch','Touch sensitivity',25,200,'%'],['mouse','Mouse sensitivity',25,200,'%'],['nightVisibility','Night visibility',0,100,'%'],['hudScale','HUD text size',100,140,'%'],['touchScale','Touch control size',85,140,'%'],['touchOpacity','Touch background visibility',45,100,'%'],['touchLift','Raise touch controls',0,64,'px']]){
  const row=document.createElement('label');
  row.innerHTML=label+' <span></span><input type="range" min="'+min+'" max="'+max+'" step="1">';
  const slider=row.querySelector('input');
  slider.setAttribute('aria-label',label);
  slider.oninput=()=>apply({...look,[field]:slider.valueAsNumber});
  sync.push(()=>{
   slider.value=look[field];
   row.querySelector('span').textContent=slider.value+unit;
   slider.setAttribute('aria-valuetext',slider.value+unit);
  });
  grid.insertBefore(row,grid.querySelector('button'));
 }
 function refresh(){
  const fit=applyTouchLayout(document.body,look,innerWidth,innerHeight);
  panel.querySelector('[data-fit]').textContent=fit.applied<look.touchScale?'Controls fit this screen at '+fit.applied+'%. Your preferred size is saved.':'';
  const readability=applyReadability(document.body,look,innerWidth,innerHeight);
  panel.querySelector('[data-hud-fit]').textContent=readability.applied<look.hudScale?'HUD text fits at '+readability.applied+'%. Your preferred size is saved.':'';
  for(const draw of sync)draw();
 }
 function apply(next){
  panel.querySelector('[role=status]').textContent=updateLook(next)?'':'Storage unavailable. Changes apply until reload.';
  refresh();
 }
 panel.querySelector('[data-reset]').onclick=()=>apply({});
 settings.after(panel);
 addEventListener('resize',refresh);refresh();
}
