// Opens files in the side panel without losing the chat. Every file is a real page,
// so if anything here fails the browser simply goes to it.

const cleanPath = (path) => path.replace(/\/index\.html$/, "/").replace(/\.html$/, "") || "/";

export class Router {
  constructor({ article, fileName, onOpen }) {
    Object.assign(this, { article, fileName, onOpen });
    this.pages = new Map();
    this.current = cleanPath(location.pathname);
    this.pages.set(this.current, { html: article.innerHTML, title: document.title, page: article.dataset.page, file: article.dataset.file });

    document.addEventListener("click", (e) => this.intercept(e));
    window.addEventListener("popstate", () => this.show(new URL(location.href), { focus: false, back: true }));
  }

  isPage(url) {
    const path = cleanPath(url.pathname);
    return url.origin === location.origin && (path === "/" || /^\/pages\/[\w-]+$/.test(path));
  }

  intercept(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest?.("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (!this.isPage(url)) return;
    e.preventDefault();
    this.open(url.pathname + url.hash);
  }

  async load(path) {
    if (this.pages.has(path)) return this.pages.get(path);
    const response = await fetch(path, { headers: { Accept: "text/html" } });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    const article = doc.querySelector("#page");
    if (!article) throw new Error(`${path}: no page content`);
    const page = { html: article.innerHTML, title: doc.title, page: article.dataset.page, file: article.dataset.file };
    this.pages.set(path, page);
    return page;
  }

  /** href: a page path, with an optional #id. mark: highlight that element as a source. */
  async open(href, { mark = false, focus = true } = {}) {
    const url = new URL(href, location.origin);
    const same = url.pathname + url.hash === cleanPath(location.pathname) + location.hash;
    if (!(await this.show(url, { mark, focus }))) return;
    if (!same) history.pushState(null, "", url.pathname + url.hash);
  }

  async show(url, { mark = false, focus = true, back = false } = {}) {
    const path = cleanPath(url.pathname);
    const request = (this.request = Symbol(path));
    let page;
    try {
      page = await this.load(path);
    } catch {
      location.href = url.href;
      return false;
    }
    if (request !== this.request) return false; // A newer click won.

    if (path !== this.current) {
      this.current = path;
      this.article.innerHTML = page.html;
      this.article.dataset.page = page.page;
      this.article.dataset.file = page.file;
      document.title = page.title;
    }
    document.body.dataset.page = page.page;

    const target = url.hash ? document.getElementById(url.hash.slice(1)) : null;
    const file = target?.closest("[data-section-file]")?.dataset.sectionFile || page.file;
    this.fileName.textContent = file;
    this.article.querySelectorAll(".hit").forEach((el) => el.classList.remove("hit"));
    if (mark && target) target.classList.add("hit");

    this.onOpen({ path, file, page: page.page, target, mark, back });
    const panel = this.article.parentElement;
    if (target && this.article.contains(target)) target.scrollIntoView({ block: mark ? "center" : "start" });
    else panel.scrollTop = 0;
    if (focus) this.article.focus({ preventScroll: true });
    return true;
  }
}
