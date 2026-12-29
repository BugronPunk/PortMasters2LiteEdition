"use strict";

const PM = {
  peekCaptain: null,
  ws: null,
  connected: false,
  authed: false,
  token: null,
  user: null,
  authMode: "register",
  authError: "",
  authErrorMsg: null,
  authDraftUser: "",
  hubTab: "solo",
  guidedPref: null,
  historyFilter: "all",
  history: [],
  online: [],
  rooms: [],
  myRoom: null,
  incomingInvites: [],
  outgoingInvites: [],
  cooldowns: {},
  match: null,
  mpWaiting: false,
  mpResult: null,
  chatMessages: [],
  chatChannelKey: null,
  chatOpen: false,
  chatUnread: 0,
  chatPicking: false,
  aidModes: {},
  watching: false,
  _pendingUiRestore: null,
  _syncTimer: null,
  _syncPendingAt: 0,
  _matchSignature: "",
  _lobbySignature: "",
  _reconnectTimer: null,
};
window.PM = PM;

const BACKGROUND_SYNC_MS = 5000;
const SYNC_TIMEOUT_MS = 15000;

function getSaveKey() {
  const u =
    PM.user && PM.user.username ? PM.user.username.toLowerCase() : "guest";
  return `portmasters_save_${u}`;
}

function isMpActive() {
  return !!(PM.match && !PM.match.finished);
}

function netGoldTone(n) {
  return n > 0 ? "is-pos" : n < 0 ? "is-neg" : "";
}

function matchModeLabel(mode) {
  return mode === "duel" ? t("mp_mode_duel") : t("mp_mode_room");
}

function findMpMe(match) {
  return match && Array.isArray(match.players)
    ? match.players.find((p) => p.user_id === PM.user?.id)
    : null;
}

function getLocalMpPhaseKey() {
  if (game.phase === "sea_lane") return "sea_lane";
  if (game.phase === 5) return "boon";
  if (game.phase === 1) return "cargo";
  if (game.phase === "worker_mgmt") return "artisans";
  if (game.phase === "event" || game.phase === 2) return "orders";
  if (game.phase === 3) return "maintenance";
  if (
    game.phase === 4 ||
    game.phase === "module_draft" ||
    game.phase === "module_swap"
  )
    return "shipyard";
  if (game.phase === "bankruptcy") return "bankrupt";
  return null;
}

function clearAuthSessionState() {
  PM.authed = false;
  PM.user = null;
  PM.token = null;
  PM.match = null;
  PM.mpWaiting = false;
  PM.mpResult = null;
  PM.history = [];
  PM.online = [];
  PM.rooms = [];
  PM.myRoom = null;
  PM.incomingInvites = [];
  PM.outgoingInvites = [];
  PM.cooldowns = {};
  PM.chatMessages = [];
  PM.chatChannelKey = null;
  PM.chatOpen = false;
  PM.chatUnread = 0;
  PM._pendingUiRestore = null;
  PM._syncPendingAt = 0;
  PM._matchSignature = "";
  PM._lobbySignature = "";
  if (typeof closeChatDrawer === "function") closeChatDrawer(false);
  if (typeof updateChatChrome === "function") updateChatChrome();
  try {
    localStorage.removeItem("pm_session_token");
  } catch {}
  resetGameState();
}

function getWsUrl() {
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const host = location.host || "localhost:8765";
  return `${proto}//${host}/ws`;
}

