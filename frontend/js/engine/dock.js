"use strict";

const STEP_OPENERS = {
  sea_lane: startSeaLaneChoice,
  boon: startBoonDrafting,
  cargo: openMarket,
  artisans: openArtisans,
  orders: openEncounterOrOrders,
  maintenance: openDock,
  shipyard: openShipyard,
};
const STEPS = Object.keys(STEP_OPENERS);
const STEP_OF_PHASE = {
  event: "orders",
  module_draft: "shipyard",
  module_swap: "shipyard",
};

function getStep() {
  return STEP_OF_PHASE[game.phase] || game.phase;
}

function finishStep(step) {
  if (isMpActive()) pmSubmitReady(step);
  else if (step === "shipyard") endRound();
  else STEP_OPENERS[STEPS[STEPS.indexOf(step) + 1]]();
}

function nextPhase(acceptLoss = false) {
  if (game.gameOver || (isMpActive() && PM.mpWaiting)) return;
  const { phase } = game;
  if (!acceptLoss) {
    if (
      ["orders", "maintenance"].includes(phase) &&
      dockProjection().shortage
    ) {
      reviewDock();
      return;
    }
    if (phase === "shipyard" && finalLoanShortage()) {
      reviewLoans();
      return;
    }
  }
  if (phase === "event") {
    if (game.eventOutcome) openOrders();
  } else if (phase === "maintenance") payShipUpkeep();
  else if (["cargo", "artisans", "orders", "shipyard"].includes(phase))
    finishStep(phase);
}

function processProduction() {
  const promoteAt = hasRelic("loom_of_suzhou") ? 1 : 2;
  for (const type of Object.keys(CREW_LISTS)) {
    for (const w of crewOf(type)) {
      if (!w.task) continue;
      const amt = artisanOutput(w);
      game.inventory[w.task] += amt;
      game.dockDelivery[w.task] = (game.dockDelivery[w.task] || 0) + amt;
      log("artisan_crafted", { type, count: amt, good: w.task });
      w.producedCount += amt;
      w.task = null;
      if (w.producedCount >= promoteAt && !w.isSkilled) {
        w.isSkilled = true;
        log("artisan_promoted", { type });
      }
    }
  }
}

function payWages() {
  const total = wageBill();
  if (total > game.money) {
    log("wages_failed");
    return false;
  }
  if (total) {
    spendGold(total);
    game.workerWages += total;
    log("paid_wages", { gold: total });
  }
  return true;
}

function openDock() {
  game.phase = "maintenance";
  game.dockDelivery = {};
  game.maintenancePaid = false;
  processProduction();
  const paid = payWages();
  if (isMpActive()) game.wagesOwed = !paid;
  else if (!paid) {
    triggerBankruptcy("wages");
    return;
  } else if (game.money <= 0) {
    triggerBankruptcy("zero_after_wages");
    return;
  }
  render();
}

function settleOwedWages() {
  if (!game.wagesOwed || dockProjection().shortage) return;
  game.wagesOwed = false;
  payWages();
}

function payShipUpkeep() {
  if (!game.maintenancePaid) {
    const cost = getEffectiveMaintCost();
    if (game.wagesOwed || game.money < cost) {
      triggerBankruptcy(game.wagesOwed ? "wages" : "maintenance");
      return;
    }
    spendGold(cost);
    game.maintenancePaid = true;
    log("paid_maint", { gold: cost });
  }
  finishStep("maintenance");
}

function triggerBankruptcy(cause) {
  game.lossReason = {
    cause,
    money: game.money,
    wagesDue: wageBill(),
    maintDue: getEffectiveMaintCost(),
    workerWages: game.workerWages,
  };
  game.gameOver = true;
  game.phase = "bankruptcy";
  game.money = 0;
  log("bankrupt");
  if (isMpActive()) {
    PM.mpWaiting = true;
    wsSend({ type: "mp_bankrupt", score: game.score });
  } else {
    awardXP(
      Math.max(15, (game.currentRound - 1) * 15 + Math.floor(game.score / 10)),
      "bankrupt",
    );
    clearStored("save");
    recordSoloVoyage("bankrupt");
  }
  render();
}

function openShipyard() {
  game.phase = "shipyard";
  log("shipyard_open", { round: game.currentRound });
  render();
}

