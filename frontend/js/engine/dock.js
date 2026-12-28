"use strict";

function artisanOutput(worker) {
  return (
    (worker.isSkilled ? 2 : 1) +
    (game.modifierFlags.worker_bonus_production || 0) +
    (hasModule("artisans_workshop") ? 1 : 0)
  );
}

function processProduction() {
  const promoteThreshold = hasRelic("loom_of_suzhou") ? 1 : 2;
  const allLists = [
    { list: game.weavers, name: "Weaver" },
    { list: game.masterWeavers, name: "Master artisan" },
    { list: game.sachetMakers, name: "Sachet maker" },
  ];
  for (const { list, name } of allLists) {
    for (const w of list) {
      if (w.task) {
        const amt = artisanOutput(w);
        game.inventory[w.task] = (game.inventory[w.task] || 0) + amt;
        w.producedCount = (w.producedCount || 0) + amt;
        log(`${name} crafted ${amt}× ${w.task}.`);
        if (w.producedCount >= promoteThreshold && !w.isSkilled) {
          w.isSkilled = true;
          log(`${name} promoted to Skilled.`);
        }
        game.dockDelivery[w.task] = (game.dockDelivery[w.task] || 0) + amt;
        w.task = null;
      }
    }
  }
}

function wageBill() {
  return (
    game.weavers.length * getWorkerWage("weaver") +
    game.masterWeavers.length * getWorkerWage("master") +
    game.sachetMakers.length * getWorkerWage("sachet_maker")
  );
}

function payWages() {
  const total = wageBill();
  if (total === 0) return true;
  if (game.money >= total) {
    game.money -= total;
    game.workerWages += total;
    game.roundCosts += total;
    log(`Paid artisan wages: ${total}g.`);
    return true;
  }
  log("Unable to pay artisan wages.");
  return "bankruptcy";
}

function startPhase3() {
  game.phase = 3;
  game.dockDelivery = {};
  game.maintenancePaid = false;
  processProduction();
  const wageResult = payWages();
  if (wageResult === "bankruptcy") {
    triggerBankruptcy("wages");
    return;
  }
  if (game.money <= 0) {
    triggerBankruptcy("zero_after_wages");
    return;
  }
  render();
}

function doMaintenance() {
  if (isMpActive() && PM.mpWaiting) return;
  if (game.maintenancePaid) {
    if (isMpActive()) pmSubmitReady("maintenance");
    else startPhase4();
    return;
  }
  const cost = getEffectiveMaintCost();
  if (game.money < cost) {
    triggerBankruptcy("maintenance");
    return;
  }
  game.money -= cost;
  game.maintenancePaid = true;
  game.roundCosts += cost;
  log(`Paid maintenance: ${cost}g.`);
  if (isMpActive()) pmSubmitReady("maintenance");
  else startPhase4();
}

function triggerBankruptcy(cause = "maintenance") {
  if (game.gameOver) return;
  const wagesDue = wageBill();
  const maintDue = getEffectiveMaintCost();
  if (cause === "wages") {
    game.lossReason = `The fleet reached dock with ${game.money}g and ${wagesDue}g in artisan wages due.`;
  } else if (cause === "zero_after_wages") {
    game.lossReason =
      game.workerWages > 0
        ? `Artisan wages of ${game.workerWages}g used the last gold in your balance.`
        : `Your Ship reached Dock with 0g Gold and ${maintDue}g in ship maintenance due.`;
  } else {
    game.lossReason = `Ship maintenance cost ${maintDue}g. You had ${game.money}g left after wages.`;
  }
  game.gameOver = true;
  game.phase = "bankruptcy";
  game.money = 0;
  log("Funds depleted. Fleet declared bankrupt.");
  if (isMpActive()) {
    PM.mpWaiting = true;
    wsSend({
      type: "mp_bankrupt",
      score: game.score,
      gold: game.money,
      rounds_cleared: Math.max(0, game.currentRound - 1),
    });
    render();
    return;
  }
  const xpEarned = Math.max(
    15,
    (game.currentRound - 1) * 15 + Math.floor(game.score / 10),
  );
  awardXP(xpEarned, "Voyage Experience");
  try {
    localStorage.removeItem(getSaveKey());
  } catch {}
  pmRecordSolo("bankrupt");
  render();
}

function startPhase4() {
  game.phase = 4;
  game._draftChoices = null;
  game._newModule = null;
  game.moduleRerollUsed = false;
  log(`Voyage ${game.currentRound} · Shipyard`);
  render();
}

function upgradeShip() {
  if (game.shipLevel >= 3) return;
  const cost = game.shipUpgradeCost[game.shipLevel] + game.shipUpgradePenalty;
  if (game.money < cost) {
    showToast(`Need ${cost} Gold to upgrade Ship.`, "rose");
    return;
  }
  game.money -= cost;
  game.roundCosts += cost;
  game.shipLevel++;
  log(`Ship upgraded to Hull Level ${game.shipLevel} for ${cost}g.`);
  checkAchievements();
  triggerJuice();
  render();
}

