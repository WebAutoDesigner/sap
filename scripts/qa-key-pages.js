const fs = require("fs");
const path = require("path");
const routes = require("../_data/routes");
const site = require("../_data/site");

const projectRoot = path.resolve(__dirname, "..");
const siteDir = path.join(projectRoot, "site");
const errors = [];

function pageFile(permalink) {
  if (permalink === "/") return path.join(siteDir, "index.html");
  return path.join(siteDir, permalink, "index.html");
}

function pageExists(permalink) {
  return fs.existsSync(pageFile(permalink));
}

function readPage(permalink) {
  const file = pageFile(permalink);
  if (!fs.existsSync(file)) {
    errors.push(`Missing generated page: ${permalink}`);
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

site.qa.keyPages.forEach((page) => {
  const html = readPage(page.path);
  if (!html) return;

  page.requiredMarkup.forEach((fragment) => {
    if (!html.includes(fragment)) errors.push(`${page.path}: missing required fragment "${fragment}"`);
  });

  [...site.qa.forbiddenEverywhere, ...page.forbiddenMarkup].forEach((fragment) => {
    if (html.includes(fragment)) errors.push(`${page.path}: forbidden fragment is present "${fragment}"`);
  });

  if (!html.includes("t-records")) {
    errors.push(`${page.path}: Tilda baseline marker is missing`);
  }
});

site.services.forEach((service) => {
  if (!pageExists(service.href)) errors.push(`Service page is missing: ${service.href}`);
});

const homeHtml = readPage("/");
if (homeHtml) {
  const reviewsIndex = homeHtml.indexOf("class=\"sappo-reviews\"");
  const galleryIndex = homeHtml.indexOf("id=\"rec298927244\"");
  const servicesIndex = homeHtml.indexOf("class=\"sappo-services\"");
  const reviewCards = (homeHtml.match(/class="sappo-reviews__card"/g) || []).length;
  const serviceCards = (homeHtml.match(/class="sappo-services__card"/g) || []).length;

  if (reviewsIndex < 0 || galleryIndex < 0 || reviewsIndex > galleryIndex) {
    errors.push("Home: reviews block must be present before gallery");
  }
  if (servicesIndex < 0 || reviewsIndex < 0 || servicesIndex > reviewsIndex) {
    errors.push("Home: services block must be present before reviews");
  }
  if (reviewCards !== site.reviews.items.length) {
    errors.push(`Home: expected ${site.reviews.items.length} review cards, found ${reviewCards}`);
  }
  if (serviceCards !== site.services.length) {
    errors.push(`Home: expected ${site.services.length} service cards, found ${serviceCards}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Checked ${site.qa.keyPages.length} key pages, ${site.services.length} service links, and home component order.`);
