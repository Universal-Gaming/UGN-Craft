import {validPreset} from './frontier.js';
const STORAGE='ugncraft-world-library-v1';
const ID=/^[a-z0-9_-]{8,48}$/;
export function validWorldSize(value){return ['256','1024','4096'].includes(String(value))?String(value):'infinite';}
export function worldLimit(size){return validWorldSize(size)==='infinite'?null:Number(size)/2;}
export function insideArea(x,z,limit){return !limit||(x>=-limit&&x<limit&&z>=-limit&&z<limit);}
export function clampArea(position,limit){if(!limit)return false;const x=Math.max(-limit+.5,Math.min(limit-.8,position.x)),z=Math.max(-limit+.5,Math.min(limit-.8,position.z));const hit=x!==position.x||z!==position.z;position.x=x;position.z=z;return hit;}
export function worldSeed(value){const txt=String(value??'').trim();if(!txt)return null;const n=Number(txt);if(Number.isSafeInteger(n))return n;let hash=0;for(const ch of txt)hash=(Math.imul(hash,31)+ch.codePointAt(0))|0;return hash;}
export function validWorldId(id){return typeof id==='string'&&ID.test(id)?id:null;}
export function newWorldId(random=()=>crypto.randomUUID()){return random().toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,48);}
export function normalizeWorld(record){if(!record||!validWorldId(record.id)||!Number.isSafeInteger(record.seed))return null;return {id:record.id,name:String(record.name||'Untitled world').trim().slice(0,48)||'Untitled world',seed:record.seed,mode:record.mode==='survival'?'survival':'creative',size:validWorldSize(record.size),preset:validPreset(record.preset),lastPlayed:Number.isFinite(record.lastPlayed)?record.lastPlayed:0};}
export function readWorldLibrary(storage){try{const raw=JSON.parse(storage.getItem(STORAGE)||'[]');return Array.isArray(raw)?raw.map(normalizeWorld).filter(Boolean).sort((a,b)=>b.lastPlayed-a.lastPlayed):[];}catch{return [];}}
export function writeWorld(storage,record){const normalized=normalizeWorld(record);if(!normalized)return false;try{const previous=readWorldLibrary(storage).filter(w=>w.id!==normalized.id);storage.setItem(STORAGE,JSON.stringify([normalized,...previous]));return true;}catch{return false;}}