function upgradeShip() {
  if (game.shipLevel >= MAX_SHIP_LEVEL) return;
  const cost = getShipUpgradeCost();
  if (game.money < cost) {
    showToast(t("toast_upg_need", { gold: tGoldWord(cost) }), "rose");
    flagGoldShort("upgrade", cost - game.money);
    return;
  }
  spendGold(cost);
  game.shipLevel++;
  log("ship_upgraded", { level: game.shipLevel, gold: cost });
  checkAchievements();
  playSound();
  render();
}

function rollModuleBatch(shown) {
  const pool = MODULES.filter((m) => !hasModule(m.id)).map((m) => [m, 1]);
  return drawThree(pool, shown);
}

function goToPhase(phase) {
  game.phase = phase;
  render();
}

function startModuleDrafting() {
  if (!game._draftChoices) {
    game._draftChoices = rollModuleBatch();
    _draftSelection.module = null;
  }
  goToPhase("module_draft");
}

function changeModuleBatch() {
  if (game.moduleRerollUsed) return;
  game.moduleRerollUsed = true;
  game._draftChoices = rollModuleBatch(game._draftChoices);
  _draftSelection.module = null;
  render();
}

function equipModule(mod, swapIdx = null) {
  if (swapIdx === null) {
    game.equippedModules.push(mod);
    log("mod_installed", { module: mod.id });
  } else {
    const [old] = game.equippedModules.splice(swapIdx, 1, mod);
    log("mod_swapped", { old: old.id, module: mod.id });
  }
  game._draftChoices = null;
  game._newModule = null;
  playSound();
  goToPhase("shipyard");
}

function chooseModule(mod) {
  if (game.equippedModules.length < getMaxModuleSlots()) {
    equipModule(mod);
    return;
  }
  game._newModule = mod;
  goToPhase("module_swap");
}

function confirmModuleSwap(idx) {
  equipModule(game._newModule, idx);
}

function settleRoundFinances() {
  const tax = calcIncomeTax(game.roundRevenue - game.roundCosts);
  const paid = Math.min(game.money, tax);
  game.money -= paid;
  game.lastSettlement = {
    round: game.currentRound,
    revenue: game.roundRevenue,
    costs: game.roundCosts,
    tax: paid,
    shipped: game.orderCount,
    balance: game.money,
  };
  if (tax) {
    const key = paid === tax ? "tax_paid" : paid ? "tax_partial" : "tax_empty";
    log(key, { gold: paid, due: tax });
  }
  awardXP(25, "round", game.currentRound);
  if (game.currentRound === MILESTONE_ROUND) {
    const relic = grantRandomRelic();
    if (relic) log("milestone_relic", { relic: relic.id });
    else log("milestone_rep");
    showToast(
      relic
        ? t("toast_milestone_relic", { name: tRelic(relic.id).name })
        : t("toast_all_relics_rep"),
      "amber",
      relic?.id,
    );
  }
}

function endRound() {
  settleRoundFinances();
  if (game.guidedMode) {
    game.guidedMode = false;
    markGuidedDone();
    showToast(t("toast_guided_done"), "emerald");
  }
  if (isFinalRound()) {
    endGame();
    return;
  }
  game.currentRound++;
  Object.assign(game, freshRound());
  startSeaLaneChoice();
}

function endGame() {
  game.gameOver = true;
  game.phase = "endgame";
  unlockAchievement("first_win");
  if (game.score >= 300) unlockAchievement("tycoon_300");
  checkAchievements();
  PM.user.runs_cleared += 1;
  PM.user.best_score = Math.max(PM.user.best_score, game.score);
  awardXP(100 + Math.floor(game.score / 5), "victory");
  log("endgame_win", { max: MAX_ROUNDS, score: game.score });
  clearStored("save");
  recordSoloVoyage("victory");
  playSound();
  render();
}

function returnToHarbor() {
  resetGameState();
  clearStored("save");
  render();
}

function getPendingObligations() {
  const inYard = isShipyardOpen();
  const docked = inYard || game.phase === "maintenance";
  const wages = docked && !game.wagesOwed ? 0 : wageBill();
  const maint = inYard || game.maintenancePaid ? 0 : getEffectiveMaintCost();
  const tax =
    inYard && !game._mpFinalSettled
      ? calcIncomeTax(game.roundRevenue - game.roundCosts)
      : 0;
  return { wages, maint, tax, total: wages + maint + tax };
}

function dockProjection() {
  const { wages, maint } = getPendingObligations();
  const after = game.money - wages - maint;
  const shortage = Math.max(0, -after);
  return { wages, maint, after, shortage };
}
