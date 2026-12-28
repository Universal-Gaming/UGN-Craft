# UGN Craft Preview 15.9 — Room Integrity

## Player experience
- Updated clients negotiate a full terrain snapshot with updated servers. The HUD says **Synchronizing terrain** and gameplay remains paused until the final validated frame.
- A reconnect replaces stale cached terrain with the exact completed server edit map, restores procedural terrain for entries absent from the server, and reconciles outstanding optimistic edits. Air/null is distinct from a removed edit entry. Shared world data is never overwritten by an incomplete snapshot.
- A rejected edit requests a fresh snapshot rather than replaying the action. Movement, item use and terrain actions remain gated while synchronizing.
- Existing protocol 108 clients and servers still connect. Legacy servers do not negotiate snapshots, so they retain the 15.8 fallback behavior.

## Server integrity
The negotiated snapshot is limited to the existing 20,000 edit cap, with 128 edits per frame, a 30-second transfer inactivity timeout and a two-minute maximum total transfer. A bounded send queue sends the full replay in order, including for legacy clients. Edits are persisted by temp-file replacement before broadcasting; a failed write rolls back the in-memory map and disconnects the sender without announcing an accepted edit. Malformed or unreadable saved files fail closed and are never replaced with empty worlds. Existing valid saves have no schema migration. Old unrecognized block names are preserved on disk and ignored by clients without that block; new edits require canonical coordinates and known block names.

This does not provide authoritative inventory, item refunds, or transactional server-side gameplay. A failed placement can still have consumed a device-local item. The client reconciles terrain, not inventory, and does not replay offline actions. If a server has invalid legacy data, it must be inspected and repaired from a verified backup by the operator, not reset automatically. Atomic rename does not promise power-loss durability.

## Deployment
Requires a matching backend update for full snapshot support. The client is backward compatible, but the feature must not be represented as live until the game client is deployed and the backend's `/health` reports `terrainSnapshot: 1` and a negotiated join succeeds. Back up server code and saves before a controlled restart. For the existing Pterodactyl installation, use `npm run build:server` to create the self-contained Node 22 ESM bundle at `dist-server/index.js`. It includes the updated terrain persistence, registry and habitat code, and uses the installation's existing `server/discord-auth.js` and `ws` package. Replace only `server/index.js`, retain its original as a rollback copy, and leave `.env`, startup settings and world files unchanged. Run `node scripts/preflight-world-saves.mjs /path/to/copied/worlds` against a checked backup, not the live directory. The preflight detects corrupt/oversized data and unfinished writes without rewriting anything; old population files without `clears` are supported. After deployment verify health, negotiated join and the matching Pages deployment. No credentials, saved-world files or production server settings are included in this PR.

## Verification
- 171 unit tests, including 20,000-entry reconstruction, invalid and incomplete snapshots, legacy fallback, timeout, edit rate gates, cache reconciliation and rollback on write failure.
- Real WebSocket smoke: full 20,000 entry snapshot, legacy replay, explicit cap rejection, disk write failure, corrupted data untouched, server remains available to other rooms.
- Mobile Chromium: snapshot gate, complete replacement of stale cache, reconnect without offline edits, explicit rejection/resync; legacy room invite/reconnect smoke.
- Two-client real server classic and wilds: shared mob damage and switch pulse, persistence through isolated local test process restart.
- Real Discord-native sign-in and production two-device activity play are not verified by these tests.

## Live connection check
The standalone `/connection-check.html` page verifies a live WebSocket welcome and completed empty terrain snapshot without WebGL, Discord OAuth, or a write to any saved world. It uses a unique temporary classic guest room, omits the population protocol, sends no movement or edits, and closes the connection on success or timeout. It does not replace a real two-player Discord Activity test.
