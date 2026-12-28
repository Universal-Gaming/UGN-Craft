# UGN Craft Preview 15.8 — Co-op Safeguard

Hosted worlds now wait for a room welcome before allowing gameplay, and pause gameplay if the connection is unavailable. The client retries with bounded backoff and supports an immediate manual retry. Stale player and creature representations are removed as soon as the room is lost. Actions rejected locally while disconnected are not queued or replayed. Block changes use a small rate gate and only server-echoed edits enter the hosted terrain cache.

Under the game menu, **Room connection** shows the current state, current peers and a copyable room code. Invite codes identify an exact room name, seed, generation preset and game mode, including older room names. Enter the code in the Worlds menu on the same server to join it; this is a room locator, not authentication or a private-room access control.

This is a client compatibility update for the existing protocol 108. Existing solo saves and hosted storage paths remain unchanged. Hosted inventory, personal chests and progress are still device-local. No server restart or credential changes are required. In-flight actions can still be rejected or lost if the server disconnects between send and receipt; the existing protocol has no full acknowledgment/snapshot completion or authoritative player inventory. No offline actions are replayed, and unacknowledged terrain changes are not written to the cache, but transient visual or inventory divergence remains possible. This update is not anti-cheat or account synchronization.

## Verification

- 161 automated tests passed, including room timeout, reconnect, stale callbacks, rate gating, and invite round trips.
- Production build passed.
- Mobile-sized Chromium smoke with a controlled WebSocket room verified touch placement before welcome, successful online placement with exactly one item consumed and server echo cached, roster and exact invite code, forced disconnect, action gating, reconnect, and invalid/valid invite-code joins.
- Two real WebSocket clients against an isolated local classic server agreed on mob damage, switch pulse and persisted edited terrain/damaged mob after a local test process restart.
- Device-native Discord authentication and a real two-phone activity still require player testing.
