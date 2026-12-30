import "./sketch-sprite.js";

function mount(html) {
  document.body.innerHTML = html;
  return document.querySelector("sketch-sprite");
}

describe("sketch-sprite", () => {
  it("draws 4 frames side by side at 6 fps by default", () => {
    const sprite = mount('<sketch-sprite icon="guitar"></sketch-sprite>');
    expect(sprite.querySelector("svg").getAttribute("viewBox")).toBe("0 0 400 100");
    expect([...sprite.querySelectorAll("g")].map((g) => g.getAttribute("transform"))).toEqual([0, 100, 200, 300].map((x) => `translate(${x} 0)`));
    expect(sprite.style.getPropertyValue("--sketch-size")).toBe("32px");
    expect(sprite.style.getPropertyValue("--sketch-duration")).toBe("0.667s");
  });

  it("uses size, fps and accent, and updates when they change", () => {
    const sprite = mount('<sketch-sprite icon="guitar" size="56" fps="8" accent="pink"></sketch-sprite>');
    expect(sprite.style.getPropertyValue("--sketch-duration")).toBe("0.500s");
    expect(sprite.querySelectorAll("path.pink")).toHaveLength(4);
    sprite.setAttribute("size", "96");
    expect(sprite.style.getPropertyValue("--sketch-size")).toBe("96px");
  });

  it("falls back on bad size and fps values", () => {
    const sprite = mount('<sketch-sprite icon="guitar" size="big" fps="0"></sketch-sprite>');
    expect(sprite.style.getPropertyValue("--sketch-size")).toBe("32px");
    expect(sprite.style.getPropertyValue("--sketch-duration")).toBe("0.667s");
  });

  it("takes custom frames", () => {
    const sprite = mount("<sketch-sprite></sketch-sprite>");
    sprite.frames = [[{ d: "M0 0L1 1" }], [{ d: "M0 0L2 2", stroke: 5 }]];
    const [fill, line] = sprite.querySelectorAll("path");
    expect(fill.getAttribute("fill")).toBe("currentColor");
    expect(line.getAttribute("stroke")).toBe("currentColor");
    expect(sprite.style.getPropertyValue("--sketch-frames")).toBe("2");
  });

  it("is hidden from screen readers unless it has a label", () => {
    const sprite = mount('<sketch-sprite icon="guitar"></sketch-sprite>');
    expect(sprite.getAttribute("aria-hidden")).toBe("true");
    sprite.setAttribute("label", "Guitar");
    expect(sprite.getAttribute("role")).toBe("img");
    expect(sprite.getAttribute("aria-label")).toBe("Guitar");
    expect(sprite.hasAttribute("aria-hidden")).toBe(false);
  });

  it("draws nothing for an unknown icon", () => {
    expect(mount('<sketch-sprite icon="toString"></sketch-sprite>').children).toHaveLength(0);
  });
});
