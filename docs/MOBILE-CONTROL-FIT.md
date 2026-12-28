# Mobile Control Fit

Open Menu → Camera & touch controls. The existing sensitivity, inversion,
left-handed layout and auto-jump settings are preserved, with three new device
preferences:

- **Touch control size:** 85–140%. The joystick, action buttons, thumb travel and
  deadzone scale together. On narrower/shorter screens the effective size is
  fitted without overwriting the preferred setting.
- **Touch background visibility:** 45–100%. Only the background transparency
  changes; text and borders remain readable.
- **Raise touch controls:** 0–64 px above their usual position; shorter displays
  reduce the effective lift. The hotbar remains accessible.

Existing device preferences without these fields retain their original layout.
Reset controls returns all camera and touch preferences to their defaults.
Preferences persist on the device only, independently of saved worlds or Discord
identity. The root WebGL canvas is constrained to the viewport so its prior inline
size cannot widen the mobile document during an orientation change. There are no backend, credential, world data or version-label changes.
This is a separate frontend feature branch based on Preview 15.8 and does not
modify files changed by the Room Integrity backend PR.

## Verification
- 164 unit tests, including defaults, bounded settings, small/landscape fitting,
  44px minimum action target at tested resolutions, and CSS variable updates.
- Production build passed.
- Mobile Chromium smoke covers instantaneous setting changes; the component smoke covers fitted portrait
  and landscape controls and joystick pointer behavior. The game smoke covers reload and reset.
- Real WebGL viewport smoke confirmed 320×640, 640×280 and 390×844 resize at
  visualViewport scale 1, with the canvas matching all three dimensions.
- Actual foldable and Discord-native devices still require manual testing.
