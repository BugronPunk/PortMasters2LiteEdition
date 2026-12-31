"use strict";

const BACKGROUND_SYNC_MS = 5000;
const SYNC_TIMEOUT_MS = 10000;
const RECONNECT_MS = 2000;
const PRESS_LIMIT_MS = 800;
const PRESS_SETTLE_MS = 60;
const SESSION_TOKEN_KEY = "pm_session_token";
const INVITE_COOLDOWN_SECONDS = 20;
const INVITE_EXPIRE_SECONDS = 45;

function freshSession() {
  return {
    authed: false,
    user: null,
    pendingUi: null,
    hubTab: "solo",
    peekCaptain: null,
    guidedPref: null,
    historyFilter: "all",
    history: [],
    online: [],
    rooms: [],
    myRoom: null,
    incomingInvites: [],
    outgoingInvites: [],
    cooldowns: {},
    lobbySignature: "",
    match: null,
    matchSignature: "",
    mpWaiting: false,
    mpResult: null,
    watching: false,
    aidModes: {},
    goldSending: null,
    tradeSending: [],
    tradePick: null,
    tradeSeen: [],
    chatMessages: [],
    chatChannelKey: null,
    chatUnread: 0,
    chatPicking: false,
  };
}

const PM = {
  ws: null,
  connected: false,
  sessionLive: false,
  autoResume: true,
  syncPendingAt: 0,
  syncTimer: null,
  reconnectTimer: null,
  authMode: "register",
  authError: null,
  authDraftUser: "",
  ...freshSession(),
};

function isMpActive() {
  return !!PM.match;
}

function findMpMe() {
  return PM.match.players.find((p) => p.user_id === PM.user.id);
}

function wsSend(payload) {
  const isAuth = payload.type.startsWith("auth_");
  if (!PM.connected || (!isAuth && !PM.sessionLive)) return false;
  PM.ws.send(JSON.stringify(payload));
  return true;
}

function sendOrWarn(payload) {
  const ok = wsSend(payload);
  if (!ok) showToast(t("toast_mp_reconnecting"), "rose");
  return ok;
}

let _pressTimer = 0;
const _afterPress = [];

function releasePress() {
  _pressTimer = 0;
  for (const run of _afterPress.splice(0)) run();
}

function holdPress(ms) {
  clearTimeout(_pressTimer);
  _pressTimer = setTimeout(releasePress, ms);
}

function afterPress(run) {
  if (_pressTimer) _afterPress.push(run);
  else run();
}

function connectWS() {
  clearTimeout(PM.reconnectTimer);
  const scheme = location.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(`${scheme}//${location.host}/ws`);
  PM.ws = ws;
  PM.syncPendingAt = Date.now();
  ws.addEventListener("open", () => {
    if (PM.ws !== ws) return;
    PM.connected = true;
    const token = readSessionToken();
    if (token && PM.autoResume) wsSend({ type: "auth_resume", token });
    else PM.syncPendingAt = 0;
    updateConnectionUI();
  });
  ws.addEventListener("message", (ev) => {
    if (PM.ws !== ws) return;
    PM.syncPendingAt = 0;
    const msg = JSON.parse(ev.data);
    afterPress(() => {
      if (PM.ws === ws) SERVER_HANDLERS[msg.type](msg);
    });
  });
  ws.addEventListener("close", () => {
    if (PM.ws !== ws) return;
    dropConnection();
    PM.reconnectTimer = setTimeout(connectWS, RECONNECT_MS);
  });
}

function dropConnection() {
  PM.connected = false;
  PM.sessionLive = false;
  updateConnectionUI();
}

