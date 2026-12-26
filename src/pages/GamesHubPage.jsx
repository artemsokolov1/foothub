import { ChevronRight, Dices, HelpCircle, Swords } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import SiuuuButton from "../components/SiuuuButton";
import { GAMES } from "../games/catalog";

const DETAILS = {
  yesno: { icon: HelpCircle, hint: "Задай вопрос. Бен ответит «да» или «нет»." },
  dice: { icon: Dices, hint: "Брось кубик. Выпадет число от 1 до 6." },
  winner: { icon: Swords, hint: "Введи две команды. Победителя выберет случай." },
};

export default function GamesHubPage() {
  return (
    <div className="glow-field flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
          Игры на удачу
        </h1>
        <p className="mt-2 text-sm text-white/75 sm:text-base">
          18+. Для развлечения, не ставка
        </p>

        <ul className="mt-6 divide-y divide-white/15 border-y border-white/15 sm:mt-8">
          {GAMES.map((game) => {
            const { icon: Icon, hint } = DETAILS[game.slug] ?? { icon: HelpCircle, hint: game.rule };
            return (
              <li key={game.slug}>
                <Link
                  to={`/games/${game.slug}/`}
                  className="group flex items-center gap-3 py-4 hover:bg-white/5 focus-visible:bg-white/5 sm:gap-6 sm:px-4 sm:py-6"
                >
                  <Icon className="size-6 shrink-0 text-neon sm:size-8" aria-hidden="true" />
                  <div className="min-w-0 flex-1 md:flex md:items-center md:gap-6">
                    <h2 className="text-lg font-extrabold tracking-tight group-hover:text-neon md:w-56 md:shrink-0 md:text-2xl">
                      {game.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-white/75 md:mt-0 md:text-base">
                      {hint}
                    </p>
                  </div>
                  <span className="flex items-center gap-2 text-sm font-bold text-neon">
                    <span className="sr-only sm:not-sr-only">Играть</span>
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex justify-center">
          <SiuuuButton />
        </div>
      </main>
      <Footer />
    </div>
  );
}
