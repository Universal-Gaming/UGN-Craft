# UGN Craft Preview 16.0 — Wayfarer Storage

In Survival, face a placed chest with an empty selected slot and use **Place**
(or the desktop interact control). Wayfarer storage shows two sources: Chest
and Backpack. Select a source, search by display name or legacy name, and
sort by name or largest stack. Tap a stack to transfer 1, 8, 64 or all of that
stack. Each row shows its actual available quantity and selected transfer
amount. The interface uses the existing UGN palette and touch-sized controls.

**Take all** withdraws every stored stack. **Deposit matching** deposits
backpack item types already present in the chest; it does not deposit items of
other types. Bulk actions apply regardless of the search filter. Unknown
legacy item names remain visible with a fallback icon and their counts are
preserved. A mined chest recovers its entire contents into personal storage,
rather than looping once per item. Mining stops if that recovery cannot be
saved. Moving or recovering stored items does not mint new collection progress.

## Save safety and deployment

- Existing chest, inventory and loot-claim keys and formats are unchanged.
- Transfers prepare both maps, validate integer counts and stage both storage
  writes before updating live quantities. Synchronous storage write failures
  restore the original bytes; a rollback failure locks further chest actions
  for that session. A damaged chest save is left untouched.
- A generated cache reward and its one-time claim are also staged together.
  A failed claim cannot silently award a second roll on retry.
- Chests remain **personal to the device/world or room**, not shared server
  inventories. The two-key rollback handles synchronous browser errors, not
  sudden power loss, browser termination mid-write or concurrent tabs changing
  the same named world. Use one active tab per world and World Vault for backups.
- No server deployment, protocol change, credential edit or restart is required.
  No world schema migration is needed.

## Verification

Automated storage tests cover conservation, overflows, duplicate requests,
rollback of old and newly-created keys, invalid legacy saves, repeat cache
claims and safe mining recovery. The production mobile smoke
(`node scripts/verify-wayfarer-storage.mjs /path/to/chromium`) uses an isolated
fixture and touches real in-game chest controls, including a simulated quota
failure, restart/reopen, and portrait/landscape layout checks.

For slower software-rendered test environments, run the same smoke as two
independently seeded phases using `--transfers` and `--recovery`. The recovery
phase checks compact layouts, actual world reload and chest mining.
