import {look,updateLook} from './look.js';

export function mountLook(settings){
 const panel=document.createElement('details');
 panel.className='ugn-look';
 panel.innerHTML=`<summary>Camera &amp; touch controls</summary>
 <div class="ugn-settings">
 <button data-invert>Invert vertical look</button>
 <button data-swap>Left-handed layout</button>
 <button data-hop>Auto-jump steps</button>
 <button data-reset>Reset controls</button>
 </div><small role="status"></small>`;
 const grid=panel.querySelector('div');
 const option=(selector,field)=>{
  const button=panel.querySelector(selector);
  button.onclick=()=>apply({...look,[field]:!look[field]});
  return ()=>button.setAttribute('aria-pressed',String(look[field]));
 };
 const sync=[option('[data-hop]','autoJump'),option('[data-invert]','invert'),option('[data-swap]','leftHanded')];
 for(const [field,label] of [['touch','Touch sensitivity'],['mouse','Mouse sensitivity']]){
  const row=document.createElement('label');
  row.innerHTML=label+' <span></span><input type="range" min="25" max="200" step="1">';
  const slider=row.querySelector('input');
  slider.setAttribute('aria-label',label);
  slider.oninput=()=>apply({...look,[field]:slider.valueAsNumber});
  sync.push(()=>{
   slider.value=look[field];
   row.querySelector('span').textContent=slider.value+'%';
   slider.setAttribute('aria-valuetext',slider.value+'%');
  });
  grid.insertBefore(row,grid.querySelector('button'));
 }
 function refresh(){
  document.body.classList.toggle('ugn-left-handed',look.leftHanded);
  for(const draw of sync)draw();
 }
 function apply(next){
  panel.querySelector('small').textContent=updateLook(next)?'':'Storage unavailable. Changes apply until reload.';
  refresh();
 }
 panel.querySelector('[data-reset]').onclick=()=>apply({});
 settings.after(panel);
 refresh();
}
