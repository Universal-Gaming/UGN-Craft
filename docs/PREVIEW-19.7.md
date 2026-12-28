# Preview 19.7 — Directional Construction

## Building controls

- Stairs, doors, fence gates and trapdoors automatically face the closest cardinal direction of the camera in local worlds. Press R or tap the direction control above the hotbar to cycle Auto, North, West, South and East. A locked direction stays fixed while looking around until Auto is selected; it is session-only.
- Placement ghosts show the actual rotated shape. The target label reports the direction. The rotation control only appears when a compatible block is selected during active local gameplay.
- Four directional states are available for each of 18 stair styles and 12 wood families of doors, gates and trapdoors, including corresponding open states. These 360 internal registry variants reuse the canonical textures, stack, recipe and mining drop. They are not additional creative inventory items.
- Rotated stair steps match the geometry; closed panels use narrow collision bounds. Fence rails connect to the actual gate axis. Manual and circuit-driven opening preserve orientation. Doors are still the original one-cell-height design; open panels remain walk-through. Upper and corner stairs are not part of this update.

## Compatibility

- The original 533 registry entries and IDs are unchanged. Existing generated terrain and legacy placed blocks are not modified. New blocks save their exact name in the existing world edit format and are included in world backups. Use Preview 19.7 or newer to load worlds containing new directional states.
- Hosted rooms continue to use legacy fixed-orientation placements; the server source rejects the new local-only variants until a coordinated protocol update. No production backend restart or world migration is required for this frontend release.

## Verification

- 364 automated tests, including registry fidelity, geometry/physics agreement, gate connections, open/close circuits, canonical drops, hosted-room rejection and backup restoration. Frontend and backend bundles build successfully.
- Run the real-game fixture after building: `node scripts/verify-build-direction.mjs /path/to/chromium` (requires playwright-core). Desktop pointer lock is simulated in headless Chromium. The fixture checks camera-facing stairs, keyboard/touch rotation, directional previews, saved edits, single-item consumption and directional door operation through reload.
