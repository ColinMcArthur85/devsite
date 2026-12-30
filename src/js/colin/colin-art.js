// Avaguitar, drawn once. Hair, face, glasses and goatee are separate parts, so
// changing his look means changing one constant here and every pose follows.
// Grid: 220 x 212. The clip paths and the shading filter live in COLIN_DEFS.
import { TEES, HATS, GUITARS, ITEMS } from "./closet-art.js";

const SKIN = "#e8ad89";
const SKIN_DARK = "#d79873";
const HAIR = "#bd9762";
const HAIR_LIGHT = "#e2c792";
const HAIR_SIDE = "#735539";
const GOATEE = "#8c6a45";
const FRAME = "#3a2224";
const INK = "#1f1c24";

const FACE_SHAPE = "M57 60C55 34 70 17 100 17C130 17 145 34 143 60C143 78 139 92 128 105C120 115 111 119 100 119C89 119 80 115 72 105C61 92 57 78 57 60Z";
const TEE_SHAPE = "M70 118Q100 107 130 118Q137 142 135 166Q100 173 65 166Q63 142 70 118Z";
const LEG_SHAPE = "M67 160L68 199H97L100 176L104 199H132L133 160Z";
const MIRROR = 'transform="translate(200 0) scale(-1 1)"';

export const PICK_PATH = "M0 -9C6 -9 10 -7 9 -3C8 3 3 9 0 9C-3 9 -8 3 -9 -3C-10 -7 -6 -9 0 -9Z";

export const COLIN_DEFS = `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>
<filter id="mc-shade" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="n"/><feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/><feComposite in="b" in2="n" operator="arithmetic" k1="0" k2="1" k3="1" k4="-1" result="m"/><feComponentTransfer in="m" result="s"><feFuncA type="linear" slope="7" intercept="0"/></feComponentTransfer><feFlood flood-color="#1a0f1c" flood-opacity="0.24" result="f"/><feComposite in="f" in2="s" operator="in"/></filter>
<clipPath id="mc-face"><path d="${FACE_SHAPE}"/></clipPath><clipPath id="cTee"><path d="${TEE_SHAPE}"/></clipPath><clipPath id="mc-legs"><path d="${LEG_SHAPE}"/></clipPath>
</defs></svg>`;

const line = (d, color, width, extra = "") => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/* ---------- Head ---------- */

const EARS = `<ellipse cx="55" cy="74" rx="6.5" ry="11" fill="${SKIN_DARK}"/><ellipse cx="145" cy="74" rx="6.5" ry="11" fill="${SKIN_DARK}"/>`;
const FACE = `<path d="${FACE_SHAPE}" fill="${SKIN}"/><g clip-path="url(#mc-face)"><path d="M136 10H156V125H108Q142 92 136 10Z" filter="url(#mc-shade)"/></g>${line("M86 35Q100 32 115 35M89 41Q100 39 112 41", SKIN_DARK, 2, 'opacity=".7"')}`;

const SIDE_SHAPE = "M57 66C52 48 54 32 65 21L82 20C69 29 64 42 63 58L61 66Z";
const HAIR_TOP = "M65 27L60 21L68 18L65 9L75 11L75 0L84 6L88 -9L94 0L103 -16L107 -2L116 -10L117 3L126 -1L125 9L135 8L131 16L140 20L135 27Q126 20 118 22L111 17L104 23L97 17L89 23L82 19Q73 20 65 27Z";
const HAIR_PART = `<path d="${SIDE_SHAPE}" fill="${HAIR_SIDE}"/><path d="${SIDE_SHAPE}" ${MIRROR} fill="${HAIR_SIDE}"/><path d="${HAIR_TOP}" fill="${HAIR}" stroke="${HAIR}" stroke-width="3" stroke-linejoin="round"/>${line("M72 17L73 9M81 15L82 4M91 16L93 3M99 15L103 -4M109 14L114 0M119 15L123 7M127 18L131 13", HAIR_LIGHT, 3)}`;
const BROWS = line("M68 48Q77 42 90 45M110 45Q123 42 132 48", "#94704a", 4.5);

