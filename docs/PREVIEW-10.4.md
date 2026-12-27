# Preview 10.4 — World continuity and gameplay feedback

This development milestone keeps the existing generator, block catalog, Discord OAuth, WebSocket protocol, and server world files intact.

## What's new

- Single-player creative and survival checkpoints restore a validated position, camera direction and time of day. Survival only saves a safe, supported position; it skips airborne, blocked, submerged and dead states. Checkpoints are local to the browser/device and separate by seed and mode. Respawning loads the destination chunks before moving a player.
- Hosted-room player state is scoped by seed, connection and room. Discord instances use a distinct world-edit cache rather than the single-player cache. Browser multiplayer retains existing explicit-room world cache keys. Old shared inventory/state keys remain intact; new online profiles intentionally start separately rather than copying progress from an unrelated world.
- A Pause menu (P on keyboard, or the Pause button) offers resume and the Worlds menu. Local survival simulation stops advancing while a game menu is open; online games retain an active connection.
- A targeted block label and mining progress indicator show mining feedback, including unbreakable blocks. Changing the targeted block resets partial mining.

## Test

Run `npm install`, `npm test` and `npm run build -- --base=./`. Before publishing, test creative flight, survival (mining and respawn), local checkpoint reload away from the origin, two hosted rooms with the same seed, and two Discord activity participants on desktop and mobile.

## Next milestones

1. A guided survival start and improved inventory/crafting navigation.
2. Original environment detail, biome variation, resource balance and progression.
3. Multiplayer authoritative inventory, secure verified Discord identity and shared world lifecycle.
4. Mobile control refinements and frame-time profiling on real devices.
5. Native Discord invitations and optional social integrations, with player consent where required.

Online player inventories, XP, chests and vitals are still device-local. The server's persistent block edits are unchanged; this is not yet a production-secure multiplayer economy. The Discord Activity client and mobile devices still require hands-on testing.
