# Preview 18.7 — Wildbook

The Creature Journal now displays original model-derived portraits of discovered wildlife, threats and guardians. It tracks discovery progress and filters by Seen, Unseen, Wildlife, Threats and Guardians where available. Undiscovered creatures retain habitat clues instead of revealing their appearances.

The small portraits are rendered from the canonical UGN mesh geometry into cached 2D canvas images. Idle work is queued only while the journal is open; no additional WebGL contexts or external imagery. Existing sightings, species identifiers, world saves and room protocol remain unchanged.

- 288 automated tests and production build passed.
- All 16 species produced valid 96px portraits in the gallery; no WebGL contexts were created by the gallery.
- A mobile WebGL gameplay fixture discovered a real Cow, retained an existing Strider sighting, displayed both portraits, filtered known and unknown species, and restored discovery after reload without page errors.
