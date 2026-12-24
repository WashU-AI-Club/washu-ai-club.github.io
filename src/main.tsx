import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/selawik/400.css";
import "@fontsource/selawik/600.css";
import "@fontsource/m-plus-rounded-1c/latin-700.css";
import { App } from "./App";
import "./styles.css";

const root = document.getElementById("root")!;
const page = (
  <StrictMode>
    <App />
  </StrictMode>
);

/* The built site already has the page in its HTML. The development server's page starts empty. */
if (root.firstElementChild) hydrateRoot(root, page);
else createRoot(root).render(page);
