import {climateMap} from './climate.js';
import {wildRegion} from './wilds.js';
import {frontierRegion} from './frontier.js';

export const tile=(x,z)=>[Math.floor(x/8),Math.floor(z/8)].join(',');
export const point=p=>p&&[p.x,p.z].every(v=>Number.isFinite(v)&&Math.abs(v)<1e6);
export function chart(saved={}){
 const seen=new Set((Array.isArray(saved?.seen)?saved.seen:[]).filter(s=>typeof s==='string'&&/^-?\d{1,6},-?\d{1,6}$/.test(s)).slice(-8192));
 const pins=(Array.isArray(saved?.pins)?saved.pins:[]).filter(point).slice(0,12);
 let target=point(saved?.target)?saved.target:null;
 function mark(label,p){
  if(!point(p)||!String(label).trim())return false;
  const name=String(label).trim().slice(0,24);
  const i=pins.findIndex(v=>v.name===name);
  if(i>=0)pins.splice(i,1);
  if(pins.length===12)return false;
  target={name,x:Math.round(p.x),z:Math.round(p.z)};if(Number.isFinite(p.y))target.y=Math.round(p.y);pins.unshift(target);return true;
 }
 function visit({x,z}){
  const before=seen.size;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)seen.add(tile(x+i*8,z+j*8));
  const changed=before!==seen.size;
  while(seen.size>8192)seen.delete(seen.values().next().value);
  return changed;
 }
 return {seen,pins,mark,visit,get target(){return target},
  track(p){target=point(p)?p:null},
  remove(p){const i=pins.indexOf(p);if(i<0)return;if(!target?.camp&&target?.name===p.name)target=null;pins.splice(i,1)},
  snapshot:()=>({seen:[...seen],pins,target})};
}
export function cartographer(seed,profile,world,blocks){
 const sample=climateMap(seed);
 return (x,z)=>{
  const c=sample(x,z);
  const w=profile.wild?wildRegion(seed,x,z,profile.crownlands?'crownlands':profile.riftlands):profile.frontier?frontierRegion(seed,x,z):null;
  const name=w?.name||(c.h<=3?'Coast':c.biome);
  const color=c.h<3?'#236492':c.h===3?'#86caca':c.cold?'#d2e8f1':w?.color?'#'+w.color.toString(16).padStart(6,'0'):c.desert?'#d5b87c':c.wet>.55?'#327664':'#78ac74';
  return {name,color,h:c.h,wood:!!world&&/ Log$/.test(blocks[world.get([x,c.h+1,z].join(','))]?.name||'')};
 };
}
