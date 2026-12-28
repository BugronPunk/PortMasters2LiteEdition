"use strict";

const UI_ICON_V3 = {
  volume:
    '<path d="M10.5 6 6.4 9.2H3.8v5.6h2.6L10.5 18V6Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M14.4 9.2a4.2 4.2 0 0 1 0 5.6M17.2 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
  mute: '<path d="M10.5 6 6.4 9.2H3.8v5.6h2.6L10.5 18V6Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="m14.8 9.4 5.2 5.2m0-5.2-5.2 5.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  trophy:
    '<path d="M7.4 4.6h9.2v4.6a4.6 4.6 0 0 1-9.2 0V4.6Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M7.4 6.4H5.2a2.2 2.2 0 0 0 2.2 3.1M16.6 6.4h2.2a2.2 2.2 0 0 1-2.2 3.1M12 13.8V18.8M8.6 19.2h6.8M9.8 17.2h4.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
  book: '<path d="M5 4.8A2 2 0 0 1 7 2.8h12v15.6H7a2 2 0 0 0-2 2V4.8Z" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 18.4A2 2 0 0 1 7 16.4h12M8.4 2.8v13.6M11 7.4h5.2M11 10.6h3.6" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>',
  save: '<path d="M5 4.4h11l3 3v12.2H5V4.4Z" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8.4 4.4v4.4h6.2V4.4M8.4 19.6v-5.8h7.2v5.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M12.6 5.8v1.6" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>',
  reset:
    '<path d="M5.4 9.6A7.1 7.1 0 1 1 6.7 16.7" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M4.6 5.2v4.6h4.6" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
  more: '<path d="M12 4.3 13.7 6 12 7.7 10.3 6Z" fill="currentColor"/><path d="M12 10.3 13.7 12 12 13.7 10.3 12Z" fill="currentColor"/><path d="M12 16.3 13.7 18 12 19.7 10.3 18Z" fill="currentColor"/>',
  package:
    '<path d="M12 3.4 4.6 7.4v9.2L12 20.6l7.4-4V7.4L12 3.4Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 3.4 4.6 7.4 12 11.3l7.4-3.9L12 3.4Z" fill="currentColor" fill-opacity="0.13"/><path d="M4.6 7.4 12 11.3l7.4-3.9M12 11.3v9.3M8.4 5.4l7.2 3.8" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>',
  mapPin:
    '<path d="M12 20.4s6-5.1 6-10.1a6 6 0 1 0-12 0c0 5 6 10.1 6 10.1Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 8.2 14.1 10.3 12 12.4 9.9 10.3Z" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>',
  bookmark:
    '<path d="M6.6 4h10.8v16.2L12 16.5l-5.4 3.7V4Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 7.2h6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
  refresh:
    '<path d="M5 10.2A7.2 7.2 0 0 1 17.8 7.6M19 13.8A7.2 7.2 0 0 1 6.2 16.4" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M18.2 4.3v3.6h-3.6M5.8 19.7v-3.6h3.6" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
  sparkle:
    '<path d="M12 3.2 13.9 10.1 20.8 12l-6.9 1.9L12 20.8l-1.9-6.9L3.2 12l6.9-1.9L12 3.2Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><path d="M17.2 5.2v2.4M16 6.4h2.4" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>',
  lightbulb:
    '<path d="M12 3.6a5.6 5.6 0 0 0-3.4 10.1c.7.5 1.1 1.3 1.1 2.2v1h4.6v-1c0-.9.4-1.7 1.1-2.2A5.6 5.6 0 0 0 12 3.6Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.6 17h4.8M10.2 19.8h3.6M12 10.2v3.2M10.6 10.2l1.4 1.3 1.4-1.3" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>',
  info: '<circle cx="12" cy="12" r="8.4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.4"/><path d="M12 11.2v4.8M11 11.2h1M11 16h2" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path d="M12 7.2 13 8.2 12 9.2 11 8.2Z" fill="currentColor"/>',
  alert:
    '<path d="M12 4.1 3.6 19h16.8L12 4.1Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 9.8v4.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M12 15.8 13 16.8 12 17.8 11 16.8Z" fill="currentColor"/>',
  shield:
    '<path d="M12 3.5 5.2 6.2v5.4c0 4.3 2.8 7.7 6.8 9 4-1.3 6.8-4.7 6.8-9V6.2L12 3.5Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 6.8v10.2M8.8 10.4h6.4" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/>',
  scale:
    '<path d="M12 4.2v15M8 19.2h8M4.8 7.8h14.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path d="M6.4 7.8 4.2 13.4h4.4L6.4 7.8Zm11.2 0-2.2 5.6h4.4l-2.2-5.6Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
  check:
    '<path d="M5.2 12.6 9.8 17.2 19 7.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  arrowRight:
    '<path d="M4.5 12h14.2M13.6 6.8 18.8 12l-5.2 5.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  arrowLeft:
    '<path d="M19.5 12H5.3M10.4 6.8 5.2 12l5.2 5.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<rect x="5.6" y="10.4" width="12.8" height="9.4" rx="1.6" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.4"/><path d="M8.6 10.4V7.8a3.4 3.4 0 0 1 6.8 0v2.6M12 13.8v2.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  close:
    '<path d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  coin: '<circle cx="12" cy="12" r="8.4" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.45"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.4" fill="none" stroke="currentColor" stroke-width="1.35"/>',
  star: '<path d="M12 3.6 14.3 9l5.8.6-4.4 3.8 1.3 5.7-5-3-5 3 1.3-5.7-4.4-3.8 5.8-.6L12 3.6Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>',
  map: '<path d="M4 6.2 9.2 4.2l5.6 2 5.2-2v13.6l-5.2 2-5.6-2-5.2 2V6.2Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.2 4.2v13.6M14.8 6.2v13.6" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  ship: '<path d="M12 4.2v11.2M12 5.4c3.6 1.4 5.8 3.6 6.2 7.2H12M11.6 7.4c-2.6 1-4.4 2.7-4.8 5.2h4.8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.8 15.6h16.4l-2.2 3.8H6l-2.2-3.8Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  logout:
    '<path d="M10.5 4.6H6.2a1.4 1.4 0 0 0-1.4 1.4v12a1.4 1.4 0 0 0 1.4 1.4h4.3M14.6 8.2l4.2 3.8-4.2 3.8M18.8 12H9.6" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
  trash:
    '<path d="M4.8 6.8h14.4M9.2 6.8V5a1.2 1.2 0 0 1 1.2-1.2h3.2A1.2 1.2 0 0 1 14.8 5v1.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M6.8 6.8l.9 12.6h8.6l.9-12.6" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10.3 10.4v5.4M13.7 10.4v5.4" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>',
  history:
    '<path d="M6.8 4.2h10.4M6.8 19.8h10.4" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M8.4 4.2v2.9a4.4 4.4 0 0 0 1.9 3.6L12 12l-1.7 1.3a4.4 4.4 0 0 0-1.9 3.6v2.9h7.2v-2.9a4.4 4.4 0 0 0-1.9-3.6L12 12l1.7-1.3a4.4 4.4 0 0 0 1.9-3.6V4.2H8.4Z" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>',
  users:
    '<circle cx="9.2" cy="8.4" r="2.8" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.4"/><path d="M4.2 18.8c0-2.8 2.2-4.7 5-4.7s5 1.9 5 4.7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="16.2" cy="9.4" r="2.1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M16.2 14.4c2.1 0 3.7 1.4 3.7 3.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  mail: '<rect x="3.8" y="5.8" width="16.4" height="12.4" rx="1.6" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4"/><path d="m4.4 6.6 7.6 6 7.6-6" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>',
  anchor:
    '<circle cx="12" cy="5.6" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12 7.6v12.2M8.6 10.4h6.8M5.6 14a6.4 6.4 0 0 0 12.8 0M4.4 15l1.2-1.8 1.5 1.3M19.6 15l-1.2-1.8-1.5 1.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  crown:
    '<path d="M4.4 16.4 6 8.6l3.8 3.2L12 6.8l2.2 5 3.8-3.2 1.6 7.8H4.4Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 19h14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  log: '<rect x="5.2" y="3.8" width="13.6" height="16.4" rx="1.5" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.4"/><path d="M8.6 3.8v16.4M11.2 8.2h4.4M11.2 11.8h4.4M11.2 15.4h2.8" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>',
  compass:
    '<circle cx="12" cy="12" r="8.4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.4"/><polygon points="15.5,8.5 13.3,13.3 8.5,15.5 10.7,10.7" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><circle cx="12" cy="12" r="0.9" fill="currentColor"/>',
  globe:
    '<circle cx="12" cy="12" r="8.4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.4"/><path d="M4 12h16M12 3.6a11.8 11.8 0 0 1 0 16.8M12 3.6a11.8 11.8 0 0 0 0 16.8" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  chat: '<path d="M4.6 6.2A1.8 1.8 0 0 1 6.4 4.4h11.2a1.8 1.8 0 0 1 1.8 1.8v8.6a1.8 1.8 0 0 1-1.8 1.8H10.2l-4.4 3v-3H6.4a1.8 1.8 0 0 1-1.8-1.8V6.2Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8.4 9.2h7.2M8.4 12.4h4.6" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>',
  send: '<path d="M4.2 11.6 19.6 4.8l-3.4 14.4-4.5-4.3-3.2 2.4.5-4.1-4.8-1.6Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><path d="M19.6 4.8 9 13.2" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>',
};

