import {starfallSky} from './starfall-sky.js';
import * as THREE from 'three';
import {orbit} from './sky-motion.js';
import {cloudField,cloudPlacements,cloudCapacity} from './cloud-field.js';
import {lightCycle} from './wildlight.js';

export function skyDetails(scene,camera,seed){
 const night=starfallSky(scene,camera,seed);
 const material=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true});
 // Sky fog is independent of terrain fog, but still fades before the low
 // camera clip plane instead of leaving sharp clipped cloud silhouettes.
 const cloudFogNear={value:28},cloudFogFar={value:60};
 material.onBeforeCompile=shader=>{
  shader.uniforms.cloudFogNear=cloudFogNear;shader.uniforms.cloudFogFar=cloudFogFar;
  shader.fragmentShader='uniform float cloudFogNear, cloudFogFar;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
   #ifdef USE_FOG
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(cloudFogNear,cloudFogFar,vFogDepth));
   #endif
  `);
 };
 material.customProgramCacheKey=()=> 'ugn-cloud-fog-v1';
 const cloudGeometry=new THREE.BoxGeometry();
 const normals=cloudGeometry.getAttribute('normal'),shades=[];
 for(let i=0;i<normals.count;i++){const y=normals.getY(i),shade=y>0?.99:y<0?.67:normals.getX(i)>0?.88:.8;shades.push(shade,shade,shade);}
 cloudGeometry.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
 const clouds=new THREE.InstancedMesh(cloudGeometry,material,cloudCapacity),field=cloudField(seed);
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
 const cloudNight=new THREE.Color(0x576888),cloudDay=new THREE.Color(0xfff9ec),cloudDusk=new THREE.Color(0xffb9a5);
 let drift=0,lastX=Infinity,lastZ=Infinity,lastFog=-1,lastDrift=-1;
 return {update(dt,daylight,day,immersed=false){
  night(day,immersed);
  clouds.visible=!immersed;
  if(immersed){stars.visible=sun.visible=moon.visible=false;lastFog=-1;return;}
  const p=camera.position;
  drift=(drift+dt*.32)%192;
  const far=Math.min(camera.far-5,scene.fog.far+25);cloudFogFar.value=far;cloudFogNear.value=Math.min(far-1,Math.max(20,far*.52));
  if(Math.abs(p.x-lastX)>2||Math.abs(p.z-lastZ)>2||far!==lastFog||Math.abs(drift-lastDrift)>.06){
   let n=0;for(const c of cloudPlacements(field,drift,p,far)){
    matrix.makeScale(c.w,c.h,c.d).setPosition(c.x,c.y,c.z);clouds.setMatrixAt(n++,matrix);
   }
   clouds.count=n;clouds.instanceMatrix.needsUpdate=true;
   lastX=p.x;lastZ=p.z;lastFog=far;lastDrift=drift;
  }
  material.color.copy(cloudNight).lerp(cloudDay,daylight).lerp(cloudDusk,lightCycle(day).twilight*.65);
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
