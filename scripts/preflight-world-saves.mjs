// Read-only check of a copied, quiescent world directory. Never supplies
// missing files or logs world contents, room IDs, player names, or credentials.
import {readdirSync,readFileSync,lstatSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validSnapshotEntry,SNAPSHOT_LIMIT} from '../src/room-snapshot.js';
const roomKey=/^(?:(?:wilds|vaults)\.-?\d+\.)?[a-zA-Z0-9_-]{1,48}\.json$/;
export function inspectWorldSaves(dir){
 const result={terrainFiles:0,terrainEdits:0,populationFiles:0,invalidTerrain:0,invalidPopulation:0,temporaryFiles:0};
 const files=readdirSync(dir,{withFileTypes:true});
 const visit=(root,list,population)=>{
  for(const f of list){
   if(f.name.endsWith('.json.tmp')){result.temporaryFiles++;continue;}
   if(!f.name.endsWith('.json'))continue;
   try{
    if(!f.isFile()||!roomKey.test(f.name))throw Error();
    const path=join(root,f.name);
    if(lstatSync(path).size>16*1024*1024)throw Error();
    const data=JSON.parse(readFileSync(path,'utf8'));
    if(population){
     if(!data||typeof data!=='object'||Array.isArray(data)||!Number.isSafeInteger(data.seed)||!Array.isArray(data.mobs)||(data.clears!==undefined&&!Array.isArray(data.clears)))throw Error();
     result.populationFiles++;
    }else{
     if(!Array.isArray(data)||data.length>SNAPSHOT_LIMIT||!data.every(validSnapshotEntry)||new Map(data).size!==data.length)throw Error();
     result.terrainFiles++;result.terrainEdits+=data.length;
    }
   }catch{result[population?'invalidPopulation':'invalidTerrain']++;}
  }
 };
 visit(dir,files,false);
 const pop=files.find(f=>f.name==='.populations');
 if(pop){if(!pop.isDirectory())result.invalidPopulation++;else visit(join(dir,pop.name),readdirSync(join(dir,pop.name),{withFileTypes:true}),true);}
 return result;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  if(!process.argv[2])throw Error('Provide a copied world directory');
  const result=inspectWorldSaves(resolve(process.argv[2]));
  console.log(JSON.stringify(result));
  if(result.invalidTerrain||result.invalidPopulation||result.temporaryFiles)process.exitCode=1;
 }catch{console.error('Could not inspect world directory; do not proceed');process.exitCode=1;}
}
