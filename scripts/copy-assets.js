const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const fromDir = path.join(projectRoot, "assets");
const toDir = path.join(projectRoot, "site", "assets");
const runtimeOnly = process.argv.includes("--runtime");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function sameFile(source, target) {
  if (!fs.existsSync(target)) return false;
  const a = fs.statSync(source);
  const b = fs.statSync(target);
  if (a.size !== b.size) return false;
  return fs.readFileSync(source).equals(fs.readFileSync(target));
}

function copyDir(sourceDir, targetDir) {
  ensureDir(targetDir);
  fs.readdirSync(sourceDir, { withFileTypes: true }).forEach((entry) => {
    const source = path.join(sourceDir, entry.name);
    const target = path.join(targetDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(source, target);
      return;
    }
    if (sameFile(source, target)) return;
    ensureDir(path.dirname(target));
    fs.copyFileSync(source, target);
  });
}

if (runtimeOnly) {
  ["app.css", "app.js"].forEach((file) => {
    const source = path.join(fromDir, file);
    const target = path.join(toDir, file);
    if (!fs.existsSync(source)) return;
    ensureDir(path.dirname(target));
    if (!sameFile(source, target)) fs.copyFileSync(source, target);
  });
  console.log("Copied runtime assets to site/assets.");
} else {
  copyDir(fromDir, toDir);
  console.log("Copied assets to site/assets.");
}
