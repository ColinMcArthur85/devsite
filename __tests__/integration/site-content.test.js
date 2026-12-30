const fs = require("fs");
const path = require("path");
const { buildFacts, OUTPUT_FILE, PAGES, SRC } = require("../../scripts/build_facts");
const { HASH_FILE, resumeHash } = require("../../scripts/build_resume_pdf");

const ROOT = path.join(__dirname, "../..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const pages = Object.fromEntries([...PAGES, "pages/closet.html"].map((page) => [page, fs.readFileSync(path.join(SRC, page), "utf8")]));
const shell = read("src/workspace/shell.html");
const everything = [...Object.values(pages), shell, read("src/js/workspace/answers.js"), read("src/data/facts.json")].join("\n");

test("facts.json matches the pages (run npm run facts)", () => {
  expect(JSON.parse(fs.readFileSync(OUTPUT_FILE, "utf8"))).toEqual(buildFacts());
});

test("the résumé PDF was printed from the current page (run npm run resume-pdf)", () => {
  expect(JSON.parse(fs.readFileSync(HASH_FILE, "utf8")).page).toBe(resumeHash());
});

test.each(["675", "71K", "148-file", "148 test", "503 A2P", "503 carrier", "1,447", "Built an MCP", "Platform MCP", "121/mo", "38.9", "96 escalations", "Calendly", "book a call"])(
  "old claim %s is gone",
  (text) => {
    expect(everything.toLowerCase()).not.toContain(text.toLowerCase());
  },
);

test("no phone number and one contact address", () => {
  expect(everything).not.toMatch(/\btel:|\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/);
  const emails = new Set(everything.match(/[\w.+-]+@[\w-]+\.\w+/g).filter((email) => email !== "you@example.com"));
  expect([...emails]).toEqual(["hello@colinmcarthur.com"]);
});

test("every link inside the site goes somewhere", () => {
  const targets = { "/": pages["index.html"] };
  for (const [file, html] of Object.entries(pages)) if (file !== "index.html") targets[`/${file.replace(".html", "")}`] = html;
  const links = [...everything.matchAll(/(?:href="|"url": ")(\/(?:pages\/[^"#]*)?)(?:#([^"]+))?"/g)];
  expect(links.length).toBeGreaterThan(60);
  for (const [, page, id] of links) {
    expect(Object.keys(targets)).toContain(page);
    if (id) expect(targets[page]).toContain(`id="${id}"`);
  }
});

test("ids are unique on each page", () => {
  for (const html of Object.values(pages)) {
    const ids = [...(shell + html).matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  }
});
