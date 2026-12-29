# Preview 21.0 — Reed Skiff

Craft a portable Reed Skiff using six matching wooden planks, two sticks and one string. This first transport feature is available in solo Survival. Select the skiff, aim at nearby exposed water and use Launch. The hull needs a clear, level water footprint and the rider must have a clear path onto it. It cannot cross land, lava, blocked cells, unloaded chunks, waterfalls or world borders.

Row with the normal WASD or mobile joystick controls at up to 7.2 blocks per simulated second, with acceleration and braking. The vessel turns with motion and uses an original timber/reed hull with animated paddles. Switch to a fishing rod or other equipment while aboard. Use Pack with the skiff selected, tap Pack skiff in the HUD, or press G to dock onto reachable dry land. If there is no safe nearby landing, pack the portable craft and swim. The skiff remains one normal inventory item; mounting and packing cannot create extra copies. If its water or ownership changes, the vessel is packed automatically.

Afloat checkpoints have an optional `skiff: true` flag; old checkpoints are unchanged. Reload resumes a valid afloat position only when the skiff is still owned and the water footprint and rider clearance are valid. Packing clears the afloat marker and docking writes a normal dry checkpoint. If the player packs in open water and later reloads before reaching land, ordinary safe-spawn fallback may apply. Existing backup/restore retains the optional flag and item.

No new server messages or backend deployment; the skiff recipe and catalog item are restricted to solo Survival. Mounted craft are not multiplayer entities. No voxel IDs changed. Existing multiplayer worlds and backend remain untouched.

Validation: npm test; npm run build; node scripts/verify-reed-skiff.mjs /path/to/chromium.
