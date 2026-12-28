# Preview 19.0 — Cavernlight

Rendered terrain now estimates sky access using a wrapping 160×160 byte column-height texture. Opaque roof heights are updated from existing chunk batches; lit surface faces sample the adjacent air cell. Covered stone attenuates directional and hemispheric lighting gradually, while point lights and emissive lamp cores are unaffected. Unloaded chunks clear only their own slots, including after teleports.

This is inexpensive column-based terrain shading, not a full propagated voxel-light engine. The game day, mob behavior, terrain generation, block IDs, saved worlds and server protocol are unchanged.

- 294 automated tests and production build passed in the original local workspace.
- Real WebGL sampling: open stone RGB (143,160,171); covered (67,79,86); with a nearby point light (213,178,133). Removing the roof restored the exact open RGB in one instanced draw.
- Mobile WebGL gameplay placed a real lantern in covered terrain, consumed exactly one carried item, correctly targeted the model and rendered the composed glow and sky shader without errors.

Workspace recovery: the coding environment disconnected before the tested local commits were published. This branch reconstructs the recorded edits against the verified 18.9 main. GitHub checks must pass again, and the real browser fixtures should be rerun on the recovered commit before treating it as a verified release.
