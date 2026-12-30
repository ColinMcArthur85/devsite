// What Avaguitar owns, what he has on, and how visitors unlock the rest.
// Saved in this browser only.
import { TEES, HATS, GUITARS } from "./closet-art.js";

const KEY = "colin-closet";
const VISIT_KEY = "colin-visit";
const WORK_FILES = ["nerdlock.exe", "helpdocs.exe", "shipit.bat", "onboard.exe"];
const QUESTIONS_FOR_DYE = 5;
const THROWS_FOR_VEE = 3;

const LISTS = { tee: TEES, hat: HATS, guitar: GUITARS };
export const KIND_LABEL = { tee: "shirt", hat: "hat", guitar: "guitar" };

// What each action unlocks. "kind:id".
const ON_EVENT = {
  dir: ["tee:code"],
  "file:shipit.bat": ["tee:lgtm"],
  "file:contact.txt": ["tee:vanhalen"],
  "file:resume.txt": ["guitar:burst"],
  "file:about.txt": ["guitar:acoustic"],
  unknown: ["tee:four"],
  games: ["tee:sub"],
  music: ["tee:beatles"],
  offscreen: ["tee:foofighters"],
  "cd-up": ["tee:ledzeppelin"],
  location: ["tee:rush"],
  play: ["hat:cans", "guitar:tele"],
  message: ["hat:party"],
  "all-cards": ["hat:goat"],
  "after-dark": ["hat:beanie"],
  "second-visit": ["hat:cap"],
  iddqd: ["tee:armor", "hat:helmet"],
  idkfa: ["tee:armor", "hat:helmet", "guitar:burst", "guitar:acoustic", "guitar:vee"],
};

const readJson = (store, key) => {
  try {
    return JSON.parse(store.getItem(key)) || {};
  } catch {
    return {};
  }
};
const write = (store, key, value) => {
  try {
    store.setItem(key, value);
  } catch {
    /* Private mode or full storage: the closet still works until the tab closes. */
  }
};
const strings = (value) => (Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : []);

export class Closet {
  constructor({ local = window.localStorage, session = window.sessionStorage, random = Math.random, now = new Date() } = {}) {
    this.local = local;
    this.listeners = new Set();
    const saved = readJson(local, KEY);
    this.unlocked = new Set(["tee:tele", "guitar:tele", ...strings(saved.unlocked)]);
    this.files = new Set(strings(saved.files));
    this.questions = Number(saved.questions) || 0;
    this.fullThrows = Number(saved.fullThrows) || 0;
    this.visits = Number(saved.visits) || 0;

    const today = readJson(session, VISIT_KEY);
    const returning = Object.hasOwn(TEES, today.tee);
    // A new visit gets a random shirt, though never the secret one, and that one is theirs to keep.
    const ids = Object.keys(TEES).filter((id) => !TEES[id].secret);
    this.wearing = {
      tee: returning ? today.tee : ids[Math.floor(random() * ids.length)],
      hat: Object.hasOwn(HATS, today.hat) ? today.hat : "",
      guitar: Object.hasOwn(GUITARS, today.guitar) ? today.guitar : "tele",
    };
    this.session = session;
    this.unlocked.add(`tee:${this.wearing.tee}`);
    if (!returning) this.visits += 1;
    this.startEvents = [];
    if (!returning && this.visits > 1) this.startEvents.push("second-visit");
    if (now.getHours() >= 20 || now.getHours() < 6) this.startEvents.push("after-dark");
    this.save();
  }

  has(kind, id) {
    return this.unlocked.has(`${kind}:${id}`);
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  save() {
    const { questions, fullThrows, visits } = this;
    write(this.local, KEY, JSON.stringify({ unlocked: [...this.unlocked], files: [...this.files], questions, fullThrows, visits }));
    write(this.session, VISIT_KEY, JSON.stringify(this.wearing));
  }

  changed() {
    this.save();
    this.listeners.forEach((listener) => listener(this));
  }

  /** Records something the visitor did. Returns the new items, as [{ kind, id, name }]. */
  record(event) {
    const earned = [...(ON_EVENT[event] || [])];
    if (event.startsWith("file:")) {
      this.files.add(event.slice(5));
      if (WORK_FILES.every((file) => this.files.has(file))) earned.push("tee:duck");
    }
    if (event === "question" && ++this.questions >= QUESTIONS_FOR_DYE) earned.push("tee:dye");
    if (event === "full-throw") {
      earned.push("tee:bolt");
      if (++this.fullThrows >= THROWS_FOR_VEE) earned.push("guitar:vee");
    }
    const fresh = earned.filter((key) => !this.unlocked.has(key));
    fresh.forEach((key) => this.unlocked.add(key));
    const items = fresh.map((key) => {
      const [kind, id] = key.split(":");
      this.wearing[kind] = id;
      return { kind, id, name: LISTS[kind][id].name };
    });
    if (items.length) this.changed();
    else this.save();
    return items;
  }

  put(kind, id) {
    if (id && !this.has(kind, id)) return false;
    this.wearing[kind] = id;
    this.changed();
    return true;
  }

  suitUp() {
    this.put("tee", "armor");
    this.put("hat", "helmet");
  }

  progress() {
    const total = Object.values(LISTS).reduce((sum, list) => sum + Object.keys(list).length, 0);
    return { open: this.unlocked.size, total };
  }

  /** The WEAR command. Returns { out, ok }. */
  wear(query) {
    const text = query
      .trim()
      .toLowerCase()
      .replace(/^(the|a|an)\s+/, "");
    if (!text) return { ok: true, out: this.list() };
    if (/^(nothing|no hat|none)$/.test(text)) {
      this.put("hat", "");
      return { ok: true, out: "Hat off." };
    }
    const squashed = text.replace(/[^a-z0-9]/g, "");
    const matches = (id, name) =>
      squashed &&
      (id === squashed ||
        (squashed.length > 2 &&
          (id.startsWith(squashed) ||
            name
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "")
              .includes(squashed))));
    for (const [kind, list] of Object.entries(LISTS)) {
      const id = Object.keys(list).find((key) => matches(key, list[key].name));
      if (!id) continue;
      if (!this.put(kind, id)) return { ok: false, out: `${list[id].name}: locked.\nTo unlock: ${list[id].how}.` };
      return { ok: true, kind, out: `${kind === "guitar" ? "Now playing" : "Now wearing"}: ${list[id].name}` };
    }
    return { ok: false, out: "Nothing like that in the closet. Type WEAR for the list." };
  }

  list() {
    const { open, total } = this.progress();
    const section = (kind, title) =>
      `${title}\n${Object.entries(LISTS[kind])
        .map(([id, item]) => `  ${this.has(kind, id) ? (this.wearing[kind] === id ? "*" : " ") : "-"} ${this.has(kind, id) ? item.name : `locked: ${item.how}`}`)
        .join("\n")}`;
    return `${open} of ${total} unlocked. Try WEAR CODE.\n\n${section("tee", "Shirts")}\n\n${section("hat", "Hats")}\n\n${section("guitar", "Guitars")}`;
  }
}
