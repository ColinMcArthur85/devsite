import { GUITARS, HATS, TEES } from "./closet-art.js";
import { Closet } from "./closet.js";
import { isAlive, makePicks, pickCount, stepPick } from "./picks.js";

const store = (data = {}) => ({ data, getItem: (key) => data[key] ?? null, setItem: (key, value) => void (data[key] = value) });
const noon = new Date(2026, 0, 5, 12);
const closetWith = (options = {}) => new Closet({ local: store(), session: store(), random: () => 0, now: noon, ...options });

describe("closet", () => {
  test("keeps a visitor's items for next time", () => {
    const local = store();
    closetWith({ local }).record("dir");
    expect(closetWith({ local }).has("tee", "code")).toBe(true);
  });

  test("refuses locked items and explains how to unlock them", () => {
    const closet = closetWith();
    expect(closet.wear("beanie").ok).toBe(false);
    closet.record("after-dark");
    expect(closet.wear("beanie").ok).toBe(true);
    expect(closet.wearing.hat).toBe("beanie");
  });

  test("everything can be unlocked", () => {
    const closet = closetWith();
    const files = ["nerdlock.exe", "helpdocs.exe", "shipit.bat", "onboard.exe", "about.txt", "resume.txt", "contact.txt"].map((file) => `file:${file}`);
    const events = [...files, "dir", "unknown", "games", "music", "offscreen", "cd-up", "location", "play", "message", "all-cards", "after-dark", "second-visit", "iddqd"];
    [...events, ...Array(5).fill("question"), ...Array(3).fill("full-throw")].forEach((event) => closet.record(event));
    const total = [TEES, HATS, GUITARS].reduce((sum, list) => sum + Object.keys(list).length, 0);
    expect(closet.progress()).toEqual({ open: total, total });
  });

  test("never hands out the secret armor at random, only by cheat code", () => {
    const closet = closetWith({ random: () => 0.9999 });
    expect(closet.wearing.tee).not.toBe("armor");
    expect(closet.wear("riff marine armor").ok).toBe(false);
    closet.record("idkfa");
    closet.put("tee", "tele");
    closet.suitUp();
    expect(closet.wearing).toMatchObject({ tee: "armor", hat: "helmet" });
    Object.keys(GUITARS).forEach((id) => expect(closet.has("guitar", id)).toBe(true));
  });

  test("survives broken or blocked storage", () => {
    const blocked = {
      getItem: () => "{broken",
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(() => closetWith({ local: blocked, session: blocked }).record("dir")).not.toThrow();
  });
});

describe("guitar picks", () => {
  const world = { width: 800, boxes: [], bar: { left: 100, right: 700, top: 500 } };

  test("a longer hold throws more", () => {
    expect([0, 0.5, 1].map(pickCount)).toEqual([1, 3, 12]);
  });

  test("bounce off a card, then every pick stops or leaves", () => {
    const [pick] = makePicks({ power: 0, x: 400, y: 300, stageWidth: 800, random: () => 0.5 });
    const card = { el: {}, left: 0, right: 390, top: 0, bottom: 480 };
    let hits = 0;
    let seconds = 0;
    while (isAlive(pick, 600) && seconds < 20) {
      if (stepPick(pick, 0.016, { ...world, boxes: [card] })) hits++;
      seconds += 0.016;
    }
    expect(hits).toBe(1);
    expect(seconds).toBeLessThan(10);
  });
});
