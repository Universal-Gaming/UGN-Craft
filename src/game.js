import {displayName} from './content-names.js';
import {advancedEnabled,constructionBlock,CONSTRUCTION_VERSION} from './construction-protocol.js';
import {isLocalBuildState,slabPieces} from './slab-state.js';
import {baseItemName,directedGeometry} from './build-direction.js';
import {mountDirectionControl} from './direction-control.js';
import {caveView} from './cave-view.js';
import {miningRepeat} from './primary-repeat.js';
import {repeatGuard,placementRepeatAllowed} from './touch-use.js';
import {ration,useRation} from './rations.js';
import {settleLegacySurface} from './player-collision.js';
import {connectedBatches,connectedGeometry,gateGeometry} from './connected-builds.js';
import {floraArt,floraPose,plantMatrix} from './flora-art.js';
import {furnitureArt} from './furniture-art.js';
import {hasWorldSelection} from './launch-intent.js';
import {miningFracture} from './fracture.js';
import {survivalAlerts} from './survival-alert.js';
import {guardRemaining,impactFeedback,defenseDisplay} from './defense-feedback.js';
import {combinedMotion} from './touch-motion.js';
import {fluidArt} from './fluid-art.js';
import {fluidKind} from './fluid-surface.js';
import {buildFluidMesh} from './fluid-mesh.js';
import {surfaceArt} from './surface-art.js';
import {lightCycle,nightAmbient} from './wildlight.js';
import {horizonSky} from './horizon-sky.js';
import {installHonors} from './honors-menu.js';
import {installTidecast} from './tidecast-view.js';
import {shoalView} from './shoal-view.js';
import {surfaceReading} from './tidewatch.js';
import {skiffEnvironment,afloatCheckpoint,savedSkiffOwned,skiffName} from './skiff.js';
import {installSkiff} from './skiff-view.js';
import {buildGuide} from './build-guide.js';
import {soloTrials} from './guardian-trials.js';
import {terrainFaces} from './cube-faces.js';
import {vitalDisplay} from './vital-display.js';
import {meals,trailMeals} from './trail-meals.js';
import {recoveryScreen} from './recovery-screen.js';
import {canopyArt} from './canopy-art.js';
import {postcardMenu} from './postcard-menu.js';
import {installGuide} from './field-guide.js';
import {installWardrobe} from './trail-wardrobe.js';
import {aimFeedback} from './aim.js';
import {rangedDelay,shoot} from './ranged.js';
import {turn,look as playerLook} from './look.js';
import {growTree,sprouts} from './orchard.js';
import {installPerks} from './perk-menu.js';
import {vaultFor} from './vaults.js';
import {installAtlas} from './atlas.js';
import {vaultHud} from './vault-hud.js';
import {atmosphere} from './atmosphere.js';
import {mechanics} from './mechanics.js';
import {creatureController} from './creatures.js';
import {fieldReading} from './fieldwork.js';
import {frontierRegion,validPreset} from './frontier.js';
import './game-ui.css';
import './satchel.css';
import {worldLimit,insideArea,clampArea,readWorldLibrary} from './world-library.js';
import {installExpedition} from './expedition.js';
import {installCommissions} from './commission-menu.js';
import {installHome} from './home-screen.js';
import {installPause,installTargetHUD} from './play-ui.js';
import {saveProfile} from './save-profile.js';
import {readCheckpoint,writeCheckpoint,safePosition} from './checkpoint.js';
import {validCamp,campAt,campSafety,restClock} from './waystation.js';
import {adaptiveResolution,frameElapsed} from './performance.js';
import {multiplayer} from './multiplayer.js';
import {terrainReconciliation} from './room-snapshot.js';
import {installRoomPanel} from './room-panel.js';
import {installRoomLocker} from './locker-view.js';
import {progression} from './progression.js';
import {meleeDamage,combatCooldown,shieldDamage} from './combat.js';
import {stations} from './stations.js';


