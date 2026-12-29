---
name: chrome-devtools
description: Inspect, test and visually compare web pages in a real Chrome. Use when cloning a section from the reference site, checking computed styles, testing index.html live (clicks, forms, console, network, mobile sizes, performance), or comparing the page with reference/homepage.webp.
---

# Chrome DevTools: live testing and cloning

Two ways to drive Chrome:

- **MCP tools** (`mcp__chrome-devtools__*`), registered in `.mcp.json`. Best for exploring and interacting. They load at session start; if they are missing, use the scripts.
- **Scripts** in `${CLAUDE_SKILL_DIR}/scripts/`. No packages to install; need Node 22+ and Chrome. Set `CHROME_PATH` if Chrome isn't found.

## Clone loop

1. **Inspect the reference.** Open the live site with `new_page`, resize to 1920 wide, and use `evaluate_script` with `getComputedStyle` and `getBoundingClientRect` to read font, color, spacing and radius. The live site can differ from `reference/homepage.webp`; the image wins. If the site is unreachable, measure the image and multiply by 1.595.
   Read styles and sizes only. Don't copy the site's code, logo, fonts or images.
2. **Edit** `index.html`.
3. **Screenshot** at 1920:
   ```bash
   node .claude/skills/chrome-devtools/scripts/screenshot.mjs --out screenshots/home.png --eval "document.querySelector('#row').scrollLeft = 1246"
   ```
   The `--eval` moves the carousel to titles 6–10, which is the state in the reference.
4. **Compare:**
   ```bash
   node .claude/skills/chrome-devtools/scripts/compare.mjs screenshots/home.png
   ```
   It writes one side-by-side image per section (reference left, page right) and prints a difference score. Look at the images: the score is only a guide, because poster art differs by design.
5. **Fix** every mismatch, naming it in pixels, and repeat. Do at least two rounds. Target: within 2–3px.

## Live test checklist

- `list_console_messages`: no errors
- `list_network_requests`: nothing failed
- Carousel arrows, FAQ open and close, empty and invalid and valid email, keyboard Tab and Enter
- `emulate` or `resize_page` at 390 and 768 wide: no horizontal scroll (`screenshot.mjs --width 390`)
- Reduced motion (`screenshot.mjs --reduced-motion`) and no WebGL (`screenshot.mjs --no-webgl`)
- `performance_start_trace` after larger animation changes
