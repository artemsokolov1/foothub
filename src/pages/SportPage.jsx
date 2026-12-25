import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, Navigate } from "react-router-dom";
import ExpressOfDay, { formatDate, sportBlock } from "../components/ExpressOfDay";
import Footer from "../components/Footer";
import Header from "../components/Header";
import MatchesOfDay from "../components/MatchesOfDay";
import NewsOfDay from "../components/NewsOfDay";

import { moscowDate, useClock } from "../moscow";

const COPY = {
  football: {
    badge: "Футбол",
    title: "Футбол",
    accent: "сегодня",
    lead: "Расписание матчей по московскому времени.",
  },
  hockey: {
    // Не «КХЛ»: раздел не ограничен одной лигой — НХЛ и другие тоже.
    badge: "Хоккей",
    title: "Хоккей",
    accent: "сегодня",
    lead: "Расписание матчей по московскому времени.",
  },
  esports: {
    badge: "CS2 и Dota 2",
    title: "Киберспорт",
    accent: "на неделе",
    lead: "Ближайшие матчи CS2 и Dota 2. Время московское.",
    empty: "В ближайшие семь дней пока нет подтверждённых встреч. Расписание обновляется автоматически.",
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
  const reserve = !cyber && Array.isArray(calendar?.[kind])
    ? calendar[kind].filter((m) => Number.isFinite(m.startTime) && m.startTime * 1000 > now)
    : [];
  const matches = cyber ? main.filter((m) => m.startTime * 1000 > now)
    : main.length ? main : reserve.filter((m) => moscowDate(m.startTime * 1000) === today);
  const upcoming = reserve.filter((m) => moscowDate(m.startTime * 1000) > today)
    .sort((a,b) => a.startTime - b.startTime).slice(0, 8);
  const dateLabel = formatDate(today);

  if (!meta) return <Navigate to="/" replace />;

  const empty = !parlays.length && !matches.length;

  return (
    <div className="glow-field flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
          <motion.p
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-neon/25 bg-neon/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-neon uppercase"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-neon" />
            {meta.badge}
          </motion.p>
          <motion.h1
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="max-w-3xl text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl"
          >
            {meta.title}{" "}
            <span className="bg-gradient-to-br from-neon via-neon to-flame bg-clip-text text-transparent">
              {meta.accent}
            </span>
          </motion.h1>
          <motion.p
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.08 }}
            className="mt-4 max-w-xl text-base leading-relaxed text-white/65 sm:text-xl"
          >
            {meta.lead}
          </motion.p>
          {dateLabel && !cyber ? (
            <p className="mt-3 text-sm font-semibold text-white/40">на {dateLabel}</p>
          ) : null}
        </section>

        {cyber ? (
          <>
            {["CS2", "Dota 2"].map((game) => (
              <MatchesOfDay key={game} title={game} matches={matches.filter((m) => m.game === game)} />
            ))}
            {matches.length > 0 && (
              <p className="mx-auto max-w-6xl px-4 pb-8 text-sm text-white/60 sm:px-6">
                Источники расписания · {" "}
                <a className="underline" href="https://liquipedia.net/counterstrike/Liquipedia:Matches">Liquipedia CS2</a>
                {" · "}<a className="underline" href="https://liquipedia.net/dota2/Liquipedia:Matches">Liquipedia Dota 2</a>
                {matches.some((m) => m.source === "stavka") && " · Ставка ТВ"}
              </p>
            )}
          </>
        ) : <MatchesOfDay matches={matches} />}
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
