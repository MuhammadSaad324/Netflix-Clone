# Degeneracy

## Project references

- @project_info.md: basic project details
- @README.md: summary and tech stack
- `reference/homepage.webp`: the design to match

## Skills

- `chrome-devtools` (`.claude/skills/chrome-devtools/SKILL.md`): use to inspect the reference site, test the page live, and compare screenshots
- `threejs-animation` (`.claude/skills/threejs-animation/SKILL.md`): use before adding or changing any 3D or animated part

## Three.js

- Three.js gives the site its animated look: hero poster wall, glowing curve, particles
- It loads from a pinned CDN version through an import map in `index.html`
- Layout still matches the reference; motion is the one allowed addition
- Always keep the reduced-motion and no-WebGL fallbacks working
- Docs: https://threejs.org/docs/

## Data

- Titles and posters come from TMDB through `scripts/fetch-titles.mjs`
- Never put the TMDB token in `index.html`, in git or in chat
- Use the name Degeneracy, never the Netflix name or logo, in the page
- Keep the TMDB credit in the footer; TMDB requires it

## Reference scale

- The reference is a 1920px-wide page scaled to 1204px. Screenshot at 1920px and multiply reference measurements by 1.595.

## Official Claude Code docs

- Check https://code.claude.com/docs/en/overview for Claude Code questions (CLAUDE.md, skills, project structure)

---

# Website Design Recreation

## Workflow

When the user provides a reference image (screenshot) and optionally some CSS classes or style notes:

1. **Generate** a single `index.html` file using Tailwind CSS (via CDN). Include all content inline — no external files unless requested.
2. **Screenshot** the rendered page using Puppeteer (`npx puppeteer screenshot index.html --fullpage` or equivalent). If the page has distinct sections, capture those individually too.
3. **Compare** your screenshot against the reference image. Check for mismatches in:
   - Spacing and padding (measure in px)
   - Font sizes, weights, and line heights
   - Colors (exact hex values)
   - Alignment and positioning
   - Border radii, shadows, and effects
   - Responsive behavior
   - Image/icon sizing and placement
4. **Fix** every mismatch found. Edit the HTML/Tailwind code.
5. **Re-screenshot** and compare again.
6. **Repeat** steps 3–5 until the result is within ~2–3px of the reference everywhere.

Do NOT stop after one pass. Always do at least 2 comparison rounds. Only stop when the user says so or when no visible differences remain.

## Technical Defaults

- Use Tailwind CSS via CDN (`<script src="https://cdn.tailwindcss.com"></script>`)
- Use placeholder images from `https://placehold.co/` when source images aren't provided
- Mobile-first responsive design
- Single `index.html` file unless the user requests otherwise

## Rules

- Do not add features, sections, or content not present in the reference image
- Match the reference exactly — do not "improve" the design
- If the user provides CSS classes or style tokens, use them verbatim
- Keep code clean but don't over-abstract — inline Tailwind classes are fine
- When comparing screenshots, be specific about what's wrong (e.g., "heading is 32px but reference shows ~24px", "gap between cards is 16px but should be 24px")