const AV_RIMS_V9 = {
  washi: {
    bg: "wp_washi",
    tex: "tx_linen_light",
    border: "#B59D74",
    inlay: "#9A7434",
    dark: false,
  },
  linen: {
    bg: "wp_linen",
    tex: "tx_twill_light",
    border: "#AA936E",
    inlay: "#936E31",
    dark: false,
  },
  celadon: {
    bg: "wp_celadon",
    tex: "tx_brushed_light",
    border: "#799889",
    inlay: "#3D6C5B",
    dark: false,
  },
  mist: {
    bg: "wp_mist",
    tex: "tx_meridian_light",
    border: "#7E94A1",
    inlay: "#3F5F72",
    dark: false,
  },
  ochre: {
    bg: "wp_ochre",
    tex: "tx_linen_light",
    border: "#BA985A",
    inlay: "#8D6521",
    dark: false,
  },
  dawn: {
    bg: "wp_dawn",
    tex: "tx_meridian_light",
    border: "#93A396",
    inlay: "#556E5E",
    dark: false,
  },
  indigo: {
    bg: "wp_indigo",
    tex: "tx_brushed_dark",
    border: "#7B92A0",
    inlay: "#DFBE76",
    dark: true,
  },
  spruce: {
    bg: "wp_spruce",
    tex: "tx_twill_dark",
    border: "#6B9184",
    inlay: "#DFBE76",
    dark: true,
  },
  cinnabar: {
    bg: "wp_cinnabar",
    tex: "tx_twill_dark",
    border: "#B27060",
    inlay: "#E8C67C",
    dark: true,
  },
  plum: {
    bg: "wp_plum",
    tex: "tx_twill_dark",
    border: "#9B7E8C",
    inlay: "#E0C07A",
    dark: true,
  },
  dusk: {
    bg: "wp_dusk",
    tex: "tx_brushed_dark",
    border: "#A8906A",
    inlay: "#E2C078",
    dark: true,
  },
  storm: {
    bg: "wp_storm",
    tex: "tx_meridian_dark",
    border: "#79919D",
    inlay: "#D8B66D",
    dark: true,
  },
};

