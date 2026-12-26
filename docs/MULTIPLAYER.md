# Multiplayer preview 9.4

Node.js 22: run npm install then npm run server. Set PORT to the allocated Pterodactyl port. The server binds 0.0.0.0. For a public HTTPS game, expose the server through a TLS reverse proxy supporting WebSocket upgrades (wss://). Do not expose this unauthenticated prototype as a trusted production service.

Open the game with ?mode=survival&seed=42&server=wss%3A%2F%2Fyour-host&room=test in two browsers. Use the same seed and room. Remote positions are synchronized; block edits, inventories, mobs and authentication are not synchronized yet. Rooms are limited to 24 connections and the process to 128 connections. No persistent server world is implemented.
