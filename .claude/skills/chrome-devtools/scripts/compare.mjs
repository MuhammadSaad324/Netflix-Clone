// Usage: node compare.mjs screenshots/home.png [reference/homepage.webp] [output folder]
// Scales the screenshot to the reference width and writes one side-by-side image per section.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { openPage } from './chrome.mjs';

const [shot, reference = 'reference/homepage.webp', out = 'screenshots/compare'] = process.argv.slice(2);
if (!shot) throw new Error('Pass the screenshot to compare.');
// Top and bottom of each section, in reference pixels.
const sections = { hero: [0, 600], trending: [595, 860], reasons: [870, 1140], faq: [1155, 1550], form: [1570, 1660], footer: [1680, 2000] };
const dataUrl = (f) => `data:image/${extname(f).slice(1)};base64,${readFileSync(f, 'base64')}`;

const page = await openPage({ width: 800, height: 600 });
try {
  await page.evaluate(`(async () => {
    const load = async (s) => { const i = new Image(); i.src = s; await i.decode(); return i; };
    window.a = await load(${JSON.stringify(dataUrl(reference))});
    window.b = await load(${JSON.stringify(dataUrl(shot))});
  })()`);
  console.log(await page.evaluate('`Height at reference scale: ${Math.round(b.height * a.width / b.width)} (reference ${a.height})`'));
  mkdirSync(out, { recursive: true });
  for (const [name, [top, bottom]] of Object.entries(sections)) {
    const r = await page.evaluate(`(() => {
      const w = a.width, h = ${bottom - top}, c = document.createElement('canvas');
      c.width = w * 2 + 8; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high'; g.fillStyle = '#0f0'; g.fillRect(0, 0, c.width, h);
      const k = b.width / w;
      g.drawImage(a, 0, ${top}, w, h, 0, 0, w, h);
      g.drawImage(b, 0, ${top} * k, b.width, h * k, w + 8, 0, w, h);
      const p = g.getImageData(0, 0, w, h).data, q = g.getImageData(w + 8, 0, w, h).data;
      let d = 0; for (let i = 0; i < p.length; i++) d += Math.abs(p[i] - q[i]);
      return { png: c.toDataURL('image/png').split(',')[1], diff: d / (w * h * 3) / 2.55 };
    })()`);
    writeFileSync(join(out, `${name}.png`), Buffer.from(r.png, 'base64'));
    console.log(`${name.padEnd(9)} ${r.diff.toFixed(2)}% different`);
  }
  console.log(`Side-by-side images: ${out}`);
} finally {
  await page.close();
}
