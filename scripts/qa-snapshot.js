const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const projectRoot = path.resolve(__dirname, "..");
const chromeCandidates = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"
];
const chromePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));
const url = process.env.QA_URL || process.argv[2] || "http://127.0.0.1:8093/";
const selector = process.env.QA_SELECTOR || process.argv[3] || "body";
const waitMs = Number(process.env.QA_WAIT || 1000);
const outDir = path.join(projectRoot, "qa-screenshots");
const safeSelectorName = selector.replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "") || "page";
const outFile = process.env.QA_SCREENSHOT || path.join(outDir, `quick-${safeSelectorName}.png`);
const port = Number(process.env.QA_CDP_PORT || (9350 + Math.floor(Math.random() * 300)));

if (!chromePath) {
  console.error("Chrome executable was not found.");
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(targetUrl, options) {
  const response = await fetch(targetUrl, options);
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.json();
}

async function pageWebSocketUrl() {
  for (let index = 0; index < 60; index += 1) {
    try {
      await fetchJson(`http://127.0.0.1:${port}/json/version`);
      break;
    } catch (error) {
      await wait(100);
    }
  }

  const pages = await fetchJson(`http://127.0.0.1:${port}/json/list`);
  const page = pages.find((item) => item.type === "page");
  if (!page) throw new Error("Chrome page target was not found.");
  return page.webSocketDebuggerUrl;
}

function cdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();

    ws.onopen = () => {
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const msgId = id + 1;
            id = msgId;
            pending.set(msgId, { res, rej });
            ws.send(JSON.stringify({ id: msgId, method, params }));
          });
        },
        close() {
          ws.close();
        }
      });
    };

    ws.onerror = reject;
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (!msg.id || !pending.has(msg.id)) return;
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(JSON.stringify(msg.error)));
      else res(msg.result);
    };
  });
}

async function main() {
  const profileDir = path.join(projectRoot, ".chrome-qa-profile-fast");
  const chrome = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-first-run",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    "about:blank"
  ], { stdio: "ignore" });

  try {
    const client = await cdp(await pageWebSocketUrl());
    await client.send("Page.enable");
    await client.send("Runtime.enable");
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: Number(process.env.QA_WIDTH || 1440),
      height: Number(process.env.QA_HEIGHT || 900),
      deviceScaleFactor: 1,
      mobile: false
    });
    await client.send("Page.navigate", { url });
    await wait(waitMs);
    await client.send("Runtime.evaluate", {
      expression: `document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({block:'center'});`
    });
    await wait(300);

    const metrics = await client.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const element = document.querySelector(${JSON.stringify(selector)});
        if (!element) return { found: false, selector: ${JSON.stringify(selector)} };
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          found: true,
          selector: ${JSON.stringify(selector)},
          url: location.href,
          text: element.textContent.replace(/\\s+/g, " ").trim().slice(0, 300),
          rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
          fontSize: style.fontSize,
          lineHeight: style.lineHeight,
          fontWeight: style.fontWeight
        };
      })()`
    });

    const screenshot = await client.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false
    });
    fs.writeFileSync(outFile, Buffer.from(screenshot.data, "base64"));
    console.log(JSON.stringify({ ...metrics.result.value, screenshot: outFile }, null, 2));
    client.close();
  } finally {
    chrome.kill();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
