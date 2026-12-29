"use strict";

let _lastStamp = null;

function stamp(kind, id) {
  _lastStamp = { kind, id, at: Date.now() };
}

function isJustStamped(kind, id) {
  return (
    _lastStamp?.kind === kind &&
    _lastStamp.id === id &&
    Date.now() - _lastStamp.at < 450
  );
}

function applyLoadoutToRun(cap, ship) {
  resetGameState();
  game.captainId = cap.id;
  game.shipTypeId = ship.id;
  game.money = cap.startGold;
  game.shipLevel = cap.startShip;
  Object.assign(game.inventory, cap.startInv);
  for (const id of [cap.startRelic, cap.extraRelic]) if (id) addRelic(id);
  if (cap.startWorker) crewOf(cap.startWorker).push(newArtisan());
}

function launchSelectedRun() {
  const cap = getShownCaptain();
  const ship = SHIP_TYPES.find((s) => s.id === game.selectedShipTypeId);
  if (!isUnlocked(cap) || !isUnlocked(ship)) return;
  applyLoadoutToRun(cap, ship);
  game.guidedMode = shouldStartGuided();
  log("embark", { captain: cap.id, ship: ship.id });
  startSeaLaneChoice();
}

function pickLaneChoices() {
  if (game.currentRound > 1) return shuffle(SEA_LANES).slice(0, 3);
  const [calm, ...others] = SEA_LANES;
  return shuffle([calm, ...shuffle(others).slice(0, 2)]);
}

function startSeaLaneChoice() {
  game.phase = "sea_lane";
  game._laneChoices = pickLaneChoices();
  game.surgePort = choice(PORTS);
  game.surgeItem = choice(GOODS);
  log("choose_lane", { round: game.currentRound });
  render();
}

function selectSeaLane(lane) {
  game.selectedLane = lane;
  log("charted_lane", { lane: lane.id, round: game.currentRound });
  finishStep("sea_lane");
}

function fortuneWeight(id) {
  const crew = allArtisans().length;
  const hold = game.inventory;
  switch (id) {
    case "silk_wind":
      return hold.Silk > 2 || game.masterWeavers.length ? 2.5 : 0.8;
    case "merchant_charm":
      return game.money > 40 ? 2 : 0.6;
    case "artisan_inspiration":
      return crew ? 3 : 0;
    case "emergency_loan":
      return game.money < 35 ? 4 : 0.3;
    case "hemp_monopoly":
      return hold["Hemp Cloth"] < 5 || game.weavers.length ? 2 : 1;
    case "master_apprentice":
      return crew ? 2.2 : 0.5;
    case "golden_manifest":
      return 1.6;
    default:
      return 1.5;
  }
}

function rollBoonChoices(shown) {
  const pool = BOONS.map((b) => [b, fortuneWeight(b.id)]).filter(
    ([, weight]) => weight > 0,
  );
  return drawThree(pool, shown);
}

function startBoonDrafting() {
  game.phase = "boon";
  game.currentBoonChoices = rollBoonChoices();
  log("compass_aligned", { round: game.currentRound });
  render();
}

function payForReroll(usedFlag, cost, toastKey, reason) {
  const free = hasRelic("lucky_dice") && !game[usedFlag];
  if (!free && game.money < cost) {
    showToast(t(toastKey, { gold: tGoldWord(cost) }), "rose");
    flagGoldShort(reason, cost - game.money);
    return null;
  }
  if (!free) spendGold(cost);
  game[usedFlag] = true;
  return free ? "free" : "paid";
}

function rerollBoons() {
  const paid = payForReroll(
    "boonRerollUsed",
    FORTUNE_REROLL_COST,
    "toast_boon_need_gold",
    "fortune",
  );
  if (!paid) return;
  game.currentBoonChoices = rollBoonChoices(game.currentBoonChoices);
  _draftSelection.boon = null;
  log(`boon_reroll_${paid}`, { gold: FORTUNE_REROLL_COST });
  render();
}

function selectBoon(boon) {
  if (!game.activeBoonId) {
    game.activeBoonId = boon.id;
    log("boon_locked", { boon: boon.id });
    const gold = boon.modifiers.instant_gold;
    if (gold) {
      earnGold(gold);
      log("guild_credit", { gold });
      checkAchievements();
    }
  }
  finishStep("boon");
}

