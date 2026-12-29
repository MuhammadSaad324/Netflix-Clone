// Starts chrome-devtools-mcp with settings that suit the machine it runs on.
import { spawn } from 'node:child_process';
import { findChrome, isRoot } from './chrome.mjs';

const chrome = findChrome();
const headless = process.platform === 'linux' && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY;
const args = [
  '-y', 'chrome-devtools-mcp@1.17.0', '--isolated', '--no-usage-statistics', '--no-performance-crux',
  '--viewport=1920x1080',
  ...(chrome ? [`--executablePath=${chrome}`] : []),
  ...(headless ? ['--headless', '--chromeArg=--enable-unsafe-swiftshader'] : []),
  ...(isRoot ? ['--chromeArg=--no-sandbox'] : []),
];
const win = process.platform === 'win32';
const child = win
  ? spawn(['npx', ...args.map((a) => `"${a}"`)].join(' '), { stdio: 'inherit', shell: true })
  : spawn('npx', args, { stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill(s));
