"use strict";

function getEffectiveMaintCost() {
  let base = game.fixedCost + game.maintenancePenalty;
  if (game.shipTypeId === "dragon_warship") base += 3;
  if (hasRelic("golden_anchor")) base = Math.max(5, base - 4);
  return base;
}

function getEffectiveIntelCost() {
  if (hasModule("brokers_network")) return 2;
  if (game.captainId === "harbor_oracle") return 2;
  return game.intelCost;
}

function getBaseShippingDiscount() {
  let discount = game.shipLevel * 5;
  if (game.shipTypeId === "swift_clipper") discount += 3;
  if (game.modifierFlags.transport_flat_discount)
    discount += game.modifierFlags.transport_flat_discount;
  return discount;
}

function calcTransportCost(totalItems, hasSilk = false) {
  const base = totalItems * 2;
  const discount = getBaseShippingDiscount();
  let cost = Math.max(4, base - discount);
  if (hasModule("bulk_hauler")) cost = Math.max(0, cost - totalItems);
  if (hasModule("overdrive_engine")) cost = Math.max(0, cost - 5);
  if (game.selectedLane && game.selectedLane.modifiers.lane_freight_mult) {
    cost = Math.floor(cost * game.selectedLane.modifiers.lane_freight_mult);
  }
  if (hasSilk && game.modifierFlags.transport_silk_discount) {
    cost = Math.floor(cost * game.modifierFlags.transport_silk_discount);
  }
  if (hasBane("barnacle_hull")) cost += 3;
  if (hasModule("silk_monopoly") && hasSilk) cost = 0;
  return Math.max(0, cost);
}

function calcVAT(product, sellingPrice) {
  const recipe = RECIPES[product];
  let matCost = 0;
  for (const [m, a] of Object.entries(recipe.materials)) {
    matCost +=
      ((COMMODITIES[m].basePrice[0] + COMMODITIES[m].basePrice[1]) / 2) * a;
  }
  const workerCost = WAGES[recipe.worker_type];
  const taxable = sellingPrice - matCost - workerCost;
  if (taxable > 0) {
    let vat = Math.floor(taxable * 0.05);
    if (hasModule("tax_evasion")) vat = Math.floor(vat * 0.5);
    return vat;
  }
  return 0;
}

function calcIncomeTax(preTax) {
  if (preTax <= 0) return 0;
  let rate = game.modifierFlags.income_tax_override || 0.1;
  if (hasBane("customs_scrutiny")) rate += 0.05;
  let tax = Math.floor(preTax * rate);
  if (hasModule("smugglers_hold")) tax = Math.floor(tax * 1.2);
  if (hasModule("tax_evasion")) tax = Math.floor(tax * 0.5);
  return tax;
}

function getCardFinalCost(card) {
  let cost = card.totalCost;
  if (game.modifierFlags.purchase_discount)
    cost = Math.floor(cost * (1 - game.modifierFlags.purchase_discount));
  if (game.modifierFlags.hemp_price_reduction) {
    for (const r of card.resources) {
      if (r.type === "Hemp Cloth")
        cost -= r.quantity * game.modifierFlags.hemp_price_reduction;
    }
  }
  cost = Math.max(0, cost);
  if (hasModule("smugglers_hold")) cost = Math.floor(cost * 0.85);
  if (game.selectedLane && game.selectedLane.modifiers.lane_purchase_fee) {
    cost = Math.max(0, cost) + game.selectedLane.modifiers.lane_purchase_fee;
  }
  return Math.max(0, cost);
}

function getWorkerBaseWage(type) {
  const base = WAGES[type] || 0;
  return hasModule("artisans_workshop") ? Math.floor(base * 1.2) : base;
}

function getWorkerWage(type) {
  const base = getWorkerBaseWage(type);
  const discount = game.modifierFlags.hire_discount || 0;
  return Math.floor(base * (1 - discount));
}

