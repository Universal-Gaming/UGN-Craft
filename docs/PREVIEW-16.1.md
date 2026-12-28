# UGN Craft Preview 16.1 — Quartermaster Locker

In a hosted **Survival** room, use **Menu → Hosted room → Open room locker**.
The same shortcut is available when interacting with a personal chest.
Search and sort supplies in the room locker or in your backpack, choose a
transfer of 1, 8 or 64, and tap a stack. Other Survival players in that room
see the updated quantity. Each room, seed and preset has its own locker.

The locker is communal. Any Survival participant who can join the room can
withdraw its supplies. Use a trusted, private room code for cooperation.
It accepts 49 curated stackable supplies (ordinary timber, masonry, ores,
ingots, food and arrows). Equipment, durability, relics and unknown legacy
items remain personal. Each shared stack is capped at 4,096. Personal chest
contents, cache claims, backpack save keys and terrain are unchanged.
Mining a chest never destroys the room-wide locker.

## Save and network safety

- Server protocol 108 and terrain snapshot v1 are unchanged. An optional
  `locker:1` capability is negotiated in welcome; older servers and clients
  still join and play without it. Creative clients cannot use the locker.
- Locker files are new `.lockers/<preset>.<seed>.<room>.json` entries under
  the existing WORLD_DIR. They are separate from terrain and population files.
  The server stages the contents and latest receipt together, then atomically
  renames the file before releasing the result. A retry of the latest accepted
  or rejected sequence returns its saved receipt. Invalid/corrupt files fail
  closed, and device capability tokens are hashed on disk.
- The device journal reserves a deposit in the existing backpack before
  sending it and grants a withdrawal only after receiving a server receipt.
  It records before/after bytes before each local write so a reload can
  complete an interrupted debit or credit once. A failed local write prevents
  an unreserved deposit. A missing response is retried with the same sequence;
  it cannot be cancelled locally because the host may have already committed.
  If the server is temporarily unavailable or rolled back, that pending
  journal remains for recovery when the locker service returns.
- Modern online Survival clients hold an exclusive browser Web Lock for
  their backpack profile. A second modern tab for the same profile is blocked
  rather than allowed to write over it. Browsers without Web Locks can still
  play but have no shared locker. Do not run an older client and this preview
  in the same browser/profile at the same time. Clearing browser storage,
  exchanging backup copies or a malicious/modified client is not covered.
- Backpacks are still client-trusted, not a server-authoritative inventory
  economy. The host prevents locker overdrafts, duplicate receipt replay and
  unsupported items; it cannot prove that a modified client earned its
  deposited items. Do not use this locker for purchased cosmetics, paid
  currency or competitive economics. The room retains one receipt per device
  (up to 256 devices); no receipt is silently evicted. A definitive room
  capacity refusal returns reserved supplies, while an uncertain sequence
  stays pending for recovery. Requests are rate limited per socket and room.
- Normal restart and synchronous disk failures are tested; atomic rename is
  not a guarantee against all filesystem/power-loss scenarios. Back up
  WORLD_DIR, including the new locker folder. Preserve the existing external
  Discord auth module, environment and startup command.

## Verification

Run `npm test`, `npm run build`, and `npm run build:server`.
`node scripts/verify-room-locker.mjs` tests real competing WebSocket peers,
isolation, old/creative clients, saved receipts after a process restart and
failed server writes. Repeat with `UGN_SERVER_ENTRY=dist-server/index.js`
after copying the existing external Discord auth module into the isolated test
bundle folder. CI runs both variants.

For mobile tests, with Chromium and playwright-core available, run
`node scripts/verify-locker-touch.mjs /path/to/chromium` (actual locker UI
and two separate browser contexts with real multiplayer transport, no 3D
renderer). Run the full game smoke
`node scripts/verify-locker-game.mjs /path/to/chromium` after both builds.
All tests use fabricated local storage fixtures and temporary server directories,
never production worlds.
