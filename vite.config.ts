import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { content, SITE_URL } from "./src/content.ts";
import { calendarEvent, calendarFile } from "./src/meetings.ts";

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
 * Downloads the 3D scene's code early without running it. The page starts the scene only after
 * the title has appeared, since running that much code would make the title stutter.
 *
 * @returns The Vite plugin.
 */
function preloadScene(): Plugin {
  return {
    name: "preload-scene",
    transformIndexHtml: {
      order: "post",
      handler: (_, { bundle }) =>
        Object.values(bundle ?? {})
          .filter((file) => file.type === "chunk" && file.name === "Scene")
          .map((file) => ({ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `/${file.fileName}` }, injectTo: "head" })),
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
  plugins: [react(), fillMetadata(), preloadScene(), calendarFiles()],
  build: { chunkSizeWarningLimit: 1500 },
});
