# Devsite

Colin McArthur's site: a chat workspace over plain HTML pages, built with Vite and Cloudflare Pages.

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📂 Project Structure

- `src/index.html`, `src/pages/` – The page text. `scripts/workspace_shell.mjs` wraps each one in `src/workspace/shell.html`.
- `src/js/workspace/` – Page switching, chat, written answers and DOS commands.
- `src/js/colin/` – Avaguitar, his closet and guitar picks.
- `src/data/facts.json` – What the chat may answer from. Generated from the pages.
- `functions/` – Cloudflare Pages Functions (API handlers).
- `__tests__/` – Integration and Security test suites.
- `dist/` – Production build output (generated).
- `public/` – Static assets and configuration.
- `docs/` – Project plans, BDD strategy, and security documentation.

## 🧪 Testing

This project uses a TDD (Test Driven Development) approach with Jest.

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit         # Core unit tests
npm run test:integration  # Full workflow tests
npm run test:security     # Security/XSS/API tests
npm run test:coverage     # Generate coverage report
```

## 💬 Chat

Written answers in `src/js/workspace/answers.js` cover the common questions and need no setup. Other questions go to `functions/api/ask.js`, which uses Cloudflare Workers AI and drops any answer it can't match to a fact.

- Turn it on in Cloudflare: Pages > Settings > Bindings > Workers AI, with the variable name `AI`.
- After changing page text, run `npm run facts`. A test fails if you forget.
- After changing the résumé page, also run `npm run resume-pdf` (needs Chrome) to reprint the download. A test fails if you forget.

## 🛡️ Security Features

- **XSS Prevention**: Centralized sanitization utilities (`src/js/utils/sanitize.js`).
- **API Hardening**: Same-origin checks, input limits and spam scoring on the contact form, and a daily question limit on the chat.
- **Security Headers**: CSP, X-Frame-Options, HSTS, and Permissions-Policy configured via `public/_headers`.
- **Automated Audits**: Weekly Dependabot updates and GitHub Actions security workflows.

## 🛠️ Tech Stack

- **Styling**: Plain CSS (`src/styles/workspace.css`)
- **Bundler**: Vite
- **Deployment**: Cloudflare Pages
- **Testing**: Jest & JSDOM
- **Code Quality**: Prettier
