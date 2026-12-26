import { Link, useLocation } from "react-router-dom";
import { Send } from "lucide-react";
import { CHANNELS } from "../data/bookmakers";
import Logo from "./Logo";
import "./brand.css";

const routes = [["/", "Главная"], ["/football/", "Футбол"], ["/hockey/", "Хоккей"],
  ["/esports/", "Кибер"], ["/games/", "Игры"], ["/#bonuses", "Бонусы"]];

export function Channels() {
  return <div className="fh-channels">
    <a target="_blank" rel="noopener noreferrer" href={CHANNELS.telegram}>
      <Send aria-hidden="true" size={16}/>Telegram
    </a>
    <a target="_blank" rel="noopener noreferrer" href={CHANNELS.max}>MAX</a>
  </div>;
}

export default function Header({ compact = false }) {
  const { pathname, hash } = useLocation();
  const here = pathname === "/" && hash === "#bonuses" ? "/#bonuses" : pathname.replace(/\/?$/, "/");
  const repeat = to => event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || pathname + hash !== to) return;
    event.preventDefault();
    if (to === "/#bonuses") document.getElementById("bonuses")?.scrollIntoView();
    else window.scrollTo(0, 0);
  };
  return <header className="fh-header">
    <div className={"fh-head" + (compact ? " compact" : "")}>
      <Link to="/" aria-label="FootHub, главная" className="fh-word" onClick={repeat("/")}>
        <Logo compact={compact}/><span>Foot<span className="text-neon">Hub</span></span>
      </Link>
      {compact ? <Link to="/games/">← Назад</Link> : <>
        <nav aria-label="Разделы">
          {routes.map(([path,label]) => <Link key={path} to={path} onClick={repeat(path)}
            aria-current={here === path ? "page" : undefined}>{label}</Link>)}
        </nav>
        <Channels/>
      </>}
    </div>
  </header>;
}
