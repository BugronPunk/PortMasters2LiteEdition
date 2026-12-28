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
    desc: "Begins with a Hull Level 1 ship, 110 Gold, and a Brass Sextant that boosts order Reputation by 15%.",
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
    desc: "Begins with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou for rapid Skilled promotion.",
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
    desc: "Begins with 135 Gold and the Shadow Ledger, boosting order Gold by 10% with a 25% chance to waive VAT on each order.",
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
    desc: "Begins with 95 Gold, Broker Rumors that cost 2 Gold, 1 free Broker Rumor per voyage, and the Jade Abacus.",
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
    desc: "Begins with 105 Gold, 10% bonus order Reputation, and the Porcelain Teapot for Tea and Sachet orders.",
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
    desc: "Begins with a Hull Level 1 ship, 120 Gold, Ivory Dice for a free market reroll and Boon reroll each voyage, plus the Storm Lantern.",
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
    desc: "Dependable wooden ship with standard 15 Gold maintenance and balanced cargo handling.",
  },
  {
    id: "swift_clipper",
    name: "Swift Clipper",
    unlockRank: 2,
    effectLabel: "3g Freight Discount",
    desc: "Sleek cedar rigging adds 3 Gold to your Freight discount on every order, with a minimum Freight of 4 Gold.",
  },
  {
    id: "treasure_carrack",
    name: "Treasure Carrack",
    unlockRank: 4,
    effectLabel: "Extra Bay & 10% Gold",
    desc: "Gilded hold grants 1 extra Module Bay at all Hull Levels and 10% bonus Gold on every order.",
  },
  {
    id: "dragon_warship",
    name: "Dragon Warship",
    unlockRank: 6,
    effectLabel: "Storm Shield, 15% Rep, +3 Maintenance",
    desc: "Armored imperial hull blocks storm cargo loss and adds 12 Reputation when riding out a Tempest, grants 15% extra order Reputation, always runs pirate blockades safely, and adds 3 Gold to Ship maintenance.",
  },
];

const RANK_THRESHOLDS = [0, 100, 240, 420, 650, 920, 1250, 1650];

const SEA_LANES = [
  {
    id: "tradewind",
    name: "Calm Tradewinds",
    tag: "Balanced",
    riskLabel: "45% encounter",
    desc: "Steady seas with normal prices and rewards, and fewer encounters than other lanes.",
    pros: [
      "Standard market prices and order payouts",
      "Calmer waters with the lowest encounter chance (45%)",
    ],
    cons: [],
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
    riskLabel: "85% encounter",
    desc: "Freight fees are halved and order gold rises by 5% this voyage, while encounters become much more likely.",
    pros: [
      "Freight fees cut in half on every order",
      "+5% bonus gold on completed orders",
    ],
    cons: ["High encounter chance on the open sea (85%)"],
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
    riskLabel: "55% encounter",
    desc: "Orders grant 20% extra reputation and port tariffs add 3 Gold per cargo purchase, with slightly more encounters than calm waters.",
    pros: ["+20% Reputation earned on every order"],
    cons: [
      "+3g imperial tariff on each market purchase",
      "Patrolled waters with 55% encounter chance",
    ],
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
    riskLabel: "80% encounter",
    desc: "Order rewards rise by 20%, crafted goods appear more often in the market, and encounters become more likely.",
    pros: [
      "+20% order gold across all ports",
      "Crafted goods appear more often in the market",
    ],
    cons: ["Treacherous waters with 80% encounter chance"],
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
    gain: "Halves freight fees on Silk, Cotton, Brocade, and Sachet orders",
    focus: "Best when shipping Silk goods",
    desc: "Freight cost is halved on orders containing Silk, Cotton Clothes, Brocade, or Sachet during this voyage.",
    modifiers: { transport_silk_discount: 0.5 },
  },
  {
    id: "favorable_tides",
    name: "Favorable Tides",
    gain: "+4g freight discount on every order (4g minimum fee)",
    focus: "Steady savings on all orders",
    desc: "Adds 4 Gold to your freight discount on every order this voyage, with a minimum freight fee of 4 Gold.",
    modifiers: { transport_flat_discount: 4 },
  },
  {
    id: "merchant_charm",
    name: "Merchant Charm",
    gain: "15% off every cargo lot in the port market",
    focus: "Best when buying several market lots",
    desc: "Receive a 15% discount on all port cargo purchases this voyage.",
    modifiers: { purchase_discount: 0.15 },
  },
  {
    id: "artisan_inspiration",
    name: "Artisan Inspiration",
    gain: "Each working artisan crafts +1 extra good at Dock",
    focus: "Requires hired artisans",
    desc: "Every artisan assigned a craft produces 1 extra crafted good at settlement.",
    modifiers: { worker_bonus_production: 1 },
  },
  {
    id: "emergency_loan",
    name: "Guild Credit",
    gain: "+40g added to your treasury right away",
    focus: "No repayment, great for early expansion",
    desc: "Gain 40 Gold immediately with zero repayment obligations.",
    modifiers: { instant_gold: 40 },
  },
  {
    id: "tax_shelter",
    name: "Tax Shelter",
    gain: "Lowers Income tax rate from 10% to 5%",
    focus: "Best on high profit voyages",
    desc: "Base voyage Income tax rate drops to 5% when leaving the Shipyard.",
    modifiers: { income_tax_override: 0.05 },
  },
  {
    id: "hemp_monopoly",
    name: "Hemp Charter",
    gain: "Hemp costs 2g less per unit in the market",
    focus: "Best for stocking raw Hemp or weaving",
    desc: "Hemp purchase prices drop by 2 Gold per unit across all ports.",
    modifiers: { hemp_price_reduction: 2 },
  },
  {
    id: "master_apprentice",
    name: "Apprentice Guild",
    gain: "Cuts all artisan wages and severance in half",
    focus: "Best when hiring or running a workshop",
    desc: "All artisan wages and severance are halved during this voyage.",
    modifiers: { hire_discount: 0.5 },
  },
  {
    id: "golden_manifest",
    name: "Golden Manifest",
    gain: "+15% Gold and +10 Reputation on every order",
    focus: "Strong reward boost across all ports",
    desc: "All trade orders yield 15% bonus Gold and 10 bonus Reputation.",
    modifiers: { order_gold_bonus: 0.15, order_rep_bonus: 10 },
  },
];

