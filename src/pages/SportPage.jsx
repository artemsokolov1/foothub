import { useEffect, useState } from "react";
import { withForecast } from "../data/edition26";
import { Link, Navigate } from "react-router-dom";
import ExpressOfDay, { formatDate, sportBlock } from "../components/ExpressOfDay";
import Footer from "../components/Footer";
import Header from "../components/Header";
import MatchesOfDay from "../components/MatchesOfDay";
import NewsOfDay from "../components/NewsOfDay";

import { moscowDate, useClock } from "../moscow";

const COPY = {
  football: { title: "Футбол" },
  hockey: { title: "Хоккей" },
  esports: {
    title: "Киберспорт",
    empty: "На ближайшие семь дней пока нет подтверждённых встреч.",
  },
};

export default function SportPage({ kind }) {
  const meta = COPY[kind];
  const data = sportBlock(kind);
  const cyber = kind === "esports";
  const now = useClock();
  const today = moscowDate(now);
  const [calendar, setCalendar] = useState(null);
  const [sync, setSync] = useState("loading");
  const [lastRead, setLastRead] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (cyber) return;
    let active = true;
    let controller;
    async function refresh() {
      if (controller) return;
      setSync("loading");
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch("/calendar.json", { cache: "no-cache", signal: controller.signal });
        if (!response.ok) throw new Error("calendar");
        const payload = await response.json();
        if (!Array.isArray(payload?.[kind]) ||
            !payload[kind].every((m) => Number.isFinite(m?.startTime) &&
              typeof m.home === "string" && typeof m.away === "string")) {
          throw new Error("calendar format");
        }
        if (!active) return;
        setCalendar((prev) => ({ ...prev, [kind]: payload[kind] }));
        setLastRead((prev) => ({ ...prev, [kind]: Date.now() }));
        setSync("ready");
      } catch {
        if (active) setSync("failed");
      } finally {
        clearTimeout(timeout);
        controller = null;
      }
    }
    refresh();
    const timer = setInterval(refresh, 15 * 60 * 1000);
    window.addEventListener("online", refresh);
    return () => {
      active = false;
      controller?.abort();
      clearInterval(timer);
      window.removeEventListener("online", refresh);
    };
  }, [kind, cyber, today, retry]);

  const current = cyber || data.date === today;
  const parlays = current && Array.isArray(data.parlays) ? data.parlays : [];
  const main = current && Array.isArray(data.matches) ? data.matches : [];
  const calendarRows = !cyber && Array.isArray(calendar?.[kind]) ? calendar[kind] : [];
  const enrich = kind === "football" ? withForecast : row => row;
  const dated = calendarRows.filter(m => moscowDate(m.startTime * 1000) === today).map(enrich);
  const merge = row => {
    if (kind !== "football" || row.page) return row;
    const datedRow = dated.find(item => item.page && item.home === row.home &&
      item.away === row.away && item.kickoff === row.kickoff);
    if (!datedRow || row.startTime || row.kickoffEpoch) return enrich(row);
    return { ...row, page: datedRow.page, forecastLabel: datedRow.forecastLabel };
  };
  const matches = cyber ? main.filter(m => m.startTime * 1000 > now) : main.length
    ? main.map(merge)
    : dated.filter(m => m.startTime * 1000 > now || m.page);
  if (!cyber && main.length) {
    for (const row of dated) {
      if (row.page && !matches.some(m => m.home === row.home && m.away === row.away)) matches.push(row);
    }
  }
  const upcoming = calendarRows.filter(m => moscowDate(m.startTime * 1000) > today)
    .sort((a,b) => a.startTime - b.startTime).slice(0, 8).map(enrich);
  const dateLabel = formatDate(today);

  if (!meta) return <Navigate to="/" replace />;

  const empty = !parlays.length && !matches.length;

  return (
    <div className="glow-field flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-4 pt-8 pb-6 sm:px-6 sm:pt-12 sm:pb-8">
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            {meta.title}
          </h1>
          <p className="text-sm font-semibold text-white/75 sm:text-base">
            {cyber ? "Ближайшие 7 дней" : dateLabel}
          </p>
        </section>

        {cyber ? (
          <>
            {["CS2", "Dota 2"].map((game) => (
              <MatchesOfDay key={game} title={game} matches={matches.filter((m) => m.game === game)} />
            ))}
            {matches.length > 0 && (
              <p className="mx-auto max-w-6xl px-4 pb-8 text-sm text-white/60 sm:px-6">
                Источники расписания {" "}
                <a className="underline" href="https://liquipedia.net/counterstrike/Liquipedia:Matches">Liquipedia CS2</a>
                {" · "}<a className="underline" href="https://liquipedia.net/dota2/Liquipedia:Matches">Liquipedia Dota 2</a>
                {matches.some((m) => m.source === "stavka") && " · Ставка ТВ"}
              </p>
            )}
          </>
        ) : <MatchesOfDay title="" matches={matches} />}
        {parlays.length ? (
          <ExpressOfDay data={data} kicker="Экспресс" accent="дня" />
        ) : null}

        {!cyber && (sync === "failed" || (sync === "loading" && empty && !calendar?.[kind])) && (
          <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6" role="status">
            {sync === "failed" ? (
              <div className="rounded-2xl border border-white/10 bg-ink-900/80 px-5 py-4">
                <p className="font-bold">Не удалось обновить расписание.</p>
                {lastRead?.[kind] && (
                  <p className="mt-1 text-sm text-white/65">
                    Последняя загрузка {new Date(lastRead[kind]).toLocaleString("ru-RU", {
                      timeZone: "Europe/Moscow", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                    })} МСК
                  </p>
                )}
                <button type="button" className="mt-2 min-h-11 font-extrabold text-neon"
                  onClick={() => setRetry((n) => n + 1)}>
                  Повторить загрузку
                </button>
              </div>
            ) : "Загружаем расписание…"}
          </section>
        )}

        {empty && (cyber || sync === "ready") ? (
          <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
            <p className="rounded-2xl border border-white/8 bg-ink-900/80 px-5 py-6 text-base text-white/60">
              {cyber ? meta.empty : "На сегодня в расписании пока нет подтверждённых матчей."}
            </p>
            <Link to="/" className="mt-5 inline-flex min-h-11 items-center text-sm font-extrabold text-neon">
              На главную
            </Link>
          </section>
        ) : null}
        {empty && upcoming.length > 0 && (
          <MatchesOfDay title="Ближайшие матчи" matches={upcoming} />
        )}
        {kind === "football" ? <NewsOfDay limit={4} /> : null}
      </main>
      <Footer />
    </div>
  );
}
