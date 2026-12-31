// Avaguitar's behaviour: poses, walking, naps, and press-and-hold to throw picks.
import { colinSvg, dress, itemArt } from "./colin-art.js";

const BEAT_MS = 200;
const NAP_AFTER = 150; // beats, 30 seconds
const BLINK_EVERY = 19;
const RIFF_BEATS = 40;
const WAVE_BEATS = 9;
const FIDGET_EVERY = 25; // beats, 5 seconds
const FIDGETS = ["look", "wave", "look", "riff"];
const POST_AFTER = 18;
const RAPID_FIRE_MS = 110;
const RAPID_FIRE_POWER = 0.45;
const FULL_CHARGE_MS = 1400;
const TAP_POWER = 0.13;
const KEYBOARD_POWER = 0.7;
const ANNOUNCE_MS = 2400;
const POKES = ["Hi! Ask me something.", "Psst. Type DIR.", "I check his work. He checks mine.", "Try CD GAMES.", "Hold me down longer."];

const ARM_RIGHT = { down: -8, hold: -82, wave1: -128, wave2: -104, type: 28, up: -165 };
const ARM_LEFT = { up: 165, type: -28 };

/** Touch screens have no mouse for his eyes to follow, so he keeps himself busy there. */
const isTouch = () => window.matchMedia("(hover: none)").matches;
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class Mascot {
  constructor({ root, closet, thrower, onFullThrow = () => {}, width = 152 }) {
    Object.assign(this, { root, closet, thrower, onFullThrow });
    this.button = root.querySelector(".mc");
    this.bubble = root.querySelector(".mc-say");
    this.button.innerHTML = `<span class="mc-body">${colinSvg({ width, ...closet.wearing })}</span>`;
    this.svg = this.button.querySelector("svg");
    this.item = this.svg.querySelector('[data-part="item"]');
    this.idle = 0;
    this.pokes = 0;
    this.pose = { item: "", arms: "down", x: 62, say: "" };
    closet.onChange(() => this.redress());

    this.button.addEventListener("pointerdown", (e) => this.grab(e));
    this.button.addEventListener("pointerup", () => this.release());
    this.button.addEventListener("pointercancel", () => this.letGo());
    this.button.addEventListener("contextmenu", (e) => e.preventDefault());
    this.button.addEventListener("click", (e) => {
      // Pointer clicks are handled above. detail 0 means keyboard or screen reader.
      if (e.detail === 0) this.throwPicks(KEYBOARD_POWER, "Good arm, right?");
    });
    this.timer = setInterval(() => !document.hidden && this.beat(), BEAT_MS);
  }

  redress() {
    dress(this.svg, this.closet.wearing);
    if (this.postSpot) dress(this.postSpot.querySelector("svg"), this.closet.wearing);
  }

  /** Change pose. arms: down, hold, up, type or wave. */
  act(item, x, say, arms) {
    this.idle = 1;
    this.riff = 0;
    this.waves = arms === "wave" && !prefersStill() ? WAVE_BEATS : 0;
    this.steps = x !== this.pose.x && !prefersStill() ? 5 : 0;
    this.unpost();
    this.pose = { item, x, say, arms: arms === "wave" ? "wave1" : arms || (item && item !== "huh" ? "hold" : "down") };
    this.button.dataset.play = "";
    this.render();
  }

  say(text) {
    this.pose.say = text;
    this.render();
  }

  play() {
    this.button.dataset.play = "on";
    this.riff = RIFF_BEATS;
  }

  announce(items) {
    if (!items.length) return;
    clearTimeout(this.announcing);
    const kinds = { tee: "New shirt", hat: "New hat", guitar: "New guitar" };
    this.announcing = setTimeout(() => {
      if (this.postSpot) return;
      const [first] = items;
      this.idle = 1;
      this.say(items.length > 1 ? `${items.length} new things. Type WEAR.` : `${kinds[first.kind]}: ${first.name}`);
    }, ANNOUNCE_MS);
  }

  /** Cheat codes. Each one switches its power on or off and returns whether it is now on. */
  cheat(code) {
    if (code === "idkfa") return (this.endlessPicks = !this.endlessPicks);
    this.invincible = !this.invincible;
    this.button.toggleAttribute("data-invincible", this.invincible);
    return this.invincible;
  }

  typing(draft, speaksDos) {
    this.wake();
    this.riff = 0;
    this.button.dataset.play = "";
    this.unpost();
    this.draft = draft;
    this.draftSay = speaksDos ? "Oh, you speak DOS?" : "";
    this.render();
  }

  render() {
    const { pose, draft } = this;
    const arms = draft ? "type" : pose.arms;
    this.root.style.setProperty("--mc-x", `${pose.x}%`);
    this.root.dataset.side = pose.x < 45 ? "right" : "left";
    this.button.style.setProperty("--arm-r", `${ARM_RIGHT[arms]}deg`);
    this.button.style.setProperty("--arm-l", `${ARM_LEFT[arms] ?? 8}deg`);
    const item = draft ? "" : pose.item;
    if (item !== this.shownItem) {
      this.item.innerHTML = itemArt(item);
      this.shownItem = item;
    }
    const say = draft ? this.draftSay : pose.say;
    if (this.bubble.textContent !== say) this.bubble.textContent = say;
    this.bubble.hidden = !say;
  }

  /** Something small to do while nobody is touching him. */
  fidget(kind) {
    const { item, arms } = this.pose;
    if (this.draft || this.postSpot || this.riff || item || arms !== "down") return;
    if (kind === "wave") this.waves = WAVE_BEATS;
    else if (kind === "riff") this.play();
    else {
      this.glance = this.glance === 3 ? -3 : 3;
      this.button.style.setProperty("--eyes", `${this.glance}px`);
    }
  }

  /** Wake up and wave when he comes back into view. */
  greet() {
    this.wake();
    this.riff = 0;
    this.button.dataset.play = "";
    if (!prefersStill()) this.fidget("wave");
  }

  beat() {
    if (prefersStill()) return;
    this.idle++;
    const napping = this.idle > NAP_AFTER;
    if (!napping && this.idle % FIDGET_EVERY === 0 && isTouch()) this.fidget(FIDGETS[(this.idle / FIDGET_EVERY - 1) % FIDGETS.length]);
    this.button.toggleAttribute("data-shut", napping || this.idle % BLINK_EVERY === 0);
    if (this.idle === NAP_AFTER + 1 && !this.draft) {
      this.pose = { ...this.pose, item: "", arms: "down", say: "zzz" };
      this.render();
    }
    if (this.steps > 0) this.steps--;
    this.button.toggleAttribute("data-walk", this.steps > 0);
    if (this.waves > 0) {
      this.waves--;
      this.pose.arms = this.waves ? `wave${1 + (this.waves % 2)}` : "down";
      this.render();
    }
    if (this.riff > 0 && --this.riff === 0) this.button.dataset.play = "";
    if (this.postIn > 0 && --this.postIn === 0 && !this.draft) this.post();
  }

  wake() {
    const napping = this.idle > NAP_AFTER;
    this.idle = 1;
    if (napping) {
      this.button.removeAttribute("data-shut");
      if (this.pose.say === "zzz") this.say("");
    }
  }

  look(right) {
    this.wake();
    this.button.style.setProperty("--eyes", right ? "3px" : "-3px");
  }

  poke() {
    this.act("", this.pose.x, POKES[this.pokes++ % POKES.length], "wave");
  }

  /* ---------- Standing on the "I review" step ---------- */

  /** Queue a walk to a step that is Colin's own check. */
  headFor(step) {
    this.nextStep = step;
    this.postIn = step ? POST_AFTER : 0;
  }

  post() {
    const step = this.nextStep;
    if (!step?.isConnected || !step.offsetParent) return;
    this.unpost();
    const spot = document.createElement("div");
    spot.className = "mc-post";
    spot.innerHTML = `${colinSvg({ width: 84, ...this.closet.wearing })}<span class="mc-post-say">Nothing goes out until I check it.</span>`;
    const svg = spot.querySelector("svg");
    svg.style.setProperty("--arm-r", "-125deg");
    svg.style.setProperty("--arm-l", "8deg");
    step.prepend(spot);
    this.postSpot = spot;
    this.root.hidden = true;
    spot.parentElement.scrollIntoView({ block: "nearest" });
  }

  unpost() {
    this.postIn = 0;
    this.postSpot?.remove();
    this.postSpot = null;
    this.root.hidden = false;
  }

  /* ---------- Press and hold ---------- */

  power() {
    return Math.min(1, (performance.now() - this.heldSince) / FULL_CHARGE_MS);
  }

  grab(e) {
    if (e.button) return;
    try {
      this.button.setPointerCapture(e.pointerId);
    } catch {
      /* The pointer already lifted. */
    }
    this.act("", this.pose.x, this.pose.say, "down");
    this.heldSince = performance.now();
    if (prefersStill()) return;
    this.button.dataset.throw = "wind";
    if (this.endlessPicks) return this.rapidFire();
    const charge = () => {
      const power = this.power();
      this.button.style.setProperty("--charge", power);
      this.idle = 1;
      if (power === 1 && !this.button.hasAttribute("data-full")) {
        this.button.setAttribute("data-full", "");
        this.say("Let go!");
      }
      this.charging = requestAnimationFrame(charge);
    };
    charge();
  }

  rapidFire() {
    this.button.style.setProperty("--charge", 0.5);
    this.say("Never runs out!");
    const fire = () => {
      this.idle = 1;
      this.thrower.throwFrom(this.button, RAPID_FIRE_POWER + Math.random() * 0.5);
    };
    fire();
    this.firing = setInterval(fire, RAPID_FIRE_MS);
  }

  letGo() {
    clearInterval(this.firing);
    cancelAnimationFrame(this.charging);
    this.button.removeAttribute("data-full");
    delete this.button.dataset.throw;
    this.heldSince = 0;
  }

  release() {
    if (!this.heldSince) return;
    const power = this.power();
    this.letGo();
    if (this.endlessPicks && !prefersStill()) return this.throwPicks(1, "Still full.");
    if (power < TAP_POWER || prefersStill()) return this.poke();
    this.throwPicks(power, power === 1 ? "Power chord!" : power > 0.55 ? "Good arm, right?" : "Hold longer for more.");
  }

  throwPicks(power, say) {
    this.act("", this.pose.x, say, "down");
    if (prefersStill()) return;
    this.button.dataset.throw = "release";
    clearTimeout(this.settling);
    this.settling = setTimeout(() => delete this.button.dataset.throw, 260);
    this.thrower.throwFrom(this.button, power);
    if (power === 1) this.onFullThrow();
  }
}
