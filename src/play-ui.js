import {meals} from './trail-meals.js';
import {mountLook} from './look-menu.js';
import {installCompact} from './compact.js';
import {describeCreature} from './creature-focus.js';
import {fishingHint} from './tidecast.js';
import {displayName} from './content-names.js';
export function installPause({keys,online,flush,isBusy,journey,skillMenu,openRecipes,titleOnly=false}) {
  let returnToTitle=null,onTitle=null;
  const button=document.createElement('button');button.id='ugn-pause-toggle';button.textContent='Menu';button.title='Game menu (P)';button.setAttribute('aria-label','Open game menu');document.body.append(button);
  const dialog=document.createElement('dialog');dialog.id='ugn-pause';dialog.className='ugn-menu';dialog.setAttribute('aria-labelledby','ugn-pause-title');
  dialog.innerHTML='<h2 id="ugn-pause-title">UGN Craft</h2><p data-state></p><button class="ugn-primary ugn-full" data-resume>Resume game</button><div class="ugn-actions"><button data-worlds>Worlds</button><button data-chat hidden>World chat</button></div><button class="ugn-full" data-title>Main menu</button><h3>Settings</h3><div class="ugn-settings" data-settings></div><details><summary>Controls</summary><p>WASD to move · Space to jump or fly up · Shift to sprint · E for inventory · 1–9 to select a slot · P for this menu. Hold the left mouse button to mine or right mouse button to place blocks continuously; release to stop. On touchscreens, use the joystick, push it fully forward to sprint, drag to look, and tap or hold Mine or Place. Hold Edge or left Ctrl while walking to stop at ledges and place blocks against stations without opening them. Jumping releases edge protection. In single-player worlds, stairs, doors, gates and trapdoors automatically face your view. Aim at an exposed ore and press V or tap Survey to record it in the expedition atlas. Press R or tap the placement direction button to lock a direction; cycle back to Auto to follow your view. The cyan preview shows the actual shape. In water or on ladders, hold the same button to descend.</p></details><details><summary>Vaultlands · three guardians</summary><p>Start a Vaultlands Survival world. Follow the arrow to Sunken Court, Ember Crucible and Hollow Spire in order. Each south stairway leads to two golden supply caches. Break them for iron, food, arrows and a chance at a diamond.</p><p>Fight inside the walls. Dodge the glowing arcs, sidestep the lance and retreat from a burst. Below half health, guardians attack faster. Nearby Survival allies share victory rewards. Combine all three sigils in Crafting for an Eclipse Saber. Return after three minutes of play for a rematch.</p></details><details><summary>Starfall Wilds field guide</summary><p>Choose Starfall Wilds in World generation. Friends need the same generation, seed and room. Cross a valley to find another habitat.</p><p>Feed a Crownlope Sunspike, a Gloam Hare Mooncap, a Fincrest Mist Reed, or a Cinderkit Flare Lily. Feed two adults near each other to breed them. Use Shears to gather weaving materials.</p><p>Mine colored seams with a pickaxe. Combine crystals, stone and local plants to make luminous beacons. Three plants make a meal.</p></details><details><summary>Light the trail</summary><p>Select a torch or lantern to light your path without placing it. Craft four torches with one coal and one stick. Combine a torch with a chain, or with two copper ingots and one glass, to make a lantern. Place it to leave a light for your friends.</p></details><details><summary>Underdeep exploration</summary><p>Create a named single-player world with Underdeep generation for new caverns and deeper ore seams. Existing worlds keep their terrain. Carry a torch, use the Underground depth readout, and record your return trail in the expedition atlas before descending. Explore near uncharted cavern hints to earn XP. Every third discovery earns a larger bonus; purple diamond markers in the atlas show each charted cavern and its height. The deepest bedrock is at Y −18.</p></details><details><summary>Harvesting</summary><p>Use a hoe on grass or dirt, then plant wheat, carrots, potatoes, beetroot or sweet berries. Aim at your crop to see the time left. Mine when ripe for three. In solo Survival, use Place with a hoe to collect two and leave one growing.</p></details><details><summary>Herdkeeping</summary><p>In solo Survival, hold a preferred food to lead nearby calm adult animals. Put it away to release them. Wheat attracts cows, sheep and chickens; carrots attract pigs. Feed two nearby adults to breed them. Aiming at an animal shows its current activity, breeding or product cooldown. Use an empty bucket on a cow, shears on sheep or an empty hand on a chicken to gather products.</p></details><details><summary>Reed Skiff</summary><p>In solo Survival, craft a Reed Skiff from six matching planks, two sticks and one string. Select it, aim at nearby open water and use Launch. Row with WASD or the joystick; the craft will not cross dry ground, lava or waterfalls. Switch to a fishing rod while aboard to fish. Select the skiff and use Pack, tap Pack skiff on the HUD, or press G to dock at a reachable shoreline; otherwise pack it and swim. The skiff stays in your inventory and a valid afloat checkpoint resumes on reload.</p></details><details><summary>Tree nursery</summary><p>Harvest leaves for saplings. Place one on dirt or grass, then use Place with a Water Bucket to water it. The bucket stays full. Leave two clear blocks around the tree and six above. Use Place with an axe to strip logs before crafting planks.</p></details><details><summary>Switches &amp; fluids</summary><p>Tap Place on a switch to toggle it or on a button for a two-second pulse. Stand on a pressure plate or lead a creature onto it. Connect a Signal Lamp, door, gate or trapdoor directly or through Copper Blocks.</p><p>Water and lava fall first, then spread. Lava burns. Streams can cool into temporary basalt where they meet. Remove the source to drain the flow.</p></details><details><summary>Living Frontier field guide</summary><p>Choose Living Frontier when creating a solo world. Follow the region name under your HUD to find these resources.</p><p><b>Aurora Highlands</b> · Pale oak, quartz and amethyst. Feed Bristlewings Rift Blooms.</p><p><b>Jade Basin</b> · Mangroves, mushrooms and emeralds. Feed Glintbacks Glowfern.</p><p><b>Ember Reach</b> · Look underground for relic alloy and magma. Combine relic alloy ore with gold to forge Voidsteel.</p><p><b>Glasswake</b> · Ice, echo moss and frostbells. Bring shears for sheep.</p><p>Use Place or right-click with shears to gather wool, plumes or scales. Use an empty bucket on a cow for milk or an empty hand on a chicken for eggs. Aim a fishing rod at exposed water to inspect the spot; cast from above water and reel on the bite. Nearby ambient fish swim through connected water. When diving, the HUD shows the surface above or a covered water column. See the Tidecast journal for fishing records.</p><p>Hold Jump to climb ladders. Use a compass to find spawn, a map for coordinates or a clock for time. Search Crafting by ingredient to find uses for a resource.</p></details><details data-journey hidden><summary>First Expedition</summary><div id="ugn-journal"></div></details><nav><a href="https://craft.sdk.universalgaming.us/terms.html" target="_blank" rel="noopener noreferrer">Terms</a><a href="https://craft.sdk.universalgaming.us/privacy.html" target="_blank" rel="noopener noreferrer">Privacy</a></nav>';
  dialog.querySelector('[data-state]').textContent=titleOnly?'Device settings · applied when you enter a world.':online?'Connected world · your controls pause, other players can continue.':'Local world · progress saves automatically.';
  document.body.append(dialog);
  skillMenu?.mount(dialog);const sessionInfo=installCompact(dialog);
  const settings=dialog.querySelector('[data-settings]');
  mountLook(settings);
  if(journey){
   const rations=document.createElement('details');rations.innerHTML='<summary>Field rations</summary><p>Food restores hunger and adds a travel reserve. Cooked meals supply more reserve, which drains before food while traveling. Eat when at least one food point is missing. Aim edible seeds and crops at farmland to plant instead of eating; aim elsewhere to eat.</p>';dialog.querySelector('[data-journey]').before(rations);
   const guide=document.createElement('details');
   guide.innerHTML='<summary>Trail meals</summary><p>Craft three of the same regional plant into a meal. Eat when hungry for two minutes of benefit. Another trail meal replaces it. Respawning clears it.</p>';
   for(const [name,food] of Object.entries(meals)){
    const row=document.createElement('p');row.textContent=name+' · '+food.benefit;guide.append(row);
   }
   dialog.querySelector('[data-journey]').before(guide);
  }
  for(const id of ['ugn-mode-toggle','ugn-sound-toggle','ugn-graphics-toggle']){
    const control=document.getElementById(id);if(control)settings.append(control);
  }
  const diagnostics=document.createElement('button');
  function readDiagnostics(){try{return localStorage.getItem('ugncraft-diagnostics')==='1'}catch{return false}}
  function syncDiagnostics(){const show=readDiagnostics(),status=document.querySelector('#ugn-perf-status');diagnostics.textContent='Diagnostics: '+(show?'On':'Off');if(status)status.hidden=!show;}
  diagnostics.onclick=()=>{const show=!readDiagnostics();try{localStorage.setItem('ugncraft-diagnostics',show?'1':'0')}catch{}syncDiagnostics();};settings.append(diagnostics);syncDiagnostics();
  if(journey){const book=dialog.querySelector('[data-journey]');book.hidden=false;dialog.querySelector('h3').before(book);journey.mount(dialog.querySelector('#ugn-journal'),openRecipes?id=>{close();openRecipes(id)}:null);}
  const worldButton=document.querySelector('#ugn-worlds-toggle'),chatButton=document.querySelector('#ugn-chat-toggle');
  if(worldButton)worldButton.hidden=true;
  const chat=dialog.querySelector('[data-chat]');if(chatButton){chatButton.hidden=true;chat.hidden=false;chat.textContent='World chat';}
  function open(titleReturn=null){if(dialog.open||isBusy())return;returnToTitle=titleReturn;if(skillMenu){dialog.querySelector('#ugn-perks').hidden=!!titleReturn;skillMenu.update()}dialog.querySelector('[data-resume]').textContent=titleReturn?'Back to title':'Resume game';dialog.querySelector('[data-worlds]').hidden=!!titleReturn;dialog.querySelector('[data-resume]').nextElementSibling.hidden=!!titleReturn;dialog.querySelector('[data-title]').hidden=!!titleReturn;chat.hidden=!!titleReturn||!chatButton;keys.clear();document.exitPointerLock?.();flush();sessionInfo();syncDiagnostics();dialog.showModal();}
  function close(){if(dialog.open)dialog.close();}
  button.onclick=()=>open();dialog.querySelector('[data-resume]').onclick=close;
  dialog.querySelector('[data-worlds]').onclick=()=>{close();worldButton?.click();};
  chat.onclick=()=>{close();chatButton?.click();};
  dialog.querySelector('[data-title]').onclick=()=>{returnToTitle=null;close();onTitle?.();};dialog.addEventListener('close',()=>{keys.clear();const back=returnToTitle;returnToTitle=null;back?.();});
  addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();if(dialog.open)close();else open();}});
  return {get open(){return dialog.open;},openOptions(back){open(back);},setTitle(fn){onTitle=fn;}};
}
export function installTargetHUD(){
  const root=document.createElement('div');root.id='ugn-target';root.hidden=true;
  const name=document.createElement('span'),bar=document.createElement('progress');
  bar.hidden=true;bar.max=1;bar.setAttribute('aria-label','Mining progress');root.append(name,bar);document.body.append(root);
  const hint=document.createElement('small');root.append(hint);
  const survey=document.createElement('button');survey.type='button';survey.textContent='Survey';survey.setAttribute('aria-label','Survey aimed deposit');survey.hidden=true;root.append(survey);
  let surveyEnabled=false,touchSurvey=false;
  return {enableSurvey(action,touch){surveyEnabled=true;touchSurvey=touch;survey.onclick=action},crop(crop,solo,hoe,water){
    survey.hidden=true;root.hidden=false;root.dataset.focus='crop';
    name.textContent=displayName(crop.food)+(crop.seconds?' · '+crop.seconds+'s':' · Ripe');
    hint.textContent=crop.seconds?(solo?(crop.watered?'Growing · Watered this cycle':water?'Water · Up to 20s sooner':'Growing · Water bucket to tend'):'Growing'):solo?(hoe?'Harvest · Pick 2 and replant':'Mine for 3 · Hoe to replant'):'Mine to harvest';
    bar.hidden=false;bar.value=crop.progress;bar.setAttribute('aria-label','Crop growth');
  },water(result){
    survey.hidden=true;root.hidden=false;root.dataset.focus='water';
    name.textContent=result.habitat||'Fishing';
    hint.textContent=result.reason||fishingHint(result.habitat)+' · Cast';
    bar.hidden=true;
  },creature(m,survival){
    survey.hidden=true;const info=describeCreature(m,survival);
    root.hidden=false;root.dataset.focus=info.hostile?'enemy':'wild';
    name.textContent=info.title;hint.textContent=info.hint;
    bar.hidden=false;bar.value=info.ratio;bar.setAttribute('aria-label','Creature health');
  },update(block,hits=0,required=0,deposit=null){
    survey.hidden=!(deposit&&surveyEnabled&&touchSurvey);
    if(deposit){
     root.dataset.focus=deposit.locked?'protected':'deposit';
     hint.textContent=deposit.text+(surveyEnabled&&!touchSurvey?' · V to mark':'');
     bar.setAttribute('aria-label','Mining progress');
    }else if(root.dataset.focus){delete root.dataset.focus;hint.textContent='';bar.setAttribute('aria-label','Mining progress');}
    root.hidden=!block;if(!block)return;
    const unbreakable=required===Infinity;
    name.textContent=displayName(block)+(unbreakable?' · Unbreakable':'');
    bar.hidden=unbreakable||required<=1||hits<=0;
    if(!bar.hidden)bar.value=Math.min(1,hits/required);
  }};
}
