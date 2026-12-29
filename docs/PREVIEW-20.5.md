# Preview 20.5 — Field Forge

Open a placed Crafting Table in survival and choose **Equipment service**. The workshop lists carried tools and armor, with the most worn gear first. Select a piece to see its present condition, compatible repair material, exact cost and projected condition. Choose **One**, **Affordable** (as many materials as needed and available), or **Full** (only available with enough of the selected material). Maintained gear cannot consume repair materials. Wooden equipment accepts registered plank species; explicitly choosing a species never substitutes another.

Each material still restores up to 40% of the original condition rating. Servicing updates the same personal per-name tool wear and armor integrity used by the inventory and hotbar; a stack of identical equipment does not get a separate condition record for every copy. Tool repair honors still count each material spent. Pocket Gear repair remains available for single-resource servicing.

Both repair entry points now stage material debits and wear changes together, compare observed saved data before writing, and recover the prior material bytes if the second synchronous write fails. A changed quote, wrong material, unavailable station, room transfer lock or missing gear refuses the action. A malformed condition record is not overwritten. Browser localStorage does not provide crash-atomic or cross-tab transaction locking; recovery failure is surfaced, not reported as a successful repair.

No new blocks, item IDs, save migration, server protocol, world generation, durability ratings or server restart are required.

Validation: npm test; npm run build; node scripts/verify-equipment-service.mjs /path/to/chromium.