function openMarket() {
  game.phase = "cargo";
  const tagCount = ELITE_ROUNDS.includes(game.currentRound) ? 4 : 5;
  game.demandTags = shuffle(GOODS).slice(0, tagCount);
  if (game.captainId === "harbor_oracle") {
    revealWhisper();
    log("oracle_rumor");
  }
  rollMarketLots(game.lockedCard);
  game.lockedCard = null;
  log("market_open", {
    round: game.currentRound,
    port: game.surgePort,
    good: game.surgeItem,
  });
  render();
}

function rollMarketLots(kept = null) {
  game.purchasedCards.clear();
  game.resourceCards = Array.from({ length: MARKET_LOTS }, (_, id) => {
    if (id === 0 && kept) return { ...kept, id };
    const lot = genMarketLot();
    return { ...lot, id, uid: Math.random().toString(36).slice(2, 10) };
  });
}

function toggleLockMarketCard(cardId) {
  const card = game.resourceCards[cardId];
  if (game.purchasedCards.has(cardId)) return;
  if (game.lockedCard?.uid === card.uid) {
    game.lockedCard = null;
    showToast(t("toast_offer_released"), "teal");
  } else {
    const key = game.lockedCard ? "toast_offer_switched" : "toast_offer_kept";
    game.lockedCard = card;
    showToast(t(key, { port: tPort(card.port) }), "amber");
  }
  render();
}

function refreshMarket() {
  const paid = payForReroll(
    "marketRerollUsed",
    MARKET_REROLL_COST,
    "toast_market_need_gold",
    "market",
  );
  if (!paid) return;
  rollMarketLots();
  log(`market_reroll_${paid}`, { gold: MARKET_REROLL_COST });
  render();
}

function purchaseCard(card) {
  if (game.purchasedCards.has(card.id)) return;
  const cost = getCardFinalCost(card);
  if (game.money < cost) {
    showToast(t("toast_buy_need_gold", { gold: tGoldWord(cost) }), "rose");
    flagGoldShort("cargo", cost - game.money);
    return;
  }
  spendGold(cost);
  for (const r of card.resources) game.inventory[r.type] += r.quantity;
  game.purchasedCards.add(card.id);
  stamp("lot", card.id);
  if (game.lockedCard?.uid === card.uid) game.lockedCard = null;
  log("bought_cargo", { port: card.port, gold: cost });
  playSound();
  render();
}

function revealWhisper() {
  const item = choice(game.demandTags);
  game.demandTags.splice(game.demandTags.indexOf(item), 1);
  const port = choice(PORTS);
  const order = RESOURCES.includes(item)
    ? genRawOrder(item)
    : genProductOrder(item);
  order.demandPort = port;
  game.revealedIntel.push({ item, port, order });
  log("rumor_found", { port, good: item });
}

function whispersPerPurchase() {
  const batch = hasModule("brokers_network") ? 2 : 1;
  return Math.min(batch, game.demandTags.length);
}

function purchaseIntel() {
  const count = whispersPerPurchase();
  if (!count) {
    showToast(t("toast_no_more_rumors"), "amber");
    return;
  }
  const cost = getEffectiveIntelCost();
  if (game.money < cost) {
    showToast(
      t(count === 1 ? "toast_rumor_need_one" : "toast_rumor_need_many", {
        gold: tGoldWord(cost),
      }),
      "rose",
    );
    flagGoldShort("whisper", cost - game.money);
    return;
  }
  for (let i = 0; i < count; i++) revealWhisper();
  spendGold(cost);
  log(count === 1 ? "bought_rumor" : "bought_rumors", { count, gold: cost });
  render();
}

function openArtisans() {
  game.phase = "artisans";
  render();
}

function hireWorker(type) {
  if (game.money < getWorkerWage(type)) {
    showToast(t("toast_wage_warn"), "rose");
    return;
  }
  crewOf(type).push(newArtisan());
  log("hired_artisan", { type });
  checkAchievements();
  playSound();
  render();
}

