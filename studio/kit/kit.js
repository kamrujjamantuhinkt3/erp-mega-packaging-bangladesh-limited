// Test kit: a static file server (nothing but files, like Live Server) and a headless Chrome driver.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };

// overrides: { 'assets/js/x.js': (original) => 'changed text' } lets a test change a file as it is served
async function serve(root, overrides = {}) {
  root = path.resolve(root);
  const missing = [];
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(root, rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      missing.push(rel); res.writeHead(404); return res.end('not found');
    }
    let data = fs.readFileSync(file);
    if (overrides[rel]) data = Buffer.from(overrides[rel](data.toString('utf8')));
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, missing, close: () => server.close() };
}

async function chrome(outDir, flags = []) {
  fs.mkdirSync(outDir, { recursive: true });
  const profile = fs.mkdtempSync(path.join(outDir, 'profile-'));
  const port = 9300 + Math.floor(Math.random() * 600);
  const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--window-size=1440,900', ...flags, 'about:blank',
  ], { stdio: 'ignore' });
  let targets = [];
  for (let i = 0; i < 80 && !targets.some((t) => t.type === 'page'); i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch { /* not up yet */ }
    await sleep(150);
  }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let seq = 0;
  const pending = new Map();
  const problems = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      problems.push('EXCEPTION ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    } else if (msg.method === 'Log.entryAdded' && ['error', 'warning'].includes(msg.params.entry.level)) {
      problems.push(`LOG ${msg.params.entry.level} ${msg.params.entry.text} ${msg.params.entry.url || ''}`);
    } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      problems.push(`CONSOLE ${msg.params.type} ${msg.params.args.map((a) => a.value).join(' ')}`);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
  });
  const js = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error('eval failed: ' + (r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails)).slice(0, 500));
    return r.result.value;
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });

  const size = (width, height, scale = 1, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  const go = async (url, settle = 900) => { await send('Page.navigate', { url }); await sleep(settle); };
  const shot = async (name, { full = false, clip } = {}) => {
    const params = { format: 'png' };
    if (clip) params.clip = { scale: 1, ...clip };
    if (full) {
      const [w, h] = JSON.parse(await js('JSON.stringify([document.documentElement.clientWidth, Math.ceil(document.documentElement.scrollHeight)])'));
      params.captureBeyondViewport = true;
      params.clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
    }
    const { data } = await send('Page.captureScreenshot', params);
    const file = path.join(outDir, name + '.png');
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    return file;
  };
  const rect = async (selector) => JSON.parse(await js(`JSON.stringify((({x,y,width,height}) => ({x,y,width,height}))(document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect()))`));
  const mouse = (x, y) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  const click = async (selector) => {
    const r = await rect(selector);
    const at = { x: r.x + r.width / 2, y: r.y + r.height / 2, button: 'left', clickCount: 1 };
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at });
  };
  const key = async (k, code = k, vk = { Tab: 9, Enter: 13, Escape: 27, ' ': 32 }[k] || 0, text) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text: text ?? (k === 'Enter' ? '\r' : undefined) });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
  };
  const type = (text) => send('Input.insertText', { text });
  const onNew = (source) => send('Page.addScriptToEvaluateOnNewDocument', { source });
  const close = async () => { ws.close(); proc.kill(); await sleep(400); try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* still in use */ } };
  return { send, js, size, go, shot, rect, mouse, click, key, type, onNew, problems, port, close };
}

module.exports = { serve, chrome, sleep };
