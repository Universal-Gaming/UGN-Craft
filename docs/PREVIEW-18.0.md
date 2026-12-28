# Preview 18.0 — Waystation

- Resting at a bed now validates actual clearance and fluid state, registers a safe camp in the existing bed-spawn array, and gives clear feedback. An obstructed bed preserves the previous camp.
- Solo resting retains the previous night-to-dawn behavior and immediately saves the player checkpoint. Hosted resting registers the local spawn without claiming to change the server clock. Respawn rechecks the bed and surrounding collision/fluid state; removed or unsafe beds fall back to world spawn.
- The bed format, clocks, inventory, terrain data and server protocol are unchanged. Verification: 278 automated tests, production build and `node scripts/verify-waystation.mjs /path/to/chromium`: actual mobile clear bed saved the legacy camp and dawn, blocked bed preserved old camp and night, no graphics/JS errors.