function fireWorker(type, idx) {
  const crew = crewOf(type);
  if (!crew[idx] || crew[idx].task) return;
  const wage = getWorkerWage(type);
  if (game.money < wage) {
    showToast(t("toast_sev_need", { gold: tGoldWord(wage) }), "rose");
    flagGoldShort("severance", wage - game.money);
    return;
  }
  spendGold(wage);
  crew.splice(idx, 1);
  log("fired_artisan", { type, gold: wage });
  render();
}

function canCraft(product) {
  return Object.entries(RECIPES[product].materials).every(
    ([good, qty]) => game.inventory[good] >= qty,
  );
}

function assignTask(type, product) {
  const worker = crewOf(type).find((w) => !w.task);
  if (!worker || !canCraft(product)) return;
  for (const [good, qty] of Object.entries(RECIPES[product].materials))
    game.inventory[good] -= qty;
  worker.task = product;
  log("assigned_task", { type, good: product });
  render();
}

function openEncounterOrOrders() {
  if (Math.random() >= laneMods().event_chance) {
    openOrders();
    return;
  }
  game.currentEvent = choice(EVENTS);
  game.phase = "event";
  log("encounter_start", { event: game.currentEvent.id });
  render();
}

function resolveEventChoice(idx) {
  const option = game.currentEvent?.choices[idx];
  if (!option || game.eventOutcome) return;
  if (option.condition && !option.condition()) return;
  const before = {
    money: game.money,
    score: game.score,
    inventory: { ...game.inventory },
    crew: allArtisans().length,
    whispers: game.revealedIntel.length,
    relics: [...game.relics],
    banes: [...game.banes],
  };
  const outcome = option.action();
  const deltas = [];
  const track = (kind, amount, extra = {}) => {
    if (amount)
      deltas.push({
        kind,
        amount,
        tone: amount > 0 ? "gain" : "cost",
        ...extra,
      });
  };
  const goldChange = game.money - before.money;
  if (goldChange > 0) game.roundRevenue += goldChange;
  else game.roundCosts -= goldChange;
  track("gold", goldChange);
  track("rep", game.score - before.score);
  for (const good of GOODS)
    track("good", game.inventory[good] - before.inventory[good], {
      icon: good,
    });
  track("weaver", allArtisans().length - before.crew, { icon: "crew_weaver" });
  track("intel", game.revealedIntel.length - before.whispers);
  for (const id of game.relics)
    if (!before.relics.includes(id)) track("relic", 1, { icon: id });
  for (const id of game.banes)
    if (!before.banes.includes(id))
      deltas.push({ kind: "bane", tone: "risk", icon: id });
  if (!deltas.length) deltas.push({ kind: "none", tone: "safe" });
  game.eventOutcome = { choiceIdx: idx, ...outcome, deltas };
  log("event_outcome", outcome);
  checkAchievements();
  playSound();
  render();
}

function openOrders() {
  game.phase = "orders";
  game.currentEvent = null;
  game.eventOutcome = null;
  log("orders_open", { round: game.currentRound });
  const orders = game.revealedIntel.map((clue) => ({
    ...clue.order,
    isIntel: true,
  }));
  if (ELITE_ROUNDS.includes(game.currentRound) && orders.length < PORT_ORDERS)
    orders.push(genEliteOrder());
  while (orders.length < PORT_ORDERS)
    orders.push(Math.random() < 0.5 ? genRawOrder() : genProductOrder());
  game.customerCards = shuffle(orders).map((order, id) => {
    const isSurge =
      order.demandPort === game.surgePort ||
      order.resources.some((r) => r.type === game.surgeItem);
    let reward = scaled(order.reward, isSurge ? 1.25 : 1);
    reward = scaled(reward, laneMods().lane_reward_mult || 1);
    if (game.shipTypeId === "treasure_carrack") reward = scaled(reward, 1.1);
    reward = scaled(reward, 1 + (fortuneMods().order_gold_bonus || 0));
    return { ...order, id, reward, isSurge };
  });
  render();
}

function canShipOrder(order) {
  return (
    !game.completedOrders.has(order.id) &&
    order.resources.every((r) => game.inventory[r.type] >= r.required)
  );
}

