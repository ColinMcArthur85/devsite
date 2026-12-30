// The DOS easter egg. Pure: takes a line and the current folder, returns what to print
// and do. Returns null when the line is not a command, so it can go to the chat instead.
import { DRIVE, ROOT, NO_MEMORY, matches } from "./files.js";

const ALIAS = { ls: "dir", chdir: "cd", erase: "del", rd: "del", tele: "play", guitar: "play", "play.exe": "play", "tele.wav": "play", pick: "picks", throw: "picks" };
const HELP = `dir         list what is here
cd work     open a folder
cd ..       go back up
type file   read a file
cls         clear the screen

Or type a question in plain English.`;

const act = (item, say, extra = {}) => ({ item, say, x: 84, ...extra });

export const SPEAKS_DOS = /^(dir|cd|cls|type|ver|help|format|del|ls)\b/i;

function listing(folder) {
  const rows = DRIVE[folder].map((f) => `${f.name.padEnd(14)}${f.folder ? "<dir>  " : "       "}${f.note}`);
  return ` Directory of C:${folder}\n\n${rows.join("\n")}`;
}

function findFolder(target, cwd) {
  const path = target.replace(/^c:/, "").replace(/\\$/, "");
  if (path === "" || path === "..\\..") return ROOT;
  return [path, ROOT + path, `${ROOT}\\${path}`, `${cwd}\\${path}`, path.replace(/^\.\.\\/, `${ROOT}\\`)].find((key) => Object.hasOwn(DRIVE, key));
}

function run(name, cwd) {
  const file = DRIVE[cwd].find((f) => matches(f, name));
  if (file?.folder) return { out: `Access denied: that is a folder. Try cd ${file.name}`, act: act("huh", `Try cd ${file.name}.`) };
  if (file && !file.url) return { out: `${file.note}\n${NO_MEMORY}`, act: act("huh", "Every time.") };
  if (file) return { out: `${file.title}\n${file.note}\n\nOpened.`, open: file.url, act: act("disk", "Loaded.") };
  const elsewhere = Object.keys(DRIVE).find((folder) => DRIVE[folder].some((f) => !f.folder && matches(f, name)));
  if (elsewhere) return { out: "Bad command or file name", act: act("huh", elsewhere === ROOT ? "Try cd .. first." : `Try cd ${elsewhere.split("\\").pop()} first.`) };
  return { out: "File not found", act: act("huh", "Try dir.") };
}

function changeFolder(target, cwd) {
  if (!target) return { out: `C:${cwd}`, act: act("disk", "You are here.") };
  if (target === "..") {
    if (cwd === ROOT) return { out: "That's as high as it goes.", act: act("huh", "Nothing up there."), events: ["cd-up"] };
    return { out: `Now in C:${ROOT}`, cwd: ROOT, act: act("disk", "Type dir to look around."), events: ["cd-up"] };
  }
  const folder = findFolder(target, cwd);
  if (!folder) return { out: "Invalid directory", act: act("huh", "Try dir.") };
  const games = folder.endsWith("games");
  return { out: `Now in C:${folder}`, cwd: folder, act: act("disk", games ? "Now we are talking." : "Type dir to look around."), events: games ? ["games"] : [] };
}

export function runDos(raw, cwd) {
  const line = raw.trim().toLowerCase().replace(/\//g, "\\");
  if (!line) return null;
  const glued = line.match(/^cd(\.\.|\\)(.*)$/);
  const [first, ...rest] = glued ? ["cd", glued[1] + glued[2].trim()] : line.split(/\s+/);
  const command = ALIAS[first] ?? first;
  const arg = rest.join(" ");
  const words = rest.length;

  switch (command) {
    case "dir": {
      if (words > 1) return null;
      const folder = arg ? findFolder(arg, cwd) : cwd;
      if (!folder) return { out: "File not found", act: act("huh", "Try dir.") };
      return { out: listing(folder), act: act("disk", "You speak DOS!"), events: folder.endsWith("games") ? ["dir", "games"] : ["dir"] };
    }
    case "cd":
      return words > 1 ? null : changeFolder(arg, cwd);
    case "type":
      return words === 1 ? run(arg, cwd) : null;
    case "wear":
      return words > 4 || /\?$/.test(arg) ? null : { wear: arg };
    case "del":
      return words > 1 ? null : { out: "Access denied. A person has to approve that.", act: act("huh", "Nice try.") };
    case "format":
      return words > 1 ? null : { out: "WARNING: all of Colin will be lost.\nProceed (Y/N)? N", act: act("", "Please no.", { x: 12, arms: "up" }) };
  }

  if (words) return null;
  switch (command) {
    case "cls":
      return { clear: true, act: act("", "Squeaky clean.", { arms: "wave" }) };
    case "ver":
      return { out: "COLIN-DOS 6.22, running since 2020", act: act("disk", "You speak DOS!") };
    case "help":
      return { out: HELP, act: act("disk", "You speak DOS!") };
    case "iddqd":
    case "idkfa":
      return { cheat: command };
    case "exit":
      return { out: "There is no escape. Only email: hello@colinmcarthur.com", act: act("mail", "Write to him?") };
    case "play":
      return { out: "Playing tele.wav\nNo sound card found.", play: true, act: act("", "Imagine it loud.", { x: 50 }), events: ["play"] };
    case "mail":
      return { out: "Opened contact.txt.", open: "/pages/contact", act: act("mail", "Write to him?") };
    case "picks":
      return { out: "12 picks thrown. 0 found again.", picks: true };
  }

  const isFile = DRIVE[cwd].some((f) => !f.folder && matches(f, command));
  const looksLikeFile = /\.(exe|bat|txt|com)$/.test(command);
  const isElsewhere = Object.values(DRIVE).some((files) => files.some((f) => !f.folder && matches(f, command)));
  return isFile || looksLikeFile || isElsewhere ? run(command, cwd) : null;
}
