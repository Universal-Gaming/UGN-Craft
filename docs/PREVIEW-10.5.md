# UGN Craft Preview 10.5 — World Gate

UGN Studios title screen with standalone Single Player, hosted Multiplayer, and Options. Fresh launches show the title first rather than automatically joining a hosted room. Returning players with explicit world URLs resume normally.

- Named local worlds: independent edits, stock, vitals, checkpoints and expedition progress; deterministic text or numeric seeds and creative/survival.
- Local playable areas: 256, 1024, 4096 blocks across or endless. Terrain still streams beyond local boundaries for continuity; this is not finite terrain generation or a server-enforced border.
- Compact touch HUD and settings, Discord header-safe spacing, optional performance diagnostics, hold-to-mine/place and accessible menu.
- First Expedition journal: collect timber, craft planks and a pickaxe, gather stone, craft torches, build a shelter.
- Existing legacy seed saves retained; previous hosted inventory keys remain on the device but scoped rooms use separate progress. Server files are unchanged.

Verified: 11 automated tests, production build, headless Chromium mobile title/options/world creation/world library/hosted room menu/resume, survival touch mining and pause/resume. Actual Discord device testing and multiplayer authority remain follow-up work.
