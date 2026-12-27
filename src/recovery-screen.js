import {recovery} from './survival.js';

export function recoveryScreen(cause,point,level){
 const death=document.createElement('div');
 death.id='ugn-death';
 death.setAttribute('role','dialog');
 death.setAttribute('aria-labelledby','ugn-fall-title');
 death.innerHTML=`<section><strong>UGN CRAFT · SURVIVAL</strong><h1 id="ugn-fall-title"></h1>
 <p data-advice></p><p data-place></p><p>Inventory and level <b></b> retained.</p>
 <label><input type="checkbox" checked> Guide me back after respawn</label><button>Respawn</button></section>`;
 const [title,tip]=recovery[cause]||['You fell','You can revisit this location from the Expedition atlas.'];
 death.querySelector('h1').textContent=title;
 death.querySelector('[data-advice]').textContent=tip;
 death.querySelector('[data-place]').textContent='Last fall · X '+point.x+(Number.isFinite(point.y)?'  Y '+point.y:'')+'  Z '+point.z;
 death.querySelector('b').textContent=level;
 document.body.append(death);death.querySelector('button').focus();
 return death;
}
