import feed from "./express.json";
import { matchPath } from "../routes.js";

// Подпись и адрес должны относиться к одной и той же опубликованной статье.
// Обновление express.json не оставляет у карточек подписи от тестовой озвучки.
const articles = Array.isArray(feed?.football?.matches) ? feed.football.matches : [];

export function withForecast(row) {
  if (!row) return row;
  const epoch = row.startTime ?? row.kickoffEpoch;
  const article = row.page ? row : Number.isFinite(epoch) && articles.find(item =>
    item?.page && (item.kickoffEpoch ?? item.startTime) === epoch &&
    item.home === row.home && item.away === row.away
  );
  if (!article || typeof article.page !== "string" || !/^\/football\/[\w-]+\/?$/.test(article.page)) return row;
  const pick = typeof article.pick === "string" ? article.pick.trim() : "";
  return { ...row, page: matchPath(article.page), forecastLabel: pick || article.forecastLabel || "" };
}