const MODULES = [
  {
    id: "smugglers_hold",
    name: "Smuggler Hold",
    gain: "Cargo Market lots cost 15% less",
    tradeoff: "Income tax rises by 20%",
    desc: "Cargo Market purchases cost 15% less. Income tax rises by 20%.",
  },
  {
    id: "bulk_hauler",
    name: "Bulk Hauler Rig",
    gain: "Freight drops by 1g per item on every order",
    tradeoff: "Ship upgrades cost +15g more",
    desc: "Freight drops by 1 Gold per item. Ship upgrades cost 15 Gold more.",
  },
  {
    id: "artisans_workshop",
    name: "Artisan Workshop",
    gain: "Artisans craft +1 extra good per task",
    tradeoff: "Artisan wages rise by 20%",
    desc: "Artisans craft 1 extra good per task. Artisan wages rise by 20%.",
  },
  {
    id: "tax_evasion",
    name: "Double Ledger",
    gain: "Income tax and VAT are cut in half",
    tradeoff: "15% Tax Audit risk per order costing up to 20g",
    desc: "Income tax and VAT are halved. Each order has a 15% Tax Audit risk costing up to 20 Gold.",
  },
  {
    id: "silk_monopoly",
    name: "Silk Charter Rig",
    gain: "0g Freight and +20% Gold on Silk, Cotton, Brocade, and Sachet orders",
    tradeoff: null,
    desc: "Freight drops to zero on orders containing Silk, Cotton Clothes, Brocade, or Sachet. Those orders pay 20% bonus Gold.",
  },
  {
    id: "brokers_network",
    name: "Broker Network",
    gain: "Broker Rumors drop to 2g and reveal up to 2 guaranteed orders each",
    tradeoff: null,
    desc: "Broker Rumors cost 2 Gold and each purchase reveals up to 2 guaranteed orders.",
  },
  {
    id: "salvage_crane",
    name: "Salvage Crane",
    gain: "30% chance to refund full Freight when shipping an order",
    tradeoff: null,
    desc: "30% chance to refund full Freight when completing an order.",
  },
  {
    id: "overdrive_engine",
    name: "Oar Overdrive",
    gain: "Freight drops by 5g on every order",
    tradeoff: "Ship maintenance rises by +10g each voyage",
    desc: "Freight drops by 5 Gold per order. Ship maintenance rises by 10 Gold.",
  },
];

