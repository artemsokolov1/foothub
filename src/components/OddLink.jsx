import { ArrowUpRight } from "lucide-react";
import { BOOKMAKERS } from "../data/bookmakers";

const pari = BOOKMAKERS.find(({ id }) => id === "pari")?.url;

export default function OddLink({ label, value, outcome, large = false }) {
  if (value === "—" || !pari) return <span>{outcome} {value}</span>;
  return (
    <a
      href={pari}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      aria-label={`${label}, коэффициент ${value}. Открыть ПАРИ в новой вкладке, 18+`}
      className={`relative z-10 inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-neon/20 bg-neon/5 font-extrabold text-neon tabular-nums hover:border-neon hover:bg-neon/10 focus-visible:border-neon ${outcome ? "flex-1 px-0.5 sm:gap-2 sm:px-2" : "px-2.5"} ${large ? "text-xl sm:text-2xl" : "text-[13px] sm:text-sm"}`}
    >
      {outcome && <span className="text-xs text-white/85">{outcome}</span>}
      {value}
      <ArrowUpRight aria-hidden="true" size={14} className="shrink-0" />
    </a>
  );
}
