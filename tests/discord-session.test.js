import test from 'node:test';
import assert from 'node:assert/strict';
import {issueDiscordSession,verifyDiscordSession} from '../server/discord-session.js';
import {activityProof,setActivityProof,observeActivityProof} from '../src/activity-identity.js';

test('Discord room credential is signed, bounded, expiring, and never includes OAuth tokens',()=>{
 const user={id:'123456789012345678',username:'Tester',global_name:'  Star Pilot  ',access_token:'do-not-include'};
 const key='server-only-secret',now=1_000_000;
 const ticket=issueDiscordSession(user,key,now);
 assert.ok(ticket);assert.deepEqual(verifyDiscordSession(ticket,key,now),{id:user.id,name:'Star Pilot'});
 assert.ok(!Buffer.from(ticket.split('.')[0],'base64url').toString().includes(user.access_token));
 assert.equal(verifyDiscordSession(ticket,'wrong-secret',now),null);
 assert.equal(verifyDiscordSession(ticket,key,now+2*60*60*1000),null);
 const fake=Buffer.from(JSON.stringify({v:1,sub:user.id,name:'Impersonator',exp:now+10000})).toString('base64url')+'.'+ticket.split('.')[1];
 assert.equal(verifyDiscordSession(fake,key,now),null);
 assert.equal(issueDiscordSession({...user,id:'fake'},key,now),null);
 assert.equal(verifyDiscordSession(ticket,null,now),null);
});
test('late Activity proof is delivered in-memory only and invalid values are rejected',()=>{
 const seen=[],off=observeActivityProof(ticket=>seen.push(ticket));
 assert.equal(activityProof(),null);assert.equal(setActivityProof('forged'),false);
 const ticket=issueDiscordSession({id:'123456789012345678',username:'Test'},'key');
 assert.equal(setActivityProof(ticket),true);assert.equal(activityProof(),ticket);
 assert.deepEqual(seen,[ticket]);off();setActivityProof(ticket);assert.deepEqual(seen,[ticket]);
});
