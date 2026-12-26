// Только для этапа сборки Vite. В браузер не попадают ни архив, ни библиотека fs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROUTE_META, MATCH_REDIRECTS, matchPath, pagePath } from "./routes.js";
import { withForecast } from "./data/edition26.js";

const origin = "https://foothub.ru";
const sportKeys = ["football", "hockey", "esports"];
const esc = value => String(value ?? "").replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const jsonLd = data => JSON.stringify(data).replaceAll("<", "\\u003c");
const moscowDay = ms => new Date(ms + 10800000).toISOString().slice(0, 10);
const stamp = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow", day: "numeric", month: "short", year: "numeric",
  hour: "2-digit", minute: "2-digit",
});

function readJSON(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8")) || {};
  } catch {
    return {};
  }
}

function nav(route) {
  const links = { "": "Главная", football: "Футбол", hockey: "Хоккей", esports: "Киберспорт", games: "Игры" };
  if (route === "games") {
    for (const [slug, meta] of Object.entries(ROUTE_META)) {
      if (slug.startsWith("games/")) links[slug] = meta.heading;
    }
  }
  const anchors = Object.entries(links).filter(([slug]) => slug !== route)
    .map(([slug, name]) => '<a href="' + pagePath(slug) + '" style="color:#b6ff3c">' + esc(name) + '</a>');
  return '<nav aria-label="Разделы" style="display:flex;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem">' + anchors.join("") + '</nav>';
}

// Исходный HTML для посетителей до запуска React и для браузеров без JS.
// Явная дата остаётся верной, даже если ночной выпуск задержался.
export function prerender(route, published, now = Date.now()) {
  const kind = route || "football";
  const navigation = nav(route);
  if (!sportKeys.includes(kind)) return navigation;
  const today = moscowDay(now);
  const feed = readJSON("src/data/express.json")[kind];
  const calendar = kind === "esports" ? null : readJSON("public/calendar.json")[kind];
  const rows = new Map();
  function add(raw, fromFeed) {
    if (!raw?.home || !raw?.away) return;
    const row = kind === "football" ? withForecast(raw) : raw;
    const epoch = row.startTime ?? row.kickoffEpoch;
    const ms = Number.isFinite(epoch) ? epoch * 1000 :
      fromFeed ? Date.parse(feed.date + "T" + row.kickoff + ":00+03:00") : NaN;
    if (!Number.isFinite(new Date(ms).getTime())) return;
    const day = moscowDay(ms);
    if (day < today || (kind === "esports" && ms <= now)) return;
    const path = typeof row.page === "string" ? matchPath(row.page) : "";
    const href = path.startsWith("/" + kind + "/") && published.has(path) ? path : "";
    if (!href && ms <= now && !fromFeed) return;
    const key = JSON.stringify([ms, row.home, row.away]);
    if (href || !rows.has(key)) rows.set(key, { row, ms, href });
  }
  if (Array.isArray(feed?.matches) && (kind === "esports" || feed.date === today)) {
    feed.matches.forEach(row => add(row, true));
  }
  if (Array.isArray(calendar)) calendar.forEach(row => add(row, false));
  const entries = [...rows.values()].sort((a,b) => a.ms - b.ms);
  if (!entries.length) return navigation;
  const cards = entries.filter(({ href }, i) => i < 12 || href).map(({ row, ms, href }) => {
    const info = [row.league || row.game, stamp.format(ms) + " МСК"].filter(Boolean).map(esc).join(" · ");
    const label = esc(row.home) + " — " + esc(row.away);
    const title = href ? '<a href="' + href + '" style="color:#b6ff3c">' + label + '</a>' : label;
    return '<li style="margin:0 0 1rem"><small>' + info + '</small><br><b>' + title + '</b></li>';
  });
  return navigation + '<ul id="schedule" style="list-style:none;padding:0">' + cards.join("") + '</ul>';
}

