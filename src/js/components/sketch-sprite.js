// <sketch-sprite icon="guitar" size="56" fps="6" accent="my-accent-class" label="Guitar"></sketch-sprite>
//
// Shows a 4-frame strip through a square window, one frame at a time.
// Only `icon` is needed. Set the `frames` property instead to use your own path data:
//   sprite.frames = [[{ d: "M0 0...", accent: true, stroke: 5 }], ...]
// Add a `label` when the icon carries meaning. Without one it is hidden from screen readers.
import icons from "../../data/sketch-icons.json";
import "../../styles/custom/sketch-sprite.css";

const SVG_NS = "http://www.w3.org/2000/svg";
const GRID = 100;
const DEFAULT_SIZE = 32;
const DEFAULT_FPS = 6;
const DEFAULT_ACCENT = "sketch-accent";

function svgElement(tag, attributes) {
  const element = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function drawPath({ d, accent, stroke }, accentClass) {
  if (stroke) return svgElement("path", { d, fill: "none", stroke: "currentColor", "stroke-width": stroke, "stroke-linecap": "round", "stroke-linejoin": "round" });
  return svgElement("path", { d, fill: "currentColor", ...(accent && { class: accentClass }) });
}

export class SketchSprite extends HTMLElement {
  static observedAttributes = ["icon", "size", "fps", "accent", "label"];

  get frames() {
    const name = this.getAttribute("icon");
    return this._frames || (Object.hasOwn(icons, name) ? icons[name] : []);
  }

  set frames(frames) {
    this._frames = frames;
    if (this.isConnected) this.render();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  positiveNumber(attribute, fallback) {
    const value = Number(this.getAttribute(attribute));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  }

  render() {
    const { frames } = this;
    const count = frames.length;
    const label = this.getAttribute("label");

    this.style.setProperty("--sketch-size", `${this.positiveNumber("size", DEFAULT_SIZE)}px`);
    this.style.setProperty("--sketch-frames", count || 1);
    this.style.setProperty("--sketch-duration", `${((count || 1) / this.positiveNumber("fps", DEFAULT_FPS)).toFixed(3)}s`);

    if (label) {
      this.setAttribute("role", "img");
      this.setAttribute("aria-label", label);
      this.removeAttribute("aria-hidden");
    } else {
      this.removeAttribute("role");
      this.removeAttribute("aria-label");
      this.setAttribute("aria-hidden", "true");
    }

    if (!count) {
      this.replaceChildren();
      return;
    }
    const strip = svgElement("svg", { viewBox: `0 0 ${GRID * count} ${GRID}`, focusable: "false" });
    frames.forEach((paths, index) => {
      const frame = svgElement("g", { transform: `translate(${index * GRID} 0)` });
      frame.append(...paths.map((path) => drawPath(path, this.getAttribute("accent") || DEFAULT_ACCENT)));
      strip.append(frame);
    });
    this.replaceChildren(strip);
  }
}

if (!customElements.get("sketch-sprite")) customElements.define("sketch-sprite", SketchSprite);
