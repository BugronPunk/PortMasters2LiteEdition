"use strict";

const BANE_CLEANSE_COST = 20;
const MAX_ROUNDS = 8;
const RESOURCES = ["Hemp", "Silk", "Tea"];
const PRODUCTS = ["Linen Clothes", "Cotton Clothes", "Brocade", "Sachet"];
const PORTS = [
  "Quanzhou Port",
  "Guangzhou Port",
  "Ningbo Port",
  "Yangzhou Port",
  "Hangzhou Port",
];

const RECIPES = {
  "Linen Clothes": {
    materials: { Hemp: 2 },
    worker_type: "weaver",
  },
  "Cotton Clothes": {
    materials: { Hemp: 2, Silk: 1 },
    worker_type: "weaver",
  },
  Brocade: { materials: { Silk: 3 }, worker_type: "master" },
  Sachet: {
    materials: { Silk: 1, Tea: 2 },
    worker_type: "sachet_maker",
  },
};

const COMMODITIES = {
  Hemp: { ports: ["Quanzhou Port", "Ningbo Port"], basePrice: [3, 6] },
  Silk: { ports: ["Hangzhou Port", "Yangzhou Port"], basePrice: [6, 10] },
  Tea: {
    ports: ["Guangzhou Port", "Quanzhou Port"],
    basePrice: [10, 14],
  },
};

const PRODUCT_PRICES = {
  "Linen Clothes": [30, 42],
  "Cotton Clothes": [50, 65],
  Brocade: [70, 90],
  Sachet: [95, 120],
};

const RESOURCE_PROBS = { Hemp: 0.4, Silk: 0.35, Tea: 0.25 };
const WAGES = { weaver: 8, master: 12, sachet_maker: 20 };
const WORKER_TASKS = {
  weaver: ["Linen Clothes", "Cotton Clothes"],
  master: ["Linen Clothes", "Cotton Clothes", "Brocade"],
  sachet_maker: ["Sachet"],
};

const CAPTAINS = [
  {
    id: "fleet_commander",
    name: "Fleet Commander",
    title: "Naval Tactician",
    unlockRank: 1,
    desc: "Begins with a Level 1 vessel, 110 Gold, and a Brass Sextant that boosts order reputation by 15%.",
    startGold: 110,
    startShip: 1,
    startInv: { Hemp: 8, Silk: 5, Tea: 3 },
    startRelic: "brass_sextant",
    startWorker: null,
  },
  {
    id: "silk_guildmaster",
    name: "Silk Guildmaster",
    title: "Artisan Patron",
    unlockRank: 1,
    desc: "Begins with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou for rapid mastery.",
    startGold: 85,
    startShip: 0,
    startInv: { Hemp: 9, Silk: 7, Tea: 3 },
    startRelic: "loom_of_suzhou",
    startWorker: "weaver",
  },
  {
    id: "shadow_corsair",
    name: "Shadow Corsair",
    title: "Black Tide Raider",
    unlockRank: 2,
    desc: "Begins with 135 Gold and the Shadow Ledger, boosting order gold by 10% with a 25% chance to waive VAT on each order.",
    startGold: 135,
    startShip: 0,
    startInv: { Hemp: 6, Silk: 4, Tea: 4 },
    startRelic: "shadow_ledger",
    startWorker: null,
  },
  {
    id: "harbor_oracle",
    name: "Harbor Oracle",
    title: "Broker Savant",
    unlockRank: 3,
    desc: "Begins with 95 Gold, rumors that cost 2 Gold, 1 free rumor per voyage, and the Jade Abacus.",
    startGold: 95,
    startShip: 0,
    startInv: { Hemp: 7, Silk: 5, Tea: 5 },
    startRelic: "jade_abacus",
    startWorker: null,
  },
  {
    id: "imperial_envoy",
    name: "Imperial Envoy",
    title: "Court Emissary",
    unlockRank: 5,
    desc: "Begins with 105 Gold, 10% bonus order reputation, and the Porcelain Teapot for Tea and Sachet orders.",
    startGold: 105,
    startShip: 0,
    startInv: { Hemp: 6, Silk: 6, Tea: 6 },
    startRelic: "porcelain_teapot",
    startWorker: null,
  },
  {
    id: "grand_navigator",
    name: "Grand Navigator",
    title: "Horizon Master",
    unlockRank: 7,
    desc: "Begins with a Level 1 vessel, 120 Gold, Ivory Dice for a free market refresh and boon reroll each voyage, plus the Storm Lantern.",
    startGold: 120,
    startShip: 1,
    startInv: { Hemp: 8, Silk: 6, Tea: 4 },
    startRelic: "lucky_dice",
    extraRelic: "storm_lantern",
    startWorker: null,
  },
];

