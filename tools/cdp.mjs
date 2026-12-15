// Minimal zero-dependency Chrome DevTools Protocol driver (Node >= 22: global WebSocket + fetch).
// Used by tests/browser and tools/perf. Launches headless Chrome with networking disabled.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CANDIDATES = [process.env.CHROME_BIN, "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);

export function chromePath() {
  const found = CANDIDATES.find((p) => existsSync(p));
  if (!found) throw new Error("No Chrome/Chromium found; set CHROME_BIN");
  return found;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch({ width = 1280, height = 800, mobile = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "sb-cdp-"));
  const args = [
    "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir,
    "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--mute-audio",
    "--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files",
    "--host-resolver-rules=MAP * ~NOTFOUND", "--window-size=" + width + "," + height,
  ];
  if ((process.getuid && process.getuid() === 0) || process.env.CI) args.push("--no-sandbox");
  const proc = spawn(chromePath(), [...args, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let port = null, errText = "";
  proc.stderr.on("data", (b) => { if (errText.length < 4000) errText += b; });
  for (let i = 0; i < 600 && !port; i++) {
    await sleep(50);
    const f = join(dir, "DevToolsActivePort");
    if (existsSync(f)) port = Number(readFileSync(f, "utf8").split("\n")[0]);
  }
  if (!port) { proc.kill("SIGKILL"); throw new Error("Chrome did not start: " + errText.slice(-1500)); }
  const list = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const target = list.find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
    else if (msg.method) for (const l of listeners) l(msg);
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const n = ++id; pending.set(n, { res, rej }); ws.send(JSON.stringify({ id: n, method, params })); });
  const page = {
    send, on: (fn) => listeners.push(fn), console: [], errors: [], requests: [],
    async eval(expr) {
      const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error("eval failed: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async goto(url) {
      await send("Page.navigate", { url });
      for (let i = 0; i < 200; i++) { await sleep(50); try { if (await page.eval("document.readyState") === "complete") break; } catch {} }
      await sleep(150);
    },
    async close() { try { ws.close(); } catch {} proc.kill("SIGKILL"); await sleep(100); try { rmSync(dir, { recursive: true, force: true }); } catch {} },
  };
  page.on((m) => {
    if (m.method === "Runtime.consoleAPICalled") page.console.push({ type: m.params.type, text: m.params.args.map((a) => a.value ?? a.description).join(" ") });
    if (m.method === "Runtime.exceptionThrown") page.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Network.requestWillBeSent") page.requests.push(m.params.request.url);
  });
  await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  if (mobile) {
    await send("Emulation.setDeviceMetricsOverride", { width: mobile.width, height: mobile.height, deviceScaleFactor: 2, mobile: true });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  } else {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  }
  return page;
}
