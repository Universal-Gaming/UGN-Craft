// Original UGN Studios title layout; the live world is its backdrop.
// The page HUD carries the release label; never maintain a separate version
// in the title bundle (including inside Discord's Activity frame).
export function previewLabel(root=document){
  const label=root.getElementById('ugn-preview-label')?.textContent?.trim();
  return /^Preview \d+(?:\.\d+)+$/i.test(label??'')?label.toUpperCase():'PREVIEW';
}
export function installHome({keys,worldMenu,pauseMenu,showInitially}){
  const dialog=document.createElement('dialog');dialog.id='ugn-home';dialog.className='ugn-menu ugn-title';dialog.setAttribute('aria-labelledby','ugn-title-name');
  dialog.innerHTML='<div class="ugn-title-header"><div class="ugn-studio-mark" aria-hidden="true">UGN</div><span>UGN STUDIOS</span></div><div class="ugn-title-main"><div class="ugn-brand"><h1 id="ugn-title-name">UGN <span>CRAFT</span></h1><p>Explore. Build. Make a world your own.</p></div><div class="ugn-title-actions"><button class="ugn-title-option ugn-title-primary" data-type="local"><span class="ugn-title-symbol" aria-hidden="true">◈</span><span><strong>Single Player</strong><small>Your worlds, your adventure</small></span><b aria-hidden="true">›</b></button><button class="ugn-title-option" data-type="online"><span class="ugn-title-symbol" aria-hidden="true">◎</span><span><strong>Multiplayer</strong><small>Explore together in a hosted room</small></span><b aria-hidden="true">›</b></button><button class="ugn-title-option" data-options><span class="ugn-title-symbol" aria-hidden="true">⚙</span><span><strong>Options</strong><small>Graphics, sound and controls</small></span><b aria-hidden="true">›</b></button><button class="ugn-title-continue" data-resume>Return to current world</button></div></div><footer><span data-preview-label></span><span>© UGN Studios</span></footer>';
  dialog.querySelector('[data-preview-label]').textContent=previewLabel();
  document.body.append(dialog);
  const resume=dialog.querySelector('[data-resume]');
  function open(fromGame=true){if(dialog.open)return;keys.clear();document.exitPointerLock?.();document.body.classList.add('ugn-title-flow');resume.hidden=!fromGame;dialog.showModal();}
  function leave(){dialog.close();document.body.classList.remove('ugn-title-flow');keys.clear();}
  for(const button of dialog.querySelectorAll('[data-type]'))button.onclick=()=>{const wasResume=!resume.hidden;dialog.close();worldMenu.open(button.dataset.type,()=>open(wasResume));};
  dialog.querySelector('[data-options]').onclick=()=>{const wasResume=!resume.hidden;dialog.close();pauseMenu.openOptions(()=>open(wasResume));};
  resume.onclick=leave;
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(!resume.hidden)leave();});
  // Opening on the first launch doesn't select or connect a multiplayer world.
  if(showInitially)open(false);
  return {open};
}
