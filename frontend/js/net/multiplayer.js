"use strict";

function initializeMpPlayerState(match) {
  const me = findMpMe(match);
  const cap = CAPTAINS.find((c) => c.id === me?.captain_id) || CAPTAINS[0];
  const ship = SHIP_TYPES.find((s) => s.id === me?.ship_id) || SHIP_TYPES[0];
  applyLoadoutToRun(cap, ship);
  game.currentRound = match.round || 1;
  game._mpPhaseKey = null;
}

function startMpMatchLocal(match) {
  PM.match = match;
  PM.mpResult = null;
  PM.mpWaiting = false;
  initializeMpPlayerState(match);
  log(
    `Multiplayer match started (${match.mode === "duel" ? "Duel" : match.name}).`,
  );
  enterMpPhase(match.round || 1, match.phase || "sea_lane");
}

function enterMpBankruptView() {
  PM.mpWaiting = !!(PM.match && findMpMe(PM.match)?.status !== "active");
  game.gameOver = true;
  game.phase = "bankruptcy";
  game.money = 0;
  render();
}

function syncMpFromMatch(match) {
  PM.match = match;
  const me = findMpMe(match);
  if (!me) return;
  if (me.status !== "active") {
    if (game.phase !== "bankruptcy" || !game.gameOver) {
      enterMpBankruptView();
    } else {
      PM.mpWaiting = true;
      renderStatus();
      renderControls();
    }
    return;
  }
  PM.mpWaiting = PM.mpWaiting || !!me.ready;
  if (
    game.currentRound !== match.round ||
    getLocalMpPhaseKey() !== match.phase
  ) {
    enterMpPhase(match.round, match.phase);
    return;
  }
  game._mpPhaseKey = `${match.round}:${match.phase}`;
  renderStatus();
  renderControls();
  if (typeof refreshMpLiveChrome === "function") refreshMpLiveChrome();
}

function enterMpPhase(round, phase) {
  const key = `${round}:${phase}`;
  if (game._mpPhaseKey === key && game.currentRound === round) {
    const meStay = findMpMe(PM.match);
    PM.mpWaiting = !!(meStay && meStay.ready);
    render();
    return;
  }
  if (phase === "sea_lane" && round > game.currentRound) {
    settleRoundFinances();
  }
  game.currentRound = round;
  game.gameOver = false;
  game._mpPhaseKey = key;
  const me = findMpMe(PM.match);
  PM.mpWaiting = !!(me && me.ready);
  if (phase === "sea_lane") {
    resetRoundState();
    startSeaLaneChoice();
  } else if (phase === "boon") {
    startBoonDrafting();
  } else if (phase === "cargo") {
    startPhase1();
  } else if (phase === "artisans") {
    game.phase = "worker_mgmt";
    render();
  } else if (phase === "orders") {
    startPhase2WithEventCheck();
  } else if (phase === "maintenance") {
    startPhase3();
  } else if (phase === "shipyard") {
    startPhase4();
  }
}

function buildMpSnapshot() {
  return serializeState();
}

function pmScheduleSync() {
  clearTimeout(PM._syncTimer);
  PM._syncTimer = setTimeout(() => {
    if (!isMpActive() || game.gameOver) return;
    wsSend({
      type: "mp_sync",
      round: PM.match.round,
      phase: PM.match.phase,
      score: game.score,
      gold: game.money,
      relics_count: game.relics.length,
      ship_level: game.shipLevel,
      rounds_cleared: Math.max(0, game.currentRound - 1),
      snapshot: buildMpSnapshot(),
    });
  }, 120);
}

function pmSubmitReady(phaseKey) {
  if (!isMpActive() || game.gameOver) return;
  if (
    phaseKey === "shipyard" &&
    PM.match.round >= game.maxRounds &&
    game.currentRound >= game.maxRounds &&
    !game._mpFinalSettled
  ) {
    game._mpFinalSettled = true;
    settleRoundFinances();
  }
  const ok = wsSend({
    type: "mp_ready",
    round: PM.match.round,
    phase: phaseKey,
    score: game.score,
    gold: game.money,
    relics_count: game.relics.length,
    ship_level: game.shipLevel,
    snapshot: buildMpSnapshot(),
  });
  if (!ok) {
    PM.mpWaiting = false;
    showToast("Reconnecting to server. Try again in a moment.", "rose");
    render();
    return;
  }
  PM.mpWaiting = true;
  render();
}

function pmLeaveMatch() {
  if (isMpActive()) wsSend({ type: "mp_leave" });
  PM.mpResult = null;
  PM.match = null;
  PM.mpWaiting = false;
  resetGameState();
  PM.hubTab = "multi";
  render();
}

setInterval(() => {
  if (!PM.authed) return;
  const hasCd = Object.keys(PM.cooldowns).length > 0;
  if (hasCd && game.phase === 0 && PM.hubTab === "multi" && !PM.mpResult) {
    refreshHubRight();
  }
  if (PM.incomingInvites.length) {
    PM.incomingInvites.forEach((i) => {
      if (i.expires_in > 0) i.expires_in -= 1;
    });
    renderInviteBanners();
  }
  if (
    isMpActive() &&
    PM.match.players.some((p) => !p.connected && p.reconnect_left > 0)
  ) {
    PM.match.players.forEach((p) => {
      if (!p.connected && p.reconnect_left > 0) p.reconnect_left -= 1;
    });
    renderStatus();
  }
}, 1000);
