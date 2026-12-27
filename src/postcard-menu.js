import {paintCard} from './postcard.js';

export function postcardMenu(held){
 const pause=document.querySelector('#ugn-pause');
 const panel=document.createElement('details');
 panel.id='ugn-postcard';
 panel.innerHTML=`<summary>Expedition postcard</summary>
 <p>Face a view before opening the menu. Capture the scene without controls or equipment. Images stay on your device.</p>
 <div class="ugn-actions"><button data-frame>UGN postcard</button><button data-clean>Clean photo</button></div>
 <p role="status"></p><img hidden alt="Preview of your expedition photo"><a hidden download="ugn-craft.png">Save PNG</a>`;
 pause.querySelector('[data-settings]').before(panel);
 const preview=panel.querySelector('img'),save=panel.querySelector('a'),message=panel.querySelector('[role=status]');
 let pending=null,url=null,revision=0;
 function clear(){
  revision++;pending=null;
  message.textContent='';preview.hidden=save.hidden=true;
  preview.removeAttribute('src');save.removeAttribute('href');
  if(url)URL.revokeObjectURL(url);
  url=null;
 }
 function request(style){
  clear();pending=style;message.textContent='Capturing…';
 }
 panel.querySelector('[data-frame]').onclick=()=>request('frame');
 panel.querySelector('[data-clean]').onclick=()=>request('clean');
 pause.addEventListener('close',clear);
 const sync=()=>{panel.hidden=pause.querySelector('[data-title]').hidden};
 new MutationObserver(sync).observe(pause,{attributes:true,attributeFilter:['open']});
 return {
  before(){if(pending)held.hide()},
  after(source,region){
   if(!pending)return;
   const style=pending,token=revision;
   pending=null;
   const fail=()=>{message.textContent='Could not capture this view. Try a lower graphics setting.'};
   try{
    const card=paintCard(source,region,style);
    card.toBlob(blob=>{
     if(token!==revision)return;
     if(!blob){fail();return}
     url=URL.createObjectURL(blob);preview.src=save.href=url;
     preview.hidden=save.hidden=false;
     message.textContent=card.width+' × '+card.height+' · If downloads are blocked, try holding the picture.';
     save.scrollIntoView({block:'nearest'});
    },'image/png');
   }catch{fail()}
  }
 };
}
