const path = require("path");
const { spawnSync } = require("child_process");

const projectRoot = path.resolve(__dirname, "..");
const page = process.argv[2];
const eleventyBin = path.join(
  projectRoot,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "eleventy.cmd" : "eleventy"
);

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: "inherit",
    shell: process.platform === "win32" && /\.cmd$/i.test(command)
  });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status || 1);
}

if (!page) {
  console.error("Usage: npm run quick:page -- /price/");
  process.exit(1);
}

run(process.execPath, [path.join(projectRoot, "scripts", "prepare-pages.js"), "--page", page]);
run(eleventyBin, []);
run(process.execPath, [path.join(projectRoot, "scripts", "copy-assets.js"), "--runtime"]);
