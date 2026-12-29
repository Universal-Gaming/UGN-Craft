# Preview 20.3 — Field Workshop

Opening a placed crafting table in survival now opens a dedicated UGN field workshop instead of the backpack crafting tab. The catalog groups recipe variants by output, shows ready-to-make items first, supports category and ingredient search, and loads bounded pages of icon tiles. The selected recipe has explicit input quantities, current backpack stock, missing ingredients, one/four/maximum batch controls and a separate craft action.

Recipe tracking uses the existing tracked-plan save and HUD. A missing craftable ingredient can open its recipe and return to the original output; smeltable ingredients are labelled as furnace sources. The exact selected variant determines the material cost. Fixed batches never silently reduce the order, and maximum batches are bounded to eight batches or 64 output items.

Crafting from the placed table rechecks availability, inventory lock and permitted recipe before committing inputs and output in one inventory-key write. Observed stale or refused inventory writes do not grant results. Pocket crafting and furnace smelting still work as before; recipes, numeric IDs, saved terrain and stock schema are unchanged. The workshop is personal even in hosted rooms. No server restart is needed.

Mobile Open interactions now wait for the completed tap before displaying a station, preventing the opening touch from activating a newly displayed crafting or storage control.

Validation: npm test, npm run build, node scripts/verify-workbench.mjs /path/to/chromium.
