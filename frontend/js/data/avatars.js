"use strict";

const AVATARS = {
  player_avatar: {
    tile: "spruce",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <circle cx="32" cy="32" r="18.2" fill="#0B1916" stroke="url(#mt_gold)" stroke-width="1.35"/>
      <circle cx="32" cy="32" r="15.8" fill="none" stroke="#E8CC88" stroke-opacity="0.3" stroke-width="0.55"/>
      <path d="M21.5 35.5a10.5 10.5 0 0 1 21 0Z" fill="url(#mt_gold)" opacity="0.22"/>
      <g stroke="url(#mt_gold_hi)" stroke-opacity="0.65" stroke-width="0.85" stroke-linecap="round">
        <path d="M32 26.2v-4.2M26.2 28.1l-1.7-2.2M37.8 28.1l1.7-2.2M23.2 32.3l-2.4-.9M40.8 32.3l2.4-.9"/>
      </g>
      <path d="M24.6 35.5a7.4 7.4 0 0 1 14.8 0Z" fill="url(#mt_gold_hi)"/>
      <path d="M27.2 35.5a4.8 4.8 0 0 1 9.6 0Z" fill="#FFF9E6" opacity="0.46"/>
      <path d="M17 35.5h30a15.4 15.4 0 0 1-30 0Z" fill="url(#mt_jade)"/>
      <path d="M17.2 35.5h29.6" stroke="url(#mt_gold_hi)" stroke-width="0.95" stroke-linecap="round"/>
      <g stroke="url(#mt_gold_hi)" stroke-linecap="round">
        <path d="M22.4 38.6h19.2" stroke-opacity="0.82" stroke-width="1.05"/>
        <path d="M25.8 41.5h12.4" stroke-opacity="0.62" stroke-width="0.9"/>
        <path d="M28.8 44.2h6.4" stroke-opacity="0.46" stroke-width="0.8"/>
      </g>
      <path d="M32 17.6l1.1 1.2-1.1 1.2-1.1-1.2Z" fill="#FFF9E6"/>
    </g>`,
  },

  "Hemp Cloth": {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <rect x="13.5" y="21.5" width="37" height="23" rx="3.2" fill="#182328" opacity="0.13" transform="translate(0 1.4)"/>
      <path d="M16.5 20.5h30a3.5 11.5 0 0 1 0 23h-30a3 3 0 0 1-3-3v-17a3 3 0 0 1 3-3Z" fill="url(#mt_hemp)"/>
      <path d="M16.5 20.5h30c.8 0 1.4 1.2 1.9 3.2H13.5v-.2a3 3 0 0 1 3-3Z" fill="#FFFDF6" opacity="0.32"/>
      <path d="M13.5 40.2h35c-.5 2-1.1 3.3-2 3.3h-30a3 3 0 0 1-3-3Z" fill="#5E4522" opacity="0.26"/>
      <ellipse cx="46.5" cy="32" rx="3.4" ry="11.5" fill="url(#mt_bronze)"/>
      <ellipse cx="46.5" cy="32" rx="1.9" ry="7.6" fill="#5A401D" opacity="0.48"/>
      <ellipse cx="46.5" cy="32" rx="0.8" ry="3.4" fill="#2E200E" opacity="0.58"/>
      <g stroke="#6E5128" stroke-opacity="0.26" stroke-width="0.55" fill="none">
        <path d="M16 25.5h26.5M16 29.8h26.5M16 34.2h26.5M16 38.5h26.5"/>
      </g>
      <rect x="26.8" y="20.5" width="6.4" height="23" fill="url(#mt_ink)"/>
      <path d="M28.2 21v22M31.8 21v22" stroke="#E5C882" stroke-opacity="0.52" stroke-width="0.5"/>
      <path d="M30 29.3l2.2 2.7-2.2 2.7-2.2-2.7Z" fill="url(#mt_gold_hi)"/>
    </g>`,
  },

  Silk: {
    tile: "linen",
    tex: "tx_twill_light",
    svg: `
    <g>
      <path d="M22.8 31.6l19.8-7.8c-.2 5.4-2.2 11.2-4.2 16-1.4 3.2-.6 6.2 2.4 8.2-6.8 1.6-14.4.6-19.2-3.4 2.2-3.8 2.8-7.8 1.2-13Z" fill="#182328" opacity="0.14" transform="translate(0 1.4)"/>
      <path d="M22.8 31.2l19.8-7.8c-.2 5.4-2.2 11.2-4.2 16-1.4 3.2-.6 6.2 2.4 8.2-6.8 1.6-14.4.6-19.2-3.4 2.2-3.8 2.8-7.8 1.2-13Z" fill="url(#mt_cinnabar)"/>
      <path d="M21.6 44.6c4.8 4 12.4 5 19.2 3.4-1.2-1.2-1.8-2.4-2.2-3.8-5.2 1.8-11.2 1.2-15.6-2Z" fill="url(#mt_ivory)"/>
      <path d="M24 37.8c4.6-1.9 9.8-2.6 15-2.4" fill="none" stroke="#F8E4AC" stroke-opacity="0.62" stroke-width="0.65" stroke-linecap="round"/>
      <g transform="rotate(-22 31 24.5)">
        <rect x="42.4" y="23.2" width="5.4" height="2.6" rx="1.2" fill="url(#mt_gold)"/>
        <rect x="13.8" y="23.2" width="4.4" height="2.6" rx="1.2" fill="url(#mt_gold_hi)"/>
        <path d="M18.6 18.8h24.2a3.2 5.7 0 0 1 0 11.4H18.6Z" fill="url(#mt_cinnabar)"/>
        <path d="M18.6 18.8h24.2c.6 0 1.2.8 1.6 2H18.6Z" fill="#F2A090" opacity="0.28"/>
        <path d="M18.6 28.2h25.8c-.4 1.2-1 2-1.6 2H18.6Z" fill="#52140D" opacity="0.32"/>
        <path d="M25.5 19v11M36 19v11" stroke="#F8E4AC" stroke-opacity="0.55" stroke-width="0.65"/>
        <ellipse cx="18.6" cy="24.5" rx="3.2" ry="5.7" fill="url(#mt_ink)"/>
        <ellipse cx="18.6" cy="24.5" rx="1.4" ry="2.6" fill="url(#mt_gold)"/>
      </g>
    </g>`,
  },

  "Tea Leaves": {
    tile: "celadon",
    tex: "tx_brushed_light",
    svg: `
    <g>
      <g fill="#122821" opacity="0.14" transform="translate(0 1.3)">
        <path d="M32 47.2C21.2 42.8 15.8 33.4 17.5 22c8.4 2 13.4 8 14.5 16.2Z"/>
        <path d="M32 47.2c10.8-4.4 16.2-13.8 14.5-25.2-8.4 2-13.4 8-14.5 16.2Z"/>
        <path d="M32 40.2c-4.2-7-4-16.2 0-24.2 4 8 4.2 17.2 0 24.2Z"/>
      </g>
      <path d="M32 46.8C21.2 42.4 15.8 33 17.5 21.6c8.4 2 13.4 8 14.5 16.2Z" fill="url(#mt_jade)"/>
      <path d="M32 46.8c10.8-4.4 16.2-13.8 14.5-25.2-8.4 2-13.4 8-14.5 16.2Z" fill="url(#mt_jade)"/>
      <path d="M17.5 21.6c6.4 1.8 11.2 6.4 13.4 12.8-4.4-2.4-9.4-6.2-13.4-12.8Z" fill="#E6F4EC" opacity="0.28"/>
      <path d="M32 40c-4.2-7-4-16.2 0-24.2 4 8 4.2 17.2 0 24.2Z" fill="url(#mt_ink)"/>
      <path d="M32 15.8c-3.2 7.2-3.2 15.2 0 22.8Z" fill="url(#mt_jade)" opacity="0.72"/>
      <g fill="none" stroke-linecap="round">
        <path d="M30.8 44.8c-4.8-6.4-9-13.4-11.6-21" stroke="#EEF7F2" stroke-opacity="0.58" stroke-width="0.65"/>
        <path d="M33.2 44.8c4.8-6.4 9-13.4 11.6-21" stroke="#EEF7F2" stroke-opacity="0.44" stroke-width="0.65"/>
        <path d="M32 39V19.6" stroke="#F6E5B8" stroke-opacity="0.72" stroke-width="0.65"/>
        <path d="M32 46.8v4.6" stroke="url(#mt_bronze)" stroke-width="1.35"/>
      </g>
    </g>`,
  },

  "Hemp Garb": {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <path d="M24.6 16.2L13.5 24l4.4 7.2 5.1-3.1V48h18V28.1l5.1 3.1 4.4-7.2-11.1-7.8L32 23.6Z" fill="#5A401E" opacity="0.14" transform="translate(0 1.4)"/>
      <path d="M24.6 15.4L13.5 23.2l4.4 7.2 5.1-3.1V47.4h18V27.3l5.1 3.1 4.4-7.2-11.1-7.8L32 23Z" fill="url(#mt_hemp)" stroke="#8A6836" stroke-opacity="0.52" stroke-width="0.8" stroke-linejoin="round"/>
      <path d="M24.6 15.4L13.5 23.2l4.4 7.2 5.1-3.1V47.4h9V23Z" fill="#FFFDF6" opacity="0.24"/>
      <path d="M24.6 15.4l1.8 1.2 10.2 12.2-1.4 1.2-10.6-12.6Z" fill="url(#mt_jade)"/>
      <path d="M39.4 15.4l-1.8 1.2-5.6 6.4 1.2 1.2 6.2-7.2Z" fill="url(#mt_bronze)"/>
      <path d="M36 29.4V47" stroke="#7A5A2B" stroke-opacity="0.45" stroke-width="0.75"/>
      <path d="M29.4 36.2l-2.4 8h2.6l1.8-8Z" fill="url(#mt_jade)"/>
      <path d="M33.2 36.2l2.2 6.8h-2.4l-1.6-6.8Z" fill="#2D5747"/>
      <rect x="23" y="33.2" width="18" height="3.2" fill="url(#mt_jade)"/>
      <rect x="29.4" y="32.8" width="5.2" height="4" rx="0.9" fill="url(#mt_gold_hi)" stroke="#7A5A2B" stroke-width="0.45"/>
    </g>`,
  },

  "Cloth Tunic": {
    tile: "mist",
    tex: "tx_twill_light",
    svg: `
    <g>
      <path d="M26.5 16.4h11l11.5 7.4-4 7.2-5-3v19.8h-16V28l-5 3-4-7.2Z" fill="#142836" opacity="0.16" transform="translate(0 1.4)"/>
      <path d="M26.5 15.8h11l11.5 7.4-4 7.2-5-3V47.4h-16V27.4l-5 3-4-7.2Z" fill="url(#mt_sapphire)"/>
      <path d="M26.5 15.8H32v31.6h-8V27.4l-5 3-4-7.2Z" fill="#B6D4E4" opacity="0.18"/>
      <path d="M26.5 15.8v-2a1.2 1.2 0 0 1 1.2-1.2h8.6a1.2 1.2 0 0 1 1.2 1.2v2Z" fill="url(#mt_slate)"/>
      <path d="M27.6 14h8.8" stroke="url(#mt_gold_hi)" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M32 15.8v31.6" stroke="#122836" stroke-opacity="0.58" stroke-width="0.95"/>
      <g stroke="url(#mt_gold_hi)" stroke-width="1.05" stroke-linecap="round">
        <path d="M28.4 23.4h7.2M28.4 29h7.2M28.4 34.6h7.2"/>
      </g>
      <circle cx="32" cy="23.4" r="1.2" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="29" r="1.2" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="34.6" r="1.2" fill="url(#mt_gold_hi)"/>
      <path d="M25.2 44.8h13.6" stroke="url(#mt_gold_hi)" stroke-opacity="0.65" stroke-width="0.75" stroke-linecap="round"/>
    </g>`,
  },

  "Fine Brocade": {
    tile: "cinnabar",
    tex: "tx_twill_dark",
    svg: `
    <g>
      <path d="M32 13L50.5 32 32 51 13.5 32Z" fill="#180604" opacity="0.42" transform="translate(0 1.4)"/>
      <path d="M32 12.2L50.5 32 32 51.8 13.5 32Z" fill="url(#mt_gold)"/>
      <path d="M32 15L47.8 32 32 49 16.2 32Z" fill="url(#mt_cinnabar)"/>
      <path d="M32 15L47.8 32 32 32Z" fill="#F29B88" opacity="0.14"/>
      <path d="M32 18.6L44.4 32 32 45.4 19.6 32Z" fill="none" stroke="#F8E4AC" stroke-opacity="0.58" stroke-width="0.65"/>
      <g fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">
        <path d="M32 23.4c2.1 0 3.4 1.4 3.4 3 0 1.9-1.7 3-3.4 5.6-1.7-2.6-3.4-3.7-3.4-5.6 0-1.6 1.3-3 3.4-3Z"/>
        <path d="M32 40.6c2.1 0 3.4-1.4 3.4-3 0-1.9-1.7-3-3.4-5.6-1.7 2.6-3.4 3.7-3.4 5.6 0 1.6 1.3 3 3.4 3Z"/>
        <path d="M24 32c0-1.9 1.3-3.2 2.9-3.2 1.8 0 2.8 1.5 5.1 3.2-2.3 1.7-3.3 3.2-5.1 3.2-1.6 0-2.9-1.3-2.9-3.2Z"/>
        <path d="M40 32c0-1.9-1.3-3.2-2.9-3.2-1.8 0-2.8 1.5-5.1 3.2 2.3 1.7 3.3 3.2 5.1 3.2 1.6 0 2.9-1.3 2.9-3.2Z"/>
      </g>
      <path d="M32 29.8L34.2 32 32 34.2 29.8 32Z" fill="#FFF9E6"/>
    </g>`,
  },

  "Scented Sachet": {
    tile: "spruce",
    tex: "tx_twill_dark",
    svg: `
    <g>
      <path d="M32 10.6c-2.4 0-3.8 1.5-3.8 3.5 0 1.8 1.4 3.1 3.8 4.4 2.4-1.3 3.8-2.6 3.8-4.4 0-2-1.4-3.5-3.8-3.5Z" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.3"/>
      <circle cx="32" cy="20.4" r="2.1" fill="url(#mt_jade_hi)"/>
      <path d="M27.6 24.2h8.8l5.4 7.6c1.5 4.4-.4 10-5 12H27.2c-4.6-2-6.5-7.6-5-12Z" fill="#07120F" opacity="0.44" transform="translate(0 1.4)"/>
      <path d="M27.6 23.4h8.8l5.4 7.6c1.5 4.4-.4 10-5 12H27.2c-4.6-2-6.5-7.6-5-12Z" fill="url(#mt_cinnabar)"/>
      <path d="M27.6 23.4H32V43h-4.8c-4.6-2-6.5-7.6-5-12Z" fill="#F09B8A" opacity="0.16"/>
      <rect x="26.6" y="22.4" width="10.8" height="2.3" rx="1" fill="url(#mt_gold)"/>
      <path d="M32 29l4.2 4.6-4.2 4.6-4.2-4.6Z" fill="none" stroke="#F8E4AC" stroke-width="1"/>
      <circle cx="32" cy="33.6" r="1.35" fill="#FFF9E6"/>
      <rect x="29.4" y="43" width="5.2" height="2.5" rx="0.8" fill="url(#mt_gold)"/>
      <g stroke="url(#mt_gold_hi)" stroke-width="0.9" stroke-linecap="round">
        <path d="M30.2 45.5l-1.3 7.8M32 45.5v8.4M33.8 45.5l1.3 7.8"/>
      </g>
    </g>`,
  },

  crew_weaver: {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <g stroke="#8C7452" stroke-opacity="0.4" stroke-width="0.6">
        <path d="M18.5 16v32M23.9 16v32M29.3 16v32M34.7 16v32M40.1 16v32M45.5 16v32"/>
      </g>
      <rect x="15.5" y="14.6" width="33" height="2" rx="1" fill="url(#mt_bronze)"/>
      <rect x="15.5" y="47.4" width="33" height="2" rx="1" fill="url(#mt_bronze)"/>
      <path d="M28.6 34.4c-4.8 3.6-5.4 7-1.6 8.8 3.6 1.7 10 1.4 16.5-.2" fill="none" stroke="url(#mt_cinnabar)" stroke-width="1.15" stroke-linecap="round"/>
      <g transform="rotate(-21 32 31.2)">
        <path d="M11.6 31.2c6.2-5.6 13.8-6.8 20.4-6.8s14.2 1.2 20.4 6.8c-6.2 5.6-13.8 6.8-20.4 6.8s-14.2-1.2-20.4-6.8Z" fill="#182328" opacity="0.16" transform="translate(0 1.5)"/>
        <path d="M11.6 31.2c6.2-5.6 13.8-6.8 20.4-6.8s14.2 1.2 20.4 6.8c-6.2 5.6-13.8 6.8-20.4 6.8s-14.2-1.2-20.4-6.8Z" fill="url(#mt_ink)"/>
        <path d="M11.6 31.2c1.8-1.6 3.7-2.8 5.6-3.7v7.4c-1.9-.9-3.8-2.1-5.6-3.7Z" fill="url(#mt_gold)"/>
        <path d="M52.4 31.2c-1.8-1.6-3.7-2.8-5.6-3.7v7.4c1.9-.9 3.8-2.1 5.6-3.7Z" fill="url(#mt_gold)"/>
        <ellipse cx="32" cy="31.2" rx="9.2" ry="3.1" fill="#0E171C"/>
        <rect x="25.2" y="29.4" width="13.6" height="3.6" rx="1.6" fill="url(#mt_ivory)"/>
        <path d="M28.2 29.6v3.2M31.2 29.6v3.2M34.2 29.6v3.2M36.8 29.6v3.2" stroke="#9B7940" stroke-opacity="0.58" stroke-width="0.55"/>
      </g>
    </g>`,
  },

  crew_master: {
    tile: "ochre",
    tex: "tx_twill_light",
    svg: `
    <g>
      <path d="M32 14L45 27 32 40 19 27Z" fill="none" stroke="#8C6724" stroke-opacity="0.28" stroke-width="0.75"/>
      <g fill="none" stroke="url(#mt_bronze)" stroke-width="2.1" stroke-linecap="round">
        <path d="M30.8 31.6L23.6 42.4M33.2 31.6l7.2 10.8"/>
      </g>
      <circle cx="21.4" cy="45.8" r="4.4" fill="none" stroke="url(#mt_bronze)" stroke-width="2.2"/>
      <circle cx="42.6" cy="45.8" r="4.4" fill="none" stroke="url(#mt_bronze)" stroke-width="2.2"/>
      <path d="M30.2 32L43.6 14.4c1.4 1.2 1 3.8-.7 6.2L32.8 33.4Z" fill="url(#mt_ink)"/>
      <path d="M33.8 32L20.4 14.4c-1.4 1.2-1 3.8.7 6.2l10.1 12.8Z" fill="url(#mt_slate)"/>
      <path d="M31.4 31.4L42.8 15.8M32.6 31.4L21.2 15.8" stroke="#EDF2F4" stroke-opacity="0.4" stroke-width="0.55"/>
      <circle cx="32" cy="30.8" r="2.5" fill="url(#mt_gold_hi)" stroke="#5A3F14" stroke-width="0.6"/>
      <circle cx="32" cy="30.8" r="0.85" fill="#5A3F14"/>
    </g>`,
  },

  crew_sachet: {
    tile: "celadon",
    tex: "tx_brushed_light",
    svg: `
    <g>
      <path d="M35.2 29.8c-.4-6 3.2-10.8 8.8-12.2.8 5.8-2.4 10.6-8.8 12.2Z" fill="url(#mt_jade)"/>
      <path d="M36 28.8c1.8-4 4.2-7.2 7.2-10" fill="none" stroke="#EEF7F2" stroke-opacity="0.64" stroke-width="0.65" stroke-linecap="round"/>
      <path d="M37 30c2.2-3.6 6-5.2 10.2-4.6-1.4 3.8-4.8 5.6-10.2 4.6Z" fill="url(#mt_jade_hi)" stroke="#2D5747" stroke-opacity="0.45" stroke-width="0.5"/>
      <ellipse cx="32" cy="30.4" rx="16.8" ry="3.2" fill="#2A4D3E"/>
      <circle cx="34.4" cy="29" r="1.45" fill="url(#mt_gold_hi)"/>
      <path d="M18.6 15.2c1.4-1 3.3-.6 4.2.9l8.6 14.5-3.8 2-9.2-14c-.8-1.2-.6-2.6.2-3.4Z" fill="url(#mt_ink)"/>
      <path d="M20.4 16l6.8 11.4" stroke="#DCE9E2" stroke-opacity="0.42" stroke-width="0.6" stroke-linecap="round"/>
      <path d="M24 47.4h16l1.2 3c-4.2 1.2-14.2 1.2-18.4 0Z" fill="url(#mt_ink)"/>
      <path d="M15.2 30.4c.5 10.6 7.2 17 16.8 17s16.3-6.4 16.8-17c-5.2 2-28.4 2-33.6 0Z" fill="url(#mt_jade)"/>
      <path d="M15.2 30.4c.5 10.6 7.2 17 16.8 17V31.8c-6.8 0-12.8-.5-16.8-1.4Z" fill="#EDF7F2" opacity="0.22"/>
      <path d="M15.2 30.4c5.2 2.2 28.4 2.2 33.6 0" fill="none" stroke="url(#mt_jade_hi)" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M17.4 36.8c4.6 1.2 24.6 1.2 29.2 0" fill="none" stroke="#F6E5B8" stroke-opacity="0.62" stroke-width="0.8"/>
    </g>`,
  },

  bankrupt: {
    tile: "storm",
    tex: "tx_brushed_dark",
    svg: `
    <g>
      <g transform="translate(-1.35 -1.35)">
        <path d="M44.02 19.98A17 17 0 1 0 19.98 44.02L27.5 36.5V27.5h9Z" fill="url(#mt_silver)"/>
        <path d="M41.7 22.3a13.7 13.7 0 1 0-19.4 19.4" fill="none" stroke="#152129" stroke-opacity="0.38" stroke-width="0.7"/>
      </g>
      <g transform="translate(1.35 1.35)">
        <path d="M44.02 19.98L36.5 27.5v9h-9l-7.52 7.52A17 17 0 0 0 44.02 19.98Z" fill="url(#mt_bronze)"/>
        <path d="M41.7 22.3a13.7 13.7 0 0 1-19.4 19.4" fill="none" stroke="#152129" stroke-opacity="0.38" stroke-width="0.7"/>
      </g>
      <path d="M43.4 20.6L20.6 43.4" stroke="#E57B68" stroke-opacity="0.75" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  fallback: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <circle cx="32" cy="32" r="17" fill="none" stroke="url(#mt_gold)" stroke-width="1.05"/>
      <path d="M32 15l3.2 13.8L49 32l-13.8 3.2L32 49l-3.2-13.8L15 32l13.8-3.2Z" fill="url(#mt_gold)"/>
      <path d="M32 15v17l-3.2-3.2Z M49 32H32l3.2-3.2Z M32 49V32l3.2 3.2Z M15 32h17l-3.2 3.2Z" fill="#FFF9E6" opacity="0.38"/>
      <circle cx="32" cy="32" r="2.4" fill="#17242E" stroke="url(#mt_gold_hi)" stroke-width="0.95"/>
    </g>`,
  },

  fleet_commander: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <g stroke="url(#mt_gold)" stroke-width="1.65" stroke-linecap="round">
        <path d="M42.2 32h9.6M39.21 39.21L46 46M32 42.2v9.6M24.79 39.21L18 46M21.8 32h-9.6M24.79 24.79L18 18M32 21.8v-9.6M39.21 24.79L46 18"/>
      </g>
      <g fill="url(#mt_gold_hi)">
        <circle cx="52.2" cy="32" r="1.45"/>
        <circle cx="46.3" cy="46.3" r="1.3"/>
        <circle cx="32" cy="52.2" r="1.45"/>
        <circle cx="17.7" cy="46.3" r="1.3"/>
        <circle cx="11.8" cy="32" r="1.45"/>
        <circle cx="17.7" cy="17.7" r="1.3"/>
        <circle cx="32" cy="11.8" r="1.45"/>
        <circle cx="46.3" cy="17.7" r="1.3"/>
      </g>
      <circle cx="32" cy="32" r="14.2" fill="none" stroke="url(#mt_gold)" stroke-width="2.7"/>
      <circle cx="32" cy="32" r="14.2" fill="none" stroke="#FFF9E6" stroke-opacity="0.36" stroke-width="0.6"/>
      <circle cx="32" cy="32" r="10.2" fill="#14212B" stroke="url(#mt_gold)" stroke-width="0.85"/>
      <path d="M32 23.6l2 6.4 6.4 2-6.4 2-2 6.4-2-6.4-6.4-2 6.4-2Z" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="32" r="1.8" fill="#14212B" stroke="#FCF4D8" stroke-width="0.8"/>
    </g>`,
  },

  silk_guildmaster: {
    tile: "plum",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M11.8 28.6A24.4 24.4 0 0 1 52.2 28.6L41.4 35.8A11.4 11.4 0 0 0 22.6 35.8Z" fill="url(#mt_cinnabar)"/>
      <path d="M11.8 28.6A24.4 24.4 0 0 1 32 17.8V30.8A11.4 11.4 0 0 0 22.6 35.8Z" fill="#F6A694" opacity="0.14"/>
      <g stroke="#FCF4D8" stroke-opacity="0.26" stroke-width="0.55" stroke-linecap="round">
        <path d="M29.2 31.1L26.7 21.1M34.8 31.1L37.3 21.1M26.7 32.1L21.8 23M37.3 32.1L42.2 23M24.4 33.7L17.4 26M39.6 33.7L46.6 26"/>
      </g>
      <path d="M14.6 29.1A21.8 21.8 0 0 1 49.4 29.1" fill="none" stroke="#FCF4D8" stroke-opacity="0.46" stroke-width="0.6" stroke-linecap="round"/>
      <path d="M11.8 28.6A24.4 24.4 0 0 1 52.2 28.6" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M22.6 35.8A11.4 11.4 0 0 1 41.4 35.8" fill="none" stroke="url(#mt_gold)" stroke-width="1.05" stroke-linecap="round"/>
      <g stroke="url(#mt_gold)" stroke-width="0.95" stroke-linecap="round">
        <path d="M32 42.2V30.8M32 42.2L29.2 31.1M32 42.2L34.8 31.1M32 42.2L26.7 32.1M32 42.2L37.3 32.1M32 42.2L24.4 33.7M32 42.2L39.6 33.7"/>
      </g>
      <path d="M32 42.2L11.8 28.6M32 42.2L52.2 28.6" stroke="url(#mt_gold_hi)" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M32 22.1l3.3 3.3-3.3 3.3-3.3-3.3Z" fill="url(#mt_gold_hi)" stroke="#5A150D" stroke-width="0.5"/>
      <circle cx="32" cy="25.4" r="1.05" fill="url(#mt_jade_hi)"/>
      <path d="M30.6 45h2.8l-.6 2.8h-1.6Z" fill="url(#mt_gold)"/>
      <g stroke="url(#mt_gold_hi)" stroke-width="0.9" stroke-linecap="round">
        <path d="M31.2 47.8l-.9 3.2M32 47.8v3.6M32.8 47.8l.9 3.2"/>
      </g>
      <circle cx="32" cy="42.2" r="3" fill="url(#mt_gold_hi)" stroke="#2C1624" stroke-width="0.7"/>
      <circle cx="32" cy="42.2" r="1.15" fill="url(#mt_jade_hi)"/>
    </g>`,
  },

  shadow_corsair: {
    tile: "dusk",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M36 16a15.4 15.4 0 1 0 8.8 27.6A12.4 12.4 0 1 1 36 16Z" fill="url(#mt_gold)"/>
      <path d="M23.8 40.4C33 36 41.2 27.4 47.4 15.2c.2 10-4.2 20-13.2 25.8-3 1.9-6.6 2.8-10.4 2.4Z" fill="url(#mt_silver)"/>
      <path d="M24.8 40.2C33.4 35.8 41.2 27.4 47.2 15.8" fill="none" stroke="#FFFFFF" stroke-opacity="0.78" stroke-width="0.75" stroke-linecap="round"/>
      <path d="M22.2 38.4l5.2 5.2" stroke="url(#mt_gold_hi)" stroke-width="2" stroke-linecap="round"/>
      <path d="M17.2 47.8l7.2-6.6" stroke="url(#mt_gold)" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="16.4" cy="48.5" r="1.5" fill="url(#mt_gold_hi)"/>
    </g>`,
  },

  harbor_oracle: {
    tile: "spruce",
    tex: "tx_meridian_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M47.6 13.8l1.2 3.5 3.5 1.2-3.5 1.2-1.2 3.5-1.2-3.5-3.5-1.2 3.5-1.2Z" fill="url(#mt_gold_hi)"/>
      <circle cx="47.6" cy="18.5" r="1" fill="#FFF9E6"/>
      <path d="M39.8 14.8l.9 1.1-.9 1.1-.9-1.1Z" fill="#E8CC88" opacity="0.72"/>
      <g transform="rotate(-35 29.2 36)">
        <rect x="10.6" y="33.2" width="3.4" height="5.6" rx="1" fill="url(#mt_gold_hi)"/>
        <rect x="13.8" y="33.6" width="9.8" height="4.8" fill="url(#mt_gold)"/>
        <rect x="23.4" y="32.6" width="10.4" height="6.8" fill="url(#mt_bronze)"/>
        <path d="M23.4 32.6v6.8M33.8 32.6v6.8" stroke="#5A3D14" stroke-opacity="0.65" stroke-width="0.75"/>
        <rect x="33.8" y="31.5" width="11.2" height="9" rx="0.8" fill="url(#mt_ink)" stroke="url(#mt_gold)" stroke-width="0.95"/>
        <path d="M37 31.8v8.4M41.6 31.8v8.4" stroke="url(#mt_gold)" stroke-width="0.85"/>
        <rect x="44" y="30.8" width="2.4" height="10.4" rx="0.9" fill="url(#mt_gold_hi)"/>
        <ellipse cx="46.5" cy="36" rx="1.4" ry="4.1" fill="url(#mt_jade_hi)" stroke="#23483B" stroke-width="0.5"/>
        <path d="M15 34.8h7.4M24.6 34h7.8" stroke="#FFF9E6" stroke-opacity="0.55" stroke-width="0.65" stroke-linecap="round"/>
      </g>
      <path d="M16 50.4h32" stroke="url(#mt_gold)" stroke-opacity="0.4" stroke-width="0.9" stroke-linecap="round"/>
    </g>`,
  },

  imperial_envoy: {
    tile: "cinnabar",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <rect x="14.6" y="47.4" width="34.8" height="2.4" rx="1.2" fill="#180604" opacity="0.42"/>
      <path d="M33.8 23.6c3.8-2.2 8.2-2.2 12.2.8 1.5 1.1 2.2 2.4 2.4 4" fill="none" stroke="url(#mt_gold_hi)" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M33.8 23.6c3.8-2.2 8.2-2.2 12.2.8 1.5 1.1 2.2 2.4 2.4 4" fill="none" stroke="url(#mt_cinnabar)" stroke-width="1.05" stroke-linecap="round"/>
      <circle cx="48.4" cy="28.6" r="1.45" fill="url(#mt_gold_hi)"/>
      <path d="M47.8 29.8l-1 2.6M49 29.8l1 2.6" stroke="url(#mt_gold)" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M24.2 30.8l2-6.4h11.6l2 6.4Z" fill="url(#mt_gold)"/>
      <path d="M23.6 24.8c-.4-2.7 1.6-4.7 4.2-4.7 1-2.5 2.8-3.9 4.2-3.9s3.2 1.4 4.2 3.9c2.6 0 4.6 2 4.2 4.7Z" fill="url(#mt_gold_hi)"/>
      <path d="M23.6 24.8c-.4-2.7 1.6-4.7 4.2-4.7 1-2.5 2.8-3.9 4.2-3.9v8.6Z" fill="#FFF9E6" opacity="0.22"/>
      <circle cx="32" cy="24.2" r="2.1" fill="#441612" stroke="url(#mt_gold_hi)" stroke-width="0.85"/>
      <path d="M18.6 30.4h26.8l2.6 3.4H16Z" fill="url(#mt_gold_hi)"/>
      <path d="M18.8 30.6h26.4" stroke="#FFF9E6" stroke-opacity="0.72" stroke-width="0.65" stroke-linecap="round"/>
      <rect x="15.5" y="33.8" width="33" height="11.6" rx="1.3" fill="url(#mt_gold)"/>
      <rect x="15.5" y="33.8" width="16.5" height="11.6" rx="1.3" fill="#FFF9E6" opacity="0.16"/>
      <rect x="18.2" y="36.1" width="27.6" height="7" rx="0.9" fill="#441612" stroke="#F8E4AC" stroke-opacity="0.54" stroke-width="0.65"/>
      <path d="M21 39.6h6.4M36.6 39.6H43" stroke="url(#mt_gold_hi)" stroke-width="1" stroke-linecap="round"/>
      <path d="M32 37.1l2.6 2.5-2.6 2.5-2.6-2.5Z" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="39.6" r="0.95" fill="url(#mt_jade_hi)"/>
      <rect x="16.8" y="45.4" width="30.4" height="2.3" rx="0.8" fill="url(#mt_bronze)"/>
      <path d="M19 50.6h26" stroke="url(#mt_gold)" stroke-opacity="0.62" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  grand_navigator: {
    tile: "storm",
    tex: "tx_meridian_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <circle cx="32" cy="30" r="15.8" fill="none" stroke="url(#mt_gold)" stroke-width="1.4"/>
      <ellipse cx="32" cy="30" rx="15.8" ry="5.8" transform="rotate(-24 32 30)" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1"/>
      <ellipse cx="32" cy="30" rx="15.8" ry="5.8" transform="rotate(24 32 30)" fill="none" stroke="url(#mt_silver)" stroke-opacity="0.68" stroke-width="0.85"/>
      <path d="M32 14.2v31.6" stroke="#E8CC88" stroke-opacity="0.3" stroke-width="0.6"/>
      <path d="M32 19.2l2.3 8.5 8.5 2.3-8.5 2.3-2.3 8.5-2.3-8.5-8.5-2.3 8.5-2.3Z" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="30" r="1.9" fill="#FFF9E6"/>
      <path d="M14.5 49.4h35" stroke="url(#mt_gold)" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M22 52.2h20" stroke="#D8B66D" stroke-opacity="0.45" stroke-width="0.75" stroke-linecap="round"/>
    </g>`,
  },

  merchant_junk: {
    tile: "dawn",
    tex: "tx_meridian_light",
    orn: "orn_chart_light",
    svg: `
    <g>
      <path d="M24.8 16.4v24M39.2 20v20.4" stroke="url(#mt_ink)" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M17.2 19.6c4.6-2 9.8-2.4 14.8-1.4l-1.2 17.6H16.2Z" fill="url(#mt_bronze)"/>
      <path d="M34.8 22.8c3.6-1.4 7.6-1.6 11.4-.6l-1 13.6H34.2Z" fill="url(#mt_hemp)"/>
      <g stroke="#4E3516" stroke-opacity="0.5" stroke-width="0.7" stroke-linecap="round">
        <path d="M17 23.2h14.4M16.8 27.4h14.2M16.5 31.6h14.2M34.8 26.2h10.8M34.6 30.4h10.6"/>
      </g>
      <path d="M13.5 39.8c12 1.8 25 1.8 37-1l-4.2 8.2H18.4Z" fill="url(#mt_ink)"/>
      <path d="M17 42.8h30.6" stroke="url(#mt_gold)" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M13 50.2h38" stroke="#3F5F72" stroke-opacity="0.42" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  swift_clipper: {
    tile: "mist",
    tex: "tx_meridian_light",
    orn: "orn_chart_light",
    svg: `
    <g>
      <path d="M29.4 15.6L25.4 40.6M40.2 18.6L36.6 40.6" stroke="url(#mt_ink)" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M29.4 15.6L16.4 37.6h11.6Z" fill="url(#mt_slate)"/>
      <path d="M40.2 18.6L30.2 37.6h11Z" fill="url(#mt_ink)"/>
      <path d="M40.8 21.4l8.8 16.2h-7.2Z" fill="url(#mt_gold)"/>
      <path d="M12 40.6h40l-6.2 6.2H17.6Z" fill="url(#mt_ink)"/>
      <path d="M15.8 43.2h31.8" stroke="url(#mt_silver)" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M13 50h26M42.5 50h8.5" stroke="#3F5F72" stroke-opacity="0.44" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  treasure_carrack: {
    tile: "dusk",
    tex: "tx_meridian_dark",
    orn: "orn_chart_dark",
    svg: `
    <g>
      <path d="M22.2 20v18.8M32.4 14.6v24.2M42.6 20.6v16" stroke="url(#mt_gold)" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M17.2 22.4c3.2-1.2 6.6-1.2 9.6-.2l-.8 13.8H16.6Z" fill="url(#mt_gold)"/>
      <path d="M27.2 17c3.8-1.6 7.8-1.6 11.4-.2l-.8 19.2H26.4Z" fill="url(#mt_gold_hi)"/>
      <path d="M38.6 22.8c2.8-1 5.8-1 8.4 0l-.7 12.2h-8.4Z" fill="url(#mt_bronze)"/>
      <g stroke="#6A4A1E" stroke-opacity="0.52" stroke-width="0.6">
        <path d="M17 26.8h9.2M16.8 31.2h9.2M27 22.4h10.8M26.8 27.4h10.8M26.6 32.4h10.8M38.4 27h8M38.2 31.2h8"/>
      </g>
      <path d="M12.8 38.6h27.8l2-4.2h8.6l-4.6 12.8H18.4Z" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M16.4 42.4h30.8" stroke="#FCF4D8" stroke-opacity="0.7" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M13.5 50.2h37" stroke="#DFC078" stroke-opacity="0.42" stroke-width="0.85" stroke-linecap="round"/>
    </g>`,
  },

  dragon_warship: {
    tile: "spruce",
    tex: "tx_brushed_dark",
    orn: "orn_chart_dark",
    svg: `
    <g>
      <path d="M28.6 15.8v20.6M40.4 19v17.4" stroke="url(#mt_gold)" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M23.4 17.8c4-1.6 8.4-1.4 12.2.4l-1.2 16.4H22.2Z" fill="url(#mt_slate)" stroke="url(#mt_gold)" stroke-width="0.85"/>
      <path d="M36.6 20.8c3.2-1.2 6.6-1 9.6.4l-1 13.4H35.8Z" fill="url(#mt_ink)" stroke="url(#mt_gold)" stroke-width="0.8"/>
      <path d="M13.4 37.8c2.6-4.2 3.8-8.2 1.8-11 4.4 1 7.2 4.2 8.2 9.4h27.4l-4.2 10.6H18.4Z" fill="url(#mt_ink)" stroke="url(#mt_gold_hi)" stroke-width="1" stroke-linejoin="round"/>
      <path d="M20.2 40.6h26.8" stroke="url(#mt_gold_hi)" stroke-width="1.1" stroke-linecap="round"/>
      <g fill="#FCF4D8">
        <circle cx="24.2" cy="43.6" r="0.85"/>
        <circle cx="30.2" cy="43.6" r="0.85"/>
        <circle cx="36.2" cy="43.6" r="0.85"/>
        <circle cx="42.2" cy="43.6" r="0.85"/>
      </g>
      <path d="M13.5 50.2h37" stroke="#85B5A2" stroke-opacity="0.45" stroke-width="0.9" stroke-linecap="round"/>
    </g>`,
  },

  tradewind: {
    tile: "dawn",
    tex: "tx_meridian_light",
    orn: "orn_chart_light",
    svg: `
    <g>
      <circle cx="44.2" cy="17.4" r="4" fill="url(#mt_gold)"/>
      <circle cx="44.2" cy="17.4" r="6.2" fill="none" stroke="#B68B3A" stroke-opacity="0.34" stroke-width="0.6"/>
      <g fill="none" stroke-linecap="round">
        <path d="M13.5 27.6c6-2.8 12.2-2.8 18.2 0s12 2.8 17.5-.2" stroke="url(#mt_ink)" stroke-width="1.65"/>
        <path d="M13.5 34.8c6-2.8 12.2-2.8 18.2 0s12 2.8 17.5-.2" stroke="url(#mt_jade)" stroke-width="1.65"/>
        <path d="M15.8 41.8c5.2-2.4 10.6-2.4 16 0s10.6 2.4 16 0" stroke="url(#mt_bronze)" stroke-width="1.4"/>
        <path d="M13.5 48.6h37" stroke="#3F5F72" stroke-opacity="0.36" stroke-width="0.85"/>
      </g>
      <path d="M46.4 25.6l3.4 1.8-2.8 2.4" fill="none" stroke="url(#mt_ink)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
  },

  monsoon: {
    tile: "storm",
    tex: "tx_brushed_dark",
    orn: "orn_chart_dark",
    svg: `
    <g>
      <g fill="none" stroke-linecap="round">
        <path d="M14.5 22.4c5.8-4 14-4.2 21.6-1 5.4 2.2 9.2 1.6 12.2-1.2" stroke="url(#mt_silver)" stroke-width="1.55"/>
        <path d="M13.5 31.4c7.2-4.2 16-4.2 24.2-1 5 1.9 9 1.5 12.2-1.2" stroke="url(#mt_silver)" stroke-opacity="0.68" stroke-width="1.3"/>
        <path d="M16 42.2c7-3 14.8-3 22.4-.4 4 1.3 7.6 1.1 10.6-.8" stroke="#7A96A6" stroke-opacity="0.56" stroke-width="1.15"/>
      </g>
      <path d="M37.2 15.6L25.2 32.2h8.4l-5.4 16 15.2-19.6h-8.4Z" fill="#060B0F" opacity="0.46" transform="translate(0 1.4)"/>
      <path d="M37.2 14.6L25.2 31.2h8.4l-5.4 16 15.2-19.6h-8.4Z" fill="url(#mt_gold_hi)"/>
      <path d="M37.2 14.6L25.2 31.2h4l8-16.6Z" fill="#FFF9E6" opacity="0.42"/>
    </g>`,
  },

  imperial: {
    tile: "washi",
    tex: "tx_linen_light",
    orn: "orn_chart_light",
    svg: `
    <g>
      <rect x="24.2" y="18.2" width="2.2" height="6.8" fill="url(#mt_cinnabar)"/>
      <rect x="37.6" y="18.2" width="2.2" height="6.8" fill="url(#mt_cinnabar)"/>
      <rect x="28.4" y="19.6" width="7.2" height="4.4" rx="0.5" fill="url(#mt_gold_hi)" stroke="#7A561E" stroke-width="0.55"/>
      <rect x="19.6" y="26.2" width="3" height="22" fill="url(#mt_cinnabar)"/>
      <rect x="41.4" y="26.2" width="3" height="22" fill="url(#mt_cinnabar)"/>
      <rect x="18.6" y="45.8" width="5" height="2.6" rx="0.6" fill="url(#mt_gold)"/>
      <rect x="40.4" y="45.8" width="5" height="2.6" rx="0.6" fill="url(#mt_gold)"/>
      <rect x="22.6" y="27.4" width="18.8" height="2.2" fill="url(#mt_gold)"/>
      <path d="M27.8 29.6h8.4v15.8L32 42l-4.2 3.4Z" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.65" stroke-linejoin="round"/>
      <path d="M29.6 31.4v9.4M34.4 31.4v9.4" stroke="#F8E4AC" stroke-opacity="0.55" stroke-width="0.55"/>
      <path d="M32 33.2l2.1 2.8-2.1 2.8-2.1-2.8Z" fill="url(#mt_gold_hi)"/>
      <path d="M21.2 14.6c3.6 1.7 7.2 2.3 10.8 2.3s7.2-.6 10.8-2.3l-1.3 3.4c-3 1.1-6.3 1.5-9.5 1.5s-6.5-.4-9.5-1.5Z" fill="url(#mt_bronze)"/>
      <path d="M13.6 22c5.4 2 11.8 2.8 18.4 2.8s13-.8 18.4-2.8l-1.5 3.3c-5 1.7-10.8 2.3-16.9 2.3s-11.9-.6-16.9-2.3Z" fill="url(#mt_bronze)"/>
      <path d="M22.2 16.4c3.2 1.1 6.5 1.6 9.8 1.6s6.6-.5 9.8-1.6M15.4 23.8c5.2 1.4 10.8 2 16.6 2s11.4-.6 16.6-2" fill="none" stroke="#FCF4D8" stroke-opacity="0.55" stroke-width="0.6" stroke-linecap="round"/>
      <path d="M15 48.6h34" stroke="url(#mt_bronze)" stroke-width="1.45" stroke-linecap="round"/>
    </g>`,
  },

  black_tide: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_chart_dark",
    svg: `
    <g>
      <path d="M35.2 15.2a7 7 0 1 0 5 11.8 5.5 5.5 0 1 1-5-11.8Z" fill="url(#mt_gold_hi)"/>
      <path d="M12.5 43.2V31.6c4.2-.8 8.4.4 11.4 3.4 2.4 2.4 3.8 5.2 4.6 8.2Z" fill="url(#mt_sapphire)"/>
      <path d="M12.5 31.6c4.2-.8 8.4.4 11.4 3.4 2.2 2.2 3.5 4.8 4.3 7.6" fill="none" stroke="#A6C8DA" stroke-opacity="0.45" stroke-width="0.7" stroke-linecap="round"/>
      <path d="M51.5 43.2V28.4c-4.8-.6-9.4 1.2-12.4 4.8-2.2 2.7-3.4 6-4.2 10Z" fill="url(#mt_slate)"/>
      <path d="M51.5 28.4c-4.8-.6-9.4 1.2-12.4 4.8-2 2.5-3.2 5.4-4 9.2" fill="none" stroke="#E8CC88" stroke-opacity="0.38" stroke-width="0.7" stroke-linecap="round"/>
      <circle cx="32" cy="40.4" r="3.4" fill="url(#mt_gold)" opacity="0.22"/>
      <circle cx="32" cy="40.4" r="1.4" fill="url(#mt_gold_hi)"/>
      <path d="M12.5 43.4h39" stroke="#85A2B0" stroke-opacity="0.52" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M23.6 46.8h16.8M27.4 49.8h9.2" stroke="url(#mt_gold_hi)" stroke-opacity="0.72" stroke-width="1.05" stroke-linecap="round"/>
    </g>`,
  },

  floating_wreck: {
    tile: "mist",
    tex: "tx_meridian_light",
    svg: `
    <g>
      <path d="M19.8 43.8l7.6-24 2.2.7-4.8 15.2 5.8-4 1.1 1.6-7.8 5.4-1.6 5.1Z" fill="url(#mt_ink)"/>
      <path d="M27 23.4l10.6 4.4-11.6 6.2Z" fill="url(#mt_hemp)" opacity="0.86"/>
      <path d="M34.2 35.6l8.4-3.6 6.2 4.2-8.4 3.8Z" fill="url(#mt_bronze)"/>
      <path d="M34.2 35.6l6.2 4.4v5.1c-2.2.4-4.2.5-6.2.4Z" fill="url(#mt_ink)"/>
      <path d="M40.4 40l8.4-3.8v7.6c-2.8.2-5.6.6-8.4 1.3Z" fill="url(#mt_slate)"/>
      <path d="M38.4 33.8l6 4" stroke="#F8E4AC" stroke-opacity="0.72" stroke-width="0.75"/>
      <path d="M13 44.6c4.8-1.8 9.6-1.8 14.4 0s9.6 1.8 14.4 0 6.2-1.4 9.2-.4" fill="none" stroke="url(#mt_ink)" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M17.5 48.8c4.4-1.4 8.8-1.4 13.2 0s8.8 1.4 13.2 0" fill="none" stroke="#3F5F72" stroke-opacity="0.44" stroke-width="0.9" stroke-linecap="round"/>
    </g>`,
  },

  wandering_antiquarian: {
    tile: "spruce",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M27.6 16.2h8.8l-1.4 6c5.2 3.2 8 8 7 15-.8 5-3.2 8.8-5.2 11.4H27.2c-2-2.6-4.4-6.4-5.2-11.4-1-7 1.8-11.8 7-15Z" fill="#06120F" opacity="0.44" transform="translate(0 1.4)"/>
      <path d="M27.6 15.6h8.8l-1.4 6c5.2 3.2 8 8 7 15-.8 5-3.2 8.8-5.2 11.4H27.2c-2-2.6-4.4-6.4-5.2-11.4-1-7 1.8-11.8 7-15Z" fill="url(#mt_jade_hi)"/>
      <path d="M27.6 15.6H32V48h-4.8c-2-2.6-4.4-6.4-5.2-11.4-1-7 1.8-11.8 7-15Z" fill="#FFFFFF" opacity="0.22"/>
      <rect x="26.4" y="14.2" width="11.2" height="2.2" rx="1" fill="url(#mt_gold)"/>
      <rect x="26.4" y="47.8" width="11.2" height="2.2" rx="0.8" fill="url(#mt_gold)"/>
      <path d="M22.8 31.2h18.4M22.4 34.4h19.2" stroke="url(#mt_gold)" stroke-width="0.9"/>
      <path d="M28.8 32.8l3.2-3 3.2 3-3.2 3Z" fill="none" stroke="#2D5747" stroke-width="0.85"/>
      <circle cx="32" cy="32.8" r="1.15" fill="url(#mt_gold_hi)"/>
    </g>`,
  },

  pirate_toll: {
    tile: "cinnabar",
    tex: "tx_brushed_dark",
    svg: `
    <g>
      <g transform="rotate(-32 32 32)">
        <rect x="12" y="25.6" width="17.6" height="12.8" rx="6.4" fill="none" stroke="url(#mt_gold)" stroke-width="3.2"/>
        <rect x="34.4" y="25.6" width="17.6" height="12.8" rx="6.4" fill="none" stroke="url(#mt_gold)" stroke-width="3.2"/>
        <rect x="23.2" y="27" width="17.6" height="10" rx="5" fill="none" stroke="url(#mt_silver)" stroke-width="2.9"/>
        <path d="M22.2 25.6h1a6.4 6.4 0 0 1 6.4 6.4v.8" fill="none" stroke="url(#mt_gold)" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M41.8 38.4h-1a6.4 6.4 0 0 1-6.4-6.4v-.8" fill="none" stroke="url(#mt_gold)" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M16.8 26.6h6M41.2 26.6h6M29.8 27.8h4.4" stroke="#FFF9E6" stroke-opacity="0.5" stroke-width="0.65" stroke-linecap="round"/>
      </g>
      <path d="M16 49.4h32" stroke="#E8CC88" stroke-opacity="0.4" stroke-width="0.9" stroke-linecap="round"/>
    </g>`,
  },

  sudden_squall: {
    tile: "storm",
    tex: "tx_brushed_dark",
    svg: `
    <g>
      <g stroke="#B8C9D2" stroke-opacity="0.46" stroke-width="0.85" stroke-linecap="round">
        <path d="M18.5 13.8l-3.8 8.4M27.8 13.4l-3.8 8.4M37.4 13.6l-3.8 8.4M47 14.2l-3.8 8.4"/>
      </g>
      <path d="M13 46.2c2.8-11.8 11.2-21 23-21.6 7.8-.4 13.2 3.8 13.6 10 .4 5.2-3.5 9.2-8.4 8.8-4.2-.4-6.8-3.5-5.8-7.2 1-3.1 4.4-4.2 6.8-2.3-2-3.8-7.2-4.6-10.8-1.4-4.3 3.7-5.7 9.5-3.2 13.7Z" fill="url(#mt_silver)"/>
      <path d="M16.5 45c2.8-9.5 10-16.8 19.6-17.5 5.4-.4 9.6 1.9 11.2 5.8" fill="none" stroke="#FFFFFF" stroke-opacity="0.76" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M20.4 45c2.3-7.2 7.8-12.8 15.4-13.6 4-.4 7.4 1.2 8.8 4" fill="none" stroke="#182731" stroke-opacity="0.44" stroke-width="0.8" stroke-linecap="round"/>
      <path d="M13 49.2h38" stroke="url(#mt_gold)" stroke-width="1.3" stroke-linecap="round"/>
    </g>`,
  },

  guild_auction: {
    tile: "plum",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M19.5 43.8h25l2.8 2.8H16.7Z" fill="url(#mt_gold_hi)"/>
      <rect x="16.7" y="46.6" width="30.6" height="2.8" rx="0.9" fill="url(#mt_gold)"/>
      <path d="M21 48h22" stroke="#5A2018" stroke-opacity="0.52" stroke-width="0.7" stroke-linecap="round"/>
      <path d="M14.2 45.6a6.5 6.5 0 0 1 0-4.8M49.8 45.6a6.5 6.5 0 0 0 0-4.8" fill="none" stroke="url(#mt_gold_hi)" stroke-opacity="0.52" stroke-width="0.95" stroke-linecap="round"/>
      <g transform="rotate(30 28.5 25.5)">
        <path d="M32.7 24.1h18.6a1.4 1.4 0 0 1 0 2.8H32.7Z" fill="url(#mt_gold)"/>
        <path d="M34.5 24.9h15.6" stroke="#FFF9E6" stroke-opacity="0.52" stroke-width="0.55" stroke-linecap="round"/>
        <circle cx="51.7" cy="25.5" r="1.85" fill="url(#mt_gold_hi)"/>
        <rect x="32.5" y="23.3" width="2.2" height="4.4" rx="0.6" fill="url(#mt_cinnabar)"/>
        <rect x="24.1" y="17.9" width="8.8" height="15.2" rx="1.6" fill="url(#mt_ivory)"/>
        <rect x="24.1" y="22.9" width="8.8" height="5.2" fill="url(#mt_cinnabar)"/>
        <path d="M24.1 22.9h8.8M24.1 28.1h8.8" stroke="url(#mt_gold_hi)" stroke-width="0.75"/>
        <rect x="23.1" y="15.9" width="10.8" height="2.4" rx="1" fill="url(#mt_gold_hi)"/>
        <rect x="23.1" y="32.7" width="10.8" height="2.4" rx="1" fill="url(#mt_gold)"/>
      </g>
    </g>`,
  },

  silk_wind: {
    tile: "plum",
    tex: "tx_twill_dark",
    svg: `
    <g>
      <path d="M14 21.4h20M26 44.6h24" stroke="#E8CC88" stroke-opacity="0.42" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M13.5 37.2C20.2 26 29 21.4 36.6 27.6c5.2 4.2 9.4 3.4 13.8-3.4v10c-4.6 6.8-9.8 7.8-15.8 3-6.4-5.2-13-2.6-21.1 7.6Z" fill="url(#mt_cinnabar)"/>
      <path d="M13.5 37.2C20.2 26 29 21.4 36.6 27.6c5.2 4.2 9.4 3.4 13.8-3.4" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M13.5 44.8c8.1-10.2 14.7-12.8 21.1-7.6 6 4.8 11.2 3.8 15.8-3" fill="none" stroke="url(#mt_gold)" stroke-opacity="0.65" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M46.2 22.2l4.2 1.8-2.2 4.2" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
  },

  favorable_tides: {
    tile: "celadon",
    tex: "tx_brushed_light",
    svg: `
    <g>
      <path d="M32 13.4l8.2 8.8h-4.6v5.8h-7.2v-5.8h-4.6Z" fill="url(#mt_gold)" stroke="#8A6320" stroke-opacity="0.46" stroke-width="0.65" stroke-linejoin="round"/>
      <path d="M32 13.4V28h-3.6v-5.8h-4.6Z" fill="#FFF9E6" opacity="0.32"/>
      <g fill="none" stroke-linecap="round">
        <path d="M14.2 38.6a23 23 0 0 1 35.6 0" stroke="url(#mt_ink)" stroke-width="1.7"/>
        <path d="M18.4 43.8a17.5 17.5 0 0 1 27.2 0" stroke="url(#mt_jade)" stroke-width="1.7"/>
        <path d="M22.8 48.8a12 12 0 0 1 18.4 0" stroke="url(#mt_bronze)" stroke-width="1.6"/>
      </g>
    </g>`,
  },

  merchant_charm: {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <path d="M32 12a8.2 8.2 0 1 0 0 16.4A8.2 8.2 0 1 0 32 12Zm-2.4 5.8h4.8v4.8h-4.8Z" fill="url(#mt_gold)" fill-rule="evenodd"/>
      <circle cx="32" cy="20.2" r="6.2" fill="none" stroke="#FFF9E6" stroke-opacity="0.52" stroke-width="0.55"/>
      <path d="M32 28.4v2.6" stroke="url(#mt_cinnabar)" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="23.4" cy="37.2" r="2.5" fill="none" stroke="url(#mt_cinnabar)" stroke-width="1.45"/>
      <circle cx="40.6" cy="37.2" r="2.5" fill="none" stroke="url(#mt_cinnabar)" stroke-width="1.45"/>
      <path d="M32 30.8l7.2 6.4-7.2 6.4-7.2-6.4Z" fill="none" stroke="url(#mt_cinnabar)" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M28.4 34l7.2 6.4M35.6 34l-7.2 6.4" stroke="url(#mt_cinnabar)" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M32 35l2.3 2.2-2.3 2.2-2.3-2.2Z" fill="url(#mt_gold_hi)" stroke="#7A2218" stroke-width="0.45"/>
      <rect x="29.8" y="43.6" width="4.4" height="2.2" rx="0.9" fill="url(#mt_gold)"/>
      <g stroke="url(#mt_cinnabar)" stroke-width="1.15" stroke-linecap="round">
        <path d="M30.4 45.8l-1.4 6M32 45.8v6.4M33.6 45.8l1.4 6"/>
      </g>
    </g>`,
  },

  artisan_inspiration: {
    tile: "ochre",
    tex: "tx_linen_light",
    svg: `
    <g>
      <path d="M32 12l2.1 6.4 6.4 2.1-6.4 2.1L32 29l-2.1-6.4-6.4-2.1 6.4-2.1Z" fill="url(#mt_cinnabar)"/>
      <path d="M32 15.4l1.1 3.9 3.9 1.2-3.9 1.2-1.1 3.9-1.1-3.9-3.9-1.2 3.9-1.2Z" fill="url(#mt_gold_hi)"/>
      <path d="M26.2 36.8L32 28.4l5.8 8.4-2.2 9.4h-7.2Z" fill="url(#mt_ink)"/>
      <path d="M26.2 36.8L32 28.4v17.8h-3.6Z" fill="#6E8694" opacity="0.22"/>
      <path d="M32 28.4v9.6" stroke="#F8E4AC" stroke-opacity="0.7" stroke-width="0.7"/>
      <circle cx="32" cy="39" r="1.4" fill="url(#mt_gold_hi)"/>
      <rect x="27.4" y="46.2" width="9.2" height="3.6" rx="1" fill="url(#mt_bronze)"/>
    </g>`,
  },

  emergency_loan: {
    tile: "linen",
    tex: "tx_linen_light",
    svg: `
    <g>
      <rect x="19" y="13.6" width="26" height="22.4" rx="1.8" fill="url(#mt_ivory)" stroke="url(#mt_ink)" stroke-width="1.1"/>
      <path d="M23.2 19.2h10.8M23.2 23.4h9.2M23.2 27.4h13.5" stroke="url(#mt_ink)" stroke-opacity="0.58" stroke-width="0.95" stroke-linecap="round"/>
      <rect x="36.4" y="17.2" width="5" height="5" rx="0.5" fill="url(#mt_cinnabar)"/>
      <ellipse cx="32" cy="35.6" rx="8.8" ry="5" fill="url(#mt_gold_hi)" stroke="#5E4018" stroke-width="0.8"/>
      <path d="M14.2 35c4.4 2.1 10.6 3 17.8 3s13.4-.9 17.8-3l-4.6 12.2c-4.2 1.8-9.2 2.4-13.2 2.4s-9-.6-13.2-2.4Z" fill="url(#mt_gold)" stroke="#5E4018" stroke-width="0.85" stroke-linejoin="round"/>
      <path d="M14.2 35c4.4 2.1 10.6 3 17.8 3v11.6c-4 0-9-.6-13.2-2.4Z" fill="#FFF9E6" opacity="0.24"/>
      <path d="M20.6 42.6c3.6.9 7.6 1.3 11.4 1.3s7.8-.4 11.4-1.3" fill="none" stroke="#5E4018" stroke-opacity="0.48" stroke-width="0.75"/>
    </g>`,
  },

  tax_shelter: {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <rect x="17.8" y="15.4" width="28.4" height="33.2" rx="1.2" fill="url(#mt_ivory)" stroke="url(#mt_bronze)" stroke-width="0.95"/>
      <rect x="15.2" y="13.8" width="33.6" height="3.2" rx="1.4" fill="url(#mt_ink)"/>
      <rect x="15.2" y="47" width="33.6" height="3.2" rx="1.4" fill="url(#mt_ink)"/>
      <g fill="url(#mt_gold)">
        <circle cx="14.6" cy="15.4" r="1.4"/>
        <circle cx="49.4" cy="15.4" r="1.4"/>
        <circle cx="14.6" cy="48.6" r="1.4"/>
        <circle cx="49.4" cy="48.6" r="1.4"/>
      </g>
      <path d="M23 22.8h18M23 26.8h12.4" stroke="#4D5C63" stroke-opacity="0.45" stroke-width="0.95" stroke-linecap="round"/>
      <rect x="26" y="31.2" width="12" height="12" rx="1.2" fill="url(#mt_cinnabar)"/>
      <rect x="27.8" y="33" width="8.4" height="8.4" rx="0.6" fill="none" stroke="#FCF4D8" stroke-opacity="0.72" stroke-width="0.75"/>
      <path d="M29.4 37.2l2 2 3.8-4.2" fill="none" stroke="#FFF9E6" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
  },

  hemp_monopoly: {
    tile: "ochre",
    tex: "tx_linen_light",
    svg: `
    <g>
      <rect x="22" y="16" width="20" height="13" rx="2.4" fill="url(#mt_hemp)" stroke="#6B4D24" stroke-opacity="0.45" stroke-width="0.75"/>
      <rect x="13.5" y="32" width="17.5" height="13.6" rx="2.4" fill="url(#mt_hemp)" stroke="#6B4D24" stroke-opacity="0.45" stroke-width="0.75"/>
      <rect x="33" y="32" width="17.5" height="13.6" rx="2.4" fill="url(#mt_bronze)" stroke="#5A3F1A" stroke-opacity="0.45" stroke-width="0.75"/>
      <rect x="29.8" y="16" width="4.4" height="13" fill="url(#mt_ink)"/>
      <rect x="20" y="32" width="4.4" height="13.6" fill="url(#mt_ink)"/>
      <rect x="39.6" y="32" width="4.4" height="13.6" fill="url(#mt_ink)"/>
      <path d="M32 26.8l4.2 3.8-4.2 3.8-4.2-3.8Z" fill="url(#mt_gold_hi)" stroke="#5A3F14" stroke-width="0.75"/>
      <circle cx="32" cy="30.6" r="1.1" fill="#5A3F14"/>
    </g>`,
  },

  master_apprentice: {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <circle cx="25.5" cy="32" r="11.5" fill="none" stroke="url(#mt_ink)" stroke-width="2.7"/>
      <circle cx="39.5" cy="32" r="9" fill="none" stroke="url(#mt_gold)" stroke-width="2.5"/>
      <circle cx="39.5" cy="32" r="9" fill="none" stroke="#FFF9E6" stroke-opacity="0.38" stroke-width="0.55"/>
      <path d="M31.25 22.04A11.5 11.5 0 0 1 36.55 28.83" fill="none" stroke="url(#mt_ink)" stroke-width="2.7" stroke-linecap="round"/>
      <path d="M33.2 29.8l2.2 2.2-2.2 2.2-2.2-2.2Z" fill="url(#mt_cinnabar)"/>
    </g>`,
  },

  golden_manifest: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <rect x="18.2" y="13.6" width="27.6" height="36.8" rx="2.2" fill="url(#mt_gold)"/>
      <rect x="20.4" y="15.8" width="23.2" height="32.4" rx="1.2" fill="#17242E"/>
      <g stroke="url(#mt_gold_hi)" stroke-linecap="round">
        <path d="M24.6 22h14.8" stroke-width="1.3"/>
        <path d="M24.6 26.8h14.8" stroke-opacity="0.7" stroke-width="0.95"/>
        <path d="M24.6 31.4h10.2" stroke-opacity="0.56" stroke-width="0.95"/>
      </g>
      <path d="M32 36l4.8 4.6-4.8 4.6-4.8-4.6Z" fill="url(#mt_gold_hi)"/>
      <path d="M32 38.2l2.2 2.4-2.2 2.4-2.2-2.4Z" fill="#17242E"/>
      <circle cx="32" cy="40.6" r="0.95" fill="#FFF9E6"/>
    </g>`,
  },

  smugglers_hold: {
    tile: "indigo",
    tex: "tx_meridian_dark",
    svg: `
    <g>
      <path d="M13 21h38l-6 24H19Z" fill="url(#mt_slate)" stroke="url(#mt_silver)" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M15.5 31h33" stroke="url(#mt_silver)" stroke-opacity="0.68" stroke-width="1"/>
      <path d="M17 37h30" stroke="url(#mt_gold_hi)" stroke-width="1.15" stroke-dasharray="2.4 1.9"/>
      <path d="M17.8 38h28.4l-1.5 6.1H19.3Z" fill="url(#mt_gold)"/>
      <rect x="23.4" y="23.8" width="7.2" height="4.4" rx="0.4" fill="#142029" stroke="#A8B9C2" stroke-opacity="0.55" stroke-width="0.7"/>
      <rect x="33.4" y="23.8" width="7.2" height="4.4" rx="0.4" fill="#142029" stroke="#A8B9C2" stroke-opacity="0.55" stroke-width="0.7"/>
      <path d="M32 39.2l2 1.9-2 1.9-2-1.9Z" fill="#142029"/>
    </g>`,
  },

  bulk_hauler: {
    tile: "linen",
    tex: "tx_meridian_light",
    svg: `
    <g>
      <path d="M27.4 12.6v38.8M36.6 12.6v38.8" stroke="url(#mt_ink)" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M32 12.6v6.4M32 45v6.4" stroke="url(#mt_bronze)" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="22" y="19" width="20" height="26" rx="10" fill="url(#mt_bronze)" stroke="url(#mt_ink)" stroke-width="1.1"/>
      <rect x="24.6" y="21.6" width="14.8" height="20.8" rx="7.4" fill="none" stroke="#FFF9E6" stroke-opacity="0.46" stroke-width="0.6"/>
      <circle cx="32" cy="27.4" r="3.9" fill="url(#mt_ink)"/>
      <circle cx="32" cy="27.4" r="1.4" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="36.6" r="3.9" fill="url(#mt_ink)"/>
      <circle cx="32" cy="36.6" r="1.4" fill="url(#mt_gold_hi)"/>
    </g>`,
  },

  artisans_workshop: {
    tile: "washi",
    tex: "tx_meridian_light",
    svg: `
    <g>
      <g stroke="#7A6548" stroke-opacity="0.52" stroke-width="0.65">
        <path d="M23.5 19.2v14.5M27.8 19.2v14.5M32 19.2v14.5M36.2 19.2v14.5M40.5 19.2v14.5"/>
      </g>
      <rect x="19.6" y="33.4" width="24.8" height="11.2" fill="url(#mt_cinnabar)"/>
      <path d="M21.4 37h21.2M21.4 40.6h21.2" stroke="#F8E4AC" stroke-opacity="0.58" stroke-width="0.65"/>
      <rect x="19.6" y="27.6" width="24.8" height="3.8" fill="url(#mt_gold)" stroke="#6A4A1E" stroke-width="0.65"/>
      <rect x="16.4" y="14.6" width="3.2" height="34.8" rx="0.6" fill="url(#mt_ink)"/>
      <rect x="44.4" y="14.6" width="3.2" height="34.8" rx="0.6" fill="url(#mt_ink)"/>
      <rect x="15" y="16.2" width="34" height="3" rx="0.8" fill="url(#mt_bronze)"/>
      <rect x="15" y="44.6" width="34" height="3" rx="0.8" fill="url(#mt_bronze)"/>
    </g>`,
  },

  tax_evasion: {
    tile: "cinnabar",
    tex: "tx_brushed_dark",
    svg: `
    <g>
      <rect x="16.2" y="14.2" width="22.4" height="31.4" rx="2" fill="url(#mt_ink)" stroke="#8B9CA6" stroke-opacity="0.42" stroke-width="0.9"/>
      <path d="M20.2 14.2v31.4" stroke="#8B9CA6" stroke-opacity="0.34" stroke-width="0.8"/>
      <rect x="25.4" y="18.2" width="22.4" height="31.8" rx="2" fill="url(#mt_gold)"/>
      <rect x="27.4" y="20.2" width="18.4" height="27.8" rx="1.2" fill="#2A110E"/>
      <path d="M30.4 20.2V48" stroke="url(#mt_gold)" stroke-width="0.85"/>
      <path d="M33.4 26.2h8.8M33.4 30.8h8.8M33.4 35.4h6" stroke="#F8E4AC" stroke-opacity="0.72" stroke-width="0.95" stroke-linecap="round"/>
      <circle cx="41" cy="42" r="2" fill="url(#mt_gold_hi)"/>
    </g>`,
  },

  silk_monopoly: {
    tile: "plum",
    tex: "tx_twill_dark",
    svg: `
    <g>
      <rect x="21.5" y="15.4" width="21" height="10.8" rx="3" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.9"/>
      <rect x="13.5" y="30.2" width="18" height="12" rx="3" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.9"/>
      <rect x="32.5" y="30.2" width="18" height="12" rx="3" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.9"/>
      <g stroke="#F8E4AC" stroke-opacity="0.72" stroke-width="0.85">
        <path d="M26.5 16v9.6M37.5 16v9.6M18 30.8v10.8M27 30.8v10.8M37 30.8v10.8M46 30.8v10.8"/>
      </g>
      <path d="M32 24.4l4.4 4-4.4 4-4.4-4Z" fill="url(#mt_gold_hi)" stroke="#5A150D" stroke-width="0.7"/>
      <circle cx="32" cy="28.4" r="1.1" fill="#5A150D"/>
      <path d="M14.5 46.8h35" stroke="url(#mt_gold)" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M22.5 49.8h19" stroke="#E8CC88" stroke-opacity="0.48" stroke-width="0.85" stroke-linecap="round"/>
    </g>`,
  },

  brokers_network: {
    tile: "indigo",
    tex: "tx_meridian_dark",
    orn: "orn_chart_dark",
    svg: `
    <g>
      <g stroke="url(#mt_gold)" fill="none">
        <polygon points="32,14.8 46.9,23.4 46.9,40.6 32,49.2 17.1,40.6 17.1,23.4" stroke-opacity="0.72" stroke-width="1.05"/>
        <path d="M32 14.8v34.4M17.1 23.4L46.9 40.6M46.9 23.4L17.1 40.6" stroke-opacity="0.42" stroke-width="0.85"/>
      </g>
      <g fill="url(#mt_gold_hi)" stroke="#142029" stroke-width="0.95">
        <circle cx="32" cy="14.8" r="2.65"/>
        <circle cx="46.9" cy="23.4" r="2.65"/>
        <circle cx="46.9" cy="40.6" r="2.65"/>
        <circle cx="32" cy="49.2" r="2.65"/>
        <circle cx="17.1" cy="40.6" r="2.65"/>
        <circle cx="17.1" cy="23.4" r="2.65"/>
      </g>
      <path d="M32 26.8l5.2 5.2-5.2 5.2-5.2-5.2Z" fill="url(#mt_gold_hi)" stroke="#142029" stroke-width="1"/>
      <circle cx="32" cy="32" r="1.4" fill="#142029"/>
    </g>`,
  },

  salvage_crane: {
    tile: "mist",
    tex: "tx_meridian_light",
    svg: `
    <g>
      <path d="M20 38L32 22" stroke="url(#mt_bronze)" stroke-width="1.45" stroke-linecap="round"/>
      <path d="M14.5 48.6h18" stroke="url(#mt_ink)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M20 48.6V28L44 16" fill="none" stroke="url(#mt_ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 18.6v14.8" stroke="url(#mt_ink)" stroke-width="1.25"/>
      <path d="M44 33.4v4.4a4.6 4.6 0 1 1-4.6 4.6" fill="none" stroke="url(#mt_bronze)" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="20" cy="28" r="2.4" fill="url(#mt_gold)" stroke="#1B272E" stroke-width="0.9"/>
      <circle cx="44" cy="16" r="2.5" fill="url(#mt_gold)" stroke="#1B272E" stroke-width="0.9"/>
      <circle cx="44" cy="33.8" r="1.55" fill="url(#mt_ink)"/>
    </g>`,
  },

  overdrive_engine: {
    tile: "dusk",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M32.81,32.30L32.38,32.98L33.83,35.05L32.71,36.25L30.54,34.96L29.30,35.81L28.59,36.19L28.80,38.70L27.24,39.18L26.00,36.98L24.50,37.10L23.70,37.07L22.62,39.35L21.03,38.99L21.06,36.46L19.70,35.81L19.02,35.38L16.95,36.83L15.75,35.71L17.04,33.54L16.19,32.30L15.81,31.59L13.30,31.80L12.82,30.24L15.02,29.00L14.90,27.50L14.93,26.70L12.65,25.62L13.01,24.03L15.54,24.06L16.19,22.70L16.62,22.02L15.17,19.95L16.29,18.75L18.46,20.04L19.70,19.19L20.41,18.81L20.20,16.30L21.76,15.82L23.00,18.02L24.50,17.90L25.30,17.93L26.38,15.65L27.97,16.01L27.94,18.54L29.30,19.19L29.98,19.62L32.05,18.17L33.25,19.29L31.96,21.46L32.81,22.70L33.19,23.41L35.70,23.20L36.18,24.76L33.98,26.00L34.10,27.50L34.07,28.30L36.35,29.38L35.99,30.97L33.46,30.94Z" fill="url(#mt_gold)"/>
      <circle cx="24.5" cy="27.5" r="7.2" fill="#182229"/>
      <path d="M17.5 27.5h14M24.5 20.5v14M19.5 22.5l10 10M29.5 22.5l-10 10" stroke="url(#mt_gold)" stroke-width="1.2"/>
      <circle cx="24.5" cy="27.5" r="3.2" fill="#182229" stroke="url(#mt_gold_hi)" stroke-width="1.15"/>
      <circle cx="24.5" cy="27.5" r="1.2" fill="url(#mt_cinnabar)"/>
      <path d="M33.71,37.02L34.01,36.28L32.47,34.51L33.53,33.11L35.64,34.13L36.89,33.30L37.63,32.98L37.79,30.64L39.53,30.40L40.30,32.62L41.78,32.91L42.52,33.21L44.29,31.67L45.69,32.73L44.67,34.84L45.50,36.09L45.82,36.83L48.16,36.99L48.40,38.73L46.18,39.50L45.89,40.98L45.59,41.72L47.13,43.49L46.07,44.89L43.96,43.87L42.71,44.70L41.97,45.02L41.81,47.36L40.07,47.60L39.30,45.38L37.82,45.09L37.08,44.79L35.31,46.33L33.91,45.27L34.93,43.16L34.10,41.91L33.78,41.17L31.44,41.01L31.20,39.27L33.42,38.50Z" fill="url(#mt_silver)"/>
      <circle cx="39.8" cy="39" r="4.6" fill="#182229"/>
      <path d="M35.4 39h8.8M39.8 34.6v8.8" stroke="url(#mt_silver)" stroke-width="1.05"/>
      <circle cx="39.8" cy="39" r="2.2" fill="#182229" stroke="url(#mt_gold_hi)" stroke-width="1"/>
    </g>`,
  },

  brass_sextant: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M17.5 41.1A29 29 0 0 0 46.5 41.1" fill="none" stroke="url(#mt_gold)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M20 42.3A26.2 26.2 0 0 0 44 42.3" fill="none" stroke="#17242E" stroke-width="0.95" stroke-dasharray="1.1 2.1"/>
      <path d="M22.8 32h18.4" stroke="url(#mt_gold)" stroke-width="1.5"/>
      <path d="M32 16L17.5 41.1M32 16l14.5 25.1" fill="none" stroke="url(#mt_gold)" stroke-width="1.65" stroke-linecap="round"/>
      <path d="M32 16l5 28.5" stroke="url(#mt_gold_hi)" stroke-width="1.45" stroke-linecap="round"/>
      <circle cx="37" cy="44.5" r="1.4" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="16" r="3.4" fill="url(#mt_gold_hi)" stroke="#17242E" stroke-width="1"/>
      <circle cx="32" cy="16" r="1.15" fill="#17242E"/>
    </g>`,
  },

  loom_of_suzhou: {
    tile: "washi",
    tex: "tx_twill_light",
    orn: "orn_guilloche_light",
    svg: `
    <g>
      <g stroke="url(#mt_bronze)" stroke-width="0.75">
        <path d="M25.2 21.4v26.2M28.6 21.4v26.2M32 21.4v26.2M35.4 21.4v26.2M38.8 21.4v26.2"/>
      </g>
      <rect x="21.8" y="23.4" width="20.4" height="3" fill="url(#mt_gold)"/>
      <rect x="23" y="15.2" width="2.2" height="3.8" fill="url(#mt_ink)"/>
      <rect x="38.8" y="15.2" width="2.2" height="3.8" fill="url(#mt_ink)"/>
      <rect x="19" y="18.6" width="2.8" height="30" fill="url(#mt_ink)"/>
      <rect x="42.2" y="18.6" width="2.8" height="30" fill="url(#mt_ink)"/>
      <path d="M15 18.8h34M18.4 15.2h27.2M15.6 48.4h32.8" stroke="url(#mt_ink)" stroke-width="1.85" stroke-linecap="round"/>
      <g transform="rotate(-14 32 36.2)">
        <path d="M16.2 36.2c5-3.2 10.6-4 15.8-4s10.8.8 15.8 4c-5 3.2-10.6 4-15.8 4s-10.8-.8-15.8-4Z" fill="url(#mt_cinnabar)" stroke="#5A150D" stroke-width="0.65"/>
        <rect x="26.6" y="34.9" width="10.8" height="2.6" rx="1.2" fill="url(#mt_gold_hi)"/>
      </g>
    </g>`,
  },

  shadow_ledger: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <rect x="18.6" y="13.6" width="26.8" height="36.8" rx="2" fill="#0F181F" stroke="url(#mt_gold)" stroke-width="1.25"/>
      <path d="M24.2 13.6v36.8" stroke="url(#mt_gold)" stroke-width="0.85"/>
      <g stroke="url(#mt_gold_hi)" stroke-width="1.1">
        <path d="M18.6 20h5.6M18.6 28h5.6M18.6 36h5.6M18.6 44h5.6"/>
      </g>
      <path d="M36.8 25.6a6.6 6.6 0 1 0 3.8 11.2 5.2 5.2 0 1 1-3.8-11.2Z" fill="url(#mt_gold_hi)"/>
      <path d="M39.4 16.4h3.2v3.2M39.4 47.6h3.2v-3.2" fill="none" stroke="url(#mt_gold)" stroke-width="0.8" stroke-linecap="round"/>
    </g>`,
  },

  jade_abacus: {
    tile: "spruce",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <rect x="13.8" y="17.2" width="36.4" height="29.6" rx="2.2" fill="#0D1C19" stroke="url(#mt_gold)" stroke-width="2.1"/>
      <g stroke="#B89B5E" stroke-opacity="0.68" stroke-width="0.85">
        <path d="M20.8 18.2v27.6M28.3 18.2v27.6M35.7 18.2v27.6M43.2 18.2v27.6"/>
      </g>
      <path d="M14.8 27.6h34.4" stroke="url(#mt_gold)" stroke-width="1.75"/>
      <g fill="url(#mt_jade_hi)" stroke="#23483B" stroke-width="0.45">
        <ellipse cx="20.8" cy="22.4" rx="2.6" ry="1.75"/>
        <ellipse cx="28.3" cy="24.2" rx="2.6" ry="1.75"/>
        <ellipse cx="35.7" cy="22.4" rx="2.6" ry="1.75"/>
        <ellipse cx="43.2" cy="24.2" rx="2.6" ry="1.75"/>
        <ellipse cx="20.8" cy="33" rx="2.6" ry="1.75"/>
        <ellipse cx="20.8" cy="37.2" rx="2.6" ry="1.75"/>
        <ellipse cx="28.3" cy="31.8" rx="2.6" ry="1.75"/>
        <ellipse cx="28.3" cy="41.4" rx="2.6" ry="1.75"/>
        <ellipse cx="35.7" cy="36.6" rx="2.6" ry="1.75"/>
        <ellipse cx="35.7" cy="40.8" rx="2.6" ry="1.75"/>
        <ellipse cx="43.2" cy="32.6" rx="2.6" ry="1.75"/>
        <ellipse cx="43.2" cy="41.4" rx="2.6" ry="1.75"/>
      </g>
    </g>`,
  },

  golden_anchor: {
    tile: "indigo",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <circle cx="32" cy="15.4" r="3.9" fill="none" stroke="url(#mt_gold_hi)" stroke-width="2"/>
      <path d="M30.6 19.2h2.8l.8 28.4-2.2 4-2.2-4Z" fill="url(#mt_gold_v)"/>
      <path d="M30.6 19.2H32v32.4l-2.2-4Z" fill="#FFF9E6" opacity="0.3"/>
      <rect x="21.4" y="21.6" width="21.2" height="2.4" rx="1.1" fill="url(#mt_gold)"/>
      <circle cx="19.8" cy="22.8" r="1.5" fill="#FCF4D8"/>
      <circle cx="44.2" cy="22.8" r="1.5" fill="#B58A38"/>
      <path d="M16 35c1.9 8.5 8.2 14 16 14s14.1-5.5 16-14l-3.1-.7c-1.5 6.8-6.6 11.3-12.9 11.3S20.6 41.1 19.1 34.3Z" fill="url(#mt_gold)"/>
      <path d="M14.4 31.4l6.2 3.7-5 2Z" fill="#FCF4D8"/>
      <path d="M49.6 31.4l-1.2 5.7-5-2Z" fill="#B58A38"/>
    </g>`,
  },

  porcelain_teapot: {
    tile: "mist",
    tex: "tx_brushed_light",
    orn: "orn_guilloche_light",
    svg: `
    <g>
      <path d="M22.4 29.8c-4.2-.8-7-3.4-8-7-.5-1.8-2.1-1.6-2.1-.1.4 5 3.6 10.8 10.1 12.6Z" fill="url(#mt_jade)"/>
      <path d="M41.6 27.6c5.4-.8 8.8 2.2 8.6 6.8-.2 4.4-3.6 7.4-8.8 7.4" fill="none" stroke="url(#mt_jade)" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="32" cy="35.6" rx="12.2" ry="10.8" fill="url(#mt_jade_hi)" stroke="#2F5949" stroke-width="1"/>
      <path d="M23.2 31.2c2.1-3.2 5.4-4.9 8.8-4.9-3 2.6-4.5 6.6-4.2 11.8-3.2-1.5-4.9-4-4.6-6.9Z" fill="#FFFFFF" opacity="0.46"/>
      <path d="M25.2 25.8c1.9-2.2 4.3-3.2 6.8-3.2s4.9 1 6.8 3.2Z" fill="url(#mt_jade)" stroke="url(#mt_gold)" stroke-width="0.9" stroke-linejoin="round"/>
      <circle cx="32" cy="20.8" r="1.9" fill="url(#mt_gold_hi)" stroke="#6A4A1E" stroke-width="0.5"/>
      <path d="M24 46.2h16" stroke="url(#mt_gold)" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M20.4 35.6h23.2" stroke="#2F5949" stroke-opacity="0.4" stroke-width="0.75"/>
      <path d="M20.6 37.2h22.8" stroke="url(#mt_gold)" stroke-opacity="0.7" stroke-width="0.65"/>
    </g>`,
  },

  lucky_dice: {
    tile: "linen",
    tex: "tx_linen_light",
    orn: "orn_guilloche_light",
    svg: `
    <g>
      <g transform="translate(-4.6 -3)">
        <path d="M28 16.4l10.6 5.4-10.6 5.4-10.6-5.4Z" fill="url(#mt_ivory)"/>
        <path d="M17.4 21.8L28 27.2v12.4l-10.6-5.4Z" fill="#E3D5BA"/>
        <path d="M38.6 21.8L28 27.2v12.4l10.6-5.4Z" fill="#C9B694"/>
        <path d="M28 16.4l10.6 5.4v12.4L28 39.6l-10.6-5.4V21.8Z" fill="none" stroke="#8C6E3B" stroke-opacity="0.6" stroke-width="0.8" stroke-linejoin="round"/>
        <ellipse cx="28" cy="21.8" rx="1.9" ry="1.05" fill="url(#mt_cinnabar)"/>
        <ellipse cx="20.8" cy="27.8" rx="0.95" ry="1.35" transform="rotate(-24 20.8 27.8)" fill="#1D2A32"/>
        <ellipse cx="24.6" cy="33.8" rx="0.95" ry="1.35" transform="rotate(-24 24.6 33.8)" fill="#1D2A32"/>
        <ellipse cx="31.4" cy="30.6" rx="0.95" ry="1.35" transform="rotate(24 31.4 30.6)" fill="#1D2A32"/>
        <ellipse cx="35.2" cy="28.4" rx="0.95" ry="1.35" transform="rotate(24 35.2 28.4)" fill="#1D2A32"/>
        <ellipse cx="35.2" cy="33.2" rx="0.95" ry="1.35" transform="rotate(24 35.2 33.2)" fill="#1D2A32"/>
      </g>
      <g transform="translate(8.4 8.2)">
        <path d="M28 16.4l10.6 5.4-10.6 5.4-10.6-5.4Z" fill="#FFFDF6"/>
        <path d="M17.4 21.8L28 27.2v12.4l-10.6-5.4Z" fill="#E5D7BC"/>
        <path d="M38.6 21.8L28 27.2v12.4l10.6-5.4Z" fill="#C9B694"/>
        <path d="M28 16.4l10.6 5.4v12.4L28 39.6l-10.6-5.4V21.8Z" fill="none" stroke="#8C6E3B" stroke-opacity="0.65" stroke-width="0.8" stroke-linejoin="round"/>
        <ellipse cx="25.2" cy="21.8" rx="1.25" ry="0.72" fill="url(#mt_cinnabar)"/>
        <ellipse cx="30.8" cy="21.8" rx="1.25" ry="0.72" fill="url(#mt_cinnabar)"/>
        <ellipse cx="28" cy="20" rx="1.25" ry="0.72" fill="url(#mt_cinnabar)"/>
        <ellipse cx="28" cy="23.6" rx="1.25" ry="0.72" fill="url(#mt_cinnabar)"/>
        <ellipse cx="22.6" cy="30.8" rx="1.05" ry="1.45" transform="rotate(-24 22.6 30.8)" fill="#1D2A32"/>
        <ellipse cx="33.4" cy="30.8" rx="1.15" ry="1.6" transform="rotate(24 33.4 30.8)" fill="url(#mt_cinnabar)"/>
      </g>
    </g>`,
  },

  storm_lantern: {
    tile: "storm",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <circle cx="32" cy="34.2" r="14.5" fill="url(#mt_amber)" opacity="0.16"/>
      <path d="M28.4 16.4a3.6 3.6 0 0 1 7.2 0" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.45"/>
      <path d="M21 23L32 16.4 43 23Z" fill="url(#mt_gold)"/>
      <rect x="22.6" y="23" width="18.8" height="21.2" fill="#131E26" stroke="url(#mt_gold)" stroke-width="1.45"/>
      <path d="M32 26.4c3.1 4.1 4.4 7.2 4.4 9.5a4.4 4.4 0 1 1-8.8 0c0-2.3 1.3-5.4 4.4-9.5Z" fill="url(#mt_amber)"/>
      <path d="M32 30.8c1.4 2 2 3.6 2 4.8a2 2 0 1 1-4 0c0-1.2.6-2.8 2-4.8Z" fill="#FFFDF2"/>
      <path d="M27.4 23v21.2M36.6 23v21.2" stroke="url(#mt_gold)" stroke-opacity="0.7" stroke-width="0.95"/>
      <path d="M20 44.2h24l-2.4 4H22.4Z" fill="url(#mt_gold)"/>
    </g>`,
  },

  barnacle_hull: {
    tile: "storm",
    tex: "tx_brushed_dark",
    svg: `
    <g>
      <path d="M12.6 20.6h38.8l-4.2 13.8c-2.6 5.4-8.4 8-15.2 8s-12.6-2.6-15.2-8Z" fill="url(#mt_sapphire)" stroke="#8FA8B8" stroke-opacity="0.55" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="M13.6 22h36.8" stroke="#DFC078" stroke-opacity="0.42" stroke-width="0.7" stroke-linecap="round"/>
      <path d="M14.4 25.8h35.2M16 31h32" fill="none" stroke="#0C161D" stroke-opacity="0.48" stroke-width="0.8"/>
      <g stroke="#3E2C13" stroke-width="0.65" stroke-linejoin="round">
        <path d="M18.6 38.4l2.4-5.2 3.2-.4 2.6 5.8-4.2 1.4Z" fill="url(#mt_hemp)"/>
        <path d="M26.6 41.2l2.8-6.8h5.2l2.8 6.8-5.4 1.6Z" fill="url(#mt_bronze)"/>
        <path d="M26.6 41.2l2.8-6.8H32l-.6 8.4Z" fill="url(#mt_hemp)"/>
        <path d="M37.2 38.6l2.6-5.8 3.2.4 2.4 5.2-4 1.6Z" fill="url(#mt_hemp)"/>
      </g>
      <g fill="none" stroke="#4D3516" stroke-width="0.7" stroke-linecap="round">
        <path d="M21.2 34.4h2.4M30.2 36.2h3.6M40.4 34.4h2.4"/>
      </g>
      <path d="M13 47.4c6.2-1.8 12.6-1.8 19 0s12.8 1.8 19 0" fill="none" stroke="url(#mt_cinnabar)" stroke-width="1.4" stroke-linecap="round"/>
    </g>`,
  },

  customs_scrutiny: {
    tile: "cinnabar",
    tex: "tx_meridian_dark",
    svg: `
    <g>
      <rect x="15.8" y="14.2" width="23.4" height="30.6" rx="1.8" fill="url(#mt_ivory)" stroke="url(#mt_gold)" stroke-width="0.95"/>
      <g stroke="#5E4638" stroke-opacity="0.52" stroke-width="0.9" stroke-linecap="round">
        <path d="M20 20.2h15M20 25h11M20 29.8h9M20 34.6h11.6"/>
      </g>
      <path d="M43 41l7 7" stroke="url(#mt_gold_hi)" stroke-width="3.1" stroke-linecap="round"/>
      <circle cx="36.2" cy="34.2" r="9.8" fill="#2A100D" stroke="url(#mt_gold_hi)" stroke-width="2"/>
      <circle cx="36.2" cy="34.2" r="7.2" fill="none" stroke="#F8E4AC" stroke-opacity="0.32" stroke-width="0.55"/>
      <path d="M33 31l6.4 6.4M39.4 31L33 37.4" stroke="#EA8B7C" stroke-width="1.5" stroke-linecap="round"/>
    </g>`,
  },

  first_win: {
    tile: "cinnabar",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <g fill="none" stroke="url(#mt_gold)" stroke-width="1.35" stroke-linecap="round">
        <path d="M24 46.8C16.2 42.4 13.8 33.4 17 24c1.4-4 4-7.2 7.4-9.2"/>
        <path d="M40 46.8c7.8-4.4 10.2-13.4 7-22.8-1.4-4-4-7.2-7.4-9.2"/>
      </g>
      <g fill="url(#mt_gold_hi)">
        <path d="M16.2 35.8c-2.6-1-3.8-2.8-3.4-4.8 2 .8 3.4 2.4 3.4 4.8Z"/>
        <path d="M16.4 28.4c-2.4-1.4-3.2-3.4-2.4-5.2 1.8 1 2.8 2.8 2.4 5.2Z"/>
        <path d="M19.4 21.4c-1.8-1.8-2-3.8-.8-5.4 1.4 1.4 1.8 3.2.8 5.4Z"/>
        <path d="M47.8 35.8c2.6-1 3.8-2.8 3.4-4.8-2 .8-3.4 2.4-3.4 4.8Z"/>
        <path d="M47.6 28.4c2.4-1.4 3.2-3.4 2.4-5.2-1.8 1-2.8 2.8-2.4 5.2Z"/>
        <path d="M44.6 21.4c1.8-1.8 2-3.8.8-5.4-1.4 1.4-1.8 3.2-.8 5.4Z"/>
      </g>
      <path d="M22.8 38.4L24.8 26.6l4.6 4.4 2.6-7 2.6 7 4.6-4.4 2 11.8Z" fill="url(#mt_gold_hi)"/>
      <path d="M22.8 38.4H32V24l-2.6 7-4.6-4.4Z" fill="#FFF9E6" opacity="0.28"/>
      <rect x="23.2" y="40.4" width="17.6" height="2.4" rx="1" fill="url(#mt_gold)"/>
      <circle cx="32" cy="21.4" r="1.4" fill="#FFF9E6"/>
      <path d="M25 49h14" stroke="url(#mt_gold)" stroke-width="1.35" stroke-linecap="round"/>
    </g>`,
  },

  tycoon_300: {
    tile: "spruce",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M12.8 38.4c5-4.4 9.6-6.6 14.4-6.8" fill="none" stroke="url(#mt_bronze)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M32 14a18 18 0 1 0 0 36 18 18 0 1 0 0-36Zm0 11.2a6.8 6.8 0 1 1 0 13.6 6.8 6.8 0 1 1 0-13.6Z" fill="url(#mt_jade_hi)" fill-rule="evenodd"/>
      <circle cx="32" cy="32" r="14.2" fill="none" stroke="url(#mt_gold)" stroke-opacity="0.58" stroke-width="0.75"/>
      <circle cx="32" cy="32" r="18" fill="none" stroke="url(#mt_gold)" stroke-width="1.1"/>
      <circle cx="32" cy="32" r="6.8" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1"/>
      <path d="M25.2 31.8c2.2-.3 4.6-.1 6.8.7 5.6 2.2 11.8.2 19.2-6.9" fill="none" stroke="url(#mt_gold_hi)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M26 31.6c1.9-.2 4 0 6 .7 5.4 2 11.4.4 18.4-6.1" fill="none" stroke="#FFF9E6" stroke-opacity="0.55" stroke-width="0.65" stroke-linecap="round"/>
    </g>`,
  },

  rich_250: {
    tile: "ochre",
    tex: "tx_linen_light",
    orn: "orn_guilloche_light",
    svg: `
    <g>
      <g transform="translate(0 -8.2)">
        <ellipse cx="32" cy="28" rx="4.8" ry="2.9" fill="url(#mt_gold_hi)" stroke="#5A3D14" stroke-width="0.75"/>
        <path d="M22.2 27.6c2.8 1.3 6.2 1.9 9.8 1.9s7-.6 9.8-1.9l-2.6 7.4c-2.3 1.1-5 1.5-7.2 1.5s-4.9-.4-7.2-1.5Z" fill="url(#mt_bronze)" stroke="#3D290D" stroke-width="0.85" stroke-linejoin="round"/>
        <path d="M22.2 27.6c2.8 1.3 6.2 1.9 9.8 1.9v7c-2.2 0-4.9-.4-7.2-1.5Z" fill="#FCF4D8" opacity="0.26"/>
      </g>
      <g transform="translate(-9.4 5.4)">
        <ellipse cx="32" cy="28" rx="4.8" ry="2.9" fill="url(#mt_gold_hi)" stroke="#5A3D14" stroke-width="0.75"/>
        <path d="M22.2 27.6c2.8 1.3 6.2 1.9 9.8 1.9s7-.6 9.8-1.9l-2.6 7.4c-2.3 1.1-5 1.5-7.2 1.5s-4.9-.4-7.2-1.5Z" fill="url(#mt_bronze)" stroke="#3D290D" stroke-width="0.85" stroke-linejoin="round"/>
        <path d="M22.2 27.6c2.8 1.3 6.2 1.9 9.8 1.9v7c-2.2 0-4.9-.4-7.2-1.5Z" fill="#FCF4D8" opacity="0.26"/>
      </g>
      <g transform="translate(9.4 5.4)">
        <ellipse cx="32" cy="28" rx="4.8" ry="2.9" fill="url(#mt_gold_hi)" stroke="#5A3D14" stroke-width="0.75"/>
        <path d="M22.2 27.6c2.8 1.3 6.2 1.9 9.8 1.9s7-.6 9.8-1.9l-2.6 7.4c-2.3 1.1-5 1.5-7.2 1.5s-4.9-.4-7.2-1.5Z" fill="url(#mt_bronze)" stroke="#3D290D" stroke-width="0.85" stroke-linejoin="round"/>
        <path d="M22.2 27.6c2.8 1.3 6.2 1.9 9.8 1.9v7c-2.2 0-4.9-.4-7.2-1.5Z" fill="#FCF4D8" opacity="0.22"/>
      </g>
      <path d="M15 47.4h34" stroke="url(#mt_ink)" stroke-width="1.45" stroke-linecap="round"/>
      <path d="M22.5 50.2h19" stroke="#6E4E1B" stroke-opacity="0.58" stroke-width="0.85" stroke-linecap="round"/>
    </g>`,
  },

  relic_3: {
    tile: "plum",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <circle cx="32" cy="33" r="17.2" fill="none" stroke="url(#mt_gold)" stroke-opacity="0.4" stroke-width="0.85"/>
      <g>
        <path d="M32 15.2l5.8 6.8-5.8 6.8-5.8-6.8Z" fill="url(#mt_gold_hi)"/>
        <path d="M32 18.2l3.1 3.8-3.1 3.8-3.1-3.8Z" fill="#FFF9E6" opacity="0.45"/>
      </g>
      <g transform="translate(-9.6 15.4)">
        <path d="M32 15.2l5.8 6.8-5.8 6.8-5.8-6.8Z" fill="url(#mt_jade_hi)"/>
        <path d="M32 18.2l3.1 3.8-3.1 3.8-3.1-3.8Z" fill="#FFFFFF" opacity="0.38"/>
      </g>
      <g transform="translate(9.6 15.4)">
        <path d="M32 15.2l5.8 6.8-5.8 6.8-5.8-6.8Z" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.7"/>
        <path d="M32 18.2l3.1 3.8-3.1 3.8-3.1-3.8Z" fill="#F8B0A0" opacity="0.32"/>
      </g>
      <circle cx="32" cy="33" r="1.35" fill="url(#mt_gold_hi)"/>
    </g>`,
  },

  full_rig: {
    tile: "celadon",
    tex: "tx_meridian_light",
    orn: "orn_chart_light",
    svg: `
    <g>
      <path d="M14.5 31.2c2.8 10.6 9.6 16.4 17.5 18 7.9-1.6 14.7-7.4 17.5-18" fill="none" stroke="url(#mt_ink)" stroke-width="1.65" stroke-linecap="round"/>
      <path d="M19.8 34c2.1 6.8 6.6 11 12.2 12.4 5.6-1.4 10.1-5.6 12.2-12.4" fill="none" stroke="url(#mt_jade)" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M17.6 36.2h28.8M21.8 41.6h20.4" stroke="#3D6C5B" stroke-opacity="0.36" stroke-width="0.7"/>
      <path d="M32 15.6L23.8 37.8M32 15.6l8.2 22.2" stroke="url(#mt_bronze)" stroke-width="2" stroke-linecap="round"/>
      <path d="M26.2 31.2a12 12 0 0 0 11.6 0" fill="none" stroke="url(#mt_ink)" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="32" cy="15.6" r="3" fill="url(#mt_gold_hi)" stroke="url(#mt_ink)" stroke-width="0.95"/>
      <circle cx="32" cy="15.6" r="0.95" fill="#182328"/>
    </g>`,
  },

  artisan_guild: {
    tile: "spruce",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <polygon points="32,12.6 48,21.8 48,40.2 32,49.4 16,40.2 16,21.8" fill="#0F201C" stroke="url(#mt_gold)" stroke-width="1.45" stroke-linejoin="round"/>
      <polygon points="32,15.8 45.2,23.4 45.2,38.6 32,46.2 18.8,38.6 18.8,23.4" fill="none" stroke="#E8CC88" stroke-opacity="0.32" stroke-width="0.6"/>
      <g fill="url(#mt_gold_hi)">
        <path d="M32 18.4c2.1 4.1 2.1 8.6 0 12.6-2.1-4-2.1-8.5 0-12.6Z"/>
        <path d="M32 18.4c2.1 4.1 2.1 8.6 0 12.6-2.1-4-2.1-8.5 0-12.6Z" transform="rotate(120 32 31)"/>
        <path d="M32 18.4c2.1 4.1 2.1 8.6 0 12.6-2.1-4-2.1-8.5 0-12.6Z" transform="rotate(240 32 31)"/>
      </g>
      <circle cx="32" cy="31" r="2.9" fill="url(#mt_cinnabar)" stroke="url(#mt_gold_hi)" stroke-width="1"/>
    </g>`,
  },

  stage_sea_lane: {
    tile: "dawn",
    tex: "tx_meridian_light",
    orn: "orn_chart_light",
    svg: `
    <g>
      <path d="M16 46.5c6.5-10.5 14-6.5 19.5-14.5 4.2-6 7.4-9.8 11.2-13.2" fill="none" stroke="url(#mt_ink)" stroke-width="1.6" stroke-dasharray="3.2 2.6" stroke-linecap="round"/>
      <path d="M29.6 33.4l5.4-1.2-1.4 5.2" fill="none" stroke="url(#mt_bronze)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="16" cy="46.5" r="3.4" fill="url(#mt_ivory)" stroke="url(#mt_ink)" stroke-width="1.35"/>
      <circle cx="16" cy="46.5" r="1.2" fill="url(#mt_bronze)"/>
      <path d="M47.4 13.6l4.6 4.6-4.6 4.6-4.6-4.6Z" fill="url(#mt_jade)" stroke="url(#mt_ink)" stroke-width="1"/>
      <circle cx="47.4" cy="18.2" r="1.35" fill="#FFF9E6"/>
      <path d="M16 20.5h7M19.5 17v7" stroke="#5A7268" stroke-opacity="0.45" stroke-width="0.9" stroke-linecap="round"/>
    </g>`,
  },

  stage_boon: {
    tile: "plum",
    tex: "tx_twill_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M32 13.8l1.9 5.5 5.5 1.9-5.5 1.9L32 28.6l-1.9-5.5-5.5-1.9 5.5-1.9Z" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="21.2" r="2.1" fill="url(#mt_amber)"/>
      <path d="M18.2 44.2c-3.1 0-5.2-2-5.2-4.6 0-2.4 1.8-4.3 4.3-4.6 1-3.1 3.7-5 7-5 1.5 0 2.9.4 4.1 1.2 1.1-.8 2.3-1.2 3.6-1.2s2.5.4 3.6 1.2c1.2-.8 2.6-1.2 4.1-1.2 3.3 0 6 1.9 7 5 2.5.3 4.3 2.2 4.3 4.6 0 2.6-2.1 4.6-5.2 4.6Z" fill="url(#mt_gold)"/>
      <path d="M15.6 39.2c0-1.9 1.5-3.4 3.5-3.7 1-2.5 3.3-4.1 6-4.1 1.3 0 2.6.4 3.6 1.1 1-.7 2.1-1.1 3.3-1.1s2.3.4 3.3 1.1c1-.7 2.3-1.1 3.6-1.1 2.7 0 5 1.6 6 4.1 2 .3 3.5 1.8 3.5 3.7" fill="none" stroke="#FFF9E6" stroke-opacity="0.38" stroke-width="1" stroke-linecap="round"/>
      <path d="M21 39.4c1.2-1.6 3.1-2.2 5-1.6M43 39.4c-1.2-1.6-3.1-2.2-5-1.6" fill="none" stroke="#5A3912" stroke-opacity="0.52" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M23.5 47.4h17" stroke="url(#mt_gold_hi)" stroke-opacity="0.58" stroke-width="1" stroke-linecap="round"/>
    </g>`,
  },

  stage_market: {
    tile: "ochre",
    tex: "tx_linen_light",
    svg: `
    <g>
      <path d="M32 16v30.4" stroke="url(#mt_ink)" stroke-width="2" stroke-linecap="round"/>
      <path d="M21.8 47.4h20.4l-2-3H23.8Z" fill="url(#mt_ink)"/>
      <path d="M15.4 22.8h33.2" stroke="url(#mt_bronze)" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="32" cy="15.4" r="2.2" fill="url(#mt_gold_hi)" stroke="url(#mt_ink)" stroke-width="0.9"/>
      <g stroke="url(#mt_ink)" stroke-opacity="0.65" stroke-width="0.85">
        <path d="M18.4 23.2l-3.8 11.4M18.4 23.2l3.8 11.4M45.6 23.2l-3.8 11.4M45.6 23.2l3.8 11.4"/>
      </g>
      <path d="M13 34.6h10.8a5.4 4.2 0 0 1-10.8 0Z" fill="url(#mt_bronze)" stroke="url(#mt_ink)" stroke-width="0.8"/>
      <path d="M40.2 34.6H51a5.4 4.2 0 0 1-10.8 0Z" fill="url(#mt_bronze)" stroke="url(#mt_ink)" stroke-width="0.8"/>
      <circle cx="32" cy="22.8" r="1.6" fill="url(#mt_gold_hi)" stroke="url(#mt_ink)" stroke-width="0.7"/>
    </g>`,
  },

  stage_workshop: {
    tile: "washi",
    tex: "tx_linen_light",
    svg: `
    <g>
      <path d="M16.4 16.4h6.4v24.8h24.8v6.4H16.4Z" fill="url(#mt_ink)"/>
      <g stroke="url(#mt_gold_hi)" stroke-opacity="0.78" stroke-width="0.8" stroke-linecap="round">
        <path d="M20.2 21.6h2.6M20.2 26.8h2.6M20.2 32h2.6M20.2 37.2h2.6M28 43.8v3.2M33.6 43.8v3.2M39.2 43.8v3.2M44.2 43.8v3.2"/>
      </g>
      <g transform="rotate(-42 36.2 26.6)">
        <rect x="27.2" y="25" width="16.4" height="3.2" rx="1.4" fill="url(#mt_bronze)"/>
        <rect x="40.6" y="21.4" width="6.2" height="10.4" rx="1.4" fill="url(#mt_cinnabar)" stroke="url(#mt_gold)" stroke-width="0.85"/>
        <path d="M42.4 22v9.2" stroke="#FCF4D8" stroke-opacity="0.52" stroke-width="0.65"/>
      </g>
    </g>`,
  },

  stage_event: {
    tile: "indigo",
    tex: "tx_meridian_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <polygon points="24.5,14 39.5,14 50,24.5 50,39.5 39.5,50 24.5,50 14,39.5 14,24.5" fill="#0F1C26" stroke="url(#mt_gold)" stroke-width="1.65" stroke-linejoin="round"/>
      <polygon points="25.8,17.2 38.2,17.2 46.8,25.8 46.8,38.2 38.2,46.8 25.8,46.8 17.2,38.2 17.2,25.8" fill="none" stroke="#E8CC88" stroke-opacity="0.28" stroke-width="0.55"/>
      <path d="M35.4 20.6l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Z" fill="url(#mt_gold_hi)"/>
      <path d="M24.2 23.6l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8Z" fill="#E8CC88" opacity="0.8"/>
      <path d="M17.6 36.2c4.4-3.4 9-3.6 13.8-.6 4.4 2.8 9.2 2.4 15-1.2v3.8l-8.2 8.2H25.8l-8.2-8.2Z" fill="url(#mt_jade)"/>
      <path d="M18.6 35.8c4.2-3 8.6-3 13.2-.2 4.2 2.6 8.8 2.2 14-1" fill="none" stroke="url(#mt_gold_hi)" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  stage_orders: {
    tile: "linen",
    tex: "tx_linen_light",
    svg: `
    <g>
      <rect x="13.5" y="19.5" width="37" height="26.5" rx="2.4" fill="#182328" opacity="0.14" transform="translate(0 1.4)"/>
      <rect x="13.5" y="19" width="37" height="26.5" rx="2.4" fill="url(#mt_ivory)" stroke="url(#mt_bronze)" stroke-width="1.15"/>
      <path d="M14.4 20.2L32 34.4l17.6-14.2" fill="none" stroke="url(#mt_bronze)" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M14.6 44.2l11.2-9.8M49.4 44.2l-11.2-9.8" stroke="#9B7940" stroke-opacity="0.34" stroke-width="0.8"/>
      <circle cx="32" cy="34.2" r="5.6" fill="url(#mt_cinnabar)" stroke="url(#mt_gold_hi)" stroke-width="1.1"/>
      <path d="M32 31.6l2.5 2.6-2.5 2.6-2.5-2.6Z" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="34.2" r="0.85" fill="#5A150D"/>
    </g>`,
  },

  stage_dock: {
    tile: "celadon",
    tex: "tx_brushed_light",
    svg: `
    <g>
      <path d="M13 44.6h38" stroke="url(#mt_ink)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M23.4 44.4l2.2-21.2h12.8l2.2 21.2Z" fill="url(#mt_ink)"/>
      <rect x="22" y="19.6" width="20" height="4.2" rx="1.6" fill="url(#mt_slate)" stroke="url(#mt_ink)" stroke-width="0.8"/>
      <path d="M22.2 31.4c2.8 1.5 16.8 1.5 19.6 0M21.6 35.6c3.2 1.6 17.6 1.6 20.8 0" fill="none" stroke="url(#mt_gold)" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M40.8 35.6c3.4.8 6.4 3.4 8.2 8.4" fill="none" stroke="url(#mt_bronze)" stroke-width="2" stroke-linecap="round"/>
      <path d="M16 49.2c5.4-1.5 10.6-1.5 16 0s10.6 1.5 16 0" fill="none" stroke="url(#mt_jade)" stroke-width="1.25" stroke-linecap="round"/>
    </g>`,
  },

  stage_shipyard: {
    tile: "dusk",
    tex: "tx_brushed_dark",
    orn: "orn_chart_dark",
    svg: `
    <g>
      <rect x="20.6" y="38.2" width="4.4" height="9.4" rx="0.8" fill="url(#mt_bronze)"/>
      <rect x="39" y="38.2" width="4.4" height="9.4" rx="0.8" fill="url(#mt_bronze)"/>
      <path d="M14.5 47.6h35" stroke="url(#mt_gold)" stroke-width="1.45" stroke-linecap="round"/>
      <path d="M14.2 24.4h35.6l-3.6 11.4c-2.6 4.4-7.4 6.4-14.2 6.4s-11.6-2-14.2-6.4Z" fill="url(#mt_sapphire)" stroke="url(#mt_gold_hi)" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M17 29.8h30M19.8 35h24.4" stroke="#E8CC88" stroke-opacity="0.46" stroke-width="0.75"/>
      <path d="M32 14.2v10.2M26.5 17.6h11" stroke="url(#mt_gold_hi)" stroke-width="1.35" stroke-linecap="round"/>
      <circle cx="32" cy="14.2" r="1.45" fill="#FFF9E6"/>
    </g>`,
  },

  stage_module_draft: {
    tile: "spruce",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M20 15h24l5 5v24l-5 5H20l-5-5V20Z" fill="#0D1D1A" stroke="url(#mt_gold)" stroke-width="1.4" stroke-linejoin="round"/>
      <g fill="url(#mt_gold_hi)">
        <circle cx="19.6" cy="19.6" r="1.15"/><circle cx="44.4" cy="19.6" r="1.15"/>
        <circle cx="19.6" cy="44.4" r="1.15"/><circle cx="44.4" cy="44.4" r="1.15"/>
      </g>
      <path d="M23.4 23.4h9.6v5.2h-4.4V33h-5.2Z" fill="url(#mt_jade_hi)"/>
      <path d="M40.6 40.6H31v-5.2h4.4V31h5.2Z" fill="url(#mt_gold_hi)"/>
      <circle cx="32" cy="32" r="2.4" fill="url(#mt_cinnabar)" stroke="#FCF4D8" stroke-width="0.8"/>
    </g>`,
  },

  stage_module_swap: {
    tile: "storm",
    tex: "tx_brushed_dark",
    orn: "orn_guilloche_dark",
    svg: `
    <g>
      <path d="M19 23.6A15.8 15.8 0 0 1 45.4 22" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M41.6 18.8l4.4 3.4-4.2 3.4" fill="none" stroke="url(#mt_gold_hi)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M45 40.4A15.8 15.8 0 0 1 18.6 42" fill="none" stroke="url(#mt_silver)" stroke-width="1.85" stroke-linecap="round"/>
      <path d="M22.4 45.2L18 41.8l4.2-3.4" fill="none" stroke="url(#mt_silver)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="25.2" y="25.2" width="13.6" height="13.6" rx="2.2" fill="url(#mt_sapphire)" stroke="url(#mt_gold)" stroke-width="1.2"/>
      <path d="M32 28.6l3.4 3.4-3.4 3.4-3.4-3.4Z" fill="url(#mt_gold_hi)"/>
    </g>`,
  },
};
