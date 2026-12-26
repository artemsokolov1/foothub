import { Check, Copy, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

/** Копирование промокода. Возвращает false, если браузер не дал доступ. */
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Старые браузеры и http без TLS: запасной путь через скрытое поле.
    try {
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(field);
      return ok;
    } catch {
      return false;
    }
  }
}

function PromoField({ code }) {
  const [copied, setCopied] = useState(false);

  // Галочка держится две секунды и гаснет. Таймер снимается при размонтаже,
  // иначе React ругается на обновление ушедшего компонента.
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex items-stretch gap-2">
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="text-xs font-medium text-white/75">
          Промокод
        </span>
        <span className="font-bold text-sm text-neon">
          {code}
        </span>
      </div>
      <button
        type="button"
        onClick={async () => setCopied(await copyText(code))}
        aria-label={copied ? "Промокод скопирован" : `Скопировать промокод ${code}`}
        className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-ink-700 text-white/80 transition-colors hover:border-flame/50 hover:text-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
      >
        {copied ? (
          <Check className="h-5 w-5 text-neon" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Copy className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export default function BookmakerCard({ bookmaker }) {
  const { name, short, bonus, promo, url, logo } = bookmaker;
  const [hasLogo, setHasLogo] = useState(Boolean(logo));
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-white/15 py-4 md:grid-cols-[1fr_1.2fr_160px_144px] md:gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {hasLogo && <img src={logo} alt="" width="36" height="36" loading="lazy"
          onError={() => setHasLogo(false)}
          className="size-8 shrink-0 rounded-full bg-white object-contain sm:size-9" />}
        <span className="text-sm font-bold text-white md:text-base">{short || name}</span>
      </div>
      <p className="col-start-1 row-start-2 text-sm font-medium text-white/85 md:col-start-2 md:row-start-1 md:text-base">
        {bonus.replace(/(\d)\.(?=\d{3}\b)/g, "$1 ")}
      </p>
      {promo && <div className="col-span-2 mt-1 max-w-36 md:col-span-1 md:col-start-3 md:row-start-1 md:mt-0">
        <PromoField code={promo} />
      </div>}
      <a href={url} target="_blank" rel="noopener noreferrer sponsored nofollow"
         aria-label={name + ", условия бонуса, 18+"}
         className="col-start-2 row-span-2 row-start-1 inline-flex min-h-11 items-center justify-end gap-1 text-[13px] font-bold text-neon hover:underline md:col-start-4 md:row-span-1 md:text-sm">
        Условия <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </li>
  );
}
