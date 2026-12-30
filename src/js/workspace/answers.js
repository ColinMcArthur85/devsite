// Written answers. They run in the browser, cost nothing, and always work.
// Each part of an answer names the fact it came from; ids are the data-fact elements in the pages.
// `open` is the fact to show beside the answer, when it isn't the first one.

const act = (item, x, say, arms) => ({ item, x, say, arms });

export const ANSWERS = [
  {
    id: "job",
    match: /\bwhat (do|does) (you|colin|he) (actually )?do\b|\bwho (are you|is colin|is he)\b|\b(about|introduce) (yourself|you|colin|him)\b/i,
    q: "What do you actually do?",
    open: "the-job",
    parts: [
      ["I put AI agents to work inside a live SaaS business: support, help docs, video and code.", "resume-summary"],
      ["The hard part is knowing what to point it at, checking what comes back, and running it every day without breaking things for real customers.", "the-job"],
    ],
    act: act("", 84, "That's me. Well, him.", "wave"),
    chip: true,
  },
  {
    id: "ohms",
    match: /\b(ticket agent|investigat\w*|nerdlock|evidence)\b/i,
    q: "How does your ticket agent work?",
    parts: [
      ["It's read-only. It works through eight investigation steps and writes a sourced case file, labelling every finding by how strong the evidence is.", "ohms-built"],
      ["I review every piece before it reaches a customer.", "point-and-check"],
      ["It has investigated 300+ support cases since July 2026.", "ohms-result"],
    ],
    act: act("lens", 62, "Found the case file."),
    chip: true,
  },
  {
    id: "help",
    match: /\b(help cent(er|re)|articles?|videos?|docs)\b/i,
    q: "What did you do with the help center?",
    open: "help-result",
    parts: [
      ["I designed and directed an audit of all 503 help articles, each checked against the live app.", "help-overhaul"],
      ["In one week, 257 were rewritten, 45 added and 20 retired. A second pipeline made 29 videos in about 24 hours.", "help-result"],
    ],
    act: act("book", 40, "It's in the manual now."),
    chip: true,
  },
  {
    id: "code",
    match: /\b(writ\w* (the |your |his )?code|code (it|this) yourself|commits?|deploy\w*|ship)\b/i,
    q: "Do you write the code yourself?",
    parts: [
      ["AI agents build it. I write the spec and review every piece.", "point-and-check"],
      ["That's how 733 production commits went out in 2026, using Claude Code and Antigravity,", "commits"],
      ["with the founder reviewing and merging.", "founder-review"],
    ],
    act: act("box", 26, "Checked, then shipped."),
    chip: true,
  },
  {
    id: "onboard",
    match: /\b(onboard\w*|talk to customers|setup guide|freshdesk|rag)\b/i,
    q: "Do your agents talk to customers?",
    parts: [["Not on their own. For onboarding, an LLM drafts a personal reply grounded in the help center and saves it in Freshdesk. A person reviews every draft before it sends.", "onboard-built"]],
    act: act("mail", 52, "Drafted. Not sent yet."),
    chip: true,
  },
  {
    id: "hire",
    match: /\b(hire|hiring|contract|open to work|available|availability|contact|book (a )?(call|meeting)|schedule|email)\b/i,
    q: "Are you open to work?",
    parts: [
      [
        "Yes. Remote Forward-Deployed AI Engineer and AI implementation roles, and contract work building AI agents, MCP integrations and helpdesk AI. No scheduling links: I work in writing.",
        "open-to-work",
      ],
    ],
    act: act("mail", 84, "You've got my address."),
    chip: true,
  },
  {
    id: "where",
    match: /\b(where (do|does|is|are|in)\b.*(live|based|located|from|you|colin|he)|located|location|time ?zone)\b/i,
    q: "Where do you live?",
    parts: [
      ["Peachland, BC, working remotely.", "base"],
      ["That's in the Okanagan, on Pacific time.", "location"],
    ],
    act: act("", 84, "It's sunny here.", "wave"),
    events: ["location"],
  },
  {
    id: "music",
    match: /\b(music|bands?|listen(s|ing)? to|guitars?|songs?|beatles|rush|zeppelin|foo fighters|van halen)\b/i,
    q: "What do you listen to?",
    parts: [["The Beatles, Foo Fighters, Led Zeppelin, Rush and Van Halen. There are shirts for all five in my closet.", null]],
    closet: true,
    act: act("", 50, "I take requests."),
    events: ["music"],
  },
];

export const STARTERS = ["job", "ohms", "help", "hire"];

const plain = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** A question we wrote ourselves, asked word for word. */
export const exactAnswer = (question) => ANSWERS.find((a) => plain(a.q) === plain(question));
/** Closest written answer, used when the AI is off. */
export const matchAnswer = (question) => ANSWERS.find((a) => a.match.test(question));
