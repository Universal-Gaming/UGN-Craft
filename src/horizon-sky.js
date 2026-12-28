import * as THREE from 'three';

// One draw call for a continuous atmosphere. The horizon exactly matches
// the terrain fog; the top of the dome gives the sky depth at every quality.
export function horizonSky(scene,camera){
 const uniforms={horizon:{value:new THREE.Color()},zenith:{value:new THREE.Color()},twilight:{value:new THREE.Color()},glow:{value:0},sunAxis:{value:new THREE.Vector3()}};
 const material=new THREE.ShaderMaterial({
  uniforms,side:THREE.BackSide,depthWrite:false,depthTest:false,
  vertexShader:`
   varying vec3 vDirection;
   void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
  `,
  fragmentShader:`
   varying vec3 vDirection;
   uniform vec3 horizon,zenith,twilight,sunAxis;
   uniform float glow;
   void main(){
    vec3 ray=normalize(vDirection);
    float height=smoothstep(0.0,.94,max(0.,ray.y));
    vec3 col=mix(horizon,zenith,height);
    float halo=pow(max(0.,dot(ray,sunAxis)),8.)*glow*height*(1.-height)*2.;
    gl_FragColor=vec4(mix(col,twilight,halo),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),material);
 dome.renderOrder=-1000;dome.frustumCulled=false;scene.add(dome);
 const night=new THREE.Color(0x111e42),day=new THREE.Color(0x3989c4),dusk=new THREE.Color(0xdd9b8e);
 return (cycle,immersed=false)=>{
  dome.position.copy(camera.position);dome.scale.setScalar(camera.far*.97);
  uniforms.horizon.value.copy(scene.background);
  if(immersed)uniforms.zenith.value.copy(scene.background);else uniforms.zenith.value.copy(night).lerp(day,cycle.daylight);
  uniforms.twilight.value.copy(dusk);
  uniforms.glow.value=immersed?0:cycle.twilight*.8;
  // The warm glow follows the actual sun, not the moon direction.
  uniforms.sunAxis.value.set(Math.cos(cycle.phase*Math.PI*2),cycle.elevation,.375).normalize();
 };
}
