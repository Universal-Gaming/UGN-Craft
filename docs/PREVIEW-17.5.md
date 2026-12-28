# Preview 17.5 — Buildcraft

- A light cyan 3D placement guide shows the destination cell when a placeable block is selected, with a red warning for local collision, occupied cells, or world boundaries. The guide uses the same exact resolver as the actual placement command.
- Preview uses the actual voxel hit and normal. Plant targets place above as before, source water replacement still works, and station actions and creature focus suppress the guide. This is a local guide; the hosted room remains responsible for accepting edits.
- Toggle Block placement guide in Camera, visibility & touch controls. No new world save fields or protocol changes; the preference uses the existing device settings key.

Verification: 266 Node tests and successful production build. `scripts/verify-buildcraft.mjs /path/to/chromium` exercises actual mobile placement and stock, player collision, item selection and the preference.
