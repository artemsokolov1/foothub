// Опубликованные разборы 17-го тура. Точные пары и время начала по календарю АПЛ.
const articles = [
  {"startTime": 1798288200, "home": "Астон Вилла", "away": "Лидс", "page": "/football/26-12-2026-aston-villa-leeds-united/", "forecastLabel": "Минимум 3 гола"},
  {"startTime": 1798297200, "home": "Эвертон", "away": "Сандерленд", "page": "/football/26-12-2026-everton-sunderland/", "forecastLabel": "Победа «Эвертона»"},
  {"startTime": 1798297200, "home": "Фулхэм", "away": "Брайтон", "page": "/football/26-12-2026-fulham-brighton-and-hove-albion/", "forecastLabel": "Победа «Брайтона»"},
  {"startTime": 1798297200, "home": "Ипсвич Таун", "away": "Брентфорд", "page": "/football/26-12-2026-ipswich-town-brentford/", "forecastLabel": "Победа «Брентфорда»"},
  {"startTime": 1798297200, "home": "Тоттенхэм", "away": "Борнмут", "page": "/football/26-12-2026-tottenham-hotspur-bournemouth/", "forecastLabel": "Минимум 3 гола"},
  {"startTime": 1798306200, "home": "Халл Сити", "away": "Ливерпуль", "page": "/football/26-12-2026-hull-city-liverpool/", "forecastLabel": "Победа «Ливерпуля»"},
  {"startTime": 1798315200, "home": "Ньюкасл", "away": "Манчестер Сити", "page": "/football/26-12-2026-newcastle-united-manchester-city/", "forecastLabel": "Победа «Манчестер Сити»"},
];

export function withForecast(row) {
  if (!row || row.page) return row;
  const epoch = row.startTime ?? row.kickoffEpoch;
  const article = articles.find(item =>
    item.startTime === epoch && item.home === row.home && item.away === row.away
  );
  if (!article) return row;
  return { ...row, page: article.page, forecastLabel: article.forecastLabel };
}
