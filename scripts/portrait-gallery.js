import {portraitFactory} from '../src/creature-portrait.js';
import {species} from '../src/sightings.js';
const render=portraitFactory(),names=species({frontier:true,wild:true,vault:true}),start=performance.now();
for(const name of names){const article=document.createElement('article'),img=new Image(),label=document.createElement('span');img.src=render(name);label.textContent=name;article.append(img,label);document.body.append(article)}
window.galleryResult={count:names.length,renderMs:Math.round(performance.now()-start),contexts:document.querySelectorAll('canvas').length};
