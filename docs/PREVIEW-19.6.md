# Preview 19.6 — Deep Survey

## Cavern exploration

- Existing Underdeep worlds now contain discoverable named natural chambers, derived from the original cave field and seed without placing or replacing blocks. A chamber must have a solid natural floor, room to stand and several clear adjacent cells beneath rock. Surveying verifies the actual loaded terrain and line of sight. Each chunk contains at most one eligible chamber.
- Nearby uncharted-cavern hints guide players underground when no active route or return-trail notice is displayed. Reach the chamber to receive 15 XP (upper grotto) or 25 XP (deep chamber); every third unique site grants 45 XP instead. Rewards require Survival and active gameplay. Creative can still chart sites.
- The Expedition atlas records each site's position and elevation, lists purple diamond markers and supports depth-aware tracking. Up to 128 sites are retained per named world. Returning to a charted chamber does not award XP again. The data travels with existing atlas saves and world backups.
- No changes to generation, block IDs, existing inventories, server protocol, or player-built terrain. Cave survey is restricted to Underdeep in single-player. The atlas is still a surface map with depth-aware points, not a three-dimensional cave minimap. Hints indicate proximity, not a guaranteed navigable route.

## Building

- Hold the right mouse button after successful block placement to place continuously (530 ms initial delay, then 180 ms). Desktop mining remains unchanged.
- On touch, a continued block placement uses the actual raycast and stops if it fails or becomes a station, creature, water or other interaction. Normal single-press interaction behavior is unchanged, as are shield and ranged holds. Repeats cancel on release, changed or depleted selection, dialog, invalid target or desktop pointer-lock loss.
- Hold Edge/Ctrl to deliberately place against an interactive block without activating it.

## Verification

- 357 automated tests; includes natural safe chamber positions, one-time XP, reload, bounds, disabled modes, invalid saves, hint state and repeat command safety. Frontend and backend bundle builds pass.
- Mobile real-game fixture: a natural cavern in seed 42, underground XP, atlas pin, elevation and tracking, and reload without duplicate XP.
- Real-game desktop and mobile placement fixtures each placed three blocks during a hold, debited exactly three items, persisted the edits and stopped after release. Desktop pointer lock was simulated in headless Chromium.
- Run `node scripts/verify-deep-survey.mjs /path/to/chromium` and `node scripts/verify-placement-repeat.mjs /path/to/chromium` after building (requires playwright-core).
- Frontend-only deployment. Hosted creature AI from Preview 19.3 still requires its separate production backend update.
