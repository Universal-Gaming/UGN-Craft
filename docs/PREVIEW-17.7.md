# Preview 17.7 — Nightwatch

- The survival HUD now identifies the most recent actual damage source and amount after armor, shield, and other existing modifiers. Shielded creature hits are distinguished from ordinary hits; hunger, falling, lava and drowning are labeled instead of showing an unexplained health decrease.
- Selecting a shield displays readiness and the existing two-second guard window, including a remaining-time meter. The display clears while menus are open and on respawn. No attack mechanics, shield multipliers, world save fields, server messages or credentials change. Hosted attacks currently report a generic creature source rather than a specific direction.
- Verification: 272 Node tests and production build. `node scripts/verify-nightwatch.mjs /path/to/chromium` ran a real touch survival encounter with a Strider: unguarded 4 HP damage, guarded 1.4 HP, countdown expiration, persisted health and no JS/graphics errors.
