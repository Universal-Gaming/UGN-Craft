# Preview 21.4 — Riftlands & hosted Homesteads

- New Riftlands world preset, for new local and hosted worlds. Six seeded habitat types, including Opal Barrens and Emberglass Marsh with distinctive surface stone and flora.
- Two original regional creatures (Prismback and Embercrest), with feeding, breeding, renewable gathering and drops.
- Opal Resonance Keep and Cinderglass Citadel, each with a guardian arena and a stair passage; defeat Prism Colossus before Cinder Sovereign. Two seals and iron craft the Resonance Blade.
- Homestead Wilds is supported in hosted rooms, including its outposts, animal population and room lockers.
- New hosted presets require content pack 1 and snapshot 1. A mismatched welcome never enters ready state or applies terrain. The new presets use distinct persistence namespaces, and legacy room keys and generations remain unchanged.
- Hosted survival players can lure animals with their selected food. Inventory, personal progression and personal chest contents are still device-local; the server does not establish authoritative item ownership.
- Backend rollout: use the verified server bundle, retain the existing configuration and world directory, take a backup, and check /health for simulation 119 and contentPack 1. No world conversion is required.
