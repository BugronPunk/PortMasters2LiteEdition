"use strict";

function scaled(value, factor) {
  return Math.floor(value * factor + 1e-9);
}

function laneMods() {
  return game.selectedLane ? game.selectedLane.modifiers : {};
}

function fortuneMods() {
  const fortune = BOONS.find((b) => b.id === game.activeBoonId);
  return fortune ? fortune.modifiers : {};
}

function hasSilkGoods(resources) {
  return resources.some((r) => SILK_GOODS.includes(r.type));
}

function averagePrice(good) {
  const [min, max] = COMMODITIES[good].basePrice;
  return (min + max) / 2;
}

function materialCost(product) {
  return Object.entries(RECIPES[product].materials).reduce(
    (sum, [good, qty]) => sum + averagePrice(good) * qty,
    0,
  );
}

function getEffectiveMaintCost() {
  let cost = SHIP_UPKEEP;
  if (hasModule("overdrive_engine")) cost += 10;
  if (game.shipTypeId === "dragon_warship") cost += 3;
  if (hasRelic("golden_anchor")) cost = Math.max(5, cost - 4);
  return cost;
}

function getEffectiveIntelCost() {
  return hasModule("brokers_network") || game.captainId === "harbor_oracle"
    ? 2
    : 5;
}

function getShipUpgradeCost() {
  return (
    SHIP_UPGRADE_COSTS[game.shipLevel] + (hasModule("bulk_hauler") ? 15 : 0)
  );
}

function getBaseShippingDiscount() {
  return (
    game.shipLevel * 5 +
    (game.shipTypeId === "swift_clipper" ? 3 : 0) +
    (fortuneMods().transport_flat_discount || 0)
  );
}

function calcTransportCost(totalItems, hasSilk = false) {
  if (hasSilk && hasModule("silk_monopoly")) return 0;
  let cost = Math.max(4, totalItems * 2 - getBaseShippingDiscount());
  if (hasModule("bulk_hauler")) cost = Math.max(0, cost - totalItems);
  if (hasModule("overdrive_engine")) cost = Math.max(0, cost - 5);
  cost = scaled(cost, laneMods().lane_freight_mult || 1);
  if (hasSilk) cost = scaled(cost, fortuneMods().transport_silk_discount || 1);
  if (hasBane("barnacle_hull")) cost += 3;
  return cost;
}

function getVatRate() {
  return hasModule("tax_evasion") ? 0.025 : 0.05;
}

function calcVAT(product, units, reward) {
  const unitCost = materialCost(product) + WAGES[RECIPES[product].worker_type];
  return scaled(Math.max(0, reward - unitCost * units), getVatRate());
}

function getIncomeTaxRate() {
  const base = fortuneMods().income_tax_override || 0.1;
  return base + (hasBane("customs_scrutiny") ? 0.05 : 0);
}

function shownPercent(rate) {
  return Math.round(rate * 1000) / 10;
}

function getShownTaxRate() {
  return shownPercent(
    getIncomeTaxRate() *
      (hasModule("smugglers_hold") ? 1.2 : 1) *
      (hasModule("tax_evasion") ? 0.5 : 1),
  );
}

function calcIncomeTax(preTax) {
  if (preTax <= 0) return 0;
  let tax = scaled(preTax, getIncomeTaxRate());
  if (hasModule("smugglers_hold")) tax = scaled(tax, 1.2);
  if (hasModule("tax_evasion")) tax = scaled(tax, 0.5);
  return tax;
}

function getCardFinalCost(card) {
  const fortune = fortuneMods();
  let cost = scaled(card.totalCost, 1 - (fortune.purchase_discount || 0));
  for (const r of card.resources) {
    if (r.type === "Hemp Cloth")
      cost -= r.quantity * (fortune.hemp_price_reduction || 0);
  }
  cost = Math.max(0, cost);
  if (hasModule("smugglers_hold")) cost = scaled(cost, 0.85);
  return cost + (laneMods().lane_purchase_fee || 0);
}

function getWorkerWage(type) {
  const wage = scaled(WAGES[type], hasModule("artisans_workshop") ? 1.2 : 1);
  return scaled(wage, 1 - (fortuneMods().hire_discount || 0));
}

function wageBill() {
  return Object.keys(CREW_LISTS).reduce(
    (sum, type) => sum + crewOf(type).length * getWorkerWage(type),
    0,
  );
}

function artisanOutput(worker) {
  return (
    (worker.isSkilled ? 2 : 1) +
    (fortuneMods().worker_bonus_production || 0) +
    (hasModule("artisans_workshop") ? 1 : 0)
  );
}

function genRawOrder(only = null) {
  const count = rand(1, 3);
  const demandPort = choice(PORTS);
  const available = [...RESOURCES];
  const resources = [];
  for (let i = 0; i < (only ? 1 : count); i++) {
    const type = only || choice(available);
    available.splice(available.indexOf(type), 1);
    resources.push({ type, required: rand(2, 5) });
  }
  const totalItems = resources.reduce((sum, r) => sum + r.required, 0);
  return {
    demandPort,
    resources,
    reward: totalItems * 5 + rand(10, 25),
    totalItems,
  };
}

function genProductOrder(only = null) {
  const type = only || choice(PRODUCTS);
  const required = rand(1, 3);
  return {
    demandPort: choice(PORTS),
    resources: [{ type, required }],
    reward: rand(...PRODUCT_PRICES[type]) * required,
    totalItems: required,
  };
}

function genEliteOrder() {
  const raw = choice(RESOURCES);
  const crafted = choice(PRODUCTS);
  const required = rand(2, 3);
  return {
    demandPort: choice(PORTS),
    resources: [
      { type: raw, required },
      { type: crafted, required: 1 },
    ],
    reward: required * 7 + rand(...PRODUCT_PRICES[crafted]) + 28,
    totalItems: required + 1,
    isElite: true,
  };
}

function genMarketLot() {
  if (Math.random() < (laneMods().lane_crafted_chance || 0.3))
    return genCraftedLot();
  const count = rand(1, 3);
  const port = choice(PORTS);
  const available = Object.entries(RESOURCE_PROBS);
  const resources = [];
  for (let i = 0; i < count; i++) {
    const type = drawWeighted(available);
    const quantity = rand(1, 3);
    const isLocal = COMMODITIES[type].ports.includes(port);
    const price = rand(...COMMODITIES[type].basePrice) + (isLocal ? -1 : 1);
    resources.push({ type, quantity, price });
  }
  const totalCost = resources.reduce((sum, r) => sum + r.quantity * r.price, 0);
  return { port, resources, totalCost };
}

function genCraftedLot() {
  const type = choice(PRODUCTS);
  const quantity = rand(1, 2);
  const port = choice(PORTS);
  const markup = 1.35 + Math.random() * 0.4;
  const [min, max] = PRODUCT_PRICES[type];
  const price = Math.max(
    min,
    Math.min(max, Math.floor(materialCost(type) * markup)),
  );
  return {
    port,
    resources: [{ type, quantity, price }],
    totalCost: price * quantity,
  };
}
