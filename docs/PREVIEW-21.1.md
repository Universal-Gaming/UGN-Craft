# Preview 21.1 — Expedition Circuit

Open Expedition atlas, then Expedition circuit. Add your current location or select a personal saved waypoint with a known height. Create an ordered itinerary of two to eight distinct locations, at least six blocks apart in three-dimensional space. Move a stop earlier/later, remove it, or clear a draft. The map displays a numbered violet route, the next stop in gold, and visited stops in mint. The straight-line distance is an estimate, not pathfinding.

Start the circuit and return to the game. The existing compass and route HUD guide you to each stop in order. Reaching within three horizontal blocks and 2.5 vertical blocks advances to the next stop during active play only. Pause or track a different atlas destination to suspend the circuit; resume to continue from the same stop. Starting a circuit pauses return-trail tracking and clears the other tracked destination. Death pauses the circuit for recovery. Completing the itinerary records a personal completion count. Run again or edit the route; editing resets current progress but keeps the completion count. No XP, materials, or server-authoritative achievement is awarded.

The optional circuit object is saved inside the existing per-world or per-room personal atlas, with validation and backup/restore support. Older worlds and legacy atlas files remain compatible. Route planning works with known coordinates and does not reveal unexplored terrain; routes cannot guarantee a safe path. Hosted room records remain local to the browser, not synchronized with other players. No voxel registry changes, protocol updates, or backend restart.

Validation: npm test; npm run build; node scripts/verify-expedition-circuit.mjs /path/to/chromium.