function rollModuleBatch() {
  const available = MODULES.filter(
    (m) => !game.equippedModules.some((eq) => eq.id === m.id),
  );
  const copy = [...available];
  const picks = [];
  for (let i = 0; i < 3; i++) {
    if (!copy.length) break;
    const idx = Math.floor(Math.random() * copy.length);
    picks.push(copy.splice(idx, 1)[0]);
  }
  return picks;
}

function startModuleDrafting() {
  if (!game._draftChoices) game._draftChoices = rollModuleBatch();
  game._newModule = null;
  game.phase = "module_draft";
  render();
}

function changeModuleBatch() {
  if (game.moduleRerollUsed) return;
  game.moduleRerollUsed = true;
  game._draftChoices = rollModuleBatch();
  _draftSelection.module = 0;
  render();
}

function equipModule(mod, swapIdx = null) {
  if (!mod) return false;
  const maxSlots = getMaxModuleSlots();
  if (swapIdx !== null) {
    const old = game.equippedModules[swapIdx];
    if (!old || old.id === mod.id) return false;
    if (game.equippedModules.some((m, i) => i !== swapIdx && m.id === mod.id))
      return false;
    if (old.id === "bulk_hauler") game.shipUpgradePenalty -= 15;
    if (old.id === "overdrive_engine") game.maintenancePenalty -= 10;
    game.equippedModules[swapIdx] = mod;
    log(`Swapped ${old.name} for ${mod.name}.`);
  } else if (game.equippedModules.length < maxSlots) {
    if (game.equippedModules.some((m) => m.id === mod.id)) return false;
    game.equippedModules.push(mod);
    log(`Installed ${mod.name}.`);
  } else {
    return false;
  }
  if (mod.id === "bulk_hauler") game.shipUpgradePenalty += 15;
  if (mod.id === "overdrive_engine") game.maintenancePenalty += 10;
  triggerJuice();
  render();
  return true;
}

function handleModuleSelect(idx) {
  const mod = (game._draftChoices || [])[idx];
  if (!mod) return;
  if (game.equippedModules.length < getMaxModuleSlots()) {
    if (!equipModule(mod)) return;
    game._draftChoices = null;
    game._newModule = null;
    game.phase = 4;
    render();
  } else {
    game._newModule = mod;
    game.phase = "module_swap";
    render();
  }
}

function confirmModuleSwap(idx) {
  if (!game._newModule) return;
  const mod = game._newModule;
  if (!equipModule(mod, idx)) return;
  game._draftChoices = null;
  game._newModule = null;
  game.phase = 4;
  render();
}

function settleRoundFinances() {
  const preTax = game.roundRevenue - game.roundCosts;
  const tax = calcIncomeTax(preTax);
  const paid = Math.max(0, Math.min(game.money, tax));
  game.lastSettlement = {
    round: game.currentRound,
    revenue: game.roundRevenue,
    costs: game.roundCosts,
    tax: paid,
    shipped: game.orderCount,
    balance: game.money - paid,
  };
  if (tax > 0) {
    game.money -= paid;
    if (paid >= tax) log(`Paid ${tax}g Income tax.`);
    else if (paid > 0) log(`Paid ${paid}g of ${tax}g Income tax.`);
    else log(`${tax}g Income tax due, but your Gold balance is 0g.`);
  }
  awardXP(25, `Voyage ${game.currentRound} Cleared`);
  if (game.currentRound === 4) {
    const r = grantRandomRelic();
    if (r) {
      log(`Milestone Relic: ${r.name}`);
      showToast(`Milestone Relic: ${r.name}`, "amber", r.id);
    } else {
      log("Milestone Relic: all Relics owned, gained 35 Reputation.");
      showToast("All Relics owned: +35 Reputation!", "amber");
    }
  }
}

function resetRoundState() {
  game.modifierFlags = {};
  game.selectedLane = null;
  game.phase2DemandTags = [];
  game.revealedIntel = [];
  game.roundRevenue = 0;
  game.roundCosts = 0;
  game.workerWages = 0;
  game.maintenancePaid = false;
  game.dockDelivery = {};
  game.orderCount = 0;
  game.resourceCards = [];
  game.customerCards = [];
  game.purchasedCards.clear();
  game.completedOrders.clear();
  game.currentEvent = null;
  game.eventOutcome = null;
  game._mpFinalSettled = false;
}

function endRound() {
  settleRoundFinances();
  const finishedGuided = game.guidedMode && game.currentRound === 1;
  game.currentRound++;
  if (finishedGuided) {
    game.guidedMode = false;
    if (typeof markGuidedDone === "function") markGuidedDone();
    showToast("First voyage complete! You have the helm now.", "emerald");
  }
  if (game.currentRound > game.maxRounds) {
    endGame();
    return;
  }
  resetRoundState();
  startSeaLaneChoice();
}

