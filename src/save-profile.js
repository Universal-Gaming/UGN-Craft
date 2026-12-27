// Keep the old single-player keys intact. Online player progress is local to
// this device and room; it is not a server-authoritative inventory.
import {roomName} from './session.js';

export function saveProfile(params, hostname, seed, fallbackEndpoint='') {
  const discord=params.has('frame_id')&&hostname.endsWith('.discordsays.com');
  const endpoint=discord?'discord-activity':(params.get('server')||fallbackEndpoint);
  const online=Boolean(endpoint),room=online?roomName(params,seed):null;
  const scope=online?':online:'+encodeURIComponent(endpoint)+':'+encodeURIComponent(room):'';
  // Explicit browser rooms retain their existing world cache path. Discord
  // previously read the local seed cache, which could cross-contaminate rooms.
  const worldKey='ugncraft-world-v5:'+seed+(discord?':discord:'+encodeURIComponent(room):
    online?':online:'+encodeURIComponent(endpoint)+':'+encodeURIComponent(params.get('room')||'seed-'+seed):'');
  return {
    online,discord,room,worldKey,
    key(prefix,legacySeed=seed){return prefix+':'+legacySeed+scope;},
    checkpointKey:'ugncraft-checkpoint-v1:'+seed+':'+(params.get('mode')==='survival'?'survival':'creative')+scope
  };
}
