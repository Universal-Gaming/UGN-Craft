# Preview 20.4 — Prospector’s Chart

Survival players can deliberately mark an exposed ore or obsidian by aiming at it and pressing V or tapping Survey. The action uses a fresh live scene raycast, has the same eight-block aim range, cannot survey through another block or creature, and requires a ready hosted room. It does not scan seeded or unloaded terrain, change the ore distribution, grant loot or award XP.

Open the Expedition atlas and expand Prospector’s chart to filter recorded deposits, see the exact coordinates (including depth), and review the minimum pickaxe and expected drop from the existing mining rule. Amber squares mark these last-seen locations. Track a note using the existing compass/vertical directions, or forget it. Notes are capped at 64; a full chart never silently evicts earlier marks. Mining or observing a changed marked block clears that note and its tracked target; confirmed incoming terrain edits also invalidate affected notes. The compass does not provide a safe path or guarantee that a deposit still exists.

Notes are personal per-world or per-room browser data. They extend the existing atlas save, so named-world copy, export and restore include them. Old atlas saves remain valid. No server state, protocol, content IDs, mining balance, or world generation changes.

Validation: npm test; npm run build; node scripts/verify-prospector.mjs /path/to/chromium.
