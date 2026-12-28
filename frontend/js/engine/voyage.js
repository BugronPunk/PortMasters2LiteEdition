"use strict";

function selectLoadoutCaptain(id) {
  const cap = CAPTAINS.find((c) => c.id === id);
  if (!cap || !isCaptainUnlocked(cap)) return;
  game.selectedCaptainId = id;
  render();
}

function selectLoadoutShip(id) {
  const ship = SHIP_TYPES.find((s) => s.id === id);
  if (!ship || !isShipUnlocked(ship)) return;
  game.selectedShipTypeId = id;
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
    Hemp: 0,
    Silk: 0,
    Tea: 0,
    "Linen Clothes": 0,
    "Cotton Clothes": 0,
    Brocade: 0,
    Sachet: 0,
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
  log(`${cap.name} embarked aboard a ${ship.name}.`);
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
  log(`Voyage ${game.currentRound}: Choose a sea lane.`);
  render();
}

function selectSeaLane(laneId) {
  const lane = SEA_LANES.find((l) => l.id === laneId);
  if (!lane) return;
  game.selectedLane = lane;
  log(`Charted ${lane.name} for Voyage ${game.currentRound}.`);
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
      (gs.inventory.Hemp || 0) < 5 || gs.weavers.length > 0 ? 2.0 : 1.0,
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
  log(`Compass aligned for Voyage ${game.currentRound}.`);
  render();
}

function rerollBoons() {
  const isFree = hasRelic("lucky_dice") && !game.boonRerollUsed;
  if (!isFree && game.money < 5) {
    showToast("Need 5 Gold to reroll boon choices.", "rose");
    return;
  }
  if (!isFree) game.money -= 5;
  game.boonRerollUsed = true;
  game.currentBoonChoices = rollBoonChoices();
  _draftSelection.boon = game.currentBoonChoices[0]?.id || null;
  log(
    isFree
      ? "Ivory Dice granted a free boon reroll."
      : "Rerolled boon choices for 5 Gold.",
  );
  render();
}

function selectBoonById(id) {
  const boon = BOONS.find((b) => b.id === id);
  if (!boon) return;
  game.modifierFlags = { ...boon.modifiers };
  game.activeBoonId = boon.id;
  log(`Boon Locked: ${boon.name}`);
  if (boon.modifiers.instant_gold) {
    game.money += boon.modifiers.instant_gold;
    log(`Guild Credit granted ${boon.modifiers.instant_gold} Gold.`);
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
    log("Harbor Oracle uncovered a free broker rumor.");
  }
  rollMarketCards(true);
  log(`Voyage ${game.currentRound} · Port market (${game.surgePort} surges)`);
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
    showToast("Offer released.", "teal");
  } else {
    const replacing = !!game.lockedCard && game.lockedCard.uid !== card.uid;
    game.lockedCard = { ...card };
    showToast(
      replacing
        ? `Switched kept offer to ${card.port}.`
        : `Kept ${card.port} offer for next voyage.`,
      "amber",
    );
  }
  render();
}

function refreshMarket() {
  const free = hasRelic("lucky_dice") && !game.marketRerollUsed;
  const cost = free ? 0 : 6;
  if (!free && game.money < cost) {
    showToast(`Need ${cost} Gold to reroll the Cargo Market.`, "rose");
    return;
  }
  game.money -= cost;
  game.marketRerollUsed = true;
  game.purchasedCards.clear();
  rollMarketCards(false);
  log(
    free
      ? "Ivory Dice granted a free Cargo Market reroll."
      : "Rerolled Cargo Market for 6 Gold.",
  );
  render();
}