import {crops,farmState,irrigatedPlot,readFarmRows} from './farming.js';
import {survivalVitals} from './survival.js';
import {createDrops} from './drops.js';
import {miningRule,forageDrops,oreHint} from './mining.js';
import {depositInfo} from './prospector.js';
import * as THREE from 'three';
import {installWorldMenu} from './world-menu.js';
import {effects} from './effects.js';
import {skyDetails} from './sky.js';
import {lighting} from './lighting.js';
import {persistence} from './persistence.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {heldView} from './held.js';
import {playerPhysics,swimmingAt} from './physics.js';
import {constructionDestination} from './placement.js';
import {placementGuide} from './place-guide.js';
import {useLabel} from './touch-use.js';
import {fluidAtPoint} from './fluid-surface.js';
import {immersionView,immersionLights} from './liquid-view.js';
import {inventory} from './inventory.js';
import {makeMaterials} from './textures.js';
import {installTouch} from './touch.js';
import {blocks,generate,generateChunk,exposed} from './world.js';
export function startGame(){
if(new URLSearchParams(location.search).has('frame_id')&&location.hostname.endsWith('.discordsays.com'))document.body.classList.add('ugn-discord');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x91c9f2);scene.fog=new THREE.Fog(0x91c9f2,30,85);const liquidView=immersionView(scene);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,150);camera.position.set(0,17,10);camera.rotation.x=-0.35;camera.rotation.order='YXZ';scene.add(camera);const fx=effects(scene);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(renderer.domElement);
const ambient=new THREE.HemisphereLight(0xffffff,0x6d624c,2);scene.add(ambient);const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(20,40,10);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:140});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun.target);const quality=document.createElement('button');quality.id='ugn-graphics-toggle';quality.style.cssText='position:fixed;top:100px;right:12px;z-index:6;padding:8px;color:white;background:#252844;border:1px solid #aaa;border-radius:8px';document.body.append(quality);const adaptive=adaptiveResolution();let q=matchMedia('(pointer: coarse)').matches?0:1;try{const saved=localStorage.getItem('ugncraft-graphics');if(saved!==null&&['0','1','2'].includes(saved))q=Number(saved)}catch{}function applyQuality(){renderer.setPixelRatio(Math.min(devicePixelRatio,[.85,1.5,2][q])*adaptive.scale);renderer.shadowMap.enabled=q===2;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;scene.fog.near=[18,30,45][q];scene.fog.far=[42,48,64][q];camera.far=[65,150,180][q];camera.updateProjectionMatrix();scene.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.needsUpdate=true;}});quality.textContent='Graphics: '+['Low','Balanced','High'][q];}quality.onclick=()=>{q=(q+1)%3;try{localStorage.setItem('ugncraft-graphics',String(q))}catch{}applyQuality();};applyQuality();
const params=new URLSearchParams(location.search),freshTitle=!hasWorldSelection(params),seedParam=params.get('seed');const seed=seedParam!==null&&Number.isFinite(Number(seedParam))?Number(seedParam):42;const sky=skyDetails(scene,camera,seed),horizon=horizonSky(scene,camera);const survival=params.get('mode')==='survival';const entryParams=new URLSearchParams(params);if(freshTitle)entryParams.set('play','local');const profile=saveProfile(entryParams,location.hostname,seed,import.meta.env.VITE_MULTIPLAYER_URL);let playerStorage;try{playerStorage=localStorage}catch{}const savedWorld=profile.worldId?readWorldLibrary(playerStorage).find(w=>w.id===profile.worldId):null;profile.worldName=savedWorld?.name||null;const preset=profile.hostedPreset??(profile.worldId?validPreset(savedWorld?.preset??params.get('world_preset')):'classic');profile.abyss=preset==='abyss';profile.underdeep=preset==='underdeep'||profile.abyss;profile.frontier=preset!=='classic'&&!profile.underdeep;profile.riftlands=preset==='riftlands';profile.vault=preset==='vaults'||profile.riftlands;profile.homestead=preset==='homestead';profile.wild=profile.vault||preset==='wilds'||profile.homestead||profile.riftlands;const limit=profile.worldId?worldLimit(savedWorld?.size??params.get('world_size')):null;let checkpoint=profile.online?null:readCheckpoint(playerStorage,profile.checkpointKey);if(checkpoint&&!insideArea(checkpoint.position[0],checkpoint.position[2],limit))checkpoint=null;const chunkPositions=new Map();const positionChunk=pos=>{const [x,,z]=pos.split(',').map(Number);return Math.floor(x/16)+','+Math.floor(z/16);};class IndexedWorld extends Map{set(pos,id){if(!this.has(pos)){const k=positionChunk(pos);if(!chunkPositions.has(k))chunkPositions.set(k,new Set());chunkPositions.get(k).add(pos);}return super.set(pos,id);}delete(pos){const k=positionChunk(pos),set=chunkPositions.get(k);if(set){set.delete(pos);if(!set.size)chunkPositions.delete(k);}return super.delete(pos);}clear(){chunkPositions.clear();super.clear();}}const weather=atmosphere(scene,camera,seed,profile.frontier,profile.wild,blocks,profile.riftlands);const world=new IndexedWorld();const loaded=new Set();function load(cx,cz){const k=cx+','+cz;for(const [pos,id] of generateChunk(seed,cx,cz,preset))world.set(pos,id);loaded.add(k);}const initialCX=checkpoint?Math.floor(checkpoint.position[0]/16):0,initialCZ=checkpoint?Math.floor(checkpoint.position[2]/16):0;for(let x=initialCX-2;x<=initialCX+2;x++)for(let z=initialCZ-2;z<=initialCZ+2;z++)load(x,z);if(!loaded.has('0,0'))load(0,0);const save=persistence(seed,world,blocks,profile);for(const pos of world.keys()){const [x,y,z]=pos.split(',').map(Number);if(!loaded.has(Math.floor(x/16)+','+Math.floor(z/16)))world.delete(pos);}const lamps=lighting(scene,world,blocks,camera),cave=caveView(scene,world,blocks,camera,seed);let spawn=20;for(let y=64;y>=-10;y--){const b=world.get([0,y,10].join(','));if(b!==undefined&&b!==8&&!blocks[b]?.shape){spawn=y+3;break;}}camera.position.y=Math.max(6,spawn);const skiffEnv=skiffEnvironment(world,blocks,(x,z)=>insideArea(x,z,limit)&&loaded.has(Math.floor(x/16)+','+Math.floor(z/16)));const restoreAfloat=survival&&!profile.online&&afloatCheckpoint(checkpoint,savedSkiffOwned(playerStorage,profile.key('ugncraft-survival-stock',params.get('seed')||'42')),skiffEnv);if(survival&&checkpoint&&!restoreAfloat&&!safePosition(world,blocks,checkpoint.position,true)){const [x,y,z]=checkpoint.position,settled=settleLegacySurface(world,blocks,{x,y,z});if(settled&&safePosition(world,blocks,[settled.x,settled.y,settled.z],true))checkpoint={...checkpoint,position:[settled.x,settled.y,settled.z]};}const restored=checkpoint&&(restoreAfloat||safePosition(world,blocks,checkpoint.position,survival));if(restored){camera.position.set(...checkpoint.position);camera.rotation.y=checkpoint.yaw;camera.rotation.x=checkpoint.pitch;}else if(checkpoint){for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){if(!loaded.has(x+','+z)){load(x,z);save.applyChunk(x,z);for(const pos of chunkPositions.get(x+','+z)||[])lamps.changed(pos,world.get(pos));}}}const geometry=new THREE.BoxGeometry(1,1,1);const slab=new THREE.BoxGeometry(1,.5,1).translate(0,-.25,0);const stair=mergeGeometries([slab,new THREE.BoxGeometry(1,.5,.5).translate(0,.25,-.25)]);const shapes={slab,slabUpper:slab.clone().translate(0,.5,0),stairs:stair,fence:mergeGeometries([new THREE.BoxGeometry(.25,1,.25),new THREE.BoxGeometry(1,.15,.15).translate(0,.25,0),new THREE.BoxGeometry(1,.15,.15).translate(0,-.12,0)]),gate:mergeGeometries([new THREE.BoxGeometry(.12,.8,.15).translate(-.4,0,0),new THREE.BoxGeometry(.12,.8,.15).translate(.4,0,0),new THREE.BoxGeometry(.8,.16,.15).translate(0,.2,0),new THREE.BoxGeometry(.8,.16,.15).translate(0,-.15,0)]),door:new THREE.BoxGeometry(1,1,.15).translate(0,0,-.425),trapdoor:new THREE.BoxGeometry(1,.15,1).translate(0,-.425,0),plate:new THREE.BoxGeometry(.86,.08,.86).translate(0,-.46,0),button:new THREE.BoxGeometry(.35,.2,.12).translate(0,0,-.44),carpet:new THREE.BoxGeometry(1,.06,1).translate(0,-.47,0),wall:mergeGeometries([new THREE.BoxGeometry(.5,1,.5),new THREE.BoxGeometry(1,.75,.32).translate(0,-.125,0)])};shapes.plant=mergeGeometries([new THREE.PlaneGeometry(.9,1).rotateY(Math.PI/4),new THREE.PlaneGeometry(.9,1).rotateY(-Math.PI/4)]);shapes.torch=new THREE.BoxGeometry(.12,.65,.12).translate(0,-.175,0);shapes.lantern=mergeGeometries([new THREE.BoxGeometry(.35,.45,.35).translate(0,-.275,0),new THREE.BoxGeometry(.16,.12,.16).translate(0,.01,0)]);shapes.thin=new THREE.BoxGeometry(.85,.9,.08).translate(0,0,-.42);shapes.pot=new THREE.BoxGeometry(.36,.36,.36).translate(0,-.32,0);shapes.doorOpen=shapes.door.clone().rotateY(Math.PI/2);shapes.gate.dispose();shapes.gate=gateGeometry(false);shapes.gateOpen=gateGeometry(true);shapes.trapdoorOpen=shapes.trapdoor.clone().rotateX(Math.PI/2);shapes.bed=new THREE.BoxGeometry(1,.5,1).translate(0,-.25,0);const shapeGeometry=directedGeometry(shapes);const materials=makeMaterials(blocks),connected=connectedGeometry(),furniture=furnitureArt(),packFaces=terrainFaces(geometry),fluidVisuals=fluidArt();const foliage=profile.wild?canopyArt(seed,world,save.edits,blocks,materials):null;const surface=surfaceArt(seed,world,save.edits,blocks,profile.wild),flora=floraArt(blocks,materials,shapes.plant),plantTone=new THREE.Color();
const cropVisuals=new Map();function cropVisualsSafe(x,y,z){return cropVisuals.get([x,y,z].join(','))??null;}const meshCoords=new WeakMap();const chunks=new Map(),chunkSize=16;const chunkKey=(x,z)=>Math.floor(x/chunkSize)+','+Math.floor(z/chunkSize);
function rebuild(changed,prepared){const dirty=new Set();if(Array.isArray(changed)){for(const k of changed)dirty.add(k);}else if(changed){const [x,y,z]=changed.split(',').map(Number);for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])dirty.add(chunkKey(x+dx,z+dz));}else{for(const key of world.keys()){const [x,y,z]=key.split(',').map(Number);dirty.add(chunkKey(x,z));}}
const batches=new Map();for(const k of dirty)batches.set(k,new Map());
if(prepared){for(const [k,batch] of prepared)batches.set(k,batch);}else for(const [k,batch] of batches)for(const key of chunkPositions.get(k)||[]){const type=world.get(key),p=key.split(',').map(Number);if(exposed(world,...p)){if(!batch.has(type))batch.set(type,[]);batch.get(type).push(p);}}
for(const [k,batch] of batches){for(const entry of chunks.get(k)||[]){scene.remove(entry.mesh);entry.mesh.dispose();}const entries=[],liquids=new Map();for(const [id,list,connection] of connectedBatches(batch,world,blocks,connected)){const kind=fluidKind(blocks[id]);if(kind){if(!liquids.has(kind))liquids.set(kind,[]);liquids.get(kind).push(...list);continue;}const shape=blocks[id].shape,prop=furniture(blocks[id].name);const packed=!prop&&!shape&&Array.isArray(materials[id])?packFaces(materials[id]):null;const plant=shape==='plant'?flora(id):null;const mesh=new THREE.InstancedMesh(prop?.geometry??plant?.geometry??packed?.geometry??connection??(shapeGeometry(blocks[id])||geometry),prop?.material??plant?.material??packed?.material??materials[id],list.length);foliage?.(mesh,id,list);surface(mesh,id,list);const matrices=mesh.instanceMatrix.array;let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;for(let i=0;i<list.length;i++){const [x,y,z]=list[i],o=i*16;const stage=cropVisualsSafe(x,y,z);if(plant){const pose=floraPose(seed,x,y,z,blocks[id].name,save.edits.has([x,y,z].join(',')));if(stage!==null)pose.height=[.35,.65,1][stage];plantMatrix(matrices,o,x,y,z,pose);plantTone.setRGB(pose.light,pose.light,pose.light);mesh.setColorAt(i,plantTone);}else{matrices[o]=matrices[o+5]=matrices[o+10]=matrices[o+15]=1;matrices[o+12]=x;matrices[o+13]=y;matrices[o+14]=z;}minX=Math.min(minX,x);minY=Math.min(minY,y);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);maxZ=Math.max(maxZ,z);}mesh.instanceMatrix.needsUpdate=true;const center=new THREE.Vector3((minX+maxX)/2,(minY+maxY)/2,(minZ+maxZ)/2);mesh.boundingSphere=new THREE.Sphere(center,Math.hypot((maxX-minX)/2+.75,(maxY-minY)/2+.75,(maxZ-minZ)/2+.75));mesh.castShadow=id!==8;mesh.receiveShadow=true;scene.add(mesh);meshCoords.set(mesh,list);entries.push({mesh,list});}for(const [kind,list] of liquids){const mesh=buildFluidMesh(world,blocks,list,fluidVisuals[kind]);if(mesh){scene.add(mesh);meshCoords.set(mesh,list);entries.push({mesh,list});}}if(loaded.has(k)||entries.length)chunks.set(k,entries);else chunks.delete(k);}
}
function nearbyMeshes(){const x=Math.floor(camera.position.x/chunkSize),z=Math.floor(camera.position.z/chunkSize);const result=[];for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const e of chunks.get((x+dx)+','+(z+dz))||[]){const sphere=e.mesh.boundingSphere;if(!sphere||sphere.center.distanceToSquared(camera.position)<=(sphere.radius+8)**2)result.push(e.mesh);}return result;}
const dirtyQueue=new Set(),pending=new Set(),ready=[];const velocity=new THREE.Vector3(),lastStreamPosition=camera.position.clone();let lastStreamTime=performance.now(),streamCost=0;let worker=null;try{worker=new Worker(new URL('./chunk-worker.js',import.meta.url),{type:'module'});worker.onmessage=({data})=>{pending.delete(data.x+','+data.z);if(data.error){worker.terminate();worker=null;pending.clear();}else ready.push(data);};worker.onerror=()=>{worker?.terminate();worker=null;pending.clear();};}catch{}
let meshJob=null,meshWorker=null,meshToken=0,inFlight=null;try{meshWorker=new Worker(new URL('./mesh-worker.js',import.meta.url),{type:'module'});meshWorker.onmessage=({data})=>{if(inFlight!==data.token)return;inFlight=null;if(data.error){meshWorker.terminate();meshWorker=null;meshJob=null;return;}if(meshJob?.token!==data.token)return;meshJob.batch=new Map(data.batches.map(([id,flat])=>{const list=[];for(let i=0;i<flat.length;i+=3)list.push([flat[i],flat[i+1],flat[i+2]]);return [id,list];}));meshJob.complete=true;};meshWorker.onerror=()=>{meshWorker?.terminate();meshWorker=null;inFlight=null;meshJob=null;};}catch{}
function markChunk(x,z){for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+','+(z+dz);if(loaded.has(k)||chunks.has(k)){dirtyQueue.add(k);if(meshJob?.key===k)meshJob=null;}}}
function stream(){const cx=Math.floor(camera.position.x/16),cz=Math.floor(camera.position.z/16);const missing=[];const forward=new THREE.Vector3();camera.getWorldDirection(forward);const now=performance.now(),seconds=Math.max(.01,(now-lastStreamTime)/1000);velocity.lerp(camera.position.clone().sub(lastStreamPosition).divideScalar(seconds),.45);lastStreamPosition.copy(camera.position);lastStreamTime=now;const px=Math.max(-1,Math.min(1,Math.round(velocity.x*1.2/16))),pz=Math.max(-1,Math.min(1,Math.round(velocity.z*1.2/16)));const radius=q===2?3:2;for(let x=cx-radius+Math.min(0,px);x<=cx+radius+Math.max(0,px);x++)for(let z=cz-radius+Math.min(0,pz);z<=cz+radius+Math.max(0,pz);z++){const k=x+','+z;if(!loaded.has(k)&&!pending.has(k)&&!ready.some(r=>r.x===x&&r.z===z))missing.push([x,z]);}const score=([x,z])=>Math.hypot(x-cx,z-cz)-.35*((x-cx)*forward.x+(z-cz)*forward.z)-.45*((x-cx)*px+(z-cz)*pz);missing.sort((a,b)=>score(a)-score(b));if(missing.length&&pending.size<2&&ready.length<2&&dirtyQueue.size<20){const [x,z]=missing[0];if(worker){pending.add(x+','+z);worker.postMessage({seed,x,z,preset});}else ready.push({x,z,entries:[...generateChunk(seed,x,z,preset)]});}
if(ready.length){const {x,z,entries}=ready.shift(),k=x+','+z;if(!loaded.has(k)&&Math.max(Math.abs(x-cx),Math.abs(z-cz))<=radius+1){for(const [pos,id] of entries)world.set(pos,id);loaded.add(k);save.applyChunk(x,z);markChunk(x,z);for(const pos of chunkPositions.get(k)||[])lamps.changed(pos,world.get(pos));}}
for(const k of loaded){const [x,z]=k.split(',').map(Number);if(Math.max(Math.abs(x-cx),Math.abs(z-cz))>radius+1){loaded.delete(k);dirtyQueue.delete(k);if(meshJob?.key===k)meshJob=null;for(const entry of chunks.get(k)||[]){scene.remove(entry.mesh);entry.mesh.dispose();}chunks.delete(k);markChunk(x,z);for(const pos of chunkPositions.get(k)||[]){world.delete(pos);lamps.changed(pos,null);}break;}}
}
function processDirty(rawDt){if(!dirtyQueue.size&&!meshJob)return;const begin=performance.now(),budget=rawDt>.022?2:dirtyQueue.size>10?6:3;if(!meshJob){const cx=Math.floor(camera.position.x/16),cz=Math.floor(camera.position.z/16);let best=null,dist=Infinity;for(const k of dirtyQueue){if(!loaded.has(k)&&!chunks.has(k)){dirtyQueue.delete(k);continue;}const [x,z]=k.split(',').map(Number),d=Math.hypot(x-cx,z-cz)-(chunks.has(k)?0:4);if(d<dist){dist=d;best=k;}}if(best===null)return;meshJob={key:best,iterator:(chunkPositions.get(best)||new Set()).values(),batch:new Map(),complete:false};}const job=meshJob;if(meshWorker&&!job.complete){if(job.token||inFlight!==null)return;const [cx,cz]=job.key.split(',').map(Number);const sets=[];let size=0;for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const set=chunkPositions.get((cx+dx)+','+(cz+dz));if(set){sets.push(set);size+=set.size;}}const voxels=new Int32Array(size*4);let i=0;for(const set of sets)for(const pos of set){const [x,y,z]=pos.split(',').map(Number);if(x<cx*16-1||x>cx*16+16||z<cz*16-1||z>cz*16+16)continue;voxels[i++]=x;voxels[i++]=y;voxels[i++]=z;voxels[i++]=world.get(pos);}const data=voxels.slice(0,i);job.token=++meshToken;inFlight=job.token;try{meshWorker.postMessage({token:job.token,voxels:data,cx,cz},[data.buffer]);}catch{meshWorker.terminate();meshWorker=null;inFlight=null;meshJob=null;}streamCost=performance.now()-begin;return;}if(!job.complete){let count=0;while(true){const item=job.iterator.next();if(item.done){job.complete=true;break;}const key=item.value,type=world.get(key),p=key.split(',').map(Number);if(type!==undefined&&exposed(world,...p)){if(!job.batch.has(type))job.batch.set(type,[]);job.batch.get(type).push(p);}if(++count%32===0&&performance.now()-begin>=budget)break;}}else{dirtyQueue.delete(job.key);meshJob=null;rebuild([job.key],new Map([[job.key,job.batch]]));}streamCost=performance.now()-begin;}

