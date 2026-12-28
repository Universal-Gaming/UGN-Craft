# Preview 17.6 — Gatherer

- Dropped blocks use the existing atlas material and inventory items use their original in-game icon on a small upright sprite, rather than an undifferentiated colored cube.
- Successful pickup produces a short visual flight and a compact, aggregated feed with quantities. A failed collection remains on the ground; appearance and animation never award a second item.
- The existing pickup radius, item counts, drop lifetime and overflow policy are unchanged. Feedback is local and transient; existing inventory serialization and the room protocol are unchanged.
- Verification: 269 Node tests, production build, and a real mobile WebGL/touch run in a temporary survival world using a Vault Cache. Five drops remained uncollected at range, were collected by walking, appeared in the feed, persisted with exact counts, and the feed expired without duplicate awards or graphics errors. Reproduce with `node scripts/verify-gatherer.mjs /path/to/chromium`.
