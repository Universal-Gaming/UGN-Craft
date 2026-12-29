# Preview 20.9 — Tidewatch

Waterways now contain small, original voxel fish shoals rendered as one instanced mesh with a graphics-quality-dependent cap of 6, 10 or 14 fish. A bounded search samples nearby loaded water; fish swim within water, turn near blocked cells and disappear if their water is removed or the player leaves. They are ambient visual wildlife, not nettable/combat targets. The existing two Tidecast catches remain the actual fishing rewards.

Select a fishing rod and aim at an exposed water surface to see its habitat and relative catch likelihood. Shallows favor River Trout, Deepwater favors Silverfin, and Open pool is evenly split. The same water access check applies on cast, continuously while waiting, and on reel. A submerged player, a blocked line, an out-of-range float, or a changed habitat cannot produce a catch from that line. Existing bite timing, catch probabilities, journal records and inventory behavior remain unchanged. The active fishing panel takes priority over the ordinary target panel.

While submerged, the in-game HUD shows the approximate distance to the surface directly above, or warns about a covered water column. Nearby ambient fish counts are displayed when present. The surface reading is bounded to 16 blocks and is not a pathfinding promise; continue using air, Dive and Swim up controls.

No new saved records, item/block IDs, server messages, game terrain, or backend restart. Both standalone and hosted clients can display the ambient shoals and use the personal Tidecast improvements; shoals are not synchronized entity populations. Existing worlds and journals remain compatible.

Validation: npm test; npm run build; node scripts/verify-tidecast.mjs /path/to/chromium; node scripts/verify-tidewalker.mjs /path/to/chromium.
