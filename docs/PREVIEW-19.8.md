# Preview 19.8 — Precision Slab Construction

## Shape-aware placement
- All 18 existing slab materials gain upper-half and joined-full placement states (36 hidden registry entries). No new items or recipes are necessary.
- Aim at the lower or upper portion of a vertical block face to choose the matching half in the adjacent cell. A top face places a lower slab above it; a bottom face places an upper slab below it.
- Aim at the exposed horizontal middle face of a matching half-slab to fill its missing half. You can also join matching complementary halves in the adjacent destination cell. A join consumes exactly one additional canonical slab. Different materials, occupied same halves, world boundaries and player-overlap are rejected.
- Preview and actual edits share the same raycast resolver. The preview depicts the actual half being added, with a Join label for a full slab. Upper and joined states use the original material; a joined slab physically behaves as a full cube.
- Mining an upper slab yields one original slab; mining a joined slab with an appropriate tool yields two. Normal mining restrictions remain in force. No hidden state name is a collectible item.

## Save and room compatibility
- Every Preview 19.7 registry entry (893) is byte-for-byte unchanged; terrain generation and existing saved lower slabs remain untouched.
- New states use the current name-keyed world save and backup format. Use Preview 19.8 or newer for worlds containing the new types.
- New slab placement states are local-world only, like directional construction. Hosted rooms retain the old lower-half/adjacent-cell placement rules, and the server source refuses hidden local states. This release requires no live backend restart or save migration.

## Verification
- 372 automated tests, including eight new slab-state tests: registry fidelity, aim/face rules, both same-cell joins, adjacent complementary joins, material mismatch and full-cell refusal, player collision and world boundaries, hosted isolation, canonical drops and named-world backup round trip.
- Frontend and backend bundle builds pass.
- Run `node scripts/verify-slab-construction.mjs /path/to/chromium` after building (requires playwright-core). The real-game browser fixture exercises desktop upper-half placement and save/reload, and mobile same-cell joining, save/reload, mining and canonical item recovery. Desktop pointer lock is simulated in headless Chromium.
