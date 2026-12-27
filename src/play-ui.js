export function installPause({keys,online,flush,isBusy}) {
  const css=document.createElement('style');
  css.textContent=`
  #ugn-pause{box-sizing:border-box;width:min(420px,90vw);max-height:88vh;overflow:auto;padding:24px;background:#151b30;color:#f4f7ff;border:1px solid #696b99;border-radius:18px;box-shadow:0 18px 70px #0008}
  #ugn-pause::backdrop{background:#071020bb;backdrop-filter:blur(3px)}
  #ugn-pause h2{margin:0 0 10px;color:#bde9ff;font-size:24px}
  #ugn-pause p{color:#c9ccdf;line-height:1.45}
  #ugn-pause button{width:100%;padding:12px;margin:5px 0;border-radius:8px;border:1px solid #656b8b;background:#333a57;color:#fff;font:inherit;font-weight:600}
  #ugn-pause button[data-resume]{background:#6655b5;border-color:#aaa1ea}
  #ugn-pause-toggle{position:fixed;right:calc(12px + env(safe-area-inset-right));top:calc(235px + env(safe-area-inset-top));z-index:7;padding:8px;color:white;background:#252844;border:1px solid #aaa;border-radius:8px}
  #ugn-target{position:fixed;top:calc(50% + 24px);left:50%;transform:translateX(-50%);z-index:4;pointer-events:none;text-align:center;min-width:110px;max-width:70vw;padding:5px 10px;border-radius:6px;background:#11172bd9;color:#e9efff;font-size:12px;box-sizing:border-box}
  #ugn-target[hidden],#ugn-target progress[hidden]{display:none}
  #ugn-target progress{display:block;appearance:none;width:100%;height:5px;margin-top:5px;border:0;background:#313753;border-radius:4px;overflow:hidden}
  #ugn-target progress::-webkit-progress-bar{background:#313753}
  #ugn-target progress::-webkit-progress-value{background:#a4b6ff}
  #ugn-target progress::-moz-progress-bar{background:#a4b6ff}
  `;
  document.head.append(css);
  const button=document.createElement('button');button.id='ugn-pause-toggle';button.textContent='Pause';button.title='Pause menu (P)';document.body.append(button);
  const dialog=document.createElement('dialog');dialog.id='ugn-pause';dialog.setAttribute('aria-labelledby','ugn-pause-title');
  dialog.innerHTML='<h2 id="ugn-pause-title">UGN Craft</h2><p data-state></p><button data-resume>Resume game</button><button data-worlds>Manage worlds</button><details><summary>Controls</summary><p>WASD to move · Space to jump or fly up · Shift to sprint · E for inventory · 1–9 to select a slot · P for this menu. Tap or click to mine and place.</p></details>';
  dialog.querySelector('[data-state]').textContent=online?'Your controls are paused. Other players may still be active.':'Game paused. Local progress is saved automatically.';
  document.body.append(dialog);
  function open(){if(dialog.open||isBusy())return;keys.clear();document.exitPointerLock?.();flush();dialog.showModal();}
  function close(){if(dialog.open)dialog.close();}
  button.onclick=open;dialog.querySelector('[data-resume]').onclick=close;
  dialog.querySelector('[data-worlds]').onclick=()=>{close();document.querySelector('#ugn-worlds-toggle')?.click();};
  dialog.addEventListener('close',()=>keys.clear());
  addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();if(dialog.open)close();else open();}});
  return {get open(){return dialog.open;}};
}
export function installTargetHUD(){
  const root=document.createElement('div');root.id='ugn-target';root.hidden=true;
  const name=document.createElement('span'),bar=document.createElement('progress');
  bar.hidden=true;bar.max=1;bar.setAttribute('aria-label','Mining progress');root.append(name,bar);document.body.append(root);
  return {update(block,hits=0,required=0){
    root.hidden=!block;if(!block)return;
    const unbreakable=required===Infinity;
    name.textContent=block+(unbreakable?' · Unbreakable':'');
    bar.hidden=unbreakable||required<=1||hits<=0;
    if(!bar.hidden)bar.value=Math.min(1,hits/required);
  }};
}
