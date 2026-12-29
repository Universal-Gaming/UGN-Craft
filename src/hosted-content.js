// Additional terrain is negotiated separately from legacy protocol 108.
export const CONTENT_PACK=1;
export const hostedPresets=Object.freeze(['classic','wilds','vaults','homestead','riftlands','abyss','crownlands']);
export const hostedPreset=value=>hostedPresets.includes(value)?value:'classic';
export const needsContentPack=preset=>preset==='homestead'||preset==='riftlands'||preset==='abyss'||preset==='crownlands';
export function contentCompatible(preset,welcome){
 return !needsContentPack(preset)||(welcome.contentPack===CONTENT_PACK&&welcome.preset===preset&&welcome.snapshot===1);
}

// An older host sees only a fresh nonce room, not the real requested room.
// This prevents fallback-to-Classic from touching a saved room with the same name.
export function contentRoomFields(preset,room,nonce){
 return needsContentPack(preset)?{room:'pack1-'+nonce,contentRoom:room}:{room};
}
export function contentRoomName(preset,m){
 if(!needsContentPack(preset))return m.room;
 return typeof m.room==='string'&&/^pack1-[a-f0-9-]{36}$/.test(m.room)&&typeof m.contentRoom==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(m.contentRoom)?m.contentRoom:null;
}
