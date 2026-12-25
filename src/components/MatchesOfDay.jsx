import { matchPath } from "../routes";
import { motion } from "framer-motion";
import { useClock } from "../moscow";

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
      <div className="flex gap-2 text-sm tabular-nums">
        {["П1", "Х", "П2"].map((name, i) => (
          <span key={name} className="flex flex-1 items-baseline justify-between rounded-lg bg-white/5 px-2 py-2">
            <span className="text-xs text-white/65">{name}</span>
            <strong>{line.values[i].toFixed(2).replace(".", ",")}</strong>
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-white/65">Основное время · {line.book} · {stamp} МСК</p>
    </div>
  );
}

/**
 * Обычные матчи дня с витрины stavka — отдельно от экспресса.
 */
function kickoffMinutes(match) {
  if (match.startTime) return match.startTime / 60;
  const text = String(match?.kickoff || "");
  const [hours, minutes] = text.replace(".", ":").split(":");
  const hour = Number.parseInt(hours, 10);
  const minute = Number.parseInt(minutes, 10);
  if (!Number.isFinite(hour)) return 24 * 60;
  return hour * 60 + (Number.isFinite(minute) ? minute : 0);
}

export default function MatchesOfDay({ matches, title = "Матчи дня" }) {
  const now = useClock();
  const list = Array.isArray(matches)
    ? [...matches].sort((a, b) => kickoffMinutes(a) - kickoffMinutes(b))
    : [];
  if (!list.length) return null;

  return (
    <section
      id="matches"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12 sm:px-6 sm:pb-16"
    >
      <motion.h2
        initial={{ y: 20, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl"
      >
        {title}
      </motion.h2>
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2">
        {list.map((match, index) => {
          const href = matchPath(match.page);
          const inner = (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[10px] font-bold tracking-widest text-neon uppercase">
                  {match.game || "Матч"}
                  {match.league ? ` · ${match.league}` : ""}
                  {match.format ? ` · ${match.format}` : ""}
                </p>
                {match.kickoff ? (
                  <span className="shrink-0 text-xs font-semibold text-white/40">
                    {match.startTime && (
                      <span className="block text-right text-white/80">
                        {new Date(match.startTime * 1000).toLocaleDateString("ru-RU", {
                          day: "numeric", month: "short", timeZone: "Europe/Moscow",
                        })}
                      </span>
                    )}
                    {match.kickoff} МСК
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-lg font-extrabold tracking-tight">
                {match.home} — {match.away}
              </p>
              <MatchPrices match={match} now={now} />
              {href ? (
                <p className="mt-2 text-xs font-bold tracking-wide text-neon/80">
                  Прогноз →
                </p>
              ) : null}
            </>
          );
          const skin =
            "block rounded-2xl border border-white/8 bg-ink-900/80 px-4 py-4 " +
            (href ? "transition-colors hover:border-neon/35" : "");
          return (
            <li key={`${match.slug || match.home}-${index}`}>
              {href ? (
                <a href={href} className={skin}>
                  {inner}
                </a>
              ) : (
                <div className={skin}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
