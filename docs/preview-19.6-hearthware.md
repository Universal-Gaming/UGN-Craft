# Preview 19.6 candidate — Hearthware

UGN Studios original solid food, drink and fish geometry replaces flat held art and pickup sprites for supported provisions. Inventory icons project the same cached, vertex-colored geometry. Existing item names, recipes, nutrition, stock, network messages and saved worlds remain unchanged. No third-party art imported.

The held object clones shared geometry before disposal; the pickup uses the shared immutable mesh and keeps existing exactly-once collection. The browser fixture renders every supported item and cached icon, verifies actual collection and replays the Provisioner mobile nutrition and Toolbelt regressions. Production deployment is intentionally not part of this candidate.
