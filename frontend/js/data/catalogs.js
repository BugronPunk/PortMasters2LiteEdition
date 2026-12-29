"use strict";

const BANE_CLEANSE_COST = 20;
const MAX_ROUNDS = 8;
const RESOURCES = ["Hemp Cloth", "Silk", "Tea Leaves"];
const PRODUCTS = ["Hemp Garb", "Cloth Tunic", "Fine Brocade", "Scented Sachet"];
const PORTS = ["Quanzhou", "Guangzhou", "Ningbo", "Yangzhou", "Hangzhou"];

const RECIPES = {
  "Hemp Garb": {
    materials: { "Hemp Cloth": 2 },
    worker_type: "weaver",
  },
  "Cloth Tunic": {
    materials: { "Hemp Cloth": 2, Silk: 1 },
    worker_type: "weaver",
  },
  "Fine Brocade": { materials: { Silk: 3 }, worker_type: "master" },
  "Scented Sachet": {
    materials: { Silk: 1, "Tea Leaves": 2 },
    worker_type: "sachet_maker",
  },
};

const COMMODITIES = {
  "Hemp Cloth": { ports: ["Quanzhou", "Ningbo"], basePrice: [3, 6] },
  Silk: { ports: ["Hangzhou", "Yangzhou"], basePrice: [6, 10] },
  "Tea Leaves": {
    ports: ["Guangzhou", "Quanzhou"],
    basePrice: [10, 14],
  },
};

const PRODUCT_PRICES = {
  "Hemp Garb": [30, 42],
  "Cloth Tunic": [50, 65],
  "Fine Brocade": [70, 90],
  "Scented Sachet": [95, 120],
};

const RESOURCE_PROBS = { "Hemp Cloth": 0.4, Silk: 0.35, "Tea Leaves": 0.25 };
const WAGES = { weaver: 8, master: 12, sachet_maker: 20 };
const WORKER_TASKS = {
  weaver: ["Hemp Garb", "Cloth Tunic"],
  master: ["Hemp Garb", "Cloth Tunic", "Fine Brocade"],
  sachet_maker: ["Scented Sachet"],
};

