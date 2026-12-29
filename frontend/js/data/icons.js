"use strict";

const UI_ICONS = {
  coin: '<circle cx="12" cy="12" r="10.5" fill="#b06a14"/><circle cx="12" cy="12" r="9" fill="#ffcf5c"/><path d="M12 3A9 9 0 0 1 12 21C16 17 16 7 12 3Z" fill="#eda932"/><path d="M5.6 10.5A6.8 6.8 0 0 1 10 5.6" fill="none" stroke="#fff3cd" stroke-width="1.7" stroke-linecap="round"/><rect x="8.6" y="8.6" width="6.8" height="6.8" rx="1.2" fill="#0f3d49" stroke="#b06a14" stroke-width="1.5"/>',
  star: '<path d="M12 3.6L14.53 9.12L20.56 9.82L16.09 13.93L17.29 19.88L12 16.9L6.71 19.88L7.91 13.93L3.44 9.82L9.47 9.12Z" fill="#e5412d" stroke="#e5412d" stroke-width="3" stroke-linejoin="round"/><path d="M12 12.6L14.53 9.12L20.56 9.82L16.09 13.93L17.29 19.88L12 16.9Z" fill="#a82617" opacity=".75"/><path d="M7.2 9.7L9.7 9.2L11 6.4" fill="none" stroke="#ffb3a0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  skill:
    '<path d="M12 3.6L14.53 9.12L20.56 9.82L16.09 13.93L17.29 19.88L12 16.9L6.71 19.88L7.91 13.93L3.44 9.82L9.47 9.12Z" fill="#ffc83d" stroke="#ffc83d" stroke-width="3" stroke-linejoin="round"/>',
  check:
    '<path d="M4 12.5L9.5 18L20 6.5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.8"/><path fill-rule="evenodd" d="M7 10H17A3 3 0 0 1 20 13V18.5A3 3 0 0 1 17 21.5H7A3 3 0 0 1 4 18.5V13A3 3 0 0 1 7 10ZM12 13.5A1.7 1.7 0 0 0 11 16.6V18H13V16.6A1.7 1.7 0 0 0 12 13.5Z" fill="currentColor"/>',
  more: '<path d="M4 6H20M4 12H20M4 18H20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  plus: '<path d="M12 4.5V19.5M4.5 12H19.5" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/>',
  close:
    '<path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/>',
  arrowRight:
    '<path d="M4 12H19M13 5.5L19.5 12L13 18.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  arrowLeft:
    '<path d="M20 12H5M11 5.5L4.5 12L11 18.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  chat: '<path fill-rule="evenodd" d="M6.5 3.5H17.5A4 4 0 0 1 21.5 7.5V12.5A4 4 0 0 1 17.5 16.5H12.5L8 20.6C7.2 21.3 6.2 20.8 6.2 19.8V16.49A4 4 0 0 1 2.5 12.5V7.5A4 4 0 0 1 6.5 3.5ZM7.7 8.7A1.35 1.35 0 1 0 7.7 11.4A1.35 1.35 0 1 0 7.7 8.7ZM12 8.7A1.35 1.35 0 1 0 12 11.4A1.35 1.35 0 1 0 12 8.7ZM16.3 8.7A1.35 1.35 0 1 0 16.3 11.4A1.35 1.35 0 1 0 16.3 8.7Z" fill="currentColor"/>',
  refresh:
    '<path d="M20.5 4.5V9.5H15.5M3.5 19.5V14.5H8.5M19.8 9.3A8.3 8.3 0 0 0 5 7.8M4.2 14.7A8.3 8.3 0 0 0 19 16.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  reset:
    '<path d="M4.2 4.5V10H9.7M4.9 9.6A8.2 8.2 0 1 1 4.6 15" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  mapPin:
    '<path fill-rule="evenodd" d="M12 22C16.8 16.6 20 13 20 9A8 8 0 0 0 4 9C4 13 7.2 16.6 12 22ZM12 5.6A3.4 3.4 0 1 0 12 12.4A3.4 3.4 0 1 0 12 5.6Z" fill="currentColor"/>',
  book: '<path d="M11 6.6C8.9 4.8 6 4.2 3.6 4.4C2.9 4.5 2.5 4.9 2.5 5.6V17.2C2.5 17.9 2.9 18.3 3.6 18.3C6.2 18.2 8.9 18.8 11 20.5ZM13 6.6C15.1 4.8 18 4.2 20.4 4.4C21.1 4.5 21.5 4.9 21.5 5.6V17.2C21.5 17.9 21.1 18.3 20.4 18.3C17.8 18.2 15.1 18.8 13 20.5Z" fill="currentColor"/>',
  bookmark:
    '<path d="M7 3.5H17A1.5 1.5 0 0 1 18.5 5V20L12 15.5L5.5 20V5A1.5 1.5 0 0 1 7 3.5Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  package:
    '<path d="M3.5 9.5H20.5V18.5A2 2 0 0 1 18.5 20.5H5.5A2 2 0 0 1 3.5 18.5Z" fill="#c98544"/><path d="M12 9.5H20.5V18.5A2 2 0 0 1 18.5 20.5H12Z" fill="#a5642c"/><rect x="2" y="4" width="20" height="6.5" rx="2" fill="#efbd78"/><path d="M12 4H20A2 2 0 0 1 22 6V8.5A2 2 0 0 1 20 10.5H12Z" fill="#d99c55"/><path d="M6.5 14H17.5M6.5 17.2H17.5" stroke="#7a451c" stroke-width="1.3" stroke-linecap="round" opacity=".6"/><rect x="9.8" y="8" width="4.4" height="5.2" rx="1.2" fill="#ffcf5c" stroke="#7a451c" stroke-width="1.1"/>',
  volume:
    '<path d="M4 9.2H7L12 5.2V18.8L7 14.8H4Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.7 9A4.4 4.4 0 0 1 15.7 15M18.4 6.2A8.2 8.2 0 0 1 18.4 17.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  mute: '<path d="M4 9.2H7L12 5.2V18.8L7 14.8H4Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16.2 9.4L21.4 14.6M21.4 9.4L16.2 14.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  trophy:
    '<path d="M7 3.4H17V9.4A5 5 0 0 1 7 9.4Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M7 5.6H3.6A3.7 3.7 0 0 0 7.4 9.8M17 5.6H20.4A3.7 3.7 0 0 1 16.6 9.8M12 14V18.4M8 20.4H16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  save: '<path d="M5.6 3.8H15.2L20.2 8.8V18.2A2 2 0 0 1 18.2 20.2H5.8A2 2 0 0 1 3.8 18.2V5.6A1.8 1.8 0 0 1 5.6 3.8Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M8.2 19.8V14.2H15.8V19.8M8.2 4.4V8.4H13.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>',
  sparkle:
    '<path d="M12 2.2C12.9 8.2 15.8 11.1 21.8 12C15.8 12.9 12.9 15.8 12 21.8C11.1 15.8 8.2 12.9 2.2 12C8.2 11.1 11.1 8.2 12 2.2Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  lightbulb:
    '<path d="M12 2.6A7.2 7.2 0 0 0 7.7 15.5C8.6 16.2 9 16.8 9 17.6H15C15 16.8 15.4 16.2 16.3 15.5A7.2 7.2 0 0 0 12 2.6Z" fill="currentColor"/><path d="M9.8 21H14.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  info: '<path fill-rule="evenodd" d="M12 2.5A9.5 9.5 0 1 1 12 21.5A9.5 9.5 0 1 1 12 2.5ZM12 6.2A1.7 1.7 0 1 0 12 9.6A1.7 1.7 0 1 0 12 6.2ZM10.5 11.2H13.5V17.8H10.5Z" fill="currentColor"/>',
  alert:
    '<path fill-rule="evenodd" d="M10.2 3.9A2.1 2.1 0 0 1 13.8 3.9L21.9 17.7A2.1 2.1 0 0 1 20.1 20.9H3.9A2.1 2.1 0 0 1 2.1 17.7ZM10.6 8.4H13.4V13.8H10.6ZM12 15.2A1.6 1.6 0 1 0 12 18.4A1.6 1.6 0 1 0 12 15.2Z" fill="currentColor"/>',
  shield:
    '<path d="M12 2.5L20 5.5V11.5C20 16.3 16.8 19.9 12 21.5C7.2 19.9 4 16.3 4 11.5V5.5Z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
  scale:
    '<path d="M12 4V19.6M7.5 20.4H16.5M5 7H19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 7L2.2 13.400A2.9 2.9 0 0 0 7.8 13.400ZM19 7L16.2 13.400A2.9 2.9 0 0 0 21.8 13.400Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  map: '<path d="M3.6 6.2L9 4L15 6.300L20.4 4.200V17.800L15 20L9 17.700L3.6 19.800ZM9 4.400V17.300M15 6.700V19.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>',
  ship: '<path d="M12.8 3C17 5 19 8.8 19.2 13.500H12.800ZM10.4 6.200C7.8 7.8 6.2 10.3 5.8 13.500H10.400Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M3 16.600H21L19 20.100A2 2 0 0 1 17.3 21.100H6.700A2 2 0 0 1 5 20.100Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  logout:
    '<path d="M10 4H6A2 2 0 0 0 4 6V18A2 2 0 0 0 6 20H10M10.5 12H20M16 7.500L20.5 12L16 16.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  trash:
    '<path d="M4 6.600H20M9 6.400V4H15V6.400M6.3 6.800L7.2 19A1.7 1.7 0 0 0 8.9 20.500H15.100A1.7 1.7 0 0 0 16.8 19L17.7 6.800M10.3 10.600V16.600M13.7 10.600V16.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  history:
    '<path d="M3.8 4.200V9H8.600M4.3 8.700A8.5 8.5 0 1 1 3.5 12.800M12 7.600V12.600L15.4 14.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  users:
    '<circle cx="9" cy="7.8" r="4" fill="currentColor"/><path d="M1.8 20C1.8 15.7 4.9 13.4 9 13.400S16.2 15.7 16.2 20Z" fill="currentColor"/><path d="M15.4 4.600A3.5 3.5 0 1 1 15.2 11.200M17.2 13.700C20.4 14.2 22.3 16.4 22.3 20H18.5" fill="currentColor"/>',
  mail: '<path d="M5.4 4.900H18.600A2.2 2.2 0 0 1 20.8 7.100V16.900A2.2 2.2 0 0 1 18.6 19.100H5.400A2.2 2.2 0 0 1 3.2 16.900V7.100A2.2 2.2 0 0 1 5.4 4.900ZM3.8 6.600L12 12.900L20.2 6.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>',
  anchor:
    '<circle cx="12" cy="5" r="2.4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7.600V20.600M8 11H16M3.8 13.200C4.2 17.8 7.4 20.6 12 20.600S19.8 17.8 20.2 13.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  crown:
    '<path d="M3.2 7.600L7.6 11.600L12 4.600L16.4 11.600L20.8 7.600L19.2 18.800H4.800Z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  log: '<path fill-rule="evenodd" d="M6.5 2.800H17.500A2 2 0 0 1 19.5 4.800V19.200A2 2 0 0 1 17.5 21.200H6.500A2 2 0 0 1 4.5 19.200V4.800A2 2 0 0 1 6.5 2.800ZM7.8 7H16.200V9H7.800ZM7.8 11H16.200V13H7.800ZM7.8 15H13V17H7.800Z" fill="currentColor"/>',
  compass:
    '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M16.4 7.600L13.7 13.700L7.6 16.400L10.3 10.300Z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>',
  globe:
    '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M3.4 12H20.600M12 3.200C16.4 7.8 16.4 16.2 12 20.800C7.6 16.2 7.6 7.8 12 3.200Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  send: '<path d="M3 11.200L20.8 3.200L14.6 20.800L11.2 13.200Z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  wave: '<path d="M2.5 16C8 16 7 5 14.5 5C19 5 21.5 8 20.8 11.200C20.2 13.8 16.5 14.3 15.5 11.800M2.5 20.500C5.5 18.5 8 18.5 11 20C14 21.5 18 21.5 21.5 19" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>',
};

