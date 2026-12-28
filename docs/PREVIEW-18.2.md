# Preview 18.2 — Homestead

Four UGN-designed voxel furniture silhouettes distinguish useful world stations: a plum-quilted camp cot, steel-banded cargo chest, teal-topped workshop bench and framed furnace. The same original part geometry generates isometric inventory icons, held props and dropped items. Instanced world meshes share a material per furniture type.

- Geometry tests ensure finite, bounded parts, shared material and visible center ray intersections.
- Actual isolated WebGL gallery: 2 draws per specimen including its plinth, 156–252 triangles.
- Real mobile-viewport world: targeted the cargo chest, opened its existing storage and confirmed the four inventory icons.
- 279 local automated tests and production build passed.
- Existing registry names, block IDs, recipes, interaction logic, collision rules, save format and network protocol remain unchanged. Models are original UGN art, not imported assets.
