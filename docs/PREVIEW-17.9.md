# Preview 17.9 — Toolbelt

- The selected item has a readable name, stock quantity or remaining tool uses in the survival HUD. A 44px A/B control switches the two existing quick-bar layouts without opening inventory.
- Layout selection and reserved slots use exactly the previous quick-bar format; stock, armor and wear remain unchanged. Control clusters adapt when a narrow screen or enlarged touch controls approach the center. The switch is hidden during menus.
- Verification: 276 Node tests, production build, and `node scripts/verify-toolbelt.mjs /path/to/chromium` with actual touches: a worn Iron Pickaxe at 8%, Cobble count, A/B switching, exact stock and selected slot persistence, no overlap at 320 × 640, 390 × 844 and 844 × 390, and hidden under inventory.
