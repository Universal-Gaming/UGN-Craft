# Preview 16.3 — Wildlight

This frontend-only presentation pass makes the existing voxel world more
readable and visually cohesive on small screens. It does not import another
game's engine or assets.

- Cool moonlight and a raised, tinted ambient floor make outdoor night
  navigation more legible. The actual day clock and daylight curve used for
  creatures and survival are unchanged. Nights are deliberately dimmer than
  daylight. This is not a voxel light-propagation or cave-lighting rewrite.
- A camera-centered gradient sky, matching the existing terrain fog at its
  horizon, provides atmospheric depth on every quality setting. Twilight
  follows the sun and existing stars, auroral ribbons and weather remain.
  It adds a single simple sky mesh, not a new shadow pass.
- Original 16-pixel botanical sprites have different silhouettes for ferns,
  grass, bulbs, flowers, saplings, berries, mushrooms and crop types. Their
  transparent tiles, block IDs, planted positions, growth stages, shapes and
  interactions are unchanged.
- Finer turf pigment and smoothly interpolated moisture tints reduce large
  repeating patches of identical grass. Natural leaf crowns have subtle
  upper/under-canopy brightness variations in classic worlds. Player-placed
  grass and leaves keep their base color; the existing Wilds canopy palette
  remains intact. Tint is stored in existing instance buffers, with a bounded
  per-batch cache rather than additional object meshes.
- Half-texel atlas insets reduce the risk of adjacent material-cell sampling
  while preserving cube-face order and raycast normals.

The renderer, network protocol, server bundle, world generation, player
progress and save keys remain compatible with Preview 16.2. No backend
restart or saved-world migration is needed. All art is authored for UGN
Craft; no external voxel game art files are included.

## Verification

- `npm test` verifies the unchanged gameplay daylight, plant tile bounds
  and transparency, deterministic tint and atlas coordinate contracts, plus
  all existing gameplay tests.
- `npm run build -- --base=./` builds the production web client.
- `node scripts/verify-wildlight.mjs /path/to/chromium` opens the actual
  built WebGL client at saved day and night checkpoints on a 390×844
  touch viewport. It checks the frame loop, errors, viewport and inventory
  at night. Optional `UGN_LIGHT_CASE` selects day-low, night-low or night-high.
  Optional `UGN_UI_SHOTS` is a private screenshot directory. The software
  renderer is a compatibility test, not a phone FPS benchmark.
- An actual Discord Activity on a physical phone remains a distinct test.

Future presentation work: fluid surfaces, more organic canopy silhouettes,
voxel ambient occlusion and richer original wildlife animation.
