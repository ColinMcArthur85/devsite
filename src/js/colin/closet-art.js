// Everything in the closet: shirts, hats, guitars and the things he holds up.
// Each drawing is plain SVG on the same 220 x 212 grid as colin-art.js.

export const TEES = {
  tele: {
    name: "Red Tele",
    how: "On from the start",
    color: "#4a4b58",
    art: '<g transform="translate(94 151) rotate(38) scale(.68)"><path d="M0 -8V-54" stroke="#e2b877" stroke-width="5"/><path d="M-5 -52L-6 -66Q0 -71 6 -66L5 -52Z" fill="#e2b877"/><path d="M-17 -7Q-15 -17 -5 -12Q3 -9 5 -17Q15 -17 13 -6Q11 1 17 9Q22 27 0 28Q-22 27 -17 9Q-13 1 -17 -7Z" fill="#d8433f"/><path d="M-9 -7Q-2 -4 5 -8Q8 1 9 9Q0 12 -10 7Z" fill="#f3e6cf"/><path d="M-6 17H5" stroke="#1f1c24" stroke-width="4" stroke-linecap="round"/></g>',
  },
  code: { name: "Code", how: "Type DIR", color: "#27406e", art: '<text x="99" y="151" text-anchor="middle"  font-weight="700" font-size="22" fill="#faff3c">&lt;/&gt;</text>' },
  lgtm: { name: "LGTM", how: "Read shipit.bat", color: "#f3e6cf", art: '<text x="99" y="149" text-anchor="middle"  font-weight="700" font-size="17" fill="#d8433f">LGTM</text>' },
  four: { name: "404", how: "Ask something he can't answer", color: "#2f6b57", art: '<text x="99" y="151" text-anchor="middle"  font-weight="700" font-size="23" fill="#f3e6cf">404</text>' },
  duck: {
    name: "Rubber duck",
    how: "Open all four work files",
    color: "#3b6fa5",
    art: '<g transform="translate(97 147)"><path d="M-20 0Q-16 4 -8 1Q-9 -8 -3 -14Q8 -22 15 -12Q18 -4 12 2Q19 10 10 16Q-6 20 -16 13Q-21 8 -20 0Z" fill="#ffd93b"/><path d="M15 -11L25 -8L16 -4Z" fill="#ff8a3d"/><circle cx="8" cy="-11" r="2.300" fill="#1f1c24"/><path d="M-9 7Q-2 12 5 6" stroke="#dba51f" stroke-width="3" fill="none" stroke-linecap="round"/></g>',
  },
  bolt: { name: "Lightning tour tee", how: "One full-power throw", color: "#6b2636", art: '<path d="M105 122L86 147H98L92 168L113 141H101Z" fill="#faff3c"/>' },
  sub: {
    name: "Yellow sub",
    how: "Find the games folder",
    color: "#2b7a8c",
    art: '<g transform="translate(99 146)"><path d="M-6 -9V-19H1" stroke="#ff8a3d" stroke-width="3" fill="none"/><rect x="-10" y="-13" width="17" height="9" rx="3" fill="#ff8a3d"/><rect x="-24" y="-7" width="46" height="19" rx="9.500" fill="#ffd93b"/><path d="M20 -5L29 -9V14L20 9Z" fill="#ff8a3d"/><circle cx="-13" cy="2" r="3.500" fill="#3c6ea8"/><circle cx="-1" cy="2" r="3.500" fill="#3c6ea8"/><circle cx="11" cy="2" r="3.500" fill="#3c6ea8"/></g>',
  },
  beatles: {
    name: "Strawberry (Beatles)",
    how: "Ask what he listens to",
    color: "#33503f",
    art: '<g transform="translate(99 146)"><path d="M0 19C-12 14 -18 2 -16 -6Q-13 -13 0 -11Q13 -13 16 -6C18 2 12 14 0 19Z" fill="#e8413c"/><path d="M-15 -9L-7 -10L-9 -18L0 -12L9 -18L7 -10L15 -9L6 -4L0 -8L-6 -4Z" fill="#5fc46a" stroke="#5fc46a" stroke-width="1.500" stroke-linejoin="round"/><path d="M0 -13V-20" stroke="#5fc46a" stroke-width="3" stroke-linecap="round"/><path d="M-9 1V3M0 0V2M9 1V3M-5 8V10M5 8V10" stroke="#ffe9a8" stroke-width="2.600" stroke-linecap="round"/></g>',
  },
  foofighters: {
    name: "Saucer (Foo Fighters)",
    how: "Throw a pick off the screen",
    color: "#2b2f55",
    art: '<g transform="translate(99 142)"><path d="M-9 5L-19 26H19L9 5Z" fill="#faff3c" fill-opacity=".45"/><path d="M-12 -3Q-11 -17 0 -17Q11 -17 12 -3Z" fill="#9fe3f2"/><ellipse cy="1" rx="25" ry="8" fill="#e9e6f2"/><circle cx="-14" cy="1" r="2.600" fill="#ff6ec7"/><circle cy="3" r="2.600" fill="#ff6ec7"/><circle cx="14" cy="1" r="2.600" fill="#ff6ec7"/></g>',
  },
  ledzeppelin: {
    name: "Stairway (Led Zeppelin)",
    how: "Go up a folder with CD ..",
    color: "#5a3a4a",
    art: '<path d="M75 167V159H84V151H93V143H102V135H111V167Z" fill="#f0c25a"/><path d="M75 159H84V151H93V143H102V135H111" fill="none" stroke="#f3e6cf" stroke-width="3" stroke-linejoin="round"/><path d="M117 117L119.500 124L127 124.500L121 129L123 136L117 132L111 136L113 129L107 124.500L114.500 124Z" fill="#f3e6cf"/>',
  },
  rush: {
    name: "YYZ in Morse (Rush)",
    how: "Ask where Colin lives",
    color: "#a3282d",
    art: '<rect x="71.0" y="130.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="88.0" y="130.5" width="5" height="5" rx="2.500" fill="#f3e6cf"/><rect x="97.0" y="130.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="114.0" y="130.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="71.0" y="142.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="88.0" y="142.5" width="5" height="5" rx="2.500" fill="#f3e6cf"/><rect x="97.0" y="142.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="114.0" y="142.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="75.0" y="154.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="92.0" y="154.5" width="13" height="5" rx="2.500" fill="#f3e6cf"/><rect x="109.0" y="154.5" width="5" height="5" rx="2.500" fill="#f3e6cf"/><rect x="118.0" y="154.5" width="5" height="5" rx="2.500" fill="#f3e6cf"/>',
  },
  vanhalen: {
    name: "No brown ones (Van Halen)",
    how: "Read contact.txt",
    color: "#f3e6cf",
    art: '<circle cx="80" cy="130" r="5.200" fill="#ff4f5e"/><circle cx="93" cy="127" r="5.200" fill="#ffd93b"/><circle cx="106" cy="130" r="5.200" fill="#3dc98b"/><circle cx="118" cy="127" r="5.200" fill="#2fa8e0"/><circle cx="78" cy="143" r="5.200" fill="#ff8a3d"/><circle cx="119" cy="141" r="5.200" fill="#ff4f5e"/><circle cx="82" cy="157" r="5.200" fill="#ffd93b"/><circle cx="95" cy="161" r="5.200" fill="#3dc98b"/><circle cx="108" cy="160" r="5.200" fill="#2fa8e0"/><circle cx="120" cy="155" r="5.200" fill="#ff8a3d"/><circle cx="99" cy="144" r="8" fill="#8a5a3a"/><path d="M90 135L108 153M108 135L90 153" stroke="#ff4f5e" stroke-width="4" stroke-linecap="round"/>',
  },
  dye: {
    name: "Tie-dye",
    how: "Ask five questions",
    color: "#7c5cff",
    art: '<g clip-path="url(#cTee)"><circle cx="99" cy="143" r="48" fill="#7c5cff"/><circle cx="99" cy="143" r="39" fill="#2fa8e0"/><circle cx="99" cy="143" r="31" fill="#3dc98b"/><circle cx="99" cy="143" r="23" fill="#ffd93b"/><circle cx="99" cy="143" r="15" fill="#ff8a3d"/><circle cx="99" cy="143" r="8" fill="#ff4f8b"/></g>',
  },
  armor: {
    name: "Riff Marine armor",
    how: "It's 1993. Try a cheat code",
    secret: true,
    color: "#4b4590",
    art: '<g clip-path="url(#cTee)"><path d="M62 108H138V136L122 146H78L62 136Z" fill="#6a63c4"/><path d="M100 112V146" stroke="#36316e" stroke-width="3"/><path d="M72 151H128M74 160H126" stroke="#36316e" stroke-width="4"/><path d="M62 136L78 146H122L138 136" stroke="#ff6ec7" stroke-width="4" fill="none" stroke-linejoin="round"/></g><circle cx="100" cy="130" r="11" fill="#1f1c24"/><path d="M100 122C105 122 109 124 108 127C107 132 103 138 100 138C97 138 93 132 92 127C91 124 95 122 100 122Z" fill="#faff3c"/>',
  },
};

