# Trailwinds (19.2 candidate)

Adds gentle procedural breeze to instanced foliage using one shared pair of uniforms. Root vertices remain anchored. The maximum authored local displacement is 0.065 block, with a smaller low-graphics setting. Existing geometry, instance transforms, collision, harvesting, crop stages, seeds, saved IDs and server logic remain unchanged. The non-instanced handheld and collectible models remain still. The shader composes with Cavernlight, and adds no draw calls or per-plant CPU simulation. Static shadows on high quality are intentionally not displaced.

Device preference: Plant breeze animation (enabled by default), saved in existing look settings. OS reduced-motion always overrides this preference.

Validation: test bounded root/tip motion, clock and preference; isolated Chromium compares moving and stationary region pixels, checks no extra draw calls, exact off-state restoration, OS reduced motion, touch setting/reload; mobile mining replay. This is a draft dependent on Verdant and Cavernlight. No public deployment or backend update.
