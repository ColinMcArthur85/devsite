// Guitar picks: throw them, bounce them off things, let a few settle on the prompt bar.
import { PICK_PATH } from "./colin-art.js";

const COLORS = ["#ff6ec7", "#faff3c", "#f3e6cf", "#7c8df0", "#d8433f"];
const GRAVITY = 1500;
const MAX_PICKS = 70;
const FULL_POWER_PICKS = 12;
const REST_SECONDS = 3;
const FADE_SECONDS = 0.6;
const MAX_LIFE_SECONDS = 9;
const MAX_STEP_SECONDS = 0.017;
const WALL = 8;
const OFF_TOP = -20;
const OFF_BOTTOM = 30;

/** How many picks leave the hand at a given power, 0 to 1. */
export const pickCount = (power) => (power >= 1 ? FULL_POWER_PICKS : 1 + Math.floor(power * 4));

export function makePicks({ power, x, y, stageWidth, random = Math.random, colorOffset = 0 }) {
  const count = pickCount(power);
  const reach = Math.min(1, stageWidth / 1000) * 0.55 + 0.45;
  return Array.from({ length: count }, (_, i) => {
    const spread = count > 1 ? random() * 1.1 - 0.55 : 0;
    const lift = count > 1 ? random() - 0.5 : 0;
    return {
      x,
      y,
      vx: -(180 + 950 * power) * reach * (1 + spread * 0.9),
      vy: -(380 + 520 * power) * (1 + lift * 0.7),
      angle: random() * 6,
      spin: (random() - 0.5) * 22,
      scale: 0.95 + power * 0.6,
      color: COLORS[(i + colorOffset) % COLORS.length],
      life: 0,
      rest: 0,
      lastHit: null,
      escaped: false,
    };
  });
}

/** Moves one pick by dt seconds. Returns the box it hit, if any. */
export function stepPick(pick, dt, { width, boxes, bar }) {
  pick.life += dt;
  if (pick.rest) {
    pick.rest += dt;
    return null;
  }
  const before = pick.y;
  pick.vy += GRAVITY * dt;
  pick.x += pick.vx * dt;
  pick.y += pick.vy * dt;
  pick.angle += pick.spin * dt;
  if (pick.x < WALL || pick.x > width - WALL) {
    pick.x = pick.x < WALL ? WALL : width - WALL;
    pick.vx *= -0.55;
  }
  let hit = null;
  for (const box of boxes) {
    if (box.el === pick.lastHit || pick.x <= box.left || pick.x >= box.right || pick.y <= box.top || pick.y >= box.bottom) continue;
    pick.lastHit = box.el;
    pick.vx *= -0.35;
    pick.vy = -Math.abs(pick.vy) * 0.3 - 120;
    pick.spin *= -1;
    hit = box;
  }
  const ledge = bar.top - 5;
  if (pick.vy > 0 && before <= ledge + 2 && pick.y >= ledge && pick.x > bar.left && pick.x < bar.right) {
    pick.y = ledge;
    if (pick.vy < 170) {
      pick.rest = 0.01;
      pick.angle = Math.round(pick.angle / Math.PI) * Math.PI + 1.45;
    } else {
      pick.vy *= -0.42;
      pick.vx *= 0.6;
      pick.spin *= 0.6;
    }
  }
  return hit;
}

export const isAlive = (pick, height) => pick.y < height + OFF_BOTTOM && pick.rest < REST_SECONDS && pick.life < MAX_LIFE_SECONDS;

export class PickThrower {
  constructor({ stage, canvas, bar, onHit = () => {}, onEscape = () => {} }) {
    Object.assign(this, { stage, canvas, bar, onHit, onEscape });
    this.picks = [];
    this.running = false;
    this.thrown = 0;
    this.shape = typeof Path2D === "undefined" ? null : new Path2D(PICK_PATH);
  }

  throwFrom(element, power) {
    const stage = this.canvas.getBoundingClientRect();
    const hand = element.getBoundingClientRect();
    this.picks.push(...makePicks({ power, x: hand.left - stage.left + hand.width * 0.5, y: hand.top - stage.top + hand.height * 0.12, stageWidth: stage.width, colorOffset: this.thrown++ }));
    this.picks = this.picks.slice(-MAX_PICKS);
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame((now) => this.frame(now));
  }

  frame(now) {
    const { canvas } = this;
    const area = canvas.getBoundingClientRect();
    const { width, height } = area;
    const density = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * density) || canvas.height !== Math.round(height * density)) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
    }
    const toBox = (el) => {
      const r = el.getBoundingClientRect();
      return { el, left: r.left - area.left, right: r.right - area.left, top: r.top - area.top, bottom: r.bottom - area.top };
    };
    const world = { width, bar: toBox(this.bar), boxes: [...this.stage.querySelectorAll("[data-hit]")].map(toBox) };

    const elapsed = Math.min(0.12, Math.max(0, now - this.last) / 1000);
    this.last = now;
    const steps = Math.max(1, Math.ceil(elapsed / MAX_STEP_SECONDS));
    for (let i = 0; i < steps; i++) {
      for (const pick of this.picks) {
        const hit = stepPick(pick, elapsed / steps, world);
        if (hit) {
          this.wobble(hit.el, now);
          this.onHit(hit.el);
        }
        if (!pick.escaped && (pick.y < OFF_TOP || pick.y > height)) {
          pick.escaped = true;
          this.onEscape();
        }
      }
    }
    this.picks = this.picks.filter((pick) => isAlive(pick, height));
    this.draw(width, height, density);

    if (this.picks.length) requestAnimationFrame((next) => this.frame(next));
    else this.running = false;
  }

  wobble(el, now) {
    if (el.wobbleUntil > now) return;
    el.wobbleUntil = now + 160;
    el.animate?.([{ transform: "none" }, { transform: "translate(-6px,-2px) rotate(-.8deg)" }, { transform: "translate(3px,0)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
  }

  draw(width, height, density) {
    const ctx = this.canvas.getContext("2d");
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);
    for (const pick of this.picks) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, Math.max(0, (REST_SECONDS - pick.rest) / FADE_SECONDS));
      ctx.translate(pick.x, pick.y);
      ctx.rotate(pick.angle);
      ctx.scale(pick.scale, pick.scale);
      ctx.fillStyle = pick.color;
      ctx.fill(this.shape);
      ctx.fillStyle = "rgba(31,28,36,.28)";
      ctx.fillRect(-4, -3, 8, 2);
      ctx.restore();
    }
  }
}
