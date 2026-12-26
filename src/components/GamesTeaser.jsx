import { Link } from "react-router-dom";
import { GAMES } from "../games/catalog";

export default function GamesTeaser() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-14">
      <div className="flex flex-col border-y border-white/15 py-3 md:flex-row md:items-center md:justify-between md:gap-6 md:py-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 md:justify-start">
          <h2 className="text-lg font-extrabold tracking-tight md:text-2xl">
            <Link to="/games/" className="flex min-h-11 items-center hover:text-neon">
              Игры на удачу
            </Link>
          </h2>
          <p className="text-xs text-white/70 sm:text-sm">Для развлечения, 18+.</p>
        </div>
        <ul className="flex flex-wrap items-center justify-between gap-x-2 text-[13px] font-bold min-[375px]:text-sm md:gap-x-6 lg:gap-x-10 lg:text-base">
          {GAMES.map((game) => (
            <li key={game.slug}>
              <Link
                to={`/games/${game.slug}/`}
                className="flex min-h-11 items-center text-neon hover:underline underline-offset-4"
              >
                {game.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
