// Opens files in the side panel without losing the chat. Every file is a real page,
// so if anything here fails the browser simply goes to it.

const GAP = 20;

const cleanPath = (path) => path.replace(/\/index\.html$/, "/").replace(/\.html$/, "") || "/";

export class Router {
  /**
   * On a phone the file is a sheet over the chat, and Back should close it. Each history entry
   * records whether a file was open and how many steps back the chat is (0: there is no chat behind it).
   * isClosed: is the chat showing instead of a file? onClose: hide the file.
   */
  constructor({ article, fileName, onOpen, isClosed = () => false, onClose = () => {}, isPhone = () => false }) {
    Object.assign(this, { article, fileName, onOpen, isClosed, onClose, isPhone });
    this.panel = article.parentElement;
    this.pages = new Map();
    this.current = cleanPath(location.pathname);
    this.pages.set(this.current, { html: article.innerHTML, title: document.title, page: article.dataset.page, file: article.dataset.file });

    document.addEventListener("click", (e) => this.intercept(e));
    window.addEventListener("popstate", (e) => {
      if (this.isPhone() && e.state?.open === false) this.hide();
      else this.show(new URL(location.href), { focus: false });
    });
  }

  /** Records the first screen in the history. */
  start(open) {
    history.replaceState({ open, depth: 0 }, "");
  }

  hide() {
    this.request = null; // Drop a page that is still loading.
    document.title = this.pages.get(cleanPath(location.pathname))?.title ?? document.title;
    this.onClose();
  }

  /** Closes the file and steps back to the chat it was opened from. */
  close() {
    const depth = history.state?.depth;
    this.hide();
    if (depth) history.go(-depth);
    else this.start(false);
  }

  /** Fetches pages ahead of time so they open without a wait. */
  preload(paths) {
    for (const path of paths) this.load(path).catch(() => {});
  }

  /** Moves only the file panel. scrollIntoView would also nudge the page behind it on a phone. */
  scrollTo(target, { center = false, smooth = false } = {}) {
    const { panel } = this;
    let top = 0;
    if (target && this.article.contains(target)) {
      const box = target.getBoundingClientRect();
      const bar = panel.querySelector(".file-bar");
      const covered = bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0;
      const room = panel.clientHeight - covered - box.height;
      top = box.top - panel.getBoundingClientRect().top + panel.scrollTop - covered - (center && room > 0 ? room / 2 : GAP);
    }
    panel.scrollTo({ top, behavior: smooth ? "auto" : "instant" });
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
    const closed = this.isClosed();
    const depth = history.state?.depth;
    if (!(await this.show(url, { mark, focus }))) return;
    if (!same || closed) history.pushState({ open: true, depth: closed ? 1 : depth && depth + 1 }, "", url.pathname + url.hash);
  }

  async show(url, { mark = false, focus = true } = {}) {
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

    const changed = path !== this.current;
    const wasClosed = this.isClosed();
    if (changed) {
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

    this.onOpen({ path, file, page: page.page, target, changed });
    // Glide within a page that is already open. A new page starts in the right place.
    this.scrollTo(target, { center: mark, smooth: !changed && !wasClosed });
    if (focus) this.article.focus({ preventScroll: true });
    return true;
  }
}
