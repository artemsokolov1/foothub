import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

// Статический HTML раздела тоже наполняет #root, даже если бандл не загрузился.
// Сброс разрешён только после успешной загрузки приложения.
try { sessionStorage.removeItem("fh-stale-reload"); } catch { /* хранилище закрыто */ }

const root = document.getElementById("root");
if (root) createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
