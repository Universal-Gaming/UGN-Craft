# UGN Craft Preview 15.7 — Trail Commissions

A repeatable post-introduction progression loop in named solo Survival worlds.

Open the game menu and expand **Trail commissions**. Accept one commission at a time:

- **Lanternwright:** craft eight torches and two lanterns.
- **Trail provisions:** bake four bread and cook four meals.
- **Frontier forge:** smelt four iron and four copper ingots.
- **Tidebound:** catch three fish using Tidecast and cook two fish.
- **Outpost supply:** craft sixteen planks, four glass and two chests.

Progress counts only successful crafting/smelting/catch actions taken while the commission is active, not stock already owned, collecting an item, or a failed recipe. The next task can be tracked on the in-game HUD, or hidden in the menu. Active progress and tracking persist. Abandoning requires confirmation and removes only the unfinished commission. Each completion is a permanent personal stamp; repeat commissions freely.

**Dispatch** is earned after three distinct types are completed, **Starlancer** after ten stamps. Equip either under Trail colors. They recolor the local sleeve and hotbar only. There are no paid rewards, tradable currency, loot grants, time-limited pressure or server-authoritative claims.

The new commissions slot is included in named-world copies and World Vault backups. Preview 15.7 restores supported 15.6 backups; older clients may reject 15.7 backups that contain the new slot. Existing data keys and recipes are unchanged. Hosted multiplayer and anonymous seed worlds are intentionally not eligible. No server restart, credential or backend changes.

## Verification

- Unit tests cover valid task recipes/fish, eligibility after acceptance, bounded counts, repeatability, persistence, abandonment, completion idempotence and cosmetic gates.
- Production build and mobile Chromium smoke: accept/toggle tracking, actual touch crafting and resource consumption, partial save reload, completion stamp, earned cosmetic, repeat, confirm/keep abandonment and equipped color persistence.
- Tidecast catch event linkage is covered by code and the commission model tests; real mobile fishing and Discord-native activity still need device testing.
