"use strict";

function matchPhaseKey() {
  return `${PM.match.round}:${PM.match.phase}`;
}

function isMatchViewCurrent() {
  const me = findMpMe();
  if (me.status !== "active") return game.phase === "bankruptcy";
  return (
    game.currentRound === PM.match.round &&
    getStep() === PM.match.phase &&
    (!me.ready || PM.mpWaiting)
  );
}

function initializeMpPlayerState() {
  const me = findMpMe();
  applyLoadoutToRun(
    CAPTAINS.find((c) => c.id === me.captain_id),
    SHIP_TYPES.find((s) => s.id === me.ship_id),
  );
  game.currentRound = PM.match.round;
}

function startMpMatchLocal(match) {
  closeModal();
  Object.assign(PM, {
    match,
    myRoom: null,
    mpResult: null,
    watching: false,
    aidModes: {},
    tradeSending: [],
    tradePick: null,
    tradeSeen: [],
  });
  syncChat(`match:${match.id}`, match.chat);
  initializeMpPlayerState();
  const { mode, name, host_name } = match;
  log("mp_started", { fleet: { mode, name, host_name } });
  enterMpPhase();
}

function enterMpBankruptView() {
  PM.mpWaiting = true;
  game.gameOver = true;
  game.phase = "bankruptcy";
  game.money = 0;
  render();
}

function syncMpFromMatch() {
  const { match } = PM;
  syncChat(`match:${match.id}`, match.chat);
  const me = findMpMe();
  if (me.status === "active") {
    const goldMoved = applyMatchTransfers();
    const cardsMoved = syncTrades();
    if (game.currentRound !== match.round || getStep() !== match.phase) {
      enterMpPhase();
      return;
    }
    PM.mpWaiting = PM.mpWaiting || me.ready;
    if (goldMoved || cardsMoved) {
      render();
      return;
    }
  } else if (game.phase !== "bankruptcy") {
    enterMpBankruptView();
    return;
  }
  renderStatus();
  renderControls();
  refreshMpLiveChrome();
}

function enterMpPhase() {
  const { round, phase } = PM.match;
  const key = matchPhaseKey();
  PM.mpWaiting = findMpMe().ready;
  PM.tradeSending = [];
  PM.tradePick = null;
  if (game._mpPhaseKey === key) {
    render();
    return;
  }
  if (round > game.currentRound) settleRoundFinances();
  if (phase === "sea_lane") Object.assign(game, freshRound());
  game.currentRound = round;
  game._mpPhaseKey = key;
  STEP_OPENERS[phase]();
}

function mpProgress(phase) {
  return {
    round: PM.match.round,
    phase,
    score: game.score,
    gold: game.money,
    aid_seq: game.aidSeq,
    relics_count: game.relics.length,
    ship_level: game.shipLevel,
    snapshot: serializeState(),
  };
}

function pmScheduleSync() {
  clearTimeout(PM.syncTimer);
  PM.syncTimer = setTimeout(() => {
    if (isMpActive() && !game.gameOver)
      wsSend({ type: "mp_sync", ...mpProgress(PM.match.phase) });
  }, 120);
}

function pmSubmitReady(phase) {
  if (game.gameOver) return;
  if (phase === "shipyard" && isFinalRound() && !game._mpFinalSettled) {
    game._mpFinalSettled = true;
    settleRoundFinances();
  }
  PM.mpWaiting = sendOrWarn({ type: "mp_ready", ...mpProgress(phase) });
  render();
}

function pmLeaveMatch() {
  if (!sendOrWarn({ type: "mp_leave" })) return;
  Object.assign(PM, {
    match: null,
    mpWaiting: false,
    mpResult: null,
    hubTab: "multi",
  });
  resetChatState();
  resetGameState();
  render();
}

function tickSecond() {
  dropStaleConnection();
  if (!PM.authed) return;
  if (PM.hubTab === "multi" && isHubShown() && Object.keys(PM.cooldowns).length)
    refreshHubRight();
  if (PM.incomingInvites.length) {
    for (const invite of PM.incomingInvites)
      invite.expires_in = Math.max(0, invite.expires_in - 1);
    renderInviteBanners();
  }
  const away = (PM.match?.players || []).filter((p) => p.reconnect_left > 0);
  if (away.length) {
    for (const p of away) p.reconnect_left -= 1;
    renderStatus();
    if (PM.mpWaiting) renderControls();
    refreshMpLiveChrome();
  }
}

setInterval(() => afterPress(tickSecond), 1000);
