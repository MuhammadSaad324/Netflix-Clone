// Usage: node screenshot.mjs [--url index.html] [--out screenshots/home.png] [--width 1920] [--height 1080]
//        [--selector "#faq"] [--eval "js"] [--reduced-motion] [--no-webgl] [--viewport-only] [--scale 2]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { openPage } from './chrome.mjs';

const { values: o } = parseArgs({ options: {
  url: { type: 'string', default: 'index.html' }, out: { type: 'string', default: 'screenshots/home.png' },
  width: { type: 'string', default: '1920' }, height: { type: 'string', default: '1080' },
  scale: { type: 'string', default: '1' }, selector: { type: 'string' }, eval: { type: 'string' },
  'reduced-motion': { type: 'boolean' }, 'no-webgl': { type: 'boolean' }, 'viewport-only': { type: 'boolean' },
} });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const url = /^\w+:\/\//.test(o.url) ? o.url : pathToFileURL(resolve(o.url)).href;

const page = await openPage({
  width: +o.width, height: +o.height, scale: +o.scale,
  args: o['no-webgl'] ? ['--disable-gpu', '--disable-3d-apis'] : [],
});
try {
  const problems = [];
  const urls = new Map();
  page.on(({ method, params: p }) => {
    if (method === 'Network.requestWillBeSent') urls.set(p.requestId, p.request.url);
    if (method === 'Runtime.exceptionThrown') problems.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && p.type === 'error') problems.push(p.args.map((a) => a.value ?? a.description).join(' '));
    if (method === 'Network.loadingFailed' && !p.canceled) problems.push(`${p.errorText} ${urls.get(p.requestId)}`);
    if (method === 'Network.responseReceived' && p.response.status >= 400) problems.push(`${p.response.status} ${p.response.url}`);
  });
  if (o['reduced-motion']) {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  }
  await page.goto(url);
  await page.evaluate('document.fonts.ready.then(() => 1)');
  // Scroll through once so that scroll reveals and lazy images appear.
  await page.evaluate(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) {
    scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); })()`);
  if (o.eval) await page.evaluate(`(async () => { ${o.eval} })()`);
  await wait(2000);

  const size = await page.evaluate('({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight })');
  let clip = o['viewport-only'] ? undefined : { x: 0, y: 0, width: +o.width, height: size.h, scale: 1 };
  if (o.selector) {
    clip = await page.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(o.selector)});
      if (!e) return null; const r = e.getBoundingClientRect();
      return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 }; })()`);
    if (!clip) throw new Error(`Nothing matches ${o.selector}`);
  }
  const { data } = await page.send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: !!clip });
  mkdirSync(dirname(resolve(o.out)), { recursive: true });
  writeFileSync(o.out, Buffer.from(data, 'base64'));
  console.log(`${o.out}: page ${size.w} x ${size.h}`);
  if (size.w > +o.width) console.log(`Horizontal overflow: ${size.w - +o.width}px`);
  console.log(problems.length ? `Problems:\n- ${problems.join('\n- ')}` : 'No console or network errors');
} finally {
  await page.close();
}
