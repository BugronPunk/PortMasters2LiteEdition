"use strict";

function selectLoadoutCaptain(id) {
  const cap = CAPTAINS.find((c) => c.id === id);
  if (!cap || !isCaptainUnlocked(cap)) return;
  game.selectedCaptainId = id;
  if (typeof saveUiState === "function") saveUiState();
  render();
}

function selectLoadoutShip(id) {
  const ship = SHIP_TYPES.find((s) => s.id === id);
  if (!ship || !isShipUnlocked(ship)) return;
  game.selectedShipTypeId = id;
  if (typeof saveUiState === "function") saveUiState();
  render();
}

function applyLoadoutToRun(cap, ship) {
  const savedCapId = cap.id;
  const savedShipId = ship.id;
  resetGameState();
  game.captainId = savedCapId;
  game.shipTypeId = savedShipId;
  game.selectedCaptainId = savedCapId;
  game.selectedShipTypeId = savedShipId;
  game.money = cap.startGold;
  game.shipLevel = cap.startShip;
  game.inventory = {
    "Hemp Cloth": 0,
    Silk: 0,
    "Tea Leaves": 0,
    "Hemp Garb": 0,
    "Cloth Tunic": 0,
    "Fine Brocade": 0,
    "Scented Sachet": 0,
    ...cap.startInv,
  };
  if (cap.startRelic) addRelic(cap.startRelic);
  if (cap.extraRelic) addRelic(cap.extraRelic);
  if (cap.startWorker)
    game.weavers.push({ task: null, producedCount: 0, isSkilled: false });
}

function launchSelectedRun() {
  const cap = CAPTAINS.find((c) => c.id === game.selectedCaptainId);
  const ship = SHIP_TYPES.find((s) => s.id === game.selectedShipTypeId);
  if (!cap || !isCaptainUnlocked(cap) || !ship || !isShipUnlocked(ship)) return;
  applyLoadoutToRun(cap, ship);
  game.guidedMode =
    typeof shouldStartGuided === "function" ? shouldStartGuided() : false;
  log("embark", { capId: cap.id, shipId: ship.id });
  startSeaLaneChoice();
}

function pickLaneChoices(round = game.currentRound) {
  if (round === 1) {
    const calm = SEA_LANES.find((l) => l.id === "tradewind");
    const others = shuffle(SEA_LANES.filter((l) => l.id !== "tradewind")).slice(
      0,
      2,
    );
    return shuffle([calm, ...others]);
  }
  return shuffle(SEA_LANES).slice(0, 3);
}

function startSeaLaneChoice() {
  game.phase = "sea_lane";
  game.activeBoonId = null;
  game.modifierFlags = {};
  game._laneChoices = pickLaneChoices();
  game.surgePort = choice(PORTS);
  game.surgeItem = choice([...RESOURCES, ...PRODUCTS]);
  log("choose_lane", { round: game.currentRound });
  render();
}

function selectSeaLane(laneId) {
  const lane = SEA_LANES.find((l) => l.id === laneId);
  if (!lane) return;
  game.selectedLane = lane;
  log("charted_lane", { laneId: lane.id, round: game.currentRound });
  if (isMpActive()) {
    pmSubmitReady("sea_lane");
    return;
  }
  startBoonDrafting();
}

function rollBoonChoices() {
  const gs = {
    money: game.money,
    inventory: game.inventory,
    weavers: game.weavers,
    master_weavers: game.masterWeavers,
    sachet_makers: game.sachetMakers,
  };
  const weightFuncs = {
    silk_wind: () =>
      (gs.inventory.Silk || 0) > 2 || gs.master_weavers.length > 0 ? 2.5 : 0.8,
    favorable_tides: () => 1.5,
    merchant_charm: () => (gs.money > 40 ? 2.0 : 0.6),
    artisan_inspiration: () =>
      gs.weavers.length + gs.master_weavers.length + gs.sachet_makers.length > 0
        ? 3.0
        : 0.0,
    emergency_loan: () => (gs.money < 35 ? 4.0 : 0.3),
    tax_shelter: () => 1.5,
    hemp_monopoly: () =>
      (gs.inventory["Hemp Cloth"] || 0) < 5 || gs.weavers.length > 0
        ? 2.0
        : 1.0,
    master_apprentice: () =>
      gs.weavers.length + gs.master_weavers.length + gs.sachet_makers.length > 0
        ? 2.2
        : 0.5,
    golden_manifest: () => 1.6,
  };
  const available = BOONS.map((b) => [b, weightFuncs[b.id]()]).filter(
    ([, w]) => w > 0,
  );
  const picks = [];
  const pool = [...available];
  for (let i = 0; i < 3; i++) {
    if (!pool.length) break;
    const picked = weightedChoice(pool);
    picks.push(picked);
    pool.splice(
      pool.findIndex((x) => x[0].id === picked.id),
      1,
    );
  }
  return picks;
}

