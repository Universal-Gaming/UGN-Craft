<div align="center">
  <img src="docs/media/ugn-craft-banner.webp" alt="UGN Craft — UGN Studios promotional artwork" width="100%" />

  <h1>UGN Craft</h1>
  <p><strong>Explore. Build. Survive. Together.</strong></p>
  <p>An original multiplayer voxel sandbox adventure by UGN Studios.<br />Built for the web and Discord Activities.</p>
  <p>
    <a href="https://craft.sdk.universalgaming.us/"><strong>Play UGN Craft</strong></a> ·
    <a href="https://discord.universalgaming.us/">Join Discord</a> ·
    <a href="https://universalgaming.us/">Official Website</a> ·
    <a href="docs/VAULTLANDS.md">Field Guide</a> ·
    <a href="LICENSE">License</a>
  </p>
</div>

---

## About the game

UGN Craft is a social voxel survival sandbox where players explore seeded worlds, gather materials, craft equipment, build settlements and take on cooperative adventures. Discover an original universe shaped by the cosmic identity of **Universal Gaming Network** — mysterious guardians, ancient ruins, glowing artifacts and a growing collection of survival systems.

Play directly in your browser or experience UGN Craft with friends through Discord Activities. The game is in active preview development, with gameplay systems, content, visuals and performance evolving as we work toward a polished, feature-rich experience.

## Gameplay screenshots

Real captures from the mobile browser preview. The header banner is promotional concept artwork; the images below show the game itself.

<table>
  <tr>
    <td align="center"><a href="docs/media/forest-exploration.webp"><img src="docs/media/forest-exploration.webp" alt="Exploring forests and snowy terrain in UGN Craft" width="265" /></a><br /><strong>World exploration</strong></td>
    <td align="center"><a href="docs/media/wildlife.webp"><img src="docs/media/wildlife.webp" alt="Wildlife roaming the voxel landscape" width="265" /></a><br /><strong>Wildlife and biomes</strong></td>
  </tr>
  <tr>
    <td align="center"><a href="docs/media/strider-encounter.webp"><img src="docs/media/strider-encounter.webp" alt="A purple and cyan Strider creature encountered in the world" width="265" /></a><br /><strong>Original creatures and combat</strong></td>
    <td align="center"><a href="docs/media/wayfarer-storage.webp"><img src="docs/media/wayfarer-storage.webp" alt="Wayfarer storage inventory interface in the mobile preview" width="265" /></a><br /><strong>Inventory and storage</strong></td>
  </tr>
</table>

## Discover your next adventure

| Gameplay system | What to explore |
| --- | --- |
| **Voxel worlds** | Explore seeded landscapes, forests and terrain, then shape the world around you. |
| **Survival** | Manage health, food, equipment and the dangers of the wilderness. |
| **Gathering and crafting** | Harvest resources, craft tools and gear, smelt materials and prepare for expeditions. |
| **Building and storage** | Construct bases, store supplies and build a home in your world. |
| **Multiplayer** | Explore shared rooms with friends and work together to complete challenges. |
| **Riftlands** | Explore Opal Barrens and Emberglass Marsh, challenge two guardian dungeons and forge the Resonance Blade. |
| **Vaultlands** | Discover ancient courts, defeat guardians, collect sigils and unlock the Eclipse Saber. |
| **Progression** | Earn experience, unlock survival perks and prepare for tougher encounters. |

## Homestead Wilds

Start a new single-player or hosted Homestead Wilds world (content-pack-capable host required) to discover regional outposts, meet Mossbacks and Suncrests, and collect resources for a working homestead. Build paddocks, seed conservatories and hearth kitchens using the in-game construction guides. Existing worlds keep their own terrain generator.

[Preview 21.3 release notes](docs/PREVIEW-21.3.md)

## The Vaultlands

Venture beyond your camp into the Sunken Court, Ember Crucible and Hollow Spire. Track your expeditions, confront their guardians and recover ancient sigils as you progress through the world.

