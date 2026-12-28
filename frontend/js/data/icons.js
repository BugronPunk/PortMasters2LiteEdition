"use strict";

const UI_ICON_V3 = {"volume":"<path d=\"M11 5.5 6.5 9H3.5v6h3L11 18.5V5.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"M15.2 8.8a4.8 4.8 0 0 1 0 6.4M18.2 6.2a8.4 8.4 0 0 1 0 11.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\"/>","mute":"<path d=\"M11 5.5 6.5 9H3.5v6h3L11 18.5V5.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"m15.5 9.5 5 5m0-5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\"/>","trophy":"<path d=\"M7 4.5h10v5a5 5 0 0 1-10 0v-5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"M7 6.5H4.5a2.5 2.5 0 0 0 2.5 3.5M17 6.5h2.5A2.5 2.5 0 0 1 17 10M12 14.5V19m-4 0h8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","book":"<path d=\"M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16H7a2.5 2.5 0 0 0-2.5 2V5.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"M4.5 18.5A2.5 2.5 0 0 1 7 16h12.5M9 7.5h6.5M9 11h4.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>","save":"<path d=\"M5 4.5h11.5L19.5 7.5V19.5H5V4.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"M8.5 4.5v4.5h6V4.5M8.5 19.5v-5.5h8v5.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>","reset":"<path d=\"M5.2 9.5A7.2 7.2 0 1 1 6.5 16.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M4 5.2v4.6h4.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","more":"<circle cx=\"12\" cy=\"5.5\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"18.5\" r=\"1.4\" fill=\"currentColor\"/>","package":"<path d=\"M12 3.2 4.5 7.2v9.6L12 20.8l7.5-4V7.2L12 3.2Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"M4.5 7.2 12 11.2l7.5-4M12 11.2v9.6M8.2 5.2l7.5 4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linejoin=\"round\"/>","mapPin":"<path d=\"M12 20.5s6.5-5.3 6.5-10.3a6.5 6.5 0 1 0-13 0C5.5 15.2 12 20.5 12 20.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"10.2\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\"/>","bookmark":"<path d=\"M6.5 4h11v16l-5.5-3.6L6.5 20V4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/>","refresh":"<path d=\"M4.8 10.2A7.4 7.4 0 0 1 18 7.5M19.2 13.8A7.4 7.4 0 0 1 6 16.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\"/><path d=\"M18.4 4.2v3.6h-3.6M5.6 19.8v-3.6h3.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","sparkle":"<path d=\"M12 3.5 14.1 9.9 20.5 12l-6.4 2.1L12 20.5l-2.1-6.4L3.5 12l6.4-2.1L12 3.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>","lightbulb":"<path d=\"M9 17.5h6M9.8 20.5h4.4M12 3.5a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2v1h5v-1c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><path d=\"M12 11v5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"8\" r=\"1\" fill=\"currentColor\"/>","alert":"<path d=\"M12 4 3.5 19h17L12 4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/><path d=\"M12 10v4.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"16.7\" r=\"1\" fill=\"currentColor\"/>","shield":"<path d=\"M12 3.5 5 6.4v5.3c0 4.3 2.9 7.8 7 9.3 4.1-1.5 7-5 7-9.3V6.4L12 3.5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/>","scale":"<path d=\"M12 4v15.5M7.5 19.5h9M4.5 8h15M6.5 8 4 13.5h5L6.5 8Zm11 0L15 13.5h5L17.5 8Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","check":"<path d=\"M5 12.6 9.8 17.4 19.2 6.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","arrowRight":"<path d=\"M4.5 12h14.5m-5.5-5.5L19 12l-5.5 5.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","arrowLeft":"<path d=\"M19.5 12H5m5.5-5.5L5 12l5.5 5.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","lock":"<rect x=\"5.5\" y=\"10.5\" width=\"13\" height=\"9.5\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><path d=\"M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\"/>","close":"<path d=\"M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"/>","coin":"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><rect x=\"9.3\" y=\"9.3\" width=\"5.4\" height=\"5.4\" rx=\"0.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>","star":"<path d=\"M12 3.8 14.5 9l5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8L12 3.8Z\" fill=\"currentColor\" fill-opacity=\"0.22\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linejoin=\"round\"/>","map":"<path d=\"M3.8 6.2 9 4.2l6 2.2 5.2-2v13.4l-5.2 2-6-2.2-5.2 2V6.2Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M9 4.2v13.4M15 6.4v13.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.45\"/>","ship":"<path d=\"M12 4v11m0-10.2 6.5 5.2c-1.5 2-3.5 3.2-6.5 3.8M11.2 7.2 6.4 12.2c1.2 1 2.8 1.5 4.8 1.6M3.5 15.5h17l-2.1 4H5.6l-2.1-4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","logout":"<path d=\"M10.5 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h4.5M14.5 8l4.5 4-4.5 4M19 12H9.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","trash":"<path d=\"M4.5 6.5h15M9 6.5V4.8A1.3 1.3 0 0 1 10.3 3.5h3.4A1.3 1.3 0 0 1 15 4.8v1.7M6.8 6.5l.8 13h8.8l.8-13M10.2 10.5v5.5M13.8 10.5v5.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","history":"<path d=\"M7 4h10M7 20h10M8.2 4v3.2a4.5 4.5 0 0 0 2 3.7l1.8 1.1-1.8 1.1a4.5 4.5 0 0 0-2 3.7V20m7.6-16v3.2a4.5 4.5 0 0 1-2 3.7L12 12l1.8 1.1a4.5 4.5 0 0 1 2 3.7V20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","users":"<circle cx=\"9.2\" cy=\"8.5\" r=\"3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><path d=\"M3.8 19c0-3 2.4-5 5.4-5s5.4 2 5.4 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\"/><circle cx=\"16.2\" cy=\"9.5\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\"/><path d=\"M16.2 14.5c2.2 0 4 1.5 4 4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\"/>","mail":"<rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><path d=\"m4.2 6.4 7.8 6.2 7.8-6.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>","anchor":"<circle cx=\"12\" cy=\"5.5\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><path d=\"M12 7.7v12.5M8.5 10.5h7M5.5 14.2a6.5 6.5 0 0 0 13 0M4 15.2l1.5-1.8 1.6 1.4M20 15.2l-1.5-1.8-1.6 1.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","crown":"<path d=\"M4 17.8 5.6 8.2l4 3.6L12 6.5l2.4 5.3 4-3.6 1.6 9.6H4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linejoin=\"round\"/>","log":"<rect x=\"5\" y=\"3.8\" width=\"14\" height=\"16.4\" rx=\"1.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\"/><path d=\"M8.5 3.8v16.4M11.2 8.2h4.6M11.2 11.8h4.6M11.2 15.4h3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>"};
const AV_RIMS_V9 = {"washi":{"bg":"wp_washi","border":"#B39B74","inlay":"#9C7430","dark":false},"linen":{"bg":"wp_linen","border":"#A8926E","inlay":"#9C7430","dark":false},"celadon":{"bg":"wp_celadon","border":"#769687","inlay":"#3B6B5A","dark":false},"mist":{"bg":"wp_mist","border":"#7C93A0","inlay":"#3C5D70","dark":false},"ochre":{"bg":"wp_ochre","border":"#B89658","inlay":"#8F641E","dark":false},"dawn":{"bg":"wp_dawn","border":"#92A396","inlay":"#5A7363","dark":false},"indigo":{"bg":"wp_indigo","border":"#7891A0","inlay":"#D4B168","dark":true},"spruce":{"bg":"wp_spruce","border":"#689083","inlay":"#D4B168","dark":true},"cinnabar":{"bg":"wp_cinnabar","border":"#B47362","inlay":"#E2BF76","dark":true},"plum":{"bg":"wp_plum","border":"#9A7D8A","inlay":"#D8B872","dark":true},"dusk":{"bg":"wp_dusk","border":"#AA916B","inlay":"#E2BF76","dark":true},"storm":{"bg":"wp_storm","border":"#7A929E","inlay":"#D4B168","dark":true}};