const SHIP_TYPES = [
  {
    id: "merchant_junk",
    name: "Merchant Junk",
    unlockRank: 1,
    effectLabel: "Balanced Hull",
    desc: "Dependable wooden vessel with standard 15 Gold maintenance and balanced cargo handling.",
  },
  {
    id: "swift_clipper",
    name: "Swift Clipper",
    unlockRank: 2,
    effectLabel: "3g Freight Discount",
    desc: "Sleek cedar rigging adds 3 Gold to your freight discount on every order, with a minimum freight fee of 4 Gold.",
  },
  {
    id: "treasure_carrack",
    name: "Treasure Carrack",
    unlockRank: 4,
    effectLabel: "Extra Bay & 10% Gold",
    desc: "Gilded hold grants 1 extra Module Bay at all levels and 10% bonus gold on every order.",
  },
  {
    id: "dragon_warship",
    name: "Dragon Warship",
    unlockRank: 6,
    effectLabel: "Storm Shield, 15% Rep, +3 Upkeep",
    desc: "Armored imperial hull blocks storm cargo loss and adds 12 Reputation when riding out a Tempest, grants 15% extra order reputation, always succeeds when running pirate blockades, and adds 3 Gold to maintenance.",
  },
];

const RANK_THRESHOLDS = [0, 100, 240, 420, 650, 920, 1250, 1650];

const SEA_LANES = [
  {
    id: "tradewind",
    name: "Calm Tradewinds",
    tag: "Balanced",
    desc: "Steady seas with normal prices and rewards, and fewer encounters than other lanes.",
    modifiers: {
      lane_freight_mult: 1,
      lane_reward_mult: 1,
      event_chance: 0.45,
    },
  },
  {
    id: "monsoon",
    name: "Monsoon Shortcut",
    tag: "Fast Freight",
    desc: "Freight fees are halved and order gold rises by 5% this voyage, while encounters become much more likely.",
    modifiers: {
      lane_freight_mult: 0.5,
      lane_reward_mult: 1.05,
      event_chance: 0.85,
    },
  },
  {
    id: "imperial",
    name: "Imperial Escort",
    tag: "Prestige",
    desc: "Orders grant 20% extra reputation and port tariffs add 3 Gold per cargo purchase, with slightly more encounters than calm waters.",
    modifiers: {
      lane_rep_mult: 1.2,
      lane_purchase_fee: 3,
      event_chance: 0.55,
    },
  },
  {
    id: "black_tide",
    name: "Smuggler Cove",
    tag: "Volatile",
    desc: "Order rewards rise by 20%, crafted goods appear more often in the market, and encounters become more likely.",
    modifiers: {
      lane_reward_mult: 1.2,
      lane_rare_boost: true,
      event_chance: 0.8,
    },
  },
];