const ART_TILES = {
  washi: "#fff0c6",
  linen: "#ffe9d3",
  celadon: "#ddf4e7",
  mist: "#dff2fb",
  ochre: "#ffe3a8",
  dawn: "#ffe0d8",
  peach: "#ffe2c2",
  sky: "#cdebf8",
  indigo: "#1f5f78",
  spruce: "#237a5f",
  cinnabar: "#d63824",
  plum: "#6f56b5",
  dusk: "#6a52b8",
  storm: "#2a78b0",
  lagoon: "#137f89",
  ink: "#2c5560",
};

function gameIcon(key, cls = "art-md") {
  if (CAPTAINS.some((c) => c.id === key))
    return `<span class="art-box is-captain ${cls}" data-art="${key}" aria-hidden="true"></span>`;
  if (RESOURCES.includes(key) || PRODUCTS.includes(key))
    return `<span class="art-box is-good ${cls}" data-art="${key}" aria-hidden="true"></span>`;
  const art = AVATARS[key] || AVATARS.fallback;
  const box = key === "player_avatar" ? "0 0 64 64" : "7 7 50 50";
  return `<span class="art-box ${cls}" aria-hidden="true"><svg viewBox="${box}"><rect width="64" height="64" fill="${ART_TILES[art.tile] || ART_TILES.washi}"/>${art.svg}</svg></span>`;
}

