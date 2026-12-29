// Keep the old single-player keys intact. Online player progress is local to
// this device and room; it is not a server-authoritative inventory.
import {hostedPreset} from './hosted-content.js';
import {roomName} from './session.js';
import {validWorldId} from './world-library.js';

export function saveProfile(params, hostname, seed, fallbackEndpoint='') {
  const discord=params.has('frame_id')&&hostname.endsWith('.discordsays.com');
  const endpoint=params.get('play')==='local'?'':discord?'discord-activity':(params.get('server')||fallbackEndpoint);
  const online=Boolean(endpoint),room=online?roomName(params,seed):null;
  const worldId=online?null:validWorldId(params.get('world_id'));
  const hosted=online?hostedPreset(params.get('world_preset')):null;
  const vault=hosted==='vaults',homestead=hosted==='homestead',crownlands=hosted==='crownlands',riftlands=hosted==='riftlands'||crownlands,abyss=hosted==='abyss';
  const wild=vault||hosted==='wilds'||homestead||riftlands;
  const scope=online?':online:'+encodeURIComponent(endpoint)+':'+encodeURIComponent(room)+(crownlands?':crownlands':abyss?':abyss':riftlands?':riftlands':homestead?':homestead':vault?':vaults':wild?':wilds':''):worldId?':world:'+worldId:'';
  // Explicit browser rooms retain their existing world cache path. Discord
  // previously read the local seed cache, which could cross-contaminate rooms.
  const worldKey=(crownlands?'ugncraft-crownlands-v1:':abyss?'ugncraft-abyss-v1:':riftlands?'ugncraft-riftlands-v1:':homestead?'ugncraft-homestead-v1:':vault?'ugncraft-vaults-v1:':wild?'ugncraft-wilds-v1:':'ugncraft-world-v5:')+seed+(online&&discord?':discord:'+encodeURIComponent(room):
    online?':online:'+encodeURIComponent(endpoint)+':'+encodeURIComponent(params.get('room')||'seed-'+seed):scope);
  return {
    online,discord,room,worldKey,worldId,wild,vault,homestead,riftlands,crownlands,abyss,hostedPreset:hosted,
    key(prefix,legacySeed=seed){return prefix+':'+legacySeed+scope;},
    checkpointKey:'ugncraft-checkpoint-v1:'+seed+':'+(params.get('mode')==='survival'?'survival':'creative')+scope
  };
}
