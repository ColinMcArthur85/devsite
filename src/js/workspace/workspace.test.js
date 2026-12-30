import facts from "../../data/facts.json";
import { ANSWERS, STARTERS, exactAnswer, matchAnswer } from "./answers.js";
import { Chat, numberSources } from "./chat.js";
import { runDos } from "./dos.js";
import { DRIVE, GAMES, ROOT, WORK } from "./files.js";

const ids = new Set(facts.map((fact) => fact.id));

describe("written answers", () => {
  test("cite facts that exist, and open facts that exist", () => {
    for (const answer of ANSWERS) {
      answer.parts.forEach(([, id]) => expect(id === null ? answer.closet : ids.has(id)).toBe(true));
      if (answer.open) expect(ids.has(answer.open)).toBe(true);
    }
    STARTERS.forEach((id) => expect(ANSWERS.some((a) => a.id === id)).toBe(true));
  });

  test("only use numbers found in the facts they cite", () => {
    for (const { parts } of ANSWERS)
      for (const [text, id] of parts) {
        const source = facts.find((fact) => fact.id === id)?.text ?? "";
        (text.match(/\d+/g) || []).forEach((number) => expect(source).toContain(number));
      }
  });

  test("match their own question and close wording", () => {
    ANSWERS.forEach((answer) => {
      expect(exactAnswer(`${answer.q.toUpperCase()} `)).toBe(answer);
      expect(matchAnswer(answer.q)).toBe(answer);
    });
    expect(matchAnswer("Can I hire you?").id).toBe("hire");
    expect(matchAnswer("do you like pineapple pizza?")).toBeUndefined();
  });

  test("share a source number when a fact repeats", () => {
    const { parts, sources } = numberSources([
      ["a", "ohms-built"],
      ["b", "base"],
      ["c", "ohms-built"],
    ]);
    expect(parts.map((part) => part.n)).toEqual([1, 2, 1]);
    expect(sources).toHaveLength(2);
  });
});

describe("DOS commands", () => {
  test("move between folders and list them", () => {
    expect(runDos("cd work", ROOT).cwd).toBe(WORK);
    expect(runDos("cd..", WORK).cwd).toBe(ROOT);
    expect(runDos("CD ..\\games", WORK).cwd).toBe(GAMES);
    expect(runDos("cd nowhere", ROOT).out).toBe("Invalid directory");
    const listing = runDos("ls", WORK).out;
    DRIVE[WORK].forEach((file) => expect(listing).toContain(file.name));
  });

  test("open files from the right folder", () => {
    expect(runDos("nerdlock.exe", WORK).open).toBe("/pages/work#nerdlock-ohms");
    expect(runDos("nerdlock.exe", ROOT).open).toBeUndefined();
    expect(runDos("type readme.txt", ROOT).open).toBe("/");
    expect(runDos("lemmings", GAMES).out).toContain("640K");
  });

  test("know the old cheat codes", () => {
    expect(runDos("IDDQD", ROOT)).toEqual({ cheat: "iddqd" });
    expect(runDos("idkfa", GAMES)).toEqual({ cheat: "idkfa" });
  });

  test("leave plain questions for the chat", () => {
    ["help me understand your work", "type of work you do", "What do you do?", "play any instruments?", "format of your reports", "wear any band shirts?", "constructor", "__proto__"].forEach((line) =>
      expect(runDos(line, ROOT)).toBeNull(),
    );
  });
});

describe("chat", () => {
  const build = () => {
    document.body.innerHTML = '<div id="s"><div id="log"></div></div><div id="starters"></div><div id="chips"></div><div id="limit"></div>';
    const $ = (id) => document.getElementById(id);
    const spies = { onAct: jest.fn(), onEvent: jest.fn(), onCite: jest.fn(), onAnswer: jest.fn() };
    return { $, spies, chat: new Chat({ log: $("log"), scroller: $("s"), starters: $("starters"), chips: $("chips"), limit: $("limit"), still: () => true, ...spies }) };
  };
  const reply = (status, body) => global.fetch.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });

  test("answers its own questions without the AI", async () => {
    const { $, chat, spies } = build();
    await chat.ask("How does your ticket agent work?");
    expect(global.fetch).not.toHaveBeenCalled();
    expect($("log").querySelectorAll(".source")).toHaveLength(3);
    expect($("starters").hidden).toBe(true);
    expect(spies.onAnswer.mock.calls[0][0].file).toBe("nerdlock.exe");
  });

  test("shows what visitors type as text, never as HTML", async () => {
    const { $, chat } = build();
    reply(200, { answer: null });
    await chat.ask('<img src=x onerror="alert(1)">');
    expect($("log").querySelector("img")).toBeNull();
    expect($("log").textContent).toContain("I won't guess");
  });

  test("uses the AI answer, with its source", async () => {
    const { $, chat } = build();
    reply(200, { answer: [{ text: "Operating remotely from Peachland.", source: "base" }] });
    await chat.ask("Is he remote or in an office?");
    expect($("log").textContent).toContain("Operating remotely from Peachland.");
    expect($("log").querySelector(".source").textContent).toContain("about.txt");
  });

  test("falls back to written answers, and stops calling an AI that is off", async () => {
    const { $, chat } = build();
    reply(503, { off: true });
    await chat.ask("could I hire you");
    expect($("log").textContent).toContain("No scheduling links");
    await chat.ask("favourite pizza");
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test("says when the day's AI answers are used up", async () => {
    const { $, chat } = build();
    reply(429, { limit: "site" });
    await chat.ask("favourite pizza");
    expect($("limit").textContent).toContain("out of AI answers for today");
  });
});
