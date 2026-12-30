// The pretend drive: which files exist, which folder they sit in, and what they open.
export const ROOT = "\\colin";
export const WORK = `${ROOT}\\work`;
export const GAMES = `${ROOT}\\games`;

const folder = (name, note) => ({ name, note, folder: true });

export const DRIVE = {
  [ROOT]: [
    folder("work", "What I run in production"),
    folder("games", "After hours"),
    { name: "readme.txt", url: "/", title: "Colin McArthur", note: "Start here" },
    { name: "about.txt", url: "/pages/about", title: "About Colin", note: "How I got here" },
    { name: "resume.txt", url: "/pages/resume", title: "Résumé", note: "The formal version" },
    { name: "contact.txt", url: "/pages/contact", title: "Get in touch", note: "Written replies only" },
  ],
  [WORK]: [
    { name: "nerdlock.exe", url: "/pages/work#nerdlock-ohms", title: "Nerdlock Ohms", note: "AI ticket investigator" },
    { name: "helpdocs.exe", url: "/pages/work#help-center", title: "Help center and AI how-to videos", note: "Help center and videos" },
    { name: "shipit.bat", url: "/pages/work#ticket-to-ship", title: "Ticket-to-ship pipeline", note: "Ticket-to-ship pipeline" },
    { name: "onboard.exe", url: "/pages/work#onboarding-replies", title: "AI onboarding replies", note: "AI onboarding replies" },
  ],
  [GAMES]: [
    { name: "aztec.exe", note: "Aztec Challenge" },
    { name: "lair.exe", note: "Dragon's Lair" },
    { name: "tdrive.exe", note: "Test Drive" },
    { name: "lemmings.exe", note: "Lemmings" },
    { name: "dune2.exe", note: "Dune II" },
    { name: "closet.exe", url: "/pages/closet", title: "closet.exe", note: "Avaguitar's clothes" },
  ],
};

export const NO_MEMORY = "Not enough conventional memory. Need 640K, 12K free.";

const stem = (name) => name.split(".")[0];
export const matches = (file, name) => file.name === name || (!file.folder && stem(file.name) === name);
export const fileByName = (name) =>
  Object.values(DRIVE)
    .flat()
    .find((file) => file.name === name);
