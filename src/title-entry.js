// Title and options do not instantiate a world, renderer, player, or network.
import './game-ui.css';
import './title-entry.css';
import {installHome} from './home-screen.js';
import {installWorldMenu} from './world-menu.js';
import {installPause} from './play-ui.js';
import {saveProfile} from './save-profile.js';

function setting(id,key,values,initial,label){
 let storage;try{storage=localStorage}catch{}
 let value=initial;
 try{const saved=storage?.getItem(key);if(saved!==null&&values.includes(saved))value=saved}catch{}
 const button=document.createElement('button');button.id=id;
 const paint=()=>{button.textContent=label(value)};
 paint();button.onclick=()=>{value=values[(values.indexOf(value)+1)%values.length];try{storage?.setItem(key,value)}catch{}paint()};
 document.body.append(button);
}
export function startTitle(){
 document.body.classList.add('ugn-title-backdrop');
 const params=new URLSearchParams(location.search);params.set('play','local');
 const profile=saveProfile(params,location.hostname,42);
 const keys=new Set(),noop=()=>{};
 setting('ugn-graphics-toggle','ugncraft-graphics',['0','1','2'],matchMedia('(pointer: coarse)').matches?'0':'1',v=>'Graphics: '+['Low','Balanced','High'][Number(v)]);
 setting('ugn-sound-toggle','ugncraft-muted',['0','1'],'0',v=>'Sound: '+(v==='1'?'Off':'On'));
 const worldMenu=installWorldMenu(42,noop,profile,{titleOnly:true});
 const pauseMenu=installPause({keys,online:false,flush:noop,isBusy:()=>!!document.querySelector('#ugn-home[open],#world-menu[open]'),titleOnly:true});
 installHome({keys,worldMenu,pauseMenu,showInitially:true});
}
