// Cosmetic only. Unlocks are derived from existing world progress.
export const colors=[
 {id:'nova',name:'Nova',base:'#6250a1',edge:'#d3c4ff'},
 {id:'lagoon',name:'Lagoon',base:'#156366',edge:'#75ffda',stat:'regions',target:2,label:'regions discovered'},
 {id:'kestrel',name:'Kestrel',base:'#813f1f',edge:'#ffc579',stat:'sites',target:1,label:'sites surveyed'},
 {id:'rose',name:'Rosefire',base:'#893860',edge:'#ff9cce',stat:'level',target:3,label:'Survival level'},
 {id:'glacier',name:'Glacier',base:'#24518d',edge:'#91e3ff',stat:'sites',target:6,label:'sites surveyed'},
 {id:'zenith',name:'Zenith',base:'#30477f',edge:'#9affbf',stat:'studies',target:16,label:'Starfall studies',wild:true},
 {id:'pulsar',name:'Pulsar',base:'#5b225e',edge:'#ffafe7',stat:'trials',target:3,label:'guardian time targets',solo:true},
 {id:'eclipse',name:'Eclipse',base:'#342449',edge:'#f7da75',stat:'guardians',target:3,label:'guardians defeated',vault:true}
];
export function collection(stats,vault,wild=vault){
 return colors.filter(c=>(!c.solo||vault&&stats.trials!==undefined)&&(!c.vault||vault)&&(!c.wild||wild)).map(c=>{
  const value=stats[c.stat];
  const count=Number.isSafeInteger(value)?Math.max(0,Math.min(value,c.target)):0;
  return {...c,count,unlocked:!c.stat||count===c.target};
 });
}
export function equipped(list,id){
 return list.find(c=>c.id===id&&c.unlocked)??list[0];
}
