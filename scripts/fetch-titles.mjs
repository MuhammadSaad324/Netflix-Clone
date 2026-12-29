// Writes this week's trending titles from TMDB into the JSON block in index.html.
// Usage: node --env-file=.env scripts/fetch-titles.mjs   (needs TMDB_TOKEN, the API Read Access Token)
// In a Claude Code cloud session: NODE_USE_ENV_PROXY=1 node scripts/fetch-titles.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const page = new URL('../index.html', import.meta.url);
const TOP = 10; // titles in the Trending row
const WALL = 24; // titles on the hero wall

async function tmdb(path) {
  const headers = { accept: 'application/json' };
  // In a Claude Code cloud session the network proxy adds the token instead.
  if (process.env.TMDB_TOKEN) headers.authorization = `Bearer ${process.env.TMDB_TOKEN}`;
  const res = await fetch(`https://api.themoviedb.org/3/${path}`, { headers });
  if (res.status === 401) throw new Error('TMDB refused the token. Check that TMDB_TOKEN is the API Read Access Token, not the API key.');
  if (!res.ok) throw new Error(`TMDB answered ${res.status}`);
  return res.json();
}

const trending = async (pageNumber) => (await tmdb(`trending/all/week?language=en-US&page=${pageNumber}`)).results;

// Extra facts for the details box. Anything TMDB doesn't have is left out.
async function details({ id, type }) {
  const ratings = type === 'movie' ? 'release_dates' : 'content_ratings';
  const d = await tmdb(`${type}/${id}?language=en-US&append_to_response=images,${ratings}&include_image_language=en`);
  const us = d[ratings]?.results?.find((r) => r.iso_3166_1 === 'US');
  const facts = {
    kind: type === 'movie' ? 'Movie' : 'Show',
    year: (d.release_date || d.first_air_date || '').slice(0, 4),
    rating: us?.rating || us?.release_dates?.find((r) => r.certification)?.certification,
    genres: d.genres?.slice(0, 2).map((g) => g.name),
    overview: d.overview,
    logo: d.images?.logos?.find((l) => l.file_path.endsWith('.png'))?.file_path,
  };
  return Object.fromEntries(Object.entries(facts).filter(([, v]) => v?.length));
}

const results = (await Promise.all([1, 2, 3].map(trending))).flat();
const seen = new Set();
const titles = results
  .filter((t) => (t.media_type === 'movie' || t.media_type === 'tv') && !t.adult && t.poster_path && t.backdrop_path)
  .filter((t) => !seen.has(t.id) && seen.add(t.id))
  .map((t) => ({ id: t.id, type: t.media_type, title: t.title ?? t.name, poster: t.poster_path, backdrop: t.backdrop_path }));
if (titles.length < TOP) throw new Error(`Only ${titles.length} usable titles came back; index.html was not changed.`);

const data = { source: 'tmdb', updated: new Date().toISOString().slice(0, 10), titles: [] };
data.titles = await Promise.all(titles.slice(0, WALL).map(async ({ id, type, ...t }, i) => (
  i < TOP ? { ...t, ...await details({ id, type }) } : t)));
// "<" is escaped so that no title can close the script element.
const json = JSON.stringify(data, null, 1).replaceAll('<', '\\u003c');
const html = readFileSync(page, 'utf8');
const block = /(<script type="application\/json" id="title-data">)[\s\S]*?(<\/script>)/;
if (!block.test(html)) throw new Error('The title-data block is missing from index.html.');
writeFileSync(page, html.replace(block, (_, open, close) => `${open}\n${json}\n${close}`));
console.log(`Wrote ${data.titles.length} titles to index.html (${data.updated}).`);
