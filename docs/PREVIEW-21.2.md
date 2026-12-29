# Preview 21.2 — Trail Planner

Open the Expedition atlas and expand Expedition circuit. Existing personal waypoints and current-location stops still work. A registered camp can also be added directly when available; the saved itinerary contains a snapshot, not a live link to a subsequently moved bed.

- Optimize route reorders a draft (2–8 unique stops) to minimize its three-dimensional straight-line distance, including the approach from the current player position. An already optimal order is unchanged.
- Reverse route reverses a draft, useful when planning a return trip.
- The planner displays distance between stops and estimated distance from the current player position through all remaining stops. Visited stops are excluded from the remaining estimate.
- Active, paused and completed circuits retain their progress. Edit explicitly before changing the itinerary; completed count is preserved.

These are personal planning estimates through known locations, not terrain-aware paths, and they do not guarantee a safe crossing. No save format, world generation, registry, server protocol, backend restart, or multiplayer authority changes.

Validation: node --test tests/expedition-circuit.test.js; npm test; npm run build. The existing mobile traversal regression now exercises reverse and optimize controls.