function artKind(key) {
  if (RELICS[key]) return "relic";
  if (BANES[key]) return "bane";
  if (MODULES.some((m) => m.id === key)) return "module";
  return "item";
}

function gameIcon(key, cls = "art-md") {
  const a = AVATARS[key] || AVATARS.fallback;
  const r = AV_RIMS_V9[a.tile || a.bg] || AV_RIMS_V9.washi;
  const kind = artKind(key);
  const sheen = r.dark ? "wp_sheen_dark" : "wp_sheen";
  return `<span class="art-box ${cls}" data-kind="${kind}" aria-hidden="true"><svg viewBox="0 0 64 64"><rect width="64" height="64" rx="5" fill="url(#${r.bg})"/><rect width="64" height="64" rx="5" fill="url(#wp_grain)"/>${a.svg}<rect width="64" height="64" rx="5" fill="url(#${sheen})"/><rect x="0.7" y="0.7" width="62.6" height="62.6" rx="4.3" fill="none" stroke="${r.border}" stroke-opacity="0.82" stroke-width="1.1"/><rect x="2.6" y="2.6" width="58.8" height="58.8" rx="3" fill="none" stroke="${r.inlay}" stroke-opacity="0.34" stroke-width="0.65"/></svg></span>`;
}

function rankTier(rank) {
  const n = Number(rank) || 1;
  if (n >= 7) return "gilt";
  if (n >= 5) return "azure";
  if (n >= 3) return "jade";
  return "bronze";
}

function captainMedallion(capId, opts = {}) {
  const a = AVATARS[capId] || AVATARS.fleet_commander || AVATARS.fallback;
  const r = AV_RIMS_V9[a.tile || a.bg] || AV_RIMS_V9.indigo;
  const size = opts.size ? `med-${opts.size}` : "med-md";
  const tier = rankTier(opts.rank);
  const sheen = r.dark ? "wp_sheen_dark" : "wp_sheen";
  const dot = opts.status
    ? `<span class="cap-medallion-dot${opts.status === "idle" ? "" : opts.status === "offline" ? " is-off" : " is-busy"}"></span>`
    : "";
  const seal = opts.ready
    ? `<span class="cap-medallion-seal">${uiIcon("check")}</span>`
    : "";
  return `<span class="cap-medallion ${size}" data-tier="${tier}" aria-hidden="true"><span class="cap-medallion-inner"><svg viewBox="0 0 64 64"><rect width="64" height="64" fill="url(#${r.bg})"/>${a.svg}<rect width="64" height="64" fill="url(#${sheen})"/></svg></span>${dot}${seal}</span>`;
}

function uiIcon(name, cls = "") {
  return `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" aria-hidden="true">${UI_ICON_V3[name] || ""}</svg>`;
}

function hydrateStaticIcons() {
  const map = {
    "ico-ship-btn": "package",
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

function rawName(type) {
  return String(type).replace(" Clothes", "");
}

function cargoCount() {
  return [...RESOURCES, ...PRODUCTS].reduce(
    (s, r) => s + (game.inventory[r] || 0),
    0,
  );
}
