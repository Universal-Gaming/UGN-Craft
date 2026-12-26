export function roomName(params,seed){const raw=params.get('room')||params.get('instance_id')||'seed-'+seed;return raw.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,48)||'seed-'+seed}
export function guestName(value){return String(value||'Guest').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,32)||'Guest'}