const BOONS = [
  {
    id: "silk_wind",
    name: "Silk Winds",
    desc: "Freight cost is halved on orders containing Silk, Cotton Clothes, Brocade, or Sachet during this voyage.",
    modifiers: { transport_silk_discount: 0.5 },
  },
  {
    id: "favorable_tides",
    name: "Favorable Tides",
    desc: "Adds 4 Gold to your freight discount on every order this voyage, with a minimum freight fee of 4 Gold.",
    modifiers: { transport_flat_discount: 4 },
  },
  {
    id: "merchant_charm",
    name: "Merchant Charm",
    desc: "Receive a 15% discount on all port cargo purchases this voyage.",
    modifiers: { purchase_discount: 0.15 },
  },
  {
    id: "artisan_inspiration",
    name: "Artisan Inspiration",
    desc: "Every artisan assigned a craft produces 1 extra crafted good at settlement.",
    modifiers: { worker_bonus_production: 1 },
  },
  {
    id: "emergency_loan",
    name: "Guild Credit",
    desc: "Gain 40 Gold immediately with zero repayment obligations.",
    modifiers: { instant_gold: 40 },
  },
  {
    id: "tax_shelter",
    name: "Tax Shelter",
    desc: "Base voyage income tax rate drops to 5% during settlement.",
    modifiers: { income_tax_override: 0.05 },
  },
  {
    id: "hemp_monopoly",
    name: "Hemp Charter",
    desc: "Hemp purchase prices drop by 2 Gold per unit across all ports.",
    modifiers: { hemp_price_reduction: 2 },
  },
  {
    id: "master_apprentice",
    name: "Apprentice Guild",
    desc: "All artisan wages and severance are halved during this voyage.",
    modifiers: { hire_discount: 0.5 },
  },
  {
    id: "golden_manifest",
    name: "Golden Manifest",
    desc: "All trade orders yield 15% bonus gold and 10 bonus reputation.",
    modifiers: { order_gold_bonus: 0.15, order_rep_bonus: 10 },
  },
];

const MODULES = [
  {
    id: "smugglers_hold",
    name: "Smuggler Hold",
    desc: "Port purchases cost 15% less. Income tax rises by 20%.",
  },
  {
    id: "bulk_hauler",
    name: "Bulk Hauler Rig",
    desc: "Freight drops by 1 Gold per item. Ship upgrades cost 15 Gold more.",
  },
  {
    id: "artisans_workshop",
    name: "Artisan Workshop",
    desc: "Artisans craft 1 extra item per cycle. Wages rise by 20%.",
  },
  {
    id: "tax_evasion",
    name: "Double Ledger",
    desc: "Income tax and VAT are halved. Each order has a 15% audit risk costing up to 20 Gold.",
  },
  {
    id: "silk_monopoly",
    name: "Silk Charter Rig",
    desc: "Freight drops to zero on orders containing Silk, Cotton Clothes, Brocade, or Sachet. Those orders pay 20% bonus gold.",
  },
  {
    id: "brokers_network",
    name: "Broker Network",
    desc: "Rumors cost 2 Gold and each purchase reveals up to 2 guaranteed orders.",
  },
  {
    id: "salvage_crane",
    name: "Salvage Crane",
    desc: "30% chance to refund full freight cost when completing an order.",
  },
  {
    id: "overdrive_engine",
    name: "Oar Overdrive",
    desc: "Freight drops by 5 Gold per order. Maintenance rises by 10 Gold.",
  },
];

const RELICS = {
  brass_sextant: {
    id: "brass_sextant",
    name: "Brass Sextant",
    desc: "All completed orders grant 15% extra reputation.",
  },
  loom_of_suzhou: {
    id: "loom_of_suzhou",
    name: "Loom of Suzhou",
    desc: "Artisans promote to Skilled after crafting just 1 item.",
  },
  shadow_ledger: {
    id: "shadow_ledger",
    name: "Shadow Ledger",
    desc: "Orders grant 10% bonus gold and 25% chance to waive VAT.",
  },
  jade_abacus: {
    id: "jade_abacus",
    name: "Jade Abacus",
    desc: "Earn 4 Gold immediately whenever you complete a trade order.",
  },
  golden_anchor: {
    id: "golden_anchor",
    name: "Golden Anchor",
    desc: "Ship maintenance is reduced by 4 Gold, to a minimum of 5 Gold.",
  },
  porcelain_teapot: {
    id: "porcelain_teapot",
    name: "Porcelain Teapot",
    desc: "Orders containing Tea or Sachet pay 25% bonus gold.",
  },
  lucky_dice: {
    id: "lucky_dice",
    name: "Ivory Dice",
    desc: "Your first port market refresh and boon reroll each voyage are free.",
  },
  storm_lantern: {
    id: "storm_lantern",
    name: "Storm Lantern",
    desc: "When riding out a Tempest, protects your cargo and grants 12 Reputation.",
  },
};

