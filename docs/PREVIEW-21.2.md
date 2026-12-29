# Preview 21.2 — Shaftworks

Existing ladders and scaffolding now have original timber rails, open rungs, corner posts and turquoise bindings, rendered as bounded shared meshes. Inventory icons, held blocks and the placement outline use the same geometry. The ladder's legacy mounting plane and both block identities/recipes remain unchanged. Scaffolding is still a pass-through climbing frame, not a solid walkable deck.

Walk into a ladder or scaffold cell to grip it. Hold Space / Ctrl (Climb up / Climb down on mobile) to ascend at four blocks per simulated second or descend at 3.2. Releasing both controls holds position rather than sliding. Contradictory vertical inputs cancel. Horizontal movement is slowed while gripping. The final rung stops upward travel; step sideways onto a nearby landing, or descend normally. Movement and ceiling clearance continue to use swept player collision. Leaving a frame or breaking its supporting climbable cell restores ordinary gravity; climbing does not grant flight. Sprinting is suspended during grip.

Local Survival saves now optionally record a mid-climb checkpoint. Reload restores it only when the saved position has actual climbing contact, no solid-body overlap or fluid at the sampled body positions, and the existing checkpoint/world bounds are valid. A normal dry checkpoint takes precedence when safely on ground. If the climbing cell was removed before reload, the existing safe-position fallback applies. Named-world backups preserve the optional marker; legacy saves remain valid. A checkpoint cannot be both afloat and climbing. Online players receive the new models and movement behavior but do not gain personal hosted checkpoint synchronization.

No new block IDs, server protocol changes, world resets, or server restart. Existing placement orientation and support rules are unchanged. Climbing is a movement mechanic, not a new progression reward.

Validation: npm test; npm run build; node scripts/verify-shaftworks.mjs /path/to/chromium.
