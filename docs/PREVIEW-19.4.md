# Preview 19.4 — Quarrycraft

- Each valid mining hit now sheds original, material-colored voxel chips from the actual surface intersection. Final breaks produce a broader burst. A shared instanced mesh bounds cosmetic fragments at 96, avoiding per-particle draw calls and shadow rendering.
- Stone, wood, soil, plants, glass and liquid use distinct short synthesized impact sounds; the existing Sound toggle still applies.
- First-person pickaxes, axes, shovels, hoes, swords and bare hands use separate contact and recovery gestures. Right-click/use has a smaller gesture, with existing shield and handedness behavior preserved.
- Desktop primary button hold repeats mining at the existing mobile cadence; release, pointer unlock, loss of focus, menu opening, selection changes and failed mining stop the repeat. A repeat never intentionally attacks a creature.
- Existing hardness, ore protection, drop quantities, durability and save formats are unchanged. Effects are client-side, including in hosted rooms; no server restart is required for these changes. Preview 19.3's hosted wildlife AI still requires its backend update.
- Verification: 344 automated tests, production frontend build and server bundle. The real mobile survival fixture confirms half-complete crack progress after one iron pickaxe hit, exactly one cobble collected after the second hit and persisted block removal.
- Repeat gameplay checks with `node scripts/verify-mining-impact.mjs /path/to/chromium` after a client build (requires playwright-core).
