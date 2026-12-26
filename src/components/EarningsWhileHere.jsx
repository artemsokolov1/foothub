import { useEffect, useState } from "react";
import { PLAYERS, rubPerSecond } from "../data/players";

function formatRub(value) {
  if (value < 10) {
    return `${value.toFixed(2).replace(".", ",")} ₽`;
  }
  if (value < 1000) {
    return `${value.toFixed(0)} ₽`;
  }
  return `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(value))} ₽`;
}

function formatRate(value) {
  return `${value.toFixed(0)} ₽/сек`;
}

export default function EarningsWhileHere() {
  const [elapsed, setElapsed] = useState(0);

  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [started] = useState(() => Date.now());

  useEffect(() => {
    if (paused) return;
    const tick = () => setElapsed(Math.max(0, (Date.now() - started) / 1000));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [paused, started]);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Доход игроков за время визита</h2>
        <button type="button" className="min-h-11 text-sm font-bold text-neon hover:underline"
          onClick={() => setPaused(v => !v)}>{paused ? "Обновлять суммы" : "Приостановить"}</button>
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-6 border-y border-white/15 py-6">
        {PLAYERS.map(player => {
          const rate = rubPerSecond(player.usdPerYear);
          return (
            <li key={player.id} className="flex min-w-0 basis-full items-center gap-4 lg:flex-1">
              <img src={player.photo} alt="" width="64" height="64" loading="lazy"
                className="size-14 shrink-0 rounded-full object-cover sm:size-16" />
              <div className="min-w-0">
                <p className="font-bold">{player.name}</p>
                <p className="mt-1 text-sm text-white/75">{player.club} · {formatRate(rate)}</p>
                <p className="mt-1 text-xl font-extrabold text-neon tabular-nums">{formatRub(rate * elapsed)}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/70">
        Приблизительный расчёт по оценкам годового дохода. Курс на 27 августа 2026 года — 84,28 ₽ за доллар.
      </p>
    </section>
  );
}
