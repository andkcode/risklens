const cdpUrl = process.argv[2] || 'http://127.0.0.1:9222';
const baseUrl = process.argv[3] || 'http://127.0.0.1:5173';
const pageName = process.argv[4] || 'login';

const target = await (
  await fetch(`${cdpUrl}/json/new?${encodeURIComponent(`${baseUrl}/${pageName}`)}`, {
    method: 'PUT',
  })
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
  if (!pending.has(message.id)) return;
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

await command('Emulation.setDeviceMetricsOverride', {
  width: 320,
  height: 568,
  deviceScaleFactor: 1,
  mobile: true,
  screenWidth: 320,
  screenHeight: 568,
});
await command('Emulation.setTouchEmulationEnabled', {
  enabled: true,
  maxTouchPoints: 1,
});
await command('Page.navigate', { url: `${baseUrl}/${pageName}` });
await new Promise((resolve) => setTimeout(resolve, 1500));
await evaluate(`document.documentElement.style.fontSize = '400%';`);
await new Promise((resolve) => setTimeout(resolve, 300));

const elements = await evaluate(`(() => [...document.querySelectorAll('body *')]
  .map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      tag: element.tagName.toLowerCase(),
      className: String(element.className).slice(0, 100),
      text: element.textContent.trim().slice(0, 80),
      left: Math.round(rect.left),
      right: Math.round(rect.right),
      width: Math.round(rect.width),
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
      overflowX: getComputedStyle(element).overflowX,
    };
  })
  .filter((element) => element.right > 321 || element.left < -1 ||
    element.scrollWidth > element.clientWidth + 1)
  .slice(0, 40))()`);

console.log(JSON.stringify(elements, null, 2));
socket.close();
