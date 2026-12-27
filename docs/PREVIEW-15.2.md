# UGN Craft Preview 15.2 — Trailcraft equipment

Survival Inventory → **Gear** opens the equipment loadout and maintenance
panel. Equip owned armor directly, swap pieces in the same slot, or unequip.
Protection is calculated from valid owned pieces; a deposited or otherwise
missing piece no longer remains in the active loadout.

For existing pickaxes, axes, shovels, hoes and swords, see remaining uses,
condition, and the exact cost of one repair. Spend one matching material to
restore up to 40% of a tool's maximum uses. Wooden tools accept owned planks;
stone tools need cobble; metal/gem tools use their corresponding material.
The original limits, item IDs, stock counts, and per-tool-type wear keys are
unchanged. Stacked tools still share the active tool's wear, not independent
serial-numbered durability. Relic weapons and armor do not gain new wear.
Warnings appear at low and critical condition and on breakage.

Field maintenance is personal, available from the Gear tab without a placed
station. Armor and repaired wear use the existing per-world or room inventory
keys; no backend/protocol or saved-world migration is required.

Validation: npm test (136 tests), production Vite build, isolated mobile
browser test (`node scripts/verify-gear.mjs /path/to/chromium`) validating
direct armor swaps, ownership, protection, exact repair costs, disabled
unaffordable repairs, updated hotbar condition and reload persistence.
