# Preview 19.2 — Storage Trays

The personal Wayfarer chest and shared Quartermaster locker show both the container and backpack at once, in original UGN alloy-themed item wells. The compact grid emphasises the item icon and quantity instead of a card per item. Portrait layouts stack the trays; compact landscape places them side by side.

- Tap or click a stack to move the selected amount directly. The personal chest defaults to All; the shared locker keeps its 8-item default and existing 64-item protocol cap. Desktop drag to the opposite tray and Shift-click are supported; same-tray drops do not move items.
- Search, sorting and a readable list view are available under Storage options. Personal bulk actions and the shortcut to the shared locker remain available.
- Empty wells are visual space, not a new inventory capacity. The underlying one-count-per-item maps, save keys, transaction validation, shared locker journal and server protocol remain unchanged. No backend restart or player save migration is required.
- Verified 324 automated tests and the production build. Browser regression fixtures exercise responsive trays, touch transfer, empty wells, desktop drag and Shift-click, unknown legacy items, reload and two-player shared-locker transaction recovery.
- Repeat with `node scripts/verify-storage-trays.mjs /path/to/chromium` and `node scripts/verify-locker-touch.mjs /path/to/chromium` (requires playwright-core).
- The full production-built 3D browser game also passed the hosted-room locker deposit, persistent server storage, personal chest opening and shared locker shortcut/withdrawal, without modifying the personal chest.
