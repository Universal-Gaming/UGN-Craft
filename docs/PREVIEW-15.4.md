# UGN Craft Preview 15.4 — Horizon Atlas

Open the game menu, then **Expedition atlas** (M on keyboard). The chart now
pans independently of your character, so you can review earlier expeditions or
plan your next destination without changing the world.

- Drag with a single finger or mouse; use arrows while the map is focused.
  A tap selects a known pin or places a temporary marker. A drag, canceled
  gesture or second finger does not change your tracked destination.
- Zoom between 80, 160, 320, 640 and 1,280 metres of horizontal map coverage.
  At wider scales, each explored tile is drawn at reduced detail.
- Use **My location**, **Find target** and **Mark center** to navigate quickly.
  Your location arrow remains at the map edge if it is outside the current view.
- Name the selected marker using **Save target**, or use **Save here** for
  your present position. Existing twelve-pin limits and saved coordinates are
  preserved. Remote markers receive no invented vertical coordinate.
- All charted survey sites remain visible on the map; the text list still
  shows the closest six. Unexplored tiles stay dark, and looking at the map
  does not award discovery progress.

Map scrolling is temporary and the viewport recenters when reopened.
Waypoints, fog-of-war, tracked destinations and previous return trails use
the existing per-world atlas data. No multiplayer protocol or server changes.

Validation: 143 automated tests, production Vite build, mobile Chromium smoke
test for real touch drag/cancel, zoom limits, remote saved pins, reload and
keyboard navigation. Android Discord client testing remains separate.