function captainMedallion(capId, opts = {}) {
  const size =
    { sm: "art-sm", md: "art-md", lg: "art-lg" }[opts.size] || "art-md";
  const dot = opts.status
    ? `<span class="cap-dot${opts.status === "idle" ? "" : opts.status === "offline" ? " is-off" : " is-busy"}"></span>`
    : "";
  const seal = opts.ready
    ? `<span class="cap-seal">${uiIcon("check")}</span>`
    : "";
  return `<span class="cap-medallion" aria-hidden="true">${gameIcon(capId, size)}${dot}${seal}</span>`;
}

function uiIcon(name, cls = "") {
  return `<svg class="ui-ico${cls ? ` ${cls}` : ""}" viewBox="-1 -1 26 26" aria-hidden="true">${UI_ICONS[name] || ""}</svg>`;
}

function hydrateStaticIcons() {
  const map = {
    "ico-chat-btn": "chat",
    "ico-manual-btn": "book",
    "ico-more-btn": "more",
  };
  for (const [id, name] of Object.entries(map)) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = uiIcon(name);
  }
  document.querySelectorAll(".mi-ico").forEach((el) => {
    el.innerHTML = uiIcon(el.dataset.ico);
  });
}

function cargoCount() {
  return [...RESOURCES, ...PRODUCTS].reduce(
    (s, r) => s + (game.inventory[r] || 0),
    0,
  );
}
