const fs = require("fs");
const { buildAll, buildFrames, parsePath, OUTPUT_FILE } = require("../scripts/build_sketch_frames");

const svg = (paths, viewBox = "0 0 100 100") => `<svg viewBox="${viewBox}">${paths}</svg>`;
const points = (d) =>
  parsePath(d)
    .filter(({ cmd }) => cmd !== "Z")
    .map(({ args }) => args.slice(-2));

describe("parsePath", () => {
  it("turns relative commands, H and V into absolute points", () => {
    expect(parsePath("m10 10 5 0h5v5l-1-1z")).toEqual([
      { cmd: "M", args: [10, 10] },
      { cmd: "L", args: [15, 10] },
      { cmd: "L", args: [20, 10] },
      { cmd: "L", args: [20, 15] },
      { cmd: "L", args: [19, 14] },
      { cmd: "Z", args: [] },
    ]);
  });

  it("starts from the subpath start after a close", () => {
    expect(parsePath("M10 10L20 20zl5 5").pop()).toEqual({ cmd: "L", args: [15, 15] });
  });

  it("reads packed arc flags and decimals", () => {
    expect(parsePath("M0 0a5 5 0 01.5.5")[1]).toEqual({ cmd: "A", args: [5, 5, 0, 0, 1, 0.5, 0.5] });
  });

  it("rejects bad data", () => {
    expect(() => parsePath("M10")).toThrow("Bad path data");
    expect(() => parsePath("M0 0X1")).toThrow("Unknown path command");
  });
});

describe("buildFrames", () => {
  const source = svg('<path d="M10 10L90 10L50 90" />');

  it("makes 4 different frames, the same way every time", () => {
    const frames = buildFrames("test", source);
    expect(new Set(frames.map(([path]) => path.d)).size).toBe(4);
    expect(buildFrames("test", source)).toEqual(frames);
  });

  it("nudges every point 1 to 3 units", () => {
    const original = points("M10 10L90 10L50 90");
    buildFrames("test", source).forEach(([{ d }]) => {
      points(d).forEach(([x, y], n) => {
        const distance = Math.hypot(x - original[n][0], y - original[n][1]);
        expect(distance).toBeGreaterThan(0.98);
        expect(distance).toBeLessThan(3.02);
      });
    });
  });

  it("moves shared points together so fills stay under outlines", () => {
    const [[fill, outline]] = buildFrames("test", svg('<path d="M10 10L90 90" data-accent="" /><path d="M10 10L90 90" fill="none" stroke-width="5" />'));
    expect(fill).toEqual({ d: outline.d, accent: true });
    expect(outline.stroke).toBe(5);
  });

  it("scales other viewBox sizes to the 100 grid", () => {
    const [[path]] = buildFrames("test", svg('<path d="M12 12" fill="none" stroke-width="1.2" />', "0 0 24 24"));
    expect(Math.hypot(points(path.d)[0][0] - 50, points(path.d)[0][1] - 50)).toBeLessThan(3.02);
    expect(path.stroke).toBe(5);
  });

  it("explains what it cannot read", () => {
    expect(() => buildFrames("test", svg('<circle r="5" />'))).toThrow("not supported");
    expect(() => buildFrames("test", svg('<path d="M0 0" />', "0 0 10 20"))).toThrow("square viewBox");
  });
});

it("sketch-icons.json matches the source SVGs (run npm run icons)", () => {
  expect(JSON.parse(fs.readFileSync(OUTPUT_FILE, "utf8"))).toEqual(buildAll());
});
