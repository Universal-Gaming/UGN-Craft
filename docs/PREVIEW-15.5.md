# UGN Craft Preview 15.5 — Campworks

Open the Survival or Creative game menu and expand **Building guides**.

Three original projects join the existing Signal post, Trail arch and Scout
shelter:

- **Horizon relay**: stone-brick foundations, timber towers, a glass span and
  three lanterns.
- **Wayfarer depot**: a roofed expedition workshop with crafting table, furnace,
  chest and lantern.
- **Starglass pavilion**: a larger open-sided gathering shelter with a
  patterned glass roof, lanterns and storage.

Face level ground and choose a design. Translucent cells show the lowest
unfinished layer (red for obstructions). The new material checklist shows
remaining blocks and owned inventory, accepting mixed compatible planks.
Rotate the guide in place; neither rotation, removal nor switching designs
modifies terrain. Place or mine the real blocks normally, with the existing
survival cost and multiplayer edit pipeline.

When every cell in the active guide is matched and loaded, that design is
recorded once in this world. This is local construction history, not XP,
currency, cosmetic ownership or server-authoritative proof. Already built
structures can be recognized when inspected with a matching active guide.
Removing the guide leaves the blocks and completion history intact.

The original three design indices, active guide key and block identifiers are
unchanged. A new allowlisted history key is included in solo world copies.
No backend, credentials, shared-world format or existing saves are migrated.

Validation: 146 automated tests, production build, and mobile browser smoke
covering actual torch placement and inventory cost, completion recording,
mixed-plank checklist, large-plan rotation without terrain edits, reload
persistence and guide removal. The complete larger designs are validated
for unique cells, orientations, finite bounds and existing obtainable
materials; manual full construction and Android Discord tests are still due.