function startBoonDrafting() {
  game.phase = 5;
  game.boonRerollUsed = false;
  game.currentBoonChoices = rollBoonChoices();
  log("compass_aligned", { round: game.currentRound });
  render();
}

function rerollBoons() {
  const isFree = hasRelic("lucky_dice") && !game.boonRerollUsed;
  if (!isFree && game.money < 5) {
    showToast(t("toast_boon_need_gold"), "rose");
    flagGoldShort("fortune", 5 - game.money);
    return;
  }
  if (!isFree) {
    game.money -= 5;
    game.roundCosts += 5;
  }
  game.boonRerollUsed = true;
  game.currentBoonChoices = rollBoonChoices();
  _draftSelection.boon = game.currentBoonChoices[0]?.id || null;
  log(isFree ? "boon_reroll_free" : "boon_reroll_paid", {});
  render();
}

function selectBoonById(id) {
  const boon = BOONS.find((b) => b.id === id);
  if (!boon) return;
  game.modifierFlags = { ...boon.modifiers };
  game.activeBoonId = boon.id;
  log("boon_locked", { boonId: boon.id });
  if (boon.modifiers.instant_gold) {
    game.money += boon.modifiers.instant_gold;
    game.roundRevenue += boon.modifiers.instant_gold;
    log("guild_credit", { gold: boon.modifiers.instant_gold });
    checkAchievements();
  }
  if (isMpActive()) {
    pmSubmitReady("boon");
    return;
  }
  startPhase1();
}

function startPhase1() {
  game.phase = 1;
  game.marketRerollUsed = false;
  game.purchasedCards.clear();
  const allItems = shuffle([...RESOURCES, ...PRODUCTS]);
  const tagCount = [3, 5, 7, 8].includes(game.currentRound) ? 4 : 5;
  game.phase2DemandTags = allItems.slice(0, tagCount);
  game.revealedIntel = [];
  if (game.captainId === "harbor_oracle" && revealFreeIntel()) {
    log("oracle_rumor", {});
  }
  rollMarketCards(true);
  log("market_open", { round: game.currentRound, port: game.surgePort });
  render();
}

