// The conversation. Everything a visitor types is written with textContent, never as HTML.
import facts from "../../data/facts.json";
import { ANSWERS, STARTERS, exactAnswer, matchAnswer } from "./answers.js";
import { fileByName } from "./files.js";

const FACTS = new Map(facts.map((fact) => [fact.id, fact]));
const WORD_MS = 38;
const FINISH_AFTER_WORDS = 60;
const AI_TIMEOUT_MS = 15000;
const UNKNOWN = "I don't have that in Colin's notes, so I won't guess. Ask him and you'll get a written reply.";
const OUT_OF_ANSWERS = "I'm out of AI answers for today, so I can't take that one. Colin reads every message.";

const make = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  if (tag === "button") el.type = "button";
  return el;
};

/** Turns [[text, factId]] into parts with source numbers, sharing a number when a file repeats a fact. */
export function numberSources(parts, closet = false) {
  const sources = [];
  const numbered = parts.map(([text, id]) => {
    const fact = id ? FACTS.get(id) : closet ? { id: "closet", file: "closet.exe", url: fileByName("closet.exe").url } : null;
    if (!fact) return { text, n: 0 };
    let index = sources.findIndex((source) => source.id === fact.id);
    if (index < 0) index = sources.push(fact) - 1;
    return { text, n: index + 1 };
  });
  return { parts: numbered, sources };
}

export async function askAi(question) {
  const response = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ question }),
    signal: AbortSignal.timeout?.(AI_TIMEOUT_MS),
  });
  if (response.status === 429) return { status: "limit" };
  if (!response.ok) return { status: "off" };
  const { answer } = await response.json();
  return Array.isArray(answer) && answer.length ? { status: "ok", parts: answer.map((part) => [part.text, part.source]) } : { status: "unknown" };
}

export class Chat {
  constructor({ log, scroller, starters, chips, limit, still, onAct, onEvent, onCite, onAnswer }) {
    Object.assign(this, { log, scroller, starters, chips, limit, still, onAct, onEvent, onCite, onAnswer });
    this.asked = new Set();
    this.aiOff = false;
    this.renderStarters();
  }

  get empty() {
    return !this.log.childElementCount;
  }

  renderStarters() {
    this.starters.replaceChildren(
      ...STARTERS.map((id) => {
        const answer = ANSWERS.find((a) => a.id === id);
        const card = make("button", "starter");
        card.dataset.hit = "card";
        card.append(make("strong", "", answer.q), make("span", "", FACTS.get(answer.open || answer.parts[0][1]).file));
        card.addEventListener("click", () => this.ask(answer.q));
        return card;
      }),
    );
  }

  renderChips() {
    this.starters.hidden = !this.empty;
    const next = this.empty ? [] : ANSWERS.filter((a) => a.chip && !this.asked.has(a.id)).slice(0, 2);
    this.chips.replaceChildren(
      ...next.map((answer) => {
        const chip = make("button", "chip", answer.q);
        chip.addEventListener("click", () => this.ask(answer.q));
        return chip;
      }),
    );
  }

  add(...elements) {
    this.log.append(...elements);
    this.renderChips();
    this.toEnd();
  }

  toEnd() {
    this.scroller.scrollTop = this.scroller.scrollHeight;
  }

  clear() {
    this.turn = null;
    this.log.replaceChildren();
    this.renderChips();
  }

  /** Output of a DOS command. */
  print(command, out) {
    this.turn = null;
    const box = make("div", "dos");
    box.append(make("div", "dos-line", command), make("pre", "", out));
    this.add(box);
  }

  async ask(raw) {
    const question = raw.trim();
    if (!question) return;
    const turn = (this.turn = Symbol(question));
    const isCurrent = () => this.turn === turn;

    const bubble = make("div", "said", question);
    bubble.dataset.hit = "msg";
    const reply = make("div", "reply", "…");
    this.onAct({ item: "", say: "Let me look...", arms: "down" });
    this.add(bubble, reply);
    this.onEvent("question");

    const answer = await this.find(question);
    if (!reply.isConnected) return;

    if (answer.status !== "ok") {
      const out = answer.status === "limit";
      this.showLimit(out);
      this.onAct({ item: "huh", x: 84, say: out ? "Try a file, or email him." : "Not in his notes." });
      if (!out) this.onEvent("unknown");
      await this.stream(reply, [{ text: out ? OUT_OF_ANSWERS : UNKNOWN, n: 0 }], [], isCurrent);
      const write = make("button", "btn-line", "Write to Colin");
      write.addEventListener("click", () => this.onCite({ url: "/pages/contact" }));
      reply.after(write);
      this.toEnd();
      return;
    }

    if (answer.id) this.asked.add(answer.id);
    this.renderChips();
    const { parts, sources } = numberSources(answer.parts, answer.closet);
    if (isCurrent()) {
      this.onAct(answer.act);
      this.onAnswer(FACTS.get(answer.open) || sources[0]);
    }
    (answer.events || []).forEach((event) => this.onEvent(event));
    await this.stream(reply, parts, sources, isCurrent);

    const row = make("div", "sources");
    sources.forEach((source, i) => {
      const button = make("button", "source");
      button.append(make("b", "", String(i + 1)), source.file);
      button.addEventListener("click", () => this.onCite(source));
      row.append(button);
    });
    reply.after(row);
    this.toEnd();
  }

  /** Our own questions get our own answers. Anything else goes to the AI, then to the closest written answer. */
  async find(question) {
    const written = exactAnswer(question);
    if (written) return { status: "ok", ...written };
    if (!this.aiOff) {
      const result = await askAi(question).catch(() => ({ status: "off" }));
      if (result.status === "ok") return { ...result, act: { item: "lens", x: 62, say: "Found it." }, events: matchAnswer(question)?.events };
      if (result.status === "off") this.aiOff = true;
      const close = matchAnswer(question);
      // The notes don't cover music, and a used-up allowance shouldn't hide an answer we already have.
      if (close && (result.status !== "unknown" || close.closet)) return { status: "ok", ...close };
      return result.status === "off" ? { status: "unknown" } : result;
    }
    const close = matchAnswer(question);
    return close ? { status: "ok", ...close } : { status: "unknown" };
  }

  showLimit(out) {
    if (!out || this.limit.childElementCount) return;
    this.limit.append(make("strong", "", "I'm out of AI answers for today."), make("p", "", "The questions below still work, and so do the files. For anything else, write to Colin."));
  }

  async stream(reply, parts, sources, isCurrent) {
    reply.textContent = "";
    let count = 0;
    for (const part of parts) {
      const span = make("span");
      reply.append(span);
      for (const word of part.text.split(" ")) {
        span.append(`${word} `);
        if (++count < FINISH_AFTER_WORDS && isCurrent() && !this.still()) {
          this.toEnd();
          await new Promise((done) => setTimeout(done, WORD_MS));
        }
      }
      if (!part.n) continue;
      const source = sources[part.n - 1];
      const cite = make("button", "cite", String(part.n));
      cite.setAttribute("aria-label", `Source ${part.n}, ${source.file}`);
      cite.addEventListener("click", () => this.onCite(source));
      reply.append(cite, " ");
    }
  }
}
