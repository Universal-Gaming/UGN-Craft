# Preview 19.0 — Weatherfront

UGN regional fronts now derive from the existing seed, day phase and coordinates. Plains and forest get rain, cold regions snow, arid regions dust squalls; the original UGN environments feature prism flurries, spore blooms, Tideglass showers and ember drift. The HUD shows the current conditions and nearby weather changes smoothly through the existing midnight wrap.

- Rain uses angled streaks; other fronts use a shared particle pool. Only one weather draw is active, with quality caps of 56/112/192 particles and intensity-dependent counts.
- The camera's vertical shelter column, including tall roofs through the checkpoint ceiling, suppresses precipitation. Being submerged suppresses it too. This is camera-local weather, not full per-particle collision or a fluid simulation.
- Weather is a visual layer only. No effects on crop timers, hunger, combat, terrain generation, inventory, persistence, protocol, or the multiplayer server.
- Local automated checks: 314 tests passed; production build passed.
- Mobile-viewport verification: `node scripts/verify-weatherfront.mjs /path/to/chromium` (requires playwright-core). The fixture opens isolated local worlds in rain, sheltered rain and clear weather, checks the HUD and captures optional screenshots.
