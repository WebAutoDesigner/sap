const fs = require("fs");
const path = require("path");
const routes = require("../_data/routes");

const projectRoot = path.resolve(__dirname, "..");
const siteDir = path.join(projectRoot, "site");
const broken = [];

function pageFile(permalink) {
  if (permalink === "/") return path.join(siteDir, "index.html");
  return path.join(siteDir, permalink, "index.html");
}

routes.forEach((route) => {
  const file = pageFile(route.permalink);
  if (!fs.existsSync(file)) {
    broken.push(`Missing page ${route.permalink}`);
    return;
  }
  const html = fs.readFileSync(file, "utf8");
  const localAssets = [...html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)].map((match) => match[1]);
  localAssets.forEach((asset) => {
    const assetPath = path.join(siteDir, asset);
    if (!fs.existsSync(assetPath)) broken.push(`Missing asset ${asset} on ${route.permalink}`);
  });
  if (/mc\.yandex\.ru|VK-RTRG|tildastatscript/.test(html)) {
    broken.push(`Tracking script still present on ${route.permalink}`);
  }
});

if (broken.length) {
  console.error(broken.join("\n"));
  process.exit(1);
}

console.log(`Checked ${routes.length} pages and local asset references.`);
