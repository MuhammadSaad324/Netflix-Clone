# Degeneracy

A streaming-service homepage modelled on the layout of netflix.com, with its own name and wordmark. Three.js adds a drifting 3D poster wall, a glowing curve and light particles. Clicking a trending title opens a box with its details. The forms check the email address but send nothing.

## Tech stack

| Part | Tool |
|---|---|
| Page | One `index.html`, no build step |
| Styling | Tailwind CSS (CDN) |
| 3D and animation | Three.js (pinned CDN version), CSS transitions |
| Font | Google Fonts |
| Titles and posters | TMDB API, fetched by a script |
| Live testing | Chrome DevTools MCP |

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Refresh titles and posters

This needs Node 22 or later and a TMDB **API Read Access Token**. Put the token in a git-ignored `.env` file as `TMDB_TOKEN=...`, then run:

```bash
node --env-file=.env scripts/fetch-titles.mjs
```

The script writes the titles into `index.html`. The token is never written there. If a poster can't load, the page draws its own.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Posters belong to their respective owners, and TMDB's free API is for non-commercial use. This project is not affiliated with Netflix.
