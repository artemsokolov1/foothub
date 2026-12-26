import { GAMES } from "./games/catalog.js";

export function pagePath(route) {
  return route ? `/${route}/` : "/";
}

export function matchPath(path) {
  return path?.replace(/^(\/(?:football|hockey|esports)\/[^/?#]+)$/, "$1/") || "";
}

export const ROUTE_META = {
  "": {
    title: "FootHub — расписание матчей и прогнозы на спорт",
    description: "Афиша матчей по Москве и вашему времени. Футбол, хоккей, киберспорт, прогнозы и бонусы букмекеров на FootHub.",
  },
  football: {
    title: "Прогнозы на футбол сегодня — бесплатно | FootHub",
    description:
      "Бесплатные прогнозы на футбол на сегодня: матчи дня, ставки экспертов и коэффициенты. Смотри разбор каждого матча и забирай фрибет.",
    heading: "Прогнозы на футбол сегодня",
  },
  hockey: {
    title: "Прогнозы на хоккей и КХЛ сегодня — бесплатно | FootHub",
    description:
      "Бесплатные прогнозы на хоккей: матчи КХЛ на сегодня, ставки и коэффициенты. Разбор каждой игры и бонусы букмекеров.",
    heading: "Прогнозы на хоккей и КХЛ сегодня",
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
