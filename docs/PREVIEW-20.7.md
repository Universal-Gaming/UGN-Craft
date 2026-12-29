# Preview 20.7 — Field Gardens

In local survival, plant crops on prepared farmland as usual. Aim a Water Bucket at a planted growing crop to water it. Watering advances the current growth cycle by up to 20 seconds, once per cycle, and returns an empty Bucket. It does not place water or grant extra produce. Ripe or already-watered crops reject repeat watering without using the bucket. Natural/untracked plants and other bucket interactions retain their existing behavior; crops need farmland underneath to be watered.

The existing crop target panel shows growth progress and watering status, and mobile controls distinguish Water from Pour and Harvest from Mine. The hoe continues to pick two produce and restart a 60-second growth cycle; mining a mature planted crop still yields three and removes it. Watering and hoe harvest stage the crop timer and inventory together, refuse observed stale or malformed saves, and restore previous stock bytes on synchronous second-key write failure. As with other paired browser saves, this is not a crash-atomic or cross-tab lock. The usual hoe wear applies after a successful harvest.

The existing per-world farm records gain only an optional `watered: true` flag. Legacy rows remain valid; named-world backup and restore retain watering status. No new item or block IDs, world generator changes, or server protocol. Hosted rooms retain previous crop interactions; the new guarded garden actions are intentionally local-only until shared crop timing and stock authority are supported by the server. Planting and destructive crop mining retain their existing pathways.

Validation: npm test; npm run build; node scripts/verify-field-gardens.mjs /path/to/chromium; node scripts/verify-field-rations.mjs /path/to/chromium.
