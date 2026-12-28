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
  PM.myRoom = null;
  PM.match = match;
  PM.mpResult = null;
  PM.mpWaiting = false;
  PM.watching = false;
  PM.aidModes = {};
  syncChatHistoryFromChannel(`match:${match.id}`, match.chat);
  initializeMpPlayerState(match);
  log("mp_started", { mode: match.mode, name: match.name });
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
  if (match && match.id && Array.isArray(match.chat)) {
    syncChatHistoryFromChannel(`match:${match.id}`, match.chat);
  }
  const me = findMpMe(match);
  if (!me) return;
  if (me.status !== "active") {
    if (game.phase !== "bankruptcy" || !game.gameOver) {
      enterMpBankruptView();
    } else {
      PM.mpWaiting = true;
      renderStatus();
      renderControls();
      refreshMpLiveChrome();
    }
    return;
  }
  const goldMoved = applyMatchTransfers(match);
  PM.mpWaiting = PM.mpWaiting || !!me.ready;
  if (
    game.currentRound !== match.round ||
    getLocalMpPhaseKey() !== match.phase
  ) {
    enterMpPhase(match.round, match.phase);
    return;
  }
  game._mpPhaseKey = `${match.round}:${match.phase}`;
  if (goldMoved) {
    checkAchievements();
    render();
  }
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
      aid_seq: game.aidSeq,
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
    aid_seq: game.aidSeq,
    relics_count: game.relics.length,
    ship_level: game.shipLevel,
    snapshot: buildMpSnapshot(),
  });
  if (!ok) {
    PM.mpWaiting = false;
    showToast(t("toast_mp_reconnecting"), "rose");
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
  PM.watching = false;
  resetChatState();
  resetGameState();
  PM.hubTab = "multi";
  render();
}

let _lastChatTrigger = null;

function isChatAvailable() {
  return !!(PM.authed && (isMpActive() || PM.myRoom));
}

function getChatChannelInfo() {
  if (isMpActive() && PM.match) {
    const count = Array.isArray(PM.match.players)
      ? PM.match.players.filter((p) => p.status !== "left").length
      : 0;
    return {
      key: `match:${PM.match.id}`,
      kind: "match",
      title: PM.match.name || t("chat_title_match"),
      sub: t(count === 1 ? "chat_sub_captain" : "chat_sub_captains", {
        n: count,
      }),
    };
  }
  if (PM.myRoom) {
    return {
      key: `room:${PM.myRoom.id}`,
      kind: "room",
      title:
        PM.myRoom.mode === "duel"
          ? t("mp_duel_lobby")
          : PM.myRoom.name || t("chat_title_room"),
      sub: t(PM.myRoom.count === 1 ? "chat_sub_captain" : "chat_sub_captains", {
        n: PM.myRoom.count || 0,
      }),
    };
  }
  return null;
}

function resetChatState() {
  PM.chatChannelKey = null;
  PM.chatMessages = [];
  PM.chatUnread = 0;
  closeChatDrawer(false);
  updateChatChrome();
}

function syncChatHistoryFromChannel(channelKey, history) {
  if (!channelKey) {
    resetChatState();
    return;
  }
  const list = Array.isArray(history) ? history : [];
  const prevKey = PM.chatChannelKey;
  const switched = prevKey !== channelKey;
  const transitioningRoomToMatch =
    switched &&
    typeof prevKey === "string" &&
    prevKey.startsWith("room:") &&
    channelKey.startsWith("match:");

  if (switched && !transitioningRoomToMatch) {
    PM.chatMessages = list.slice(-60);
    PM.chatUnread = 0;
  } else {
    const existingIds = new Set(PM.chatMessages.map((m) => m.id));
    for (const m of list) {
      if (m && m.id && !existingIds.has(m.id)) {
        PM.chatMessages.push(m);
        existingIds.add(m.id);
      }
    }
    if (PM.chatMessages.length > 60) {
      PM.chatMessages = PM.chatMessages.slice(-60);
    }
  }
  PM.chatChannelKey = channelKey;
  updateChatChrome();
  if (isChatOpen()) {
    refreshChatHeaderAndList();
  }
}

