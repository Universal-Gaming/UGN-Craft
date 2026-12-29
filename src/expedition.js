import {objective} from './objective.js';
// A personal survival journal: event-based objectives stay complete even when
// the player uses the resources. No material rewards or server authority.
export const goals=[
  {id:'timber',title:'Collect 3 timber',target:3,hint:'Gather logs from trees, then approach the drops.',event:'collect',matches:n=>n==='Wood'||/ Log$/.test(n)},
  {id:'planks',title:'Craft 4 planks',target:4,hint:'Open Inventory → Crafting and convert logs into planks.',event:'craft',matches:n=>/Planks$/.test(n)},
  {id:'tool',title:'Craft a pickaxe',target:1,hint:'Craft sticks and a wooden pickaxe from planks.',event:'craft',matches:n=>/ Pickaxe$/.test(n)},
  {id:'stone',title:'Collect 8 stone',target:8,hint:'Select a pickaxe and mine stone to collect cobble.',event:'collect',matches:n=>n==='Cobble'||n==='Stone'},
  {id:'light',title:'Craft 4 torches',target:4,hint:'Mine coal and craft torches from coal and sticks.',event:'craft',matches:n=>n==='Torch'},
  {id:'shelter',title:'Place 12 building blocks',target:12,hint:'Build a shelter using your collected blocks.',event:'place',matches:n=>Boolean(n)}
];
export const frontierGoals=[
 {id:'stellar',title:'Find 2 lumicrystal shards',target:2,hint:'Explore underground with a stone or stronger pickaxe.',event:'collect',matches:n=>n==='Lumicrystal Shard'},
 {id:'stariron',title:'Mine a star-iron fragment',target:1,hint:'Search below the surface for pale violet ore veins.',event:'collect',matches:n=>n==='Star-Iron Fragment'},
 {id:'beacon',title:'Craft a Stellar Lantern',target:1,hint:'Combine the shards, star-iron and glass at your crafting station.',event:'craft',matches:n=>n==='Stellar Lantern'},
 {id:'outpost',title:'Light your outpost',target:1,hint:'Place your original UGN crystal lantern.',event:'place',matches:n=>n==='Stellar Lantern'}
];
export const farmGoals=[
 {id:'till',title:'Prepare 6 garden beds',target:6,hint:'Use a hoe on exposed dirt or grass. Water channels within four blocks accelerate new crops.',event:'till',matches:n=>n==='Farmland'},
 {id:'sow',title:'Sow 6 crops',target:6,hint:'Plant crop foods on farmland.',event:'plant',matches:n=>['Wheat','Carrot','Potato','Beetroot','Sweet Berries'].includes(n)},
 {id:'harvest',title:'Gather 12 ripe crops',target:12,hint:'Collect a ripe crop or harvest with a hoe to keep it growing.',event:'harvest',matches:n=>['Wheat','Carrot','Potato','Beetroot','Sweet Berries'].includes(n)},
 {id:'hearth',title:'Craft 3 homestead meals',target:3,hint:'Combine harvested ingredients at the crafting station.',event:'craft',matches:n=>['Bread','Mooncap Soup','Sun Crisp','Reed Cake','Rabbit Stew','Lily Jam'].includes(n)}
];
// Only actual crafting objectives may open an output-filtered recipe view.
// Use the same matcher that records progress, so a displayed craft advances it.
export function recipeGoal(id,frontier=false){
  return (frontier?[...goals,...frontierGoals,...farmGoals]:[...goals,...farmGoals]).find(g=>g.id===id&&g.event==='craft')??null;
}
export function createExpedition(saved={},goalsForWorld=goals){const goals=goalsForWorld;
  const counts=Object.fromEntries(goals.map(g=>[g.id,Math.max(0,Math.min(g.target,Number.isSafeInteger(saved?.[g.id])?saved[g.id]:0))]));
  return {
    record(event,name,count=1){if(typeof name!=='string'||!Number.isSafeInteger(count)||count<1)return false;let changed=false;for(const g of goals){if(g.event===event&&g.matches(name)&&counts[g.id]<g.target){counts[g.id]=Math.min(g.target,counts[g.id]+count);changed=true;}}return changed;},
    get next(){return goals.find(g=>counts[g.id]<g.target)||null},
    get complete(){return goals.every(g=>counts[g.id]>=g.target)},
    snapshot(){return {...counts}},
    get entries(){return goals.map(g=>({id:g.id,title:g.title,target:g.target,count:counts[g.id],done:counts[g.id]>=g.target,hint:g.hint}));}
  };
}
export function installExpedition(profile,stock){
  const key=profile.key('ugncraft-expedition-v1');let saved={};try{const raw=localStorage.getItem(key);if(raw)saved=JSON.parse(raw)||{};else{for(const [name,n] of stock){if(!Number.isSafeInteger(n)||n<1)continue;for(const g of goals)if(g.event!=='place'&&g.matches(name))saved[g.id]=Math.min(g.target,(saved[g.id]||0)+n);}}}catch{}
  const expedition=createExpedition(saved,profile.frontier?[...goals,...frontierGoals,...farmGoals]:[...goals,...farmGoals]);
  const card=document.createElement('div');card.id='ugn-journey-hud';
  document.querySelector('#hud').append(card);
  const heading=document.createElement('strong'),label=document.createElement('span'),bar=document.createElement('progress');card.append(heading,label,bar);
  bar.setAttribute('aria-label','Current expedition objective progress');
  let journal=null,pin=null,openRecipes=null;
  const pinKey=profile.key('ugncraft-objective-v1');
  try{pin=localStorage.getItem(pinKey)}catch{}
  function setPin(id){
    pin=id;
    try{if(pin)localStorage.setItem(pinKey,pin);else localStorage.removeItem(pinKey)}catch{}
  }
  function render(){
    const entries=expedition.entries,selected=objective(entries,pin),next=selected.goal;
    if(pin!==selected.pin)setPin(selected.pin);
    card.dataset.pinned=String(!!pin);
    heading.textContent=pin?'Pinned objective':next?'First Expedition':'Expedition complete';
    label.textContent=next?next.title+' · '+next.count+'/'+next.target:'All expedition objectives completed.';
    bar.hidden=!next;if(next){bar.max=next.target;bar.value=next.count;}
    if(!journal)return;
    journal.replaceChildren();
    const summary=journal.closest('details')?.querySelector('summary');
    if(summary)summary.textContent='Expedition journal · '+entries.filter(g=>g.done).length+'/'+entries.length;
    if(next){
      const hint=document.createElement('p');
      hint.setAttribute('role','status');
      hint.textContent=next.title+' · '+next.hint;
      journal.append(hint);
      if(openRecipes&&recipeGoal(next.id,profile.frontier)){
        const action=document.createElement('button');action.type='button';action.className='ugn-goal-action';
        action.textContent='Open matching recipes';action.onclick=()=>openRecipes(next.id);journal.append(action);
      }
    }
    for(const g of entries){
      const row=document.createElement(g.done?'div':'button');
      const title=document.createElement('span'),amount=document.createElement('strong');
      row.className='ugn-goal-row';row.dataset.done=String(g.done);
      title.textContent=g.title;
      amount.textContent=g.done?'Complete':g.count+'/'+g.target;
      if(!g.done){
        const active=pin===g.id;
        row.type='button';row.dataset.goal=g.id;
        row.setAttribute('aria-pressed',String(active));
        row.setAttribute('aria-label',(active?'Unpin ':'Pin ')+g.title+' '+amount.textContent);
        amount.textContent+=(active?' · Unpin':' · Pin');
        row.onclick=()=>{
          setPin(active?null:g.id);
          render();
          journal.querySelector('[data-goal="'+g.id+'"]')?.focus({preventScroll:true});
          journal.querySelector('p')?.scrollIntoView({block:'nearest'});
        };
      }
      row.append(title,amount);journal.append(row);
    }
  }
  function save(){try{localStorage.setItem(key,JSON.stringify(expedition.snapshot()))}catch{}}
  function record(event,name,count=1){if(expedition.record(event,name,count)){save();render();}}
  render();save();return {record,mount(element,recipes){journal=element;openRecipes=recipes;render();},save};
}
