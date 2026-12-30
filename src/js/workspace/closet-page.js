// The closet.exe page: everything he owns, and how to unlock the rest.
import { TEES, HATS, GUITARS } from "../colin/closet-art.js";
import { teeThumb, hatThumb, guitarThumb } from "../colin/colin-art.js";

const GROUPS = [
  { kind: "tee", title: "Shirts", list: TEES, thumb: teeThumb },
  { kind: "hat", title: "Hats", list: HATS, thumb: hatThumb },
  { kind: "guitar", title: "Guitars", list: GUITARS, thumb: guitarThumb },
];

export function renderCloset(root, closet) {
  const draw = () => {
    const { open, total } = closet.progress();
    root.innerHTML = `<p class="closet-count"><strong>${open} of ${total}</strong> unlocked</p>${GROUPS.map(
      ({ kind, title, list, thumb }) =>
        `<section><h2>${title}</h2><div class="rack">${Object.entries(list)
          .map(([id, item]) => {
            const open = closet.has(kind, id);
            return `<button type="button" class="hanger" data-kind="${kind}" data-id="${id}" aria-pressed="${closet.wearing[kind] === id}"${open ? "" : " disabled"}>${thumb(id)}<span><strong>${open ? item.name : "Locked"}</strong><span>${open ? (closet.wearing[kind] === id ? "On now" : "Put it on") : item.how}</span></span></button>`;
          })
          .join("")}</div></section>`,
    ).join("")}`;
  };
  draw();
  root.addEventListener("click", (e) => {
    const button = e.target.closest(".hanger");
    if (!button) return;
    const { kind, id } = button.dataset;
    closet.put(kind, kind === "hat" && closet.wearing.hat === id ? "" : id);
    root.querySelector(`[data-kind="${kind}"][data-id="${id}"]`)?.focus();
  });
  return closet.onChange(() => root.isConnected && draw());
}