function purchaseCard(card) {
  if (!card || game.purchasedCards.has(card.id)) return;
  const cost = getCardFinalCost(card);
  if (game.money < cost) {
    showToast(`Insufficient funds! Need ${cost} Gold.`, "rose");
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
  log(`Bought cargo at ${card.port} for ${cost}g.`);
  checkAchievements();
  triggerJuice();
  render();
}

function revealFreeIntel() {
  if (!game.phase2DemandTags.length) return false;
  const item = choice(game.phase2DemandTags);
  game.phase2DemandTags.splice(game.phase2DemandTags.indexOf(item), 1);
  const port = choice(PORTS);
  const order = RESOURCES.includes(item)
    ? genRawOrder(item)
    : genProductOrder(item);
  order.demandPort = port;
  game.revealedIntel.push({ item, port, order });
  log(`Rumor: ${port} seeks ${item}.`);
  return true;
}

function purchaseIntel() {
  if (!game.phase2DemandTags.length) {
    showToast("No more rumors this voyage.", "amber");
    return;
  }
  const cost = getEffectiveIntelCost();
  const maxCount = hasModule("brokers_network") ? 2 : 1;
  const willReveal = Math.min(maxCount, game.phase2DemandTags.length);
  if (game.money < cost) {
    showToast(
      `Need ${cost} Gold for ${willReveal === 1 ? "a rumor" : "rumors"}.`,
      "rose",
    );
    return;
  }
  let count = 0;
  for (let i = 0; i < maxCount && game.phase2DemandTags.length; i++) {
    const item = choice(game.phase2DemandTags);
    game.phase2DemandTags.splice(game.phase2DemandTags.indexOf(item), 1);
    const port = choice(PORTS);
    const order = RESOURCES.includes(item)
      ? genRawOrder(item)
      : genProductOrder(item);
    order.demandPort = port;
    game.revealedIntel.push({ item, port, order });
    log(`Rumor: ${port} seeks ${item}.`);
    count++;
  }
  if (count > 0) {
    game.money -= cost;
    log(
      `Bought ${count === 1 ? "1 rumor" : `${count} rumors`} for ${cost} Gold.`,
    );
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
    showToast("Keep enough Gold to cover upcoming wages.", "rose");
    return;
  }
  const list =
    type === "weaver"
      ? game.weavers
      : type === "master"
        ? game.masterWeavers
        : game.sachetMakers;
  list.push({ task: null, producedCount: 0, isSkilled: false });
  const label =
    type === "weaver"
      ? "weaver"
      : type === "master"
        ? "master artisan"
        : "sachet maker";
  log(`Hired a new ${label}.`);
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
  if (idx < 0 || idx >= list.length) return;
  if (game.money < wage) {
    showToast(`Need ${wage} Gold for severance.`, "rose");
    return;
  }
  game.money -= wage;
  game.roundCosts += wage;
  list.splice(idx, 1);
  log(`Released artisan with ${wage}g severance.`);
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
    showToast("Hire an artisan of this class first.", "amber");
    return;
  }
  for (const worker of list) {
    if (worker.task === null) {
      for (const [m, a] of Object.entries(recipe.materials)) {
        if ((game.inventory[m] || 0) < a) {
          showToast(`Short on ${m} to craft ${task}.`, "rose");
          return;
        }
      }
      for (const [m, a] of Object.entries(recipe.materials)) {
        game.inventory[m] -= a;
      }
      worker.task = task;
      log(`Assigned ${task} to artisan.`);
      render();
      return;
    }
  }
  showToast("All artisans of this class are busy.", "amber");
}

