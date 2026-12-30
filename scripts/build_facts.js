// Collects every element marked data-fact in the pages into src/data/facts.json.
// The chat may only answer from these, so the pages stay the single source of truth.
//   npm run facts
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const SRC = join(__dirname, "../src");
const OUTPUT_FILE = join(SRC, "data/facts.json");
const PAGES = ["index.html", "pages/work.html", "pages/about.html", "pages/resume.html", "pages/contact.html"];

const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const toText = (html) =>
  html
    .replace(/<span>/g, ". ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();

function pageFacts(source) {
  const settings = JSON.parse(source.match(/<!--workspace\s+(\{[\s\S]*?\})\s*-->/)[1]);
  const facts = [];
  let file = settings.file;
  const pattern = /data-section-file="([^"]+)"|<(\w+)[^>]*\bid="([^"]+)" data-fact="([^"]+)"[^>]*>([\s\S]*?)<\/\2>/g;
  for (const [, section, , id, label, html] of source.matchAll(pattern)) {
    if (section) file = section;
    else facts.push({ id, file, url: `${settings.path}#${id}`, label, text: toText(html) });
  }
  return facts;
}

const buildFacts = () => PAGES.flatMap((page) => pageFacts(readFileSync(join(SRC, page), "utf8")));

if (require.main === module) {
  const facts = buildFacts();
  writeFileSync(OUTPUT_FILE, `${JSON.stringify(facts, null, 2)}\n`);
  console.log(`${facts.length} facts written`);
}

module.exports = { buildFacts, OUTPUT_FILE, PAGES, SRC };
