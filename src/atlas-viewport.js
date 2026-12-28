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
 function pan(dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
  const q=location(width/2-dx,height/2-dy);
  center=bounded(q.x,q.z);
 }
 return {
  get center(){return {...center}},get scale(){return getScale()},
  get canZoomIn(){return level<scales.length-1},get canZoomOut(){return level>0},
  focus,pan,project,location,
  zoom(direction){level=Math.max(0,Math.min(scales.length-1,level+Math.sign(direction||0)))},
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
