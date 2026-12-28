# Verdant (19.1 candidate)

This draft is stacked on the Cavernlight candidate. Design and geometry are original UGN voxel art, not imported assets. All 40 currently registered plant-shaped blocks receive cell-bounded colored geometry. Plant identity, edits, crop stages, harvest behavior and saves remain unchanged. The world, held block, drop and inventory icon use the shared geometry; icons are rasterized and cached using a small canvas, with no additional WebGL context.

## Validation

- Per-species bounds, finite normals, 120-triangle ceiling, cache behavior and existing deterministic pose tests.
- Independent Chromium/WebGL gallery: 40 visible silhouettes, 40 2D icons, cached icon identity, pickup geometry and exactly-once collection.
- Existing actual mobile Poppy mining regression replays against the production build.
- The live game is not changed by this draft. Verify physical mobile device, Discord and release before publication.
