# Preview 16.2 — Fieldwork presentation

UGN Craft remains the existing browser and Discord Activity game. The
presentation borrows general voxel survival usability concepts, not another
game's textures, interface or engine. Artwork in this release is generated
algorithmically from original palettes and geometric brushes.

## Inventory and storage

- Open inventory using the existing hotbar button or E. The new responsive
  field inventory has an icon-and-quantity grid, section buttons for the
  backpack/catalog, crafting, smelting and survival gear, plus a category
  filter and item or ingredient search. Choose a quick-bar slot and tap an
  item to assign it. Clear or swap bars from the footer. This uses existing
  slots, recipes, inventory counts, armor, condition and save keys.
- Gear includes a read-only illustrated expedition suit preview colored
  with the selected trail colors and validated owned equipment. This is
  not a character customization system or a synchronized multiplayer avatar.
- Personal chests and the Quartermaster locker open in a compact item grid.
  Switch to List view when names or quantities are easier to read that way.
  Existing transfer amounts, bulk logistics, local transactions, server
  receipts, recovery and room permissions remain unchanged.
- Smaller portrait and landscape screens use internal scroll regions;
  no item capacity or equipment restrictions were introduced.

## Material art

New original sixteen-pixel material tiles for common grass, soil, sand,
snow, clay, gravel, stone, rock variants, ores, timber and plank species,
leaves, masonry and the chest. Coherent periodic grain, leaf clusters,
layered bark, growth rings, stone facets and brass/steel chest fittings
replace repetitive noise on these blocks. Original special textures and
plant/water art remain. The tile dimensions, block identifiers, geometry,
terrain generation, game physics and existing cube-face batching are unchanged.

There is no Luanti engine, texture pack, Minecraft artwork or new dependency
in this release. The longer-term visual roadmap is foliage silhouettes,
sky/weather, fluid presentation and richer original wildlife animations.

## Compatibility and verification

The server does not need a restart or code update for this frontend-only
release. Existing personal inventories are still client-trusted; no paid
inventory or server-authoritative economy is implemented. No migration
or wipe is performed.

- `npm test` covers prior mechanics and new material/loadout tests.
- `npm run build -- --base=./` builds the production client.
- `node scripts/verify-fieldwork-ui.mjs /path/to/chromium` tests the real
  inventory and chest components at 320/390 portrait, 640 short landscape
  and 1024 desktop, crafting, gear, slot assignment, grid/list transfers
  and a reload against fabricated local storage.
- `node scripts/verify-locker-touch.mjs /path/to/chromium` exercises
  the two real browser contexts and isolated backend with the new locker
  layout, including interrupted transfers.
- `node scripts/verify-locker-game.mjs /path/to/chromium` after building
  and preparing the isolated backend bundle verifies the actual 3D client,
  inventory and multiplayer locker/chest path. Set UGN_UI_SHOTS to an
  existing private output directory to capture screenshots.

Physical-device Discord Activity testing remains a separate manual step.
