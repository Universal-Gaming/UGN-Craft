# Dependency audit — 2026-12-28

The Clearview candidate's explicit production and full npm audit returned two high-severity entries in the same dependency chain: `@discord/embedded-app-sdk` and transitive `zod`, advisory GHSA-mrhx-c7xc-m3w5.

- Advisory: https://github.com/advisories/GHSA-mrhx-c7xc-m3w5
- Upstream SDK package manifest: https://github.com/discord/embedded-app-sdk/blob/main/package.json
- CI audit evidence: https://github.com/Universal-Gaming/UGN-Craft/actions/runs/52280295412

The reported issue concerns excessive memory consumption during validation of very large constrained collections. The advisory lists 4.6.6 as the patched Zod version; the SDK's documented manifest still uses the 3.x range. npm audit reports no automatic fix in the installed dependency chain. This does not establish that the UGN production backend is exploitable; nor does it establish that the dependency is safe.

No SDK or Zod version override is included here. A forced major substitution could break real Discord Activity authentication and event handling. Track a compatible SDK release/patch, validate it in an isolated branch, test an actual Discord Activity with a real account, and re-run the audit before declaring the issue resolved. Existing credentials were not read or modified during this audit.
