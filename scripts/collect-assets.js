const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const zlib = require("zlib");

const projectRoot = path.resolve(__dirname, "..");
const researchDir = path.join(projectRoot, "_research", "pages");
const assetsDir = path.join(projectRoot, "assets", "vendor");
const dataDir = path.join(projectRoot, "_data");
const mapPath = path.join(dataDir, "asset-map.json");
const allowedHosts = new Set([
  "static.tildacdn.com",
  "static1.tildacdn.com",
  "static2.tildacdn.com",
  "static3.tildacdn.com",
  "static4.tildacdn.com",
  "neo.tildacdn.com"
]);

const urlPattern = /https?:\/\/(?:static\d?|neo)\.tildacdn\.com\/[^&"' <>)\\]+/g;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanUrl(value) {
  return value
    .replace(/&quot;.*/g, "")
    .replace(/&amp;/g, "&")
    .replace(/[.,;]+$/g, "");
}

function toLocalPath(rawUrl) {
  const url = new URL(rawUrl);
  const parts = url.pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
  const basename = parts.pop() || "asset";
  const safeBase = basename.replace(/[^\w.\-]+/g, "_");
  const safeParts = parts.map((part) => part.replace(/[^\w.\-]+/g, "_"));
  const relative = path.posix.join("assets", "vendor", url.hostname, ...safeParts, safeBase);
  return {
    filePath: path.join(projectRoot, relative),
    publicPath: `/${relative.replace(/\\/g, "/")}`
  };
}

function collectFromText(text, queue, seen) {
  const matches = text.replace(/\\\//g, "/").match(urlPattern) || [];
  matches.map(cleanUrl).forEach((rawUrl) => {
    try {
      const url = new URL(rawUrl);
      if (allowedHosts.has(url.hostname) && !seen.has(rawUrl)) {
        seen.add(rawUrl);
        queue.push(rawUrl);
      }
    } catch (error) {
      // Ignore malformed URLs left inside escaped Tilda payloads.
    }
  });
}

function decodeResponse(buffer, encoding) {
  const normalized = String(encoding || "").toLowerCase();
  if (normalized.includes("br")) return zlib.brotliDecompressSync(buffer);
  if (normalized.includes("gzip") || (buffer[0] === 0x1f && buffer[1] === 0x8b)) return zlib.gunzipSync(buffer);
  if (normalized.includes("deflate")) return zlib.inflateSync(buffer);
  return buffer;
}

function shouldRefetchAsset(filePath) {
  if (!fs.existsSync(filePath)) return true;
  const extension = path.extname(filePath).toLowerCase();
  if (![".js", ".css"].includes(extension)) return false;
  const buffer = fs.readFileSync(filePath);
  return (
    (buffer[0] === 0x1f && buffer[1] === 0x8b) ||
    buffer.includes(Buffer.from([0xef, 0xbf, 0xbd]))
  );
}

function request(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("http://") ? http : https;
    const req = client.get(
      url,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Accept: "*/*",
          "Accept-Encoding": "gzip, deflate, br",
          Referer: "https://sappodetailing.ru/"
        },
        timeout: 30000
      },
      (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 5) {
          res.resume();
          const next = new URL(res.headers.location, url).toString();
          resolve(request(next, redirects + 1));
          return;
        }
        if (res.statusCode >= 400) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          try {
            resolve(decodeResponse(Buffer.concat(chunks), res.headers["content-encoding"]));
          } catch (error) {
            reject(error);
          }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("Request timeout"));
    });
    req.on("error", reject);
  });
}

async function main() {
  ensureDir(assetsDir);
  ensureDir(dataDir);

  const queue = [];
  const seen = new Set();
  const assetMap = {};
  const failed = [];

  fs.readdirSync(researchDir)
    .filter((file) => file.endsWith(".html"))
    .forEach((file) => {
      collectFromText(fs.readFileSync(path.join(researchDir, file), "utf8"), queue, seen);
    });

  [
    "https://static.tildacdn.com/js/tilda-searchwidget-1.0.min.js",
    "https://static.tildacdn.com/css/tilda-searchwidget-1.0.min.css"
  ].forEach((url) => {
    if (!seen.has(url)) {
      seen.add(url);
      queue.push(url);
    }
  });

  for (let index = 0; index < queue.length; index += 1) {
    const rawUrl = queue[index];
    if (/tilda-searchwidget-$/.test(rawUrl)) continue;
    const target = toLocalPath(rawUrl);
    ensureDir(path.dirname(target.filePath));

    if (shouldRefetchAsset(target.filePath)) {
      try {
        const buffer = await request(rawUrl);
        fs.writeFileSync(target.filePath, buffer);
      } catch (error) {
        failed.push({ url: rawUrl, error: error.message });
        continue;
      }
    }

    assetMap[rawUrl] = target.publicPath;

    if (/\.(css|js)$/i.test(target.filePath)) {
      const text = fs.readFileSync(target.filePath, "utf8");
      collectFromText(text, queue, seen);
    }
  }

  Object.entries(assetMap)
    .filter(([, localPath]) => /\.(css|js)$/i.test(localPath))
    .forEach(([, localPath]) => {
      const filePath = path.join(projectRoot, localPath.replace(/^\//, ""));
      let text = fs.readFileSync(filePath, "utf8");
      Object.entries(assetMap)
        .sort((a, b) => b[0].length - a[0].length)
        .forEach(([remote, local]) => {
          text = text.split(remote).join(local);
          text = text.split(remote.replace(/&/g, "&amp;")).join(local);
        });
      fs.writeFileSync(filePath, text);
    });

  fs.writeFileSync(mapPath, JSON.stringify(assetMap, null, 2));
  fs.writeFileSync(path.join(projectRoot, "_research", "asset-failures.json"), JSON.stringify(failed, null, 2));
  console.log(`Collected ${Object.keys(assetMap).length} asset URLs, failed ${failed.length}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