const CAPTAINS = [
  {
    id: "fleet_commander",
    name: "Fleet Commander",
    title: "Naval Tactician",
    unlockRank: 1,
    desc: "Begins with a Level 1 Flagship, 110 Gold, and a Brass Sextant that boosts base order Renown by 15%.",
    perk: "15% extra base order Renown. Starts with a Level 1 Flagship.",
    startGold: 110,
    startShip: 1,
    startInv: { "Hemp Cloth": 8, Silk: 5, "Tea Leaves": 3 },
    startRelic: "brass_sextant",
    startWorker: null,
  },
  {
    id: "silk_guildmaster",
    name: "Silk Guildmaster",
    title: "Artisan Patron",
    unlockRank: 1,
    desc: "Begins with 85 Gold, extra Silk, a hired Weaver, and the Loom of Suzhou for rapid Skilled promotion.",
    perk: "Starts with a hired Weaver who becomes Skilled after 1 good.",
    startGold: 85,
    startShip: 0,
    startInv: { "Hemp Cloth": 9, Silk: 7, "Tea Leaves": 3 },
    startRelic: "loom_of_suzhou",
    startWorker: "weaver",
  },
  {
    id: "shadow_corsair",
    name: "Shadow Corsair",
    title: "Black Tide Raider",
    unlockRank: 2,
    desc: "Begins with 135 Gold and the Shadow Ledger, boosting order Gold by 10% with a 25% chance to waive VAT on each order.",
    perk: "10% extra order Gold and a 25% chance to waive VAT.",
    startGold: 135,
    startShip: 0,
    startInv: { "Hemp Cloth": 6, Silk: 4, "Tea Leaves": 4 },
    startRelic: "shadow_ledger",
    startWorker: null,
  },
  {
    id: "harbor_oracle",
    name: "Harbor Oracle",
    title: "Broker Savant",
    unlockRank: 3,
    desc: "Begins with 95 Gold, Broker's Whispers that cost 2 Gold, 1 free Broker's Whisper each round, and the Jade Abacus.",
    perk: "One free Broker's Whisper each round. Extra ones cost 2 Gold.",
    startGold: 95,
    startShip: 0,
    startInv: { "Hemp Cloth": 7, Silk: 5, "Tea Leaves": 5 },
    startRelic: "jade_abacus",
    startWorker: null,
  },
  {
    id: "imperial_envoy",
    name: "Imperial Envoy",
    title: "Court Emissary",
    unlockRank: 5,
    desc: "Begins with 105 Gold, 10% bonus base order Renown, and the Porcelain Teapot for Tea Leaves and Scented Sachet orders.",
    perk: "10% bonus base order Renown on every voyage.",
    startGold: 105,
    startShip: 0,
    startInv: { "Hemp Cloth": 6, Silk: 6, "Tea Leaves": 6 },
    startRelic: "porcelain_teapot",
    startWorker: null,
  },
  {
    id: "grand_navigator",
    name: "Grand Navigator",
    title: "Horizon Master",
    unlockRank: 7,
    desc: "Begins with a Level 1 Flagship, 120 Gold, Ivory Dice for a free market reroll and Fortune reroll each round, plus the Storm Lantern.",
    perk: "Free Cargo Market and Fortune rerolls every round.",
    startGold: 120,
    startShip: 1,
    startInv: { "Hemp Cloth": 8, Silk: 6, "Tea Leaves": 4 },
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
    effectLabel: "Balanced",
    desc: "Dependable wooden ship with standard 15 Gold Ship upkeep and balanced cargo handling.",
  },
  {
    id: "swift_clipper",
    name: "Swift Clipper",
    unlockRank: 2,
    effectLabel: "3g Shipping Discount",
    desc: "Sleek cedar rigging adds 3 Gold to your Shipping discount on every order, with a 4 Gold minimum before modules and lanes.",
  },
  {
    id: "treasure_carrack",
    name: "Treasure Carrack",
    unlockRank: 4,
    effectLabel: "Extra Slot & 10% Gold",
    desc: "Gilded hold grants 1 extra module slot at all Flagship Levels and 10% bonus Gold on every order.",
  },
  {
    id: "dragon_warship",
    name: "Dragon Warship",
    unlockRank: 6,
    effectLabel: "Storm Shield, 15% Renown, +3 Upkeep",
    desc: "Armored imperial hull blocks storm cargo loss and adds 12 Renown when riding out a Tempest, grants 15% extra base order Renown, always runs pirate blockades safely, and adds 3 Gold to Ship upkeep.",
  },
];

const RANK_THRESHOLDS = [0, 100, 240, 420, 650, 920, 1250, 1650];

