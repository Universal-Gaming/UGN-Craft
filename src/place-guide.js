import {BoxGeometry,EdgesGeometry,Group,LineBasicMaterial,LineSegments,Mesh,MeshBasicMaterial} from 'three';
import {displayName} from './content-names.js';

export function placementGuide(scene){
 const root=new Group(),geometry=new BoxGeometry(1.026,1.026,1.026);
 const edge=new LineSegments(new EdgesGeometry(geometry),new LineBasicMaterial({color:0x88fff0,transparent:true,opacity:.92,depthWrite:false}));
 const fill=new Mesh(geometry,new MeshBasicMaterial({color:0x65ebde,transparent:true,opacity:.13,depthWrite:false}));
 root.add(edge,fill);scene.add(root);root.visible=false;
 const status=document.createElement('div');status.id='ugn-placement';status.hidden=true;document.body.append(status);
 return {update(dest,name){
  const show=Boolean(dest&&name);root.visible=show;status.hidden=!show;if(!show)return;
  root.position.set(...dest.target);fill.visible=dest.ok;edge.material.color.setHex(dest.ok?0x88fff0:0xff8b90);
  const message=dest.ok?'Place '+displayName(name):dest.reason;
  if(status.textContent!==message)status.textContent=message;
  if(status.dataset.valid!==String(dest.ok))status.dataset.valid=String(dest.ok);
 }};
}
