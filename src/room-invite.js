// Plain-text invite descriptor. Never embed Activity frame/session identifiers
// other than the already-public room name, OAuth tokens, URL or player name.
import {hostedPresets} from './hosted-content.js';
const rooms=/^[a-zA-Z0-9_-]{1,48}$/;
const presets=new Set(hostedPresets),modes=new Set(['creative','survival']);
export function roomInvite({room,seed,preset,mode}){
 if(typeof room!=='string'||!rooms.test(room)||!Number.isSafeInteger(seed)||!presets.has(preset)||!modes.has(mode))return null;
 return ['UGN1',room,String(seed),preset,mode].join('|');
}
export function readRoomInvite(code){
 if(typeof code!=='string'||code.length>120)return null;
 const [version,room,number,preset,mode,...extra]=code.trim().split('|');
 if(version!=='UGN1'||extra.length||!number||! /^-?\d+$/.test(number))return null;
 const seed=Number(number);
 const value={room,seed,preset,mode};
 return roomInvite(value)===code.trim()?value:null;
}
