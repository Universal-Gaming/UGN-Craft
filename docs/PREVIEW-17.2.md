# Preview 17.2 — Workshop

- Filter Crafting and Smelting to recipes that are ready with the current inventory. A pinned recipe remains visible even if its supplies are missing. Ready counts include the existing carried-furnace gate for inventory smelting.
- Choose an exact batch quantity up to the existing eight-batch and 64-output limits, preview the ingredient cost, and commit through the same checked crafting transaction as single-batch crafting. Feedback confirms the quantity made; stale costs cannot spend ingredients.
- Mobile search fills its available row, and ready-state controls and batch sliders fit the Field inventory. Existing recipe keys, station mechanics, stock and save formats remain unchanged.

Verification: 258 Node tests, production build, `scripts/verify-workshop.mjs /path/to/chromium`. The isolated mobile browser test chose exactly two Torch batches, checked the eight output and exact stored stock, verified pinned missing recipes remain in Ready now, and confirmed smelting is disabled without a furnace. No page errors.