const RELICS = {
  brass_sextant: {
    id: "brass_sextant",
    name: "Brass Sextant",
    desc: "All completed orders grant 15% extra Reputation.",
  },
  loom_of_suzhou: {
    id: "loom_of_suzhou",
    name: "Loom of Suzhou",
    desc: "Artisans promote to Skilled after crafting just 1 good.",
  },
  shadow_ledger: {
    id: "shadow_ledger",
    name: "Shadow Ledger",
    desc: "Orders grant 10% bonus Gold and 25% chance to waive VAT.",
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
    desc: "Orders containing Tea or Sachet pay 25% bonus Gold.",
  },
  lucky_dice: {
    id: "lucky_dice",
    name: "Ivory Dice",
    desc: "Your first Cargo Market reroll and Voyage Boon reroll each voyage are free.",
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
    desc: "Adds 3 Gold Freight to every order until cleansed at the Shipyard for 20 Gold.",
  },
  customs_scrutiny: {
    id: "customs_scrutiny",
    name: "Customs Scrutiny",
    desc: "Adds 5% extra Income tax until cleansed at the Shipyard for 20 Gold.",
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
        tags: [
          { tone: "gain", text: "+2 Silk, +2 Tea" },
          {
            tone: "risk",
            text: "35% Barnacle Hull (+3g freight)",
            baneId: "barnacle_hull",
          },
        ],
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
        tags: [
          { tone: "gain", text: "+1 Weaver" },
          { tone: "cost", text: "+8g wage each dock" },
        ],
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
        tags: [
          { tone: "gain", text: "+24g" },
          { tone: "safe", text: "No risk" },
        ],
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
        tags: [
          { tone: "cost", text: "-28g" },
          { tone: "gain", text: "+1 Permanent Relic" },
        ],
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
        tags: [
          { tone: "cost", text: "-3 Silk" },
          { tone: "gain", text: "+1 Permanent Relic" },
        ],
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
        tags: [
          { tone: "gain", text: "+8 Rep" },
          { tone: "safe", text: "No cost" },
        ],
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
        tags: [
          { tone: "cost", text: "-18g" },
          { tone: "safe", text: "Guaranteed safe" },
        ],
        condition: () => game.money >= 18,
        action: () => {
          game.money -= 18;
          return "Paid 18 Gold toll and cleared the strait safely.";
        },
      },
      {
        label: "Surrender 2 Hemp and 1 Tea",
        detail: "Keep your gold intact",
        tags: [
          { tone: "cost", text: "-2 Hemp, -1 Tea" },
          { tone: "safe", text: "Protects gold" },
        ],
        condition: () =>
          (game.inventory.Hemp || 0) >= 2 && (game.inventory.Tea || 0) >= 1,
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
        tags: [
          { tone: "gain", text: "60% +20 Rep" },
          { tone: "risk", text: "40% lose up to 25g" },
        ],
        action: () => {
          if (game.shipTypeId === "dragon_warship" || Math.random() < 0.6) {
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
        tags: [
          { tone: "risk", text: "Lose 1 raw good" },
          { tone: "safe", text: "Storm shield gives +12 Rep" },
        ],
        action: () => {
          if (
            hasRelic("storm_lantern") ||
            game.shipTypeId === "dragon_warship"
          ) {
            game.score += 12;
            return "Storm defenses held steady! Gained 12 Reputation!";
          }
          const owned = RESOURCES.filter((r) => (game.inventory[r] || 0) > 0);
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
        tags: [
          { tone: "cost", text: "-12g" },
          { tone: "gain", text: "+10 Rep" },
          { tone: "safe", text: "No cargo loss" },
        ],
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
        detail: "Receive 1 random crafted good, small risk of Customs Scrutiny",
        tags: [
          { tone: "cost", text: "-20g" },
          { tone: "gain", text: "+1 Crafted good" },
          {
            tone: "risk",
            text: "30% Customs Scrutiny (+5% tax)",
            baneId: "customs_scrutiny",
          },
        ],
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
        tags: [
          { tone: "gain", text: "+1 Guaranteed order" },
          { tone: "safe", text: "Free" },
        ],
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
        tags: [{ tone: "safe", text: "No cost or risk" }],
        action: () => {
          return "Declined the elders' auction and continued to port orders.";
        },
      },
    ],
  },
];

const GLOSSARY = {
  artisans: {
    term: "Artisans (Wages, Skilled, Severance)",
    short: "Optional workshop staff who craft goods for the next voyage.",
    body: "Three classes exist: Weavers (8g wage), Master Artisans (12g), and Sachet Makers (20g). Raw materials leave your hold when assigned, and crafted goods arrive at Dock settlement after Port Orders. Every hired artisan collects wages at Dock even if idle. Releasing an idle artisan pays 1 voyage wage as severance. After crafting 2 goods (or 1 with Loom of Suzhou), an artisan promotes to Skilled and doubles base output.",
  },
  bankruptcy: {
    term: "Bankruptcy",
    short: "Running short of Gold for Upkeep at Dock.",
    body: "Occurs if your Gold cannot cover Artisan wages (with at least 1g left) or Ship maintenance at Dock settlement. Solo runs end immediately while keeping XP and Rank; multiplayer captains sit out while remaining players finish.",
  },
  rumor: {
    term: "Broker Rumor",
    short: "Paid preview of a guaranteed Port Order.",
    body: "Costs 5g (2g with Harbor Oracle or Broker Network) in the Cargo Market. Each Rumor reveals a port and good guaranteed to appear in Port Orders this voyage so you can buy exact cargo.",
  },
  rank: {
    term: "Captain Rank & XP",
    short: "Permanent account progression across runs.",
    body: "Every completed order, cleared voyage, and finished solo or multiplayer run grants XP. Higher Captain Ranks permanently unlock new Captains and Ships.",
  },
  crafted: {
    term: "Crafted Goods",
    short: "Linen Clothes, Cotton Clothes, Brocade, and Sachet.",
    body: "Higher value goods either bought directly in the Cargo Market or crafted by Artisans from raw goods. Standard crafted orders pay 5% VAT on estimated profit; Elite orders do not.",
  },
  elite: {
    term: "Elite Order",
    short: "High reward order on Voyages 3, 5, 7, and 8.",
    body: "Requires 1 raw good and 1 crafted good. Pays +25 bonus Reputation and a permanent Relic (or +35 bonus Reputation if you already own all 8 Relics), with zero VAT.",
  },
  freight: {
    term: "Freight",
    short: "Shipping fee deducted from every Port Order.",
    body: "Base Freight is 2g per item shipped. Each Hull Level cuts Freight by 5g down to a 4g floor. Modules, Sea Lanes, and Voyage Boons can reduce it further, even to 0g.",
  },
  gold: {
    term: "Gold (g)",
    short: "Operating currency that keeps your fleet afloat.",
    body: "Used to buy cargo lots, Broker Rumors, Rerolls, Ship upgrades, Bane cleanses, Upkeep, and Income tax. Gold also breaks ties in multiplayer standings.",
  },
  hull: {
    term: "Hull Level",
    short: "Permanent Ship upgrade tier from Level 0 to Level 3.",
    body: "Upgraded at the Shipyard for 15g, 25g, and 40g (+15g with Bulk Hauler Rig). Each Hull Level cuts Freight by 5g (down to a 4g floor) and opens 1 permanent Module Bay.",
  },
  tax: {
    term: "Income Tax",
    short: "10% tax on net voyage profit paid leaving the Shipyard.",
    body: "Calculated as 10% of (voyage revenue minus voyage costs) when departing the Shipyard. If costs exceed revenue, Income tax is 0g. Income tax takes at most your remaining Gold and never causes bankruptcy.",
  },
  keep: {
    term: "Keep (Market Offer)",
    short: "Saves 1 unbought market lot for the next voyage.",
    body: "Clicking Keep on an unbought lot in the Cargo Market reserves that exact lot to appear in slot 1 of the next voyage's Cargo Market.",
  },
  bane: {
    term: "Maritime Bane",
    short: "Lingering penalty from risky encounters.",
    body: "Stays active across voyages until cleansed at the Shipyard for 20g each. Barnacle Hull adds +3g Freight to every order; Customs Scrutiny adds +5% to Income tax.",
  },
  encounter: {
    term: "Maritime Encounter",
    short: "Open sea event between Cargo and Port Orders.",
    body: "Triggers based on your Sea Lane's encounter chance (45% to 85%). Every choice shows colored Cost, Gain, Risk, and Safe badges, followed by an Outcome summary before Port Orders.",
  },
  bay: {
    term: "Module Bay",
    short: "Permanent Ship slot that holds 1 Ship Module.",
    body: "Your Ship unlocks 1 Module Bay per Hull Level (plus 1 extra bay at every level on Treasure Carrack, up to 4 bays total). Drafting or swapping a module into a bay is always free.",
  },
  net_gold: {
    term: "Net Gold",
    short: "Immediate cash payout from shipping an order.",
    body: "Equals Order Reward minus Freight minus VAT, plus fixed bonuses such as Jade Abacus (+4g). Green means profit on delivery; red means Freight and VAT exceed the reward.",
  },
  raw: {
    term: "Raw Goods",
    short: "Hemp, Silk, and Tea.",
    body: "Base commodities traded at all five ports. Used both to fill simple raw Port Orders (with no VAT) and as crafting materials for Artisans.",
  },
  relic: {
    term: "Relic",
    short: "Permanent passive treasure with zero downside.",
    body: "Uses no Module Bays and lasts the entire run. Earned from starting Captains, Elite Orders, clearing Voyage 4 (Milestone Relic), and Wandering Antiquarian encounters.",
  },
  reputation: {
    term: "Reputation (Rep)",
    short: "Your winning score across all 8 voyages.",
    body: "Earned by completing Port Orders and select Encounters. Highest Reputation wins multiplayer matches and determines your solo title rating.",
  },
  reroll: {
    term: "Reroll",
    short: "Replaces the current batch of choices.",
    body: "Voyage Boon reroll costs 5g, Cargo Market reroll costs 6g (first of each is free per voyage with Ivory Dice), and Shipyard Module reroll is free once per Dock visit.",
  },
  safe: {
    term: "Safe & Short",
    short: "Your Gold cushion above upcoming bills.",
    body: "Before Dock, Safe shows how much Gold you can spend and still cover Upkeep (Artisan wages plus Ship maintenance). Inside the Shipyard, it shows Gold above estimated Income tax.",
  },
  lane: {
    term: "Sea Lane & Imperial Tariff",
    short: "Route modifiers lasting 1 voyage.",
    body: "Picked at the start of every voyage. Sets Freight multiplier, order Gold or Reputation bonuses, and open sea encounter chance. Imperial Escort adds a +3g Imperial Tariff to every Cargo Market purchase.",
  },
  maintenance: {
    term: "Ship Maintenance",
    short: "Fixed Ship bill paid every Dock Settlement.",
    body: "Base Ship maintenance is 15g per voyage (+3g on Dragon Warship, +10g with Oar Overdrive, minus 4g with Golden Anchor down to a 5g minimum).",
  },
  module: {
    term: "Ship Module & Tax Audit",
    short: "Free permanent upgrade fitted into a Module Bay.",
    body: "Drafted or swapped for 0g at the Shipyard once a Module Bay is open. Most modules pair a permanent bonus with a tradeoff. Double Ledger halves taxes but adds a 15% Tax Audit risk per order costing up to 20g.",
  },
  surge: {
    term: "Surge (+25%)",
    short: "Featured high demand port and good each voyage.",
    body: "One port and one good surge each voyage. Any Port Order at that port or containing that good pays +25% bonus Gold.",
  },
  upkeep: {
    term: "Upkeep",
    short: "Artisan wages plus Ship maintenance, paid at Dock.",
    body: "Your mandatory bill at the end of every voyage. Artisan wages deduct automatically on arrival; Ship maintenance is confirmed at Dock Settlement before entering the Shipyard.",
  },
  vat: {
    term: "VAT (Value Added Tax)",
    short: "5% profit tax on standard crafted orders.",
    body: "Charged on estimated profit (selling price minus average material cost and Artisan wage) for standard crafted orders. Raw orders and Elite Orders never pay VAT.",
  },
  voyage: {
    term: "Voyage",
    short: "One full round of 4 stages (8 voyages per run).",
    body: "Every game lasts 8 Voyages. Clearing Voyage 4 awards a free Milestone Relic (or +35 Reputation if all 8 Relics are owned).",
  },
  boon: {
    term: "Voyage Boon",
    short: "Free temporary bonus for 1 voyage only.",
    body: "Drafted right after choosing your Sea Lane. Has zero downside and expires automatically when the voyage ends.",
  },
};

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
