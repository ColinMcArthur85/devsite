// Prints src/pages/resume.html to the PDF behind its download button, so the two always match.
//   npm run resume-pdf   (needs Google Chrome; set CHROME_PATH if it isn't in the usual place)
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

const ROOT = join(__dirname, "..");
const PAGE_FILE = join(ROOT, "src/pages/resume.html");
const PDF_FILE = join(ROOT, "public/assets/Colin-McArthur-Resume.pdf");
// Records which version of the page the PDF was printed from. A test fails if the page has moved on.
const HASH_FILE = join(ROOT, "src/data/resume-pdf.json");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const STYLES = `
  @page { size: letter; margin: 0.6in 0.7in; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #1a1a1a; font: 9.6pt/1.42 Onest, Helvetica, Arial, sans-serif; }
  h1 { margin: 0; font-size: 22pt; line-height: 1.15; }
  h2 { margin: 13pt 0 5pt; padding-bottom: 2pt; border-bottom: 1.5pt solid #c2106f; font-size: 12pt; line-height: 1.3; }
  h3 { margin: 7pt 0 0; font-size: 10pt; }
  p { margin: 3pt 0; }
  .lead { font-weight: 600; }
  .role { color: #444; }
  ul { margin: 3pt 0 0; padding-left: 13pt; }
  li { margin: 0 0 3pt; break-inside: avoid; }
  h2, h3, .role { break-after: avoid; }
  a { color: inherit; text-decoration: none; }
`;

function resumeDocument() {
  const content = readFileSync(PAGE_FILE, "utf8")
    .replace(/<!--workspace[\s\S]*?-->/, "")
    .replace(/<p class="actions">[\s\S]*?<\/p>/, "");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Colin McArthur - Résumé</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600;700&display=block">
<style>${STYLES}</style>
</head>
<body>${content}</body>
</html>
`;
}

const resumeHash = () => createHash("sha256").update(resumeDocument()).digest("hex");

function buildPdf() {
  const folder = mkdtempSync(join(tmpdir(), "resume-pdf-"));
  try {
    const page = join(folder, "resume.html");
    const pdf = join(folder, "resume.pdf");
    writeFileSync(page, resumeDocument());
    execFileSync(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        `--user-data-dir=${join(folder, "profile")}`,
        "--virtual-time-budget=10000",
        "--no-pdf-header-footer",
        `--print-to-pdf=${pdf}`,
        pathToFileURL(page).href,
      ],
      { stdio: "ignore", timeout: 60000 },
    );
    writeFileSync(PDF_FILE, readFileSync(pdf));
    writeFileSync(HASH_FILE, `${JSON.stringify({ page: resumeHash() }, null, 2)}\n`);
  } finally {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

if (require.main === module) {
  buildPdf();
  console.log("Résumé PDF written");
}

module.exports = { HASH_FILE, PDF_FILE, resumeDocument, resumeHash };