const eye = (x) =>
  `<ellipse cx="${x}" cy="67" rx="6.5" ry="4.6" fill="#fff"/><circle cx="${x}" cy="67" r="4.2" fill="#5d8d72"/><circle cx="${x}" cy="67" r="2.2" fill="${INK}"/><circle cx="${x + 1.4}" cy="65.6" r="1.1" fill="#fff"/>${line(`M${x - 7.5} 66Q${x} 60 ${x + 7.5} 66`, "#8a5a45", 3)}`;
const EYES = `<g class="mc-eyes">${eye(80)}${eye(120)}</g><g class="mc-lids">${line("M73 67Q80 72 87 67M113 67Q120 72 127 67", INK, 3.5)}</g>`;

const LENS = `<path d="M61 57Q61 54 65 54L91 55Q95 55 95 59L93 75Q92 79 88 79L68 78Q64 78 63 74Z" fill="#fff" fill-opacity=".16" stroke="${FRAME}" stroke-width="4.5" stroke-linejoin="round"/>${line("M61 56L93 57", FRAME, 6)}`;
const GLASSES = `${LENS}<g ${MIRROR}>${LENS}</g>${line("M94 61Q100 57 106 61", FRAME, 5)}${line("M61 59L55 58M139 59L145 58", FRAME, 5)}`;

const NOSE = line("M95 82Q100 87 106 82", SKIN_DARK, 4);
const GOATEE_PART = `<path d="M82 91Q89 86 100 88Q111 86 118 91Q109 90 100 91Q91 90 82 91Z" fill="${GOATEE}" opacity=".55"/><path d="M95 101H105L102 107H98Z" fill="${GOATEE}" stroke="${GOATEE}" stroke-width="2" stroke-linejoin="round"/><path d="M80 101Q86 107 94 107Q100 105 106 107Q114 107 120 101Q122 112 113 119Q107 123 100 123Q93 123 87 119Q78 112 80 101Z" fill="${GOATEE}"/>${line("M88 111L90 116M95 111L96 118M103 111V118M110 110L108 116", "#b08c60", 2)}`;
const MOUTH = line("M87 94Q100 101 114 93", "#7c3f35", 3.5);

const head = (hat) =>
  `<g class="mc-head">${EARS}${FACE}${HAIR_PART}${BROWS}${EYES}${GLASSES}${NOSE}${GOATEE_PART}${MOUTH}<g data-part="hat" transform="translate(-2.9 11) scale(1.05)">${hatArt(hat)}</g></g>`;

/* ---------- Body ---------- */

const arm = (side, x, extra = "") =>
  `<g class="mc-arm-${side}" style="transform-origin:${x}px 126px"><path d="M${x} 126V164" stroke="${SKIN}" stroke-width="12" stroke-linecap="round"/><circle cx="${x}" cy="167" r="8" fill="${SKIN}"/><path d="M${x} 126V141" stroke="var(--tee)" stroke-width="19" stroke-linecap="round"/>${extra}</g>`;

const LEGS = `<path d="${LEG_SHAPE}" fill="#5f86ba"/><g clip-path="url(#mc-legs)"><path d="M100 150H150V205H112Z" filter="url(#mc-shade)"/></g><path d="M58 208Q56 195 71 194H94Q99 194 99 200V208Z" fill="#f4f1ea"/><path d="M102 208V200Q102 194 107 194H130Q145 195 143 208Z" fill="#f4f1ea"/><path d="M58 206H99M102 206H143" stroke="#cfc8bd" stroke-width="4"/>`;
const TEE_SHADE = `<g clip-path="url(#cTee)"><path d="M118 105H150V180H104Q124 150 118 105Z" filter="url(#mc-shade)"/></g>`;
const HELD_PICK = `<g class="mc-pick" transform="translate(132 171)"><path d="${PICK_PATH}" fill="#faff3c"/></g>`;

