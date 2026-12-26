import { BOOKMAKERS } from "../data/bookmakers";
import BookmakerCard from "./BookmakerCard";

export default function BookmakerGrid() {
  return (
    <section id="bonuses" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-12 sm:px-6 sm:pb-16">
      <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Бонусы букмекеров</h2>
      <p className="mt-2 text-sm text-white/75">18+. Условия и сроки действия указаны на сайтах букмекеров.</p>
      <ul className="mt-6 border-t border-white/15">
        {BOOKMAKERS.map(bookmaker => <BookmakerCard key={bookmaker.id} bookmaker={bookmaker} />)}
      </ul>
    </section>
  );
}