function artKind(key) {
  if (RELICS[key]) return "relic";
  if (BANES[key]) return "bane";
  if (MODULES.some((m) => m.id === key)) return "module";
  return "item";
}

function isPrestigeArt(key) {
  return (
    key === "player_avatar" ||
    Boolean(RELICS[key]) ||
    CAPTAINS.some((c) => c.id === key) ||
    ACHIEVEMENTS.some((a) => a.id === key)
  );
}

function gameIcon(key, cls = "art-md") {
  const a = AVATARS[key] || AVATARS.fallback;
  const r = AV_RIMS_V9[a.tile || a.bg] || AV_RIMS_V9.washi;
  const kind = artKind(key);
  const tex = a.tex || r.tex || "wp_grain";
  const sheen = r.dark ? "wp_sheen_dark" : "wp_sheen";
  const orn = a.orn ? `<use href="#${a.orn}"/>` : "";
  const corners = isPrestigeArt(key)
    ? `<use href="#${r.dark ? "orn_corners_gold" : "orn_corners_ink"}"/>`
    : "";
  return `<span class="art-box ${cls}" data-kind="${kind}" aria-hidden="true"><svg viewBox="0 0 64 64"><rect width="64" height="64" rx="5" fill="url(#${r.bg})"/><rect width="64" height="64" rx="5" fill="url(#${tex})"/>${orn}<rect x="2.8" y="2.8" width="58.4" height="58.4" rx="2.8" fill="none" stroke="${r.inlay}" stroke-opacity="${r.dark ? "0.24" : "0.22"}" stroke-width="0.55"/>${corners}${a.svg}<rect width="64" height="64" rx="5" fill="url(#${sheen})"/><rect x="0.65" y="0.65" width="62.7" height="62.7" rx="4.35" fill="none" stroke="${r.border}" stroke-opacity="0.72" stroke-width="0.95"/></svg></span>`;
}

