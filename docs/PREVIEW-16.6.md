# Preview 16.6 — Trail Controls

- True radial analog walking: fine thumb movement at the center, normalized diagonals, full walk speed at the edge, and deliberate forward sprint with hysteresis. Keyboard and touch can coexist without mutating each other's direction state.
- Optional thumb sprint in existing device settings; saved touch size, opacity, handedness and sensitivity remain compatible. Reset, pause, rotation, blur, pointer cancel and release clear the joystick.
- Lightweight survival feedback: low health, low air, low food and a brief damage vignette; reduced-motion users do not get the transient flash. The HUD uses existing health and food mechanics.
- No backend, room protocol, world/inventory or credential changes. Touch behavior is a frontend change and still benefits from testing on a physical Discord mobile device.
- Unit and real-browser regression coverage for analog behavior, interruption and preferences via `node scripts/verify-trail-controls.mjs /path/to/chromium`.
