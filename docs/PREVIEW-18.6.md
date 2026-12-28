# Preview 18.6 — Footpath

Player movement now agrees with the visible height of slabs, stairs and carpets. A half-block rise can be stepped onto without jumping; full blocks still need a jump. Saved positions and camp recovery share the same shape-aware collision rules. Legacy checkpoints resting on a partial block settle onto its actual surface without moving horizontally or changing the save format.

- 287 tests and the production build passed.
- A mobile WebGL test restored a legacy slab checkpoint, climbed a slab and stair using only the joystick, stopped at a full block, and persisted the actual eye height.
- Clear/blocked camp and swimming, dive and resurfacing regression scenarios passed.
- This is player-side collision, not a change to mob pathfinding or the multiplayer server.
