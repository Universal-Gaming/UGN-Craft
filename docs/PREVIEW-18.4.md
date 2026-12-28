# Preview 18.4 — Lightwright

Six original UGN lamp forms replace plain torch and lantern geometry: Torch, Wisp Torch, Flux Torch, Lantern, Wisp Lantern and Stellar Lantern. Luminous cores emit independently of frame shading using a per-vertex glow attribute; existing point lights, block IDs, recipes, save keys, handling and protocol are unchanged. The silhouettes also render as matching icons, first-person held blocks and pickups.

- 282 automated tests and production build passed.
- Actual dark WebGL gallery rendered each of the six glowing cores without shader errors, with two draw calls including a plinth and 84–228 triangles per specimen.
- Real mobile-viewport night world placed a lantern in the correct saved cell, reduced its carried quantity from 2 to 1 and targeted the actual new geometry. No page/shader errors.
- This is a visual improvement, not a new light-propagation solver.