const SEA_LANES = [
  {
    id: "tradewind",
    brief: ["Normal prices and payouts", "The quietest water of any lane"],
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
    brief: ["Shipping cut in half", "5% extra order Gold"],
    name: "Monsoon Shortcut",
    tag: "Fast Shipping",
    riskLabel: "85% encounter",
    desc: "Shipping fees are halved and order Gold rises by 5% this round, while encounters become much more likely.",
    pros: [
      "Shipping fees cut in half on every order",
      "+5% bonus Gold on completed orders",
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
    brief: ["20% extra base Renown", "3 Gold tariff on every purchase"],
    name: "Imperial Escort",
    tag: "Prestige",
    riskLabel: "55% encounter",
    desc: "Orders grant 20% extra base Renown and port tariffs add 3 Gold per cargo purchase, with slightly more encounters than calm waters.",
    pros: ["+20% base Renown earned on every order"],
    cons: [
      "+3g Imperial Tariff on each market purchase",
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
    brief: ["20% extra order Gold", "More crafted goods in the market"],
    name: "Smuggler Cove",
    tag: "Volatile",
    riskLabel: "80% encounter",
    desc: "Order rewards rise by 20%, crafted goods appear more often in the market, and encounters become more likely.",
    pros: [
      "+20% order Gold across all ports",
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
    name: "Silk Road Tailwind",
    gain: "Halves Shipping on Silk, Cloth Tunic, Fine Brocade, and Scented Sachet orders",
    focus: "Best when shipping silk goods",
    desc: "Shipping is halved for orders containing Silk, Cloth Tunic, Fine Brocade or Scented Sachet this round.",
    modifiers: { transport_silk_discount: 0.5 },
  },
  {
    id: "favorable_tides",
    name: "Favorable Tides",
    gain: "Base Shipping drops by 4 Gold on every order (4 Gold minimum)",
    focus: "Steady savings on all orders",
    desc: "Base Shipping drops by 4 Gold on every order this round, with a 4 Gold minimum.",
    modifiers: { transport_flat_discount: 4 },
  },
  {
    id: "merchant_charm",
    name: "Merchant's Charm",
    gain: "15% off every cargo lot in the Cargo Market",
    focus: "Best when buying several market lots",
    desc: "Take 15% off cargo lot prices this round, before Hemp Monopoly's flat reduction and Imperial Tariff.",
    modifiers: { purchase_discount: 0.15 },
  },
  {
    id: "artisan_inspiration",
    name: "Artisan's Inspiration",
    gain: "Every working artisan produces 1 extra item",
    focus: "Requires hired artisans",
    desc: "Every assigned artisan produces 1 extra item this round.",
    modifiers: { worker_bonus_production: 1 },
  },
  {
    id: "emergency_loan",
    name: "Emergency Loan",
    gain: "+40 Gold added to your treasury right away",
    focus: "No repayment, great for early expansion",
    desc: "Gain 40 Gold immediately.",
    modifiers: { instant_gold: 40 },
  },
  {
    id: "tax_shelter",
    name: "Tax Relief",
    gain: "Lowers the base Income tax rate from 10% to 5%",
    focus: "Best on high profit rounds",
    desc: "Base Income tax rate drops to 5% this round.",
    modifiers: { income_tax_override: 0.05 },
  },
  {
    id: "hemp_monopoly",
    name: "Hemp Monopoly",
    gain: "Hemp Cloth costs 2 Gold less per unit",
    focus: "Best for stocking Hemp Cloth or weaving",
    desc: "Hemp Cloth purchase price drops by 2 Gold per unit this round.",
    modifiers: { hemp_price_reduction: 2 },
  },
  {
    id: "master_apprentice",
    name: "Apprentice Legacy",
    gain: "Halves all Artisan wages and severance pay",
    focus: "Best when managing hired artisans",
    desc: "All Artisan wages and severance pay are halved this round.",
    modifiers: { hire_discount: 0.5 },
  },
  {
    id: "golden_manifest",
    name: "Golden Manifest",
    gain: "+15% Gold and +10 Renown on every order",
    focus: "Strong reward boost across all ports",
    desc: "Every order pays 15% bonus Gold and 10 bonus Renown this round.",
    modifiers: { order_gold_bonus: 0.15, order_rep_bonus: 10 },
  },
];

const MODULES = [
  {
    id: "smugglers_hold",
    name: "Smuggler's Hold",
    gain: "Cargo Market purchases cost 15% less",
    tradeoff: "Income tax rises by 20%",
    desc: "Cargo lot prices drop by 15% before Imperial Tariff. Income tax bills are 20% higher.",
  },
  {
    id: "bulk_hauler",
    name: "Bulk Rigging",
    gain: "Shipping drops by 1 Gold per item",
    tradeoff: "Flagship upgrades cost 15 Gold more",
    desc: "Shipping drops by 1 Gold per item after the 4 Gold minimum. Flagship upgrades cost 15 Gold more.",
  },
  {
    id: "artisans_workshop",
    name: "Artisan's Workshop",
    gain: "Artisans produce 1 extra item",
    tradeoff: "Wages rise by 20%",
    desc: "Artisans produce 1 extra item. Wages rise by 20%, rounded down.",
  },
  {
    id: "tax_evasion",
    name: "Hidden Ledger",
    gain: "VAT and Income tax are halved",
    tradeoff: "15% Tax Audit risk per order, costing up to 20 Gold",
    desc: "Halves VAT and Income tax, rounded down. Each completed order has a 15% chance of an audit fine of up to 20 Gold.",
  },
  {
    id: "silk_monopoly",
    name: "Silk Monopoly",
    gain: "Free Shipping and +20% Gold on silk orders",
    tradeoff: null,
    desc: "Orders containing Silk, Cloth Tunic, Fine Brocade or Scented Sachet ship free, even with Barnacle Hull, and pay 20% more Gold.",
  },
  {
    id: "brokers_network",
    name: "Broker's Network",
    gain: "Broker's Whispers cost 2 Gold and reveal up to 2 clues",
    tradeoff: null,
    desc: "Each Broker's Whisper purchase costs 2 Gold and reveals up to 2 clues.",
  },
  {
    id: "salvage_crane",
    name: "Salvage Crane",
    gain: "30% chance to refund Shipping on a completed order",
    tradeoff: null,
    desc: "30% chance to refund Shipping when an order completes.",
  },
  {
    id: "overdrive_engine",
    name: "Overdrive Engine",
    gain: "Shipping drops by 5 Gold on every order",
    tradeoff: "Ship upkeep rises by 10 Gold",
    desc: "Shipping drops by 5 Gold on every order after the 4 Gold minimum. Ship upkeep rises by 10 Gold.",
  },
];

const RELICS = {
  brass_sextant: {
    id: "brass_sextant",
    name: "Brass Sextant",
    desc: "All completed orders grant 15% extra base Renown.",
  },
  loom_of_suzhou: {
    id: "loom_of_suzhou",
    name: "Loom of Suzhou",
    desc: "Artisans promote to Skilled after crafting just 1 item.",
  },
  shadow_ledger: {
    id: "shadow_ledger",
    name: "Shadow Ledger",
    desc: "Orders grant 10% bonus Gold and a 25% chance to waive VAT.",
  },
  jade_abacus: {
    id: "jade_abacus",
    name: "Jade Abacus",
    desc: "Earn 4 Gold immediately whenever you complete a trade order.",
  },
  golden_anchor: {
    id: "golden_anchor",
    name: "Golden Anchor",
    desc: "Ship upkeep is reduced by 4 Gold, down to a minimum of 5 Gold.",
  },
  porcelain_teapot: {
    id: "porcelain_teapot",
    name: "Porcelain Teapot",
    desc: "Orders containing Tea Leaves or Scented Sachet pay 25% bonus Gold.",
  },
  lucky_dice: {
    id: "lucky_dice",
    name: "Ivory Dice",
    desc: "Your first Cargo Market reroll and Fortune reroll each round are free.",
  },
  storm_lantern: {
    id: "storm_lantern",
    name: "Storm Lantern",
    desc: "When riding out a Tempest, protects your cargo and grants 12 Renown.",
  },
};

const BANES = {
  barnacle_hull: {
    id: "barnacle_hull",
    name: "Barnacle Hull",
    desc: "Adds 3 Gold Shipping to every order until cleansed at the Shipyard for 20 Gold. Silk Monopoly still waives Shipping on silk orders.",
  },
  customs_scrutiny: {
    id: "customs_scrutiny",
    name: "Customs Scrutiny",
    desc: "Adds 5 percentage points to your Income tax rate until cleansed at the Shipyard for 20 Gold.",
  },
};

function setEventOutcomeMeta(key, params = null) {
  const meta = { key, params };
  game._lastEventOutcomeMeta = meta;
  return typeof tEventOutcomeText === "function"
    ? tEventOutcomeText(meta)
    : key;
}

const EVENTS = [
  {
    id: "floating_wreck",
    title: "Drifting Merchant Wreck",
    text: "Your lookout spots timber and sealed crates bobbing in the mist beside a shattered hull.",
    choices: [
      {
        label: "Salvage the cargo hold",
        detail: "Gain 2 Silk and 2 Tea Leaves, small risk of Barnacle Hull",
        tags: [
          { tone: "gain", text: "+2 Silk, +2 Tea Leaves" },
          {
            tone: "risk",
            text: "35% Barnacle Hull (+3g Shipping)",
            baneId: "barnacle_hull",
          },
        ],
        action: () => {
          game.inventory.Silk += 2;
          game.inventory["Tea Leaves"] += 2;
          if (hasBane("barnacle_hull")) {
            return setEventOutcomeMeta("ev_out_wreck_bane_owned");
          }
          if (Math.random() < 0.35) {
            addBane("barnacle_hull");
            return setEventOutcomeMeta("ev_out_wreck_bane");
          }
          return setEventOutcomeMeta("ev_out_wreck_clean");
        },
      },
      {
        label: "Rescue stranded apprentice",
        detail: "Add a free Weaver to your workshop",
        tags: [
          { tone: "gain", text: "+1 Weaver" },
          { tone: "cost", text: "+8g base wages each Dock" },
        ],
        action: () => {
          game.weavers.push({
            task: null,
            producedCount: 0,
            isSkilled: false,
          });
          return setEventOutcomeMeta("ev_out_wreck_weaver");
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
          return setEventOutcomeMeta("ev_out_wreck_gold");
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
        detail: "Gain a random unowned Relic, or 35 Renown if all are owned",
        tags: [
          { tone: "cost", text: "-28g" },
          { tone: "gain", text: "+1 Permanent Relic" },
        ],
        condition: () => game.money >= 28,
        action: () => {
          game.money -= 28;
          const r = grantRandomRelic();
          return r
            ? setEventOutcomeMeta("ev_out_antiq_buy", { relicId: r.id })
            : setEventOutcomeMeta("ev_out_antiq_buy_rep");
        },
      },
      {
        label: "Trade 3 Silk for a Relic",
        detail:
          "Spend 3 Silk to claim a random unowned Relic, or 35 Renown if all are owned",
        tags: [
          { tone: "cost", text: "-3 Silk" },
          { tone: "gain", text: "+1 Permanent Relic" },
        ],
        condition: () => (game.inventory.Silk || 0) >= 3,
        action: () => {
          game.inventory.Silk -= 3;
          const r = grantRandomRelic();
          return r
            ? setEventOutcomeMeta("ev_out_antiq_silk", { relicId: r.id })
            : setEventOutcomeMeta("ev_out_antiq_silk_rep");
        },
      },
      {
        label: "Decline politely",
        detail: "Gain 8 Renown for swift navigation",
        tags: [
          { tone: "gain", text: "+8 Renown" },
          { tone: "safe", text: "No cost" },
        ],
        action: () => {
          game.score += 8;
          return setEventOutcomeMeta("ev_out_antiq_decline");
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
          return setEventOutcomeMeta("ev_out_pirate_pay");
        },
      },
      {
        label: "Surrender 2 Hemp Cloth and 1 unit of Tea Leaves",
        detail: "Keep your gold intact",
        tags: [
          { tone: "cost", text: "-2 Hemp Cloth, -1 unit of Tea Leaves" },
          { tone: "safe", text: "Protects gold" },
        ],
        condition: () =>
          (game.inventory["Hemp Cloth"] || 0) >= 2 &&
          (game.inventory["Tea Leaves"] || 0) >= 1,
        action: () => {
          game.inventory["Hemp Cloth"] -= 2;
          game.inventory["Tea Leaves"] -= 1;
          return setEventOutcomeMeta("ev_out_pirate_goods");
        },
      },
      {
        label: "Run the blockade at full sail",
        detail:
          "Dragon Warship always succeeds; otherwise 60% chance for 20 Renown, 40% chance to lose up to 25 Gold",
        tags: [
          { tone: "gain", text: "60% +20 Renown" },
          { tone: "risk", text: "40% lose up to 25g" },
        ],
        action: () => {
          if (game.shipTypeId === "dragon_warship" || Math.random() < 0.6) {
            game.score += 20;
            return setEventOutcomeMeta("ev_out_pirate_win");
          }
          const loss = Math.max(0, Math.min(game.money, 25));
          if (loss > 0) {
            game.money -= loss;
            return setEventOutcomeMeta("ev_out_pirate_loss", { loss });
          }
          return setEventOutcomeMeta("ev_out_pirate_empty");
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
          "Storm Lantern or Dragon Warship grants 12 Renown; otherwise lose 1 raw good if carried",
        tags: [
          { tone: "risk", text: "Lose 1 raw good if carried" },
          { tone: "safe", text: "Storm shield gives +12 Renown" },
        ],
        action: () => {
          if (
            hasRelic("storm_lantern") ||
            game.shipTypeId === "dragon_warship"
          ) {
            game.score += 12;
            return setEventOutcomeMeta("ev_out_squall_shield");
          }
          const owned = RESOURCES.filter((r) => (game.inventory[r] || 0) > 0);
          if (owned.length) {
            const lost = choice(owned);
            game.inventory[lost]--;
            return setEventOutcomeMeta("ev_out_squall_loss", { good: lost });
          }
          return setEventOutcomeMeta("ev_out_squall_empty");
        },
      },
      {
        label: "Hire local pilot for 12 Gold",
        detail: "Avoid all damage and gain 10 Renown",
        tags: [
          { tone: "cost", text: "-12g" },
          { tone: "gain", text: "+10 Renown" },
          { tone: "safe", text: "No cargo loss" },
        ],
        condition: () => game.money >= 12,
        action: () => {
          game.money -= 12;
          game.score += 10;
          return setEventOutcomeMeta("ev_out_squall_pilot");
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
            text: "30% Customs Scrutiny (+5 percentage points)",
            baneId: "customs_scrutiny",
          },
        ],
        condition: () => game.money >= 20,
        action: () => {
          game.money -= 20;
          const prod = choice(PRODUCTS);
          game.inventory[prod] = (game.inventory[prod] || 0) + 1;
          if (hasBane("customs_scrutiny")) {
            return setEventOutcomeMeta("ev_out_auction_bane_owned", {
              good: prod,
            });
          }
          if (Math.random() < 0.3) {
            addBane("customs_scrutiny");
            return setEventOutcomeMeta("ev_out_auction_bane", { good: prod });
          }
          return setEventOutcomeMeta("ev_out_auction_clean", { good: prod });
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
            ? setEventOutcomeMeta("ev_out_auction_intel")
            : setEventOutcomeMeta("ev_out_auction_none");
        },
      },
      {
        label: "Decline the auction",
        detail: "Leave empty handed and continue to the Orders step",
        tags: [{ tone: "safe", text: "No cost or risk" }],
        action: () => {
          return setEventOutcomeMeta("ev_out_auction_decline");
        },
      },
    ],
  },
];

const GLOSSARY = {
  artisans: {
    term: "Artisans (Wages, Skilled, Severance)",
    short: "Optional workshop hands who craft goods for the next round.",
    body: "Three classes exist: Weavers (8g wage), Master Weavers (12g), and Sachet Makers (20g). Raw materials leave your hold when assigned, and crafted goods arrive at Dock Settlement after Port Orders. Every hired artisan collects wages at Dock even if idle. Dismissing an idle artisan pays 1 round of wages as severance. After crafting 2 goods (or 1 with Loom of Suzhou), an artisan promotes to Skilled and doubles base output.",
  },
  bankruptcy: {
    term: "Bankruptcy",
    short: "Running short of Gold for Upkeep at Dock.",
    body: "Occurs if your Gold cannot cover Artisan wages (with at least 1g left) or Ship upkeep at Dock Settlement. Solo runs end immediately while keeping XP and Rank; co-op captains can first ask others to pay or lend the missing Gold, and after bankruptcy may stay to watch or leave the match.",
  },
  loan: {
    term: "Captain's Aid (Pay, Lend)",
    short: "Gold passed between captains in co-op matches.",
    body: "When you are short of Gold for a payment, use the ask button in the bottom bar to message every captain in the match. Another captain can Pay (a gift) or Lend (no interest). Repay a loan at any time from Fleet Standings; any balance is collected after Income tax when the match ends, and a captain who cannot cover it goes bankrupt. A loan is cancelled if either captain goes bankrupt or leaves earlier. Aid never counts toward round profit or Renown.",
  },
  rumor: {
    term: "Broker's Whisper",
    short: "Paid clue revealing a guaranteed Port Order.",
    body: "Costs 5g (2g with Harbor Oracle or Broker's Network) in the Cargo Market. Each whisper reveals a port and good guaranteed to appear in Port Orders this round so you can buy exact cargo.",
  },
  rank: {
    term: "Captain Rank & XP",
    short: "Permanent account progression across runs.",
    body: "Solo runs earn 15 XP per order, 35 per Elite Order, 25 per cleared round, and 100 + floor(Renown / 5) XP on victory. Bankruptcy grants max(15, 15 per cleared round + floor(Renown / 10)). Co-op runs award XP once at match end: 20 (bankrupt), 45 (lost), 65 (draw), or 95 (won), plus floor(Renown / 8) and 25 per cleared round. Higher Captain Ranks permanently unlock new Captain Roles and Flagships.",
  },
  crafted: {
    term: "Crafted Goods",
    short: "Hemp Garb, Cloth Tunic, Fine Brocade, and Scented Sachet.",
    body: "Higher value goods either bought directly in the Cargo Market or crafted by artisans from raw goods. Standard crafted orders pay 5% VAT on estimated profit; Elite orders do not.",
  },
  elite: {
    term: "Elite Order",
    short: "High reward order on Rounds 3, 5, 7, and 8.",
    body: "Requires 2 to 3 units of one Raw good and 1 Crafted good. Pays +25 bonus Renown and a permanent Relic (or +35 bonus Renown if you already own all 8 Relics), with zero VAT.",
  },
  freight: {
    term: "Shipping",
    short: "Shipping fee deducted from every Port Order.",
    body: "Base Shipping is 2g per item shipped. Subtract a discount before the floor: 5g per Flagship Level, plus 3g for Swift Clipper, plus 4g while Favorable Tides is active, with a 4g floor. Bulk Rigging then subtracts 1g per item and Overdrive Engine subtracts 5g (both floor at 0g), followed by Sea Lane and Silk Road Tailwind multipliers (rounded down). Barnacle Hull then adds 3g unless Silk Monopoly waives a silk order's Shipping to 0g.",
  },
  gold: {
    term: "Gold (g)",
    short: "Operating currency that keeps your fleet afloat.",
    body: "Used to buy cargo lots, Broker's Whispers, rerolls, Flagship upgrades, Bane cleanses, Upkeep, and Income tax. Gold also breaks ties in co-op standings.",
  },
  hull: {
    term: "Flagship Level",
    short: "Permanent Flagship upgrade tier from Level 0 to Level 3.",
    body: "Upgraded at the Shipyard for 15g, 25g, and 40g (+15g with Bulk Rigging). Each Flagship Level cuts Shipping by 5g (down to a 4g floor) and opens 1 permanent module slot.",
  },
  tax: {
    term: "Income tax",
    short: "10% tax on net round profit paid leaving the Shipyard.",
    body: "Calculated as 10% of (round revenue minus round costs) when departing the Shipyard. Revenue includes order rewards, Jade Abacus bonuses, Emergency Loan Fortune gold, and event gains; costs include VAT, Shipping, cargo lots, market and Fortune rerolls, Broker's Whispers, wages, severance, upkeep, upgrades, Bane cleanses, event losses, and audit fines. Salvage Crane refunds reduce costs. If costs exceed revenue, Income tax is 0g. Income tax takes at most your remaining Gold and never causes bankruptcy.",
  },
  keep: {
    term: "Keep (Market Offer)",
    short: "Saves 1 unbought market lot for the next round.",
    body: "Clicking Keep on an unbought lot in the Cargo Market reserves that exact lot to appear in slot 1 of the next round's Cargo Market.",
  },
  bane: {
    term: "Maritime Bane",
    short: "Lingering penalty from risky encounters.",
    body: "Stays active across rounds until cleansed at the Shipyard for 20g each. Barnacle Hull adds +3g Shipping to every order; Silk Monopoly still waives Shipping on silk orders. Customs Scrutiny adds 5 percentage points to your Income tax rate.",
  },
  encounter: {
    term: "Maritime Encounter",
    short: "Open sea event between Cargo and Port Orders.",
    body: "Triggers based on your Sea Lane's encounter chance (45% to 85%). Every choice shows colored Cost, Gain, Risk, and Safe badges, followed by an Outcome summary before Port Orders.",
  },
  bay: {
    term: "Module Slot",
    short: "Permanent Flagship slot that holds 1 Ship Module.",
    body: "Your Flagship unlocks 1 module slot per Flagship Level (plus 1 extra slot at every level on Treasure Carrack, up to 4 slots total). Drafting or swapping a module into a slot is always free.",
  },
  net_gold: {
    term: "Net Gold",
    short: "Immediate cash payout from shipping an order.",
    body: "Equals Order Reward minus Shipping minus VAT, plus Jade Abacus (+4g) and Salvage Crane refunds, minus any Hidden Ledger audit fine. Green means profit on delivery; red means Shipping, VAT, and fines exceed the reward.",
  },
  raw: {
    term: "Raw Goods",
    short: "Hemp Cloth, Silk, and Tea Leaves.",
    body: "Base commodities traded at all five ports. Used both to fill simple raw Port Orders (with no VAT) and as crafting materials for artisans.",
  },
  relic: {
    term: "Relic",
    short: "Permanent passive treasure with zero downside.",
    body: "Uses no module slots and lasts the entire run. Earned from starting Captain Roles, Elite Orders, clearing Round 4 (Milestone Relic), and Wandering Antiquarian encounters.",
  },
  reputation: {
    term: "Renown",
    short: "Your winning score across all 8 rounds.",
    body: "Earned by completing Port Orders and select Encounters. Highest Renown wins co-op matches and determines your solo title rating.",
  },
  reroll: {
    term: "Reroll",
    short: "Replaces the current batch of choices.",
    body: "Fortune reroll costs 5g, Cargo Market reroll costs 6g (first of each is free per round with Ivory Dice), and Shipyard Module reroll is free once per Dock visit.",
  },
  safe: {
    term: "Safe & Short",
    short: "Your Gold cushion above upcoming bills.",
    body: "Before Dock, Safe shows how much Gold you can spend and still cover Upkeep (Artisan wages plus Ship upkeep). Inside the Shipyard, it shows Gold above estimated Income tax.",
  },
  lane: {
    term: "Sea Lane & Imperial Tariff",
    short: "Route modifiers lasting 1 round.",
    body: "Picked at the start of every round. Sets Shipping multiplier, order Gold or Renown bonuses, and open sea encounter chance. Imperial Escort adds a +3g Imperial Tariff to every Cargo Market purchase.",
  },
  maintenance: {
    term: "Ship upkeep",
    short: "Fixed Flagship bill paid every Dock Settlement.",
    body: "Base Ship upkeep is 15g per round (+3g on Dragon Warship, +10g with Overdrive Engine, minus 4g with Golden Anchor down to a 5g minimum).",
  },
  module: {
    term: "Ship Module & Tax Audit",
    short: "Free permanent upgrade fitted into a module slot.",
    body: "Drafted or swapped for 0g at the Shipyard once a module slot is open. Most modules pair a permanent bonus with a tradeoff. Hidden Ledger halves taxes but adds a 15% Tax Audit risk per order costing up to 20g.",
  },
  surge: {
    term: "Surge (+25%)",
    short: "Featured high demand port and good each round.",
    body: "One port and one good surge each round. Any Port Order at that port or containing that good pays +25% bonus Gold.",
  },
  upkeep: {
    term: "Upkeep",
    short: "Artisan wages plus Ship upkeep, paid at Dock.",
    body: "Your mandatory bill at the end of every round. Artisan wages deduct automatically on arrival; Ship upkeep is confirmed at Dock Settlement before entering the Shipyard.",
  },
  vat: {
    term: "VAT (Value Added Tax)",
    short: "5% profit tax on standard crafted orders.",
    body: "Charged on estimated profit (selling price minus average material cost and standard artisan base wage) for standard crafted orders. Raw orders and Elite Orders never pay VAT.",
  },
  voyage: {
    term: "Round",
    short: "One full loop of 4 stages (8 rounds per run).",
    body: "Every voyage lasts 8 rounds. Clearing Round 4 awards a free Milestone Relic (or +35 Renown if all 8 Relics are owned).",
  },
  boon: {
    term: "Fortune",
    short: "Free temporary bonus for 1 round only.",
    body: "Drafted right after choosing your Sea Lane. Has zero downside and expires automatically when the round ends.",
  },
};

const ACHIEVEMENTS = [
  {
    id: "first_win",
    name: "Sea Master",
    desc: `Complete all ${MAX_ROUNDS} rounds without bankruptcy.`,
  },
  {
    id: "tycoon_300",
    name: "Silk Road Legend",
    desc: `Complete all ${MAX_ROUNDS} rounds with at least 300 Renown.`,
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
    desc: "Upgrade your Flagship to Level 3.",
  },
  {
    id: "artisan_guild",
    name: "Guild Magnate",
    desc: "Employ 3 or more artisans at once.",
  },
];
