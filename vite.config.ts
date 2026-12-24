import react from "@vitejs/plugin-react";
import { createServer, defineConfig, type Plugin } from "vite";
import { content, SITE_URL } from "./src/content.ts";
import { calendarEvent, calendarFile } from "./src/meetings.ts";

const DEFINE = { BUILT_AT: JSON.stringify(new Date().toISOString()) };

/**
 * Fills the page title and description in index.html from the content file, so crawlers
 * that don't run JavaScript still see them.
 *
 * @returns The Vite plugin.
 */
function fillMetadata(): Plugin {
  const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  return {
    name: "fill-metadata",
    transformIndexHtml: (html) =>
      html
        .replace(/<!-- %NAME%.*?-->\s*/, "")
        .replaceAll("%NAME%", () => escape(content.name))
        .replaceAll("%URL%", SITE_URL)
        .replaceAll("%DESCRIPTION%", () => escape(content.description)),
  };
}

/**
 * Writes the finished page into the built index.html, with its styles, so it shows as soon as
 * that one file arrives. React takes over the same page once its code has loaded.
 *
 * @returns The Vite plugin.
 */
function prerenderPage(): Plugin {
  return {
    name: "prerender-page",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      async handler(html) {
        const server = await createServer({
          configFile: false,
          plugins: [react()],
          define: DEFINE,
          server: { middlewareMode: true, hmr: false, ws: false, watch: null },
          appType: "custom",
          logLevel: "error",
        });
        try {
          const { prerender } = await server.ssrLoadModule("/src/prerender.tsx");
          return html.replace('<div id="root"></div>', () => `<div id="root">${prerender()}</div>`);
        } finally {
          await server.close();
        }
      },
    },
  };
}

/**
 * Puts the styles in the page itself and orders the downloads: the fonts the opening screen uses
 * come first, and the 3D scene's code comes last, since the scene waits for the title anyway.
 *
 * @returns The Vite plugin.
 */
function orderDownloads(): Plugin {
  return {
    name: "order-downloads",
    apply: "build",
    enforce: "post",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle = {} }) {
        const files = Object.values(bundle);
        const styles = files.flatMap((file) => (file.type === "asset" && file.fileName.endsWith(".css") ? [String(file.source)] : []));
        const fonts = files.filter((file) => file.fileName.endsWith(".woff2"));
        const scenes = files.filter((file) => file.type === "chunk" && file.name === "Scene");
        return {
          html: html.replace(/\s*<link rel="stylesheet"[^>]*>/g, ""),
          tags: [
            { tag: "style", children: styles.join(""), injectTo: "head" },
            ...fonts.map(({ fileName }) => ({
              tag: "link",
              attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: true, href: `/${fileName}` },
              injectTo: "head" as const,
            })),
            ...scenes.map(({ fileName }) => ({
              tag: "link",
              attrs: { rel: "modulepreload", crossorigin: true, fetchpriority: "low", href: `/${fileName}` },
              injectTo: "head" as const,
            })),
          ],
        };
      },
    },
  };
}

/**
 * Adds a calendar file for each meeting, for the "Add to calendar" button. They are real files
 * because phones open those in the calendar app more reliably than ones made in the page.
 *
 * @returns The Vite plugin.
 */
function calendarFiles(): Plugin {
  const files = new Map(
    content.meetings.list.map((meeting) => [calendarFile(meeting), calendarEvent(meeting, content.name, SITE_URL)]),
  );
  return {
    name: "calendar-files",
    generateBundle() {
      files.forEach((source, fileName) => this.emitFile({ type: "asset", fileName, source }));
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = files.get((request.url ?? "").slice(1));
        if (!file) return next();
        response.setHeader("Content-Type", "text/calendar; charset=utf-8");
        response.end(file);
      });
    },
  };
}

export default defineConfig({
  define: DEFINE,
  plugins: [react(), fillMetadata(), prerenderPage(), orderDownloads(), calendarFiles()],
  build: { chunkSizeWarningLimit: 1500 },
});
