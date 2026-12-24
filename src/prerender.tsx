import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";

/**
 * Writes the page as HTML while the site is being built, so visitors see it before any script loads.
 *
 * @returns The HTML that goes inside the page's root element.
 */
export function prerender(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