export const HATS = {
  beanie: {
    name: "Beanie",
    how: "Visit after dark",
    art: '<g transform="translate(0 9)"><path d="M53 12C48 -26 72 -42 98 -42C124 -42 148 -26 143 12Z" fill="#d8433f"/><path d="M74 -26V4M90 -32V4M106 -32V4M122 -26V4" stroke="#b53430" stroke-width="4" stroke-linecap="round"/><rect x="49" y="1" width="98" height="16" rx="8" fill="#f3e6cf"/></g>',
    box: "44 -40 108 62",
  },
  cap: {
    name: "Backwards cap",
    how: "Come back a second time",
    art: '<path d="M54 11C50 -20 72 -32 98 -32C124 -32 146 -20 142 11Q98 0 54 11Z" fill="#33548a"/><path d="M81 5Q82 -13 98 -13Q114 -13 115 5Z" fill="#b8925f"/><path d="M54 11Q98 -1 142 11" stroke="#263f69" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="98" cy="-32" r="3.500" fill="#263f69"/>',
    box: "44 -40 108 62",
  },
  cans: {
    name: "Headphones",
    how: "Type PLAY",
    art: '<path d="M53 48C38 -36 158 -36 143 48" stroke="#f3e6cf" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="42" y="36" width="17" height="34" rx="8" fill="#ff6ec7"/><rect x="137" y="36" width="17" height="34" rx="8" fill="#ff6ec7"/>',
    box: "34 -22 128 96",
  },
  party: {
    name: "Party hat",
    how: "Send Colin a message",
    art: '<path d="M75 -6L98 -58L121 -6Q98 4 75 -6Z" fill="#7c8df0"/><path d="M82 -21Q98 -13 114 -21M89 -37Q98 -32 107 -37" stroke="#faff3c" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="98" cy="-58" r="7" fill="#ff6ec7"/>',
    box: "50 -68 96 72",
  },
  goat: {
    name: "Goat horns",
    how: "Hit every card with a pick",
    art: '<path d="M70 4C56 -10 58 -36 80 -46C74 -30 78 -14 88 -3Z" fill="#cbbd9f"/><path d="M126 4C140 -10 138 -36 116 -46C122 -30 118 -14 108 -3Z" fill="#cbbd9f"/><path d="M64 -12L77 -14M65 -25L76 -26M132 -12L119 -14M131 -25L120 -26" stroke="#9d8f70" stroke-width="3" stroke-linecap="round"/>',
    box: "50 -50 96 60",
  },
  helmet: {
    name: "Riff Marine helmet",
    how: "It's 1993. Try a cheat code",
    art: '<path d="M72 -34L76 -52L85 -40L92 -60L100 -42L110 -58L114 -39L125 -48L125 -30Z" fill="#ff6ec7" stroke="#ff6ec7" stroke-width="3" stroke-linejoin="round"/><path d="M44 62C36 -22 58 -42 98 -42C138 -42 160 -22 152 62L138 70Q144 24 130 11Q98 4 66 11Q52 24 58 70Z" fill="#6a63c4"/><path d="M58 -12Q98 -30 138 -12L134 5Q98 -7 62 5Z" fill="#1f1c24"/><path d="M63 -10Q98 -25 133 -10L131 -2Q98 -14 65 -2Z" fill="#faff3c"/><rect x="38" y="28" width="15" height="28" rx="6" fill="#ff6ec7"/><rect x="143" y="28" width="15" height="28" rx="6" fill="#ff6ec7"/>',
    box: "30 -64 136 138",
  },
};

