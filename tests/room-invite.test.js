import test from 'node:test';import assert from 'node:assert/strict';
import {roomInvite,readRoomInvite} from '../src/room-invite.js';
test('room code preserves exact legacy room name, seed, mode and preset without URL/auth data',()=>{
 const room={room:'activity_123-old-42',seed:-42,preset:'vaults',mode:'survival',url:'https://discord.com?token=not-a-real-token',name:'guest'};
 const code=roomInvite(room);
 assert.equal(code,'UGN1|activity_123-old-42|-42|vaults|survival');
 assert.deepEqual(readRoomInvite(' '+code+' '),{room:room.room,seed:-42,preset:'vaults',mode:'survival'});
 assert.equal(readRoomInvite(roomInvite({room:'seed-0',seed:0,preset:'classic',mode:'creative'})).seed,0);
});
test('malformed, ambiguous or injected descriptors cannot launch a room',()=>{
 for(const code of ['UGN1|../secret|0|classic|survival','UGN1|room|01|classic|survival','UGN1|room|2.1|classic|survival','UGN1|room|1e5|classic|survival','UGN1|room|9007199254740992|classic|survival','UGN1|room|0|living|survival','UGN1|room|0|classic|spectator','UGN1|room|0|classic|survival|extra','https://example.test','UGN1|room||classic|survival'])assert.equal(readRoomInvite(code),null,code);
 assert.equal(roomInvite({room:'a'.repeat(49),seed:42,preset:'classic',mode:'survival'}),null);
});
