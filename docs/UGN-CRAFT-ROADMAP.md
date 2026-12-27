# UGN Craft — original game production roadmap

Vision: a cross-device voxel survival and creative sandbox with original UGN Studios art, atmospheric world exploration, compelling self-directed building, and repeatable co-op experiences. Existing code and compatibility keys are the starting point, not a target to reproduce other games' content.

## Release milestones
1. **World Gate and Aurora Frontier**: title, solo/hosted modes, settings, named saves, world presets, survival journal, original themed resources and creatures. Test on desktop, mobile and Discord.
2. **Living Frontier**: audit every legacy catalog entry (asset provenance, names, iconography, gameplay); unique creature rigs and AI, more region-specific flora, harvest and regrowth, weather and season events, fluid/terrain performance, original structures with treasure and discovery.
3. **Survival Depth**: predictable inventory transactions, tool and armor progression, station production queues, cooking and farming chains, useful loot, exploration achievements and repeatable world challenges. Quality gates for each gameplay chain.
4. **Co-op Worlds**: authenticated server-controlled world state and inventories, authoritative combat/creatures/drops, invitations, permissions, reliable reconnect, version handshake, server backups, world export, moderation and abuse resistance.
5. **Creator Era**: creative building tools, palettes, blueprint import/export, original adventure events and cosmetics earned by play. Low-end mobile optimization, access options, localization and polish.
6. **Studio Release**: sustained multiplayer soak tests, save migration and restore rehearsal, privacy and moderation, player onboarding, retention study, official storefront compliance and server-verified non-power cosmetics. No pay-to-win.

## Content standards
- Original UGN silhouettes, palettes, names, models, UI, sounds and world structures.
- Keep stable numeric IDs and name-key compatibility. Retire or alias legacy references with an explicit save migration; do not silently delete worlds or items.
- Every added item must have an obtainable path, purpose, icon/texture, inventory integration, and where appropriate crafting, drop, placement, collision and synchronization checks.
- Do not sell anything until verified entitlement ownership, purchase/refund handling, platform compliance and actual multiplayer authority exist.
