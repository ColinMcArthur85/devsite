// Turns each hand-drawn SVG in src/icons/sketch into 4 wobbly frames for <sketch-sprite>.
// Run: npm run icons
//
// Source rules: square viewBox, <path> elements only, no transforms.
//   fill="none" stroke-width="5"  drawn as a line in the theme colour
//   data-accent                   filled with the accent colour
//   anything else                 filled with the theme colour
const fs = require("fs");
const path = require("path");

const SOURCE_DIR = path.join(__dirname, "../src/icons/sketch");
const OUTPUT_FILE = path.join(__dirname, "../src/data/sketch-icons.json");
const FRAME_COUNT = 4;
const GRID = 100; // every icon is scaled to this grid, so a nudge looks the same on all of them
const MIN_NUDGE = 1;
const MAX_NUDGE = 3;

const ARG_COUNT = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/iy;

function hash(text) {
  let h = 2166136261;
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return h >>> 0;
}

// mulberry32: tiny seeded generator, so the same source always gives the same frames
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Returns absolute commands: [{ cmd, args }]. H and V become L so both axes can move.
function parsePath(d) {
  const commands = [];
  let i = 0;
  let cmd = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;

  const skip = () => {
    while (i < d.length && /[\s,]/.test(d[i])) i++;
  };
  const readArg = (isFlag) => {
    skip();
    if (isFlag && /[01]/.test(d[i])) return Number(d[i++]);
    NUMBER.lastIndex = i;
    const match = NUMBER.exec(d);
    if (!match) throw new Error(`Bad path data at ${i}: "${d}"`);
    i = NUMBER.lastIndex;
    return Number(match[0]);
  };

  for (skip(); i < d.length; skip()) {
    if (/[a-z]/i.test(d[i])) cmd = d[i++];
    else if (!cmd || /z/i.test(cmd)) throw new Error(`Bad path data at ${i}: "${d}"`);

    const type = cmd.toUpperCase();
    if (!(type in ARG_COUNT)) throw new Error(`Unknown path command "${cmd}"`);
    const relative = cmd !== type;
    const args = Array.from({ length: ARG_COUNT[type] }, (_, n) => readArg(type === "A" && (n === 3 || n === 4)));

    if (type === "Z") {
      commands.push({ cmd: "Z", args: [] });
      [x, y] = [startX, startY];
      continue;
    }
    const dx = relative ? x : 0;
    const dy = relative ? y : 0;
    if (type === "H") commands.push({ cmd: "L", args: [args[0] + dx, y] });
    else if (type === "V") commands.push({ cmd: "L", args: [x, args[0] + dy] });
    else if (type === "A") commands.push({ cmd: "A", args: [...args.slice(0, 5), args[5] + dx, args[6] + dy] });
    else commands.push({ cmd: type, args: args.map((value, n) => value + (n % 2 ? dy : dx)) });

    [x, y] = commands[commands.length - 1].args.slice(-2);
    if (type === "M") {
      [startX, startY] = [x, y];
      cmd = relative ? "l" : "L"; // extra pairs after a move are lines
    }
  }
  return commands;
}

const round = (value) => Number(value.toFixed(2));

// Points at the same spot get the same nudge, so closed shapes stay closed and fills stay under their outlines.
function createNudger(random) {
  const seen = new Map();
  return (x, y) => {
    const key = `${round(x)},${round(y)}`;
    if (!seen.has(key)) {
      const angle = random() * Math.PI * 2;
      const distance = MIN_NUDGE + random() * (MAX_NUDGE - MIN_NUDGE);
      seen.set(key, [Math.cos(angle) * distance, Math.sin(angle) * distance]);
    }
    const [dx, dy] = seen.get(key);
    return [round(x + dx), round(y + dy)];
  };
}

function wobblePath(commands, scale, nudge) {
  return commands
    .map(({ cmd, args }) => {
      const scaled = args.map((value) => value * scale);
      if (cmd === "A") return `A${[round(scaled[0]), round(scaled[1]), ...args.slice(2, 5), ...nudge(scaled[5], scaled[6])].join(" ")}`;
      const points = [];
      for (let n = 0; n < scaled.length; n += 2) points.push(...nudge(scaled[n], scaled[n + 1]));
      return cmd + points.join(" ");
    })
    .join("");
}

function buildFrames(name, svg) {
  const source = svg.replace(/<!--[\s\S]*?-->/g, "");
  const viewBox = source
    .match(/viewBox="([^"]+)"/)?.[1]
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (!viewBox || viewBox[0] !== 0 || viewBox[1] !== 0 || viewBox[2] !== viewBox[3]) throw new Error(`${name}: needs a square viewBox starting at 0 0`);
  const unsupported = source.match(/<(rect|circle|ellipse|line|polyline|polygon|text|use|image)\b/) || source.match(/\btransform=/);
  if (unsupported) throw new Error(`${name}: ${unsupported[0]} is not supported. Convert shapes to paths and flatten transforms first`);

  const scale = GRID / viewBox[2];
  const paths = [...source.matchAll(/<path\b([^>]*)>/g)].map(([, attributes]) => {
    const read = (attribute) => attributes.match(new RegExp(`(?:^|\\s)${attribute}="([^"]*)"`))?.[1];
    if (!read("d")) throw new Error(`${name}: found a path with no d attribute`);
    return {
      commands: parsePath(read("d")),
      accent: /\sdata-accent\b/.test(attributes),
      stroke: read("fill") === "none" ? round(Number(read("stroke-width") || 1) * scale) : 0,
    };
  });
  if (!paths.length) throw new Error(`${name}: has no paths`);

  return Array.from({ length: FRAME_COUNT }, (_, frame) => {
    const nudge = createNudger(seededRandom(hash(`${name}:${frame}`)));
    return paths.map(({ commands, accent, stroke }) => ({
      d: wobblePath(commands, scale, nudge),
      ...(accent && { accent }),
      ...(stroke && { stroke }),
    }));
  });
}

function buildAll(sourceDir = SOURCE_DIR) {
  const files = fs
    .readdirSync(sourceDir)
    .filter((file) => file.endsWith(".svg"))
    .sort();
  return Object.fromEntries(files.map((file) => [path.basename(file, ".svg"), buildFrames(path.basename(file, ".svg"), fs.readFileSync(path.join(sourceDir, file), "utf8"))]));
}

if (require.main === module) {
  const icons = buildAll();
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(icons, null, 2) + "\n");
  console.log(`Wrote ${FRAME_COUNT} frames each for: ${Object.keys(icons).join(", ")}`);
}

module.exports = { buildAll, buildFrames, parsePath, OUTPUT_FILE };
