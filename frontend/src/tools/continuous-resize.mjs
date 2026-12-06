import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cdpUrl = process.argv[2] || 'http://127.0.0.1:9222';
const baseUrl = (process.argv[3] || 'http://127.0.0.1:5173').replace(/\/$/, '');
const pages = [
  '/login',
  '/register',
  '/dashboard',
  '/portfolios',
  '/portfolios/1',
  '/risk/',
  '/responsive-audit-not-found',
];
const widths = [
  320, 360, 375, 390, 430, 600, 767, 768, 820, 1023, 1024, 1025, 1280, 1440, 1536, 1920, 2560, 3440,
  3840,
];

const target = await (
  await fetch(`${cdpUrl}/json/new?${encodeURIComponent(`${baseUrl}/`)}`, { method: 'PUT' })
).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let commandId = 0;
const pending = new Map();
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id || !pending.has(message.id)) return;
  const handlers = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) handlers.reject(new Error(message.error.message));
  else handlers.resolve(message);
});

function command(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++commandId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const response = await command('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  return response.result.result.value;
}

await command('Page.enable');
await command('Runtime.enable');
await command('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    if (location.pathname === '/login' || location.pathname === '/register' ||
        location.pathname.startsWith('/responsive-audit-not-found')) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    } else {
      localStorage.setItem('access_token', 'mock-jwt-token-1');
      localStorage.setItem('refresh_token', 'mock-refresh-token-1');
    }
  `,
});

const results = [];
for (const page of pages) {
  await command('Page.navigate', { url: `${baseUrl}${page}` });
  await new Promise((resolve) => setTimeout(resolve, 1200));
  for (const width of widths) {
    await command('Emulation.setDeviceMetricsOverride', {
      width,
      height: width <= 932 ? 640 : 900,
      deviceScaleFactor: 1,
      mobile: width < 768,
      screenWidth: width,
      screenHeight: width <= 932 ? 640 : 900,
    });
    await new Promise((resolve) => setTimeout(resolve, 120));
    const metrics = await evaluate(`(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      mainRight: Math.round(document.querySelector('main')?.getBoundingClientRect().right ?? 0),
    }))()`);
    if (metrics.overflow) results.push({ page, width, ...metrics });
  }
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'audit', 'spotcheck', 'continuous-resize.json');
await mkdir(path.dirname(output), { recursive: true });
await writeFile(
  output,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      stepWidths: widths,
      checkedPageCount: pages.length,
      checkedCaseCount: pages.length * widths.length,
      failures: results,
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({ checkedCases: pages.length * widths.length, failures: results.length }),
);
socket.close();
