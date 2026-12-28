# Preview 17.8 — Skyscape

- Seed-driven original cloud banks use layered stepped forms, face shading, and warm twilight colors. All banks render through one instanced batch with at most 168 puffs, distance culling, and throttled matrix updates.
- Cloud fog extends beyond terrain fog, bounded by the camera clip range; immersion still hides the clouds. The entire bank wraps together at long-distance boundaries. No terrain generation, weather simulation, world clocks, saved data, or server protocol change.
- Verification: 274 Node tests and production build. `node scripts/verify-skyscape.mjs /path/to/chromium` rendered two real WebGL sky fixtures (146 puffs, 2/3 whole sky draws and 2,280 triangles in daylight/twilight) and a real 390 × 844 mobile world on low graphics with visible clouds and no graphics/JS errors. The software-rendered test is not a physical-phone FPS benchmark.
