# UGN Craft Preview 15.1 — Hearthworks

Use an empty selected slot and interact with a placed furnace in Survival.
The new Hearthworks screen lists actual furnace recipes, their ingredient
counts and time, prioritizing affordable recipes. Search by ingredient or
result, then select 1, 4 or Max (up to 8 batches / 64 output items). Selecting
a recipe starts a timed batch. One batch per player session prevents closing
and reopening the screen from scheduling duplicate placed-furnace jobs.

A batch can run with the menu closed. Reopen any furnace to see time and cancel.
Ingredients are checked and spent as a single transaction only when the job
finishes. If the furnace is destroyed/unloaded or ingredients are no longer
available, the job is cancelled without any additional consumption. Reloading
does not resume an unfinished job; it leaves its ingredients in inventory.
Completed output is stored through the existing inventory and crafting
progression. The portable Smelting inventory category keeps its existing
behavior. Progress is personal, not a server-authoritative furnace queue.

Validation: npm test (131 tests); production Vite build; isolated mobile
browser test (`node scripts/verify-hearth.mjs /path/to/chromium`) confirming
same-furnace reopen locks pending recipes, cancellation costs nothing, an
unattended four-fish batch consumes exactly four fish/four coal and gives
exactly four grilled trout, and completion persists through reload.
