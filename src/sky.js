import {starfallSky} from './starfall-sky.js';
import * as THREE from 'three';
import {wrap,orbit} from './sky-motion.js';

export function skyDetails(scene,camera,seed){
 const night=starfallSky(scene,camera,seed);
 const material=new THREE.MeshBasicMaterial({color:0xffffff});
 const clouds=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,54);
 clouds.frustumCulled=false;
 clouds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 const matrix=new THREE.Matrix4();
 scene.add(clouds);
 const coords=[];
 for(let i=0;i<240;i++){
  const a=i*2.399963,y=.1+(i+.5)/240*.9,r=Math.sqrt(1-y*y);
  coords.push(Math.cos(a)*r,y,Math.sin(a)*r);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
 const starMat=new THREE.PointsMaterial({color:0xe5edff,size:1.65,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false});
 const stars=new THREE.Points(geometry,starMat);scene.add(stars);
 function disc(color,sides){
  const m=new THREE.Mesh(new THREE.CircleGeometry(1,sides),new THREE.MeshBasicMaterial({color,fog:false,transparent:true,depthWrite:false}));
  m.renderOrder=-3;scene.add(m);return m;
 }
 const sun=disc(0xffefb0,8),moon=disc(0xc8ceff,8);
 const axis=new THREE.Vector3();
 let drift=0;
 return {update(dt,daylight,day,immersed=false){
  night(day,immersed);
  clouds.visible=!immersed;
  if(immersed){stars.visible=sun.visible=moon.visible=false;return;}
  const p=camera.position;
  drift=(drift+dt*.32)%192;
  let n=0;
  for(let i=0;i<18;i++){
   const x=wrap(Math.sin(i*73.1)*90+drift,p.x),z=wrap(Math.cos(i*41.3)*90,p.z);
   if(Math.abs(x-p.x)>scene.fog.far+20||Math.abs(z-p.z)>scene.fog.far+12)continue;
   for(let j=0;j<3;j++){
    matrix.makeScale(8+j*2,1.2,5+j).setPosition(x+j*4,38+i%3*3,z+Math.sin(j)*3);
    clouds.setMatrixAt(n++,matrix);
   }
  }
  clouds.count=n;clouds.instanceMatrix.needsUpdate=true;
  material.color.setRGB(.23+.77*daylight,.26+.74*daylight,.4+.6*daylight);
  const radius=camera.far*.92;
  stars.position.copy(p);stars.scale.setScalar(radius);
  starMat.opacity=Math.max(0,1-daylight*2);stars.visible=starMat.opacity>.01;
  axis.fromArray(orbit(day)).normalize();
  for(const m of [sun,moon]){
   const sign=m===sun?1:-1;
   m.material.opacity=THREE.MathUtils.smoothstep(sign*axis.y,-.02,.12);
   m.visible=m.material.opacity>0;
   m.position.copy(p).addScaledVector(axis,sign*radius*.94);
   m.scale.setScalar(radius*(sign===1?.063:.047));
   m.lookAt(p);
  }
 }};
}
