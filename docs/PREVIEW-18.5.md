# Preview 18.5 — Gateworks

Timber fences and masonry walls now connect to compatible adjacent cells in all four horizontal directions, including across chunk boundaries. Empty ends remain posts instead of extending rails into air. The fixed-axis gate has anchored posts, clear open leaves and closed rails. Touch controls label the real action Open or Close, and these actions remain single-press.

Geometry is cached in at most 16 masks per construction shape and instanced by block type and mask. Existing chunk rebuilds already invalidate adjacent chunks on edits. No block names, recipe IDs, saves, server protocol or credentials change. This is a visual connectivity pass; existing whole-cell collision rules are retained for fences/gates/walls.

- 285 automated tests and production build passed.
- Tests cover connections, chunk seams, retraction, bounded geometry, exact instance membership and open/closed ray picks.
- Real mobile viewport showed connected fences, opened a gate, targeted a visible open post, closed the gate again, and checked both persisted block states. The new Open/Close labels passed the final rerun without page or renderer errors.