rebuild();let atlas=null;const pendingTerrain=new Set(),knownBlockIds=new Map(blocks.map((b,i)=>[b.name,i]));
function applyTerrain(pos,id){const [x,,z]=pos.split(',').map(Number),cx=Math.floor(x/16),cz=Math.floor(z/16);if(loaded.has(cx+','+cz)){if(id===null||id===undefined)world.delete(pos);else world.set(pos,id);lamps.changed(pos,id??null);markChunk(cx,cz);}systems.changed(pos,id==null?null:blocks[id].name);if(id!==undefined||loaded.has(cx+','+cz))atlas?.changedDeposit(pos,id==null?null:blocks[id].name);}
profile.onRoomRejected=()=>notice('Server rejected a terrain edit · resynchronizing');
profile.onSnapshot=entries=>{
 if(profile.construction!==CONSTRUCTION_VERSION&&[...entries.values()].some(n=>isLocalBuildState(blocks[knownBlockIds.get(n)])))throw Error('Room construction capability missing');
 const {next,changes}=terrainReconciliation(save.edits,entries,pendingTerrain,name=>knownBlockIds.has(name));
 const baseChunks=new Map();
 for(const [pos,name] of changes){
  let id=name===null?null:knownBlockIds.get(name);
  if(name===undefined){
   const [x,,z]=pos.split(',').map(Number),cx=Math.floor(x/16),cz=Math.floor(z/16),k=cx+','+cz;
   if(loaded.has(k)){if(!baseChunks.has(k))baseChunks.set(k,generateChunk(seed,cx,cz,preset));id=baseChunks.get(k).get(pos);}
  }
  applyTerrain(pos,id);
 }
 save.replaceSnapshot(next);pendingTerrain.clear();
 // A peer may have placed a block in the player's body while disconnected.
 // Reposition vertically only if the current collision volume is obstructed.
 if(!safePosition(world,blocks,camera.position.toArray(),false)){
  const initial=camera.position.y;
  for(let dy=.5;dy<=32;dy+=.5){const candidate=[camera.position.x,initial+dy,camera.position.z];if(safePosition(world,blocks,candidate,false)){camera.position.y=candidate[1];physics.reset();break;}}
 }
};
const network=multiplayer(scene,camera,seed,(pos,name)=>{
 if(typeof pos!=='string'||! /^-?\d+,-?\d+,-?\d+$/.test(pos))return;
 const [x,y,z]=pos.split(',').map(Number),id=name===null?null:knownBlockIds.get(name);
 if(id===undefined||profile.construction!==CONSTRUCTION_VERSION&&isLocalBuildState(blocks[id])||![x,y,z].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<1e6))return;
 pendingTerrain.delete(pos);save.record(pos,id);applyTerrain(pos,id);
},profile);
function recordEdit(pos,id){const name=id===null?null:blocks[id].name;systems.changed(pos,name);atlas?.changedDeposit(pos,name);if(profile.online){pendingTerrain.add(pos);if(!network.edit(pos,name))notice('Edit was not sent · reconnect before editing again');}else save.record(pos,id);}const keys=new Set();let locker=null;profile.inventoryLocked=()=>!!locker?.blockedGameplay;let journey=null,studies=null,honors=null,commissions=null;const inv=inventory(blocks,materials,keys,profile,(...event)=>{journey?.record(...event);honors?.record(...event);commissions?.record(...event);if(event[0]==='craft')studies?.record(event[1])});if(survival)journey=installExpedition(profile,inv.stock);const utility=stations(seed,inv,keys,profile,preset,{validFurnace:pos=>(!profile.online||network.ready)&&(!survival||!vitals.dead)&&blocks[world.get(pos)]?.name==='Furnace',validChest:pos=>blocks[world.get(pos)]?.name==='Chest',validWorkshop:pos=>(!profile.online||network.ready)&&!vitals.dead&&!profile.inventoryLocked?.()&&blocks[world.get(pos)]?.name==='Crafting Table',notice});const xpKey=profile.key('ugncraft-xp');let initialXP=0;try{initialXP=Number(localStorage.getItem(xpKey)||0)}catch{}const xp=progression(initialXP);
const skillMenu=survival?installPerks(profile,xp):null;
const bonus=type=>(skillMenu?.perks.scale(type)??1)*meal.scale(type);
function mining(block,item){
 const rule=miningRule(block,item);
 return skillMenu?.perks.mining(rule,item,block)??rule;
}
const drops=createDrops(scene,camera,blocks,name=>{if(!inv.collect(name))return false;if(new URLSearchParams(location.search).get('mode')==='survival'){xp.gain(1);try{localStorage.setItem(xpKey,String(xp.xp))}catch{}}return true;},materials,furniture);const physics=playerPhysics(world,camera,keys,inv,blocks);const held=heldView(camera,materials,inv,furniture,blocks);renderer.info.autoReset=false;function uiBusy(){return !!locker?.blockedGameplay||inv.opened||!!document.querySelector('#ugn-atlas[open],#ugn-station[open],#ugn-room-locker[open],#world-menu[open],#ugn-chat[open], #ugn-pause[open],#ugn-home[open],#ugn-death');}addEventListener('keydown',e=>{if(!uiBusy()&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))keys.add(e.code);});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear()});
renderer.domElement.addEventListener('click',()=>{if(!matchMedia('(pointer: coarse)').matches&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(!uiBusy()&&document.pointerLockElement===renderer.domElement){turn(camera.rotation,e.movementX,e.movementY,'mouse');}});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());const ray=new THREE.Raycaster();ray.far=8;const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.005,1.005,1.005)),new THREE.LineBasicMaterial({color:0x222222}));outline.visible=false;scene.add(outline);const fracture=miningFracture(scene),placeGuide=placementGuide(scene);const directionControl=mountDirectionControl({blocks,inv,camera,profile,blocked:()=>uiBusy()});
const bedKey=profile.key('ugncraft-bed');let bedSpawn=null;try{bedSpawn=JSON.parse(localStorage.getItem(bedKey)||'null')}catch{}const vitalKey=profile.key('ugncraft-vitals');let savedVitals={};try{savedVitals=JSON.parse(localStorage.getItem(vitalKey)||'{}')||{}}catch{}const meal=trailMeals(savedVitals.meal);const impacts=impactFeedback();const vitals=survivalVitals(savedVitals,(amount,source,guarded)=>impacts.record(amount,source,guarded,performance.now()));let restoredDeath=vitals.dead;const attacks=combatCooldown();let shieldUntil=0;const trial=profile.vault&&!profile.riftlands&&survival&&!profile.online?soloTrials(profile):null;const creatures=creatureController({profile,scene,world,blocks,camera,seed,preset,survival,network,inv,drops,limit,freshTitle,notice,onVictory(m){
 xp.gain(m.xp);try{localStorage.setItem(xpKey,String(xp.xp))}catch{}
 notice(m.boss+' defeated · +'+m.xp+' XP · '+m.items[0]+(trial?.victory(m.boss)||''));
},
 damage:n=>{const guarded=guardRemaining(performance.now(),shieldUntil,inv.selectedItem?.name==='Shield')>0;armoredDamage(bonus('ward')*shieldDamage(n,guarded),'combat',guarded)}});
