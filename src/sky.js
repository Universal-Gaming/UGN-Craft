import * as THREE from 'three';
export function skyDetails(scene,camera){
const clouds=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.82,depthWrite:false});const geo=new THREE.BoxGeometry(1,1,1);
for(let i=0;i<18;i++){const x=Math.sin(i*73.1)*90,z=Math.cos(i*41.3)*90;for(let j=0;j<3;j++){const m=new THREE.Mesh(geo,mat);m.position.set(x+j*4,38+(i%3)*3,z+Math.sin(j)*3);m.scale.set(8+j*2,1.2,5+j);clouds.add(m);}}scene.add(clouds);
const coords=[];for(let i=0;i<240;i++){const a=i*2.399963;const y=.1+(i+.5)/240*.9;const r=Math.sqrt(1-y*y);coords.push(Math.cos(a)*r*100,y*100,Math.sin(a)*r*100);}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));const sm=new THREE.PointsMaterial({color:0xe5edff,size:.65,transparent:true,opacity:0,depthWrite:false,fog:false});const stars=new THREE.Points(g,sm);scene.add(stars);
return {update(dt,daylight){clouds.position.x+=dt*.3;if(clouds.position.x>30)clouds.position.x=-30;mat.color.setRGB(.35+.65*daylight,.4+.6*daylight,.55+.45*daylight);stars.position.copy(camera.position);sm.opacity=Math.max(0,1-daylight*2);stars.visible=sm.opacity>.01;}};
}