export const GUITARS = {
  tele: {
    name: "Red Tele",
    how: "Type PLAY",
    art: '<path d="M0 -8V-54" stroke="#e2b877" stroke-width="5"/><path d="M-5 -52L-6 -66Q0 -71 6 -66L5 -52Z" fill="#e2b877"/><path d="M-17 -7Q-15 -17 -5 -12Q3 -9 5 -17Q15 -17 13 -6Q11 1 17 9Q22 27 0 28Q-22 27 -17 9Q-13 1 -17 -7Z" fill="#d8433f"/><path d="M-9 -7Q-2 -4 5 -8Q8 1 9 9Q0 12 -10 7Z" fill="#f3e6cf"/><path d="M-6 17H5" stroke="#1f1c24" stroke-width="4" stroke-linecap="round"/>',
  },
  burst: {
    name: "Sunburst",
    how: "Read the résumé",
    art: '<path d="M0 -8V-54" stroke="#4a2f1e" stroke-width="5"/><path d="M-5 -52L-6 -66Q0 -71 6 -66L5 -52Z" fill="#4a2f1e"/><path d="M-15 -6Q-14 -17 -3 -14Q8 -12 9 -17Q17 -14 13 -4Q11 2 18 10Q23 30 0 31Q-23 30 -18 10Q-11 2 -15 -6Z" fill="#8c3b1f"/><path d="M-10 -5Q-8 -12 0 -9Q8 -8 8 -4Q6 4 12 12Q15 25 0 26Q-15 25 -12 12Q-6 4 -10 -5Z" fill="#f0a63c"/><path d="M-6 5H6M-6 13H6" stroke="#f3e6cf" stroke-width="4.500" stroke-linecap="round"/><path d="M-5 20H5" stroke="#1f1c24" stroke-width="2.500"/>',
  },
  vee: {
    name: "Pink V",
    how: "Three full-power throws",
    art: '<path d="M0 -8V-54" stroke="#e2b877" stroke-width="5"/><path d="M-5 -52L-6 -66Q0 -71 6 -66L5 -52Z" fill="#ff6ec7"/><path d="M-5 -14H5L23 31L11 35L0 12L-11 35L-23 31Z" fill="#f4f1ea" stroke="#f4f1ea" stroke-width="3" stroke-linejoin="round"/><path d="M-3 -10H3L18 29L12 31L0 5L-12 31L-18 29Z" fill="#ff6ec7"/>',
  },
  acoustic: {
    name: "Acoustic",
    how: "Read about.txt",
    art: '<path d="M0 -8V-54" stroke="#4a2f1e" stroke-width="5"/><path d="M-5 -52L-6 -66Q0 -71 6 -66L5 -52Z" fill="#4a2f1e"/><path d="M-13 -6Q-14 -18 0 -18Q14 -18 13 -6Q11 2 18 11Q24 32 0 33Q-24 32 -18 11Q-11 2 -13 -6Z" fill="#dba463"/><circle cy="1" r="6.500" fill="#4a2f1e"/><path d="M-7 19H7" stroke="#4a2f1e" stroke-width="4" stroke-linecap="round"/>',
  },
};

