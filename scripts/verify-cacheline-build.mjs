import assert from 'node:assert/strict';
import {build} from 'vite';
import {mkdtemp,readdir,readFile,stat,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const base=await mkdtemp(join(tmpdir(),'ugn-cacheline-'));
const a=join(base,'a'),b=join(base,'b');
const list=async dir=>readdir(join(dir,'assets'));
const hash=async path=>createHash('sha256').update(await readFile(path)).digest('hex');
try{
 await build({base:'./',build:{outDir:a}});
 await build({base:'./',build:{outDir:b},plugins:[{name:'cacheline-fixture',transform(code,id){
  if(id.endsWith('/src/game.js'))return code.replace('Camp blocked · Clear space above the bed','Camp blocked · Clear the area above the bed');
 }}]});
 const one=await list(a),two=await list(b);
 for(const chunk of ['voxel-core','voxel-renderer']){
  const name=one.find(p=>p.startsWith(chunk+'-')&&p.endsWith('.js'));
  assert.ok(name&&two.includes(name),chunk+' must keep its content-hashed URL');
  assert.equal(await hash(join(a,'assets',name)),await hash(join(b,'assets',name)));
  console.log('PASS stable vendor asset',name,(await stat(join(a,'assets',name))).size+' bytes');
 }
 const game=one.find(p=>/^game-.*\.js$/.test(p));
 assert.ok(game&&!two.includes(game),'game asset must change when a gameplay label changes');
 const sizes=await Promise.all(one.filter(p=>p.endsWith('.js')).map(async p=>(await stat(join(a,'assets',p))).size));
 assert.ok(Math.max(...sizes)<500000,'all JS chunks should stay below 500 kB');
 console.log('PASS game content hash changes independently; maximum JS asset',Math.max(...sizes)+' bytes');
}finally{await rm(base,{recursive:true,force:true})}
