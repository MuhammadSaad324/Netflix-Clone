// Writes this week's trending titles from TMDB into the JSON block in index.html.
// Usage: node --env-file=.env scripts/fetch-titles.mjs   (needs TMDB_TOKEN, the API Read Access Token)
// In a Claude Code cloud session: NODE_USE_ENV_PROXY=1 node scripts/fetch-titles.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const page = new URL('../index.html', import.meta.url);
const TOP = 10; // titles in the Trending row
const WALL = 24; // titles on the hero wall

async function trending(pageNumber) {
  const headers = { accept: 'application/json' };
  // In a Claude Code cloud session the network proxy adds the token instead.
  if (process.env.TMDB_TOKEN) headers.authorization = `Bearer ${process.env.TMDB_TOKEN}`;
  const res = await fetch(`https://api.themoviedb.org/3/trending/all/week?language=en-US&page=${pageNumber}`, { headers });
  if (res.status === 401) throw new Error('TMDB refused the token. Check that TMDB_TOKEN is the API Read Access Token, not the API key.');
  if (!res.ok) throw new Error(`TMDB answered ${res.status}`);
  return (await res.json()).results;
}

const results = (await Promise.all([1, 2, 3].map(trending))).flat();
const seen = new Set();
const titles = results
  .filter((t) => (t.media_type === 'movie' || t.media_type === 'tv') && !t.adult && t.poster_path && t.backdrop_path)
  .filter((t) => !seen.has(t.id) && seen.add(t.id))
  .map((t) => ({ title: t.title ?? t.name, poster: t.poster_path, backdrop: t.backdrop_path }));
if (titles.length < TOP) throw new Error(`Only ${titles.length} usable titles came back; index.html was not changed.`);

const data = { source: 'tmdb', updated: new Date().toISOString().slice(0, 10), titles: titles.slice(0, WALL) };
// "<" is escaped so that no title can close the script element.
const json = JSON.stringify(data, null, 1).replaceAll('<', '\\u003c');
const html = readFileSync(page, 'utf8');
const block = /(<script type="application\/json" id="title-data">)[\s\S]*?(<\/script>)/;
if (!block.test(html)) throw new Error('The title-data block is missing from index.html.');
writeFileSync(page, html.replace(block, (_, open, close) => `${open}\n${json}\n${close}`));
console.log(`Wrote ${data.titles.length} titles to index.html (${data.updated}).`);
