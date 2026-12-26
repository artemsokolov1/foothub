import { useEffect, useRef, useState } from "react";

const fieldClass = "mt-1 block w-full rounded-xl border border-white/45 bg-ink-800 px-4 py-3 text-base font-bold text-white placeholder:text-white/60 focus:border-neon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

export default function WinnerGame({ status }) {
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [busy, setBusy] = useState(false);
  const [winner, setWinner] = useState("");
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (status !== "playing") {
      window.clearTimeout(timer.current);
      setBusy(false);
      setWinner("");
    }
  }, [status]);

  if (status !== "playing") {
    return <div className="h-full bg-ink-950" />;
  }

  const a = home.trim() || "Команда 1";
  const b = away.trim() || "Команда 2";

  function pick() {
    if (busy) return;
    if (!home.trim() || !away.trim()) return;
    setBusy(true);
    setWinner("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setWinner(Math.random() < 0.5 ? a : b);
      setBusy(false);
    }, 900);
  }

  return (
    <div className="flex h-full flex-col items-center overflow-y-auto bg-ink-950 px-4 py-4">
      <div className="my-auto flex w-full max-w-sm flex-col gap-4">
        <label className="text-sm font-bold text-white/80">
          Хозяева
          <input
            value={home}
            onChange={(event) => setHome(event.target.value)}
            placeholder="Спартак"
            maxLength={40}
            className={fieldClass}
          />
        </label>
        <label className="text-sm font-bold text-white/80">
          Гости
          <input
            value={away}
            onChange={(event) => setAway(event.target.value)}
            placeholder="Зенит"
            maxLength={40}
            className={fieldClass}
          />
        </label>
        <button
          type="button"
          onClick={pick}
          disabled={busy || !home.trim() || !away.trim()}
          className="mt-1 min-h-12 rounded-xl bg-neon text-base font-extrabold text-ink-950 enabled:hover:bg-neon-dim disabled:cursor-not-allowed disabled:bg-ink-700 disabled:text-white/70"
        >
          {busy ? "Случайный выбор…" : "Кто выиграет?"}
        </button>
        {winner ? (
          <p role="status" className="text-center text-2xl font-extrabold tracking-tight text-neon [overflow-wrap:anywhere]">
            {winner}
          </p>
        ) : null}
        <p className="text-center text-sm text-white/70">
          18+. Случайный выбор, не прогноз.
        </p>
      </div>
    </div>
  );
}
