# Preview 20.0 integration candidate — release gate

This branch assembles the reviewed draft stack #88–#98 onto main 8997210ab3d0cab3e824f380123b891746c832bd. It is a **draft, not a deployed release**. The individual PRs remain for focused review; use the integrated PR as the single eventual merge target instead of merging both independently.

## Player-facing changes

| Candidate | Work |
| --- | --- |
| 19.0 Cavernlight | Bounded roof shading and local lantern lighting |
| 19.1 Verdant | Original 40 articulated plant meshes and matching icons |
| 19.2 Trailwinds | Optional planted foliage breeze with reduced-motion support |
| 19.3 Packmate | Two-tap mobile quickbar arrangement and fill from owned stock |
| 19.4 Regionbound | Persist first biome discovery coordinate and track it |
| 19.5 Provisioner | Readable nutrition, drinks, full-meter protection and crop intent |
| 19.6 Hearthware | Original solid art for 32 food/drink/fish entries |
| 19.7 Clearview | Accessible HUD scaling and contrast in portrait and landscape |
| 19.8 Frontierstone | Original 32 frontier material tiles, faceted ores and crafted surfaces |
| 19.9 Kitfoundry | Original solid art for 45 crafting and exploration supplies |
| 20.0 Armory | Original 65 equipment models; shared item art for the entire current item registry |

These changes preserve existing canonical IDs, room protocol, recipes, saves and credentials. New region coordinates and device preferences are additive. Cave lighting is an approximate roof field, not simulated light propagation. Armory adds item models, not new remote avatar equipment or combat rules.

## Release gate

1. Review the complete integrated diff against current main; do not deploy if another branch has changed conflicting files.
2. Require all applicable pull request checks to pass on the integrated commit, including the actual browser fixtures and the isolated source/bundled-server room and locker tests.
3. Confirm the dependency advisory disposition in the security note. Do not force a major Zod override merely to silence audit.
4. Reconnect to the deployment environment and verify the current public title and room endpoint before publication.
5. Preserve existing world and locker directories, local credentials, Discord OAuth configuration and server startup settings. These game candidates do not require new backend code; never restart the production server just to publish visual changes.
6. Publish only the tested frontend revision. Verify the public build/version and actual room connectivity, then perform an Android Discord Activity smoke test (sign-in, touch controls, inventory, world re-entry). Do not call the candidate ready for live testing until that verification is complete.

Do not rebuild or overwrite personal world saves during verification. Use an isolated disposable test world for new gameplay and room experiments.
