import { withForecast } from "../data/edition26";
import { useState, useRef, useEffect } from "react";
import { ArrowRight, ArrowDown, X } from "lucide-react";
import { Link } from "react-router-dom";
import { sportBlock, formatDate } from "./ExpressOfDay";
import { Channels } from "./Header";
import { useClock, moscowDate } from "../moscow";
import { matchPath } from "../routes";
import clubs from "../data/clubMarks.json";

const clock = { hour: "2-digit", minute: "2-digit" };
const date = { day: "numeric", month: "short" };
const msk = "Europe/Moscow";
const local = new Intl.DateTimeFormat().resolvedOptions().timeZone;
const stamp = (ms, zone, options) => new Date(ms).toLocaleString("ru-RU", { ...options, timeZone: zone });
const team = label => Object.hasOwn(clubs, label.toLowerCase()) ? clubs[label.toLowerCase()] : ["", label];

function useFixtures(today) {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let pending, active = true;
    async function read() {
      if (pending) return;
      pending = new AbortController();
      const timeout = setTimeout(() => pending.abort(), 12000);
      try {
        const response = await fetch("/calendar.json", { signal: pending.signal, cache: "no-cache" });
        if (!response.ok) throw Error();
        const {football} = await response.json();
        if (!Array.isArray(football)) throw Error();
        if (active) {
          setRows(football);
          setStatus("ready");
        }
      } catch {
        if (active) setStatus("failed");
      } finally {
        clearTimeout(timeout);
        pending = null;
      }
    }
    read();
    const timer = setInterval(read, 900000);
    window.addEventListener("online", read);
    return () => {
      active = false;
      pending?.abort();
      clearInterval(timer);
      window.removeEventListener("online", read);
    };
  }, [today,attempt]);
  const feed = sportBlock("football");
  const editorial = feed.date === today && Array.isArray(feed.matches) ? feed.matches : [];
  const games = new Map();
  for (const raw of [...rows, ...editorial]) {
    const row = withForecast(raw);
    if (!row || typeof row.home !== "string" || typeof row.away !== "string" || !row.home || !row.away) continue;
    const epoch = row.startTime || row.kickoffEpoch;
    const time = Number.isFinite(epoch) ? epoch * 1000 : Date.parse(today + "T" + row.kickoff + ":00+03:00");
    if (!Number.isFinite(new Date(time).getTime()) || moscowDate(time) < today) continue;
    const home = team(row.home), away = team(row.away);
    const key = [moscowDate(time),home[1],away[1]].join("/");
    const href = typeof row.page === "string" && /^\/football\/[\w-]+\/?$/.test(row.page) ? matchPath(row.page) : "";
    const existing = games.get(key);
    // Пустая строка из второго источника не должна скрывать готовый разбор.
    const page = href || existing?.href;
    const label = row.forecastLabel || (page === existing?.href ? existing?.label : "");
    games.set(key,{ key, time, home, away, href: page, label, league: row.league || existing?.league || "Футбол" });
  }
  return { games: [...games.values()].sort((a,b) => a.time-b.time), status, again: () => retry(n=>n+1) };
}

function Crest({club: [slug,name]}) {
  const [failed,setFailed] = useState("");
  const words = name.trim().split(/[\s-]+/).filter(Boolean);
  const code = words.length > 1 ? words.slice(0,2).map(w=>w[0]).join("") : name.slice(0,2);
  return slug && failed !== slug
    ? <img src={"/brand/teams/"+slug+".png"} alt="" width="28" height="28" onError={()=>setFailed(slug)} />
    : <span className="fh-monogram" aria-hidden="true">{code.toUpperCase()}</span>;
}

function Club({ club }) {
  return <span className="fh-club">
    <Crest club={club}/>
    {club[1]}
  </span>;
}

function Details({ game, close }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog ref={ref} className="fh-dialog" aria-labelledby="fh-match" onClose={close}
    onClick={e=>{ if(e.target === ref.current) ref.current.close(); }}>
    <div>
      <button className="fh-close" type="button" aria-label="Закрыть" onClick={()=>ref.current.close()}><X/></button>
      <p className="fh-label">{game.league}</p>
      <h2 id="fh-match"><Club club={game.home}/><Club club={game.away}/></h2>
      <p>{stamp(game.time,msk,{...date,...clock})} МСК</p>
      {local !== msk && <p>Ваше время · {stamp(game.time,local,{...date,...clock})}</p>}
      <div className="fh-actions">
        {game.href ? <a href={game.href} className="fh-cta">Читать разбор <ArrowRight/></a> :
          <Link className="fh-cta" to="/football/">Весь футбол <ArrowRight/></Link>}
      </div>
    </div>
  </dialog>;
}

