# REX Showcase — Design & Motion System

## Brand foundation
- REX red: #E44765
- Canvas: #09090B
- Raised ink: #141116
- Text: #F5F3F5
- The site should feel like the REX player made expansive: intimate, music-first, dark, rose-accented and tactile.

## Shader
- Original WebGL2 fragment shader, no paid third-party shader source copied.
- Domain-warped noise, spectral ribbons, subtle scan grain and REX-red light.
- Pointer position subtly bends the field; scroll progress changes the flow.
- IntersectionObserver and Page Visibility pause rendering off-screen/background.
- DPR cap 1.5; prefers-reduced-motion renders a still.
- Shader has a CSS fallback if WebGL2 is unavailable.

## Motion direction
- Hero: shader and physical phone exist in one composition; text enters once.
- Scroll story: the 3D handset remains the visual anchor while chapter state changes.
- Lyrics: Animata-style aperture reveal, word-level crossfade, scroll-tied line focus.
- One quiet animated border-trail accent based on Animata's MIT AnimatedBorderTrail.
- No decorative 360 button or constant spin.

## Interface source
- Feature panels show REX's actual interaction grammar: Library, Search and Playback.
- Snapblocks-derived 44px control sizing is scoped to form controls.
- Feature layout keeps the live interfaces readable rather than turning them into tiny dashboard thumbnails.