function wsSend(payload) {
  if (PM.ws && PM.ws.readyState === WebSocket.OPEN) {
    try {
      PM.ws.send(JSON.stringify(payload));
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
}

function connectWS() {
  if (
    PM.ws &&
    (PM.ws.readyState === WebSocket.OPEN ||
      PM.ws.readyState === WebSocket.CONNECTING)
  )
    return;
  clearTimeout(PM._reconnectTimer);
  try {
    const ws = new WebSocket(getWsUrl());
    PM.ws = ws;
    PM._syncPendingAt = 0;
    ws.addEventListener("open", () => {
      if (PM.ws !== ws) return;
      PM.connected = true;
      try {
        PM.token = localStorage.getItem("pm_session_token") || null;
      } catch {
        PM.token = null;
      }
      if (PM.token) {
        wsSend({ type: "auth_resume", token: PM.token });
      } else {
        updateAuthConnUI();
      }
    });
    ws.addEventListener("message", (ev) => {
      if (PM.ws !== ws) return;
      PM._syncPendingAt = 0;
      try {
        const msg = JSON.parse(ev.data);
        handleServerMsg(msg);
      } catch {}
    });
    ws.addEventListener("close", () => {
      if (PM.ws !== ws) return;
      PM.connected = false;
      updateAuthConnUI();
      PM._reconnectTimer = setTimeout(connectWS, 2000);
    });
    ws.addEventListener("error", () => {
      if (PM.ws !== ws) return;
      PM.connected = false;
      updateAuthConnUI();
    });
  } catch {
    PM._reconnectTimer = setTimeout(connectWS, 2500);
  }
}

function backgroundSync() {
  if (!PM.authed) return;
  if (PM._syncPendingAt && Date.now() - PM._syncPendingAt > SYNC_TIMEOUT_MS) {
    const stale = PM.ws;
    PM.ws = null;
    if (stale) stale.close();
    connectWS();
    return;
  }
  if (wsSend({ type: "sync" }) && !PM._syncPendingAt) {
    PM._syncPendingAt = Date.now();
  }
}

function syncSignature(state) {
  const volatile = ["chat", "expires_in", "reconnect_left"];
  return JSON.stringify(state, (key, value) =>
    volatile.includes(key) ? undefined : value,
  );
}

function isMatchViewCurrent(match) {
  const me = findMpMe(match);
  if (!me) return true;
  if (me.status !== "active") return game.phase === "bankruptcy";
  return (
    game.currentRound === match.round &&
    getLocalMpPhaseKey() === match.phase &&
    (!me.ready || PM.mpWaiting)
  );
}

function updateAuthConnUI() {
  const dot = document.getElementById("auth-conn-dot");
  const txt = document.getElementById("auth-conn-text");
  if (dot) dot.classList.toggle("is-on", PM.connected);
  if (txt)
    txt.textContent = PM.connected ? t("auth_conn_on") : t("auth_conn_wait");
}

function setAuthErrorMsg(errObj) {
  PM.authErrorMsg = errObj;
  PM.authError = errObj
    ? errObj.localKey
      ? t(errObj.localKey)
      : tServerError(errObj)
    : "";
  const errEl = document.getElementById("auth-error");
  if (errEl) {
    errEl.textContent = PM.authError;
    errEl.hidden = !PM.authError;
  }
}

function applyServerUser(user) {
  if (!user) return;
  const earned = PM.user?.unlocked || [];
  PM.user = user;
  const merged = Array.from(new Set([...(user.unlocked || []), ...earned]));
  if (merged.length !== (user.unlocked || []).length) {
    PM.user.unlocked = merged;
    saveMetaStats(getMetaStats());
  }
}

function handleServerMsg(msg) {
  switch (msg.type) {
    case "auth_required":
      clearAuthSessionState();
      render();
      renderInviteBanners();
      break;
    case "auth_ok": {
      const wasAuthed = PM.authed;
      const hadMatch = isMpActive();
      PM.authed = true;
      PM.authError = "";
      PM.authErrorMsg = null;
      PM.authMode = "login";
      if (typeof saveAuthUiState === "function") saveAuthUiState();
      PM.user = msg.user;
      PM.token = msg.token;
      PM.history = Array.isArray(msg.history) ? msg.history : [];
      try {
        localStorage.setItem("pm_session_token", msg.token);
      } catch {}
      const savedUi =
        !wasAuthed && typeof loadUiState === "function" ? loadUiState() : null;
      if (savedUi && typeof applyUiPrefsFromSaved === "function") {
        applyUiPrefsFromSaved(savedUi);
      }
      if (!wasAuthed && savedUi) {
        PM._pendingUiRestore = { ...savedUi };
      }
      if (msg.has_active_match) {
        break;
      }
      PM.match = null;
      PM.mpWaiting = false;
      PM.mpResult = null;
      let resumedSolo = false;
      if (!wasAuthed || hadMatch) {
        if (
          !hadMatch &&
          typeof tryAutoResumeSolo === "function" &&
          tryAutoResumeSolo()
        ) {
          resumedSolo = true;
        } else {
          resetGameState();
          game.phase = 0;
          if (savedUi && typeof applyUiPrefsFromSaved === "function") {
            applyUiPrefsFromSaved(savedUi);
          }
        }
      }
      if (game.phase === 0) {
        if (PM.hubTab === "history") wsSend({ type: "history_list" });
        else if (PM.hubTab === "multi") wsSend({ type: "lobby_refresh" });
      }
      render();
      if (typeof restoreUiOverlays === "function") restoreUiOverlays("auth");
      if (resumedSolo) {
        showToast(t("toast_resumed"), "teal");
      }
      break;
    }
    case "session_replaced":
      clearAuthSessionState();
      showToast(t("toast_session_replaced"), "amber");
      render();
      renderInviteBanners();
      break;
    case "error":
      if (!PM.authed) {
        setAuthErrorMsg(msg);
      } else {
        if (msg.code === "COOLDOWN" && msg.target_id) {
          PM.cooldowns[String(msg.target_id)] =
            Date.now() + (msg.retry_after || 20) * 1000;
          refreshHubRight();
        }
        showToast(tServerError(msg), "rose");
      }
      break;
    case "lobby_state":
      PM.online = msg.online || [];
      PM.rooms = msg.rooms || [];
      PM.myRoom = msg.my_room || null;
      PM.incomingInvites = msg.incoming_invites || [];
      PM.outgoingInvites = msg.outgoing_invites || [];
      const lobbySignature = syncSignature({
        ...msg,
        cooldowns: Object.keys(msg.cooldowns || {}),
        inMatch: isMpActive(),
      });
      const lobbyChanged = lobbySignature !== PM._lobbySignature;
      PM._lobbySignature = lobbySignature;
      if (lobbyChanged && !isMpActive()) {
        if (PM.myRoom && typeof syncChatHistoryFromChannel === "function") {
          syncChatHistoryFromChannel(`room:${PM.myRoom.id}`, PM.myRoom.chat);
        } else if (typeof resetChatState === "function") {
          resetChatState();
        }
      }

      const now = Date.now();
      PM.cooldowns = {};
      if (msg.cooldowns) {
        for (const [tid, secs] of Object.entries(msg.cooldowns)) {
          if (secs > 0) PM.cooldowns[tid] = now + secs * 1000;
        }
      }
      if (lobbyChanged) renderInviteBanners();
      if (
        lobbyChanged &&
        PM.authed &&
        PM.myRoom &&
        !isMpActive() &&
        game.phase === 0 &&
        !PM.mpResult &&
        PM.hubTab !== "multi"
      ) {
        PM.hubTab = "multi";
        render();
      } else if (
        lobbyChanged &&
        PM.authed &&
        game.phase === 0 &&
        !PM.mpResult
      ) {
        refreshHubRight();
      }
      if (PM.authed && typeof restoreUiOverlays === "function") {
        restoreUiOverlays("lobby");
      }
      break;
    case "invite_received":
      showToast(
        t("toast_inv_received", { name: msg.invite.sender_name }),
        "teal",
      );
      break;
    case "invite_sent":
      showToast(
        t("toast_inv_sent", { name: msg.invite.target_name }),
        "emerald",
      );
      break;
    case "invite_rejected":
      if (msg.target_id) {
        PM.cooldowns[String(msg.target_id)] =
          Date.now() + (msg.cooldown || 20) * 1000;
      }
      showToast(
        t("toast_inv_declined", {
          name: msg.target_name,
          sec: tSeconds(msg.cooldown || 20),
        }),
        "amber",
      );
      if (game.phase === 0 && PM.hubTab === "multi") refreshHubRight();
      break;
    case "invite_accepted":
      showToast(t("toast_inv_accepted", { name: msg.target_name }), "emerald");
      PM.hubTab = "multi";
      if (game.phase === 0) render();
      break;
    case "invite_expired":
      if (msg.target_name)
        showToast(t("toast_inv_exp_to", { name: msg.target_name }), "amber");
      else if (msg.sender_name)
        showToast(t("toast_inv_exp_from", { name: msg.sender_name }), "amber");
      break;
    case "room_kicked":
      showToast(t("toast_kicked", { room: msg.room_name }), "rose");
      break;
    case "duel_cancelled":
      showToast(t("toast_duel_cancelled"), "amber");
      break;
    case "meta_updated":
      applyServerUser(msg.user);
      if (Array.isArray(msg.history)) PM.history = msg.history;
      if (game.phase === 0) render();
      break;
    case "history_data":
      PM.history = Array.isArray(msg.history) ? msg.history : [];
      if (msg.cleared_count !== undefined)
        showToast(t("toast_hist_cleared"), "emerald");
      else if (msg.deleted_id) showToast(t("toast_hist_deleted"), "emerald");
      if (game.phase === 0 && PM.hubTab === "history") refreshHubRight();
      break;
    case "chat_message":
      if (typeof handleIncomingChatMessage === "function") {
        handleIncomingChatMessage(msg);
      }
      break;
    case "match_started":
      startMpMatchLocal(msg.match);
      break;
    case "match_resume": {
      const keepLocalRun =
        PM.match?.id === msg.match.id && !!game._mpPhaseKey && !game.gameOver;
      PM.myRoom = null;
      PM.match = msg.match;
      PM.mpResult = null;
      PM.mpWaiting = false;
      if (typeof syncChatHistoryFromChannel === "function") {
        syncChatHistoryFromChannel(`match:${msg.match.id}`, msg.match.chat);
      }
      const meR = findMpMe(msg.match);
      if (!keepLocalRun && !(msg.snapshot && applyState(msg.snapshot))) {
        initializeMpPlayerState(msg.match);
      }
      applyMatchTransfers(msg.match);
      showToast(t("toast_reconnected"), "emerald");
      if (meR && meR.status !== "active") {
        enterMpBankruptView();
      } else if (
        game.currentRound === msg.match.round &&
        getLocalMpPhaseKey() === msg.match.phase
      ) {
        PM.mpWaiting = !!(meR && meR.ready);
        game._mpPhaseKey = `${msg.match.round}:${msg.match.phase}`;
        render();
      } else {
        enterMpPhase(msg.match.round, msg.match.phase);
      }
      if (typeof restoreUiOverlays === "function") restoreUiOverlays("match");
      break;
    }
    case "match_state": {
      if (PM.match?.id !== msg.match.id) break;
      const matchSignature = syncSignature(msg.match);
      const matchChanged = matchSignature !== PM._matchSignature;
      PM._matchSignature = matchSignature;
      PM.match = msg.match;
      if (matchChanged || !isMatchViewCurrent(msg.match)) {
        syncMpFromMatch(msg.match);
      }
      break;
    }
    case "match_advance": {
      if (PM.match?.id !== msg.match.id) break;
      PM.match = msg.match;
      const meA = findMpMe(msg.match);
      if (meA && meA.status !== "active") {
        enterMpBankruptView();
        break;
      }
      PM.mpWaiting = false;
      applyMatchTransfers(msg.match);
      enterMpPhase(msg.match.round, msg.match.phase);
      break;
    }
    case "match_ended": {
      PM.match = null;
      PM.mpWaiting = false;
      PM.mpResult = msg;
      if (typeof resetChatState === "function") resetChatState();
      applyServerUser(msg.user);
      if (Array.isArray(msg.history)) PM.history = msg.history;
      game.gameOver = true;
      game.phase = 0;
      game._mpPhaseKey = null;
      const maxRounds = msg.match?.max_rounds || MAX_ROUNDS;
      const meSt = Array.isArray(msg.standings)
        ? msg.standings.find(
            (st) =>
              st.user_id === PM.user?.id || st.username === PM.user?.username,
          )
        : null;
      if (
        meSt &&
        meSt.status === "active" &&
        (meSt.rounds_cleared || 0) >= maxRounds
      ) {
        unlockAchievement("first_win");
        if ((meSt.score || 0) >= 300) unlockAchievement("tycoon_300");
      }
      triggerJuice();
      render();
      break;
    }
  }
}

function setAuthMode(mode) {
  const input = document.getElementById("auth-username");
  if (input) PM.authDraftUser = input.value;
  PM.authMode = mode;
  PM.authError = "";
  PM.authErrorMsg = null;
  if (typeof saveAuthUiState === "function") saveAuthUiState();
  render();
}

function submitAuthForm(ev) {
  ev.preventDefault();
  const u = (document.getElementById("auth-username")?.value || "").trim();
  const pw = document.getElementById("auth-password")?.value || "";
  PM.authDraftUser = u;
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(u)) {
    setAuthErrorMsg({ localKey: "auth_err_bad_user" });
    return;
  }
  if (pw.length < 6 || pw.length > 128) {
    setAuthErrorMsg({ localKey: "auth_err_bad_pw" });
    return;
  }
  if (!PM.connected) {
    setAuthErrorMsg({ localKey: "auth_err_connecting" });
    return;
  }
  setAuthErrorMsg(null);
  wsSend({
    type: PM.authMode === "register" ? "auth_register" : "auth_login",
    username: u,
    password: pw,
  });
}

function pmLogout() {
  if (typeof autoSaveSolo === "function") autoSaveSolo(true);
  if (typeof saveUiState === "function") saveUiState({ clearOverlays: true });
  wsSend({ type: "logout" });
  clearAuthSessionState();
  render();
  renderInviteBanners();
}

function setHubTab(tab) {
  PM.hubTab = tab;
  if (typeof saveUiState === "function") saveUiState();
  if (tab === "history") wsSend({ type: "history_list" });
  if (tab === "multi") wsSend({ type: "lobby_refresh" });
  render();
}

function openHistoryFromMenu() {
  if (isMpActive()) {
    showToast(t("toast_finish_match_hist"), "amber");
    return;
  }
  if (typeof autoSaveSolo === "function") autoSaveSolo(false);
  PM.mpResult = null;
  PM.hubTab = "history";
  game.phase = 0;
  if (typeof saveUiState === "function") saveUiState();
  wsSend({ type: "history_list" });
  render();
}

function refreshHubRight() {
  const pane = document.getElementById("hub-right-pane");
  if (!pane || game.phase !== 0 || PM.mpResult) return;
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
  const end = PM.cooldowns[String(targetId)];
  if (!end) return 0;
  const left = Math.ceil((end - Date.now()) / 1000);
  if (left <= 0) {
    delete PM.cooldowns[String(targetId)];
    return 0;
  }
  return left;
}

function submitHostRoom(ev) {
  ev.preventDefault();
  const typedName = (
    document.getElementById("host-room-name")?.value || ""
  ).trim();
  const name =
    typedName ||
    t("mp_room_name_ph", {
      name: PM.user?.username || t("captain_fallback"),
    });
  const max_players = parseInt(
    document.getElementById("host-room-max")?.value || "5",
    10,
  );
  wsSend({
    type: "room_create",
    name,
    max_players,
    captain_id: game.selectedCaptainId || "fleet_commander",
    ship_id: game.selectedShipTypeId || "merchant_junk",
  });
  closeModal();
}

function pmJoinRoom(roomId) {
  wsSend({
    type: "room_join",
    room_id: roomId,
    captain_id: game.selectedCaptainId || "fleet_commander",
    ship_id: game.selectedShipTypeId || "merchant_junk",
  });
}

function pmInviteDirect(targetId) {
  wsSend({
    type: "invite_direct",
    target_id: targetId,
    captain_id: game.selectedCaptainId || "fleet_commander",
    ship_id: game.selectedShipTypeId || "merchant_junk",
  });
}

function pmInviteRoom(targetId) {
  wsSend({ type: "room_invite", target_id: targetId });
}

function pmKick(targetId) {
  wsSend({ type: "room_kick", target_id: targetId });
}

function pmRespondInvite(inviteId, accept) {
  wsSend({
    type: "invite_respond",
    invite_id: inviteId,
    accept,
    captain_id: game.selectedCaptainId || "fleet_commander",
    ship_id: game.selectedShipTypeId || "merchant_junk",
  });
}

function setHistoryFilter(f) {
  PM.historyFilter = f;
  if (typeof saveUiState === "function") saveUiState();
  refreshHubRight();
}

function pmDeleteRecord(id) {
  wsSend({ type: "history_delete", id });
}

function pmRecordSolo(outcome) {
  if (!PM.authed) return;
  wsSend({
    type: "solo_record",
    outcome,
    score: game.score,
    gold: game.money,
    rounds_cleared:
      outcome === "victory"
        ? game.maxRounds
        : Math.max(0, game.currentRound - 1),
    captain_id: game.captainId || "fleet_commander",
    ship_id: game.shipTypeId || "merchant_junk",
    relics_count: game.relics.length,
    xp: PM.user?.xp || 0,
    unlocked: PM.user?.unlocked || [],
  });
}

setInterval(backgroundSync, BACKGROUND_SYNC_MS);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") backgroundSync();
});
