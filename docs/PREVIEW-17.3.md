# Preview 17.3 — Trailbook

- The personal expedition journal now sits above the settings/help sections and displays completed objectives out of the total for that world.
- Open matching recipes directly from the currently tracked crafting objective. Each result is filtered using the objective's actual progress matcher, so unrelated ingredient-use recipes cannot clutter the view. Ready recipes are shown first if available; otherwise all relevant recipes show their missing supplies. Clear objective returns to the normal catalog. Pinned ingredient routes remain usable.
- Existing event counts, objective pins, stock and save formats remain unchanged. Progress is still recorded only through actual crafting and collecting/placing events.

Verification: 259 passing Node tests; production build; `scripts/verify-trailbook.mjs /path/to/chromium`. Real mobile local survival: an existing timber stock initialized the first objective, the journal filtered to Birch Planks, one craft consumed exactly one log and stored four planks and completed progression. The next pickaxe goal opened matching unavailable recipes, with the clear-scope control returning to the normal catalog. No page errors.
