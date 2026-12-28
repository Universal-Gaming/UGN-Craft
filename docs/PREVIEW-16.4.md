# Preview 16.4 — Living Forms

- Original articulated shardborn Strider, Skitter and Sentinel: layered armor, emissive details and independent winding-up poses.
- Six wildlife forms: Cow, Pig, Sheep, Chicken, Glintback and Bristlewing. Each has differentiated silhouettes, color accents and articulated appendages; existing regional wildlife and dungeon guardians are retained.
- Immutable color geometry and materials are compiled once per species; independently animated bones batch the geometry. Baby scaling and existing aim selection continue to work.
- No creature IDs, combat authority, save keys, world generation, server protocol or credentials changed. This is a client visual improvement rather than a new AI simulation.
- Tests cover all nine forms, geometry sharing, draw budgets, animation, hit picking and fallback. Browser gallery smoke: `node scripts/verify-creature-forms.mjs /path/to/chromium` (Playwright Core required in the test environment).
