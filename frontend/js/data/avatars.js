"use strict";

const AVATARS = {
  player_avatar: {
    tile: "cinnabar",
    svg: `
    <g>
      <circle cx="32" cy="28" r="13.4" fill="#FFD776"/>
      <path d="M0 38.6c5.3 0 10.7-6.6 16-6.6s10.7 6.6 16 6.600s10.7-6.6 16-6.600s10.7 6.6 16 6.600V64H0Z" fill="#FFFFFF"/>
      <path d="M0 53.300c5.3 0 10.7-6.6 16-6.600s10.7 6.6 16 6.600s10.7-6.6 16-6.600s10.7 6.6 16 6.600V64H0Z" fill="#2A8C93"/>
    </g>`,
  },

  crew_weaver: {
    tile: "washi",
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

  merchant_junk: {
    tile: "peach",
    svg: `
    <g>
      <path d="M24.8 16.4v24M39.2 20v20.4" stroke="url(#mt_ink)" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M17.2 19.6c4.6-2 9.8-2.4 14.8-1.4l-1.2 17.6H16.2Z" fill="url(#mt_sail_red)"/>
      <path d="M34.8 22.8c3.6-1.4 7.6-1.6 11.4-.6l-1 13.6H34.2Z" fill="url(#mt_sail_sand)"/>
      <g stroke="#7A3212" stroke-opacity="0.55" stroke-width="0.9" stroke-linecap="round">
        <path d="M17 23.2h14.4M16.8 27.4h14.2M16.5 31.6h14.2M34.8 26.2h10.8M34.6 30.4h10.6"/>
      </g>
      <path d="M13.5 39.8c12 1.8 25 1.8 37-1l-4.2 8.2H18.4Z" fill="url(#mt_ink)"/>
      <path d="M17 42.8h30.6" stroke="url(#mt_gold)" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M13 50.2h38" stroke="#1B7F88" stroke-opacity="0.75" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  swift_clipper: {
    tile: "sky",
    svg: `
    <g>
      <path d="M29.4 15.6L25.4 40.6M40.2 18.6L36.6 40.6" stroke="url(#mt_ink)" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M29.4 15.6L16.4 37.6h11.6Z" fill="url(#mt_sail_blue)"/>
      <path d="M40.2 18.6L30.2 37.6h11Z" fill="url(#mt_sail_navy)"/>
      <path d="M40.8 21.4l8.8 16.2h-7.2Z" fill="url(#mt_gold)"/>
      <path d="M12 40.6h40l-6.2 6.2H17.6Z" fill="url(#mt_ink)"/>
      <path d="M15.8 43.2h31.8" stroke="url(#mt_silver)" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M13 50h26M42.5 50h8.5" stroke="#1B7F88" stroke-opacity="0.75" stroke-width="0.95" stroke-linecap="round"/>
    </g>`,
  },

  treasure_carrack: {
    tile: "plum",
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
      <path d="M13.5 50.2h37" stroke="#FFE3A0" stroke-opacity="0.7" stroke-width="0.85" stroke-linecap="round"/>
    </g>`,
  },

  dragon_warship: {
    tile: "spruce",
    svg: `
    <g>
      <path d="M28.6 15.8v20.6M40.4 19v17.4" stroke="url(#mt_gold)" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M23.4 17.8c4-1.6 8.4-1.4 12.2.4l-1.2 16.4H22.2Z" fill="url(#mt_sail_mint)" stroke="url(#mt_gold)" stroke-width="0.85"/>
      <path d="M36.6 20.8c3.2-1.2 6.6-1 9.6.4l-1 13.4H35.8Z" fill="url(#mt_sail_pine)" stroke="url(#mt_gold)" stroke-width="0.8"/>
      <path d="M13.4 37.8c2.6-4.2 3.8-8.2 1.8-11 4.4 1 7.2 4.2 8.2 9.4h27.4l-4.2 10.6H18.4Z" fill="url(#mt_cinnabar)" stroke="url(#mt_gold_hi)" stroke-width="1" stroke-linejoin="round"/>
      <path d="M20.2 40.6h26.8" stroke="url(#mt_gold_hi)" stroke-width="1.1" stroke-linecap="round"/>
      <g fill="#FCF4D8">
        <circle cx="24.2" cy="43.6" r="0.85"/>
        <circle cx="30.2" cy="43.6" r="0.85"/>
        <circle cx="36.2" cy="43.6" r="0.85"/>
        <circle cx="42.2" cy="43.6" r="0.85"/>
      </g>
      <path d="M13.5 50.2h37" stroke="#A6E0BF" stroke-opacity="0.75" stroke-width="0.9" stroke-linecap="round"/>
    </g>`,
  },

  floating_wreck: {
    tile: "mist",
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

  brass_sextant: {
    tile: "indigo",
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
};
