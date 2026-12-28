# Preview 16.7 — Wayfinder

- Compass ribbon integrated into the existing UGN HUD. It shows true world-relative heading and a highlighted bearing toward the active atlas waypoint or return-trail point. Offscreen targets use edge arrows, and nearby points change color. Navigation compass can be disabled in device settings.
- Touch atlas adds two-finger pinch zoom around the gesture midpoint, including midpoint panning. Desktop wheel zoom anchors at the cursor. A pinch cannot accidentally replace a tracked waypoint when either finger lifts; cancellations and extra fingers cannot select.
- Existing marker IDs, chart limits, exploration progress, return paths, room protocol, terrain and credentials are unchanged.
- Tests cover yaw conventions, world-axis alignment, offscreen and arrival behavior, anchor preservation and finite-world limits. Production browser smoke exercises touch zoom, route selection and reload persistence.
