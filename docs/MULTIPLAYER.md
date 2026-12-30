# Multiplayer preview 21.7

Node.js 22: run npm install then npm run server. Set PORT to the allocated Pterodactyl port; expose it through HTTPS/WSS with WebSocket upgrades. Use the bundled backend for existing Pterodactyl installations (npm run build:server). Preserve the private server environment, worlds and all existing save directories. See DISCORD-ACTIVITY.md for configuration.

For standalone testing open the game with `?mode=survival&seed=42&server=wss%3A%2F%2Fyour-host&room=test` in two browsers. Use the same preset, seed and room. Discord Activities use the application-provided session and proxy; guests can join without a verified identity. Rooms allow up to 24 connections and the server up to 128.

Synchronizes avatars, chat, terrain snapshots and edits, mobs, shared chests, room lockers, precision construction and crop clocks. Ordinary survival mining/placement and planting/tending use server-confirmed compare-and-set requests; rejected edits do not award duplicate rewards. Shared crop records persist in the room's .farms directory, separate from the legacy terrain save format. Existing local crop records are not uploaded or rewritten.

Limitations: personal inventory, equipment, vitals, local drops and some actions remain client-managed. These changes are not a tamper-proof inventory or anti-cheat system. Construction receipts survive reconnects to the running server, not server restarts. Existing clients without the new capabilities retain their legacy behavior. A real two-account Discord Activity smoke test is separate from the automated socket checks.
