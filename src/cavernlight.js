import * as T from 'three';
import {skyColumns,SKY_SIZE} from './column-sky.js';

// The fragment samples the neighboring air cell at the visible face, so
// open cliff faces stay lit while rock below a cave roof is shaded.
// Point light and emissive contributions remain unaffected.
export function cavernlight(blocks){
 const field=skyColumns();
 const tex=new T.DataTexture(field.bytes,field.size,field.size,T.RedFormat,T.UnsignedByteType);
 tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;tex.unpackAlignment=1;tex.needsUpdate=true;
 const patched=new WeakSet();
 function patch(material){
  if(Array.isArray(material)){for(const m of material)patch(m);return}
  if(!material?.isMeshLambertMaterial||patched.has(material))return;patched.add(material);
  const previous=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
   previous(shader,renderer);
   shader.uniforms.ugnSkyField={value:tex};
   shader.vertexShader='varying vec3 vUgnSkyPos; varying vec3 vUgnSkyNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
     vUgnSkyPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
     vUgnSkyNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    #else
     vUgnSkyPos = vec3(0.0); vUgnSkyNormal = vec3(0.0);
    #endif`);
   shader.fragmentShader='uniform sampler2D ugnSkyField; varying vec3 vUgnSkyPos; varying vec3 vUgnSkyNormal;\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>',`
    float ugnSky = 1.0;
    if (length(vUgnSkyNormal) > 0.5) {
     vec2 ugnCell = floor(vUgnSkyPos.xz + normalize(vUgnSkyNormal).xz * 0.12 + vec2(0.5));
     vec2 ugnUV = (mod(ugnCell, ${SKY_SIZE.toFixed(1)}) + vec2(0.5)) / ${SKY_SIZE.toFixed(1)};
     float ugnRoof = texture2D(ugnSkyField, ugnUV).r * 255.0;
     if (ugnRoof > 0.5) {
      float ugnDepth = ugnRoof - 31.5 - vUgnSkyPos.y;
      ugnSky = 1.0 - 0.62 * smoothstep(1.1, 4.5, ugnDepth);
     }
    }
    ${T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= ugnSky * ugnSky;').replace('vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );','vec3 irradiance = getAmbientLightIrradiance( ambientLightColor ) * ugnSky;').replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','irradiance += getLightProbeIrradiance( lightProbe, geometryNormal ) * ugnSky;').replace('irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );','irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * ugnSky;')}`);
  };
  material.customProgramCacheKey=()=>key+'|ugn-column-sky-v1';material.needsUpdate=true;
 }
 return {patch,field,
  update(cx,cz,batch){field.update(cx,cz,batch,blocks);tex.needsUpdate=true},
  remove(cx,cz){if(field.remove(cx,cz))tex.needsUpdate=true},
  dispose(){tex.dispose()}
 };
}
