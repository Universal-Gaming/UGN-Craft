# Preview 20.6 — Hearth Fuels

Open a placed Furnace to choose a fuel and production order. Coal retains its existing one-unit cost and standard processing speed. A bundle of four sticks or two planks of a selected species also runs one furnace batch, at 50% longer processing time. No alternate material is automatically substituted. All fuels use existing registered items, so earlier saves and room registries are compatible.

The furnace shows free versus carried fuel, exact costs for each recipe, a ready-only filter and product icons. One and Four request fixed batches; insufficient stock disables the order rather than silently reducing it. Max uses the currently unallocated supply, capped at eight batches or 64 output items. Queue entries record the chosen fuel and exact allocation. Cancelling releases the soft allocation, while finishing rechecks the furnace and input stock before committing the material debit and product in the same inventory-key write.

Existing personal, session-only queue behavior remains: a closed menu keeps processing, reload cancels unfinished jobs, and the next queued job receives its full duration. The legacy carried-furnace shortcut still uses its original coal recipe. Completing a placed furnace's alternative-fuel variant satisfies the corresponding tracked canonical recipe and existing progression counters. No new IDs, persistent furnace entities, inventory schema, protocol, or server restart.

Validation: npm test; npm run build; node scripts/verify-hearth-fuels.mjs /path/to/chromium; node scripts/verify-hearth.mjs /path/to/chromium.