Read the [Vaultlands field guide](docs/VAULTLANDS.md) for world setup, expedition routes, combat guidance and progression.

## Development

**Status: Active preview development**

Our focus is a polished, original sandbox with intuitive desktop and touch controls, meaningful survival and crafting progression, high-quality voxel rendering, persistent multiplayer systems and a growing catalog of original world content.

### Technology

| Layer | Stack |
| --- | --- |
| Web client | JavaScript, Three.js and Vite |
| Multiplayer backend | Node.js and WebSockets |
| Activity integration | Discord Embedded App SDK |
| Hosting and deployment | GitHub Pages and self-hosted multiplayer backend |

### Run locally

```bash
npm install
npm run dev
```

Run the multiplayer backend separately with `npm run server`. Use `npm test` for automated tests and `npm run build` to compile the web client.

## Documentation and community

- [Vaultlands field guide](docs/VAULTLANDS.md) — World setup, expedition routes, guardian encounters and progression.
- [Backend deployment guide](deploy/pterodactyl/README.md) — Pterodactyl deployment and safe update workflow.
- [Issue tracker](https://github.com/Universal-Gaming/UGN-Craft/issues) — Report a bug or suggest a feature.
- [Universal Gaming Network Discord](https://discord.universalgaming.us/) — Join the community and follow development updates.

## Licensing and intellectual property

UGN Craft's UGN-owned software, original assets, branding and associated documentation are released under the **UGN Studios Mod and Digital Asset License (UGN-MDAL), Version 1.0**.

Copyright © 2026 Universal Gaming Network (UGN Studios). All rights reserved in UGN-owned content except as expressly permitted by the license.

Personal noncommercial use and private modifications are permitted under its terms; gameplay screenshots, videos, livestreams and reviews (including monetized gameplay videos) are also permitted. Public redistribution, commercialization of restricted UGN-owned content, and misleading use of UGN branding require authorization as specified in the license.

Third-party and openly licensed components remain subject to their own respective licenses; UGN-MDAL does not override those permissions.

**[Read the full UGN Studios license](LICENSE)** · [Contact UGN Studios](https://discord.universalgaming.us/)

---

<div align="center">
  <strong>Developed by UGN Studios</strong><br />
  Universal Gaming Network<br />
  <a href="https://universalgaming.us/">universalgaming.us</a>
</div>


## Riftlands — Preview 21.4

Create a fresh Riftlands world locally or in a compatible hosted room. Discover the Opal Barrens and Emberglass Marsh, encounter Prismbacks and Embercrests, and defeat the Prism Colossus and Cinder Sovereign in order. The seals and iron combine into the Resonance Blade. Hosted terrain, wildlife, guardian clears, and shared quartermaster lockers use distinct preset/seed/room scopes. Personal inventories remain device-local.

[Preview 21.4 release notes](docs/PREVIEW-21.4.md)

### Preview 21.5 — Abyss & Homesteads

Player-built chests now offer a separate server-persisted shared supply compartment in hosted survival. Abyssal Reach is an opt-in underground preset with two chambers and new hostile encounters; existing worlds retain their generation. Personal farming objectives, irrigation for new plantings, and three new construction plans expand homestead play. See [release notes](docs/PREVIEW-21.5.md).

### Preview 21.7 — Shared homesteads & Crownlands

- Swim and jump onto a one-block shore with collision-safe headroom checks (21.6).
- Hosted Survival crops share a persistent server clock, irrigation, watering and acknowledged harvests; legacy planted crop timers restart when adopted.
- Private device-scoped backpack snapshots mirror inventory, equipped armor and condition to the host with revision checks. Local inventory remains the gameplay authority; conflicts preserve local data, not cross-device account recovery.
- New optional Crownlands world preset: Auroral Basin, Copperbloom Highlands, Auroral Bastion and Copperbloom Sanctum with two original guardians and monument crafting rewards.
- River bridge, survey watchtower and grand workshop construction plans.
