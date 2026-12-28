# UGN Craft Preview 15.3 — Field honors

Open the Survival game menu and expand **Field honors**. Each honor has three
objectives, shown with counts and progress bars. Complete all three objectives
within an honor to unlock a matching Trail colors sleeve and hotbar cosmetic.

| Honor | Objectives | Reward |
| --- | --- | --- |
| Wayfinder | 2 regions, 2 surveyed sites, 4 observed creature species | Solstice |
| Tidekeeper | 6 landed fish, both species, 3 cooked fish | Abyssal |
| Artificer | 8 distinct crafted outputs, 3 successful repairs, 6 produced metal ingots | Foundry |

Existing atlas discoveries, survey sites, creature journal and Tidecast catches
count immediately. Old crafting and repair history was not stored, so those
objectives begin at zero and advance only on successful recipe or repair events.
No duplicate recipes inflate the distinct-output objective; no collection event
counts as a craft. The ledger is scoped to each player and world or room. Solo
world copies preserve it alongside the other approved save keys.

Rewards are local visual cosmetics, not items, power, currency, paid unlocks or
server-authoritative competitive achievements. Existing worlds and network
protocols are unchanged. Select an unlocked trail color in the game menu.

Validation: npm test (140 tests), production Vite build and isolated mobile
browser smoke test (\`node scripts/verify-honors.mjs /path/to/chromium\`) covering
locked rewards, exact material consumption, live progress, equipping a reward,
and persistent progress after reload.