function formatChatTime(ts) {
  if (!ts) return "";
  try {
    const d = new Date(ts * 1000);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  } catch {
    return "";
  }
}

function buildChatMessageHTML(m) {
  const isSelf = m.user_id === PM.user?.id;
  const capId = m.captain_id || "player_avatar";
  const timeTxt = formatChatTime(m.ts);
  return `<div class="chat-msg${isSelf ? " is-self" : ""}" data-msg-id="${escapeHtml(m.id || "")}">
    ${isSelf ? "" : `<span class="chat-msg-av">${gameIcon(capId, "art-xs")}</span>`}
    <div class="chat-msg-bubble">
      <div class="chat-msg-meta">
        <strong>${escapeHtml(m.username || "")}</strong>
        ${timeTxt ? `<time>${timeTxt}</time>` : ""}
      </div>
      ${m.aid ? buildAidCardHTML(m.aid) : `<p class="chat-msg-text">${escapeHtml(chatMessageText(m))}</p>`}
    </div>
  </div>`;
}

function handleIncomingChatMessage(msg) {
  if (!msg || !msg.message) return;
  const key = `${msg.channel}:${msg.channel_id}`;
  const cur = getChatChannelInfo();
  if (!cur || (cur.key !== key && PM.chatChannelKey !== key)) {
    return;
  }
  const entry = msg.message;
  if (PM.chatMessages.some((m) => m.id === entry.id)) return;
  PM.chatMessages.push(entry);
  if (PM.chatMessages.length > 60) {
    PM.chatMessages = PM.chatMessages.slice(-60);
  }
  const isSelf = entry.user_id === PM.user?.id;
  if (isChatOpen()) {
    PM.chatUnread = 0;
    const listEl = document.getElementById("chat-messages");
    if (listEl) {
      const emptyEl = listEl.querySelector(".chat-empty");
      if (emptyEl) emptyEl.remove();
      listEl.insertAdjacentHTML("beforeend", buildChatMessageHTML(entry));
      listEl.scrollTop = listEl.scrollHeight;
    }
  } else if (!isSelf) {
    PM.chatUnread = Math.min(99, (PM.chatUnread || 0) + 1);
    const text = chatMessageText(entry);
    const preview = text.length > 48 ? `${text.slice(0, 48)}…` : text;
    showToast(
      t("chat_toast_preview", { name: entry.username, text: preview }),
      "teal",
      entry.captain_id || "player_avatar",
    );
  }
  updateChatChrome();
}

function isChatOpen() {
  const root = document.getElementById("chat-root");
  return !!(root && root.innerHTML.trim());
}

function updateChatChrome() {
  const avail = isChatAvailable();
  refreshAidCards();
  refreshChatQuickBar();
  document.body.classList.toggle("has-chat", avail);
  if (!avail && isChatOpen()) {
    closeChatDrawer(false);
  }
  const unread = PM.chatUnread || 0;
  const topBadge = document.getElementById("chat-unread-badge");
  if (topBadge) {
    topBadge.textContent = unread > 99 ? "99+" : String(unread);
    topBadge.hidden = unread <= 0;
  }
  document.querySelectorAll(".chat-inline-badge").forEach((el) => {
    el.textContent = unread > 99 ? "99+" : String(unread);
    el.hidden = unread <= 0;
  });
}

function buildChatDrawerHTML() {
  const info = getChatChannelInfo();
  if (!info) return "";
  const msgsHtml = PM.chatMessages.length
    ? PM.chatMessages.map(buildChatMessageHTML).join("")
    : `<div class="chat-empty">${uiIcon("chat")}<span>${t("chat_empty")}</span></div>`;
  return `
    <div class="drawer-backdrop" onclick="closeChatDrawer()"></div>
    <aside class="chat-drawer" role="dialog" aria-modal="true" aria-labelledby="chat-drawer-title">
      <div class="drawer-head">
        <div class="chat-head-copy">
          <h2 class="modal-title" id="chat-drawer-title">${escapeHtml(info.title)}</h2>
          <span class="chat-head-sub" id="chat-drawer-sub">${escapeHtml(info.sub)}</span>
        </div>
        <button type="button" class="icon-btn" onclick="closeChatDrawer()" aria-label="${t("btn_close")}">${uiIcon("close")}</button>
      </div>
      <div class="chat-messages" id="chat-messages" role="log" aria-live="polite">${msgsHtml}</div>
      <div id="chat-quick-slot">${buildChatQuickHTML()}</div>
      <form class="chat-form" onsubmit="sendChatMessage(event)">
        <input type="text" id="chat-input" class="text-input chat-input" maxlength="240" autocomplete="off" placeholder="${escapeHtml(t("chat_placeholder"))}" aria-label="${escapeHtml(t("chat_placeholder"))}" />
        <button type="submit" class="btn btn-primary btn-sm chat-send-btn" aria-label="${escapeHtml(t("chat_send"))}">${uiIcon("send")}<span>${escapeHtml(t("chat_send"))}</span></button>
      </form>
    </aside>
  `;
}