function startPhase2WithEventCheck() {
  const chance = game.selectedLane
    ? game.selectedLane.modifiers.event_chance
    : 0.5;
  if (Math.random() < chance) {
    game.currentEvent = choice(EVENTS);
    game.eventOutcome = null;
    game.phase = "event";
    log(`Encounter: ${game.currentEvent.title}`);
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
  const outcome = ch.action();
  const deltas = [];
  const dMoney = game.money - prevMoney;
  if (dMoney !== 0) {
    deltas.push({
      tone: dMoney > 0 ? "gain" : "cost",
      text: formatSignedGold(dMoney),
    });
  }
  const dScore = game.score - prevScore;
  if (dScore !== 0) {
    deltas.push({
      tone: dScore > 0 ? "gain" : "cost",
      text: `${dScore > 0 ? "+" : ""}${dScore} Rep`,
    });
  }
  for (const good of [...RESOURCES, ...PRODUCTS]) {
    const dg = (game.inventory[good] || 0) - (prevInv[good] || 0);
    if (dg !== 0) {
      deltas.push({
        tone: dg > 0 ? "gain" : "cost",
        text: `${dg > 0 ? "+" : ""}${dg} ${rawName(good)}`,
        icon: good,
      });
    }
  }
  if (game.weavers.length > prevWeavers) {
    deltas.push({ tone: "gain", text: "+1 Weaver", icon: "crew_weaver" });
  }
  if (game.revealedIntel.length > prevIntel) {
    deltas.push({ tone: "gain", text: "+1 Guaranteed order" });
  }
  for (const rId of game.relics) {
    if (!prevRelics.includes(rId) && RELICS[rId]) {
      deltas.push({
        tone: "gain",
        text: `Relic: ${RELICS[rId].name}`,
        icon: rId,
      });
    }
  }
  for (const bId of game.banes) {
    if (!prevBanes.includes(bId) && BANES[bId]) {
      deltas.push({
        tone: "risk",
        text: `Bane: ${BANES[bId].name}`,
        icon: bId,
      });
    }
  }
  if (!deltas.length) {
    deltas.push({ tone: "safe", text: "No change to fleet" });
  }
  game.eventOutcome = {
    eventId: game.currentEvent.id,
    title: game.currentEvent.title,
    choiceLabel: ch.label,
    outcome,
    deltas,
  };
  log(`${outcome}`);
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
  log(`Voyage ${game.currentRound} · Port orders`);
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
    ["Silk", "Brocade", "Sachet", "Cotton Clothes"].includes(r.type),
  );
  const hasTea = o.resources.some((r) => ["Tea", "Sachet"].includes(r.type));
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

function getOrderRepPreview(order, rewardAfterVat, transport) {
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
      showToast(`Inventory short on ${r.type}.`, "rose");
      return;
    }
  }
  const prev = getOrderPreview(order);
  if (game.money + (prev.reward - prev.totalVat) < prev.transport) {
    const shortfall =
      prev.transport - (prev.reward - prev.totalVat) - game.money;
    showToast(
      `Need ${shortfall} Gold more to cover freight on this order.`,
      "rose",
    );
    return;
  }
  let transport = prev.transport;
  let reward = prev.reward;
  let totalVat = prev.totalVat;

  for (const r of order.resources) game.inventory[r.type] -= r.required;

  if (totalVat > 0 && hasRelic("shadow_ledger") && Math.random() < 0.25) {
    log("Shadow Ledger waived VAT.");
    totalVat = 0;
  }
  reward -= totalVat;

  game.money += reward - transport;
  game.roundRevenue += reward;
  game.roundCosts += transport;

  if (hasModule("salvage_crane") && transport > 0 && Math.random() < 0.3) {
    game.money += transport;
    game.roundCosts -= transport;
    log(`Salvage Crane refunded ${transport}g freight.`);
    transport = 0;
  }
  const jadeBonus = hasRelic("jade_abacus") ? 4 : 0;
  if (jadeBonus > 0) {
    game.money += jadeBonus;
    log("Jade Abacus granted 4g.");
  }
  let auditPenalty = 0;
  if (hasModule("tax_evasion") && Math.random() < 0.15) {
    auditPenalty = Math.max(0, Math.min(game.money, 20));
    if (auditPenalty > 0) {
      game.money -= auditPenalty;
      log(`Tax Audit! Lost ${auditPenalty}g.`);
    } else {
      log("Tax Audit! Your Gold balance was 0g, so nothing was seized.");
    }
  }

  let repGain = Math.max(5, Math.floor(reward - transport));
  if (game.selectedLane && game.selectedLane.modifiers.lane_rep_mult) {
    repGain = Math.floor(repGain * game.selectedLane.modifiers.lane_rep_mult);
  }
  if (game.captainId === "imperial_envoy") repGain = Math.floor(repGain * 1.1);
  if (game.shipTypeId === "dragon_warship")
    repGain = Math.floor(repGain * 1.15);
  if (hasRelic("brass_sextant")) repGain = Math.floor(repGain * 1.15);
  if (game.modifierFlags.order_rep_bonus)
    repGain += game.modifierFlags.order_rep_bonus;
  let relicFallbackRep = 0;
  if (order.isElite) {
    repGain += 25;
    const rel = grantRandomRelic();
    if (rel) {
      showToast(`Elite Relic: ${rel.name}!`, "amber", rel.id);
    } else {
      relicFallbackRep = 35;
      showToast("All Relics owned: +35 Reputation!", "amber");
    }
  }

  game.score += repGain;
  game.completedOrders.add(order.id);
  window._lastStamp = { kind: "order", id: order.id, at: Date.now() };
  game.orderCount++;
  awardXP(order.isElite ? 35 : 15, order.isElite ? "Elite Order" : "Order");
  const totalRep = repGain + relicFallbackRep;
  const netGold = reward - transport + jadeBonus - auditPenalty;
  log(
    `Filled order at ${order.demandPort}: ${formatSignedGold(netGold)}, +${totalRep} Rep${relicFallbackRep ? " (35 bonus, all Relics owned)" : ""}.`,
  );
  checkAchievements();
  triggerJuice();
  render();
}

function completePhase2() {
  startPhase3();
}
