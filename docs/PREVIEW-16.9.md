# Preview 16.9 — Quickstart

- Open the same UGN Studios Single Player, Multiplayer and Options menu without starting a 3D renderer, loading game engine code, reading terrain saves or instantiating gameplay. The scene backdrop is a lightweight original seed-42 game screenshot.
- Enter a saved world or explicit world URL to load the full engine. A branded loading state stays until startup; failures offer retry and return to title while retaining Discord launch parameters.
- Graphics, sound, camera, touch layout and HUD preferences are device settings and carry into a launched world. Opening menus alone does not touch the existing save, checkpoint or previous seed history.
- No server update, protocol change, credentials or save schema change.

## Verification
- 250 node tests, production Vite build and `scripts/verify-quickstart.mjs /path/to/chromium`.
- Single local Chromium/SwiftShader mobile-viewport cold-start samples: 16.8 title appeared at 10,947 ms (two canvases); 16.9 at 775 ms (zero canvases, game JS bundle not requested). This is a software-rendered local measurement, not a physical-phone FPS or internet benchmark.
- Test uses an isolated browser, seeded local saved-world data, toggles graphics and sound, visits both world selectors and launches the existing saved world into WebGL; no page errors.
- The actual 3D game bundle is loaded only when a player chooses a world, and remains large; this is a title responsiveness improvement rather than a promise of faster terrain streaming.