const BANES = {
  barnacle_hull: {
    id: "barnacle_hull",
    name: "Barnacle Hull",
    desc: "Adds 3 Gold freight cost to every order until cleansed at the Shipyard for 20 Gold.",
  },
  customs_scrutiny: {
    id: "customs_scrutiny",
    name: "Customs Scrutiny",
    desc: "Adds 5% extra income tax until cleansed at the Shipyard for 20 Gold.",
  },
};

const EVENTS = [
  {
    id: "floating_wreck",
    title: "Drifting Merchant Wreck",
    text: "Your lookout spots timber and sealed crates bobbing in the mist beside a shattered hull.",
    choices: [
      {
        label: "Salvage the cargo hold",
        detail: "Gain 2 Silk and 2 Tea, small risk of Barnacle Hull",
        action: () => {
          game.inventory.Silk += 2;
          game.inventory.Tea += 2;
          if (Math.random() < 0.35 && !hasBane("barnacle_hull")) {
            addBane("barnacle_hull");
            return "Recovered 2 Silk and 2 Tea, though reef barnacles clung to the hull!";
          }
          return "Recovered 2 Silk and 2 Tea cleanly from the drifting crates!";
        },
      },
      {
        label: "Rescue stranded apprentice",
        detail: "Add a free Weaver to your workshop",
        action: () => {
          game.weavers.push({
            task: null,
            producedCount: 0,
            isSkilled: false,
          });
          return "A grateful Weaver joined your workshop!";
        },
      },
      {
        label: "Search the captain cabin",
        detail: "Gain 24 Gold",
        action: () => {
          game.money += 24;
          return "Found a waterlogged strongbox containing 24 Gold!";
        },
      },
    ],
  },
  {
    id: "wandering_antiquarian",
    title: "Wandering Antiquarian",
    text: "A veiled collector boards at anchor and offers an ancient maritime relic from a distant dynasty.",
    choices: [
      {
        label: "Purchase relic for 28 Gold",
        detail:
          "Gain a random unowned Relic, or 35 Reputation if all are owned",
        condition: () => game.money >= 28,
        action: () => {
          game.money -= 28;
          const r = grantRandomRelic();
          return r
            ? `Acquired ${r.name}!`
            : "No new relics left, gained 35 Reputation instead!";
        },
      },
      {
        label: "Trade 3 Silk for a Relic",
        detail:
          "Spend 3 Silk to claim a random unowned Relic, or 35 Reputation if all are owned",
        condition: () => (game.inventory.Silk || 0) >= 3,
        action: () => {
          game.inventory.Silk -= 3;
          const r = grantRandomRelic();
          return r
            ? `Traded Silk for ${r.name}!`
            : "Traded Silk for 35 Reputation!";
        },
      },
      {
        label: "Decline politely",
        detail: "Gain 8 Reputation for swift navigation",
        action: () => {
          game.score += 8;
          return "Departed on schedule and gained 8 Reputation.";
        },
      },
    ],
  },
  {
    id: "pirate_toll",
    title: "Corsair Blockade",
    text: "Swift junks block the channel ahead, demanding tribute for safe passage through the strait.",
    choices: [
      {
        label: "Pay 18 Gold tribute",
        detail: "Safe passage with no cargo loss",
        condition: () => game.money >= 18,
        action: () => {
          game.money -= 18;
          return "Paid 18 Gold toll and cleared the strait safely.";
        },
      },
      {
        label: "Surrender 2 Hemp and 1 Tea",
        detail: "Keep your gold intact",
        condition: () =>
          (game.inventory.Hemp || 0) >= 2 &&
          (game.inventory.Tea || 0) >= 1,
        action: () => {
          game.inventory.Hemp -= 2;
          game.inventory.Tea -= 1;
          return "Handed over supplies and slipped past the blockade.";
        },
      },
      {
        label: "Run the blockade at full sail",
        detail:
          "Dragon Warship always succeeds; otherwise 60% chance for 20 Reputation, 40% chance to lose up to 25 Gold",
        action: () => {
          if (
            game.shipTypeId === "dragon_warship" ||
            Math.random() < 0.6
          ) {
            game.score += 20;
            return "Outran the corsairs! Crew morale surged for 20 Reputation!";
          }
          const loss = Math.max(0, Math.min(game.money, 25));
          if (loss > 0) {
            game.money -= loss;
            return `Grazed by cannon fire! Emergency repairs cost ${loss} Gold.`;
          }
          return "Grazed by cannon fire! With an empty treasury, no gold was lost.";
        },
      },
    ],
  },
  {
    id: "sudden_squall",
    title: "Tempest on the Horizon",
    text: "Dark clouds roll across the East Sea as waves slam against the bow.",
    choices: [
      {
        label: "Ride the gale",
        detail:
          "Storm Lantern or Dragon Warship grants 12 Reputation; otherwise lose 1 raw good if carried",
        action: () => {
          if (
            hasRelic("storm_lantern") ||
            game.shipTypeId === "dragon_warship"
          ) {
            game.score += 12;
            return "Storm defenses held steady! Gained 12 Reputation!";
          }
          const owned = RESOURCES.filter(
            (r) => (game.inventory[r] || 0) > 0,
          );
          if (owned.length) {
            const lost = choice(owned);
            game.inventory[lost]--;
            return `A rogue wave washed 1 ${lost} overboard.`;
          }
          return "Weathered the squall with an empty deck and zero losses.";
        },
      },
      {
        label: "Hire local pilot for 12 Gold",
        detail: "Avoid all damage and gain 10 Reputation",
        condition: () => game.money >= 12,
        action: () => {
          game.money -= 12;
          game.score += 10;
          return "Skilled coastal pilot steered you clear for 10 Reputation!";
        },
      },
    ],
  },
  {
    id: "guild_auction",
    title: "Secret Guild Auction",
    text: "Port elders invite captains to bid on surplus imperial stores.",
    choices: [
      {
        label: "Bid 20 Gold on mystery crate",
        detail:
          "Receive 1 random crafted good, small risk of Customs Scrutiny",
        condition: () => game.money >= 20,
        action: () => {
          game.money -= 20;
          const prod = choice(PRODUCTS);
          game.inventory[prod] = (game.inventory[prod] || 0) + 1;
          if (Math.random() < 0.3 && !hasBane("customs_scrutiny")) {
            addBane("customs_scrutiny");
            return `Won the auction! Unpacked 1 ${prod}, though harbor inspectors noted the ledger (Customs Scrutiny)!`;
          }
          return `Won the auction! Unpacked 1 ${prod}!`;
        },
      },
      {
        label: "Share market charts",
        detail: "Reveal 1 guaranteed order for the Orders step",
        condition: () => game.phase2DemandTags.length > 0,
        action: () => {
          const revealed = revealFreeIntel();
          return revealed
            ? "Elders shared harbor manifests! 1 order is now guaranteed for the Orders step."
            : "The elders had no new manifests to share.";
        },
      },
      {
        label: "Decline the auction",
        detail: "Leave empty handed and continue to the Orders step",
        action: () => {
          return "Declined the elders' auction and continued to port orders.";
        },
      },
    ],
  },
];

const ACHIEVEMENTS = [
  {
    id: "first_win",
    name: "Sea Master",
    desc: `Complete all ${MAX_ROUNDS} voyages without bankruptcy.`,
  },
  {
    id: "tycoon_300",
    name: "Silk Road Legend",
    desc: `Complete all ${MAX_ROUNDS} voyages with at least 300 Reputation.`,
  },
  {
    id: "rich_250",
    name: "Golden Fleet",
    desc: "Hold 250 Gold or more at any point.",
  },
  {
    id: "relic_3",
    name: "Relic Hunter",
    desc: "Collect 3 or more Relics in a single run.",
  },
  {
    id: "full_rig",
    name: "Master Shipwright",
    desc: "Upgrade your vessel to Level 3.",
  },
  {
    id: "artisan_guild",
    name: "Guild Magnate",
    desc: "Employ 3 or more artisans simultaneously.",
  },
];
