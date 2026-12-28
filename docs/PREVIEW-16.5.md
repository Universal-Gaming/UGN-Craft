# Preview 16.5 — Tideglass

- Connected source and flowing water/lava surfaces share world-space UVs, with hidden internal faces, visible side walls and a slightly recessed open surface on each liquid.
- Water ripples and lava bands move with the world clock; original procedural materials, no external textures. Water is translucent and lava is luminous.
- One geometry per liquid type per chunk rather than a mesh per block or per side variant. Geometry is released during chunk eviction and rebuilding.
- Existing mining/placement code still receives the original cell index when raycasting; the fluid solver, block IDs, physics, buckets, world saves and room protocol are unchanged. This update changes presentation only (not fluid depth simulation).
- Unit checks cover boundaries, buried cells, exact axis normals and picks, disposal, deterministic texture pixels and animation. Optional local WebGL fixture: `node scripts/verify-fluid-visual.mjs /path/to/chromium` with Playwright Core available.
