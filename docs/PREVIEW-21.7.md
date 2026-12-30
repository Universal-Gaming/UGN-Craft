# Preview 21.7 — Hosted room integrity

- Negotiated heartbeats detect stalled connections, refresh authoritative terrain on reconnect and disconnect slow consumers instead of losing authoritative packets.
- Server-verified Discord names use short-lived signed game-session tickets after OAuth account verification. Guests remain explicitly unverified; credentials never enter persistent browser storage or the public build.
- Simultaneous ordinary block edits use server-confirmed receipts. Survival materials are reserved for placement and refunded on definite rejection; ordinary mining rewards are awarded after acceptance.
- Shared gardens: tilling, planting, watering, ripening and reaping synchronize through the server. New crop timing is stored in `.farms` alongside the existing worlds; crop metadata is separate from the original terrain arrays. Previously local crop progress is not migrated.
- Automated tests exercise source and bundled servers with simultaneous socket clients, signed test identities, persistence and late joining. They do not log into Discord or prove the real embedded proxy path.
- Personal inventory, equipment, vitals, drops and some utility actions remain client-managed. Receipts are not a durable transaction ledger across server restarts. Keep this a preview.