function genRawOrder(filter = null) {
  const num = rand(1, 3);
  const resources = [];
  const available = [...RESOURCES];
  const port = choice(PORTS);
  let total = 0;
  if (filter && RESOURCES.includes(filter)) {
    const req = rand(2, 5);
    total += req;
    resources.push({ type: filter, required: req });
  } else {
    for (let i = 0; i < num; i++) {
      if (!available.length) break;
      const r = choice(available);
      available.splice(available.indexOf(r), 1);
      const req = rand(2, 5);
      total += req;
      resources.push({ type: r, required: req });
    }
  }
  const base = resources.reduce((s, r) => s + r.required * 5, 0);
  return {
    demandPort: port,
    resources,
    reward: base + rand(10, 25),
    totalItems: total,
    isProductOrder: false,
  };
}

function genProductOrder(filter = null) {
  const product =
    filter && PRODUCTS.includes(filter) ? filter : choice(PRODUCTS);
  const req = rand(1, 3);
  const port = choice(PORTS);
  const basePrice = rand(...PRODUCT_PRICES[product]);
  return {
    demandPort: port,
    resources: [{ type: product, required: req }],
    reward: basePrice * req,
    totalItems: req,
    isProductOrder: true,
  };
}

function genEliteOrder() {
  const raw = choice(RESOURCES);
  const prod = choice(PRODUCTS);
  const rQty = rand(2, 3);
  const pQty = 1;
  const port = choice(PORTS);
  const baseReward = rQty * 7 + rand(...PRODUCT_PRICES[prod]) + 28;
  return {
    demandPort: port,
    resources: [
      { type: raw, required: rQty },
      { type: prod, required: pQty },
    ],
    reward: baseReward,
    totalItems: rQty + pQty,
    isProductOrder: true,
    isElite: true,
  };
}

function genMixedOrder() {
  return Math.random() < 0.5 ? genRawOrder() : genProductOrder();
}

function genResourceCard() {
  const rareChance =
    game.selectedLane && game.selectedLane.modifiers.lane_rare_boost
      ? 0.45
      : 0.3;
  if (Math.random() < rareChance) return genProductPurchaseCard();
  const num = rand(1, 3);
  const resources = [];
  const available = Object.keys(RESOURCE_PROBS);
  const probs = Object.values(RESOURCE_PROBS);
  const port = choice(PORTS);
  for (let i = 0; i < num; i++) {
    if (!available.length) break;
    const remainingWeight = probs.reduce((sum, w) => sum + w, 0);
    let r = Math.random() * remainingWeight,
      acc = 0,
      chosen = available[available.length - 1];
    for (let j = 0; j < available.length; j++) {
      acc += probs[j];
      if (r < acc || j === available.length - 1) {
        chosen = available[j];
        break;
      }
    }
    const idx = available.indexOf(chosen);
    available.splice(idx, 1);
    probs.splice(idx, 1);
    const qty = rand(1, 3);
    const [min, max] = COMMODITIES[chosen].basePrice;
    const base = rand(min, max);
    const price = COMMODITIES[chosen].ports.includes(port)
      ? base - 1
      : base + 1;
    resources.push({ type: chosen, quantity: qty, price });
  }
  const total = resources.reduce((s, r) => s + r.quantity * r.price, 0);
  return { port, resources, totalCost: total, isProductCard: false };
}

function genProductPurchaseCard() {
  const product = choice(PRODUCTS);
  const qty = rand(1, 2);
  const port = choice(PORTS);
  const recipe = RECIPES[product];
  let matCost = 0;
  for (const [m, a] of Object.entries(recipe.materials)) {
    const avg = (COMMODITIES[m].basePrice[0] + COMMODITIES[m].basePrice[1]) / 2;
    matCost += avg * a;
  }
  const markup = 1.35 + Math.random() * 0.4;
  let unitPrice = Math.floor(matCost * markup);
  const [min, max] = PRODUCT_PRICES[product];
  unitPrice = Math.max(min, Math.min(unitPrice, max));
  return {
    port,
    resources: [
      {
        type: product,
        quantity: qty,
        price: unitPrice,
      },
    ],
    totalCost: unitPrice * qty,
    isProductCard: true,
  };
}