function refreshChatHeaderAndList() {
  const info = getChatChannelInfo();
  if (!info) {
    closeChatDrawer(false);
    return;
  }
  const titleEl = document.getElementById("chat-drawer-title");
  const subEl = document.getElementById("chat-drawer-sub");
  if (titleEl) titleEl.textContent = info.title;
  if (subEl) subEl.textContent = info.sub;
  const listEl = document.getElementById("chat-messages");
  if (listEl) {
    listEl.innerHTML = PM.chatMessages.length
      ? PM.chatMessages.map(buildChatMessageHTML).join("")
      : `<div class="chat-empty">${uiIcon("chat")}<span>${t("chat_empty")}</span></div>`;
    listEl.scrollTop = listEl.scrollHeight;
  }
}

function refreshOpenChatOnLangChange() {
  if (!isChatOpen()) {
    updateChatChrome();
    return;
  }
  const input = document.getElementById("chat-input");
  const draft = input ? input.value : "";
  const root = document.getElementById("chat-root");
  if (root) {
    root.innerHTML = buildChatDrawerHTML();
    const nextInput = document.getElementById("chat-input");
    if (nextInput) nextInput.value = draft;
    const listEl = document.getElementById("chat-messages");
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
  }
}

function openChatDrawer(focusAid = false) {
  if (!isChatAvailable()) return;
  if (typeof isDrawerOpen === "function" && isDrawerOpen()) closeShipDrawer();
  const root = document.getElementById("chat-root");
  if (!root) return;
  _lastChatTrigger = document.activeElement;
  PM.chatOpen = true;
  PM.chatUnread = 0;
  root.innerHTML = buildChatDrawerHTML();
  updateChatChrome();
  const listEl = document.getElementById("chat-messages");
  if (listEl) listEl.scrollTop = listEl.scrollHeight;
  const aidBtns = focusAid
    ? root.querySelectorAll("[data-aid-send]:not([disabled])")
    : [];
  const target =
    aidBtns[aidBtns.length - 1] ||
    (focusAid
      ? root.querySelector(".drawer-head .icon-btn")
      : document.getElementById("chat-input"));
  if (target) target.focus({ preventScroll: true });
  if (typeof saveUiState === "function") saveUiState();
}

function closeChatDrawer(returnFocus = true) {
  const root = document.getElementById("chat-root");
  const wasOpen = PM.chatOpen || !!(root && root.innerHTML.trim());
  if (root) root.innerHTML = "";
  PM.chatOpen = false;
  PM.chatPicking = false;
  if (wasOpen && typeof saveUiState === "function") saveUiState();
  if (
    returnFocus &&
    _lastChatTrigger &&
    document.contains(_lastChatTrigger) &&
    typeof _lastChatTrigger.focus === "function"
  ) {
    _lastChatTrigger.focus({ preventScroll: true });
  }
  _lastChatTrigger = null;
}

function toggleChatDrawer() {
  if (isChatOpen()) closeChatDrawer();
  else openChatDrawer();
}

function sendChatMessage(ev) {
  if (ev) ev.preventDefault();
  if (!isChatAvailable()) return;
  const input = document.getElementById("chat-input");
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const ok = wsSend({ type: "chat_send", text });
  if (!ok) {
    showToast(t("toast_mp_reconnecting"), "rose");
    return;
  }
  input.value = "";
  input.focus({ preventScroll: true });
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
