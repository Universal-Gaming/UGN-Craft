import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks} from '../src/world.js';
import {miningRule} from '../src/mining.js';
import {depositInfo,depositChart,depositKey,validDepositNotes,MAX_DEPOSITS,reconcileSurveyTarget,surveyTarget} from '../src/prospector.js';

test('survey guides cover registered protected deposits and match real mining yields',()=>{
 const ores=blocks.filter(b=>/ Ore$|^Obsidian$/.test(b.name));
 assert.ok(ores.length>=15);
 for(const block of ores){
  const q=depositInfo(block.name);assert.ok(q);
  assert.equal(miningRule(block,{kind:'Pickaxe',name:q.tool}).drop,q.drop);
  assert.ok(q.drop);assert.ok(q.tool);
  assert.equal(miningRule(block,null).drop,null);
 }
 assert.equal(depositInfo('Stone'),null);
 assert.equal(depositInfo('Fake Ore'),null);
 assert.equal(depositInfo('Iron Ore').tool,'Stone Pickaxe');
 assert.equal(depositInfo('Diamond Ore').tool,'Iron Pickaxe');
 assert.equal(depositInfo('Lumicrystal Ore').drop,'Lumicrystal Shard');
});
test('coordinate notes distinguish different depths, deduplicate and retain nearest order',()=>{
 const chart=depositChart();
 const a={x:-7,y:-12,z:5},b={x:-7,y:3,z:5};
 assert.equal(chart.record('Iron Ore',a).changed,true);
 assert.equal(chart.record('Iron Ore',a).changed,false);
 assert.equal(chart.record('Gold Ore',b).changed,true);
 assert.equal(chart.count,2);
 assert.equal(depositKey(a),'-7,-12,5');
 assert.deepEqual(chart.nearby({x:-7,y:4,z:5}).map(n=>n.name),['Gold Ore','Iron Ore']);
 assert.ok(validDepositNotes(chart.snapshot()));
 assert.deepEqual(depositChart(chart.snapshot()).snapshot(),chart.snapshot());
 chart.snapshot()[0].name='Changed';assert.equal(chart.all()[0].name,'Iron Ore');
});
test('charted target clears only when its particular note is forgotten or invalidated',()=>{
 const chart=depositChart(),a={x:1,y:-5,z:1},b={x:1,y:-6,z:1};
 const first=chart.record('Coal Ore',a).note,second=chart.record('Iron Ore',b).note;
 const target=surveyTarget(first),ordinary={name:'Camp',x:1,y:-5,z:1};
 assert.equal(reconcileSurveyTarget(target,chart),target);
 assert.equal(chart.invalidate(a,'Coal Ore'),false);
 assert.equal(chart.invalidate(b,null),true);
 assert.equal(reconcileSurveyTarget(target,chart),target);
 assert.equal(chart.invalidate(a,'Stone'),true);
 assert.equal(reconcileSurveyTarget(target,chart),null);
 assert.equal(reconcileSurveyTarget(ordinary,chart),ordinary);
 assert.equal(reconcileSurveyTarget(surveyTarget(second),chart),null);
 const replacement=chart.record('Gold Ore',a).note;assert.equal(reconcileSurveyTarget(target,chart),null);
 assert.ok(chart.remove(replacement));assert.equal(chart.count,0);assert.equal(chart.has({survey:true}),false);
});
test('bounded personal notes never evict existing marks, reject invalid names and out-of-bounds coordinates',()=>{
 const chart=depositChart([], (x,z)=>Math.abs(x)<100&&Math.abs(z)<100);
 for(let i=0;i<MAX_DEPOSITS;i++)assert.equal(chart.record('Coal Ore',{x:i,y:0,z:0}).ok,true);
 assert.equal(chart.record('Iron Ore',{x:99,y:0,z:0}).reason,'full');
 assert.equal(chart.record('Iron Ore',{x:0,y:0,z:0}).ok,true);
 assert.equal(chart.count,MAX_DEPOSITS);
 assert.equal(chart.record('Fake Ore',{x:1,y:0,z:0}).reason,'invalid');
 assert.equal(chart.record('Iron Ore',{x:100,y:0,z:0}).reason,'invalid');
 assert.equal(chart.record('Iron Ore',{x:1.5,y:0,z:0}).reason,'invalid');
 assert.equal(chart.record('Iron Ore',{x:0,y:Infinity,z:0}).reason,'invalid');
 assert.equal(chart.snapshot()[0].name,'Iron Ore');
});
test('backup data rejects invalid, duplicate and oversized notes while live restore tolerates old saves',()=>{
 const row={name:'Coal Ore',x:0,y:2,z:3};
 assert.equal(validDepositNotes([]),true);
 assert.equal(validDepositNotes([row]),true);
 for(const invalid of [null,{},[row,row],[{...row,y:2.5}],[{...row,name:'Fake Ore'}],[{...row,extra:true}],Array(MAX_DEPOSITS+1).fill(row)])assert.equal(validDepositNotes(invalid),false);
 const chart=depositChart([null,row,{...row,name:'Fake Ore'},{...row,x:200}],x=>x<100);
 assert.deepEqual(chart.snapshot(),[row]);
 assert.equal(depositChart(undefined).count,0);
});
