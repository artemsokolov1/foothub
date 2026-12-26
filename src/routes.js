import { GAMES } from "./games/catalog.js";

export function pagePath(route) {
  return route ? `/${route}/` : "/";
}

// Исторические адреса ручного выпуска. Основные пути подтверждены в
// src/data/express.json за 26.12.2026 и в опубликованных статьях.
export const MATCH_REDIRECTS = {
  "/football/26-12-2026-fulham-brighton-and-hove-albion/": "/football/26-12-2026-fulham-brighton-hove-albion/",
  "/football/26-12-2026-tottenham-hotspur-bournemouth/": "/football/26-12-2026-tottenham-hotspur-afc-bournemouth/",
};

export function matchPath(path) {
  if (typeof path !== "string") return "";
  const normal = path.replace(/^(\/(?:football|hockey|esports)\/[^/?#]+)$/, "$1/");
  return Object.hasOwn(MATCH_REDIRECTS, normal) ? MATCH_REDIRECTS[normal] : normal;
}

export const ROUTE_META = {
  "": {
    title: "FootHub — расписание матчей и прогнозы на спорт",
    description: "Футбол, хоккей и киберспорт на FootHub. Расписание матчей по Москве и вашему времени, разборы команд и прогнозы.",
    heading: "FootHub — расписание матчей и прогнозы на спорт",
  },
  football: {
    title: "Футбол сегодня — расписание матчей и прогнозы | FootHub",
    description:
      "Футбольные матчи на сегодня и ближайшие дни. Время начала по Москве, коэффициенты и разборы отдельных встреч.",
    heading: "Футбол сегодня",
  },
  hockey: {
    title: "Хоккей сегодня — расписание матчей КХЛ и НХЛ | FootHub",
    description:
      "Календарь хоккейных матчей КХЛ и НХЛ. Команды, время начала по Москве и коэффициенты на ближайшие встречи.",
    heading: "Хоккей сегодня",
  },
  esports: {
    title: "Расписание CS2 и Dota 2 на неделю | FootHub",
    description:
      "Календарь матчей CS2 и Dota 2 на ближайшие семь дней. Команды, турниры, форматы серий и время начала по Москве.",
    heading: "Расписание матчей CS2 и Dota 2",
  },
  games: {
    title: "Мини-игры про футбол — играть бесплатно | FootHub",
    description:
      "Бесплатные мини-игры про футбол: говорящий Бен, кубик и «кто выиграет». Без регистрации, прямо в браузере. 18+, для развлечения.",
    heading: "Мини-игры про футбол",
  },
  ...Object.fromEntries(GAMES.map(game => [`games/${game.slug}`, {
    title: `${game.title} — игра | FootHub`,
    description: game.rule,
    heading: game.title,
  }])),
};
