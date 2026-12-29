# Preview 20.0 — Material Recall

- Aim at a block within normal reach and press **B**, middle-click with the pointer captured, or tap **Sample** on mobile. The current quick bar recalls the existing canonical material shortcut. If it is not assigned, it uses the selected empty slot or another empty slot; a completely full quick bar replaces only the selected shortcut and reports that replacement.
- Open directional doors and gates, upper and joined slabs, lit lamps and pressed switches/plates recall their public material names instead of inaccessible hidden states. Flowing liquids, temporary cooled basalt, vault caches and profile-disallowed catalog entries are refused. A creature that obscures the block prevents sampling.
- Survival requires the canonical item in the existing backpack. Sampling neither creates nor consumes inventory, edits terrain, grants XP, triggers mining, nor sends a server world-edit packet. Creative may choose a normal permitted catalog material. No block IDs, item IDs, world generation or save formats changed.
- The current bar is saved using the existing per-world shortcut format. Bar B is left intact until explicitly selected. While a room is synchronizing or an advanced construction receipt is pending, sampling waits. It is disabled during inventory, dialogs and death. Mobile uses UGN's central control strip, and touch layout reserves its width before positioning the thumb clusters.
- Frontend-only: the existing Preview 19.9 production backend supports the release without a restart. Inventory remains device-local; server-authoritative inventory is a separate milestone.

## Verification
- 383 automated tests. Includes canonical recall of all directional and slab states, rejection of temporary and inaccessible blocks, selection of existing and empty slots, full-bar replacement, invalid requests, and responsive touch layout tests.
- `npm run build` passes. `node scripts/verify-material-recall.mjs /path/to/chromium` exercises the actual desktop and mobile game with a saved joined slab, shortcut reuse, local persistence, unowned refusal and unchanged stock/terrain.
