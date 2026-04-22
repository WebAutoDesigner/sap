const fs = require("fs");
const path = require("path");
const routes = require("../_data/routes");
const site = require("../_data/site");

const projectRoot = path.resolve(__dirname, "..");
const srcDir = path.join(projectRoot, "src");
const pagesDir = path.join(projectRoot, "_research", "pages");
const assetMapPath = path.join(projectRoot, "_data", "asset-map.json");
const assetMap = fs.existsSync(assetMapPath) ? require(assetMapPath) : {};

function selectedRoutes() {
  const pageArgIndex = process.argv.indexOf("--page");
  const pageValue = pageArgIndex >= 0 ? process.argv[pageArgIndex + 1] : process.env.PAGE;
  if (!pageValue) return routes;

  const normalized = pageValue.startsWith("/") || pageValue.endsWith(".html")
    ? pageValue
    : `/${pageValue.replace(/^\/+/, "").replace(/\/?$/, "/")}`;

  const matches = routes.filter((route) => (
    route.permalink === normalized ||
    route.permalink.replace(/\/$/, "") === normalized.replace(/\/$/, "") ||
    route.output === pageValue ||
    route.source === pageValue ||
    route.title === pageValue
  ));

  if (!matches.length) {
    throw new Error(`No route matched page selector: ${pageValue}`);
  }
  return matches;
}

