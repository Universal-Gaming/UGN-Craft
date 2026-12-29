# Preview 20.2 — Armor Integrity

Survival armor has an original UGN field-integrity rating. Fully maintained armor has the same protection as in previous releases. Combat impacts (after guard and perk modifiers, before armor reduction) and non-void hard landings reduce integrity of the equipped, owned pieces. Worn pieces gradually provide less protection, down to half their original rating at zero integrity. Armor never disappears from a wear event. Hunger, drowning and lava are unchanged.

In Inventory → Gear, each armor piece now shows its condition and repair cost, and the loadout summary shows actual protection versus the maintained maximum. One matching material restores up to 40% integrity; the tool maintenance system remains separate. Armor repair checks ownership, materials, and persisted stock before writing. Failed writes attempt to roll back exact old bytes; there is no cross-tab or crash-proof transaction guarantee.

Existing armor starts at full condition and existing tool-wear keys are unchanged. The new optional per-world integrity key is included in named-world copy, export and restore; prior backup files remain valid. Integrity is tracked per armor name, per personal world/room profile (not individual copies or a server-side item instance). Swapping or depositing armor does not reset its condition in that profile. The server is unchanged.

Validation: npm test; npm run build; node scripts/verify-armor-integrity.mjs /path/to/chromium.
