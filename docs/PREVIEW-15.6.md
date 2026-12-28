# UGN Craft Preview 15.6 — World Vault

A local save safety and portability update for UGN Studios' original voxel sandbox.

## Use it

1. Open **Single Player** from the title screen (or Worlds from the game menu).
2. Choose **Backup** next to a named world. Keep the `.ugnworld.json` file.
3. On the same or another device, open **Restore a world backup**, choose the file, review the seed, mode, generation and save-entry count, and select **Restore as new world**.
4. Start the restored world from the list. The source remains independent. **Copy** is still available for making a second world on the same device.

Backups contain the named world's metadata and explicit allowlisted save entries: edits, stock, gear wear, hotbars, chests/loot flags, farms, vitals, XP, creatures, checkpoints, exploration atlas and routes, objectives, build guides and milestones, fishing, trials and local cosmetic progression. No enumeration of browser storage, online room caches, Discord credentials or global settings. The original world ID is not included as an addressing field.

## Compatibility and limits

- Version 1 backups restore into new local world IDs with collision checks and rollback if storage writes fail. They do not overwrite existing worlds or change multiplayer server state.
- Maximum 8 MiB backup file and 4 million characters of raw save entries. The browser must have enough storage for the restored copy. Unknown/damaged entries will be rejected rather than partially imported. Backups are ordinary JSON, not encrypted, signed or a cloud save.
- This supports **named solo worlds**, not legacy anonymous seed saves or hosted multiplayer worlds. Certain in-flight actions (e.g. uncollected drops, smelting timers) are not persisted by the existing game and cannot be restored.
- Validated in a mobile-sized Chromium browser; Discord's embedded mobile file chooser and download behavior may differ. If unavailable there, use the standalone browser for worlds stored in that browser. Storage on the standalone site and Discord Activity may be isolated.
- No backend or database changes, no server restart.

## Verification

- `npm test`: backup/restore round trip for all allowlisted slots, unrelated-data exclusion, source independence, corrupt/oversized backup rejection, duplicate/unknown slot rejection, ID collision and quota rollback.
- `npm run build -- --base=./`: production Vite build.
- `node scripts/verify-world-vault.mjs /path/to/chromium`: phone viewport, touch download, invalid and valid file selection, restore under new ID, matching local stock/edits/XP, launch and reload. Requires local Playwright Core and Chromium as used by existing smoke scripts.
