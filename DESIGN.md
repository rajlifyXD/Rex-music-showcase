# REX Showcase Design Notes

## Product
REX is an independent music player. The showcase should feel like an extension of the actual app: music-first, near-black, restrained rose/crimson, compact labels and iOS-like control surfaces.

## Source tokens
- App accent: #E44765 (from frontend/src/styles.css in rajlifyXD/rexmusic1)
- App background: #09090B
- Primary text: #F5F5F7
- Muted text: rgba(245,245,247,.58)
- Accent soft: #A51F39
- Rose highlight: #F18A9D

## Surfaces
- Base: #09090B
- Raised: #141116
- Glass fill: rgba(255,255,255,.06-.11)
- Glass edge: rgba(255,255,255,.12-.18)
- Accent glow is subtle; never a full red backdrop.
- Glass uses blur, saturation, a thin top highlight and a low-contrast rim.

## Typography
Use a system UI / SF-style stack for app surfaces. Bold, tight headings for showcase editorial moments. Small uppercase mono labels only for metadata.

## Product storytelling
- The phone screen is procedural app UI rendered on a normalized canvas texture, not an imported screenshot.
- Feature cards show REX interface patterns: Library tabs/rows, Search input/filters/recent queries, and Playback quality/autoplay controls.
- Lyrics are complete phrases per line. The active line is the focal point; surrounding lines recede.
- The three cards share one dark-glass family and consistent geometry.

## Motion
- One pinned phone story with screen changes across the app chapters.
- Subtle hero entrance and controlled reveals.
- Pointer rotation is the 3D model responding to the user; no spin button.
- Respect reduced-motion preferences.
