# Preview 20.8 — Herdkeeper

In local Survival, select a preferred food and calm adults of the matching species within eight blocks can follow without consuming it. They stop about 2.5 blocks away and resume ordinary movement when the food is put away. Animals cannot be lured through opaque walls or across abrupt height differences, and use existing terrain/body clearance rules to avoid cliffs, liquids and blocked columns. Young wildlife follows its adult companions, frightened creatures flee, and animals seeking a mate prioritize breeding. Adult breeding cooldowns do not prevent herding.

The target panel reports following, breeding and product availability. A deliberate feed or gather attempt in local Survival now reports the reason for a refusal (young animal, already fed, breeding cooldown, harvest cooldown or out-of-reach target). It cannot fall through to eating the selected ration or placing a block. Successful feed/gather uses the existing inventory and creature-save mechanisms; no new inventory persistence guarantees are introduced.

Herd state is transient and existing animal/world saves retain their format. No new items, blocks, assets or network messages. Food lures and new refusal/success messages are solo-only; hosted rooms keep the existing server's authoritative movement and action processing. No backend restart needed.

Validation: npm test; npm run build; node scripts/verify-herdkeeper.mjs /path/to/chromium.
