# Preview 19.1 — Field Rations

- Explicit food and reserve values for 30 edible items and drinks, including regional meals. Prepared foods provide more expedition endurance than raw ingredients. Inventory and the selected toolbelt item show these values.
- Up to eight food-reserve points buffer natural hunger drain. Reserve scales with the amount of food actually restored, persists in the existing vitals save, and resets on respawn. Old saves start with zero reserve.
- Drinking returns an empty vessel; consumption validates both input and returned item before changing stock. Full-food protection avoids accidental waste.
- Context-sensitive touch use distinguishes planting or feeding from eating. Blocked planting does not consume food.
- Existing world, room, and protocol formats remain unchanged. Vitals are client-local, not newly server-authoritative. No backend restart is required.
- Verification: 320 automated tests passed. Production build passed. Actual Chromium WebGL gameplay at a mobile viewport verified eating, nutrition labels, drinking, empty vessel return, full-food protection, survival save/reload, and planting without granting nutrition; no page or console errors observed in these fixtures.
- Repeat the mobile test with `node scripts/verify-field-rations.mjs /path/to/chromium` after building the frontend (requires playwright-core).