function endGame() {
  game.gameOver = true;
  game.phase = "endgame";
  unlockAchievement("first_win");
  if (game.score >= 300) unlockAchievement("tycoon_300");
  checkAchievements();
  const meta = getMetaStats();
  meta.runs = (meta.runs || 0) + 1;
  meta.bestScore = Math.max(meta.bestScore || 0, game.score);
  saveMetaStats(meta);
  awardXP(100 + Math.floor(game.score / 5), "Grand Voyage Victory");
  try {
    localStorage.removeItem(getSaveKey());
  } catch {}
  log(`Completed ${game.maxRounds} Voyages! Reputation: ${game.score}`);
  if (!isMpActive()) pmRecordSolo("victory");
  triggerJuice();
  render();
}

function resetGameState() {
  Object.assign(game, {
    captainId: null,
    shipTypeId: "merchant_junk",
    selectedCaptainId: "fleet_commander",
    selectedShipTypeId: "merchant_junk",
    inventory: {
      Hemp: 8,
      Silk: 5,
      Tea: 3,
      "Linen Clothes": 0,
      "Cotton Clothes": 0,
      Brocade: 0,
      Sachet: 0,
    },
    money: 100,
    score: 0,
    currentRound: 1,
    workerWages: 0,
    maintenancePaid: false,
    dockDelivery: {},
    lastSettlement: null,
    lossReason: null,
    roundRevenue: 0,
    roundCosts: 0,
    weavers: [],
    masterWeavers: [],
    sachetMakers: [],
    fixedCost: 15,
    shipLevel: 0,
    shipUpgradeCost: [15, 25, 40],
    shipUpgradePenalty: 0,
    maintenancePenalty: 0,
    phase: 0,
    gameOver: false,
    orderCount: 0,
    resourceCards: [],
    lockedCard: null,
    customerCards: [],
    purchasedCards: new Set(),
    completedOrders: new Set(),
    modifierFlags: {},
    selectedLane: null,
    surgePort: null,
    surgeItem: null,
    phase2DemandTags: [],
    revealedIntel: [],
    equippedModules: [],
    relics: [],
    banes: [],
    intelCost: 5,
    moduleRerollUsed: false,
    marketRerollUsed: false,
    boonRerollUsed: false,
    currentBoonChoices: [],
    currentEvent: null,
    eventOutcome: null,
    guidedMode: false,
    _draftChoices: null,
    _newModule: null,
    _laneChoices: null,
    _mpPhaseKey: null,
    _mpFinalSettled: false,
    activeBoonId: null,
    maxRounds: MAX_ROUNDS,
  });
  logs.length = 0;
}

function confirmRestart() {
  if (isMpActive()) {
    showModal(`
      <div class="modal-head">
        <div><p class="stage-eyebrow">Multiplayer match</p><h2 class="modal-title">Leave this match?</h2></div>
        <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
      </div>
      <p class="modal-body-text">Leaving forfeits this match and records it as <strong>Left</strong> in your match archive.</p>
      <div class="modal-footer"><div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Stay in match</button>
        <button type="button" class="btn btn-danger" onclick="closeModal(); pmLeaveMatch()">Leave match</button>
      </div></div>
    `);
    return;
  }
  if (game.phase === 0 || !game.captainId) {
    showToast("No active voyage to restart.", "amber");
    return;
  }
  showModal(`
    <div class="modal-head">
      <div><p class="stage-eyebrow">Reset voyage</p><h2 class="modal-title">Restart this run?</h2></div>
      <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Close">${uiIcon("close")}</button>
    </div>
    <p class="modal-body-text">Your current voyage, cargo, and upgrades will be cleared. Captain Rank, XP, and trophies are kept.</p>
    <div class="modal-footer">
      <div class="modal-footer-end">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Keep playing</button>
        <button type="button" class="btn btn-danger" onclick="closeModal(); restartGameNow()">Restart run</button>
      </div>
    </div>
  `);
}

function restartGameNow() {
  resetGameState();
  try {
    localStorage.removeItem(getSaveKey());
  } catch {}
  showWelcome();
}

function nextPhase(acceptLoss = false) {
  if (game.gameOver || (isMpActive() && PM.mpWaiting)) return;
  if (
    (game.phase === 2 || game.phase === 3) &&
    dockProjection().shortage &&
    acceptLoss !== true
  ) {
    reviewDock();
    return;
  }
  if (isMpActive()) {
    if (game.phase === 1) pmSubmitReady("cargo");
    else if (game.phase === "worker_mgmt") pmSubmitReady("artisans");
    else if (game.phase === 2) pmSubmitReady("orders");
    else if (game.phase === 3) doMaintenance();
    else if (game.phase === 4) pmSubmitReady("shipyard");
    return;
  }
  if (game.phase === 1) completePhase1();
  else if (game.phase === "worker_mgmt") startPhase2WithEventCheck();
  else if (game.phase === "event" && game.eventOutcome) finishEventOutcome();
  else if (game.phase === 2) completePhase2();
  else if (game.phase === 3) doMaintenance();
  else if (game.phase === 4) endRound();
}
