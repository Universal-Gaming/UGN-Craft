# Preview 17.1 — Meadowcraft

- Dandelions, poppies and cornflowers now have distinct original low-poly stems, leaves, angled petals and centers. Brown and red mushrooms use solid tiered caps and stems.
- Other non-crop foliage uses a three-plane radial silhouette; naturally generated plants gain deterministic rotation, width, height, tiny position variation and shade within their existing cell. Placed plants retain their standard pose; crops keep their original growing cross and stage scaling.
- Models are shared per species and remain inside the existing per-chunk instanced batches; ray targeting still maps to the canonical block position. No changes to world generation, collisions, registry, inventory, server protocol or save data.

Verification: 257 Node tests; production build; `scripts/verify-flora.mjs /path/to/chromium`. The WebGL gallery rendered five species (15 specimens) with 6 draws and 1,056 triangles including the ground. The isolated mobile game smoke targeted a real placed poppy, checked mining progress after the first tap, then mined it on the second tap and verified the actual stored terrain edit was null. No page errors.