function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function stripThirdPartyTracking(html) {
  return html
    .replace(/<script\b[^>]*src=["'][^"']*tilda-fallback[^"']*["'][\s\S]*?<\/script>/gi, "")
    .replace(/<script\b[^>]*src=["'][^"']*tilda-lazyload-1\.0\.min\.js[^"']*["'][\s\S]*?<\/script>/gi, "")
    .replace(/<script\b[^>]*src=["']https:\/\/api-maps\.yandex\.ru\/[^"']*["'][^>]*><\/script>\s*<script>ymaps\.ready\(init\);[\s\S]*?<\/script>/gi, "")
    .replace(/<link\b[^>]*rel=["']dns-prefetch["'][^>]*(?:static|ws)\.tildacdn\.com[^>]*>/gi, "")
    .replace(/<link\b[^>]*href=["']https:\/\/(?:static|ws)\.tildacdn\.com["'][^>]*>/gi, "")
    .replace(/<!-- nominify begin -->[\s\S]*?<!-- nominify end -->/gi, "")
    .replace(/<script type="text\/javascript">window\.dataLayer=window\.dataLayer\|\|\[\];<\/script>/gi, "")
    .replace(/<!-- VK Pixel Code -->[\s\S]*?<!-- End VK Pixel Code -->/gi, "")
    .replace(/<!-- Stat -->[\s\S]*?(?=<!-- VK Pixel code|<\/body>)/gi, "")
    .replace(/<!-- VK Pixel code \(noscript\) -->[\s\S]*?<!-- End VK Pixel code \(noscript\) -->/gi, "")
    .replace(/<script\b[^>]*src=["']https:\/\/mc\.yandex\.ru\/[^"']*["'][\s\S]*?<\/script>/gi, "")
    .replace(/<script\b[^>]*src=["']https:\/\/vk\.com\/[^"']*["'][\s\S]*?<\/script>/gi, "")
    .replace(/<noscript><img src=["']https:\/\/vk\.com\/rtrg[^>]*><\/noscript>/gi, "");
}

function rewriteAssets(html) {
  let next = html;
  Object.entries(assetMap)
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([remote, local]) => {
      next = next.split(remote).join(local);
      next = next.split(remote.replace(/&/g, "&amp;")).join(local);
    });
  return next;
}

function rewriteDynamicWidgetUrls(html) {
  return html
    .replace(/https:\/\/static\.tildacdn\.com\/js\/tilda-searchwidget-/g, "/assets/vendor/static.tildacdn.com/js/tilda-searchwidget-")
    .replace(/https:\/\/static\.tildacdn\.com\/css\/tilda-searchwidget-/g, "/assets/vendor/static.tildacdn.com/css/tilda-searchwidget-")
    .replace(/https:\/\/search\.tildacdn\.com\/static\/tilda-searchwidget-/g, "/assets/vendor/static.tildacdn.com/js/tilda-searchwidget-");
}

function rewriteInternalLinks(html) {
  return html
    .replace(/https?:\/\/sappodetailing\.ru(\/[a-z0-9\-\/]*)/gi, "$1")
    .replace(/href=["']\/contact["']/gi, 'href="/contact/"')
    .replace(/href=["']\/price["']/gi, 'href="/price/"')
    .replace(/href=["']\/vse-uslugi["']/gi, 'href="/vse-uslugi/"')
    .replace(/href=["']\/detailing-komplex["']/gi, 'href="/detailing-komplex/"')
    .replace(/href=["']\/detailing-kuzov-salon["']/gi, 'href="/detailing-kuzov-salon/"')
    .replace(/href=["']\/novoe-avto["']/gi, 'href="/novoe-avto/"')
    .replace(/href=["']\/anti-rain["']/gi, 'href="/anti-rain/"')
    .replace(/href=["']\/pokritite-kuzova["']/gi, 'href="/pokritite-kuzova/"')
    .replace(/href=["']\/polirovka["']/gi, 'href="/polirovka/"')
    .replace(/href=["']\/okleyka-antigraviynoy-plenkoy["']/gi, 'href="/okleyka-antigraviynoy-plenkoy/"')
    .replace(/href=["']\/okleyka-cvetnoy-plenkoy["']/gi, 'href="/okleyka-cvetnoy-plenkoy/"')
    .replace(/href=["']\/detailing-mototsiklov["']/gi, 'href="/detailing-mototsiklov/"')
    .replace(/href=["']\/restavratsiya-kozhi["']/gi, 'href="/restavratsiya-kozhi/"')
    .replace(/href=["']\/ceny-na-detailing["']/gi, 'href="/ceny-na-detailing/"')
    .replace(/href=["']\/detailing-uslugi["']/gi, 'href="/detailing-uslugi/"');
}

function applyContactOverrides(html) {
  const { contacts } = site;
  return html
    .replace(contacts.oldPhonePatterns.display, contacts.phoneDisplay)
    .replace(contacts.oldPhonePatterns.hrefPlus, contacts.phoneDisplay)
    .replace(contacts.oldPhonePatterns.digits, contacts.phoneDigits)
    .replace(contacts.oldPhonePatterns.landlineDigits, contacts.phoneDigits)
    .replace(/tel:\s*\+?70000000000/g, contacts.phoneHref)
    .replace(/Специалист\s+SAPP[A-Z]*DETAILING/g, "Менеджер");
}

function applyQuizTextOverrides(html) {
  const quizDescription = "Получите расчет стоимости услуги от менеджера детейлинг центра";
  return html.replace(
    /(<span class="t862__quiz-description-text" field="descr">)[\s\S]*?(<\/span>)/i,
    `$1${quizDescription}$2`
  );
}

function updateRecord(html, recid, updater) {
  const pattern = new RegExp(`<div id="${recid}" class="[^"]*\\br\\b[^"]*\\bt-rec\\b[^"]*"[\\s\\S]*?(?=<div id="rec\\d+" class="[^"]*\\br\\b[^"]*\\bt-rec\\b|<footer|</body>)`, "i");
  return html.replace(pattern, updater);
}

function replaceTextFieldInRecord(html, recid, fieldId, value) {
  return updateRecord(html, recid, (record) => record.replace(
    new RegExp(`(<[^>]+field=['"]tn_text_${fieldId}['"][^>]*>)[\\s\\S]*?(</[^>]+>)`, "i"),
    `$1${value}$2`
  ));
}

function replaceElementAtomContentInRecord(html, recid, elementId, value) {
  return updateRecord(html, recid, (record) => {
    const elementPattern = new RegExp(`(<div class=['"]t396__elem[^'"]*\\btn-elem__\\d+${elementId}\\b[\\s\\S]*?data-elem-id=['"]${elementId}['"][\\s\\S]*?<div class=['"]tn-atom['"][^>]*>)[\\s\\S]*?(</div>)`, "i");
    return record.replace(elementPattern, `$1${value}$2`);
  });
}

function removeZeroElementInRecord(html, recid, elementId) {
  return updateRecord(html, recid, (record) => {
    const styleRulePattern = new RegExp(`#${recid}[^{}]*\\[data-elem-id=["']${elementId}["'][^{}]*\\{[^{}]*\\}`, "g");
    let nextRecord = record.replace(styleRulePattern, "");
    const marker = new RegExp(`<div class='t396__elem[^']*\\btn-elem__\\d+${elementId}\\b[\\s\\S]*?data-elem-id='${elementId}'`, "i");
    const match = marker.exec(nextRecord);
    if (!match) return nextRecord;
    const start = match.index;
    const rest = nextRecord.slice(start + match[0].length);
    const nextElement = rest.search(/<div class='t396__elem/i);
    if (nextElement < 0) return nextRecord;
    const end = start + match[0].length + nextElement;
    return nextRecord.slice(0, start) + nextRecord.slice(end);
  });
}

function removeZeroElementsByAsset(html, assetFragment) {
  return html.replace(/<div class='t396__elem[\s\S]*?(?=<div class='t396__elem|<\/div>\s*<\/div>\s*<\/div>\s*<script>)/gi, (element) => (
    element.includes(assetFragment) ? "" : element
  ));
}

function replaceZeroImagesByAsset(html, assetFragment, replacementText) {
  return html.replace(/<div class='t396__elem[\s\S]*?(?=<div class='t396__elem|<\/div>\s*<\/div>\s*<\/div>\s*<script>)/gi, (element) => {
    if (!element.includes(assetFragment)) return element;

    let next = element
      .replace(/class='([^']*)'/, "class='$1 sappo-brand-title'")
      .replace(/data-elem-type='image'/, "data-elem-type='text'");

    next = next.replace(
      /<a class='tn-atom'([^>]*)>[\s\S]*?<\/a>/i,
      `<a class='tn-atom sappo-brand-title__link'$1>${replacementText}</a>`
    );

    return next;
  });
}

function applyClassDescriptionCleanup(html) {
  return html
    .replace(/представительские автомобили(?:\s|&nbsp;)+и(?:\s|&nbsp;)+суперкары/g, "представительские автомобили")
    .replace(/,\s*Ferrari,\s*Lamborghini,\s*Porsche,\s*Maserati/g, ", Porsche")
    .replace(/<br><br>Для владельцев микроавтобусов и&nbsp;автобусов, цена III класса \+ повышающий коэффициент в&nbsp;зависимости от&nbsp;размера транспортного средства, цена согласовывается в&nbsp;индивидуальном порядке\. Аналогично для владельцев авиационной и&nbsp;яхтенной техники\. Гидроциклы, мотоциклы, снегоходы, квадроциклы&nbsp;— проходят по&nbsp;I&nbsp;классу\.<br><br><span style="color: rgb\(0, 149, 218\);">P\.S: Оказание услуг в&nbsp;нашем центре выполняется исключительно по&nbsp;предварительной записи\.<\/span>/g, "");
}

function localAsset(url) {
  return assetMap[url] || assetMap[url.replace(/&/g, "&amp;")] || url;
}

function servicesBlock() {
  const serviceCards = site.services.map((service, index) => `
      <a class="sappo-services__card" href="${service.href}" style="--sappo-service-image: url('${localAsset(service.image)}');">
        <span class="sappo-services__name">${service.title}</span>
      </a>`).join("");

  return `
<section class="sappo-services" aria-labelledby="sappo-services-title">
  <div class="sappo-services__inner">
    <div class="sappo-services__head">
      <h2 id="sappo-services-title">${site.home.servicesTitle}</h2>
      <p>${site.home.servicesDescription}</p>
    </div>
    <div class="sappo-services__grid">
${serviceCards}
    </div>
  </div>
</section>`;
}

function reviewsBlock() {
  const reviewCards = site.reviews.items.map((review, index) => {
    const initial = (review.name || "").trim().slice(0, 1) || "?";
    const source = site.reviewSources[review.source] || site.reviewSources.twogis;
    return `
        <article class="sappo-reviews__card">
          <div class="sappo-reviews__top">
            <span class="sappo-reviews__avatar">${initial}</span>
            <div class="sappo-reviews__meta">
              <span class="sappo-reviews__name">${review.name}</span>
              <span class="sappo-reviews__stars" aria-label="5 Р·РІРµР·Рґ РёР· 5">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
            </div>
            <span class="sappo-reviews__source sappo-reviews__source--${source.className}" aria-hidden="true">${source.labelHtml}</span>
          </div>
          <p class="sappo-reviews__text">${review.text}</p>
        </article>`;
  }).join("");

  return `
<section class="sappo-reviews" aria-labelledby="sappo-reviews-title">
  <div class="sappo-reviews__inner">
    <h2 id="sappo-reviews-title">${site.reviews.title}</h2>
    <p class="sappo-reviews__lead">${site.reviews.description}</p>
    <div class="sappo-reviews__viewport" data-sappo-reviews>
      <div class="sappo-reviews__track">
${reviewCards}
      </div>
    </div>
    <div class="sappo-reviews__controls" aria-label="Листать отзывы">
      <button class="sappo-reviews__arrow" type="button" data-sappo-reviews-prev aria-label="Предыдущие отзывы">←</button>
      <button class="sappo-reviews__arrow" type="button" data-sappo-reviews-next aria-label="Следующие отзывы">→</button>
    </div>
  </div>
</section>`;
}

function applyHomeCustomisations(html, route) {
  if (route.permalink !== "/") return html;
  let next = html.replace(
    `<div class='tn-atom'field='tn_text_${site.tildaRecords.homeConsultDailyTextElement}'>ежедневно с 11:00 до 20:00</div>`,
    `<div class='tn-atom'field='tn_text_${site.tildaRecords.homeConsultDailyTextElement}'></div>`
  );
  next = next
    .replace(/https:\/\/sapposchool\.ru\/thanks/g, "/")
    .replace(/https:\/\/sapposchool\.ru\/\?utm_source=sappodetailing/g, "/")
    .replace(/https:\/\/sapposchool\.ru\//g, "/");
  next = updateRecord(next, site.tildaRecords.homeServicesRecord, servicesBlock);
  next = replaceTextFieldInRecord(next, "rec298772613", "1617133151715", site.home.priceDescription);
  next = replaceTextFieldInRecord(next, "rec298108578", "1617129994400", site.home.heroTitleHtml);
  next = replaceTextFieldInRecord(next, "rec298108578", "1631611060726", site.home.heroTitleHtml);
  next = replaceTextFieldInRecord(next, "rec298108578", "1719266388962", site.home.heroTitleMobileHtml);
  next = next.replace(/(<div id="rec298927244"(?=[\s>]))/i, `${reviewsBlock()}$1`);
  return next;
}

function applyServicesCustomisations(html, route) {
  if (route.permalink !== "/vse-uslugi/") return html;
  return replaceTextFieldInRecord(html, "rec340058761", "1625130888717", site.pages.servicesTitle);
}

function applyPriceCustomisations(html, route) {
  if (route.permalink !== "/price/" && route.permalink !== "/ceny-na-detailing/") return html;
  let next = replaceTextFieldInRecord(html, "rec1429065821", "176044172991052800", site.home.priceDescription);
  next = replaceTextFieldInRecord(next, "rec1429065821", "176044172991261480", site.pages.priceTitle);
  return applyClassDescriptionCleanup(next);
}

function applyContactCustomisations(html, route) {
  if (route.permalink !== "/contact/") return html;
  let next = replaceTextFieldInRecord(html, "rec351450099", "1642970438006", "");
  next = replaceElementAtomContentInRecord(next, "rec351450099", "1630401683461", site.contactBlock.address);
  next = replaceTextFieldInRecord(next, "rec351450099", "1642938166224", site.contactBlock.hours);
  next = replaceTextFieldInRecord(next, "rec351450099", "1642938271482", "");
  next = replaceTextFieldInRecord(next, "rec351450099", "1630401738225", "");
  next = replaceTextFieldInRecord(next, "rec351450099", "1642940683216", "");
  next = replaceElementAtomContentInRecord(next, "rec351450099", "1642940030507", "");
  next = replaceElementAtomContentInRecord(next, "rec351450099", "1642940030503", "");
  [
    "1630401738225",
    "1642940683216",
    "1642940030507",
    "1642940030503",
    "1642948482825",
    "1643031805857",
    "1643032275237"
  ].forEach((elementId) => {
    next = removeZeroElementInRecord(next, "rec351450099", elementId);
  });
  return next;
}

function contactBlock() {
  const { brandName, contacts, contactBlock: contact } = site;
  const socials = contact.socials.map((social) => `
        <a class="sappo-contacts__social" href="${social.href}" target="_blank" rel="noopener" aria-label="${social.label}">
          <img src="${localAsset(social.icon)}" alt="">
        </a>`).join("");

  return `
<section class="sappo-contacts" aria-labelledby="sappo-contacts-title">
  <div class="sappo-contacts__inner">
    <h2 id="sappo-contacts-title">КОНТАКТЫ:</h2>
    <div class="sappo-contacts__grid">
      <div class="sappo-contacts__studio">
        <h3>${brandName}</h3>
        <p>${contact.description}</p>
        <div class="sappo-contacts__socials" aria-label="Социальные сети">
${socials}
        </div>
      </div>
      <div class="sappo-contacts__list">
        <a href="${contacts.phoneHref}">${contacts.phoneDisplay}</a>
        <a href="mailto:${contacts.email}">${contacts.email}</a>
        <p>${contact.address}</p>
        <p>${contact.hours}</p>
      </div>
    </div>
  </div>
</section>`;
}

function applyHomeContactCustomisations(html, route) {
  if (route.permalink !== "/") return html;
  return updateRecord(html, "rec298947683", contactBlock);
}

function footerLinksBlock() {
  const primaryLinks = site.footerLinks.primary.map((link) => (
    `      <a href="${link.href}">${link.label}</a>`
  )).join("\n");
  const legalLinks = site.footerLinks.legal.map((link) => (
    `      <a href="${link.href}">${link.label}</a>`
  )).join("\n");

  return `
<section class="sappo-footer-links" aria-label="Навигация внизу страницы">
  <div class="sappo-footer-links__inner">
    <nav class="sappo-footer-links__column sappo-footer-links__column--primary" aria-label="Основные разделы">
${primaryLinks}
    </nav>
    <nav class="sappo-footer-links__column sappo-footer-links__column--legal" aria-label="Документы">
${legalLinks}
    </nav>
  </div>
</section>`;
}

function applyFooterLinksCustomisations(html) {
  let next = html;
  let inserted = false;
  site.tildaRecords.footerRecords.forEach((recid) => {
    if (!next.includes(`<div id="${recid}"`)) return;
    next = updateRecord(next, recid, () => {
      if (inserted) return "";
      inserted = true;
      return footerLinksBlock();
    });
  });

  if (!inserted && !next.includes("sappo-footer-links")) {
    next = next.replace(/(<\/footer>)/i, `${footerLinksBlock()}$1`);
  }

  return next;
}

function applyHeadCityCleanup(html, route) {
  return html.replace(/(<head\b[^>]*>[\s\S]*?<\/head>)/i, (head) => head
    .replace(/\s+в Санкт-Петербурге/g, "")
    .replace(/\s+в&nbsp;Санкт-Петербурге/g, "")
    .replace(/\s+В Санкт-Петербурге/g, "")
    .replace(/\s+В&nbsp;Санкт-Петербурге/g, "")
    .replace(/\s+\|\s*Sappodetailing/g, " | Sappodetailing")
    .replace(/\s+—\s*Sappodetailing/g, " — Sappodetailing")
    .replace(/\s+\./g, ".")
  );
}

function removeOldCityReferences(html) {
  const oldCity = "\u0421\u0430\u043d\u043a\u0442-\u041f\u0435\u0442\u0435\u0440\u0431\u0443\u0440\u0433";
  const oldStreet = "\u043f\u0440. \u042e\u0440\u0438\u044f \u0413\u0430\u0433\u0430\u0440\u0438\u043d\u0430, \u0434. 2, \u043a\u043e\u0440\u043f. 3";
  const oldStreetNoComma = "\u043f\u0440. \u042e\u0440\u0438\u044f \u0413\u0430\u0433\u0430\u0440\u0438\u043d\u0430, \u0434. 2 \u043a\u043e\u0440\u043f. 3";
  const oldStreetShort = "\u043f\u0440. \u042e\u0440\u0438\u044f \u0413\u0430\u0433\u0430\u0440\u0438\u043d\u0430, \u0434. 2, \u043a. 3";

  return html
    .replace(new RegExp(`\u0420\u043e\u0441\u0441\u0438\u044f,\\s*\u0433\\.\\s*${oldCity},\\s*${oldStreetNoComma}`, "g"), "")
    .replace(new RegExp(`\\s*<br\\s*/?>\\s*\u0424\u0430\u043a\u0442\u0438\u0447\u0435\u0441\u043a\u0438\u0439 \u0430\u0434\u0440\u0435\u0441:\\s*196105,\\s*<br\\s*/?>\\s*\u0433\\.\\s*,\\s*<br\\s*/?>\\s*${oldStreetShort}`, "g"), "")
    .replace(new RegExp(`196105,\\s*${oldCity},\\s*${oldStreet}`, "g"), "")
    .replace(new RegExp(`${oldCity},\\s*<br\\s*/?>\\s*${oldStreet}`, "g"), "")
    .replace(new RegExp(`${oldCity},\\s*${oldStreet}`, "g"), "")
    .replace(new RegExp(oldStreetShort, "g"), "")
    .replace(new RegExp(oldStreet, "g"), "")
    .replace(new RegExp(oldStreetNoComma, "g"), "")
    .replace(new RegExp(`\\s+[\u0432\u0412](?:&nbsp;|\\s)+${oldCity}`, "g"), "")
    .replace(new RegExp(oldCity, "g"), "");
}

function restoreAbsoluteSeoUrls(html, route) {
  const canonical = `https://sappodetailing.ru${route.permalink === "/" ? "" : route.permalink.replace(/\/$/, "")}`;
  return html
    .replace(/(<meta property="og:url" content=")[^"]*("[^>]*>)/i, `$1${canonical}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*("[^>]*>)/i, `$1${canonical}$2`);
}

function injectLocalRuntime(html) {
  const runtime = '<link rel="stylesheet" href="/assets/app.css"><script src="/assets/app.js" defer></script>';
  if (html.includes(runtime)) return html;
  return html.replace("</body>", `${runtime}</body>`);
}

function injectBrandCriticalStyles(html) {
  if (html.includes("sappo-brand-critical")) return html;
  const styles = `<style id="sappo-brand-critical">
.sappo-brand-title{top:71px!important;left:calc(50% - 600px + 20px)!important;width:190px!important;height:27px!important;z-index:150!important;text-align:left!important}
#rec1429065821 .sappo-brand-title{top:48px!important}
.sappo-brand-title .tn-atom{display:flex!important;align-items:center!important;justify-content:flex-start!important;width:190px!important;height:27px!important;color:#fff!important;font-family:Geometria,Montserrat,Arial,sans-serif!important;font-size:16px!important;line-height:1.55!important;font-weight:500!important;letter-spacing:0!important;white-space:nowrap!important;text-decoration:none!important}
@media (max-width:520px){.sappo-brand-title{top:24px!important;left:16px!important;width:150px!important}.sappo-brand-title .tn-atom{width:150px!important;font-size:12px!important}}
</style>`;
  return html.replace("</head>", `${styles}</head>`);
}

function removeRecord(html, recid) {
  const pattern = new RegExp(`<div id="${recid}" class="[^"]*\\br\\b[^"]*\\bt-rec\\b[^"]*"[\\s\\S]*?(?=<div id="rec\\d+" class="[^"]*\\br\\b[^"]*\\bt-rec\\b|<footer|</body>)`, "i");
  return html.replace(pattern, "");
}

function consultationBlock() {
  const { contacts, consultation } = site;
  return `
<section class="sappo-consultation" aria-label="Остались вопросы?">
  <div class="sappo-consultation__card">
    <div class="sappo-consultation__intro">
      <h2>${consultation.titleHtml}</h2>
      <a class="sappo-consultation__phone" href="${contacts.phoneHref}">${contacts.phoneDisplay}</a>
    </div>
    <div class="sappo-consultation__formarea">
      <p class="sappo-consultation__copy">${consultation.description}</p>
      <form class="sappo-consultation__form" novalidate>
        <input type="text" name="name" placeholder="${consultation.namePlaceholder}" autocomplete="name">
        <input type="tel" name="phone" placeholder="${consultation.phonePlaceholder}" autocomplete="tel" required aria-required="true">
        <label class="sappo-consultation__agree">
          <input type="checkbox" checked required aria-required="true">
          <span>${consultation.consentHtml}</span>
        </label>
        <button type="submit">${consultation.buttonText}</button>
        <div class="js-errorbox-all sappo-consultation__message" style="display:none;"><span class="js-rule-error-req">${consultation.errorText}</span></div>
        <div class="js-successbox sappo-consultation__message" style="display:none;"></div>
      </form>
    </div>
  </div>
</section>`;
}

function insertConsultationBlock(html) {
  const block = consultationBlock();
  const footerRecord = site.tildaRecords.footerRecords.find((recid) => html.includes(`<div id="${recid}"`));
  if (footerRecord) {
    return html.replace(new RegExp(`(<div id="${footerRecord}"(?=[\\s>]))`, "i"), `${block}$1`);
  }
  return html.replace(/(<footer\b)/i, `${block}$1`);
}

function applyPageCustomisations(html, route) {
  let next = html;
  if (route.permalink === "/vse-uslugi/") {
    site.tildaRecords.serviceSearchRecords.forEach((recid) => {
      next = removeRecord(next, recid);
    });
  }
  if (route.permalink === "/price/") {
    site.tildaRecords.priceSearchRecords.forEach((recid) => {
      next = removeRecord(next, recid);
    });
  }
  if (route.permalink === "/vse-uslugi/" || route.permalink === "/price/") {
    next = insertConsultationBlock(next);
  }
  return next;
}

function normalise(html, route) {
  const frontMatter = `---\npermalink: ${route.permalink}\n---\n`;
  let next = stripThirdPartyTracking(html);
  next = rewriteAssets(next);
  next = rewriteDynamicWidgetUrls(next);
  next = rewriteInternalLinks(next);
  next = applyPageCustomisations(next, route);
  next = injectLocalRuntime(next);
  next = restoreAbsoluteSeoUrls(next, route);
  next = applyContactOverrides(next);
  next = applyQuizTextOverrides(next);
  next = applyHomeCustomisations(next, route);
  next = applyServicesCustomisations(next, route);
  next = applyPriceCustomisations(next, route);
  next = applyContactCustomisations(next, route);
  next = applyHomeContactCustomisations(next, route);
  next = applyFooterLinksCustomisations(next);
  next = applyHeadCityCleanup(next, route);
  next = removeOldCityReferences(next);
  next = applyClassDescriptionCleanup(next);
  next = replaceZeroImagesByAsset(next, site.tildaRecords.shieldLogoAssetFragment, site.brandName);
  next = injectBrandCriticalStyles(next);
  next = next
    .replace(/<html lang="ru">/i, '<html lang="ru">')
    .replace(/data-tilda-stat-scroll="yes"/g, 'data-tilda-stat-scroll="no"');
  return frontMatter + next;
}

const routesToPrepare = selectedRoutes();

routesToPrepare.forEach((route) => {
  const source = path.join(pagesDir, route.source);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing downloaded page: ${source}`);
  }
  writeFile(path.join(srcDir, route.output), normalise(fs.readFileSync(source, "utf8"), route));
});

console.log(`Prepared ${routesToPrepare.length} Eleventy page${routesToPrepare.length === 1 ? "" : "s"}.`);
