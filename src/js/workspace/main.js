// Wires the workspace together: files on the left, chat in the middle, open file on the right.
import "../components/sketch-sprite.js";
import { initContactForm } from "../modules/contact-form.js";
import { AMP_SVG, CABLE_SVG, COLIN_DEFS } from "../colin/colin-art.js";
import { Closet } from "../colin/closet.js";
import { Mascot, prefersStill } from "../colin/mascot.js";
import { PickThrower } from "../colin/picks.js";
import { Chat } from "./chat.js";
import { renderCloset } from "./closet-page.js";
import { runDos, SPEAKS_DOS } from "./dos.js";
import { fileByName, NO_MEMORY, ROOT, WORK } from "./files.js";
import { Router } from "./router.js";

const PHONE = window.matchMedia("(max-width: 1099px)");
const FADE_MS = 180;
const PRELOAD_AFTER_MS = 1500;
const $ = (selector) => document.querySelector(selector);
const body = document.body;
const els = {
  article: $("#page"),
  ask: $("#ask"),
  chat: $("#chat"),
  chips: $("#chips"),
  file: $("#file"),
  log: $("#log"),
  path: $("#path"),
  prompt: $("#prompt"),
  scroller: $(".log-scroll"),
  side: $("#side"),
  stage: $("#stage"),
  widen: $("#widen"),
};
let cwd = ROOT;

/* ---------- Avaguitar ---------- */

body.insertAdjacentHTML("afterbegin", COLIN_DEFS);
els.stage.querySelector(".amp").innerHTML = AMP_SVG;
els.stage.querySelector(".cable").innerHTML = CABLE_SVG;

const closet = new Closet();
const cardsHit = new Set();
const thrower = new PickThrower({
  stage: els.chat,
  canvas: $("#picks"),
  bar: els.prompt,
  onHit(el) {
    if (el.dataset.hit !== "card") return;
    cardsHit.add(el);
    if (cardsHit.size === els.chat.querySelectorAll('[data-hit="card"]').length) record("all-cards");
  },
  onEscape: () => record("offscreen"),
});
const mascot = new Mascot({ root: $(".mc-root"), closet, thrower, onFullThrow: () => record("full-throw") });

function record(...events) {
  mascot.announce(events.flatMap((event) => closet.record(event)));
}
const perform = ({ item = "", x = mascot.pose.x, say = "", arms }) => mascot.act(item, x, say, arms);

/* ---------- Files ---------- */

function setFolder(folder) {
  cwd = folder;
  els.path.textContent = `C:${folder}>`;
}

function toggleFolder(name, open) {
  const button = els.side.querySelector(`[data-folder="${name}"]`);
  button.setAttribute("aria-expanded", String(open));
  button.nextElementSibling.hidden = !open;
}

function setSheet(name) {
  body.dataset.sheet = name;
  syncSheet();
}

/** On a phone only one layer is usable at a time, so the others are taken out of the tab order. */
function syncSheet() {
  const name = PHONE.matches ? body.dataset.sheet : "";
  els.chat.inert = Boolean(name);
  $(".phone-bar").inert = Boolean(name);
  els.side.inert = PHONE.matches && name !== "menu";
  els.file.inert = PHONE.matches && name !== "file";
  $("#open-menu").setAttribute("aria-expanded", String(name === "menu"));
}

function setWide(wide) {
  body.toggleAttribute("data-wide", wide);
  els.widen.setAttribute("aria-pressed", String(wide));
  els.widen.textContent = wide ? "Smaller" : "Read wider";
}

function setUpPage({ file, page, target }) {
  els.side.querySelectorAll("[aria-current]").forEach((el) => el.removeAttribute("aria-current"));
  const link = els.side.querySelector(file === "work" ? '[data-folder="work"]' : `[data-file="${file}"]`);
  link?.setAttribute("aria-current", "page");
  if (page === "work") toggleFolder("work", true);
  if (page === "closet") toggleFolder("games", true);

  const form = els.article.querySelector("[data-contact-form]");
  if (form && !form.dataset.ready) {
    form.dataset.ready = "true";
    initContactForm(form, {
      onSent() {
        mascot.act("mail", 84, "Colin, you've got mail.");
        record("message");
      },
    });
  }
  const rack = els.article.querySelector("#closet");
  if (rack && !rack.dataset.ready) {
    rack.dataset.ready = "true";
    renderCloset(rack, closet);
  }

  mascot.headFor(PHONE.matches ? null : target?.closest(".case")?.querySelector("[data-me]"));
}

const router = new Router({
  article: els.article,
  fileName: $("#file-name"),
  onOpen(opened) {
    mascot.unpost();
    setUpPage(opened);
    record(`file:${opened.file}`);
    if (opened.changed && body.dataset.sheet === "file" && !prefersStill()) els.article.animate?.({ opacity: [0, 1] }, FADE_MS);
    setSheet("file");
  },
  isPhone: () => PHONE.matches,
  isClosed: () => PHONE.matches && body.dataset.sheet !== "file",
  onClose() {
    setSheet("");
    mascot.greet();
  },
});
const openFile = (url, options) => router.open(url, options);

/* ---------- Chat ---------- */

const chat = new Chat({
  log: els.log,
  scroller: els.scroller,
  starters: $("#starters"),
  chips: els.chips,
  limit: $("#limit"),
  still: prefersStill,
  onAct: perform,
  onEvent: record,
  onCite: (source) => openFile(source.url, { mark: source.url.includes("#") }),
  // On a phone the file would cover the answer, so there the source buttons open it instead.
  onAnswer: (source) => source && !PHONE.matches && openFile(source.url, { mark: source.url.includes("#"), focus: false }),
});

