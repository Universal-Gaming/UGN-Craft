# Preview 18.8 — Precision

Combat now picks only the nearest visible articulated creature body, ignoring decorative guardian warning geometry even during an attack windup. Current animation transforms are applied before the ray pick, and the terrain hit remains the range limit. Ranged visual travel uses the exact surface contact instead of the creature origin.

An original silver-tipped UGN field arrow uses one mesh. Accepted solo hits briefly tint the reticle; a hosted interaction is not shown as confirmed because the current server does not acknowledge hits individually. No attack damage, ammo costs, encounter timing, saves or backend protocol changed.

- 291 automated tests and production build passed.
- Ray fixtures prove visible and hidden warning rings never become targets, nearest visible body wins, updated transforms are picked, and terrain can block a hit.
- Real mobile Bow shot consumed exactly one arrow and reduced a live local Cow from 10 to 3 HP, showed one confirmed hit, and a subsequent empty-quiver attempt did not damage the creature or add confirmation.