export const ITEMS = {
  lens: {
    art: '<g transform="translate(178 104)"><path d="M-7 13L-14 27" stroke="#b9803a" stroke-width="7" stroke-linecap="round"/><circle r="16" fill="#bfe7f2" opacity=".9"/><circle r="16" fill="none" stroke="#f6d94a" stroke-width="5"/><path d="M-8 -4Q-5 -9 1 -9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></g>',
  },
  mail: {
    art: '<g transform="translate(182 116) rotate(-8)"><rect x="-22" y="-15" width="44" height="30" rx="4" fill="#f3e6cf"/><path d="M-20 -12L0 4L20 -12" stroke="#c9b48f" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cy="4" r="5" fill="#ff6ec7"/></g>',
  },
  book: {
    art: '<g transform="translate(182 114) rotate(6)"><path d="M-24 -15Q-11 -21 0 -14Q11 -21 24 -15V15Q11 9 0 15Q-11 9 -24 15Z" fill="#ff6ec7"/><path d="M-20 -14Q-10 -18 0 -12Q10 -18 20 -14V10Q10 6 0 11Q-10 6 -20 10Z" fill="#f3e6cf"/><path d="M0 -12V11M-15 -7L-5 -5M-15 0L-5 2M15 -7L5 -5M15 0L5 2" stroke="#c9b48f" stroke-width="2"/></g>',
  },
  box: {
    art: '<g transform="translate(182 110) rotate(4)"><rect x="-20" y="-18" width="40" height="36" rx="4" fill="#cf9a62"/><path d="M-20 -14Q-20 -18 -16 -18H16Q20 -18 20 -14V-7H-20Z" fill="#b27e49"/><rect x="-5" y="-18" width="10" height="36" fill="#faff3c"/></g>',
  },
  disk: {
    art: '<g transform="translate(182 110) rotate(8)"><path d="M-18 -18H12L18 -12V18H-18Z" fill="#7c8df0" stroke="#7c8df0" stroke-width="4" stroke-linejoin="round"/><rect x="-9" y="-19" width="17" height="13" rx="2" fill="#d6d6e2"/><rect x="-12" y="1" width="24" height="18" rx="2" fill="#f3e6cf"/></g>',
  },
  huh: {
    art: '<g transform="translate(168 38) rotate(10)"><path d="M-9 -8Q-8 -19 2 -18Q12 -16 10 -6Q8 0 2 4V9" stroke="#faff3c" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="2" cy="21" r="4.500" fill="#faff3c"/></g>',
  },
};
