# Preview 17.0 — Fieldcraft

- The mobile Mine button becomes Strike for a creature within actual unobstructed melee reach. The secondary button describes context-sensitive actions, including Toggle, Open, Feed, Gather, Read, Till, Harvest and Plant when appropriate. These are the same existing game actions and reach rules, not new attack mechanics.
- Holding a one-shot secondary action does not repeatedly toggle a switch or accidentally use another station. Repeating actions stop if the selected item, action label or active UI changes.
- Camera, visibility & touch controls adds Night visibility (0–100%, default 35%). The setting applies a bounded ambient fill only in darker conditions; full daylight, world time, hostile spawn logic and server rules are unchanged.
- No new save slots, server restart or protocol change. Existing device preferences are normalized with the new optional field.

Verification: 254 Node tests, production build, and real mobile WebGL `scripts/verify-fieldcraft.mjs /path/to/chromium`. In an isolated test world a held Toggle flipped the actual stored switch once, a fresh tap flipped it back, the night slider saved at 100%, and a real in-range cow displayed Strike and its persisted health went from 10 to 8 after a tap. No page errors.