export default function Hero() {
  const now = useClock();
  const today = moscowDate(now);
  const { games, status, again } = useFixtures(today);
  const [picked, setPicked] = useState("");
  const [selected, select] = useState(null);
  const days = [...new Set(games.map(g => moscowDate(g.time)))];
  const future = games.filter(g=>g.time>now);
  const first = future[0] || games[0];
  const next = first && moscowDate(first.time);
  const active = days.includes(picked) ? picked : next;
  const list = games.filter(g => moscowDate(g.time) === active);
  const pool = list.filter(g=>g.time>now);
  // Приоритет опубликованным разборам, затем вечерним встречам в районе 20:30 МСК.
  const rank = g => Math.abs(g.time - Date.parse(active+"T20:30:00+03:00")) - (g.href ? 86400000 : 0);
  const top = pool.sort((a,b)=>rank(a)-rank(b))[0];
  const length = top && Math.max(top.home[1].length, top.away[1].length);
  return <div className="fh-home" id="forecasts">
    <section className="fh-banner">
      {top && <div className="fh-duel" aria-hidden="true">
        <Crest club={top.home}/>
        <span className="fh-vs">VS</span>
        <Crest club={top.away}/>
      </div>}
      <div className="fh-copy">
        <h1 className={length > 15 ? "long" : length > 11 ? "medium" : ""}>
          {top ? <>{top.home[1]} <span>—</span><br/>{top.away[1]}</> : <>Футбольная<br/>афиша</>}
        </h1>
        {top && <p className="fh-meta"><span>{top.league}</span><span>{formatDate(active)}</span>
          <time dateTime={new Date(top.time).toISOString()}>{stamp(top.time,msk,clock)} МСК</time></p>}
        <div className="fh-actions">
          {!top ? <Link to="/football/" className="fh-cta">Весь футбол <ArrowRight/></Link> :
            top.href ? <a href={top.href} className="fh-cta">Читать разбор <ArrowRight/></a> :
              <button className="fh-cta" onClick={()=>select(top)}>Время матча <ArrowRight/></button>}
          <a href="#schedule">Расписание <ArrowDown/></a>
        </div>
      </div>
    </section>
    <section id="schedule" aria-labelledby="match-heading">
      <div className="fh-datebar">
        <h2 id="match-heading">Матчи дня <small>МСК</small></h2>
        <div className="fh-days" role="group" aria-label="Дата по Москве">
          {days.map(day=><button key={day} aria-pressed={active===day} onClick={()=>setPicked(day)}>
            {stamp(Date.parse(day+"T12:00:00+03:00"),msk,date).replace(".","")}
          </button>)}
        </div>
      </div>
      <div role="status">
        {status === "failed" ? <p>Не удалось обновить расписание. <button className="text-neon" onClick={again}>Повторить загрузку</button></p> :
          !list.length && (status === "loading" ? "Загружаем расписание…" : "Пока нет подтверждённых встреч.")}
      </div>
      <ul className="fh-grid">
        {list.map(g => {
          const info = <>
            <span className="fh-tag"><span>{g.league}</span><time dateTime={new Date(g.time).toISOString()}>{stamp(g.time,msk,clock)}</time></span>
            <Club club={g.home}/><Club club={g.away}/>
            {g.href && <span className="fh-pick">{g.label || "Читать разбор"}<ArrowRight size={16} aria-hidden="true"/></span>}
          </>;
          return <li key={g.key}>{g.href
            ? <a href={g.href} className="fh-card" aria-label={['Прогноз', g.home[1], g.away[1], stamp(g.time,msk,clock)+' МСК', g.label].filter(Boolean).join(', ')}>{info}</a>
            : <button type="button" className="fh-card" onClick={()=>select(g)}>{info}</button>}
          </li>;
        })}
      </ul>
    </section>
    <section className="fh-promo"><h2>Разборы и прогнозы FootHub</h2><Channels/></section>
    {selected && <Details game={selected} close={()=>select(null)}/>}
  </div>;
}
