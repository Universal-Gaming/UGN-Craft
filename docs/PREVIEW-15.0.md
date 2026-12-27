# UGN Craft Preview 15.0 — Tidecast

Tidecast replaces instant fishing with a deliberate survival activity. Craft
a Fishing Rod from three sticks and two string. Select it, aim at exposed water,
then tap **Cast** on mobile or right-click on desktop. When the float dips and
the amber bite cue appears, tap **Reel** or right-click during the 3.2-second
window. Reeling early or missing the bite yields nothing. Casting does not
change terrain. Moving out of range, changing tools, or opening a menu cancels
the cast. Held touch presses do not repeat cast/reel actions.

Try the shallows, wide pools, and water at least three blocks deep. Different
habitats favor River Trout or Silverfin. Each successful survival catch earns
2 XP and the existing fish item, which can be cooked using the existing furnace
recipes. Open the game menu's **Tidecast journal** to track fish, habitats, best
streak, and the Waterways challenge. Journal progress is saved per world or
multiplayer room and included in solo world copies. An unfinished cast and the
current streak are session-only.

Compatibility: this is a client-only addition to existing personal inventory
and XP. No block/item IDs, backend protocol, server secrets, or existing save
keys changed. Other players do not see the personal fishing float; the game
does not claim server-authoritative inventory or catch validation.

Validation: `npm test`, production Vite build with the configured Discord
application ID, and `node scripts/verify-tidecast.mjs /path/to/chromium`
using a clean mobile-sized browser and an isolated test pond.
