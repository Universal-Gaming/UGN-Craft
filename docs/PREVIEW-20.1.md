# Preview 20.1 — Hearth Queue

A placed furnace can now schedule up to four personal production jobs, including cooking, smelting and material conversions. The first job runs; the others wait in order. Queue rows display the product icon, amount, status, furnace and individual cancel control. The existing recipe search and 1 / 4 / Max batch shortcuts remain.

- Allocated supplies reduce the amount available to subsequent furnace jobs. They remain in the backpack until each completed job commits its input and output together.
- Cancel a job without losing its unspent supplies. A removed or unavailable furnace, unavailable recipe, inventory lock, insufficient supplies or failed inventory save cannot grant the queued output.
- Closing the furnace menu leaves production running in the current session. Reloading the page ends unfinished jobs. Jobs are personal, not shared server inventory; work is not stored as a persistent furnace entity.
- If the tab sleeps, the next job starts at full duration when execution resumes. The inventory save checks for observed stale stock; it is not a cross-tab transaction lock.

No backend protocol, world format, or persisted inventory format change. Existing instantaneous inventory smelting remains unchanged.

Validation: `npm test`, `npm run build`, and `node scripts/verify-hearth.mjs /path/to/chromium` against the production bundle with a mobile touch viewport.
