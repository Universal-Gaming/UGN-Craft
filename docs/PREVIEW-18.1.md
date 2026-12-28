# Preview 18.1 — Cacheline

The title still loads without creating the game renderer. When a world is opened, gameplay, voxel core and renderer arrive as separate content-addressed assets. This improves the chance of retaining engine downloads across gameplay-only updates while keeping each generated JavaScript file below Vite's default 500 KB chunk warning.

- Production build: gameplay ~312 KB, core ~176 KB, renderer ~328 KB (minified, before compression).
- The first full world launch still needs all three chunks; this is not a claim of smaller total first-launch downloads or universal cache hits.
- A controlled two-build test changed a gameplay-only label: the gameplay asset hash changed, while the engine files retained their exact hashes and bytes.
- Real Chromium mobile-viewport smoke tested the cold title with no world renderer or engine downloads, then opened an existing local saved world, fetched both engine chunks and retained the saved edits and options.
- All 278 automated tests passed. Production build passed.
- No save, protocol, credentials or backend changes. No physical-device performance benchmark is claimed.