function readSessionToken() {
  try {
    return localStorage.getItem(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

function storeSessionToken(token) {
  try {
    if (token) localStorage.setItem(SESSION_TOKEN_KEY, token);
    else localStorage.removeItem(SESSION_TOKEN_KEY);
  } catch {}
}

function dropStaleConnection() {
  if (!PM.syncPendingAt || Date.now() - PM.syncPendingAt <= SYNC_TIMEOUT_MS)
    return;
  const stale = PM.ws;
  PM.ws = null;
  stale.close();
  dropConnection();
  connectWS();
}

function backgroundSync() {
  if (PM.authed && wsSend({ type: "sync" }) && !PM.syncPendingAt)
    PM.syncPendingAt = Date.now();
}

function syncSignature(state) {
  const volatile = ["chat", "expires_in", "reconnect_left"];
  return JSON.stringify(state, (key, value) =>
    volatile.includes(key) ? undefined : value,
  );
}

function updateConnectionUI() {
  const text = document.getElementById("auth-conn-text");
  if (text) {
    text.textContent = t(PM.connected ? "auth_conn_on" : "auth_conn_wait");
    document
      .getElementById("auth-conn-dot")
      .classList.toggle("is-on", PM.connected);
  }
  if (PM.authed) refreshHubRight();
  if (isMpActive()) renderControls();
}

function setAuthError(error) {
  PM.authError = error;
  const el = document.getElementById("auth-error");
  if (!el) return;
  el.textContent = error ? tServerError(error) : "";
  el.hidden = !error;
}

function applyServerUser(user) {
  const current = PM.user;
  PM.user = user;
  const local =
    current?.id === user.id ? current : readStored(accountKey("progress"));
  if (!local) return;
  user.xp = Math.max(user.xp, local.xp);
  user.unlocked = [...new Set([...user.unlocked, ...local.unlocked])];
}

function signOutLocally() {
  closeModal();
  closeShipDrawer();
  Object.assign(PM, freshSession(), { sessionLive: false });
  Object.assign(game, DEFAULT_LOADOUT);
  resetGameState();
  resetChatState();
  render();
  renderInviteBanners();
}

const SERVER_HANDLERS = {
  auth_required() {
    storeSessionToken(null);
    signOutLocally();
  },
  auth_ok: onSignedIn,
  session_replaced() {
    PM.autoResume = false;
    signOutLocally();
    showToast(t("toast_session_replaced"), "amber");
  },
  error(msg) {
    if (!PM.authed) {
      setAuthError(msg);
      return;
    }
    showToast(tServerError(msg), "rose");
    dropTradeSending();
    if (!PM.goldSending) return;
    PM.goldSending = null;
    renderControls();
  },
  lobby_state: onLobbyState,
  invite_received(msg) {
    showToast(
      t("toast_inv_received", { name: msg.invite.sender_name }),
      "teal",
    );
  },
  invite_sent(msg) {
    showToast(t("toast_inv_sent", { name: msg.invite.target_name }), "emerald");
  },
  invite_rejected(msg) {
    showToast(
      t("toast_inv_declined", {
        name: msg.target_name,
        sec: tSeconds(msg.cooldown),
      }),
      "amber",
    );
  },
  invite_accepted(msg) {
    showToast(t("toast_inv_accepted", { name: msg.target_name }), "emerald");
  },
  invite_expired(msg) {
    showToast(
      msg.target_name
        ? t("toast_inv_exp_to", { name: msg.target_name })
        : t("toast_inv_exp_from", { name: msg.sender_name }),
      "amber",
    );
  },
  room_kicked(msg) {
    showToast(t("toast_kicked", { room: tFleetName(msg.room) }), "rose");
  },
  duel_cancelled() {
    showToast(t("toast_duel_cancelled"), "amber");
  },
  meta_updated(msg) {
    const { xp, unlocked } = msg.user;
    applyServerUser(msg.user);
    if (PM.user.xp === xp && PM.user.unlocked.length === unlocked.length)
      clearStored("progress");
    if (msg.history) PM.history = msg.history;
    if (game.phase === "hub") render();
  },
  history_data(msg) {
    PM.history = msg.history;
    if (msg.removed)
      showToast(
        t(msg.removed === "all" ? "toast_hist_cleared" : "toast_hist_deleted"),
        "emerald",
      );
    refreshHubRight();
  },
  chat_message: (msg) => onChatMessage(msg),
  match_started: (msg) => startMpMatchLocal(msg.match),
  match_resume: onMatchResume,
  match_state(msg) {
    if (PM.match?.id !== msg.match.id) return;
    const signature = syncSignature(msg.match);
    const changed = signature !== PM.matchSignature;
    PM.matchSignature = signature;
    PM.match = msg.match;
    if (changed || !isMatchViewCurrent()) syncMpFromMatch();
  },
  match_advance(msg) {
    if (PM.match?.id !== msg.match.id) return;
    PM.match = msg.match;
    if (findMpMe().status !== "active") {
      enterMpBankruptView();
      return;
    }
    applyMatchTransfers();
    enterMpPhase();
  },
  match_ended: onMatchEnded,
};

function onSignedIn(msg) {
  const wasAuthed = PM.authed;
  const lostMatch = isMpActive() && !msg.has_active_match;
  PM.authed = true;
  PM.sessionLive = true;
  PM.autoResume = true;
  PM.authError = null;
  PM.authMode = "login";
  saveAuthUiState();
  storeSessionToken(msg.token);
  applyServerUser(msg.user);
  PM.history = msg.history;
  if (wasAuthed || readStored(accountKey("progress"))) syncProgress();
  if (!wasAuthed) {
    PM.pendingUi = readStored(accountKey("ui"));
    if (PM.pendingUi) applyUiPrefs(PM.pendingUi);
  }
  sendPendingRecords();
  if (msg.has_active_match) return;
  if (lostMatch) {
    PM.match = null;
    PM.mpWaiting = false;
    resetGameState();
    showToast(t("toast_match_lost"), "amber");
  } else if (!wasAuthed && readSavedVoyage()?._autoResume !== false) {
    resumeSavedVoyage();
  }
  render();
  restoreUiOverlays();
}

function showRoomLobby() {
  const parked = isSavableVoyage();
  autoSaveSolo(false);
  closeModal();
  closeShipDrawer();
  game.phase = "hub";
  setHubTab("multi");
  if (parked) showToast(t("toast_voyage_parked"), "teal");
}

function onLobbyState(msg) {
  const seated = !PM.myRoom && !!msg.my_room;
  PM.online = msg.online;
  PM.rooms = msg.rooms;
  PM.myRoom = msg.my_room;
  PM.incomingInvites = msg.incoming_invites;
  PM.outgoingInvites = msg.outgoing_invites;
  PM.cooldowns = Object.fromEntries(
    Object.entries(msg.cooldowns).map(([id, secs]) => [
      id,
      Date.now() + secs * 1000,
    ]),
  );
  const signature = syncSignature({
    ...msg,
    cooldowns: Object.keys(msg.cooldowns),
    inMatch: isMpActive(),
  });
  if (signature !== PM.lobbySignature) {
    PM.lobbySignature = signature;
    renderInviteBanners();
    if (!isMpActive()) {
      if (PM.myRoom) syncChat(`room:${PM.myRoom.id}`, PM.myRoom.chat);
      else resetChatState();
      if (seated && !(isHubShown() && PM.hubTab === "multi")) showRoomLobby();
      else refreshHubRight();
    }
  }
  restoreUiOverlays();
  PM.pendingUi = null;
}

function onMatchResume({ match, snapshot }) {
  const keepLocalRun =
    PM.match?.id === match.id && !!game._mpPhaseKey && !game.gameOver;
  const wasWaiting = keepLocalRun && PM.mpWaiting;
  PM.myRoom = null;
  PM.match = match;
  PM.mpResult = null;
  PM.goldSending = null;
  PM.tradeSending = [];
  syncChat(`match:${match.id}`, match.chat);
  if (!keepLocalRun && !applyState(snapshot)) initializeMpPlayerState();
  showToast(t("toast_reconnected"), "emerald");
  const me = findMpMe();
  if (me.status !== "active") enterMpBankruptView();
  else {
    applyMatchTransfers();
    syncTrades();
    if (game.currentRound === match.round && getStep() === match.phase) {
      PM.mpWaiting = me.ready;
      game._mpPhaseKey = matchPhaseKey();
      if (wasWaiting && !me.ready) pmSubmitReady(match.phase);
      else render();
    } else enterMpPhase();
  }
  restoreUiOverlays();
  PM.pendingUi = null;
}

function onMatchEnded(msg) {
  PM.match = null;
  PM.mpWaiting = false;
  PM.mpResult = msg;
  resetChatState();
  for (const id of msg.user.unlocked) unlockAchievement(id);
  applyServerUser(msg.user);
  PM.history = msg.history;
  resetGameState();
  playSound();
  render();
}

function setAuthMode(mode) {
  PM.authDraftUser = document.getElementById("auth-username").value;
  PM.authMode = mode;
  PM.authError = null;
  saveAuthUiState();
  render();
}

function submitAuthForm(ev) {
  ev.preventDefault();
  const username = document.getElementById("auth-username").value.trim();
  const password = document.getElementById("auth-password").value;
  PM.authDraftUser = username;
  let code = "";
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) code = "BAD_USERNAME";
  else if (password.length < 6 || password.length > 128) code = "BAD_PASSWORD";
  else if (!PM.connected) code = "CONNECTING";
  setAuthError(code ? { code } : null);
  if (code) return;
  wsSend({
    type: PM.authMode === "register" ? "auth_register" : "auth_login",
    username,
    password,
  });
}

function pmLogout() {
  autoSaveSolo();
  saveUiState({ clearOverlays: true });
  wsSend({ type: "logout" });
  storeSessionToken(null);
  signOutLocally();
}

function setHubTab(tab) {
  PM.hubTab = tab;
  PM.mpResult = null;
  PM.peekCaptain = null;
  saveUiState();
  if (tab === "history") wsSend({ type: "history_list" });
  if (tab === "multi") wsSend({ type: "lobby_refresh" });
  render();
}

function openHistoryFromMenu() {
  if (isMpActive()) {
    showToast(t("toast_finish_match_hist"), "amber");
    return;
  }
  autoSaveSolo(false);
  game.phase = "hub";
  setHubTab("history");
}

function isHubShown() {
  return game.phase === "hub" && !PM.mpResult;
}

function refreshHubRight() {
  const pane = document.getElementById("hub-right-pane");
  if (!pane || !isHubShown()) return;
  if (PM.hubTab === "multi") {
    const focus = pane.contains(document.activeElement)
      ? document.activeElement.dataset.focusKey
      : "";
    const scroll = Array.from(
      pane.querySelectorAll(".mp-scroll"),
      (el) => el.scrollTop,
    );
    pane.innerHTML = buildMultiLobbyHTML();
    pane.querySelectorAll(".mp-scroll").forEach((el, i) => {
      el.scrollTop = scroll[i] || 0;
    });
    if (focus)
      pane
        .querySelector(`[data-focus-key="${CSS.escape(focus)}"]`)
        ?.focus({ preventScroll: true });
  } else if (PM.hubTab === "history") pane.innerHTML = buildHistoryPaneHTML();
  renderControls();
}

function getCdLeft(targetId) {
  const left = Math.ceil(((PM.cooldowns[targetId] || 0) - Date.now()) / 1000);
  if (left > 0) return left;
  delete PM.cooldowns[targetId];
  return 0;
}

function loadoutPayload() {
  return {
    captain_id: game.selectedCaptainId,
    ship_id: game.selectedShipTypeId,
  };
}

function submitHostRoom(ev) {
  ev.preventDefault();
  sendOrWarn({
    type: "room_create",
    name: document.getElementById("host-room-name").value,
    max_players: Number(document.getElementById("host-room-max").value),
    ...loadoutPayload(),
  });
  closeModal();
}

function pmJoinRoom(roomId) {
  sendOrWarn({ type: "room_join", room_id: roomId, ...loadoutPayload() });
}

function pmInviteDirect(targetId) {
  sendOrWarn({
    type: "invite_direct",
    target_id: targetId,
    ...loadoutPayload(),
  });
}

function pmInviteRoom(targetId) {
  sendOrWarn({ type: "room_invite", target_id: targetId });
  closeModal();
}

function pmKick(targetId) {
  sendOrWarn({ type: "room_kick", target_id: targetId });
}

function pmLeaveRoom() {
  sendOrWarn({ type: "room_leave" });
}

function pmStartRoom() {
  sendOrWarn({ type: "room_start" });
}

function pmSetReady(ready) {
  sendOrWarn({ type: "room_loadout", ready, ...loadoutPayload() });
}

function pmRespondInvite(inviteId, accept) {
  sendOrWarn({
    type: "invite_respond",
    invite_id: inviteId,
    accept,
    ...loadoutPayload(),
  });
}

function setHistoryFilter(filter) {
  PM.historyFilter = filter;
  saveUiState();
  refreshHubRight();
}

function pmDeleteRecord(id) {
  sendOrWarn({ type: "history_delete", id });
}

function pmClearHistory() {
  closeModal();
  sendOrWarn({ type: "history_clear" });
}

function recordSoloVoyage(outcome) {
  const records = readStored(accountKey("records")) || [];
  records.push({
    type: "solo_record",
    outcome,
    score: game.score,
    gold: game.money,
    rounds_cleared: outcome === "victory" ? MAX_ROUNDS : game.currentRound - 1,
    captain_id: game.captainId,
    ship_id: game.shipTypeId,
    relics_count: game.relics.length,
  });
  writeStored(accountKey("records"), records);
  sendPendingRecords();
}

function sendPendingRecords() {
  const records = readStored(accountKey("records")) || [];
  const progress = { xp: PM.user.xp, unlocked: PM.user.unlocked };
  const unsent = records.filter((r) => !wsSend({ ...r, ...progress }));
  if (unsent.length < records.length)
    writeStored(accountKey("records"), unsent);
}

document.addEventListener("pointerdown", () => holdPress(PRESS_LIMIT_MS), true);
for (const type of ["pointerup", "pointercancel"])
  document.addEventListener(type, () => holdPress(PRESS_SETTLE_MS), true);
setInterval(backgroundSync, BACKGROUND_SYNC_MS);
window.addEventListener("online", backgroundSync);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") backgroundSync();
});