function newCardUid() {
  return `card_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function rollMarketCards(includeLocked = false) {
  game.resourceCards = [];
  let startIdx = 0;
  if (includeLocked && game.lockedCard) {
    const kept = {
      ...game.lockedCard,
      id: 0,
      uid: game.lockedCard.uid || newCardUid(),
      wasLocked: true,
    };
    game.resourceCards.push(kept);
    game.lockedCard = null;
    startIdx = 1;
  }
  for (let i = startIdx; i < 5; i++) {
    const c = genResourceCard();
    c.id = i;
    c.uid = newCardUid();
    game.resourceCards.push(c);
  }
}

function toggleLockMarketCard(cardId) {
  const card = game.resourceCards[cardId];
  if (!card || game.purchasedCards.has(cardId)) return;
  if (game.lockedCard && game.lockedCard.uid === card.uid) {
    game.lockedCard = null;
    showToast(t("toast_offer_released"), "teal");
  } else {
    const replacing = !!game.lockedCard && game.lockedCard.uid !== card.uid;
    game.lockedCard = { ...card };
    showToast(
      t(replacing ? "toast_offer_switched" : "toast_offer_kept", {
        port: tPort(card.port),
      }),
      "amber",
    );
  }
  render();
}

function refreshMarket() {
  const free = hasRelic("lucky_dice") && !game.marketRerollUsed;
  const cost = free ? 0 : 6;
  if (!free && game.money < cost) {
    showToast(t("toast_market_need_gold", { gold: tGoldWord(cost) }), "rose");
    flagGoldShort("market", cost - game.money);
    return;
  }
  game.money -= cost;
  if (cost > 0) game.roundCosts += cost;
  game.marketRerollUsed = true;
  game.purchasedCards.clear();
  rollMarketCards(false);
  log(free ? "market_reroll_free" : "market_reroll_paid", {});
  render();
}

function purchaseCard(card) {
  if (!card || game.purchasedCards.has(card.id)) return;
  const cost = getCardFinalCost(card);
  if (game.money < cost) {
    showToast(t("toast_buy_need_gold", { gold: tGoldWord(cost) }), "rose");
    flagGoldShort("cargo", cost - game.money);
    return;
  }
  game.money -= cost;
  game.roundCosts += cost;
  for (const r of card.resources) {
    game.inventory[r.type] = (game.inventory[r.type] || 0) + r.quantity;
  }
  game.purchasedCards.add(card.id);
  window._lastStamp = { kind: "offer", id: card.id, at: Date.now() };
  if (game.lockedCard && game.lockedCard.uid === card.uid)
    game.lockedCard = null;
  log("bought_cargo", { port: card.port, cost });
  checkAchievements();
  triggerJuice();
  render();
}

function revealOneIntel() {
  if (!game.phase2DemandTags.length) return false;
  const item = choice(game.phase2DemandTags);
  game.phase2DemandTags.splice(game.phase2DemandTags.indexOf(item), 1);
  const port = choice(PORTS);
  const order = RESOURCES.includes(item)
    ? genRawOrder(item)
    : genProductOrder(item);
  order.demandPort = port;
  game.revealedIntel.push({ item, port, order });
  log("rumor_found", { port, item });
  return true;
}

function revealFreeIntel() {
  return revealOneIntel();
}

function purchaseIntel() {
  if (!game.phase2DemandTags.length) {
    showToast(t("toast_no_more_rumors"), "amber");
    return;
  }
  const cost = getEffectiveIntelCost();
  const maxCount = hasModule("brokers_network") ? 2 : 1;
  const willReveal = Math.min(maxCount, game.phase2DemandTags.length);
  if (game.money < cost) {
    showToast(
      t(willReveal === 1 ? "toast_rumor_need_one" : "toast_rumor_need_many", {
        gold: tGoldWord(cost),
      }),
      "rose",
    );
    flagGoldShort("whisper", cost - game.money);
    return;
  }
  let count = 0;
  for (let i = 0; i < maxCount && revealOneIntel(); i++) count++;
  if (count > 0) {
    game.money -= cost;
    game.roundCosts += cost;
    log("bought_rumors", { count, cost });
  }
  render();
}

function completePhase1() {
  game.phase = "worker_mgmt";
  render();
}

function hireWorker(type) {
  if (!WAGES[type]) return;
  const due = getWorkerWage(type);
  if (game.money < due) {
    showToast(t("toast_wage_warn"), "rose");
    return;
  }
  const list =
    type === "weaver"
      ? game.weavers
      : type === "master"
        ? game.masterWeavers
        : game.sachetMakers;
  list.push({ task: null, producedCount: 0, isSkilled: false });
  log("hired_artisan", { type });
  checkAchievements();
  triggerJuice();
  render();
}

function fireWorker(type, idx) {
  if (!WORKER_TASKS[type]) return;
  const list =
    type === "weaver"
      ? game.weavers
      : type === "master"
        ? game.masterWeavers
        : game.sachetMakers;
  const wage = getWorkerWage(type);
  if (!Number.isInteger(idx) || idx < 0 || idx >= list.length) return;
  if (list[idx].task !== null) return;
  if (game.money < wage) {
    showToast(t("toast_sev_need", { gold: tGoldWord(wage) }), "rose");
    flagGoldShort("severance", wage - game.money);
    return;
  }
  game.money -= wage;
  game.roundCosts += wage;
  list.splice(idx, 1);
  log("fired_artisan", { wage });
  checkAchievements();
  render();
}

function assignTask(type, task) {
  if (!WORKER_TASKS[type] || !WORKER_TASKS[type].includes(task)) return;
  const list =
    type === "weaver"
      ? game.weavers
      : type === "master"
        ? game.masterWeavers
        : game.sachetMakers;
  const recipe = RECIPES[task];
  if (!recipe) return;
  if (!list.length) {
    showToast(t("toast_hire_first"), "amber");
    return;
  }
  for (const worker of list) {
    if (worker.task === null) {
      for (const [m, a] of Object.entries(recipe.materials)) {
        if ((game.inventory[m] || 0) < a) {
          showToast(
            t("toast_short_mat", { good: tGood(m), product: tGood(task) }),
            "rose",
          );
          return;
        }
      }
      for (const [m, a] of Object.entries(recipe.materials)) {
        game.inventory[m] -= a;
      }
      worker.task = task;
      log("assigned_task", { task });
      render();
      return;
    }
  }
  showToast(t("toast_all_busy"), "amber");
}

function startPhase2WithEventCheck() {
  const chance = game.selectedLane
    ? game.selectedLane.modifiers.event_chance
    : 0.5;
  if (Math.random() < chance) {
    game.currentEvent = choice(EVENTS);
    game.eventOutcome = null;
    game.phase = "event";
    log("encounter_start", { eventId: game.currentEvent.id });
    render();
  } else {
    startPhase2();
  }
}

function resolveEventChoice(idx) {
  if (!game.currentEvent || game.eventOutcome) return;
  const ch = game.currentEvent.choices[idx];
  if (!ch || (ch.condition && !ch.condition())) return;
  const prevMoney = game.money;
  const prevScore = game.score;
  const prevInv = { ...game.inventory };
  const prevWeavers = game.weavers.length;
  const prevIntel = game.revealedIntel.length;
  const prevRelics = [...game.relics];
  const prevBanes = [...game.banes];
  game._lastEventOutcomeMeta = null;
  const outcome = ch.action();
  const outcomeMeta = game._lastEventOutcomeMeta || { text: outcome };
  const deltas = [];
  const dMoney = game.money - prevMoney;
  if (dMoney > 0) game.roundRevenue += dMoney;
  else if (dMoney < 0) game.roundCosts += -dMoney;
  if (dMoney !== 0) {
    deltas.push({
      kind: "gold",
      tone: dMoney > 0 ? "gain" : "cost",
      amount: dMoney,
    });
  }
  const dScore = game.score - prevScore;
  if (dScore !== 0) {
    deltas.push({
      kind: "rep",
      tone: dScore > 0 ? "gain" : "cost",
      amount: dScore,
    });
  }
  for (const good of [...RESOURCES, ...PRODUCTS]) {
    const dg = (game.inventory[good] || 0) - (prevInv[good] || 0);
    if (dg !== 0) {
      deltas.push({
        kind: "good",
        tone: dg > 0 ? "gain" : "cost",
        amount: dg,
        good,
        icon: good,
      });
    }
  }
  if (game.weavers.length > prevWeavers) {
    deltas.push({
      kind: "weaver",
      tone: "gain",
      icon: "crew_weaver",
    });
  }
  if (game.revealedIntel.length > prevIntel) {
    deltas.push({
      kind: "intel",
      tone: "gain",
    });
  }
  for (const rId of game.relics) {
    if (!prevRelics.includes(rId) && RELICS[rId]) {
      deltas.push({
        kind: "relic",
        tone: "gain",
        relicId: rId,
        icon: rId,
      });
    }
  }
  for (const bId of game.banes) {
    if (!prevBanes.includes(bId) && BANES[bId]) {
      deltas.push({
        kind: "bane",
        tone: "risk",
        baneId: bId,
        icon: bId,
      });
    }
  }
  if (!deltas.length) {
    deltas.push({ kind: "none", tone: "safe" });
  }
  game.eventOutcome = {
    eventId: game.currentEvent.id,
    choiceIdx: idx,
    title: game.currentEvent.title,
    choiceLabel: ch.label,
    outcome,
    outcomeMeta,
    deltas,
  };
  log("event_outcome", outcomeMeta);
  checkAchievements();
  triggerJuice();
  render();
}

function finishEventOutcome() {
  game.currentEvent = null;
  game.eventOutcome = null;
  startPhase2();
}

function startPhase2() {
  game.phase = 2;
  game.orderCount = 0;
  game.completedOrders.clear();
  log("orders_open", { round: game.currentRound });
  const orders = game.revealedIntel
    .filter((r) => r.order)
    .map((r) => ({ ...r.order, isIntel: true }));
  if ([3, 5, 7, 8].includes(game.currentRound) && orders.length < 5) {
    orders.push(genEliteOrder());
  }
  while (orders.length < 5) orders.push(genMixedOrder());
  for (let i = orders.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [orders[i], orders[j]] = [orders[j], orders[i]];
  }
  const shadowApplied = hasRelic("shadow_ledger");
  game.customerCards = orders.slice(0, 5).map((o, i) => {
    const isSurge =
      o.demandPort === game.surgePort ||
      o.resources.some((r) => r.type === game.surgeItem);
    let finalReward = o.reward;
    if (isSurge) finalReward = Math.floor(finalReward * 1.25);
    if (game.selectedLane && game.selectedLane.modifiers.lane_reward_mult) {
      finalReward = Math.floor(
        finalReward * game.selectedLane.modifiers.lane_reward_mult,
      );
    }
    if (game.shipTypeId === "treasure_carrack")
      finalReward = Math.floor(finalReward * 1.1);
    if (shadowApplied) finalReward = Math.floor(finalReward * 1.1);
    if (game.modifierFlags.order_gold_bonus) {
      finalReward = Math.floor(
        finalReward * (1 + game.modifierFlags.order_gold_bonus),
      );
    }
    return {
      ...o,
      id: i,
      reward: finalReward,
      isSurge,
      _shadowApplied: shadowApplied,
    };
  });
  render();
}

function getOrderPreview(o) {
  const hasSilk = o.resources.some((r) =>
    ["Silk", "Fine Brocade", "Scented Sachet", "Cloth Tunic"].includes(r.type),
  );
  const hasTea = o.resources.some((r) =>
    ["Tea Leaves", "Scented Sachet"].includes(r.type),
  );
  const transport = calcTransportCost(o.totalItems, hasSilk);
  let reward = o.reward;
  if (hasRelic("shadow_ledger") && !o._shadowApplied)
    reward = Math.floor(reward * 1.1);
  if (hasModule("silk_monopoly") && hasSilk) reward = Math.floor(reward * 1.2);
  if (hasRelic("porcelain_teapot") && hasTea)
    reward = Math.floor(reward * 1.25);
  let totalVat = 0;
  if (o.isProductOrder && !o.isElite) {
    const product = o.resources[0].type;
    const unitVat = calcVAT(product, reward / o.resources[0].required);
    totalVat = unitVat * o.resources[0].required;
  }
  const netProfit =
    reward - totalVat - transport + (hasRelic("jade_abacus") ? 4 : 0);
  const repPreview = getOrderRepPreview(o, reward - totalVat, transport);
  return {
    transport,
    reward,
    totalVat,
    netProfit,
    repGain: repPreview.totalRep,
    grantsRelic: repPreview.grantsRelic,
    hasSilk,
    hasTea,
  };
}

function calcOrderRepBase(rewardAfterVat, transport) {
  let repGain = Math.max(5, Math.floor(rewardAfterVat - transport));
  if (game.selectedLane && game.selectedLane.modifiers.lane_rep_mult) {
    repGain = Math.floor(repGain * game.selectedLane.modifiers.lane_rep_mult);
  }
  if (game.captainId === "imperial_envoy") repGain = Math.floor(repGain * 1.1);
  if (game.shipTypeId === "dragon_warship")
    repGain = Math.floor(repGain * 1.15);
  if (hasRelic("brass_sextant")) repGain = Math.floor(repGain * 1.15);
  if (game.modifierFlags.order_rep_bonus)
    repGain += game.modifierFlags.order_rep_bonus;
  return repGain;
}

function getOrderRepPreview(order, rewardAfterVat, transport) {
  let repGain = calcOrderRepBase(rewardAfterVat, transport);
  let grantsRelic = false;
  let relicFallbackRep = 0;
  if (order.isElite) {
    repGain += 25;
    const hasUnowned = Object.keys(RELICS).some((id) => !hasRelic(id));
    if (hasUnowned) grantsRelic = true;
    else relicFallbackRep = 35;
  }
  return { totalRep: repGain + relicFallbackRep, grantsRelic };
}

function completeOrder(order) {
  if (!order || game.completedOrders.has(order.id)) return;
  for (const r of order.resources) {
    if ((game.inventory[r.type] || 0) < r.required) {
      showToast(t("toast_inv_short", { good: tGood(r.type) }), "rose");
      return;
    }
  }
  const prev = getOrderPreview(order);
  const jadeBonus = hasRelic("jade_abacus") ? 4 : 0;
  if (game.money + (prev.reward - prev.totalVat) + jadeBonus < prev.transport) {
    const shortfall =
      prev.transport - (prev.reward - prev.totalVat) - jadeBonus - game.money;
    showToast(t("toast_freight_short", { gold: tGoldWord(shortfall) }), "rose");
    flagGoldShort("shipping", shortfall);
    return;
  }
  const transport = prev.transport;
  const reward = prev.reward;
  let totalVat = prev.totalVat;

  for (const r of order.resources) game.inventory[r.type] -= r.required;

  if (totalVat > 0 && hasRelic("shadow_ledger") && Math.random() < 0.25) {
    log("shadow_waived_vat", {});
    totalVat = 0;
  }
  const rewardAfterVat = reward - totalVat;

  game.money += rewardAfterVat - transport;
  game.roundRevenue += reward;
  game.roundCosts += totalVat + transport;

  let shippingRefund = 0;
  if (hasModule("salvage_crane") && transport > 0 && Math.random() < 0.3) {
    shippingRefund = transport;
    game.money += shippingRefund;
    game.roundCosts -= shippingRefund;
    log("crane_refund", { amount: shippingRefund });
  }
  if (jadeBonus > 0) {
    game.money += jadeBonus;
    game.roundRevenue += jadeBonus;
    log("jade_abacus_gold", {});
  }
  let auditPenalty = 0;
  if (hasModule("tax_evasion") && Math.random() < 0.15) {
    auditPenalty = Math.max(0, Math.min(game.money, 20));
    if (auditPenalty > 0) {
      game.money -= auditPenalty;
      game.roundCosts += auditPenalty;
      log("audit_seized", { amount: auditPenalty });
    } else {
      log("audit_empty", {});
    }
  }

  let repGain = calcOrderRepBase(rewardAfterVat, transport);
  let relicFallbackRep = 0;
  if (order.isElite) {
    repGain += 25;
    const rel = grantRandomRelic();
    if (rel) {
      showToast(
        t("toast_elite_relic", { name: tRelic(rel).name }),
        "amber",
        rel.id,
      );
    } else {
      relicFallbackRep = 35;
      showToast(t("toast_all_relics_rep"), "amber");
    }
  }

  game.score += repGain;
  game.completedOrders.add(order.id);
  window._lastStamp = { kind: "order", id: order.id, at: Date.now() };
  game.orderCount++;
  awardXP(order.isElite ? 35 : 15, order.isElite ? "Elite Order" : "Order");
  const totalRep = repGain + relicFallbackRep;
  const netGold =
    rewardAfterVat - transport + shippingRefund + jadeBonus - auditPenalty;
  log("order_filled", {
    port: order.demandPort,
    netGold,
    totalRep,
    fallback: relicFallbackRep > 0,
  });
  checkAchievements();
  triggerJuice();
  render();
}

function completePhase2() {
  startPhase3();
}
