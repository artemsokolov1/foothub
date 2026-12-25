import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import ScrollManager from "./components/ScrollManager";
import { ROUTE_META, pagePath } from "./routes";
import HomePage from "./pages/HomePage";
import SportPage from "./pages/SportPage";

const GamesHubPage = lazy(() => import("./pages/GamesHubPage"));
const GamePage = lazy(() => import("./pages/GamePage"));

function PageFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink-950 text-sm font-semibold text-white/45">
      Загрузка…
    </div>
  );
}

function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const route = pathname.replace(/^\/|\/$/g, "");
    if (!Object.hasOwn(ROUTE_META, route)) return;
    const { title, description } = ROUTE_META[route];
    const url = `https://foothub.ru${pagePath(route)}`;
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    for (const [name, content] of Object.entries({
      description, "og:url": url, "og:title": title, "og:description": description,
      "twitter:title": title,
    })) {
      document.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.setAttribute("content", content);
    }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <RouteMeta />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/football" element={<SportPage kind="football" />} />
          <Route path="/hockey" element={<SportPage kind="hockey" />} />
          <Route path="/esports" element={<SportPage kind="esports" />} />
          <Route path="/games" element={<GamesHubPage />} />
          <Route path="/games/:slug" element={<GamePage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
    </>
  );
}
