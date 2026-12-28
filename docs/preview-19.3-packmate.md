# Packmate (19.3 candidate)

Field inventory and creative catalog gain an explicit tap-to-arrange control. Choose an occupied quick-bar slot, then a destination; occupied slots swap and empty slots receive the source. The active slot follows the moved selection. Cancel, close or change layout to abandon arrangement. The backpack and other bar remain untouched. Survival also has Fill empty, which assigns carried, permitted, non-internal item references, prioritizing tools, combat gear and food and skipping names already on that bar. It does not create, consume, equip or transfer stock. The existing name-based save schema is unchanged.

Validation: unit tests for pure slot operations, duplicate and unowned filtering, exact stock preservation; actual isolated mobile browser interaction across 320/390 portrait and 844 landscape, cancellation, persistent A/B slots and reload; existing real batch-crafting regression. Draft stacked on Trailwinds; no deployment or player data changes.
