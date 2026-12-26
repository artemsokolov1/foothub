import { ArrowRight } from "lucide-react";
import { matchPath } from "../routes";
import { useClock } from "../moscow";
import OddLink from "./OddLink";

function MatchPrices({ match, now }) {
  const line = match.line1x2;
  const kickoff = match.kickoffEpoch ?? match.startTime;
  if (!line || !(kickoff * 1000 > now) || !Number.isFinite(line.checked) ||
      !Array.isArray(line.values) || line.values.length !== 3 ||
      !line.values.every(x => Number.isFinite(x) && x > 1)) return null;
  const checked = line.checked * 1000;
  if (checked > now || now - checked > 3 * 3600000) return null;
  const stamp = new Date(checked).toLocaleTimeString("ru-RU", {
    hour: "2-digit", minute: "2-digit", timeZone: "Europe/Moscow",
  });
  return (
    <div className="mt-3">
      <div className="flex gap-1 sm:gap-2">
        {["П1", "Х", "П2"].map((name, i) => (
          <OddLink key={name} outcome={name} value={line.values[i].toFixed(2).replace(".", ",")}
            label={`${match.home} — ${match.away}, ${name}`} />
        ))}
      </div>
      <p className="mt-2 text-xs text-white/65">Основное время · {line.book} · {stamp} МСК</p>
      <p className="mt-1 text-xs text-white/70">Коэффициенты ведут на сайт ПАРИ · 18+</p>
    </div>
  );
}

/**
 * Обычные матчи дня с витрины stavka — отдельно от экспресса.
 */
function kickoffMinutes(match, byDay) {
  const epoch = match.startTime ?? match.kickoffEpoch;
  if (epoch) return byDay ? epoch / 60 : (Math.floor(epoch / 60) + 180) % 1440;
  const text = String(match?.kickoff || "");
  const [hours, minutes] = text.replace(".", ":").split(":");
  const hour = Number.parseInt(hours, 10);
  const minute = Number.parseInt(minutes, 10);
  if (!Number.isFinite(hour)) return 24 * 60;
  return hour * 60 + (Number.isFinite(minute) ? minute : 0);
}

export default function MatchesOfDay({ matches, title = "Матчи дня", multipleDays = Boolean(title) }) {
  const now = useClock();
  const list = Array.isArray(matches)
    ? [...matches].sort((a, b) => kickoffMinutes(a, multipleDays) - kickoffMinutes(b, multipleDays))
    : [];
  if (!list.length) return null;

  return (
    <section
      id={title === "Dota 2" ? "matches-dota" : "matches"}
      aria-label={title || "Матчи дня"}
      className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12 sm:px-6 sm:pb-16"
    >
      {title && <h2 className="mb-5 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>}
      <ul className="divide-y divide-white/15 border-y border-white/15">
        {list.map((match, index) => {
          const href = matchPath(match.page);
          const inner = (
            <>
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[13px] font-semibold text-white/75">
                    {match.league || match.game || "Матч"}
                    {match.format ? ` · ${match.format}` : ""}
                  </p>
                  {match.kickoff ? (
                    <span className="shrink-0 text-sm font-bold text-white tabular-nums">
                      {match.startTime && multipleDays && (
                        <span className="block text-right text-xs font-medium text-white/75 sm:mr-3 sm:inline sm:text-sm">
                          {new Date(match.startTime * 1000).toLocaleDateString("ru-RU", {
                            day: "numeric", month: "short", timeZone: "Europe/Moscow",
                          })}
                        </span>
                      )}
                      {match.kickoff} МСК
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-base font-bold tracking-tight sm:text-xl">
                  {match.home} — {match.away}
                </p>
                <MatchPrices match={match} now={now} />
              </div>
              {href ? (
                <a href={href} aria-label={`Прогноз на матч ${match.home} — ${match.away}`}
                  className={"mt-2 inline-flex items-center gap-3 text-sm font-bold text-neon md:text-base after:absolute after:inset-0 hover:underline underline-offset-4" + (match.forecastLabel ? " md:mt-0 md:justify-end md:min-h-11" : "")}>
                  {match.forecastLabel || "Читать разбор"} <ArrowRight size={16} aria-hidden="true" />
                </a>
              ) : null}
            </>
          );
          const skin =
            "relative isolate block px-1 py-4 sm:px-3 sm:py-5 " +
            (href ? "transition-colors hover:bg-white/5" : "");
          return (
            <li key={`${match.slug || match.home}-${index}`}>
              <div className={skin + (match.forecastLabel ? " md:grid md:grid-cols-[minmax(0,1fr)_260px] md:items-center md:gap-4" : "")}>{inner}</div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
