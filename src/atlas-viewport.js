// Canvas-space map transforms, independent of the player's position and CSS size.
import {point} from './cartography.js';

const scales=[.5,1,2,4,8];
const maxCoordinate=999999;
export function atlasViewport(width,height,limit=0){
 const min=limit?-limit:-maxCoordinate,max=limit?limit-1:maxCoordinate;
 let center={x:0,z:0},level=3;
 const bounded=(x,z)=>({x:Math.max(min,Math.min(max,x)),z:Math.max(min,Math.min(max,z))});
 const focus=q=>{if(!point(q))return false;center=bounded(q.x,q.z);return true};
 const getScale=()=>scales[level];
 const project=q=>[width/2+(q.x-center.x)*getScale(),height/2+(q.z-center.z)*getScale()];
 const location=(x,y)=>({x:center.x+(x-width/2)/getScale(),z:center.z+(y-height/2)/getScale()});
 function zoomAt(direction,x=width/2,y=height/2){
  if(![direction,x,y].every(Number.isFinite))return false;
  const anchor=location(x,y),before=level;
  level=Math.max(0,Math.min(scales.length-1,level+Math.sign(direction)));
  if(level===before)return false;
  center=bounded(anchor.x-(x-width/2)/getScale(),anchor.z-(y-height/2)/getScale());return true;
 }
 function pan(dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
  const q=location(width/2-dx,height/2-dy);
  center=bounded(q.x,q.z);
 }
 return {
  get center(){return {...center}},get scale(){return getScale()},
  get canZoomIn(){return level<scales.length-1},get canZoomOut(){return level>0},
  focus,pan,project,location,
  zoom(direction){return zoomAt(direction||0)},zoomAt,
  marker(x=width/2,y=height/2){const q=location(x,y);return bounded(Math.round(q.x),Math.round(q.z))},
  visible(q,padding=0){const [x,y]=project(q);return x>=-padding&&x<=width+padding&&y>=-padding&&y<=height+padding}
 };
}
// Distinguish a tap from an intentional drag in CSS pixels (rather than
// device pixels). Cancellation, including a second finger, never selects.
export function atlasGesture(threshold=8){
 let active=null;
 return {
  get dragging(){return active?.dragging??false},
  start(id,x,y){if(active){active=null;return false}active={id,x,y,lastX:x,lastY:y,dragging:false};return true},
  move(id,x,y){
   if(!active||active.id!==id)return null;
   if(!active.dragging&&Math.hypot(x-active.x,y-active.y)<threshold)return null;
   active.dragging=true;
   const result={dx:x-active.lastX,dy:y-active.lastY};active.lastX=x;active.lastY=y;
   return result;
  },
  end(id){if(!active||active.id!==id)return null;const result=active.dragging?'drag':'tap';active=null;return result},
  cancel(){active=null}
 };
}

// Two-finger map navigation with a deliberate pinch threshold. Once multiple
// fingers participate, lifting either finger cannot create a waypoint.
export function atlasMultiGesture(threshold=8){
 const pointers=new Map();let single=atlasGesture(threshold),multi=false,baseline=null,center=null;
 const pair=()=>{const [a,b]=pointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
 function start(id,x,y){
  if(pointers.has(id))return false;
  pointers.set(id,{x,y});
  if(pointers.size===1&&!multi)single.start(id,x,y);
  else{multi=true;single.cancel();if(pointers.size===2){const p=pair();baseline=Math.max(1,p.d);center=p}else{baseline=null;center=null}}
  return true;
 }
 function move(id,x,y){
  if(!pointers.has(id))return null;
  pointers.set(id,{x,y});
  if(!multi)return single.move(id,x,y);
  if(pointers.size!==2||!center)return null;
  const p=pair();
  const ratio=p.d/baseline,zoom=ratio>=1.42?1:ratio<=1/1.42?-1:0;
  const result={dx:p.x-center.x,dy:p.y-center.y,zoom,cx:p.x,cy:p.y};
  if(zoom)baseline=Math.max(1,p.d);center=p;return result;
 }
 function end(id){
  if(!pointers.has(id))return null;
  pointers.delete(id);
  if(!multi)return single.end(id);
  if(!pointers.size){multi=false;center=null;baseline=null;return 'drag'}
  if(pointers.size===2){center=pair();baseline=Math.max(1,center.d)}
  else{center=null;baseline=null}
  return null;
 }
 return {start,move,end,cancel(){pointers.clear();single.cancel();multi=false;baseline=null;center=null}};
}