const route=profile.vault?vaultHud(camera,creatures,survival,world,blocks,trial?.book,profile.riftlands):null;
const systems=mechanics({world,blocks,loaded,save,lamps,markChunk,inside:(x,z)=>insideArea(x,z,limit),network,camera,creatures,profile});
let burn=0;
function saveVitals(){if(survival)try{localStorage.setItem(vitalKey,JSON.stringify({...vitals.snapshot(),meal:meal.snapshot()}))}catch{}}if(survival){setInterval(saveVitals,2000);addEventListener('pagehide',saveVitals);}const farmKey=profile.key('ugncraft-farm');let farmData=[];try{farmData=JSON.parse(localStorage.getItem(farmKey)||'[]')}catch{}const farm=farmState(farmData);let farmHosted=false;
profile.onFarmError=reason=>notice(reason||'Synchronized garden unavailable');
profile.onFarmState=m=>{
 const rows=readFarmRows(m.rows);if(!rows||rows.length>384||!Number.isFinite(m.now))return false;
 farmHosted=true;const offset=Date.now()-m.now,dirty=new Set([...farm.snapshot().map(([p])=>p),...rows.map(([p])=>p)]);
 farm.replace(rows.map(([p,row])=>[p,{...row,ready:row.ready+offset}]));
 for(const pos of dirty){cropVisuals.delete(pos);const [x,,z]=pos.split(',').map(Number);if(loaded.has(chunkKey(x,z)))markChunk(Math.floor(x/16),Math.floor(z/16))}
 return true;
};
let cropCheck=0;function saveFarm(){if(profile.online&&(farmHosted||network.farmSupported))return;try{localStorage.setItem(farmKey,JSON.stringify(farm.snapshot()))}catch{}}let air=20,drownClock=0;const vitalHUD=document.createElement('div');vitalHUD.id='ugn-vital-status';const paintVitals=vitalDisplay(vitalHUD);if(survival)document.querySelector('#hud').append(vitalHUD);const paintAlerts=survival?survivalAlerts(vitalHUD):null;const paintDefense=survival?defenseDisplay(vitalHUD):null;let miningKey='',miningHits=0;const targetHUD=installTargetHUD();const message=document.createElement('div');message.setAttribute('role','status');message.style.color='#9af4ed';document.querySelector('#hud').append(message);
let messageTimer;
const skiff=installSkiff({enabled:survival&&!profile.online&&!freshTitle,scene,camera,inv,env:skiffEnv,physics,notice,busy:()=>uiBusy()||vitals.dead,onPack:()=>{const previous=readCheckpoint(playerStorage,profile.checkpointKey);if(previous?.skiff)writeCheckpoint(playerStorage,profile.checkpointKey,{...previous,skiff:undefined});savePlayer()},checkpoint:restoreAfloat?checkpoint:null});
const fishing=installTidecast({profile,scene,camera,world,blocks,inv,notice,fx,survival,onCatch:(n,fish)=>{xp.gain(n);try{localStorage.setItem(xpKey,String(xp.xp))}catch{}commissions?.record('catch',fish,1)}});
const shoals=shoalView(scene,world,blocks,camera);
const diveHUD=document.createElement('div');diveHUD.id='ugn-dive-status';diveHUD.hidden=true;document.querySelector('#hud').append(diveHUD);
const waterRead=(x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
function updateDive(dt,paused,medium){
 if(!freshTitle)shoals.update(dt,q,paused);
 diveHUD.hidden=medium!=='water'||paused;
 if(diveHUD.hidden)return;
 const reading=surfaceReading(waterRead,camera.position);
 const route=reading?.kind==='surface'?'Surface '+reading.blocks+' block'+(reading.blocks===1?'':'s')+' above':reading?.kind==='covered'?'Overhead covered · find open water':'Surface more than 16 blocks above';
 const text=route+(shoals.count?' · Fish nearby: '+shoals.count:'');
 if(diveHUD.textContent!==text)diveHUD.textContent=text;
}
profile.onTree=m=>notice(m.error||m.wood+' tree grown');
function wearTool(expected=null){
 const result=inv.damageTool(expected);
 if(result?.broken)notice(result.name+' broke');
 else if(result?.warning)notice(result.name+' · '+result.percent+'% condition · Inventory → Gear to repair');
}
function armoredDamage(amount,source,guarded=false){
 if(vitals.dead||!Number.isFinite(amount)||amount<=0)return;
 vitals.damage(amount*(1-inv.protection()),source,guarded);
 const result=inv.damageArmor(amount);
 if(result?.warnings?.length)notice('Armor integrity low · '+result.warnings.map(w=>displayName(w.name)+' '+w.percent+'%').join(' · ')+' · Gear to repair');
 else if(result?.error)notice(result.error);
}
function notice(text){message.textContent=text;clearTimeout(messageTimer);messageTimer=setTimeout(()=>message.textContent='',3500);}
// Keep construction terrain authoritative. Reserve placement stock before
// sending; refund only a definite rejection, never an ambiguous replay.
function sendConstruction(op,pos,expected,name,accepted,refund=null,extra={}){
 const release=()=>{if(refund&&!inv.collect(refund))notice('Construction refund could not be credited · check backpack')};
 const sent=network.build({op,pos,expected:expected??null,name,...extra},receipt=>{
  if(receipt.status==='accepted'){accepted(receipt);return}
  if(receipt.status==='rejected'){release();notice(receipt.reason||'Construction rejected');return}
  notice('Construction outcome unavailable · refreshed terrain; no automatic retry');
 });
 if(!sent){release();notice('Construction not sent · reconnect and retry')}
 return sent;
}
function mineConstruction(p,mined,hit,rule,tool,op='mine'){
 const pos=p.join(','),expected=systems.read(pos),block=blocks[mined],point=hit.point.toArray(),normal=hit.face.normal.toArray();
 return sendConstruction(op,pos,expected,null,receipt=>{
  if(survival){
   if(tool)wearTool(tool);
   const harvest=op==='mine-basic'?(network.farmSupported?receipt.harvest:farm.harvest(pos,Date.now(),block.name)):null;
   if(harvest){if(harvest.count===3)journey?.record('harvest',harvest.food,3);cropVisuals.delete(pos);for(let i=0;i<harvest.count;i++)drops.spawn(p,harvest.food,block.color);saveFarm()}
   else if(rule.drop&&mined!==8)for(let i=0;i<(rule.count??1);i++)drops.spawn(p,baseItemName(rule.drop.replace(/ \((Open|Active|Lit)\)$/,'').replace(/^Switch On$/,'Switch')),block.color);
   if(op==='mine-basic')for(const food of forageDrops(block))drops.spawn(p,food,food==='Apple'?0xc83c36:0xd5b64b);
  }else if(mined!==8)for(let i=0;i<slabPieces(block);i++)drops.spawn(p,baseItemName(block.name),block.color);
  fx.impact(point,normal,block,true);
 });
}

function edit(button,miningOnly=false,placementOnly=false){if(uiBusy()||(survival&&vitals.dead))return;if(profile.online){const action=network.tryAction();if(action!=='ok'){if(action==='unavailable')notice('Waiting for the hosted room · world actions paused');return}}held.swing(button===0?'strike':'use');if(survival&&button===2&&inv.selectedItem?.name==='Shield'){shieldUntil=performance.now()+2000;return;}if(survival&&button===2&&inv.selectedItem?.category==='Armor'){inv.equipArmor();return;}camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hit=ray.intersectObjects(nearbyMeshes())[0];const tool=inv.selectedItem?.name;
if(placementOnly){
 const point=hit&&hit.distance<=8?meshCoords.get(hit.object)?.[hit.instanceId]:null;
 const block=point?systems.read(point.join(',')):null;
 if(!placementRepeatAllowed(inv,survival,{block,building:keys.has('ControlLeft'),creature:creatures.focus(ray,Math.min(5,hit?.distance??5))}))return;
}
if(button===2&&tool===skiffName){
 const point=hit&&hit.distance<=8?meshCoords.get(hit.object)?.[hit.instanceId]:null;
 skiff.use(point&&insideArea(point[0],point[2],limit)?point:null);return;
}
if(button===2&&tool==='Fishing Rod'){
 const point=hit&&hit.distance<=8?meshCoords.get(hit.object)?.[hit.instanceId]:null;
 fishing.use(point&&insideArea(point[0],point[2],limit)?point:null);return;
}
if(button===2){
 const reading=fieldReading(tool,camera.position,day);if(reading){notice(reading);return;}
 if(survival&&creatures.interact(ray,Math.min(5,hit?.distance??5),'use',tool??(inv.selected===null?null:blocks[inv.selected].name)))return;
 const foodTarget=hit&&hit.distance<=8?meshCoords.get(hit.object)?.[hit.instanceId]:null;
 const planting=foodTarget&&insideArea(foodTarget[0],foodTarget[2],limit)&&Object.hasOwn(crops,tool)&&blocks[world.get(foodTarget.join(','))]?.name==='Farmland';
 if(survival&&ration(tool)&&!planting){
  const result=useRation(vitals,tool,name=>inv.consumeRation(name),meal);
  if(!result.ok){notice(result.reason==='full'?'Already full · Save your ration':'Ration unavailable');return;}
  saveVitals();
  const amount=n=>Math.round(n*10)/10;
  notice('+'+amount(result.food)+' food'+(result.reserve>.05?' · +'+amount(result.reserve)+' reserve':'')+(result.bonus?' · '+meals[tool].benefit+' · 2 min':''));
  return;
 }
}
if(button===2&&rangedDelay(tool)){
 const result=shoot(tool,survival,inv,attacks,performance.now());
 if(result==='empty')notice('Craft arrows with flint, a stick and a feather.');
 if(result!=='fired')return;
 const range=Math.min(8,hit?.distance??8);
 const target=creatures.focusHit(ray,range);
 const distance=target?.distance??range;
 aim.fire(camera,distance,rangedDelay(tool));
 if(target&&creatures.interact(ray,range,'hit',tool)&&!profile.online)aim.confirm();
 return;
}
if(button===0&&creatures.focus(ray,Math.min(5,hit?.distance??5))){
 if(miningOnly)return;
 if(!attacks.use(performance.now(),360))return;
 if(creatures.interact(ray,Math.min(5,hit?.distance??5),'hit',tool??null)){fx.sound('mine');wearTool();if(!profile.online)aim.confirm()}return;
}
if(!hit||hit.distance>8)return;const p=meshCoords.get(hit.object)[hit.instanceId];if(!p||!insideArea(p[0],p[2],limit))return;let changed=p.join(',');const current=blocks[world.get(changed)]?.name;
if(button===2&&survival&&network.farmSupported&&(inv.selectedItem?.kind==='Hoe'||tool==='Water Bucket')&&Object.values(crops).includes(current)){
 if(!network.farm)return notice('Waiting for synchronized garden');
 const water=tool==='Water Bucket';
 if(water&&!inv.consumeSelected())return;
 return sendConstruction(water?'farm-water':'farm-reap',changed,current,current,receipt=>{
  if(water){inv.collect('Bucket');notice('Crop watered · '+Math.ceil(receipt.advance/1000)+'s sooner')}
  else{inv.collect(receipt.food,receipt.count);journey?.record('harvest',receipt.food,receipt.count);wearTool(tool);notice('+'+receipt.count+' '+displayName(receipt.food)+' · Replanted')}
  fx.sound('place');
 },water?'Water Bucket':null);
}
if(button===2&&survival&&!network.farmSupported&&(inv.selectedItem?.kind==='Hoe'||tool==='Water Bucket')){
 const now=Date.now(),crop=farm.inspect(changed,current,now);
 if(crop){
  const action=tool==='Water Bucket'?'water':'reap';
  if(action==='water'&&blocks[world.get([p[0],p[1]-1,p[2]].join(','))]?.name!=='Farmland')return notice('Garden crop needs farmland underneath');
  const result=inv.tendGarden(farm,farmKey,action,changed,current,now);
  if(!result.ok)return notice(result.error);
  cropVisuals.set(changed,farm.inspect(changed,current,now).stage);rebuild(changed);fx.sound('place');
  if(action==='reap'){journey?.record('harvest',crop.food,2);wearTool();notice('+2 '+displayName(crop.food)+' · Replanted')}
  else notice(displayName(crop.food)+' watered · '+Math.ceil(result.advance/1000)+'s sooner');
  return;
 }
}
if(button===2&&tool==='Water Bucket'&&sprouts.has(current)){
 if(profile.online){
  if(!profile.trees)return notice('Tree growth needs a connected 11.8 server');
  network.send({type:'grow',pos:changed});
  return;
 }
 const plan=growTree(p,(x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name,[camera.position],
  (x,z)=>insideArea(x,z,limit)&&loaded.has(Math.floor(x/16)+','+Math.floor(z/16)));
 if(plan.error)return notice(plan.error);
 const dirty=new Set();
 for(const {pos,name} of plan.edits){
  const id=blocks.findIndex(b=>b.name===name);
  world.set(pos,id);recordEdit(pos,id);
  const [x,,z]=pos.split(',').map(Number);
  for(const [dx,dz] of [[0,0],[0,1],[0,-1],[1,0],[-1,0]])dirty.add(chunkKey(x+dx,z+dz));
 }
 rebuild([...dirty]);save.flush();notice(plan.wood+' tree grown');return;
}
if(button===2&&inv.selectedItem?.kind==='Axe'&&/ Log$/.test(current)&&!current.includes('Stripped')){
 const id=blocks.findIndex(b=>b.name===current.replace(' Log',' Stripped Log'));
 if(id>=0){world.set(changed,id);recordEdit(changed,id);wearTool();rebuild(changed);fx.sound('mine');return}
}
const building=button===2&&keys.has('ControlLeft')&&inv.selected!==null;
const stationName=building?null:systems.read(changed);
if(button===2&&!building&&systems.use(changed,stationName))return;
if(button===2&&['Switch','Switch On'].includes(stationName)){
 const id=blocks.findIndex(b=>b.name===(stationName==='Switch'?'Switch On':'Switch'));
 world.set(changed,id);recordEdit(changed,id);lamps.changed(changed,id);markChunk(Math.floor(p[0]/16),Math.floor(p[2]/16));return;
}
if(button===2&&!building&&systems.controlled(changed)&&/Door|Trapdoor|Fence Gate/.test(stationName))return;
if(button===0&&['Flowing Water','Flowing Lava','Cooled Basalt'].includes(current))return;
if(button===2&&tool==='Bucket'&&stationName==='Lava'){
 if(!survival||inv.consumeSelected()){inv.collect('Lava Bucket');world.delete(changed);recordEdit(changed,null);lamps.changed(changed,null);rebuild(changed)}return;
}
if(button===2&&tool==='Lava Bucket'&&stationName!=='Water'){
 const q=p.map((v,i)=>v+Math.round(hit.face.normal.getComponent(i))),dest=q.join(',');
 if(!world.has(dest)&&insideArea(q[0],q[2],limit)&&(!survival||inv.consumeSelected())){
 const id=blocks.findIndex(b=>b.name==='Lava');world.set(dest,id);recordEdit(dest,id);lamps.changed(dest,id);if(survival)inv.collect('Bucket');rebuild(dest)}return;
}if(button===2&&tool==='Flint and Steel'&&stationName==='Furnace'){utility.open(stationName,changed);return;}
if(button===2&&tool==='Lava Bucket'&&stationName==='Water'){
 const id=blocks.findIndex(b=>b.name==='Obsidian');
 if(!survival||inv.consumeSelected()){world.set(changed,id);recordEdit(changed,id);if(survival)inv.collect('Bucket');rebuild(changed);}return;
}
if(button===2&&stationName==='Water'){
 if(tool==='Bucket'||tool==='Glass Bottle'){
  if(!survival||inv.consumeSelected()){inv.collect(tool==='Bucket'?'Water Bucket':'Water Bottle');notice('Filled from water');
  if(tool==='Bucket'){world.delete(changed);recordEdit(changed,null);rebuild(changed);}}return;
 }
}
if(button===2&&tool==='Water Bucket'){
 const q=p.map((v,i)=>v+Math.round(hit.face.normal.getComponent(i))),dest=q.join(',');
 if(!world.has(dest)&&insideArea(q[0],q[2],limit)&&(!survival||inv.consumeSelected())){
 world.set(dest,8);recordEdit(dest,8);if(survival)inv.collect('Bucket');rebuild(dest);}return;
}
if(button===2&&!inv.selectedItem&&/Door|Trapdoor|Fence Gate/.test(stationName||'')){const open=stationName.endsWith(' (Open)');const next=blocks.findIndex(b=>b.name===(open?stationName.slice(0,-7):stationName+' (Open)'));if(next>=0&&(!open||physics.canPlace(...p))){if(network.construction&&blocks[next].directional)return sendConstruction('toggle',changed,stationName,blocks[next].name,()=>fx.sound('place'));world.set(changed,next);recordEdit(changed,next);if(blocks[next].directional)rebuild(changed);else markChunk(Math.floor(p[0]/16),Math.floor(p[2]/16));}return;}if(survival&&button===2&&!inv.selectedItem&&stationName==='Red Bed'){const camp=campAt(world,blocks,p,limit);if(!camp){notice('Camp blocked · Clear space above the bed');return;}bedSpawn=camp;let stored=true;try{localStorage.setItem(bedKey,JSON.stringify(bedSpawn))}catch{stored=false;}const rest=restClock(day,profile.online);day=rest.day;savePlayer();notice(stored?rest.message:'Camp registered for this session · Save unavailable');return;}if(survival&&button===2&&!inv.selectedItem&&['Chest','Furnace','Crafting Table'].includes(stationName)){utility.open(stationName,changed);return;}if(survival&&button===2&&inv.selectedItem?.kind==='Hoe'&&['Grass','Dirt'].includes(blocks[world.get(changed)]?.name)&&!world.has([p[0],p[1]+1,p[2]].join(','))){const id=blocks.findIndex(b=>b.name==='Farmland');if(network.farmSupported){if(!network.farm)return notice('Waiting for synchronized garden');return sendConstruction('farm-till',changed,current,'Farmland',()=>{journey?.record('till','Farmland');wearTool(tool);fx.sound('place')})}world.set(changed,id);recordEdit(changed,id);journey?.record('till','Farmland');wearTool();markChunk(Math.floor(p[0]/16),Math.floor(p[2]/16));return;}if(survival&&button===2&&Object.hasOwn(crops,inv.selectedItem?.name)){const food=inv.selectedItem.name;const soil=blocks[world.get(changed)]?.name;const target=[p[0],p[1]+1,p[2]].join(',');const cropId=blocks.findIndex(b=>b.name===crops[food]);if(soil!=='Farmland')return notice('Prepare farmland with a hoe');if(world.has(target)||cropId<0||!farm.canPlant(target,food))return notice('Planting space is blocked');if(network.farmSupported){if(!network.farm)return notice('Waiting for synchronized garden');if(!inv.consumeSelected())return;return sendConstruction('farm-plant',target,null,crops[food],()=>{journey?.record('plant',food);fx.sound('place')},food,{food})}if(inv.consumeSelected()){farm.plant(target,food,Date.now(),irrigatedPlot((x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name,p[0],p[1],p[2]));journey?.record('plant',food);world.set(target,cropId);recordEdit(target,cropId);saveFarm();markChunk(Math.floor(p[0]/16),Math.floor(p[2]/16));}return;}if(button===0){const mined=world.get(p.join(','));if(mined===undefined)return;if(survival){const rule=mining(blocks[mined],inv.selectedItem);
const deposit=oreHint(blocks[mined],rule,keys.has('ControlLeft'));
if(deposit?.locked){miningKey='';miningHits=0;targetHUD.update(blocks[mined].name,0,rule.hits,deposit);return;}
const key=changed+':'+mined+':'+(inv.selectedItem?.name||'hand');if(key!==miningKey){miningKey=key;miningHits=0;}if(!Number.isFinite(rule.hits)){targetHUD.update(blocks[mined].name,0,Infinity);return;}if(++miningHits<rule.hits){targetHUD.update(blocks[mined].name,miningHits,rule.hits,deposit);fx.impact(hit.point.toArray(),hit.face.normal.toArray(),blocks[mined]);return true;}miningHits=0;fracture.hide();if(network.construction&&constructionBlock(blocks[mined]))return mineConstruction(p,mined,hit,rule,inv.selectedItem?.name);if(blocks[mined]?.name==='Chest'){if(!utility.spill(changed))return;if(network.chest)return mineConstruction(p,mined,hit,rule,inv.selectedItem?.name,'mine-chest')}if(network.basicEdits&&blocks[mined].name!=='Chest')return mineConstruction(p,mined,hit,rule,inv.selectedItem?.name,'mine-basic');wearTool();const harvest=farm.harvest(changed,Date.now(),current);if(harvest){if(harvest.count===3)journey?.record('harvest',harvest.food,3);cropVisuals.delete(changed);for(let i=0;i<harvest.count;i++)drops.spawn(p,harvest.food,blocks[mined].color);saveFarm();}else if(rule.drop&&mined!==8)for(let i=0;i<(rule.count??1);i++)drops.spawn(p,rule.drop.replace(/ \((Open|Active|Lit)\)$/,'').replace(/^Switch On$/,'Switch'),blocks[mined].color);for(const food of forageDrops(blocks[mined]))drops.spawn(p,food,food==='Apple'?0xc83c36:0xd5b64b);}else if(network.chest&&blocks[mined]?.name==='Chest')return mineConstruction(p,mined,hit,null,null,'mine-chest');else if(network.construction&&constructionBlock(blocks[mined]))return mineConstruction(p,mined,hit,null,null);else if(network.basicEdits&&blocks[mined].name!=='Chest')return mineConstruction(p,mined,hit,null,null,'mine-basic');else if(mined!==8)for(let i=0;i<slabPieces(blocks[mined]);i++)drops.spawn(p,isLocalBuildState(blocks[mined])?baseItemName(blocks[mined].name):blocks[mined].name,blocks[mined].color);fx.impact(hit.point.toArray(),hit.face.normal.toArray(),blocks[mined],true);world.delete(p.join(','));recordEdit(p.join(','),null);lamps.changed(p.join(','),null);}else{if(inv.selected===null)return;const selected=inv.selected,dest=constructionDestination(world,blocks,p,hit.face.normal,hit.point.y,directionControl.resolve(selected),physics.canPlace,physics.canPlaceShape,limit,!advancedEnabled(profile));if(!dest?.ok)return;const target=dest.key,placing=dest.placing;if(survival&&!inv.consume(selected))return;if(network.construction&&constructionBlock(blocks[placing]))return sendConstruction(dest.merge?'join':'place',target,systems.read(target),blocks[placing].name,()=>{journey?.record('place',baseItemName(blocks[placing].name));fx.sound('place')},survival?blocks[selected].name:null);if(network.basicEdits)return sendConstruction('place-basic',target,systems.read(target),blocks[placing].name,()=>{journey?.record('place',baseItemName(blocks[placing].name));fx.sound('place')},survival?blocks[selected].name:null);changed=target;world.set(target,placing);journey?.record('place',baseItemName(blocks[placing].name));fx.sound('place');recordEdit(target,placing);lamps.changed(target,placing);}if(meshJob){dirtyQueue.add(meshJob.key);meshJob=null;}rebuild(changed);return true;}
let mouseSelection=null,placeSelection=null;
const mouseActive=()=>document.pointerLockElement===renderer.domElement&&!uiBusy()&&!(survival&&vitals.dead);
const mouseMining=miningRepeat({attempt:()=>edit(0,true)===true,canContinue:()=>mouseActive()&&mouseSelection?.()});
const mousePlacing=miningRepeat({attempt:()=>edit(2,false,true)===true,canContinue:()=>mouseActive()&&placeSelection?.()});
function stopMouseActions(){mouseMining.stop();mousePlacing.stop();}
function recallMaterial(){
 if(uiBusy()||(survival&&vitals.dead))return;
 if(profile.online&&(!network.ready||network.buildPending)){notice('Wait for the hosted room before sampling');return}
 stopMouseActions();camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(0,0),camera);
 const hit=ray.intersectObjects(nearbyMeshes())[0];
 const point=hit&&hit.distance<=8?meshCoords.get(hit.object)?.[hit.instanceId]:null;
 if(!point||!insideArea(point[0],point[2],limit)||creatures.focusHit(ray,Math.min(hit.distance,8))){notice('Aim at a block to sample');return}
 const result=inv.recall(world.get(point.join(',')));
 if(result.ok)notice('Sampled '+displayName(result.name)+' · Slot '+result.slot+(result.replaced?' · Replaced shortcut':''));
 else if(result.reason==='unowned')notice('Not carried · '+displayName(result.name));
 else if(result.reason!=='busy')notice('This block is not available to sample');
}
function surveyDeposit(){
 if(!survival||uiBusy()||vitals.dead)return;
 if(profile.online&&(!network.ready||network.buildPending)){notice('Wait for the hosted room before surveying');return}
 stopMouseActions();camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(0,0),camera);
 const hit=ray.intersectObjects(nearbyMeshes())[0],p=hit&&hit.distance<=8?meshCoords.get(hit.object)?.[hit.instanceId]:null;
 if(!p||!insideArea(p[0],p[2],limit)||creatures.focusHit(ray,Math.min(hit.distance,8))){notice('Aim at an exposed deposit');return}
 const name=blocks[world.get(p.join(','))]?.name;
 if(!depositInfo(name)){notice('Aim at an exposed deposit');return}
 const result=atlas?.surveyDeposit(name,{x:p[0],y:p[1],z:p[2]});
 if(result?.ok)notice((result.changed?'Surveyed ':'Already charted · ')+displayName(name)+' · Expedition atlas');
 else if(result?.reason==='full')notice('Prospector’s chart full · Forget a note in the atlas');
}
addEventListener('keydown',e=>{
 if(!['KeyB','KeyV'].includes(e.code)||e.repeat||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')||e.target?.isContentEditable||uiBusy())return;
 e.preventDefault();if(e.code==='KeyV')surveyDeposit();else recallMaterial();
});
renderer.domElement.addEventListener('mousedown',e=>{
 if(document.pointerLockElement!==renderer.domElement||![0,1,2].includes(e.button))return;
 if(e.button===1){e.preventDefault();recallMaterial();return}
 stopMouseActions();
 if(e.button===0){
  mouseSelection=repeatGuard(inv,false,'Mine');
  if(edit(0)===true&&mouseSelection())mouseMining.start();
 }else{
  placeSelection=inv.selected!==null?repeatGuard(inv,true,'Place'):null;
  if(edit(2)===true&&placeSelection?.())mousePlacing.start();
 }
});
addEventListener('mouseup',e=>{if(e.button===0)mouseMining.stop();else if(e.button===2)mousePlacing.stop()});
addEventListener('blur',stopMouseActions);
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==renderer.domElement)stopMouseActions()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMouseActions()});
const touchInput=installTouch(renderer.domElement,camera,keys,edit,inv);if(touchInput){const sample=document.createElement('button');sample.id='ugn-sample';sample.type='button';sample.textContent='Sample';sample.setAttribute('aria-label','Sample aimed block');sample.title='Select the material you are looking at';sample.onclick=recallMaterial;document.body.append(sample)}const aim=aimFeedback(scene,inv,survival);const flushProgress=()=>{save.flush();saveVitals();savePlayer();creatures.flush();atlas.flush();};const worldMenu=installWorldMenu(seed,flushProgress,profile);const pauseMenu=installPause({keys,online:profile.online,flush:flushProgress,isBusy:uiBusy,journey,skillMenu,openRecipes:id=>inv.openObjectiveRecipes(id)});locker=installRoomLocker({network,profile,inv,keys,survival,notice});profile.openRoomLocker=()=>locker?.open();profile.roomLockerAvailable=()=>!!locker&&network.locker;profile.sharedChestAvailable=()=>!!locker&&network.chest;profile.openSharedChest=pos=>locker?.openChest(pos);installRoomPanel(network,profile,seed,preset,survival?'survival':'creative',locker);fishing.mount(document.querySelector('#ugn-pause'));const guide=survival?installGuide(profile,notice):null;atlas=installAtlas({survival,iconForName:inv.iconForName,getDay:()=>day,getCamp:()=>bedSpawn,profile,guide,stock:inv.stock,seed,world,blocks,camera,limit,keys,creatures,isBusy:uiBusy,onDiscovery(name,earned){
 if(!survival)return;
 xp.gain(earned);try{localStorage.setItem(xpKey,String(xp.xp))}catch{}
 notice('Discovered '+name+' · +'+earned+' XP');
}});if(survival)targetHUD.enableSurvey(surveyDeposit,Boolean(touchInput));if(survival){if(!profile.online&&profile.worldId)commissions=installCommissions(profile,notice);honors=installHonors(profile,()=>({...atlas.stats(),species:guide?.seen.size??0,fish:fishing.stats().fish}));installWardrobe(profile,atlas,xp,creatures,held,trial?.book,honors,commissions);}trial?.mount();studies=atlas.studies;const guideBuild=buildGuide({profile,world,blocks,scene,camera,limit,loaded,stock:inv.stock,survival});const photos=profile.online?null:postcardMenu(held);const home=installHome({keys,worldMenu,pauseMenu,showInitially:freshTitle});pauseMenu.setTitle(()=>home.open());
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
let lastShadowUpdate=0,lastAimUpdate=-Infinity,actionTarget=null;let last=null,day=restored?checkpoint.day:0.23,frames=0,elapsed=0,streamTimer=0,worstFrame=0;const borderHUD=document.createElement('div');borderHUD.id='ugn-border-status';borderHUD.hidden=true;document.querySelector('#hud').append(borderHUD);const fps=document.createElement('div');fps.id='ugn-perf-status';fps.hidden=true;try{fps.hidden=localStorage.getItem('ugncraft-diagnostics')!=='1'}catch{}document.querySelector('#hud').append(fps);const daySky=new THREE.Color(0xa0d5ed),nightSky=new THREE.Color(0x263957),duskSky=new THREE.Color(0xf0ad8b),nightFill=new THREE.Color(0xb1c9f0),dayFill=new THREE.Color(0xfff7e7),nightGround=new THREE.Color(0x6e778d),dayGround=new THREE.Color(0x867d70),moonColor=new THREE.Color(0xb5d3ff),sunColor=new THREE.Color(0xfff3d8);const direction=new THREE.Vector3();const right=new THREE.Vector3();function savePlayer(){if(profile.online||document.body.classList.contains('ugn-title-flow')||survival&&vitals.dead)return;const position=camera.position.toArray();const cx=Math.floor(position[0]/16),cz=Math.floor(position[2]/16);if(!loaded.has(cx+','+cz))return;const afloat=skiff.canSave();if(!afloat&&!safePosition(world,blocks,position,survival))return;writeCheckpoint(playerStorage,profile.checkpointKey,{position,yaw:camera.rotation.y,pitch:camera.rotation.x,day,...(afloat?{skiff:true}:{})});}if(!profile.online){setInterval(savePlayer,2000);addEventListener('pagehide',savePlayer);document.addEventListener('visibilitychange',()=>{if(document.hidden)savePlayer()});}renderer.setAnimationLoop(now=>{const rawDt=frameElapsed(now,last);const dt=Math.min(rawDt,.05);last=now;frames++;elapsed+=rawDt;worstFrame=Math.max(worstFrame,rawDt*1000);if(elapsed>=1){fps.textContent=Math.round(frames/elapsed)+' FPS · '+loaded.size+' chunks · '+Math.round(worstFrame)+'ms peak · '+(pending.size+ready.length+dirtyQueue.size)+' queued · mesh '+streamCost.toFixed(1)+'ms · '+renderer.info.render.calls+' draws · '+Math.round(renderer.info.render.triangles/1000)+'k tris';frames=0;elapsed=0;worstFrame=0;}streamTimer+=dt;if(streamTimer>.15){streamTimer=0;stream();}if(adaptive.update(rawDt))renderer.setPixelRatio(Math.min(devicePixelRatio,[.85,1.5,2][q])*adaptive.scale);processDirty(rawDt);cropCheck+=dt;if(cropCheck>=1){cropCheck=0;for(const [pos,crop] of farm.snapshot()){const id=world.get(pos);if(id===undefined)continue;const stage=farm.inspect(pos,blocks[id]?.name,Date.now())?.stage;if(stage===undefined){cropVisuals.delete(pos);continue;}if(cropVisuals.get(pos)!==stage){cropVisuals.set(pos,stage);const [x,,z]=pos.split(',').map(Number);markChunk(Math.floor(x/16),Math.floor(z/16));}}}const roomPaused=profile.online&&!network.ready;const paused=uiBusy()||(survival&&vitals.dead)||roomPaused;if(paused){touchInput?.reset();stopMouseActions();}const movement=combinedMotion(keys,touchInput?.motion),sprinting=!skiff.active&&movement.sprint&&(!survival||vitals.hunger>6);const simDt=roomPaused||locker?.blockedGameplay||paused&&!profile.online?0:dt;meal.advance(simDt);fluidVisuals.update(simDt);fx.update(simDt);if(simDt>0)drops.update(simDt);day=(day+simDt/480)%1;const cycle=lightCycle(day),daylight=cycle.daylight,medium=fluidAtPoint(world,blocks,camera.position);touchInput?.updateMedium(survival&&swimmingAt(world,blocks,camera.position),skiff.active);scene.background.copy(nightSky).lerp(daySky,daylight);scene.background.lerp(duskSky,cycle.twilight*.35);const {region:regionLabel,condition:weatherLabel}=weather(simDt,daylight,q,world,!!medium,profile.online&&creatures.day!=null?creatures.day:day);liquidView(medium,q,daylight);ambient.color.copy(nightFill).lerp(dayFill,daylight);ambient.groundColor.copy(nightGround).lerp(dayGround,daylight);ambient.intensity=nightAmbient(cycle,playerLook.nightVisibility);sun.color.copy(moonColor).lerp(sunColor,daylight);sun.intensity=cycle.sunlight+cycle.moonlight;const caveState=cave(dt,q,ambient,sun,medium,playerLook.nightVisibility);immersionLights(medium,ambient,sun);horizon(cycle,!!medium||caveState.shade>.6);sun.target.position.set(camera.position.x,camera.position.y-1,camera.position.z);sun.position.set(camera.position.x+cycle.direction[0]*40,camera.position.y+Math.max(4,cycle.direction[1]*40),camera.position.z+cycle.direction[2]*40);if(survival){if(!paused){const submerged=medium==='water';air=Math.max(0,Math.min(20,air+dt*(submerged?-bonus('diver'):5)));if(air===0){drownClock+=dt;if(drownClock>=1){vitals.damage(2,'water');drownClock=0;}}else drownClock=0;}if(!paused)vitals.step(dt,movement.moving,sprinting);if(vitals.dead&&!document.querySelector('#ugn-death')){skiff.pack(false,false);keys.clear();document.exitPointerLock?.();const point=atlas.death(restoredDeath);restoredDeath=false;saveVitals();
const death=recoveryScreen(vitals.cause,point,xp.level);
death.querySelector('button').onclick=()=>{
 if(!death.querySelector('input').checked)atlas.stopReturn();
 const validBed=validCamp(bedSpawn,limit);function prepare(x,z){const cx=Math.floor(x/16),cz=Math.floor(z/16);for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){const k=a+','+b;if(!loaded.has(k)){load(a,b);save.applyChunk(a,b);markChunk(a,b);for(const pos of chunkPositions.get(k)||[])lamps.changed(pos,world.get(pos));}}}if(validBed)prepare(bedSpawn[0],bedSpawn[2]);const hasBed=validBed&&campSafety(world,blocks,bedSpawn,limit);if(hasBed)camera.position.set(...bedSpawn);else{prepare(0,10);camera.position.set(0,Math.max(6,spawn),10);while(!safePosition(world,blocks,camera.position.toArray(),false)&&camera.position.y<512)camera.position.y+=1;}keys.clear();vitals.reset();impacts.clear();meal.clear();shieldUntil=0;burn=0;air=20;drownClock=0;physics.reset();saveVitals();savePlayer();death.remove();};}paintVitals(vitals,inv.protection(),xp,meal.label,air);paintAlerts(vitals.health,vitals.hunger,air,now,paused);const shieldSelected=inv.selectedItem?.name==='Shield';paintDefense(shieldSelected,guardRemaining(now,shieldUntil,shieldSelected),impacts.current(now),paused);}creatures.update(simDt,daylight,paused);trial?.book.update(simDt,camera.position,creatures.positions(),vitals.dead);route?.(dt);atlas.update(dt,!paused);guideBuild(dt);systems.update(simDt);
if(survival&&!paused){const inLava=medium==='lava'||[-1,-1.5].some(d=>fluidAtPoint(world,blocks,camera.position,d)==='lava');
 burn=inLava?burn+dt:0;if(burn>=.5){vitals.damage(3*bonus('ember'),'lava');burn=0;}}
if(profile.online&&creatures.day!=null)day=creatures.day;const speed=(paused?0:dt)*bonus('stride')*(sprinting?12:6);camera.getWorldDirection(direction);direction.y=0;direction.normalize();right.crossVectors(direction,camera.up).normalize();const f=movement.forward,a=movement.strafe;const dx=direction.x*f+right.x*a,dz=direction.z*f+right.z*a;const aboard=skiff.step(dt,dx,dz,paused);const impact=aboard?0:physics.step(paused?0:dt,dx*speed,dz*speed);const reachedBorder=clampArea(camera.position,limit);borderHUD.hidden=false; if(limit){const dist=Math.max(0,Math.floor(limit-Math.max(Math.abs(camera.position.x),Math.abs(camera.position.z))));const borderText=reachedBorder?'World boundary':dist<24?'Boundary · '+dist+' blocks':(limit*2)+' × '+(limit*2)+' play area';const label=(caveState.underground?'Underground · '+caveState.depth+' blocks deep':profile.frontier?regionLabel+' · '+weatherLabel:weatherLabel)+' · '+borderText;if(borderHUD.textContent!==label)borderHUD.textContent=label;}else{const label=caveState.underground?'Underground · '+caveState.depth+' blocks deep':regionLabel+' · '+weatherLabel;if(borderHUD.textContent!==label)borderHUD.textContent=label;}if(survival&&impact>0){if(camera.position.y< -25||impact===20)vitals.damage(impact,camera.position.y< -25?'void':'fall');else armoredDamage(impact*bonus('landing'),'fall');}directionControl.update();if(paused){actionTarget=null;outline.visible=false;fracture.hide();placeGuide.update(null);targetHUD.update(null);}else if(now-lastAimUpdate>=50){actionTarget=null;fracture.hide();lastAimUpdate=now;camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hit=ray.intersectObjects(nearbyMeshes())[0];outline.visible=!!hit&&hit.distance<=8;const focused=creatures.focusHit(ray,Math.min(hit?.distance??8,8)),creature=focused?.creature;
const targetPos=outline.visible?meshCoords.get(hit.object)?.[hit.instanceId]:null;
if(targetPos){const pos=targetPos.join(','),name=systems.read(pos),above=[targetPos[0],targetPos[1]+1,targetPos[2]].join(',');actionTarget={block:name,building:keys.has('ControlLeft')&&inv.selected!==null,canTill:['Grass','Dirt'].includes(name)&&!world.has(above),canPlant:name==='Farmland'&&!world.has(above),solo:!profile.online||network.farm,crop:survival?farm.inspect(pos,name,Date.now()):null};}
if(focused&&focused.distance<5)actionTarget={...actionTarget,creature,heldName:inv.selected===null?null:blocks[inv.selected]?.name};
if(skiff.active)actionTarget={...actionTarget,skiff:true};
const preview=playerLook.placementGuide&&!creature&&targetPos&&inv.selected!==null&&useLabel(null,survival,false,actionTarget)==='Place'?constructionDestination(world,blocks,targetPos,hit.face.normal,hit.point.y,directionControl.resolve(inv.selected),physics.canPlace,physics.canPlaceShape,limit,!advancedEnabled(profile)):null;const placing=preview?blocks[preview.placing]:null,ghost=preview?blocks[preview.previewId]:null;placeGuide.update(preview,placing?.name,ghost&&(isLocalBuildState(ghost)||ghost.shape==='slab')?shapeGeometry(ghost):null);
if(fishing.reeling){outline.visible=false;targetHUD.update(null);}
else if(creature){guide?.observe(creature.kind);outline.visible=false;miningKey='';miningHits=0;if(profile.vault&&vaultFor(creature))targetHUD.update(null);else targetHUD.creature(creature,survival);}
else if(outline.visible){const p=meshCoords.get(hit.object)?.[hit.instanceId];if(p){outline.position.set(...p);const pos=p.join(','),id=world.get(pos),block=blocks[id];const key=pos+':'+id+':'+(inv.selectedItem?.name||'hand');if(key!==miningKey){miningKey='';miningHits=0;}const rule=survival?mining(block,inv.selectedItem):null;if(survival&&(!profile.online||network.ready))atlas.changedDeposit(pos,block?.name??null);fracture.show(p,miningHits,rule?.hits,block);const growing=survival&&!miningHits&&farm.inspect(pos,block?.name,Date.now());
if(inv.selectedItem?.name==='Fishing Rod'&&fluidKind(block)==='water')targetHUD.water(fishing.inspect(p));
else if(growing)targetHUD.crop(growing,!profile.online||network.farm,inv.selectedItem?.kind==='Hoe',inv.selectedItem?.name==='Water Bucket');
else targetHUD.update(block?.name,miningHits,rule?.hits??0,oreHint(block,rule,keys.has("ControlLeft")));}else{outline.visible=false;targetHUD.update(null);}}else{miningKey='';miningHits=0;targetHUD.update(null);}}sky.update(simDt,daylight,day,!!medium||caveState.shade>.6);updateDive(simDt,paused,medium);lamps.update(dt,inv.selected);held.update(dt,!!(f||a),survival&&now<shieldUntil&&inv.selectedItem?.name==='Shield');fishing.update(dt,paused);aim.update(dt,paused,fishing.reeling,actionTarget);if(q===2&&now-lastShadowUpdate>100){renderer.shadowMap.needsUpdate=true;lastShadowUpdate=now;}const heldName=inv.selectedItem?.name??(inv.selected===null?null:blocks[inv.selected]?.name);network.update(dt,survival&&!paused&&!profile.inventoryLocked?.()&&inv.stock.get(heldName)>0?heldName:null);photos?.before();renderer.info.reset();renderer.render(scene,camera);held.draw(renderer);photos?.after(renderer.domElement,regionLabel);});
}