export const teeArt = (id) => TEES[id]?.art ?? "";
export const hatArt = (id) => HATS[id]?.art ?? "";
export const guitarArt = (id) => GUITARS[id]?.art ?? "";
export const itemArt = (id) => ITEMS[id]?.art ?? "";

/** The whole figure. Poses come from the --arm-l and --arm-r CSS variables and the data-* flags on .mc. */
export function colinSvg({ width = 152, tee = "tele", hat = "", guitar = "tele", item = "" } = {}) {
  return `<svg class="mc-svg" viewBox="0 0 220 212" width="${width}" height="${Math.round((width * 212) / 220)}" aria-hidden="true" focusable="false" style="--tee:${TEES[tee].color}">
<ellipse cx="100" cy="207" rx="46" ry="4" fill="#000" opacity=".28"/>${LEGS}
<g class="mc-upper">${arm("l", 72)}<rect x="88" y="104" width="25" height="20" rx="8" fill="${SKIN_DARK}"/>
<path d="${TEE_SHAPE}" fill="var(--tee)"/>${line("M86 113Q100 124 115 113", INK, 4, 'stroke-opacity=".22"')}<g data-part="tee">${teeArt(tee)}</g>${TEE_SHADE}
<g class="mc-guitar"><g data-part="guitar" transform="translate(94 152) rotate(62) scale(1.35)">${guitarArt(guitar)}</g>${arm("strum", 72)}</g>
${head(hat)}<g data-part="item">${itemArt(item)}</g>${arm("r", 132, HELD_PICK)}</g></svg>`;
}

/** Swaps clothes on a figure that is already on the page. */
export function dress(svg, { tee, hat, guitar }) {
  svg.style.setProperty("--tee", TEES[tee].color);
  svg.querySelector('[data-part="tee"]').innerHTML = teeArt(tee);
  svg.querySelector('[data-part="hat"]').innerHTML = hatArt(hat);
  svg.querySelector('[data-part="guitar"]').innerHTML = guitarArt(guitar);
}

export function teeThumb(id) {
  return `<svg viewBox="52 104 94 72" width="64" height="49" aria-hidden="true" focusable="false"><path d="M70 118Q84 111 88 111Q99 120 111 111Q116 111 130 118L143 134L131 143L135 170H65L68 143L56 134Z" fill="${TEES[id].color}"/>${teeArt(id)}</svg>`;
}
export const hatThumb = (id) => `<svg viewBox="${HATS[id].box}" width="64" height="49" aria-hidden="true" focusable="false">${hatArt(id)}</svg>`;
export const guitarThumb = (id) =>
  `<svg viewBox="-54 -28 108 56" width="78" height="40" aria-hidden="true" focusable="false"><g transform="translate(-18 0) rotate(90) scale(.95)">${guitarArt(id)}</g></svg>`;

export const AMP_SVG = `<svg viewBox="0 0 90 84" aria-hidden="true" focusable="false"><path d="M8 14Q8 6 16 6H74Q82 6 82 14V78H8Z" fill="#6b4a3a"/><path d="M32 6Q45 -4 58 6" stroke="#8d6a56" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="14" y="12" width="62" height="13" rx="4" fill="#f3e6cf"/><circle cx="22" cy="18.5" r="3" fill="${INK}"/><circle cx="33" cy="18.5" r="3" fill="${INK}"/><circle cx="44" cy="18.5" r="3" fill="${INK}"/><circle cx="68" cy="18.5" r="3.5" fill="#ff6ec7"/><rect x="14" y="30" width="62" height="42" rx="5" fill="#b9906b"/><path d="M45 26H84V84H30Q60 60 45 26Z" filter="url(#mc-shade)"/><path d="M14 78V83M76 78V83" stroke="${INK}" stroke-width="7"/></svg>`;
export const CABLE_SVG = `<svg viewBox="0 0 680 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M62 14C110 22 130 8 190 13S290 21 340 14S470 8 530 14S640 6 668 14Q684 22 678 38" stroke="#ff6ec7" stroke-width="4" fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