function getOrderPreview(order) {
  const hasSilk = hasSilkGoods(order.resources);
  const transport = calcTransportCost(order.totalItems, hasSilk);
  let reward = order.reward;
  if (hasRelic("shadow_ledger")) reward = scaled(reward, 1.1);
  if (hasSilk && hasModule("silk_monopoly")) reward = scaled(reward, 1.2);
  if (
    hasRelic("porcelain_teapot") &&
    order.resources.some((r) => TEA_GOODS.includes(r.type))
  )
    reward = scaled(reward, 1.25);
  const [{ type, required }] = order.resources;
  const totalVat =
    PRODUCTS.includes(type) && !order.isElite
      ? calcVAT(type, reward / required) * required
      : 0;
  const bonus = hasRelic("jade_abacus") ? JADE_ABACUS_GOLD : 0;
  const allRelics = game.relics.length === Object.keys(RELICS).length;
  return {
    transport,
    reward,
    totalVat,
    bonus,
    netProfit: reward - totalVat - transport + bonus,
    repGain:
      getOrderRenown(order, reward - totalVat, transport) +
      (order.isElite && allRelics ? ALL_RELICS_RENOWN : 0),
    grantsRelic: !!order.isElite && !allRelics,
  };
}

function calcOrderRepBase(rewardAfterVat, transport) {
  let renown = Math.max(5, Math.floor(rewardAfterVat - transport));
  renown = scaled(renown, laneMods().lane_rep_mult || 1);
  if (game.captainId === "imperial_envoy") renown = scaled(renown, 1.1);
  if (game.shipTypeId === "dragon_warship") renown = scaled(renown, 1.15);
  if (hasRelic("brass_sextant")) renown = scaled(renown, 1.15);
  return renown + (fortuneMods().order_rep_bonus || 0);
}

function getOrderRenown(order, rewardAfterVat, transport) {
  return (
    calcOrderRepBase(rewardAfterVat, transport) +
    (order.isElite ? ELITE_RENOWN : 0)
  );
}

function completeOrder(order) {
  if (!canShipOrder(order)) return;
  const { reward, transport, totalVat, bonus, netProfit } =
    getOrderPreview(order);
  const shortfall = -netProfit - game.money;
  if (shortfall > 0) {
    showToast(t("toast_freight_short", { gold: tGoldWord(shortfall) }), "rose");
    flagGoldShort("shipping", shortfall);
    return;
  }
  const goldBefore = game.money;
  for (const r of order.resources) game.inventory[r.type] -= r.required;

  let vat = totalVat;
  if (vat > 0 && hasRelic("shadow_ledger") && Math.random() < 0.25) {
    log("shadow_waived_vat");
    vat = 0;
  }
  earnGold(reward);
  spendGold(vat + transport);
  if (hasModule("salvage_crane") && transport > 0 && Math.random() < 0.3) {
    spendGold(-transport);
    log("crane_refund", { gold: transport });
  }
  if (bonus) {
    earnGold(bonus);
    log("jade_abacus_gold", { gold: bonus });
  }
  if (hasModule("tax_evasion") && Math.random() < 0.15) {
    const fine = Math.min(game.money, 20);
    spendGold(fine);
    log(fine ? "audit_seized" : "audit_empty", { gold: fine });
  }

  let totalRep = getOrderRenown(order, reward - vat, transport);
  game.score += totalRep;
  let fallback = false;
  if (order.isElite) {
    const relic = grantRandomRelic();
    fallback = !relic;
    if (fallback) totalRep += ALL_RELICS_RENOWN;
    showToast(
      relic
        ? t("toast_elite_relic", { name: tRelic(relic.id).name })
        : t("toast_all_relics_rep"),
      "amber",
      relic?.id,
    );
  }
  game.completedOrders.add(order.id);
  stamp("order", order.id);
  game.orderCount++;
  awardXP(order.isElite ? 35 : 15, order.isElite ? "elite" : "order");
  log(fallback ? "order_filled_all_relics" : "order_filled", {
    port: order.demandPort,
    net: game.money - goldBefore,
    rep: totalRep,
  });
  checkAchievements();
  playSound();
  render();
}
