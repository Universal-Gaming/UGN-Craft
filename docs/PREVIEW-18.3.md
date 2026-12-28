# Preview 18.3 — Signpost

Existing registered camp coordinates now appear as a built-in violet landmark in the Expedition atlas. Choose Track camp to center the map, replace the active navigation target intentionally and guide yourself back with the compass. Registration alone does not replace an existing waypoint. A dozen personal waypoint slots remain available, and stopping tracking does not remove the camp or personal pins.

The landmark represents the last registered camp, not a guarantee of a safe or still-existing bed; existing rest and respawn safety checks remain authoritative. If the recorded camp changes, an active camp target follows it; other targets remain untouched. Invalid legacy camp data cannot become a destination.

- 281 local tests pass; production build passes.
- Real mobile-viewport smoke registered a bed, retained the prior personal destination, explicitly tracked the camp, checked map position and route HUD, reloaded, and stopped tracking without changing personal pins.
- Uses existing bed and atlas records, no new save keys or backend changes.