function rankTier(rank) {
  const n = Number(rank) || 1;
  if (n >= 7) return "gilt";
  if (n >= 5) return "azure";
  if (n >= 3) return "jade";
  return "bronze";
}

function captainMedallion(capId, opts = {}) {
  const a = AVATARS[capId] || AVATARS.player_avatar || AVATARS.fallback;
  const r = AV_RIMS_V9[a.tile || a.bg] || AV_RIMS_V9.indigo;
  const size = opts.size ? `med-${opts.size}` : "med-md";
  const tier = rankTier(opts.rank);
  const tex = a.tex || r.tex || "tx_brushed_dark";
  const orn = a.orn
    ? `<use href="#${a.orn}"/>`
    : '<use href="#orn_guilloche_dark"/>';
  const sheen = r.dark ? "wp_sheen_dark" : "wp_sheen";
  const dot = opts.status
    ? `<span class="cap-medallion-dot${opts.status === "idle" ? "" : opts.status === "offline" ? " is-off" : " is-busy"}"></span>`
    : "";
  const seal = opts.ready
    ? `<span class="cap-medallion-seal">${uiIcon("check")}</span>`
    : "";
  return `<span class="cap-medallion ${size}" data-tier="${tier}" aria-hidden="true"><span class="cap-medallion-inner"><svg viewBox="0 0 64 64"><rect width="64" height="64" fill="url(#${r.bg})"/><rect width="64" height="64" fill="url(#${tex})"/>${orn}${a.svg}<rect width="64" height="64" fill="url(#${sheen})"/></svg></span>${dot}${seal}</span>`;
}

function uiIcon(name, cls = "") {
  return `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" aria-hidden="true">${UI_ICON_V3[name] || ""}</svg>`;
}

function hydrateStaticIcons() {
  const map = {
    "ico-ship-btn": "package",
    "ico-chat-btn": "chat",
    "ico-lang-btn": "globe",
    "ico-save-btn": "save",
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