// Первые шаблоны 2026 года не содержат JSON-LD либо описывают экспресс
// как отдельную игру. Обновляем только их метаданные, сохраняя заголовки.
function legacyHead(source, path, heading) {
  const match = path.match(/^\/(football|hockey|esports)\/(?:(?:27-08-2026|28-08-2026)-[\w-]+|express-(?:2[7-9]-08|3[01]-08|0[12]-09)-2026-\d+|19-11-2026-niznekamsk-skastpetersburg)\/$/);
  if (!match || !heading || source.includes('name="twitter:image"') ||
      !source.includes('property="og:image" content="https://foothub.ru/logo.png"') ||
      !source.includes('<link rel="canonical" href="' + origin + path + '"') ||
      !existsSync("dist/brand/social.jpg")) return source;
  const description = source.match(/<meta name="description" content="([^"]+)"/)?.[1];
  const name = source.match(/<h1>([^<]+)<\/h1>/)?.[1];
  if (!description || !name) return source;
  const script = data => '<script type="application/ld+json">' + jsonLd(data) + '</script>';
  const article = script({
    "@context": "https://schema.org", "@type": "Article",
    headline: heading, description, url: origin + path, mainEntityOfPage: origin + path,
    inLanguage: "ru-RU", publisher: { "@type": "Organization", name: "FootHub", url: origin + "/" },
  });
  let result;
  if (!source.includes('application/ld+json')) {
    const sport = match[1];
    const label = { football: "Футбол", hockey: "Хоккей", esports: "Киберспорт" }[sport];
    const crumbs = script({
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [["FootHub", "/"], [label, "/" + sport + "/"], [name, path]]
        .map(([name, part], i) => ({ "@type": "ListItem", position: i + 1, name, item: origin + part })),
    });
    result = source.replace("</head>", () => article + crumbs + "</head>");
  } else {
    if (source.includes('"@type":"Article"') || !/^(?:Экспресс дня |.+: превью матча$)/.test(heading)) return source;
    result = source.replace(/<script type="application\/ld\+json">([^<]+)<\/script>/, (tag, raw) => {
      let event;
      try { event = JSON.parse(raw); } catch { return tag; }
      return event?.["@type"] === "SportsEvent" && event.url === origin + path && !event.location ? article : tag;
    });
    if (result === source) return source;
  }
  return result
    .replace('property="og:image" content="https://foothub.ru/logo.png"', 'property="og:image" content="https://foothub.ru/brand/social.jpg"')
    .replace('name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"')
    .replace("</head>", '<meta name="twitter:image" content="https://foothub.ru/brand/social.jpg" /></head>');
}

// Карточка с прогнозом — статья. Нельзя выдавать время игры за дату публикации,
// дописывать адрес стадиона или приписывать текст вымышленному автору.
export function archiveMeta(source, path) {
  if (!source.includes("<article>")) return source;
  const canonical = origin + path;
  const heading = source.match(/<title>([^<]+)<\/title>/)?.[1];
  const legacy = legacyHead(source, path, heading);
  if (legacy !== source) return legacy;
  if (!heading || !/: (?:прогноз на |превью матча )/.test(heading)) return source;
  let headline;
  let result = source.replace(/<script type="application\/ld\+json">([^<]+)<\/script>/g, (tag, raw) => {
    let event;
    try { event = JSON.parse(raw); } catch { return tag; }
    if (event?.["@type"] !== "SportsEvent" || !event.name || event.location || event.url !== canonical) return tag;
    const date = new Date(event.startDate);
    if (!Number.isFinite(date.getTime())) return tag;
    const stamp = date.toLocaleDateString("ru-RU", {
      timeZone: "Europe/Moscow", day: "numeric", month: "long", year: "numeric",
    }).replace(/\s+г\.$/, "");
    const kind = heading.includes(": прогноз на ") ? "прогноз на " : "превью матча ";
    headline = event.name + ": " + kind + stamp;
    const article = {
      "@context": "https://schema.org", "@type": "Article",
      headline, description: event.description, url: canonical, mainEntityOfPage: canonical,
      inLanguage: "ru-RU", publisher: { "@type": "Organization", name: "FootHub", url: origin + "/" },
    };
    return '<script type="application/ld+json">' + jsonLd(article) + '</script>';
  });
  if (!headline) return source;
  result = result
    .replace(/<title>[^<]+<\/title>/, () => '<title>' + esc(headline) + '</title>')
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g, (_, tag) => tag + esc(headline));
  if (existsSync("dist/brand/social.jpg") && !result.includes('name="twitter:image"') &&
      result.includes('property="og:image" content="https://foothub.ru/logo.png"')) {
    result = result
      .replace('property="og:image" content="https://foothub.ru/logo.png"', 'property="og:image" content="https://foothub.ru/brand/social.jpg"')
      .replace('name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"')
      .replace("</head>", '<meta name="twitter:image" content="https://foothub.ru/brand/social.jpg" /></head>');
  }
  return result;
}

// Состав карты берётся из реальной сборки. У старых ссылок остаётся переход
// на одну редакцию разбора. Переход допустим только при наличии цели.
export function publishMap(published) {
  for (const [alias, target] of Object.entries(MATCH_REDIRECTS)) {
    if (!published.has(target)) continue;
    const dir = join("dist", alias.slice(1));
    if (!existsSync(join(dir, "index.html"))) continue;
    const html = '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Разбор матча | FootHub</title><link rel="canonical" href="' + origin + target + '">' +
      '<meta http-equiv="refresh" content="0; url=' + target + '"></head>' +
      '<body><a href="' + target + '">Открыть разбор матча</a></body></html>';
    writeFileSync(join(dir, "index.html"), html);
    published.delete(alias);
  }
  const paths = [...Object.keys(ROUTE_META).map(pagePath), ...[...published].sort()];
  const locs = paths.map(path => "  <url><loc>" + esc(origin + path) + "</loc></url>");
  writeFileSync("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + locs.join("\n") + "\n</urlset>\n");
}
