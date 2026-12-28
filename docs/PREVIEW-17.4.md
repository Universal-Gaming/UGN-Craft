# Preview 17.4 — Tidewalker

- Use the rendered water and lava surface height for head immersion, water movement and fluid contact damage. An eye above a recessed water surface is dry. Idle swimmers gently rise while submerged, then float with their head above water; Jump/Swim up and Edge/Dive still override the vertical movement.
- The mobile movement controls change to Swim up and Dive only while swimming. They return to normal when leaving the water.
- Water and lava have distinct underwater fog and close-range directional/ambient lighting tones. Hide above-water sky details while immersed; restore the exact normal graphics fog and lighting on exit. No new postprocessing, textures, save fields, network messages or fluid solver changes.

Verification: 263 Node tests and production build. `scripts/verify-tidewalker.mjs /path/to/chromium` exercises a real isolated mobile survival pool: joystick movement into water, Dive until loss of air, Swim up until air is restored. The final lighting polish is covered by the focused lighting regression test.
