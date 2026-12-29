---
name: threejs-animation
description: Conventions for the Three.js scenes and motion on the Degeneracy site. Use before adding, changing or debugging anything 3D or animated in index.html, such as the hero poster wall, curve glow, particles, hover tilt or scroll reveals.
---

# Three.js animation

Everything lives in the module script at the end of `index.html`. API docs: https://threejs.org/docs/

## Setup

- Three.js is pinned in the import map. Change the version there only, then retest every scene.
- It is loaded with a dynamic `import()`, so the page still works if the CDN fails.
- `#wall` is the poster wall canvas and `#glow` is the strip over the curve. The darkening, the curve line and the blue light are plain CSS and SVG, so they show without WebGL.

## Rules

- **Layout first.** A scene is decoration behind or over the content. It never moves content, and canvases have `aria-hidden="true"` and `pointer-events: none`.
- **Always have a still version.** Reduced motion draws one still frame. No WebGL keeps the CSS background and the static wall.
- **Stay slow and dark.** Text over the hero must stay readable.
- **CSS for simple motion.** Use CSS transitions for tilt, reveals and hovers. Use Three.js only for real 3D, shaders or particles.
- **Measure late.** The Tailwind CDN applies styles after the script starts. Read sizes inside a `ResizeObserver`, never once at load.
- **Measure late.** The Tailwind CDN applies styles after the script starts. Read sizes inside a `ResizeObserver`, never once at load.

## Performance

- Cap the pixel ratio at 1.5 for the wall and 1 for the glow
- Run the loop only while the hero is on screen and the tab is visible
- Share one geometry per tile shape; one texture per title
- Use `MeshBasicMaterial`; no lights or shadows are needed
- Animate from elapsed time, never from frame count
- Call `dispose()` on textures, materials and geometries you replace

## Poster textures

- Every tile starts with art drawn by `drawPoster()`, then swaps to the TMDB image when it loads
- Set `crossOrigin = 'anonymous'` and `colorSpace = SRGBColorSpace`
- Wall images: `w342` for posters, `w780` for backdrops. Don't use `original`.

## Test

Follow the `chrome-devtools` skill checklist, and also check the page with `--reduced-motion` and `--no-webgl`. Headless Chrome renders WebGL in software, so don't judge frame rate there.
