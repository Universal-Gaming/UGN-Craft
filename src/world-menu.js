import {hostedPreset,hostedPresets} from './hosted-content.js';
import {copyWorld} from './world-copy.js';
import {createWorldBackup,readWorldBackup,restoreWorldBackup,MAX_BACKUP_BYTES} from './world-vault.js';
import {roomName} from './session.js';
import {readRoomInvite} from './room-invite.js';
import {worldSeed,newWorldId,readWorldLibrary,writeWorld} from './world-library.js';

export function installWorldMenu(seed,flush,profile,{titleOnly=false}={}){
  const button=document.createElement('button');button.id='ugn-worlds-toggle';button.textContent='Worlds';button.hidden=true;document.body.append(button);
  const current=new URLSearchParams(location.search),currentMode=current.get('mode')==='survival'?'survival':'creative';
  let storage;try{storage=localStorage}catch{}
  const active=profile.worldId?readWorldLibrary(storage).find(world=>world.id===profile.worldId):null;
  if(active)writeWorld(storage,{...active,lastPlayed:Date.now()});
  let recent=[seed];try{recent=[...new Set([seed,...JSON.parse(localStorage.getItem('ugncraft-recent-seeds')||'[]')])].filter(Number.isSafeInteger).slice(0,12);if(!titleOnly)localStorage.setItem('ugncraft-recent-seeds',JSON.stringify(recent));}catch{}
  function launch({seed:value,mode,worldId=null,worldSize='infinite',preset='classic',online=false,roomInput='',playerName='Guest',exactRoom=null}){
    flush();const url=new URL(location.href);
    url.searchParams.set('seed',String(value));url.searchParams.set('mode',mode);url.searchParams.set('play',online?'online':'local');
    if(online){
      url.searchParams.delete('world_id');url.searchParams.delete('world_size');url.searchParams.delete('world_preset');
      if(preset!=='classic'&&hostedPresets.includes(preset))url.searchParams.set('world_preset',preset);
      if(!profile.discord)url.searchParams.set('server',current.get('server')||'wss://craft.universalgaming.us');
      url.searchParams.set('name',playerName.trim().slice(0,32)||'Guest');
      const room=current.get('room')||(profile.discord?roomName(current,seed):'ugn-test'),suffix='-'+seed;
      const original=room.endsWith(suffix)?room.slice(0,-suffix.length):room;
      if(exactRoom!==null)url.searchParams.set('room',exactRoom);
      else if((profile.online||profile.discord)&&value===seed&&roomInput===original){if(current.has('room'))url.searchParams.set('room',current.get('room'));else url.searchParams.delete('room');}
      else{const suffix='-'+value,base=roomInput.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,Math.max(1,48-suffix.length))||'ugn-test';url.searchParams.set('room',base+suffix);}
    }else{
      url.searchParams.delete('server');url.searchParams.delete('room');url.searchParams.delete('name');
      if(worldId){url.searchParams.set('world_id',worldId);url.searchParams.set('world_size',worldSize);url.searchParams.set('world_preset',preset);}else{url.searchParams.delete('world_id');url.searchParams.delete('world_size');url.searchParams.delete('world_preset');}
    }
    location.assign(url.href);
  }
  function open(preferred=profile.online?'online':'local',onReturn=null){
    if(document.querySelector('#world-menu'))return;
    document.exitPointerLock?.();
    const dialog=document.createElement('dialog');dialog.id='world-menu';dialog.className='ugn-menu';dialog.setAttribute('aria-labelledby','ugn-world-title');
    dialog.innerHTML='<h2 id="ugn-world-title">Worlds</h2><p data-current></p><button data-return class="ugn-primary ugn-full">Return to game</button><section data-local><h3>Your worlds</h3><div class="ugn-world-list" data-library></div><details class="ugn-world-vault"><summary>Restore a world backup</summary><p>Restores a new independent world. Existing worlds stay untouched.</p><label>UGN Craft backup file<input type="file" accept=".json,application/json" data-vault-file></label><p role="status" data-vault-preview></p><button type="button" data-vault-restore disabled class="ugn-primary ugn-full">Restore as new world</button></details></section><h3 data-form-title>Create a world</h3><form><label data-world-name>World name<input name="worldName" maxlength="48" placeholder="My expedition"></label><div class="ugn-seed-row"><label>World seed<input name="seed" required maxlength="80" autocomplete="off"></label><button type="button" data-random>Random</button></div><div class="ugn-form-row"><label>Game mode<select name="mode"><option value="survival">Survival</option><option value="creative">Creative</option></select></label><label>Connection<select name="connection"><option value="local">Single-player</option><option value="online">Hosted multiplayer</option></select></label></div><label data-preset>World generation<select name="preset"><option value="vaults">Vaultlands · dungeons and bosses</option><option value="abyss">Abyssal Reach · deep dungeons &amp; cavern threats</option><option value="crownlands">Crownlands · eight regions &amp; two new guardians</option><option value="riftlands">Riftlands · new regions &amp; guardian dungeons</option><option value="homestead">Homestead Wilds · outposts and new wildlife</option><option value="wilds">Starfall Wilds · 4 new habitats</option><option value="living">Living Frontier · regional wildlife and resources</option><option value="frontier">Aurora Frontier · original</option><option value="underdeep">Underdeep · caverns and ore seams</option><option value="classic">Classic · original terrain</option></select></label><label data-size>Playable area<select name="size"><option value="infinite">Endless exploration</option><option value="256">Compact · 256 × 256</option><option value="1024">Frontier · 1024 × 1024</option><option value="4096">Expanse · 4096 × 4096</option></select></label><div class="ugn-form-row" data-room><label>Player name<input name="playerName" maxlength="32" placeholder="Guest"></label><label>Room name<input name="room" maxlength="32" value="ugn-test"></label></div><details data-invite><summary>Join with a room code</summary><label>Room code<input name="invite" maxlength="120" autocomplete="off" placeholder="UGN1|room|seed|preset|mode"></label><button type="button" data-join-invite class="ugn-full">Join coded room</button><p data-invite-status role="status"></p></details><button type="submit" class="ugn-primary" data-launch>Start new world</button><p data-error hidden role="alert"></p></form><section data-legacy><h3>Previous seeds</h3><div class="ugn-world-list" data-recent></div></section><nav><a href="https://craft.sdk.universalgaming.us/terms.html" target="_blank" rel="noopener noreferrer">Terms</a><a href="https://craft.sdk.universalgaming.us/privacy.html" target="_blank" rel="noopener noreferrer">Privacy</a></nav>';
    document.body.append(dialog);
    dialog.querySelector('[data-current]').textContent=titleOnly?'Choose a saved world or create a new adventure.':(active?.name||(profile.online?'Hosted room':'Local world'))+' · Seed '+seed+' · '+(currentMode==='survival'?'Survival':'Creative');
    const form=dialog.querySelector('form'),fields=form.elements,room=current.get('room')||(profile.discord?roomName(current,seed):'ugn-test'),suffix='-'+seed;
    fields.seed.value=String(seed);fields.mode.value=profile.online?currentMode:'survival';fields.connection.value=preferred==='online'?'online':'local';fields.playerName.value=current.get('name')||'Guest';fields.room.value=room.endsWith(suffix)?room.slice(0,-suffix.length):room;
    if(onReturn)dialog.querySelector('[data-return]').textContent='Back';
    function sync(){
      const online=fields.connection.value==='online';
      dialog.querySelector('[data-local]').hidden=online;dialog.querySelector('[data-legacy]').hidden=online;dialog.querySelector('[data-world-name]').hidden=online;dialog.querySelector('[data-size]').hidden=online;for(const o of fields.preset.options)o.disabled=o.hidden=online&&!hostedPresets.includes(o.value);
      fields.preset.value=online?hostedPreset(current.get('world_preset')):'vaults';dialog.querySelector('[data-room]').hidden=!online;dialog.querySelector('[data-invite]').hidden=!online;
      dialog.querySelector('[data-form-title]').textContent=online?'Hosted room · match room, seed and generation':'Create a world';
      dialog.querySelector('[data-launch]').textContent=online?'Enter room':'Start new world';
    }
    fields.connection.onchange=sync;sync();
    dialog.querySelector('[data-return]').onclick=()=>dialog.close();
    const joinInvite=()=>{
      if(fields.connection.value!=='online')return;
      const decoded=readRoomInvite(fields.invite.value);
      if(!decoded){dialog.querySelector('[data-invite-status]').textContent='Invalid room code. Ask your host for their UGN Craft room code.';return}
      launch({seed:decoded.seed,mode:decoded.mode,online:true,preset:decoded.preset,exactRoom:decoded.room,playerName:fields.playerName.value});
    };
    dialog.querySelector('[data-join-invite]').onclick=joinInvite;
    fields.invite.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();joinInvite()}};
    dialog.querySelector('[data-random]').onclick=()=>{fields.seed.value=String(Math.floor(Math.random()*2147483647));};
    const list=dialog.querySelector('[data-library]');
    const result=document.createElement('p');result.setAttribute('role','status');list.after(result);
    function addWorld(w,first=false){
      const row=document.createElement('div');row.className='ugn-world-actions';
      const copy=document.createElement('button');copy.textContent='Copy';
      copy.type='button';copy.setAttribute('aria-label','Copy last save of '+w.name);
      copy.onclick=()=>{
       copy.disabled=true;
       if(profile.worldId===w.id&&!profile.online)flush();
       const clone=copyWorld(storage,w.id);
       if(!clone){result.textContent='Copy failed. Check device storage and try again.';copy.disabled=false;return}
       addWorld(clone,true);list.scrollTop=0;
       result.textContent='Copied the last local save to '+clone.name+'. Both worlds stay on this device.';
       list.firstElementChild.querySelector('button').focus({preventScroll:true});
       copy.disabled=false;
      };
      const backup=document.createElement('button');backup.type='button';backup.textContent='Backup';
      backup.setAttribute('aria-label','Download backup of '+w.name);
      backup.onclick=()=>{
       if(profile.worldId===w.id&&!profile.online)flush();
       const data=createWorldBackup(storage,w.id);
       if(!data.ok){result.textContent=data.error;return}
       try{
        const blob=new Blob([data.text],{type:'application/json'}),url=URL.createObjectURL(blob);
        const link=document.createElement('a');link.href=url;
        link.download='ugncraft-'+(w.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'world')+'-'+w.seed+'.ugnworld.json';
        document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
        result.textContent='Backup file prepared for '+w.name+'. Check your downloads and keep the file somewhere safe.';
       }catch{result.textContent='Could not prepare a backup file in this browser.'}
      };
      const card=document.createElement('button'),name=document.createElement('strong'),meta=document.createElement('small');
      card.type='button';card.className='ugn-world-card';name.textContent=w.name;meta.textContent=(w.mode==='survival'?'Survival':'Creative')+' · '+(w.preset==='vaults'?'Vaultlands':w.preset==='abyss'?'Abyssal Reach':w.preset==='crownlands'?'Crownlands':w.preset==='riftlands'?'Riftlands':w.preset==='homestead'?'Homestead Wilds':w.preset==='wilds'?'Starfall Wilds':w.preset==='living'?'Living Frontier':w.preset==='frontier'?'Aurora Frontier':w.preset==='underdeep'?'Underdeep':'Classic')+' · Seed '+w.seed+' · '+(w.size==='infinite'?'Endless':w.size+' × '+w.size);
      card.append(name,meta);card.onclick=()=>{writeWorld(storage,{...w,lastPlayed:Date.now()});launch({seed:w.seed,mode:w.mode,worldId:w.id,worldSize:w.size,preset:w.preset});};row.append(card,copy,backup);
      list.querySelector('[data-empty]')?.remove();
      if(first)list.prepend(row);else list.append(row);
    }
    for(const w of readWorldLibrary(storage))addWorld(w);
    if(!list.children.length){const p=document.createElement('p');p.dataset.empty='';p.textContent='Create a named world to keep its own saves, inventory and expedition progress.';list.append(p);}
    const file=dialog.querySelector('[data-vault-file]'),preview=dialog.querySelector('[data-vault-preview]'),restore=dialog.querySelector('[data-vault-restore]');
    let selected=null,selection=0;
    file.onchange=async()=>{
      const revision=++selection,chosen=file.files?.[0];selected=null;restore.disabled=true;preview.textContent='';
      if(!chosen)return;
      if(chosen.size>MAX_BACKUP_BYTES){preview.textContent='Backup exceeds the 8 MB file limit.';return}
      preview.textContent='Checking backup file…';
      try{
       const raw=await chosen.text();if(revision!==selection||!dialog.isConnected)return;
       const data=readWorldBackup(raw);
       if(!data.ok){preview.textContent=data.error;return}
       const w=data.world;selected=raw;
       preview.textContent=w.name+' · Seed '+w.seed+' · '+w.mode+' · '+w.preset+' · '+data.state.length+' save entries. Ready to restore.';
       restore.disabled=false;
      }catch{if(revision===selection)preview.textContent='Could not read the selected file.'}
    };
    restore.onclick=()=>{
      if(selected===null)return;
      restore.disabled=true;
      const restored=restoreWorldBackup(storage,selected);
      if(!restored.ok){preview.textContent=restored.error;restore.disabled=false;return}
      addWorld(restored.world,true);list.scrollTop=0;
      result.textContent=restored.world.name+' restored as a separate world.';
      preview.textContent='Restore complete. Select the restored world from Your worlds to play.';
      selected=null;selection++;file.value='';
    };
    for(const n of recent){const card=document.createElement('button');card.type='button';card.className='ugn-world-card';card.textContent='Legacy seed '+n;card.onclick=()=>launch({seed:n,mode:fields.mode.value});dialog.querySelector('[data-recent]').append(card);}
    form.onsubmit=e=>{
      e.preventDefault();const value=worldSeed(fields.seed.value);if(value===null)return;
      if(fields.connection.value==='online'){launch({seed:value,mode:fields.mode.value,online:true,preset:fields.preset.value,roomInput:fields.room.value,playerName:fields.playerName.value});return;}
      const world={id:newWorldId(),name:fields.worldName.value||'World '+value,seed:value,mode:fields.mode.value,size:fields.size.value,preset:fields.preset.value,lastPlayed:Date.now()};
      if(!writeWorld(storage,world)){const error=dialog.querySelector('[data-error]');error.hidden=false;error.textContent='Could not save the world list. Free browser storage and try again.';return;}
      launch({seed:value,mode:world.mode,worldId:world.id,worldSize:world.size,preset:world.preset});
    };
    dialog.onclose=()=>{dialog.remove();onReturn?.();};dialog.showModal();
  }
  button.onclick=()=>open();
  return {open};
}
