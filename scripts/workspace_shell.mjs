// Vite plugin: wraps every page in the shared workspace (side files, chat, open file).
// A page holds only a settings comment and its own text:
//   <!--workspace {"title":"…","description":"…","path":"/pages/about","file":"about.txt","page":"about"}-->
//   …the page text…
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const SETTINGS = /<!--workspace\s+(\{[\s\S]*?\})\s*-->/;
const SITE = "https://colinmcarthur.com";
const REQUIRED = ["title", "description", "path", "file", "page"];

const escapeHtml = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function renderPage(source, templateDir) {
  const match = source.match(SETTINGS);
  if (!match) return source;
  const settings = JSON.parse(match[1]);
  const missing = REQUIRED.filter((key) => !settings[key]);
  if (missing.length) throw new Error(`Workspace page is missing: ${missing.join(", ")}`);

  const read = (name) => readFileSync(resolve(templateDir, name), "utf8");
  const schema = JSON.stringify(
    settings.schema || { "@context": "https://schema.org", "@type": "WebPage", name: settings.title, description: settings.description, url: SITE + settings.path },
  ).replace(/</g, "\\u003c");
  const values = {
    title: escapeHtml(settings.title),
    description: escapeHtml(settings.description),
    url: SITE + settings.path,
    robots: settings.noindex ? '<meta name="robots" content="noindex" />' : "",
    schema,
    file: escapeHtml(settings.file),
    page: escapeHtml(settings.page),
    content: source.replace(SETTINGS, "").trim(),
  };
  return read("shell.html").replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);
}

export default function workspaceShell({ templateDir }) {
  return {
    name: "workspace-shell",
    transformIndexHtml: { order: "pre", handler: (html) => renderPage(html, templateDir) },
    configureServer(server) {
      server.watcher.add(templateDir);
      server.watcher.on("change", (file) => file.startsWith(templateDir) && server.ws.send({ type: "full-reload" }));
    },
  };
}