const CHEATS = {
  iddqd: { on: "Invincible: ON\nNothing can hurt him. Not even production.", off: "Invincible: OFF\nCareful out there.", say: "Bring it on." },
  idkfa: { on: "Endless picks: ON\nEvery guitar unlocked. Press and hold Avaguitar.", off: "Endless picks: OFF", say: "Hold me down. I dare you." },
};

function runCheat(code) {
  closet.record(code);
  closet.suitUp();
  const on = mascot.cheat(code);
  perform({ say: on ? CHEATS[code].say : "Back to normal. Mostly.", arms: on ? "up" : "wave" });
  return on ? CHEATS[code].on : CHEATS[code].off;
}

function runCommand(line) {
  const result = runDos(line, cwd);
  if (!result) return false;
  const command = `C:${cwd}> ${line}`;

  if (result.clear) chat.clear();
  else if (result.cheat) chat.print(command, runCheat(result.cheat));
  else if (result.wear !== undefined) {
    const { ok, out, kind } = closet.wear(result.wear);
    chat.print(command, out);
    perform({ item: ok ? "" : "huh", say: ok ? "How do I look?" : "Not yet.", arms: ok ? "wave" : undefined });
    if (kind === "guitar") mascot.play();
  } else chat.print(command, result.out);

  if (result.cwd) {
    setFolder(result.cwd);
    const name = result.cwd.split("\\")[2];
    if (name) toggleFolder(name, true);
  }
  if (result.act) perform(result.act);
  if (result.play) mascot.play();
  if (result.picks) mascot.throwPicks(1, "They live under the couch now.");
  if (result.open) openFile(result.open, { focus: PHONE.matches });
  record(...(result.events || []));
  return true;
}

els.prompt.addEventListener("submit", (e) => {
  e.preventDefault();
  const line = els.ask.value.trim();
  if (!line) return els.ask.focus();
  els.ask.value = "";
  mascot.typing("", false);
  if (!runCommand(line)) chat.ask(line);
});
els.ask.addEventListener("input", () => mascot.typing(els.ask.value, SPEAKS_DOS.test(els.ask.value)));

/* ---------- Side files, sheets and keys ---------- */

els.side.addEventListener("click", (e) => {
  const folder = e.target.closest("[data-folder]");
  const game = e.target.closest("[data-game]");
  if (folder) {
    const name = folder.dataset.folder;
    const open = folder.getAttribute("aria-expanded") === "true";
    if (name === "work" && (!open || body.dataset.page !== "work")) return toggleFolder("work", true); // The link opens the page.
    if (name === "work") {
      e.preventDefault();
      e.stopPropagation();
    }
    toggleFolder(name, !open);
    if (name === "games" && !open) record("games");
  }
  if (game) {
    const name = game.dataset.game;
    chat.print(`C:${ROOT}\\games> ${name}`, `${fileByName(name).note}\n${NO_MEMORY}`);
    perform({ item: "huh", x: 84, say: "Every time." });
    if (PHONE.matches) setSheet("");
  }
});

$("#open-menu").addEventListener("click", () => {
  setSheet("menu");
  $("#close-menu").focus();
});
$("#close-menu").addEventListener("click", closeSheet);
$("#close-file").addEventListener("click", closeSheet);
$("#scrim").addEventListener("click", closeSheet);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && PHONE.matches && body.dataset.sheet) closeSheet();
});
function closeSheet() {
  const wasMenu = body.dataset.sheet === "menu";
  if (wasMenu) setSheet("");
  else router.close();
  if (PHONE.matches) (wasMenu ? $("#open-menu") : els.chat.querySelector(".mc")).focus({ preventScroll: true });
}

els.widen.addEventListener("click", () => setWide(!body.hasAttribute("data-wide")));
document.addEventListener("pointermove", (e) => mascot.look(e.clientX > window.innerWidth * 0.5), { passive: true });
PHONE.addEventListener("change", syncSheet);

/* ---------- First screen ---------- */

const landing = body.dataset.page;
const landingTarget = location.hash ? document.getElementById(location.hash.slice(1)) : null;
const landingFile = landingTarget?.closest("[data-section-file]")?.dataset.sectionFile || els.article.dataset.file;
$("#file-name").textContent = landingFile;
toggleFolder("work", landing === "home" || landing === "work" || !PHONE.matches);
setFolder(landingFile !== "work" && landing === "work" ? WORK : ROOT);
setUpPage({ file: landingFile, page: landing, target: landingTarget });
setWide(landing !== "home");
setSheet(landing === "home" ? "" : "file");
router.start(landing !== "home");
if (landingTarget) {
  router.scrollTo(landingTarget);
  // The web font changes the line breaks above the target, so line it up again unless the visitor has scrolled.
  const landedAt = els.file.scrollTop;
  document.fonts?.ready.then(() => els.file.scrollTop === landedAt && landingTarget.isConnected && router.scrollTo(landingTarget));
}
setTimeout(() => router.preload(["/", "/pages/work", "/pages/about", "/pages/resume", "/pages/contact", "/pages/closet"]), PRELOAD_AFTER_MS);
mascot.act("", 62, "I'm Avaguitar. Hold me down!", "wave");
record(...closet.startEvents, ...(landing === "home" ? [] : [`file:${landingFile}`]));
